import { describe, expect, it, vi } from "vitest";
import { LIFETIME_END, type PeriodMonths } from "@/lib/billing/periods";
import {
  applyDuePlanChanges,
  cancelScheduledPlan,
  creditDays,
  NEXT_PLAN_PAID_ERROR,
  paidPeriods,
  PLAN_CHANGED_ERROR,
  planChangeFor,
  planPaymentRefusal,
  scheduleDowngrade,
  scheduledIsPaid,
  scheduledPlan,
  type PaidPeriod,
  type PlanChange,
} from "@/lib/billing/plan-change";
import { newId } from "@/lib/crypto/tokens";
import type { MemoryStore } from "@/lib/data/memory";
import type { License, PlanPayment } from "@/lib/data/types";
import { planPriceOf, plansWith, type Plan } from "@/lib/plans";
import { days, NOW, setupClient } from "./helpers";

/**
 * 291.12 What was paid for a plan stays that plan's: a lower one already paid
 * is neither cancelled nor changed for another, the current plan paid again
 * goes before it, an upgrade credits both, each at its own price, and the
 * days left are worth what they were paid. In the review's own numbers: an
 * app on Pro until 24 November 2026 that pays a year of Growth.
 */

const DAY = 86_400_000;
/** The end of a day, as every period ends. */
const at = (day: string) => new Date(`${day}T23:59:59.999Z`);
const NOV_24 = at("2026-11-24");

/** In dollars a month, with the suggested prices for the rest (a year is 20% off); pounds at 50 a dollar. */
const priced = (usd: number, over: object = {}) => ({ version: 2, priceCents: usd * 50 * 100, usdCents: usd * 100, onRequest: false, billingMonths: 1, ...over });
const period = (usd: number, on = true) => ({ on, egpCents: usd * 50 * 100, usdCents: usd * 100 });
/** Starter $10, Growth $20 (3 years for $400), Pro $40 and Business $100 a month. */
const PLANS = plansWith({ starter: priced(10), growth: priced(20, { periods: { "36": period(400) } }), pro: priced(40), business: priced(100) } as never);

type Time = Pick<License, "plan" | "expiresAt" | "nextPlan" | "nextPlanAt">;
const time = (plan: Plan, expiresAt: Date, next: { plan: Plan; at: Date } | null = null): Time => ({ plan, expiresAt, nextPlan: next?.plan ?? null, nextPlanAt: next?.at ?? null });
/** The license after the payment. */
const after = (c: PlanChange): Time => ({ plan: c.plan, expiresAt: c.activeUntil, nextPlan: c.nextPlan, nextPlanAt: c.nextPlanAt });
const paid = (plan: Plan, months: PeriodMonths, paidAt = NOW): PaidPeriod => ({ plan, months, paidAt });
const pay = (license: Time | null, plan: Plan, months: PeriodMonths, options: { now?: Date; renews?: boolean; history?: PaidPeriod[]; plans?: typeof PLANS } = {}) => {
  const { now = NOW, plans = PLANS, ...rest } = options;
  return planChangeFor(license, plans[plan], months, plans, now, rest);
};

/** The license with these fields, as a page reads it then. */
async function withFields(store: MemoryStore, id: string, over: Partial<Pick<License, "plan" | "expiresAt" | "nextPlan" | "nextPlanAt">>): Promise<License> {
  await store.updateLicense(id, over, NOW);
  return structuredClone((await store.getLicenseById(id))!);
}

/** Pro until 24 November 2026, then the year of Growth that was paid. */
const PRO = time("pro", NOV_24);
const PRO_THEN_GROWTH = time("pro", at("2027-11-24"), { plan: "growth", at: NOV_24 });

