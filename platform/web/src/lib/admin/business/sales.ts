import type { AppFact, ClientFact, CommissionFact, PaymentFact } from "../../data/business-types";
import type { CouponRedemption, License, YallappSubscription } from "../../data/types";
import { isLifetimeEnd, monthsLabel, PERIOD_MONTHS } from "../../billing/periods";
import { trialTime } from "../../billing/plan-change";
import { PROVIDER_NAME } from "../../payments/provider";
import { planName, type Plan, type PlanInfo } from "../../plans";
import { getPlans } from "../../settings/platform";
import { inDays, sinceOf, type Period } from "../../site-analytics/period";
import { sourceLabel } from "../product";
import { countryLabel, csvMoney, demoIdOf, groupBy, HOURS, inSlots, rhythm, share, slotsOf, tally, teamDay, WEEKDAYS, type CsvTable, type Reading, type Slots } from "./common";

/**
 * 300 Admin › Analytics › Sales: the money clients pay Yallapp, in the
 * currency each paid in (never added across currencies). Money taken is a
 * paid payment with an amount: a plan a coupon paid in full is counted
 * apart, and so is a plan an agency paid from its balance, whose money came
 * in with the top-up. 320 A free trial is no sale: it has its own counts, and
 * the plan's first charge is its new payment. A deleted account's payments stay in (they are kept);
 * the demo account's and the test ones our team deleted don't.
 */

const DAY_MS = 86_400_000;
/** A checkout still open after this long was left. */
export const CHECKOUT_LEFT_MS = 3_600_000;
export const RENEWING_DAYS = 30;

// What a payment was ---------------------------------------------------------

export type PaymentKind = "new" | "auto" | "again" | "change" | "storage" | "addon" | "yalla" | "topup";
export const KIND_LABEL: Record<PaymentKind, string> = {
  new: "New plan",
  auto: "Plan renewed on its own",
  again: "Plan renewed by the client",
  change: "Changed to another plan",
  storage: "Storage",
  addon: "Add-on",
  yalla: "Yalla LMS and themes",
  topup: "Agency balance top-up",
};
const WHAT_LABEL = { plan: "Plans", storage: "Storage", addon: "Add-ons", yalla: "Yalla LMS and themes", topup: "Agency balance top-ups" } as const;

/**
 * What each paid payment was. A plan payment is new when the app never had
 * one, a renewal when its last one was the same plan, a change when it was
 * another; `renewalOf` marks the renewals a gateway charged on its own. 320 A
 * free trial is nothing yet, so what Stripe charges at its end is a new plan. Reads
 * every payment since the start, so an app's first one is never taken for new twice.
 */
export function paymentKinds(payments: readonly PaymentFact[]): Map<string, PaymentKind> {
  const kinds = new Map<string, PaymentKind>();
  const last = new Map<string, Plan | null>();
  for (const p of paidInOrder(payments)) {
    if (p.trialDays) continue;
    if (p.purpose !== "plan") {
      kinds.set(p.id, p.purpose);
      continue;
    }
    const own = `${p.clientId}:${p.appId ?? ""}`;
    // A plan paid before the account's first app was made carries no app: that app's next payment goes on from it.
    const loose = `${p.clientId}:`;
    const before = last.get(last.has(own) ? own : loose);
    if (!last.has(own)) last.delete(loose);
    kinds.set(p.id, before === undefined ? "new" : p.renewalOf ? "auto" : before === p.plan ? "again" : "change");
    last.set(own, p.plan);
  }
  return kinds;
}

const paidInOrder = (payments: readonly PaymentFact[]) => payments.filter((p) => p.status === "paid" && p.paidAt).sort((a, b) => a.paidAt!.getTime() - b.paidAt!.getTime() || a.id.localeCompare(b.id));

/** Money that came in: paid, with an amount, and not out of an agency's balance. */
export const isMoneyIn = (p: PaymentFact) => p.status === "paid" && p.paidAt !== null && p.amountCents > 0 && p.method !== "agency_balance";

