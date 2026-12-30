import type { DataStore } from "../data/store";
import type { License, PlanPayment } from "../data/types";
import { comparePlans, isPlan, mainPeriodOf, planPeriods, planPriceOf, suggestedPlanPrice, type Plan, type PlanInfo } from "../plans";
import { getPlans } from "../settings/platform";
import { isLifetimeEnd, LIFETIME_END, LIFETIME_MONTHS, monthsOfPeriod, periodEnd, periodOfMonths, renewingPeriodEnd } from "./periods";
import { TRIAL_CHARGE_HOURS } from "./trial";

/**
 * Moving an app to another plan (roadmap 13.3).
 *
 * - **Upgrade** (a higher plan, while the current one is active): starts at
 *   once. The client pays the new plan's full price for a full period, and
 *   the days left on the old plan are credited at their value: what those
 *   days cost on the old plan buys days on the new one. Example: 100 days
 *   left of $200/year on a $600/year plan add 33 days.
 * - **Downgrade** (a lower plan): never takes days away. It starts when the
 *   paid period ends (`nextPlan` from `nextPlanAt`). Choosing it without
 *   paying schedules it; paying for it now adds its period after the current
 *   end, from which the lower plan applies (291.12 paid again before that
 *   day, it still starts on it).
 * - **Same plan**, or any plan after the license ended: the period is added
 *   after the current end (or from today), as before. Paying for the current
 *   plan cancels a scheduled downgrade nothing was paid for.
 * - 133 **Periods**: any of the plan's periods (1, 6, 12, 24 or 36 months,
 *   or for life). A lifetime payment's end is for life (`LIFETIME_END`); an
 *   upgrade to a lifetime period starts now, a downgrade to one when the
 *   paid period ends. A lifetime license is changed by the team only
 *   (`lifetimeLocked`): what it is worth against another plan is the
 *   owner's call. 291.12 A higher plan paid for a while all the same (a bank
 *   transfer the team records, a page left open) runs for its period, then
 *   the plan paid for life goes on.
 * - 291.12 **A lower plan already paid, waiting for its day**
 *   (`scheduledIsPaid`: the license runs past that day). What was paid for
 *   it stays its own, never days of the higher plan: it can't be cancelled
 *   or replaced by another lower plan. The current plan paid again goes
 *   before it (it starts later by that much, and keeps its whole length); an
 *   upgrade credits what is left of both, each at its own price. A third
 *   plan isn't sold meanwhile (`planPaymentRefusal`); one paid all the same
 *   (a page left open) becomes days of the waiting plan, at its end.
 * - 320 **A free trial** (`trialTime`): the license runs its days and the few
 *   more a renewing plan has. Nothing was paid for them, so they are worth
 *   nothing in an upgrade; a plan paid by hand meanwhile starts when they end;
 *   and the trial's own first charge gives its period from that day, or from
 *   today when the client started the plan before.
 * - 291.12 **What a day cost**: the list price of the period it was paid
 *   with (a day of a 3-year period costs less than one of a month), never
 *   more than the main period's. In dollars, the official prices, or in
 *   pounds when one of the two plans has no dollar price; without prices to
 *   compare, the days carry over one for one.
 */

const DAY = 86_400_000;

/** What a plan change reads of a license. */
type PlanTime = Pick<License, "plan" | "expiresAt" | "nextPlan" | "nextPlanAt">;

/** The new end date: `months` after the later of now and the current end (133 for life with 0 months, or after a lifetime). */
export function extendedUntil(currentEnd: Date | null, months: number, now: Date): Date {
  // A month after 31 January is the last day of February, not 3 March.
  return periodEnd(currentEnd, months, now);
}

/** 133 A license paid for life: plan changes go through the team. */
export function lifetimeLocked(license: Pick<License, "expiresAt"> | null | undefined): boolean {
  return isLifetimeEnd(license?.expiresAt);
}

/** The plan a license is on now: a scheduled downgrade counts from its date, even before the daily job writes it. */
export function currentPlanId(license: Pick<License, "plan" | "nextPlan" | "nextPlanAt">, now: Date): Plan {
  if (license.nextPlan && isPlan(license.nextPlan) && license.nextPlanAt && license.nextPlanAt.getTime() <= now.getTime()) return license.nextPlan;
  return license.plan;
}

/** A downgrade waiting for the end of the period, or null. */
export function scheduledPlan(license: Pick<License, "plan" | "nextPlan" | "nextPlanAt"> | null, now: Date): { plan: Plan; at: Date } | null {
  if (!license?.nextPlan || !license.nextPlanAt || !isPlan(license.nextPlan)) return null;
  if (license.nextPlanAt.getTime() <= now.getTime()) return null;
  return { plan: license.nextPlan, at: license.nextPlanAt };
}