describe("291.12 a lower plan already paid", () => {
  it("is Pro to its day, then the year of Growth", () => {
    const change = pay(PRO, "growth", 12);
    expect(change).toEqual({ kind: "downgrade", plan: "pro", activeUntil: at("2027-11-24"), nextPlan: "growth", nextPlanAt: NOV_24, creditDays: 0 });
    expect(after(change)).toEqual(PRO_THEN_GROWTH);
    expect(scheduledIsPaid(PRO_THEN_GROWTH, scheduledPlan(PRO_THEN_GROWTH as License, NOW)!)).toBe(true);
  });

  it("can't be cancelled: that would be a year of Pro for Growth's price", async () => {
    // A year, a month (kept each month: Pro at $20 for good) and for life.
    for (const expiresAt of [at("2027-11-24"), at("2026-12-24"), LIFETIME_END]) {
      const { store, license } = await setupClient({ plan: "pro", activeUntil: NOV_24 });
      const bought = await withFields(store, license!.id, { expiresAt, nextPlan: "growth", nextPlanAt: NOV_24 });
      expect(await cancelScheduledPlan(store, bought, NOW)).toEqual({ ok: false, error: NEXT_PLAN_PAID_ERROR });
      expect(await store.getLicenseById(license!.id)).toMatchObject({ plan: "pro", expiresAt, nextPlan: "growth", nextPlanAt: NOV_24 });
    }
  });

  it("isn't changed for another lower plan, or for itself", async () => {
    const { store, license } = await setupClient({ plan: "pro", activeUntil: NOV_24 });
    const bought = await withFields(store, license!.id, { expiresAt: at("2027-11-24"), nextPlan: "growth", nextPlanAt: NOV_24 });
    for (const to of ["starter", "growth"] as const) expect(await scheduleDowngrade(store, bought, to, NOW), to).toEqual({ ok: false, error: NEXT_PLAN_PAID_ERROR });
    expect(await store.getLicenseById(license!.id)).toMatchObject({ plan: "pro", expiresAt: at("2027-11-24"), nextPlan: "growth", nextPlanAt: NOV_24 });
    // On Growth since: Starter can be chosen for its end.
    expect(await scheduleDowngrade(store, bought, "starter", at("2026-11-25"))).toEqual({ ok: true, at: at("2027-11-24") });
  });

  it("one nothing was paid for is dropped and changed as before", async () => {
    const { store, license } = await setupClient({ plan: "pro", activeUntil: NOV_24 });
    expect(await scheduleDowngrade(store, license!, "growth", NOW)).toEqual({ ok: true, at: NOV_24 });
    const waiting = (await store.getLicenseById(license!.id))!;
    expect(await scheduleDowngrade(store, waiting, "starter", NOW)).toEqual({ ok: true, at: NOV_24 });
    const other = (await store.getLicenseById(license!.id))!;
    expect(other).toMatchObject({ plan: "pro", expiresAt: NOV_24, nextPlan: "starter", nextPlanAt: NOV_24 });
    expect(await cancelScheduledPlan(store, other, NOW)).toEqual({ ok: true, at: NOV_24 });
    const kept = (await store.getLicenseById(license!.id))!;
    expect(kept).toMatchObject({ plan: "pro", expiresAt: NOV_24, nextPlan: null, nextPlanAt: null });
    // Nothing to drop any more.
    expect(await cancelScheduledPlan(store, kept, NOW)).toEqual({ ok: true, at: NOV_24 });
    // Paying Pro drops it too, and any plan can be paid.
    const unpaid = time("pro", NOV_24, { plan: "growth", at: NOV_24 });
    expect(pay(unpaid, "pro", 1)).toEqual({ kind: "renew", plan: "pro", activeUntil: at("2026-12-24"), nextPlan: null, nextPlanAt: null, creditDays: 0 });
    expect(pay(unpaid, "starter", 1)).toEqual({ kind: "downgrade", plan: "pro", activeUntil: at("2026-12-24"), nextPlan: "starter", nextPlanAt: NOV_24, creditDays: 0 });
    expect(planPaymentRefusal(unpaid, "starter", PLANS, NOW)).toBeNull();
  });
});