/** How it was paid: the gateway's name, or a bank transfer our team recorded. */
export const paidThrough = (p: Pick<PaymentFact, "provider" | "method">) => (p.method === "bank_transfer" ? "Bank transfer" : p.method === "agency_balance" ? "Agency balance" : PROVIDER_NAME[p.provider]);

// The report -----------------------------------------------------------------

export interface MoneyRow {
  key: string;
  name: string;
  cents: number;
  payments: number;
}

export interface CurrencySales {
  currency: string;
  cents: number;
  payments: number;
  average: number;
  /** Different clients who paid. */
  payers: number;
  before: { cents: number; payments: number; average: number; payers: number };
}

export interface CheckoutRow {
  key: string;
  name: string;
  started: number;
  paid: number;
  failed: number;
  left: number;
  /** Still on the payment page. */
  open: number;
  /** Paid of the finished ones, percent. */
  rate: number | null;
}

/** 320 */
export interface TrialRow {
  started: number;
  charged: number;
  stopped: number;
}

export interface CouponRow {
  key: string;
  code: string;
  currency: string;
  uses: number;
  fullCents: number;
  offCents: number;
}

export interface MonthlyRevenue {
  currency: string;
  cents: number;
  plans: number;
  addons: number;
  byPlan: MoneyRow[];
}

export interface SalesReport {
  currencies: CurrencySales[];
  /** The one the breakdowns below are in; null when nothing was paid. */
  currency: string | null;
  slots: Slots;
  money: number[];
  paymentsBySlot: number[];
  /** The period before, day by day; null when the chart shows months. */
  moneyBefore: number[] | null;
  /** Payments clients made themselves, every currency: how many at each hour and weekday. */
  hours: number[];
  weekdays: number[];
  byKind: MoneyRow[];
  byWhat: MoneyRow[];
  byAddon: MoneyRow[];
  byPlan: MoneyRow[];
  byPeriod: MoneyRow[];
  byWay: MoneyRow[];
  byCountry: MoneyRow[];
  bySource: MoneyRow[];
  clients: (MoneyRow & { href: string | null; everCents: number })[];
  /** Counts over every currency. */
  counts: { payments: number; payers: number; firstTime: number; autoRenewals: number; renewals: number; newPlans: number; changes: number };
  before: { payments: number; payers: number; firstTime: number; autoRenewals: number; renewals: number; newPlans: number; changes: number };
  /** Plans a coupon paid in full. */
  free: { now: number; before: number };
  /** 320 Free trials started in the period, with how many of them were charged since and how many were stopped before; `running` now. */
  trials: { now: TrialRow; before: TrialRow; running: number };
  /** Plans agencies paid from their balance, by currency. */
  fromBalance: MoneyRow[];
  checkouts: { now: CheckoutRow; before: CheckoutRow; byWay: CheckoutRow[]; byWhat: CheckoutRow[]; leftMoney: MoneyRow[]; leftClients: number; cameBack: number; latest: { id: string; name: string; href: string; what: string; cents: number; currency: string; at: Date; failed: boolean }[] };
  coupons: CouponRow[];
  subscriptions: { renewing: number; late: number; stopping: number; stopped: number; started: number; startedBefore: number; byProvider: { key: string; count: number }[] };
  /** Renewals the gateways will charge in the next 30 days, by currency; `payments` is how many. */
  expected: MoneyRow[];
  /** Plans ending in the next 30 days that don't renew on their own, with what they last paid. */
  ending: { plans: number; money: MoneyRow[] };
  monthly: MonthlyRevenue[];
  /** Running plans left out of it: for life, and never paid for (320 those in their free trial are `trials.running`). */
  notMonthly: { lifetime: number; given: number };
  commission: { byCurrency: (MoneyRow & { salesCents: number; beforeCents: number })[]; byApp: (MoneyRow & { currency: string })[]; refunded: number };
}