/** 291.12 Whether a period of the lower plan waiting for its day is paid already. If not, the license ends that day and the app pauses until it is. */
export function scheduledIsPaid(license: Pick<License, "expiresAt">, scheduled: { at: Date }): boolean {
  return license.expiresAt.getTime() > scheduled.at.getTime();
}

/** The lower plan waiting for its day when it's paid, or null. */
function paidNext(license: PlanTime, now: Date): { plan: Plan; at: Date } | null {
  const next = scheduledPlan(license, now);
  return next && scheduledIsPaid(license, next) ? next : null;
}

const active = (license: Pick<License, "expiresAt">, now: Date): boolean => license.expiresAt.getTime() > now.getTime();

/** 291.12 A paid period of one of the app's plans: its months (0: for life) and when it was paid. */
export interface PaidPeriod {
  plan: Plan;
  months: number;
  paidAt: Date;
  /** 320 Not paid: the app's free trial, not charged yet. */
  trial?: TrialTime;
}

/** 320 A free trial's time: when it's over (Stripe charges then), and 320.8 the latest its app stops when nothing was heard of that charge. */
export interface TrialTime {
  ends: Date;
  until: Date;
}

/** 320 The time a free trial's payment gives (its `trialDays`, from when it was confirmed); null for any other payment. */
export function trialTime(payment: Pick<PlanPayment, "trialDays" | "paidAt" | "createdAt">): TrialTime | null {
  if (!payment.trialDays) return null;
  const ends = new Date((payment.paidAt ?? payment.createdAt).getTime() + payment.trialDays * DAY);
  return { ends, until: new Date(ends.getTime() + TRIAL_CHARGE_HOURS * 3_600_000) };
}

/**
 * 291.12 The app's paid plan periods, newest first: what the days left on
 * its license were paid with. Payments our team deleted count (they gave
 * their time), and what an earlier owner paid before the app moved to this
 * account; one whose time isn't on the license yet doesn't. `appId` null:
 * the client's payments from before their first app. 320 A free trial is one
 * of them until its first charge gave its own time.
 */
export async function paidPeriods(store: DataStore, clientId: string, appId: string | null): Promise<PaidPeriod[]> {
  const payments = await store.listPlanPayments({ ...(appId ? { appId } : { clientId }), status: "paid", deleted: "with", limit: 500 });
  // The order their time was added in.
  const at = (p: (typeof payments)[number]) => (p.givenAt ?? p.paidAt ?? p.createdAt).getTime();
  const given = payments.filter((p) => (p.purpose ?? "plan") === "plan" && p.appId === appId && (p.givenAt || !p.undeliveredSince));
  const charged = given.some((p) => p.renewalOf);
  return given
    .sort((a, b) => at(b) - at(a))
    .flatMap((p) => {
      const trial = trialTime(p);
      if (!isPlan(p.plan) || (trial && charged)) return [];
      return [{ plan: p.plan, months: p.months, paidAt: p.paidAt ?? p.createdAt, ...(trial ? { trial } : {}) }];
    });
}

/**
 * 320 What a free trial does to the app's license when it starts: its days on
 * the plan. A plan our team gave the app meanwhile stays as it is.
 */
export function trialChangeFor(license: PlanTime | null, plan: PlanInfo, trial: TrialTime, now: Date): PlanChange {
  if (license && active(license, now)) return { kind: "renew", plan: license.plan, activeUntil: license.expiresAt, nextPlan: license.nextPlan ?? null, nextPlanAt: license.nextPlanAt ?? null, creditDays: 0 };
  return { kind: license ? "renew" : "activate", plan: plan.id, activeUntil: trial.until, nextPlan: null, nextPlanAt: null, creditDays: 0 };
}

/** 291.12 The prices days are compared in, the first both plans have: dollars, else pounds. */
const CURRENCIES = ["usdCents", "egpCents"] as const;
type PriceIn = (typeof CURRENCIES)[number];

/** The days a period of `months` runs from today. */
const daysOf = (months: number, now: Date): number => (extendedUntil(null, months, now).getTime() - now.getTime()) / DAY;

/** Whole days: what the sums above lose in their last decimals never costs one. */
const wholeDays = (days: number): number => Math.floor(days + 1e-6);