describe("291.12 what can be paid while it waits", () => {
  it("a third plan can't: only the current one, the one that waits, or a higher one", () => {
    const of = (license: Time | null, now = NOW) => (["starter", "growth", "pro", "business"] as const).filter((id) => planPaymentRefusal(license, id, PLANS, now) === null);
    expect(of(PRO_THEN_GROWTH)).toEqual(["growth", "pro", "business"]);
    expect(planPaymentRefusal(PRO_THEN_GROWTH, PLANS.starter, PLANS, NOW)).toBe(NEXT_PLAN_PAID_ERROR);
    // Between the two in price is a third plan too.
    expect(of(time("business", at("2027-11-24"), { plan: "starter", at: NOV_24 }))).toEqual(["starter", "business"]);
    // Nothing paid waits: none, on the day it starts, after the end, or without a license.
    const all = ["starter", "growth", "pro", "business"];
    expect(of(PRO)).toEqual(all);
    expect(of(PRO_THEN_GROWTH, at("2026-11-25"))).toEqual(all);
    expect(of(PRO_THEN_GROWTH, at("2027-11-25"))).toEqual(all);
    expect(of(null)).toEqual(all);
    expect(planPaymentRefusal(undefined, "starter", PLANS, NOW)).toBeNull();
  });

  it("the current plan goes before it, and it keeps its whole length", () => {
    const month = pay(PRO_THEN_GROWTH, "pro", 1);
    expect(month).toEqual({ kind: "renew", plan: "pro", activeUntil: at("2027-12-24"), nextPlan: "growth", nextPlanAt: at("2026-12-24"), creditDays: 0 });
    // Again and again: a month of Pro each time, and always a year of Growth after it.
    const again = pay(after(month), "pro", 1);
    expect(again).toMatchObject({ nextPlan: "growth", nextPlanAt: at("2027-01-24") });
    expect(again.activeUntil.getTime() - again.nextPlanAt!.getTime()).toBe(365 * DAY);
    const year = pay(PRO_THEN_GROWTH, "pro", 12);
    expect(year.nextPlanAt).toEqual(at("2027-11-24"));
    expect(year.activeUntil.getTime() - year.nextPlanAt!.getTime()).toBe(365 * DAY);
  });

  it("the current plan for life drops it; for life itself, it waits for the current plan as any other", () => {
    expect(pay(PRO_THEN_GROWTH, "pro", 0)).toEqual({ kind: "renew", plan: "pro", activeUntil: LIFETIME_END, nextPlan: null, nextPlanAt: null, creditDays: 0 });
    const forLife = after(pay(PRO, "growth", 0));
    expect(forLife).toEqual(time("pro", LIFETIME_END, { plan: "growth", at: NOV_24 }));
    // Pro for one more month isn't Pro for life.
    expect(pay(forLife, "pro", 1)).toEqual({ kind: "renew", plan: "pro", activeUntil: LIFETIME_END, nextPlan: "growth", nextPlanAt: at("2026-12-24"), creditDays: 0 });
  });

  it("itself paid again is added at its end, and it still starts on its day", () => {
    expect(pay(PRO_THEN_GROWTH, "growth", 12)).toEqual({ kind: "downgrade", plan: "pro", activeUntil: at("2028-11-24"), nextPlan: "growth", nextPlanAt: NOV_24, creditDays: 0 });
    expect(pay(PRO_THEN_GROWTH, "growth", 0)).toMatchObject({ plan: "pro", activeUntil: LIFETIME_END, nextPlan: "growth", nextPlanAt: NOV_24 });
  });

  it("an upgrade credits what is left of both, each at its own price", () => {
    const history = [paid("growth", 12), paid("pro", 1, days(-1))];
    // Pro's 43.6 days: $40 for the last month of them, and the main price before it: $55.20. Growth's year: 365 of its days at $192: $191.69.
    // $246.89 at Business's $100 a month ($3.166 a day): 77 days. At Pro's price, as before, the year alone gave 146.
    const change = pay(PRO_THEN_GROWTH, "business", 1, { history });
    expect(change).toEqual({ kind: "upgrade", plan: "business", activeUntil: new Date(at("2026-11-12").getTime() + 77 * DAY), nextPlan: null, nextPlanAt: null, creditDays: 77 });
    // For a year of Business, at its own lower price a day ($960).
    expect(pay(PRO_THEN_GROWTH, "business", 12, { history })).toMatchObject({ creditDays: 94, activeUntil: new Date(at("2027-10-12").getTime() + 94 * DAY) });
    // The parts are added before the decimals are dropped, so no day is lost twice: with two years of Growth, 17.4 and 102.9 days.
    const twoYears = [paid("growth", 24), paid("pro", 1, days(-1))];
    expect(creditDays(PLANS.pro, PLANS.business, NOV_24.getTime() - NOW.getTime(), NOW, 1, twoYears)).toBe(17);
    expect(creditDays(PLANS.growth, PLANS.business, at("2028-11-24").getTime() - NOV_24.getTime(), NOW, 1, twoYears)).toBe(102);
    expect(pay(after(pay(PRO, "growth", 24)), "business", 1, { history: twoYears }).creditDays).toBe(120);
    // One nothing was paid for adds nothing.
    expect(pay(time("pro", NOV_24, { plan: "growth", at: NOV_24 }), "business", 1, { history }).creditDays).toBe(17);
    // For life from today: nothing to credit.
    expect(pay(PRO_THEN_GROWTH, "business", 0, { history })).toEqual({ kind: "upgrade", plan: "business", activeUntil: LIFETIME_END, nextPlan: null, nextPlanAt: null, creditDays: 0 });
  });

  it("a third plan paid all the same becomes days of the one that waits, never of the current one", () => {
    // A year of Starter ($96) at Growth's $20 a month: 151 days, after Growth's year.
    const change = pay(PRO_THEN_GROWTH, "starter", 12);
    expect(change).toEqual({ kind: "downgrade", plan: "pro", activeUntil: new Date(at("2027-11-24").getTime() + 151 * DAY), nextPlan: "growth", nextPlanAt: NOV_24, creditDays: 151 });
    expect(pay(PRO_THEN_GROWTH, "starter", 1)).toMatchObject({ creditDays: 15, nextPlanAt: NOV_24 });
    // One that waits for life has nothing to add to; a third plan for life is a price like the others.
    expect(pay(after(pay(PRO, "growth", 0)), "starter", 12)).toEqual({ kind: "downgrade", plan: "pro", activeUntil: LIFETIME_END, nextPlan: "growth", nextPlanAt: NOV_24, creditDays: 0 });
    // $384 at Growth's $20 a month.
    expect(pay(PRO_THEN_GROWTH, "starter", 0)).toMatchObject({ creditDays: 606, nextPlan: "growth", nextPlanAt: NOV_24 });
  });
});