export interface SalesFacts {
  payments: PaymentFact[];
  clients: ClientFact[];
  apps: AppFact[];
  licences: Pick<License, "clientId" | "appId" | "plan" | "expiresAt">[];
  subscriptions: YallappSubscription[];
  coupons: CouponRedemption[];
  commissions: CommissionFact[];
  /** Where each client came from. */
  sources: Map<string, string>;
  plans: Record<Plan, PlanInfo>;
  demoId: string | null;
}

export async function readSales({ store, period }: Reading): Promise<SalesFacts> {
  const since = sinceOf(period.before.from);
  const [demoId, payments, clients, apps, licences, subscriptions, coupons, commissions, signUps, plans] = await Promise.all([
    demoIdOf(store),
    store.listPaymentFacts({ startedSince: since }),
    store.listClientFacts(),
    store.listAppFacts(),
    store.listLicenses(),
    store.listYallappSubscriptions({ limit: 20_000 }),
    store.listCouponRedemptions({}),
    store.listCommissionFacts(since),
    store.listMilestones({ kinds: ["signed_up"] }),
    getPlans(store),
  ]);
  return { payments, clients, apps, licences, subscriptions, coupons, commissions, sources: new Map(signUps.map((m) => [m.clientId, sourceLabel(m.source)])), plans, demoId };
}

/** Payments added up by a name, most money first; `keep` in this order instead when given. */
function moneyRows(payments: readonly PaymentFact[], key: (p: PaymentFact) => string, name: (key: string) => string = (k) => k, keep?: readonly string[]): MoneyRow[] {
  const rows = [...groupBy(payments, key)].map(([k, list]) => ({ key: k, name: name(k), cents: list.reduce((n, p) => n + p.amountCents, 0), payments: list.length }));
  return keep ? rows.sort((a, b) => keep.indexOf(a.key) - keep.indexOf(b.key)) : rows.sort((a, b) => b.cents - a.cents || a.name.localeCompare(b.name));
}

const payersOf = (payments: readonly PaymentFact[]) => new Set(payments.map((p) => p.clientId)).size;

function totalsOf(payments: readonly PaymentFact[]) {
  const cents = payments.reduce((n, p) => n + p.amountCents, 0);
  return { cents, payments: payments.length, average: payments.length ? Math.round(cents / payments.length) : 0, payers: payersOf(payments) };
}

function checkoutRow(key: string, name: string, started: readonly PaymentFact[], now: Date): CheckoutRow {
  const paid = started.filter((p) => p.status === "paid").length;
  const failed = started.filter((p) => p.status === "failed").length;
  const open = started.filter((p) => p.status === "pending" && now.getTime() - p.createdAt.getTime() < CHECKOUT_LEFT_MS).length;
  const left = started.length - paid - failed - open;
  return { key, name, started: started.length, paid, failed, left, open, rate: share(paid, paid + failed + left) };
}