/**
 * What a day of the plan costs at its main price (133 its shortest timed
 * period's when the main one is lifetime), or with `months` at that period's
 * when the plan has it; null without a timed price in this currency.
 */
function perDayOf(plan: PlanInfo, now: Date, currency: PriceIn, months?: number): number | null {
  const periods = planPeriods(plan).filter((p) => p.key !== "lifetime");
  const wanted = months !== undefined ? periodOfMonths(months) : mainPeriodOf(plan);
  const period = periods.find((p) => p.key === wanted) ?? periods[0];
  const m = period ? monthsOfPeriod(period.key) : null;
  const cents = period?.price[currency];
  return m && cents ? cents / daysOf(m, now) : null;
}

/**
 * 291.12 What a whole period of the plan is worth: its list price (the
 * suggested one for a period the team took off sale), never more than its
 * days at the main price. Null without a price in this currency.
 */
function periodWorth(plan: PlanInfo, months: number, now: Date, currency: PriceIn): number | null {
  const key = periodOfMonths(months);
  const price = key ? (planPriceOf(plan, key) ?? suggestedPlanPrice(plan, key)) : null;
  if (price && !price[currency]) return null;
  if (months === LIFETIME_MONTHS) return price?.[currency] ?? null;
  const day = perDayOf(plan, now, currency);
  if (!day) return null;
  return price ? Math.min(price[currency]!, day * daysOf(months, now)) : day * daysOf(months, now);
}

/**
 * 291.12 What the last `days` of the plan's time cost: from the end
 * backwards, each payment of the plan covers its own months at their price;
 * days no payment covers, at the main price.
 */
function daysWorth(plan: PlanInfo, days: number, history: readonly PaidPeriod[], now: Date, currency: PriceIn): number | null {
  const day = perDayOf(plan, now, currency);
  if (!day) return null;
  let left = days;
  let worth = 0;
  for (const paid of history) {
    if (left <= 0) break;
    if (paid.plan !== plan.id || paid.months === LIFETIME_MONTHS || paid.trial) continue;
    const period = periodWorth(plan, paid.months, now, currency);
    if (period === null) return null;
    const covers = Math.min(left, daysOf(paid.months, now));
    worth += (period * covers) / daysOf(paid.months, now);
    left -= covers;
  }
  return worth + left * day;
}

/** The time left on `from` in days of `to` at the paid period's price, not rounded. */
function creditOf(from: PlanInfo, to: PlanInfo, remainingMs: number, now: Date, months: number | undefined, history: readonly PaidPeriod[]): number {
  if (remainingMs <= 0) return 0;
  const days = remainingMs / DAY;
  for (const currency of CURRENCIES) {
    const worth = daysWorth(from, days, history, now, currency);
    const day = perDayOf(to, now, currency, months);
    if (worth !== null && day) return worth / day;
  }
  return days;
}

/** Days of `to` that the time left on `from` is worth (see the rules above); 133 at the paid period's price of `to`. */
export function creditDays(from: PlanInfo, to: PlanInfo, remainingMs: number, now: Date, months?: number, history: readonly PaidPeriod[] = []): number {
  return wholeDays(creditOf(from, to, remainingMs, now, months, history));
}

/** 291.12 Days of `to`, at its main price, that a whole period of `paid` is worth. */
function periodInDaysOf(paid: PlanInfo, months: number, to: PlanInfo, now: Date): number {
  for (const currency of CURRENCIES) {
    const worth = periodWorth(paid, months, now, currency);
    const day = perDayOf(to, now, currency);
    if (worth !== null && day) return wholeDays(worth / day);
  }
  return wholeDays(daysOf(months, now));
}

export type PlanChangeKind = "activate" | "renew" | "upgrade" | "downgrade";

export interface PlanChange {
  kind: PlanChangeKind;
  /** The license's plan after the payment. */
  plan: Plan;
  activeUntil: Date;
  /** The plan that starts later (null clears any scheduled one): a downgrade, or 291.12 one paid before that waits longer. */
  nextPlan: Plan | null;
  nextPlanAt: Date | null;
  /** Upgrade: days of the new plan credited for the unused days. 291.12 A third plan paid while another waits: the days it gave that one. */
  creditDays: number;
}

/**
 * What a paid period of `paid` does to the app's license (none yet: its
 * first activation). `months` is the payment's period (133 0: for life).
 * 291.12 `history` is what the days left were paid with (`paidPeriods`);
 * `renews`: the gateway charges the next period on its own, so the paid
 * plan's own time runs a few days past this one (periods.ts). 320 `charged`:
 * the gateway charged it on its own (a renewal), which for a free trial is the
 * end of it: the period runs from the trial's end, whenever we hear of it,
 * from today when the client started the plan sooner, and 320.8 from today
 * too when the app had stopped meanwhile, which nobody pays for.
 */