describe("291.12 a gateway that charges the next period on its own", () => {
  const until = (license: Time | null, plan: Plan, months: PeriodMonths, now = NOW) => {
    const change = pay(license, plan, months, { now, renews: true });
    return [change.nextPlanAt?.toISOString().slice(0, 10) ?? null, change.activeUntil.toISOString().slice(0, 10)];
  };

  it("gives the paid plan's own time a few days past the next charge", () => {
    // The first month, and one after the end.
    expect(until(null, "pro", 1)).toEqual([null, "2026-11-15"]);
    expect(until(time("pro", at("2026-10-01")), "pro", 1)).toEqual([null, "2026-11-15"]);
    // Renewed early: the time is there already.
    expect(until(PRO, "pro", 1)).toEqual([null, "2026-12-24"]);
    expect(until(PRO, "growth", 12)).toEqual(["2026-11-24", "2027-11-24"]);
    // An upgrade with its credited days.
    expect(until(time("pro", at("2026-10-13")), "business", 1)).toEqual([null, "2026-11-15"]);
    // For life, nothing is charged again.
    expect(until(PRO, "pro", 0)).toEqual([null, "2999-12-31"]);
  });

  it("the current plan's, before a paid one that waits, which moves by as much", () => {
    // Paid on 23 November: charged again on 23 December, so Pro runs to the 26th, and Growth's year after it.
    const change = pay(PRO_THEN_GROWTH, "pro", 1, { now: new Date("2026-11-23T10:00:00Z"), renews: true });
    expect(change).toMatchObject({ kind: "renew", plan: "pro", nextPlan: "growth", nextPlanAt: at("2026-12-26"), activeUntil: at("2027-12-26") });
    // Early enough, no day is added.
    expect(until(PRO_THEN_GROWTH, "pro", 1)).toEqual(["2026-12-24", "2027-12-24"]);
    // The one that waits, renewing: its own end.
    expect(until(PRO_THEN_GROWTH, "growth", 1)).toEqual(["2026-11-24", "2027-12-24"]);
  });
});

