import { DELIVER_WITHIN_DAYS, DELIVERY_TRY_MS } from "../billing/delivery";
import { GROUP_PAY_LINK_MINUTES } from "../catalog/settings";
import type { CourseOrder } from "../community/engage/store";
import type { DataStore } from "../data/store";
import type { AgencySale, PaymentProviderId, PendingPayment, TemplateOrder } from "../data/types";
import { rotated } from "../jobs/budget";
import { PAYABLE_HOURS } from "./payable";
import { isPaymentProvider, PAYMENT_PROVIDERS } from "./provider";
import { settleAgencySaleRecord, settleDonationRecord, settleOrderRecord, settlePlanRecord, type Settled, type Trigger } from "./settle";

/**
 * 80.3 Payments left pending, checked with the provider. A payment is
 * settled when the provider calls back (iyzico's callback, Kashier's and
 * Fawaterk's redirect and webhook, lib/payments/settle.ts). When that call
 * never comes (the customer closed the page, the webhook was lost), the
 * order, plan payment or donation would stay pending though it was paid.
 * The frequent job asks the provider about each one, through the same settle
 * functions: first once the callback had its time (iyzico: once its
 * payment page has expired, 30 minutes, since its "not paid" is final and
 * fails a plan payment), then every hour, for as long as it can still be paid
 * (iyzico's page: a few hours, for its last callback; Kashier's session for
 * two days; a Fawaterk reference, paid at a kiosk, for a week; 96.1 a Stripe
 * Checkout Session for a day; a PayPal order, approved and not yet captured,
 * for three days). A payment confirmed this way is delivered and its emails sent as
 * if the provider had called back; one that isn't paid stays pending.
 *
 * 291.12 The purchases too: a Studio Market template, a Community course and
 * what a client pays its agency, on the agency's own gateway. Stripe and
 * PayPal only send the buyer back (Stripe's webhook names Yallapp's own
 * payments, settle.ts settleOtherPurchase, never an agency's), so one who
 * paid and closed the page was given nothing. Nothing is kept of when a
 * purchase was last asked about: its turns come from its age, with the same
 * waits. The first is in three runs in a row, since nothing tells whether
 * the run before got to it. A template that was paid and not given (the
 * server stopped on the way) has its turns too.
 */

/** The callback's time, before a payment is asked about, by provider. */
export const FIRST_CHECK_MINUTES: Record<PaymentProviderId, number> = { iyzico: 45, kashier: 10, fawaterk: 10, stripe: 10, paypal: 10 };
/** Then every hour. */
export const CHECK_EVERY_MINUTES = 60;

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
/** How long a payment is asked about. 291.12 An hour past the last moment it can be paid, so one paid in its last hour is seen too; a group order's link works for a day (289.16), so its payment may start that late. */
const askedForMs = (provider: PaymentProviderId, groupOrder = false) => PAYABLE_HOURS[provider] * HOUR + (CHECK_EVERY_MINUTES + (groupOrder ? GROUP_PAY_LINK_MINUTES : 0)) * MINUTE;
const LONGEST_MS = Math.max(...PAYMENT_PROVIDERS.map((p) => askedForMs(p, true)));
const SOONEST_MS = Math.min(...Object.values(FIRST_CHECK_MINUTES)) * MINUTE;
/** Read in one run, to find the ones that are due. */
const LOOK_AT = 200;
/** The frequent job runs every five minutes (netlify/functions/frequent-jobs.mts). */
const RUN_MS = 5 * MINUTE;
const RUNS_BETWEEN = (CHECK_EVERY_MINUTES * MINUTE) / RUN_MS;
/** 291.12 The runs a purchase's first turn is in. */
const FIRST_RUNS = 3;

/** 291.12 What is bought outside the orders, plan payments and donations. */
export type PendingPurchase = { kind: "template"; record: TemplateOrder } | { kind: "course"; record: CourseOrder } | { kind: "agency"; record: AgencySale };

export type Settlers = {
  order: typeof settleOrderRecord;
  plan: typeof settlePlanRecord;
  donation: typeof settleDonationRecord;
  template: (store: DataStore, order: TemplateOrder, trigger: Trigger) => Promise<Settled>;
  course: (order: CourseOrder, trigger: Trigger) => Promise<Settled>;
  agency: typeof settleAgencySaleRecord;
};