export function planChangeFor(
  held: PlanTime | null,
  paid: PlanInfo,
  months: number,
  plans: Record<Plan, PlanInfo>,
  now: Date,
  options: { renews?: boolean; history?: PaidPeriod[]; charged?: boolean } = {},
): PlanChange {
  const { renews = false, history = [], charged = false } = options;
  // 320 A license with nothing but its trial: it ends with the trial itself, and with the first charge when that comes sooner.
  const free = history.find((p) => p.trial);
  const trial = free?.trial ?? null;
  const onlyTrial = held !== null && trial !== null && held.expiresAt.getTime() <= trial.until.getTime();
  const license = onlyTrial ? { ...held, expiresAt: charged && trial.ends.getTime() > now.getTime() ? now : trial.ends } : held;
  const from = onlyTrial && charged && active(held, now) && trial.ends.getTime() < now.getTime() ? trial.ends : now;
  const paidUntil = (end: Date) => (renews ? renewingPeriodEnd(end, months, from) : end);
  if (!license || !active(license, now)) {
    return { kind: license ? "renew" : "activate", plan: paid.id, activeUntil: paidUntil(extendedUntil(license?.expiresAt ?? null, months, from)), nextPlan: null, nextPlanAt: null, creditDays: 0 };
  }
  const current = currentPlanId(license, now);
  const next = paidNext(license, now);
  const forLife = lifetimeLocked(license);
  const direction = comparePlans(current, paid.id, plans);
  if (direction === 0) {
    if (!next || months === LIFETIME_MONTHS) {
      return { kind: "renew", plan: current, activeUntil: paidUntil(extendedUntil(license.expiresAt, months, now)), nextPlan: null, nextPlanAt: null, creditDays: 0 };
    }
    // 291.12 Before the plan already paid, which starts later and ends later by the same time.
    const at = paidUntil(extendedUntil(next.at, months, now));
    const end = forLife ? license.expiresAt : new Date(license.expiresAt.getTime() + at.getTime() - next.at.getTime());
    return { kind: "renew", plan: current, activeUntil: end, nextPlan: next.plan, nextPlanAt: at, creditDays: 0 };
  }
  if (direction > 0) {
    // 133 For life from today: nothing to credit.
    if (months === LIFETIME_MONTHS) return { kind: "upgrade", plan: paid.id, activeUntil: extendedUntil(null, months, now), nextPlan: null, nextPlanAt: null, creditDays: 0 };
    const credit = (plan: Plan, from: Date, to: Date) => (isLifetimeEnd(to) ? 0 : creditOf(plans[plan], paid, to.getTime() - from.getTime(), now, months, history));
    // 291.12 The current plan's days, then those of the lower one already paid.
    // 320 Nothing was paid for what is left of the plan's trial.
    const paidFrom = trial && free?.plan === current && trial.ends.getTime() > now.getTime() ? trial.ends : now;
    const days = wholeDays(credit(current, paidFrom, next?.at ?? license.expiresAt) + (next ? credit(next.plan, next.at, license.expiresAt) : 0));
    const end = paidUntil(new Date(extendedUntil(null, months, now).getTime() + days * DAY));
    // 291.12 What is paid for life goes on after it.
    if (forLife) return { kind: "upgrade", plan: paid.id, activeUntil: license.expiresAt, nextPlan: next?.plan ?? current, nextPlanAt: end, creditDays: days };
    return { kind: "upgrade", plan: paid.id, activeUntil: end, nextPlan: null, nextPlanAt: null, creditDays: days };
  }
  if (next && next.plan !== paid.id) {
    // 291.12 A third plan, paid all the same: days of the plan that waits, never of the current one.
    const days = forLife ? 0 : periodInDaysOf(paid, months, plans[next.plan], now);
    const end = new Date(Math.min(license.expiresAt.getTime() + days * DAY, LIFETIME_END.getTime()));
    return { kind: "downgrade", plan: current, activeUntil: end, nextPlan: next.plan, nextPlanAt: next.at, creditDays: days };
  }
  // 291.12 Nothing starts after a plan paid for life.
  if (forLife && !next) return { kind: "renew", plan: current, activeUntil: license.expiresAt, nextPlan: null, nextPlanAt: null, creditDays: 0 };
  return {
    kind: "downgrade",
    plan: current,
    activeUntil: paidUntil(extendedUntil(license.expiresAt, months, now)),
    nextPlan: paid.id,
    // 291.12 Paid again before it starts (a subscription's renewal, or by hand): still on the day first set, when the higher plan's paid time ends.
    nextPlanAt: next?.at ?? license.expiresAt,
    creditDays: 0,
  };
}