describe("291.12 what the days left cost", () => {
  /** Growth from today, paid for this long. */
  const growth = (months: PeriodMonths) => after(pay(null, "growth", months));
  const credit = (license: Time, history: PaidPeriod[], options: { now?: Date; plans?: typeof PLANS; months?: PeriodMonths; to?: Plan } = {}) =>
    pay(license, options.to ?? "pro", options.months ?? 1, { now: options.now, plans: options.plans, history }).creditDays;

  it("three years of Growth for $400 are $400 of Pro, not 36 months of $20", () => {
    expect(planPriceOf(PLANS.growth, "36")).toMatchObject({ usdCents: 40_000 });
    const license = growth(36);
    // At Pro's $40 for the 31.6 days to 12 November: 315 days. At the monthly price: 548.
    expect(credit(license, [paid("growth", 36)])).toBe(315);
    expect(credit(license, [])).toBe(548);
    // For a year of Pro ($384), at its lower price a day.
    expect(credit(license, [paid("growth", 36)], { months: 12 })).toBe(380);
    // A year later: what is left of the $400.
    expect(credit(license, [paid("growth", 36)], { now: days(365) })).toBe(210);
  });

  it("each payment covers its own months, from the end backwards; the days none covers cost the main price", () => {
    // Two years at the main price ($20 a month): 365.6 + 365 days, half of them in days of Pro.
    const license = time("growth", at("2028-10-12"));
    const all = credit(license, []);
    expect(all).toBe(365);
    // The last year was paid at $192: the first one by a payment not known here.
    const lastYear = credit(license, [paid("growth", 12)]);
    // Three years for $400 cover all of it, whatever was paid before.
    const byThree = credit(license, [paid("growth", 36), paid("growth", 12, days(-400))]);
    expect([lastYear, byThree]).toEqual([334, 210]);
    // The newest is the one at the end: a month at $20, then the three years.
    expect(credit(license, [paid("growth", 1), paid("growth", 36, days(-30))])).toBe(217);
  });

  it("counts a subscription's renewals as payments of their period, and no other plan's or lifetime's", () => {
    const license = time("growth", at("2027-01-12"));
    // Three months left, three charges of $20.
    expect(credit(license, [paid("growth", 1), paid("growth", 1), paid("growth", 1)])).toBe(credit(license, []));
    expect(credit(license, [paid("starter", 36), paid("pro", 36), paid("growth", 0)])).toBe(credit(license, []));
  });

  it("never at more than the main price", () => {
    // Six months for $150, dearer than six times $20.
    const dear = plansWith({ growth: priced(20, { periods: { "6": period(150) } }), pro: priced(40) } as never);
    const license = after(pay(null, "growth", 6, { plans: dear }));
    expect(credit(license, [paid("growth", 6)], { plans: dear })).toBe(credit(license, [], { plans: dear }));
  });

  it("a period the team took off sale is worth its suggested price", () => {
    // $20 a month: a year is $192, three years $432.
    const off = plansWith({ growth: priced(20, { periods: { "36": period(400, false) } }), pro: priced(40) } as never);
    expect(planPriceOf(off.growth, "36")).toBeNull();
    // $432 at $40 a month.
    expect(credit(growth(36), [paid("growth", 36)], { plans: off })).toBe(341);
  });

  it("in dollars, the official prices; in pounds only when one plan has none; without prices, day for day", () => {
    const license = time("growth", days(100));
    const priceOf = (egp: number, usd: number | null) => ({ version: 2, priceCents: egp * 100, usdCents: usd ? usd * 100 : null, onRequest: false, billingMonths: 12 });
    // Pounds the team typed apart from the dollars: a tenth in pounds, half in dollars.
    expect(credit(license, [], { plans: plansWith({ growth: priceOf(1000, 200), pro: priceOf(10_000, 400) } as never), months: 12 })).toBe(50);
    expect(credit(license, [], { plans: plansWith({ growth: priceOf(1000, null), pro: priceOf(10_000, 400) } as never), months: 12 })).toBe(10);
    expect(credit(license, [], { plans: plansWith({ growth: priceOf(1000, 200), pro: priceOf(10_000, null) } as never), months: 12 })).toBe(10);
    expect(credit(license, [], { plans: plansWith({}), months: 12 })).toBe(100);
  });
});