export interface PendingDeps {
  store: DataStore;
  now: Date;
  /** Stops taking new payments after this long. */
  budgetMs?: number;
  /** Payments asked about in one run, at most. */
  limit?: number;
  clock?: () => Date;
  /** How each kind is settled (tests: stand-ins). */
  settle?: Partial<Settlers>;
}

export interface PendingReport {
  checked: number;
  paid: number;
  /** Older than their provider takes payments for: left as they are, 291.12 and not looked at again. */
  skipped: number;
}

const DEFAULT_SETTLERS: Settlers = {
  order: settleOrderRecord,
  plan: settlePlanRecord,
  donation: settleDonationRecord,
  // Loaded when one is due: most runs have none.
  template: async (store, order, trigger) => (await import("../studio-market/payment")).settleTemplateRecord(store, order, trigger),
  course: async (order, trigger) => (await import("../community/engage/course-payment")).settlePendingCourse(order, trigger),
  agency: settleAgencySaleRecord,
};

function providerOf(payment: PendingPayment | PendingPurchase): string {
  if (payment.kind === "agency") return payment.record.method;
  if (payment.kind === "course") return payment.record.provider;
  return payment.record.paymentProvider ?? "iyzico";
}

/** The trigger a provider's callback would bring: its reference, kept when the payment started (iyzico's token too). */
export function triggerFor(payment: PendingPayment | PendingPurchase): Trigger {
  const provider = providerOf(payment) as PaymentProviderId;
  const ref = payment.record.providerRef ?? null;
  return provider === "iyzico" ? { provider, iyzicoToken: ref ?? undefined } : { provider, providerRef: ref };
}

function settleOne(settle: Settlers, store: DataStore, payment: PendingPayment | PendingPurchase): Promise<Settled> {
  const trigger = triggerFor(payment);
  if (payment.kind === "order") return settle.order(store, payment.record, trigger);
  if (payment.kind === "plan") return settle.plan(store, payment.record, trigger);
  if (payment.kind === "donation") return settle.donation(store, payment.record, trigger);
  if (payment.kind === "template") return settle.template(store, payment.record, trigger);
  if (payment.kind === "course") return settle.course(payment.record, trigger);
  return settle.agency(store, payment.record, trigger);
}

/** One run: the payments due a check, as many as the budget allows. One that fails, or a list that can't be read, never stops the others. */
export async function checkPendingPayments(deps: PendingDeps): Promise<PendingReport> {
  const { store, now } = deps;
  const clock = deps.clock ?? (() => new Date());
  const settle: Settlers = { ...DEFAULT_SETTLERS, ...deps.settle };
  const limit = deps.limit ?? 20;
  const started = clock().getTime();
  const timeUp = () => deps.budgetMs !== undefined && clock().getTime() - started >= deps.budgetMs;
  const report: PendingReport = { checked: 0, paid: 0, skipped: 0 };
  const [purchases, payments] = await Promise.all([duePurchases(store, now), duePayments(store, now, limit)]);
  // One of each in turn, the purchases first: one that isn't reached now may wait an hour, a payment only until the next run.
  for (const [i, payment] of inTurn(purchases, payments.due).slice(0, limit).entries()) {
    if (i > 0 && timeUp()) break;
    try {
      // Noted first: a payment the provider can't answer about now isn't asked again in this hour.
      if (payment.kind === "order" || payment.kind === "plan" || payment.kind === "donation") await store.markPaymentChecked(payment.kind, payment.record.id, now);
      report.checked++;
      if ((await settleOne(settle, store, payment)).status === "paid") report.paid++;
    } catch (error) {
      failed(`${payment.kind} ${payment.record.id}`, error);
    }
  }
  // 291.12 Noted as asked at the end of the longest time any payment is asked about: they never take another one's place.
  for (const { kind, record } of payments.tooOld) {
    if (timeUp()) break;
    try {
      await store.markPaymentChecked(kind, record.id, new Date(record.createdAt.getTime() + LONGEST_MS));
      report.skipped++;
    } catch (error) {
      failed(`${kind} ${record.id}`, error);
    }
  }
  return report;
}