export function salesReport(facts: SalesFacts, period: Period, now: Date, wanted?: string | null): SalesReport {
  const { demoId, plans } = facts;
  const clients = new Map(facts.clients.map((c) => [c.id, c]));
  const payments = facts.payments.filter((p) => p.clientId !== demoId);
  const kinds = paymentKinds(payments);
  const planLabel = (plan: Plan | null) => planName(plan, plans);
  const whatOf = (p: PaymentFact) => (p.purpose === "plan" ? `${planLabel(p.plan)} plan` : p.purpose === "addon" && p.item ? `Add-on: ${p.item}` : WHAT_LABEL[p.purpose]);

  const paid = payments.filter(isMoneyIn);
  const during = (days: { from: string; to: string }) => paid.filter((p) => inDays(p.paidAt, days));
  const inPeriod = during(period);
  const earlier = during(period.before);

  const currencies = tally([...inPeriod, ...earlier], (p) => p.currency)
    .map(({ key }) => ({ currency: key, ...totalsOf(inPeriod.filter((p) => p.currency === key)), before: totalsOf(earlier.filter((p) => p.currency === key)) }))
    // Prices are in dollars, so they come first; then where there were more payments.
    .sort((a, b) => Number(b.currency === "USD") - Number(a.currency === "USD") || b.payments - a.payments || a.currency.localeCompare(b.currency));
  const currency = (currencies.find((c) => c.currency === wanted) ?? currencies.find((c) => c.payments > 0) ?? currencies[0])?.currency ?? null;
  const own = inPeriod.filter((p) => p.currency === currency);

  const slots = slotsOf(period);
  const paidDay = (p: PaymentFact) => teamDay(p.paidAt!);
  const cents = (p: PaymentFact) => p.amountCents;

  // When clients pay: a renewal charged on its own keeps the gateway's hour, not theirs.
  const byHand = inPeriod.filter((p) => !p.renewalOf);
  const { hours, weekdays } = rhythm(byHand, (p) => p.paidAt!);

  const firsts = new Map<string, string>();
  for (const p of paidInOrder(paid)) if (!firsts.has(p.clientId)) firsts.set(p.clientId, p.id);
  const countsOf = (list: PaymentFact[]) => {
    const of = (kind: PaymentKind) => list.filter((p) => kinds.get(p.id) === kind).length;
    return { payments: list.length, payers: payersOf(list), firstTime: list.filter((p) => firsts.get(p.clientId) === p.id).length, autoRenewals: of("auto"), renewals: of("auto") + of("again"), newPlans: of("new"), changes: of("change") };
  };

  const country = (p: PaymentFact) => (p.kept ? p.kept.country : clients.get(p.clientId)?.country) ?? "unknown";
  const source = (p: PaymentFact) => (p.kept ? "Deleted accounts" : (facts.sources.get(p.clientId) ?? "Not known"));

  const ever = new Map<string, number>();
  for (const p of paid) if (p.currency === currency) ever.set(p.clientId, (ever.get(p.clientId) ?? 0) + p.amountCents);
  const topClients = moneyRows(own, (p) => p.clientId).map((row) => {
    const client = clients.get(row.key);
    return { ...row, name: client?.name ?? "A deleted account", href: client ? `/admin/clients/${client.id}` : null, everCents: ever.get(row.key) ?? row.cents };
  });

  // Checkouts: what clients started themselves. A deleted account's unpaid ones are gone, so its paid ones stay out too.
  const isCheckout = (p: PaymentFact) => p.method === "card" && p.amountCents > 0 && !p.renewalOf && !p.kept;
  const started = payments.filter((p) => isCheckout(p) && inDays(p.createdAt, period));
  const isLeft = (p: PaymentFact) => p.status === "failed" || (p.status === "pending" && now.getTime() - p.createdAt.getTime() >= CHECKOUT_LEFT_MS);
  const left = started.filter(isLeft);
  const lastPaid = new Map<string, number>();
  for (const p of paid) lastPaid.set(p.clientId, Math.max(lastPaid.get(p.clientId) ?? 0, p.paidAt!.getTime()));
  const leftClients = [...groupBy(left, (p) => p.clientId)];
  const back = ([id, list]: [string, PaymentFact[]]) => (lastPaid.get(id) ?? 0) > Math.max(...list.map((p) => p.createdAt.getTime()));

  // 320 Free trials: each is a payment with nothing, and its subscription says what came of it.
  const trials = payments.filter((p) => p.trialDays && p.status === "paid" && p.paidAt);
  const subscriptionOf = new Map(facts.subscriptions.map((s) => [s.firstPaymentId, s]));
  const chargedSubs = new Set(paid.flatMap((p) => (p.renewalOf ? [p.renewalOf] : [])));
  const trialRow = (days: { from: string; to: string }): TrialRow => {
    const own = trials.filter((p) => inDays(p.paidAt, days)).map((p) => subscriptionOf.get(p.id));
    const charged = own.filter((s) => s && chargedSubs.has(s.id)).length;
    return { started: own.length, charged, stopped: own.filter((s) => s && !chargedSubs.has(s.id) && (s.status === "canceled" || s.cancelAtPeriodEnd || Boolean(s.stopAskedAt))).length };
  };

  // Coupons that were used: counted when their payment is paid.
  const redeemed = facts.coupons.filter((c) => c.status === "redeemed" && c.clientId !== demoId && inDays(c.redeemedAt ?? c.createdAt, period));
  const coupons = [...groupBy(redeemed, (c) => `${c.code} ${c.currency}`)]
    .map(([key, list]) => ({ key, code: list[0]!.code, currency: list[0]!.currency, uses: list.length, fullCents: list.reduce((n, c) => n + c.fullCents, 0), offCents: list.reduce((n, c) => n + c.discountCents, 0) }))
    .sort((a, b) => b.uses - a.uses || b.offCents - a.offCents || a.code.localeCompare(b.code));

  // Subscriptions: the gateways' own, without the ones started with test keys.
  const subs = facts.subscriptions.filter((s) => !s.sandbox && s.clientId !== demoId && s.status !== "incomplete");
  const renews = (s: YallappSubscription) => s.status === "active" && !s.cancelAtPeriodEnd && !s.stopAskedAt;
  const soon = now.getTime() + RENEWING_DAYS * DAY_MS;
  const within = (at: Date | null) => at !== null && at.getTime() > now.getTime() && at.getTime() <= soon;
  const asRow = (list: { cents: number; currency: string }[]): MoneyRow[] =>
    [...groupBy(list, (x) => x.currency)].map(([key, rows]) => ({ key, name: key, cents: rows.reduce((n, r) => n + r.cents, 0), payments: rows.length })).sort((a, b) => b.payments - a.payments || a.key.localeCompare(b.key));
  const expected = asRow(subs.filter((s) => renews(s) && within(s.currentPeriodEnd)).map((s) => ({ cents: s.amountCents, currency: s.currency })));

  // Running plans, with what each last paid (with money: a plan given or covered by a coupon says nothing of its price).
  const demoApps = new Set(facts.apps.filter((a) => a.demo || a.clientId === demoId).map((a) => a.id));
  const lastPlan = new Map<string, PaymentFact>();
  for (const p of paidInOrder(payments)) if (p.purpose === "plan" && p.amountCents > 0) lastPlan.set(`${p.clientId}:${p.appId ?? ""}`, p);
  const running = facts.licences.filter((l) => l.expiresAt.getTime() > now.getTime() && l.clientId !== demoId && !demoApps.has(l.appId ?? "") && clients.get(l.clientId)?.status === "active");
  const priceOf = (l: { clientId: string; appId: string | null }) => lastPlan.get(`${l.clientId}:${l.appId ?? ""}`) ?? lastPlan.get(`${l.clientId}:`) ?? null;
  const selfRenewing = new Set(subs.filter((s) => s.purpose === "plan" && renews(s)).map((s) => s.appId));
  const ending = running.filter((l) => within(l.expiresAt) && !selfRenewing.has(l.appId));

  const recurring: { cents: number; currency: string; plan: Plan | null }[] = [];
  let lifetime = 0;
  let given = 0;
  let trial = 0;
  const trialUntil = new Map(trials.map((p) => [`${p.clientId}:${p.appId ?? ""}`, trialTime(p)!.until.getTime()]));
  for (const l of running) {
    const last = priceOf(l);
    if (isLifetimeEnd(l.expiresAt) || last?.months === 0) lifetime += 1;
    else if (!last && l.expiresAt.getTime() <= (trialUntil.get(`${l.clientId}:${l.appId ?? ""}`) ?? 0)) trial += 1;
    else if (!last) given += 1;
    else recurring.push({ cents: last.amountCents / last.months, currency: last.currency, plan: l.plan });
  }
  for (const s of subs) if (s.purpose === "addon" && renews(s) && s.months > 0) recurring.push({ cents: s.amountCents / s.months, currency: s.currency, plan: null });
  const monthly = [...groupBy(recurring, (r) => r.currency)]
    .map(([key, list]): MonthlyRevenue => ({
      currency: key,
      cents: Math.round(list.reduce((n, r) => n + r.cents, 0)),
      plans: list.filter((r) => r.plan).length,
      addons: list.filter((r) => !r.plan).length,
      byPlan: [...groupBy(list, (r) => r.plan ?? "addon")].map(([plan, rows]) => ({ key: plan, name: plan === "addon" ? "Add-ons" : planLabel(plan as Plan), cents: Math.round(rows.reduce((n, r) => n + r.cents, 0)), payments: rows.length })).sort((a, b) => b.cents - a.cents),
    }))
    .sort((a, b) => b.plans + b.addons - (a.plans + a.addons) || a.currency.localeCompare(b.currency));

  // Orders sold through Yallapp's own account; a refunded one gives its commission back.
  const orders = facts.commissions.filter((o) => !demoApps.has(o.appId));
  const kept = orders.filter((o) => o.status !== "refunded" && inDays(o.paidAt, period));
  const keptBefore = orders.filter((o) => o.status !== "refunded" && inDays(o.paidAt, period.before));
  const appNames = new Map(facts.apps.map((a) => [a.id, a.name || "Untitled app"]));
  const commission = (list: CommissionFact[]) => list.reduce((n, o) => n + o.commissionCents, 0);

  return {
    currencies,
    currency,
    slots,
    money: inSlots(own, slots, paidDay, cents),
    paymentsBySlot: inSlots(own, slots, paidDay),
    moneyBefore: slots.by === "day" ? inSlots(earlier.filter((p) => p.currency === currency), slotsOf(period.before, "day"), paidDay, cents) : null,
    hours,
    weekdays,
    byKind: moneyRows(own, (p) => kinds.get(p.id)!, (k) => KIND_LABEL[k as PaymentKind]),
    byWhat: moneyRows(own, (p) => p.purpose, (k) => WHAT_LABEL[k as keyof typeof WHAT_LABEL]),
    byAddon: moneyRows(own.filter((p) => p.purpose === "addon"), (p) => p.item ?? "Add-on"),
    byPlan: moneyRows(own.filter((p) => p.purpose === "plan"), (p) => planLabel(p.plan)),
    byPeriod: moneyRows(own.filter((p) => p.purpose === "plan"), (p) => String(p.months), (k) => monthsLabel(Number(k)), PERIOD_MONTHS.map(String)),
    byWay: moneyRows(own, paidThrough),
    byCountry: moneyRows(own, country, countryLabel),
    bySource: moneyRows(own, source),
    clients: topClients,
    counts: countsOf(inPeriod),
    before: countsOf(earlier),
    free: {
      now: payments.filter((p) => p.status === "paid" && p.amountCents === 0 && !p.trialDays && inDays(p.paidAt, period)).length,
      before: payments.filter((p) => p.status === "paid" && p.amountCents === 0 && !p.trialDays && inDays(p.paidAt, period.before)).length,
    },
    trials: { now: trialRow(period), before: trialRow(period.before), running: trial },
    fromBalance: moneyRows(payments.filter((p) => p.status === "paid" && p.method === "agency_balance" && inDays(p.paidAt, period)), (p) => p.currency),
    checkouts: {
      now: checkoutRow("all", "All", started, now),
      before: checkoutRow("all", "All", payments.filter((p) => isCheckout(p) && inDays(p.createdAt, period.before)), now),
      byWay: [...groupBy(started, paidThrough)].map(([key, list]) => checkoutRow(key, key, list, now)).sort((a, b) => b.started - a.started || a.name.localeCompare(b.name)),
      byWhat: [...groupBy(started, whatOf)].map(([key, list]) => checkoutRow(key, key, list, now)).sort((a, b) => b.started - a.started || a.name.localeCompare(b.name)),
      leftMoney: moneyRows(left, (p) => p.currency),
      leftClients: leftClients.length,
      cameBack: leftClients.filter(back).length,
      latest: leftClients
        .filter((entry) => !back(entry))
        .map(([id, list]) => ({ id, last: list.reduce((a, b) => (a.createdAt.getTime() > b.createdAt.getTime() ? a : b)) }))
        .sort((a, b) => b.last.createdAt.getTime() - a.last.createdAt.getTime())
        .map(({ id, last }) => ({ id, name: clients.get(id)?.name ?? "A deleted account", href: `/admin/clients/${id}`, what: whatOf(last), cents: last.amountCents, currency: last.currency, at: last.createdAt, failed: last.status === "failed" })),
    },
    coupons,
    subscriptions: {
      renewing: subs.filter(renews).length,
      late: subs.filter((s) => s.status === "past_due").length,
      stopping: subs.filter((s) => s.status === "active" && !renews(s)).length,
      stopped: subs.filter((s) => s.status === "canceled").length,
      started: subs.filter((s) => inDays(s.createdAt, period)).length,
      startedBefore: subs.filter((s) => inDays(s.createdAt, period.before)).length,
      byProvider: tally(subs.filter(renews), (s) => PROVIDER_NAME[s.provider]),
    },
    expected,
    ending: { plans: ending.length, money: asRow(ending.flatMap((l) => { const last = priceOf(l); return last ? [{ cents: last.amountCents, currency: last.currency }] : []; })) },
    monthly,
    notMonthly: { lifetime, given },
    commission: {
      byCurrency: [...groupBy([...kept, ...keptBefore], (o) => o.currency)]
        .map(([key]) => {
          const mine = kept.filter((o) => o.currency === key);
          return { key, name: key, cents: commission(mine), payments: mine.length, salesCents: mine.reduce((n, o) => n + o.totalCents, 0), beforeCents: commission(keptBefore.filter((o) => o.currency === key)) };
        })
        .sort((a, b) => b.payments - a.payments || a.key.localeCompare(b.key)),
      byApp: [...groupBy(kept, (o) => `${o.appId} ${o.currency}`)].map(([key, list]) => ({ key, name: appNames.get(list[0]!.appId) ?? "A deleted app", currency: list[0]!.currency, cents: commission(list), payments: list.length })).sort((a, b) => b.payments - a.payments || b.cents - a.cents),
      refunded: orders.filter((o) => o.status === "refunded" && inDays(o.paidAt, period)).length,
    },
  };
}