describe("291.12 plans for life", () => {
  const PRO_LIFE = time("pro", LIFETIME_END);

  it("a higher plan paid for a while runs, then the one for life goes on; its years are never credited", () => {
    // The team records a transfer, or a page left open: a month of Business.
    expect(pay(PRO_LIFE, "business", 1)).toEqual({ kind: "upgrade", plan: "business", activeUntil: LIFETIME_END, nextPlan: "pro", nextPlanAt: at("2026-11-12"), creditDays: 0 });
    // Pro until 24 November, then Growth for life: Pro's days are credited, and Growth is still for life after it.
    const change = pay(time("pro", LIFETIME_END, { plan: "growth", at: NOV_24 }), "business", 1);
    expect(change).toEqual({ kind: "upgrade", plan: "business", activeUntil: LIFETIME_END, nextPlan: "growth", nextPlanAt: new Date(at("2026-11-12").getTime() + 17 * DAY), creditDays: 17 });
    expect(pay(PRO_LIFE, "business", 0)).toMatchObject({ kind: "upgrade", plan: "business", activeUntil: LIFETIME_END, nextPlan: null });
  });

  it("nothing starts after a plan for life, and it can't be moved down", async () => {
    expect(pay(PRO_LIFE, "growth", 12)).toEqual({ kind: "renew", plan: "pro", activeUntil: LIFETIME_END, nextPlan: null, nextPlanAt: null, creditDays: 0 });
    expect(pay(PRO_LIFE, "pro", 12)).toMatchObject({ plan: "pro", activeUntil: LIFETIME_END, nextPlan: null });
    const { store, license } = await setupClient({ plan: "pro", activeUntil: LIFETIME_END });
    expect(await scheduleDowngrade(store, license!, "growth", NOW)).toEqual({ ok: false, error: "Your plan is for life. Message us on WhatsApp to change it." });
  });
});

describe("291.12 a license that ended", () => {
  it("takes any plan from today, whatever waited", () => {
    const ended = time("pro", at("2026-10-01"), { plan: "growth", at: at("2026-09-01") });
    for (const plan of ["starter", "pro", "business"] as const) {
      expect(pay(ended, plan, 1, { history: [paid("growth", 36, days(-60))] }), plan).toEqual({ kind: "renew", plan, activeUntil: at("2026-11-12"), nextPlan: null, nextPlanAt: null, creditDays: 0 });
    }
  });

  it("has nothing to schedule", async () => {
    const { store, license } = await setupClient({ plan: "pro", activeUntil: days(-2) });
    expect(await scheduleDowngrade(store, license!, "growth", NOW)).toEqual({ ok: false, error: "This plan has ended. Choose a plan and pay for it to start again." });
  });
});

describe("291.12 the app's paid periods (paidPeriods)", () => {
  async function stored(over: Partial<PlanPayment> & Pick<PlanPayment, "clientId">, store: MemoryStore): Promise<PlanPayment> {
    const payment: PlanPayment = {
      id: newId(),
      appId: "app-1",
      plan: "growth",
      months: 12,
      amountCents: 19_200,
      currency: "USD",
      status: "paid",
      tokenHash: newId(),
      paymentId: newId(),
      createdAt: NOW,
      paidAt: NOW,
      ...over,
    };
    await store.createPlanPayment(payment);
    return payment;
  }
  const months = (periods: PaidPeriod[]) => periods.map((p) => p.months);

  it("are the plan payments whose time is on the license, newest first", async () => {
    const { store, client } = await setupClient();
    const clientId = client.id;
    await stored({ clientId, months: 1, paidAt: days(-40), createdAt: days(-40) }, store);
    await stored({ clientId, months: 6, paidAt: days(-10), createdAt: days(-10), plan: "pro" }, store);
    // Started first and paid last (a bank transfer the team confirmed later): its time was added last.
    await stored({ clientId, months: 24, createdAt: days(-60), paidAt: days(-60), givenAt: days(-1) }, store);
    // Not theirs, not the plan's, not paid, or paid and not given yet.
    await stored({ clientId, months: 36, status: "pending", paidAt: null }, store);
    await stored({ clientId, months: 36, purpose: "addon" }, store);
    await stored({ clientId, months: 36, purpose: "storage" }, store);
    await stored({ clientId, months: 36, plan: null, purpose: "yalla", appId: null }, store);
    await stored({ clientId, months: 36, appId: "app-2" }, store);
    await stored({ clientId, months: 36, undeliveredSince: NOW }, store);
    expect(await paidPeriods(store, clientId, "app-1")).toEqual([
      { plan: "growth", months: 24, paidAt: days(-60) },
      { plan: "pro", months: 6, paidAt: days(-10) },
      { plan: "growth", months: 1, paidAt: days(-40) },
    ]);
  });

  it("count one given whose delivery isn't finished, one our team deleted, a coupon's, an agency's and a hand-given one", async () => {
    const { store, client } = await setupClient();
    const clientId = client.id;
    await stored({ clientId, months: 1, givenAt: days(-1), undeliveredSince: days(-1) }, store);
    await stored({ clientId, months: 6, givenAt: days(-2), deletedAt: NOW, deletedBy: "admin" }, store);
    await stored({ clientId, months: 12, givenAt: days(-3), amountCents: 0 }, store);
    await stored({ clientId, months: 24, givenAt: days(-4), agencyId: "agency-1" }, store);
    await stored({ clientId, months: 36, givenAt: days(-5), method: "bank_transfer", purpose: null }, store);
    expect(months(await paidPeriods(store, clientId, "app-1"))).toEqual([1, 6, 12, 24, 36]);
  });

  it("stay with an app that moved to another account, and without one are the client's from before their first app", async () => {
    const { store, client } = await setupClient();
    const clientId = client.id;
    await stored({ clientId: "earlier-owner", months: 36 }, store);
    await stored({ clientId, months: 1, appId: null }, store);
    await stored({ clientId: "someone-else", months: 6, appId: null }, store);
    await stored({ clientId, months: 12, appId: "app-2" }, store);
    expect(months(await paidPeriods(store, clientId, "app-1"))).toEqual([36]);
    expect(months(await paidPeriods(store, clientId, null))).toEqual([1]);
  });
});