/** 291.12 The lower plan that comes next is paid: it is neither cancelled nor changed for another. */
export const NEXT_PLAN_PAID_ERROR = "Your next plan is already paid and starts on its day. You can pay for it or for your current plan again, or upgrade.";
/** 291.12 Something changed the plan (a payment, our team) between reading it and writing. */
export const PLAN_CHANGED_ERROR = "Your plan changed in the meantime. Reload the page and check it.";

/**
 * 291.12 Why the app can't pay for this plan now, or null when it can: while
 * a lower plan is paid and waits for its day, a third plan has no time of
 * its own to start (see the rules above).
 */
export function planPaymentRefusal(license: PlanTime | null | undefined, plan: Plan | Pick<PlanInfo, "id">, plans: Record<Plan, PlanInfo>, now: Date): string | null {
  const next = license ? paidNext(license, now) : null;
  const id = typeof plan === "string" ? plan : plan.id;
  if (!license || !next || id === next.plan || comparePlans(currentPlanId(license, now), id, plans) >= 0) return null;
  return NEXT_PLAN_PAID_ERROR;
}

export type ScheduleResult = { ok: true; at: Date } | { ok: false; error: string };

/** Why the app can't move to this lower plan at the end of its paid period; null when it can. */
export async function downgradeRefusal(store: DataStore, license: License, to: Plan, now: Date): Promise<string | null> {
  if (!active(license, now)) return "This plan has ended. Choose a plan and pay for it to start again.";
  // 291.12 The plan already paid comes next, on the day it was given.
  if (paidNext(license, now)) return NEXT_PLAN_PAID_ERROR;
  // 133 A lifetime license never reaches its end: the team changes it.
  if (lifetimeLocked(license)) return "Your plan is for life. Message us on WhatsApp to change it.";
  if (comparePlans(currentPlanId(license, now), to, await getPlans(store)) >= 0) return "Choose a lower plan, or upgrade by card.";
  return null;
}

/**
 * A downgrade without paying now: the app moves to `to` when the paid
 * period ends. 291.12 A plan that renews on its own is stopped first
 * (lib/billing/subscriptions.ts scheduleDowngradeOf): its renewal would
 * charge the higher plan again and drop the change.
 */
export async function scheduleDowngrade(store: DataStore, license: License, to: Plan, now: Date): Promise<ScheduleResult> {
  const refusal = await downgradeRefusal(store, license, to, now);
  if (refusal) return { ok: false, error: refusal };
  if (!(await store.changeLicense(license, { nextPlan: to, nextPlanAt: license.expiresAt }, now))) return { ok: false, error: PLAN_CHANGED_ERROR };
  return { ok: true, at: license.expiresAt };
}

/** Staying on the current plan: drops the lower one waiting for its day, 291.12 unless it's paid. `at`: the end of the plan. */
export async function cancelScheduledPlan(store: DataStore, license: License, now: Date): Promise<ScheduleResult> {
  if (!license.nextPlan) return { ok: true, at: license.expiresAt };
  if (paidNext(license, now)) return { ok: false, error: NEXT_PLAN_PAID_ERROR };
  // Its day has come: it is the app's plan now, whatever the page showed.
  if (license.nextPlanAt && license.nextPlanAt.getTime() <= now.getTime()) return { ok: false, error: PLAN_CHANGED_ERROR };
  if (!(await store.changeLicense(license, { nextPlan: null, nextPlanAt: null }, now))) return { ok: false, error: PLAN_CHANGED_ERROR };
  return { ok: true, at: license.expiresAt };
}

/** The daily job: downgrades whose date came are written into the license's plan. 291.12 A license changed since it was read (an upgrade just paid) is left to the next run. */
export async function applyDuePlanChanges(store: DataStore, now: Date): Promise<number> {
  let applied = 0;
  for (const license of await store.listLicenses()) {
    if (!license.nextPlan || !license.nextPlanAt || license.nextPlanAt.getTime() > now.getTime()) continue;
    if (await store.changeLicense(license, isPlan(license.nextPlan) ? { plan: license.nextPlan, nextPlan: null, nextPlanAt: null } : { nextPlan: null, nextPlanAt: null }, now)) applied++;
  }
  return applied;
}