// The CSV --------------------------------------------------------------------

export function salesTables(r: SalesReport): CsvTable[] {
  const cur = r.currency ?? "";
  const money = (title: string, first: string, rows: MoneyRow[]): CsvTable => ({ title: `${title} (${cur || "no money"})`, head: [first, "Money", "Currency", "Payments"], rows: rows.map((x) => [x.name, csvMoney(x.cents, cur), cur, x.payments]) });
  const c = r.checkouts;
  const checkout = (x: CheckoutRow) => [x.name, x.started, x.paid, x.failed, x.left, x.open, x.rate];
  const checkoutHead = ["Started", "Paid", "Failed", "Left", "Still open", "Paid %"];
  return [
    { title: "Money taken", head: ["Currency", "Money", "Payments", "Average payment", "Clients who paid", "Money before", "Payments before"], rows: r.currencies.map((x) => [x.currency, csvMoney(x.cents, x.currency), x.payments, csvMoney(x.average, x.currency), x.payers, csvMoney(x.before.cents, x.currency), x.before.payments]) },
    {
      title: "Payments, every currency",
      head: ["Measure", "This period", "Before"],
      rows: [
        ["Payments", r.counts.payments, r.before.payments],
        ["Clients who paid", r.counts.payers, r.before.payers],
        ["Clients who paid for the first time", r.counts.firstTime, r.before.firstTime],
        ["New plans", r.counts.newPlans, r.before.newPlans],
        ["Renewals", r.counts.renewals, r.before.renewals],
        ["Renewals on their own", r.counts.autoRenewals, r.before.autoRenewals],
        ["Plan changes", r.counts.changes, r.before.changes],
        ["Plans a coupon paid in full", r.free.now, r.free.before],
        ["Free trials started", r.trials.now.started, r.trials.before.started],
        ["Of them, charged since", r.trials.now.charged, r.trials.before.charged],
        ["Of them, stopped before the charge", r.trials.now.stopped, r.trials.before.stopped],
      ],
    },
    { title: r.slots.by === "day" ? `Money by day (${cur})` : `Money by month (${cur})`, head: [r.slots.by === "day" ? "Day" : "Month", "Money", "Currency", "Payments"], rows: r.slots.keys.map((k, i) => [k, csvMoney(r.money[i]!, cur), cur, r.paymentsBySlot[i]!]) },
    { title: "Payments by hour (made by clients)", head: ["Hour", "Payments"], rows: HOURS.map((h, i) => [h, r.hours[i]!]) },
    { title: "Payments by weekday (made by clients)", head: ["Weekday", "Payments"], rows: WEEKDAYS.map((d, i) => [d, r.weekdays[i]!]) },
    money("New, renewed or changed", "Kind", r.byKind),
    money("What was paid for", "What", r.byWhat),
    money("Add-ons", "Add-on", r.byAddon),
    money("Plans", "Plan", r.byPlan),
    money("Periods", "Period", r.byPeriod),
    money("How it was paid", "Way", r.byWay),
    money("Countries", "Country", r.byCountry),
    money("Where the clients came from", "Source", r.bySource),
    { title: `Clients (${cur})`, head: ["Client", "Money", "Currency", "Payments", "Since the start"], rows: r.clients.map((x) => [x.name, csvMoney(x.cents, cur), cur, x.payments, csvMoney(x.everCents, cur)]) },
    { title: "Checkouts by way to pay", head: ["Way", ...checkoutHead], rows: [c.now, ...c.byWay].map(checkout) },
    { title: "Checkouts by what they were for", head: ["What", ...checkoutHead], rows: c.byWhat.map(checkout) },
    { title: "Clients who left a checkout and haven't paid since", head: ["Client", "What", "Money", "Currency", "When (UTC)", "How it ended"], rows: c.latest.map((x) => [x.name, x.what, csvMoney(x.cents, x.currency), x.currency, x.at.toISOString(), x.failed ? "Failed" : "Left"]) },
    { title: "Coupons used", head: ["Code", "Uses", "Full price", "Taken off", "Currency"], rows: r.coupons.map((x) => [x.code, x.uses, csvMoney(x.fullCents, x.currency), csvMoney(x.offCents, x.currency), x.currency]) },
    { title: "Plans paid from agencies' balances", head: ["Currency", "Money", "Payments"], rows: r.fromBalance.map((x) => [x.key, csvMoney(x.cents, x.key), x.payments]) },
    {
      title: "Subscriptions now",
      head: ["State", "Subscriptions"],
      rows: [
        ["Renewing on their own", r.subscriptions.renewing],
        ["Last renewal failed", r.subscriptions.late],
        ["Will stop at the end of what was paid", r.subscriptions.stopping],
        ["Stopped", r.subscriptions.stopped],
        ["Started in this period", r.subscriptions.started],
      ],
    },
    { title: "Renewals expected in the next 30 days", head: ["Currency", "Money", "Renewals"], rows: r.expected.map((x) => [x.key, csvMoney(x.cents, x.key), x.payments]) },
    { title: "Plans ending in the next 30 days without renewing on their own", head: ["Currency", "What they last paid", "Plans"], rows: r.ending.money.map((x) => [x.key, csvMoney(x.cents, x.key), x.payments]) },
    { title: "Monthly recurring revenue now", head: ["Currency", "Plan", "A month", "Running"], rows: r.monthly.flatMap((m) => [[m.currency, "All", csvMoney(m.cents, m.currency), m.plans + m.addons], ...m.byPlan.map((x) => [m.currency, x.name, csvMoney(x.cents, m.currency), x.payments])]) },
    { title: "Commission on orders sold through Yallapp", head: ["Currency", "Commission", "Orders", "Orders' total", "Commission before"], rows: r.commission.byCurrency.map((x) => [x.key, csvMoney(x.cents, x.key), x.payments, csvMoney(x.salesCents, x.key), csvMoney(x.beforeCents, x.key)]) },
    { title: "Commission by app", head: ["App", "Currency", "Commission", "Orders"], rows: r.commission.byApp.map((x) => [x.name, x.currency, csvMoney(x.cents, x.currency), x.payments]) },
  ];
}