describe("291.12 a plan changed meanwhile", () => {
  const BUSINESS = { plan: "business" as const, expiresAt: at("2027-10-12"), nextPlan: null, nextPlanAt: null };

  /** The license as a page, or the job, read it; then an upgrade to Business is paid. */
  async function upgraded(over: Partial<Pick<License, "nextPlan" | "nextPlanAt" | "expiresAt">>, options: { activeUntil?: Date } = {}) {
    const { store, license } = await setupClient({ plan: "pro", activeUntil: options.activeUntil ?? NOV_24 });
    const read = await withFields(store, license!.id, over);
    await withFields(store, license!.id, BUSINESS);
    const saved = async () => (await store.getLicenseById(license!.id))!;
    return { store, read, saved };
  }
  it("the daily job doesn't write the lower plan over the upgrade", async () => {
    const day = days(2);
    const { store, read, saved } = await upgraded({ nextPlan: "growth", nextPlanAt: day, expiresAt: day }, { activeUntil: day });
    vi.spyOn(store, "listLicenses").mockResolvedValueOnce([read]);
    expect(await applyDuePlanChanges(store, days(3))).toBe(0);
    expect(await saved()).toMatchObject(BUSINESS);
    // Its next run reads it as it is.
    expect(await applyDuePlanChanges(store, days(3))).toBe(0);
    expect(await saved()).toMatchObject(BUSINESS);
  });

  it("neither does the client's page, which says so", async () => {
    const later = await upgraded({});
    expect(await scheduleDowngrade(later.store, later.read, "growth", NOW)).toEqual({ ok: false, error: PLAN_CHANGED_ERROR });
    expect(await later.saved()).toMatchObject(BUSINESS);
    const keep = await upgraded({ nextPlan: "growth", nextPlanAt: NOV_24 });
    expect(await cancelScheduledPlan(keep.store, keep.read, NOW)).toEqual({ ok: false, error: PLAN_CHANGED_ERROR });
    expect(await keep.saved()).toMatchObject(BUSINESS);
  });

  it("a year of Growth paid while the page was open isn't dropped by its Keep", async () => {
    const { store, license } = await setupClient({ plan: "pro", activeUntil: NOV_24 });
    const read = await withFields(store, license!.id, { nextPlan: "growth", nextPlanAt: NOV_24 });
    await withFields(store, license!.id, { expiresAt: at("2027-11-24") });
    expect(await cancelScheduledPlan(store, read, NOW)).toEqual({ ok: false, error: PLAN_CHANGED_ERROR });
    expect(await store.getLicenseById(license!.id)).toMatchObject({ plan: "pro", expiresAt: at("2027-11-24"), nextPlan: "growth", nextPlanAt: NOV_24 });
  });

  it("Keep pressed after the lower plan's day came: it is the app's plan now", async () => {
    const { store, license } = await setupClient({ plan: "pro", activeUntil: days(10) });
    const read = await withFields(store, license!.id, { nextPlan: "growth", nextPlanAt: days(2), expiresAt: days(33) });
    expect(await cancelScheduledPlan(store, read, days(3))).toEqual({ ok: false, error: PLAN_CHANGED_ERROR });
    expect(await applyDuePlanChanges(store, days(3))).toBe(1);
    expect(await store.getLicenseById(license!.id)).toMatchObject({ plan: "growth", expiresAt: days(33), nextPlan: null, nextPlanAt: null });
  });
});