function failed(what: string, error: unknown): void {
  console.error("[payments] pending check", what, error instanceof Error ? error.message : String(error));
}

function inTurn<A, B>(a: readonly A[], b: readonly B[]): (A | B)[] {
  return Array.from({ length: Math.max(a.length, b.length) }, (_, i) => [...a.slice(i, i + 1), ...b.slice(i, i + 1)]).flat();
}

async function listed<T>(what: string, list: () => Promise<T[]>): Promise<T[]> {
  try {
    return await list();
  } catch (error) {
    failed(what, error);
    return [];
  }
}

/** The orders, plan payments and donations not asked about within the hour, and those past the time their provider takes payments for. */
async function duePayments(store: DataStore, now: Date, limit: number): Promise<{ due: PendingPayment[]; tooOld: PendingPayment[] }> {
  const pending = await listed("payments", () =>
    store.listPendingPayments({
      startedAfter: new Date(now.getTime() - LONGEST_MS),
      startedBefore: new Date(now.getTime() - SOONEST_MS),
      checkedBefore: new Date(now.getTime() - CHECK_EVERY_MINUTES * MINUTE),
      limit: Math.max(limit, LOOK_AT),
    }),
  );
  const age = (p: PendingPayment) => now.getTime() - p.record.createdAt.getTime();
  const tooOld = pending.filter((p) => age(p) > askedForMs(p.record.paymentProvider ?? "iyzico", p.kind === "order" && Boolean(p.record.groupBuy)));
  // Its callback may still come (iyzico's page may still be open): asked at a later run.
  const due = pending.filter((p) => !tooOld.includes(p) && age(p) >= FIRST_CHECK_MINUTES[p.record.paymentProvider ?? "iyzico"] * MINUTE);
  return { due: due.slice(0, limit), tooOld };
}

/** The purchases whose turn is in this run: the first turns, then the later ones, starting with another one each hour, so none is always the one left out. */
async function duePurchases(store: DataStore, now: Date): Promise<PendingPurchase[]> {
  // A run starts a moment after its five minutes' mark: that mark is its time, so no turn falls between two runs.
  const at = Math.round(now.getTime() / RUN_MS) * RUN_MS;
  const window = { startedAfter: new Date(at - LONGEST_MS), startedBefore: new Date(at - SOONEST_MS) };
  const [templates, cutShort, courses, sales] = await Promise.all([
    listed("templates", () => store.listTemplateOrders({ status: "pending", ...window })),
    listed("templates paid and not given", () => store.listTemplateOrders({ status: "paid", undelivered: true })),
    listed("courses", async () => (await import("../community/engage/course-payment")).pendingCourseOrders(window)),
    listed("agencies' sales", () => store.listAgencySales({ status: "pending", ...window, limit: LOOK_AT })),
  ]);
  const first: PendingPurchase[] = [];
  const later: PendingPurchase[] = [];
  const turn = (purchase: PendingPurchase, since: Date, waitMs: number, untilMs: number) => {
    const waited = at - since.getTime() - waitMs;
    const runs = Math.floor(waited / RUN_MS);
    if (runs < 0 || waited + waitMs > untilMs || (runs >= FIRST_RUNS && runs % RUNS_BETWEEN !== 0)) return;
    (runs < FIRST_RUNS ? first : later).push(purchase);
  };
  const pending: PendingPurchase[] = [
    ...templates.map((record) => ({ kind: "template" as const, record })),
    ...courses.map((record) => ({ kind: "course" as const, record })),
    ...sales.map((record) => ({ kind: "agency" as const, record })),
  ];
  for (const purchase of pending) {
    const provider = providerOf(purchase);
    // A transfer to the agency has no gateway to ask; without its reference, nor has the gateway a payment.
    if (isPaymentProvider(provider) && purchase.record.providerRef) turn(purchase, purchase.record.createdAt, FIRST_CHECK_MINUTES[provider] * MINUTE, askedForMs(provider));
  }
  for (const record of cutShort) if (record.paidAt) turn({ kind: "template", record }, record.paidAt, DELIVERY_TRY_MS, DELIVER_WITHIN_DAYS * 24 * HOUR);
  return [...first, ...rotated(later, Math.floor(at / HOUR))];
}
