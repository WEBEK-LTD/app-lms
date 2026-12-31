import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { activateClient } from "@/lib/admin/clients";
import { recordBankTransfer } from "@/lib/billing/bank-transfer";
import { checkCoupon, type CouponCheck } from "@/lib/billing/coupons";
import { paidPeriods, planChangeFor } from "@/lib/billing/plan-change";
import {
  checkDueSubscriptions,
  handleYallappStripeWebhook,
  inTrial,
  nextChargeOf,
  remindRenewalsSoon,
  remindTrialsEnding,
  renewAgain,
  scheduleDowngradeOf,
  startPlanNow,
  stopClientRenewals,
  stopLeftRenewals,
  stopRenewals,
  stripeInvoiceFailed,
  stripeInvoicePaid,
  syncSubscription,
} from "@/lib/billing/subscriptions";
import { appTrial, licenseForCoupon, planTrial, trialFor, trialHolds, trialOver } from "@/lib/billing/trial";
import { MemoryStore } from "@/lib/data/memory";
import { refreshEndedSites } from "@/lib/license/refresh";
import type { Coupon, PlanPayment } from "@/lib/data/types";
import { confirmCheckout } from "@/lib/payments/provider";
import { stripeSignatureHeader } from "@/lib/payments/stripe";
import { PLAN_INFO, plansWith } from "@/lib/plans";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { newApp } from "@/lib/app/setup";
import { days, KEY, licenseOf, NOW, paidRow, setupClient } from "./helpers";
import { fakeStripeBilling, PLANS, renewalDeps, settle, startPaying, STRIPE, webhookDeps, WHSEC } from "./phase291-fakes";
import { newcomer, trialing, type Newcomer, type Trialing } from "./phase320-helpers";

/**
 * 320 The free trial of an account's first plan by Stripe: who has one,
 * what Checkout is asked for, the days it gives, its first charge (at its
 * end, sooner when the client starts the plan, never once cancelled), and
 * that an account has one, whatever is tried at once.
 */

const TRIAL_ENDS = days(7);
/** 320.8 The end of a trial's license while its charge is waited for: twelve hours past the trial, and no more. */
const TRIAL_UNTIL = new Date("2026-10-19T22:00:00.000Z");

const endOfDay = (d: string) => new Date(`${d}T23:59:59.999Z`);

const at = (n: number, minutes = 5) => new Date(days(n).getTime() + minutes * 60_000);
const paymentsOf = (store: MemoryStore, clientId: string) => store.listPlanPayments({ clientId, deleted: "with", limit: 50 });
const renewalsOf = async (store: MemoryStore, clientId: string) => (await paymentsOf(store, clientId)).filter((p) => p.renewalOf);
const kept = (t: Trialing) => t.store.getYallappSubscription(t.subscription.id).then((s) => s!);
const stopDeps = (store: MemoryStore, fetcher: typeof fetch, now = NOW) => ({ store, now, encryptionKey: KEY, fetcher });

beforeEach(() => clearPlatformSettingsCache());
afterEach(() => {
  clearPlatformSettingsCache();
  vi.restoreAllMocks();
});

describe("320 who starts with a trial", () => {
  const ask = async (who: Pick<Newcomer, "store" | "client">, over: Partial<Parameters<typeof trialFor>[1]> = {}) =>
    trialFor(who.store, { client: (await who.store.getClientById(who.client.id))!, period: "12", provider: "stripe", ...over });

  it("an account's first plan, every period Stripe renews, and nothing else", async () => {
    const who = await newcomer();
    for (const period of ["1", "6", "12", "24", "36"] as const) expect(await ask(who, { period }), period).toBe(7);
    expect(await ask(who, { period: "lifetime" })).toBe(0);
    for (const provider of ["paypal", "kashier", "fawaterk", "iyzico"] as const) expect(await ask(who, { provider }), provider).toBe(0);
    expect(await ask(who, { agency: true })).toBe(0);
  });

  it("the team's days, off, and never more than allowed", async () => {
    const who = await newcomer();
    const set = async (value: { days: number; publishing: boolean }) => {
      await who.store.setPlatformSetting("planTrial", value, "admin", NOW);
      clearPlatformSettingsCache();
    };
    expect(await planTrial(who.store)).toEqual({ days: 7, publishing: false });
    await set({ days: 14, publishing: true });
    expect(await ask(who)).toBe(14);
    await set({ days: 90, publishing: false });
    // Stripe keeps a coupon's price for the month a subscription starts in: the first charge has to fall in it.
    expect(await ask(who)).toBe(27);
    await set({ days: 0, publishing: false });
    expect(await ask(who)).toBe(0);
  });

  it("not one that had a plan: paid, deleted since, by bank transfer, or given by hand", async () => {
    const paid = await newcomer();
    await paidRow(paid.store, paid.client.id, "p-1", { status: "paid" });
    expect(await ask(paid)).toBe(0);
    const deleted = await newcomer();
    await paidRow(deleted.store, deleted.client.id, "p-1", { status: "paid", deletedAt: NOW });
    expect(await ask(deleted)).toBe(0);
    const bank = await newcomer();
    await recordBankTransfer({ store: bank.store, now: NOW, encryptionKey: KEY }, { client: bank.client, app: bank.app, plan: "growth", months: 1, amountCents: 2000, currency: "USD", reference: "", recordedBy: "admin" });
    expect(await ask(bank)).toBe(0);
    const gone = await newcomer();
    await gone.store.createAuditEntry({ id: "a-1", action: "client.activate", clientId: gone.client.id, actorId: null, actorEmail: "team@yallapp.test", targetType: "client", targetId: gone.client.id, summary: "Activated", createdAt: NOW } as never);
    expect(await ask(gone)).toBe(0);
    const given = await setupClient({ plan: "growth", activeUntil: days(-5) });
    expect(await ask(given)).toBe(0);
    // A payment that was never made, or of something else, isn't a plan.
    const tried = await newcomer();
    await paidRow(tried.store, tried.client.id, "p-1", { status: "pending" });
    await paidRow(tried.store, tried.client.id, "p-2", { status: "paid", purpose: "yalla", plan: null });
    expect(await ask(tried)).toBe(7);
  });
});

describe("320 a trial at Stripe", () => {
  it("asks Checkout for the card and the days, and records a payment of nothing", async () => {
    const { stripe, payment, store, client, app } = await trialing();
    const form = stripe.state.session!.form;
    expect(form.get("mode")).toBe("subscription");
    expect(form.get("subscription_data[trial_period_days]")).toBe("7");
    // 325 In dollars on Stripe's page too, whatever its Adaptive Pricing setting says.
    expect(form.get("adaptive_pricing[enabled]")).toBe("false");
    expect(form.get("subscription_data[trial_settings][end_behavior][missing_payment_method]")).toBe("cancel");
    expect(form.get("payment_method_collection")).toBe("always");
    expect(form.get("line_items[0][price_data][unit_amount]")).toBe("2000");
    expect(payment).toMatchObject({ amountCents: 0, trialDays: 7, status: "pending", currency: "USD" });
    const [paid] = await paymentsOf(store, client.id);
    expect(paid).toMatchObject({ id: payment.id, status: "paid", amountCents: 0, trialDays: 7, appId: app.id, undeliveredSince: null });
  });

  it("without one nothing of it is asked for", async () => {
    const who = await newcomer();
    const stripe = fakeStripeBilling();
    const { payment } = await startPaying(who, STRIPE, stripe.fetcher, { appId: who.app.id });
    const form = stripe.state.session!.form;
    expect([...form.keys()].filter((k) => k.includes("trial") || k === "payment_method_collection")).toEqual([]);
    expect(payment.amountCents).toBe(2000);
    expect(payment.trialDays ?? null).toBeNull();
  });

  it("gives the plan for its days, and keeps the subscription at the plan's price until its first charge", async () => {
    const t = await trialing();
    expect(t.outcome.kind).toBe("paid");
    const license = await licenseOf(t.store, t.client.id);
    expect(license).toMatchObject({ plan: "growth", appId: t.app.id, expiresAt: TRIAL_UNTIL });
    expect(t.subscription).toMatchObject({ amountCents: 2000, currency: "USD", months: 1, status: "active", cancelAtPeriodEnd: false, currentPeriodEnd: TRIAL_ENDS, firstPaymentId: t.payment.id });
    expect(await inTrial(t.store, t.subscription)).toBe(true);
    expect(await nextChargeOf(t.store, t.subscription)).toBe(2000);
    expect(await appTrial(t.store, t.app)).toMatchObject({ ends: TRIAL_ENDS, until: TRIAL_UNTIL });
    expect(await trialHolds(t.store, t.app)).toBe(true);
    // Its own first invoice, of nothing, renews nothing.
    expect(await stripeInvoicePaid(renewalDeps(t.store, STRIPE, t.stripe.fetcher), "in_first")).toBe("first");
    expect(await renewalsOf(t.store, t.client.id)).toEqual([]);
    expect((await licenseOf(t.store, t.client.id))?.expiresAt).toEqual(TRIAL_UNTIL);
  });

  it("nothing to pay is taken for done only when the payment is a trial of ours", async () => {
    const who = await newcomer();
    const stripe = fakeStripeBilling();
    const { payment } = await startPaying(who, STRIPE, stripe.fetcher, { appId: who.app.id, trialDays: 7 });
    stripe.pay();
    const expected = { reference: `plan-${payment.id}`, amountCents: 0, currency: "USD" as const, providerRef: "cs_1" };
    expect(await confirmCheckout(STRIPE, expected as never, { fetcher: stripe.fetcher })).toEqual({ paid: false, reason: "unpaid" });
    expect(await confirmCheckout(STRIPE, { ...expected, trial: true } as never, { fetcher: stripe.fetcher })).toMatchObject({ paid: true, subscription: { id: "sub_1" } });
    // Whatever total Stripe shows on it: nothing is due, so there is no amount to compare. Another payment's session is still refused.
    const shown: typeof stripe.fetcher = async (...args) => {
      const answer = await stripe.fetcher(...args);
      const text = await answer.text();
      return new Response(text.replace('"amount_total":0', '"amount_total":2000'), { status: answer.status, headers: answer.headers });
    };
    expect(await confirmCheckout(STRIPE, { ...expected, trial: true } as never, { fetcher: shown })).toMatchObject({ paid: true });
    expect(await confirmCheckout(STRIPE, { ...expected, trial: true, reference: "plan-other" } as never, { fetcher: shown })).toEqual({ paid: false, reason: "mismatch" });
    // Nor while the client is still on Stripe's page.
    const open = await startPaying(who, STRIPE, stripe.fetcher, { appId: who.app.id, trialDays: 7 });
    expect((await settle(who, STRIPE, stripe.fetcher, open.payment)).kind).toBe("pending");
  });

  it("the first charge is a renewal from the trial's end, and the next ones follow", async () => {
    const t = await trialing();
    t.stripe.chargeTrial();
    const deps = renewalDeps(t.store, STRIPE, t.stripe.fetcher, { now: at(7) });
    expect(await stripeInvoicePaid(deps, "in_charge")).toBe("renewed");
    expect(await stripeInvoicePaid(deps, "in_charge")).toBe("already");
    const [first] = await renewalsOf(t.store, t.client.id);
    expect(first).toMatchObject({ amountCents: 2000, months: 1, trialDays: null, renewalOf: t.subscription.id, status: "paid" });
    // A month from 19 October, and the three days of a renewing plan: not from the trial's own three.
    expect((await licenseOf(t.store, t.client.id))?.expiresAt).toEqual(endOfDay("2026-11-22"));
    expect(await kept(t)).toMatchObject({ currentPeriodEnd: new Date("2026-11-19T10:00:00Z"), amountCents: 2000 });
    expect(await appTrial(t.store, t.app)).toBeNull();
    expect(await trialHolds(t.store, t.app)).toBe(false);
    t.stripe.chargeTrial("in_second");
    expect(await stripeInvoicePaid(renewalDeps(t.store, STRIPE, t.stripe.fetcher, { now: new Date("2026-11-19T10:05:00Z") }), "in_second")).toBe("renewed");
    expect((await licenseOf(t.store, t.client.id))?.expiresAt).toEqual(endOfDay("2026-12-22"));
  });

  it("a year's first charge gives the year", async () => {
    const plan = { ...PLANS.growth, periods: undefined };
    const t = await trialing({ plan, period: "12", offer: { charged: { cents: 20000, currency: "USD" }, shown: { cents: 20000, currency: "USD" } } });
    expect(t.subscription).toMatchObject({ months: 12, amountCents: 20000 });
    t.stripe.chargeTrial();
    expect(await stripeInvoicePaid(renewalDeps(t.store, STRIPE, t.stripe.fetcher, { now: at(7, 60) }), "in_charge")).toBe("renewed");
    expect((await licenseOf(t.store, t.client.id))?.expiresAt).toEqual(endOfDay("2027-10-22"));
  });

  it("a coupon lowers the first charge, once", async () => {
    const who = await newcomer();
    const coupon: Coupon = { id: "c-half", code: "HALF", note: null, discount: { kind: "percent", percent: 50 }, plans: null, periods: null, addons: null, validFrom: null, validUntil: null, maxRedemptions: null, maxPerClient: 1, firstPaymentOnly: true, active: true, createdAt: NOW, updatedAt: NOW, createdBy: null } as never;
    await who.store.createCoupon(coupon);
    const check: CouponCheck = checkCoupon({ coupon, plan: PLANS.growth, charged: { cents: 2000, currency: "USD" }, client: who.client, license: null, redemptions: [], now: NOW });
    if (!check.ok) throw new Error(check.error);
    const half = { charged: { cents: 1000, currency: "USD" as const }, shown: { cents: 1000, currency: "USD" as const } };
    const t = await trialing({ coupon: check, offer: half }, who);
    const made = t.stripe.coupons.get("co_1")!;
    expect(Object.fromEntries(made)).toMatchObject({ amount_off: "1000", duration: "repeating", duration_in_months: "1", max_redemptions: "1" });
    expect(t.payment.amountCents).toBe(0);
    expect(t.subscription.amountCents).toBe(2000);
    expect(await nextChargeOf(t.store, t.subscription)).toBe(1000);
    t.stripe.chargeTrial();
    await stripeInvoicePaid(renewalDeps(t.store, STRIPE, t.stripe.fetcher, { now: at(7) }), "in_charge");
    expect((await renewalsOf(t.store, t.client.id))[0]?.amountCents).toBe(1000);
    expect(await nextChargeOf(t.store, await kept(t))).toBe(2000);
    // 298 And the client is told before the first one at the full price.
    const told: string[] = [];
    const remind = (now: Date) => remindRenewalsSoon({ store: t.store, now, baseUrl: "https://yallapp.test", mail: async (s) => void told.push(s.id) });
    await remind(new Date("2026-11-15T10:00:00Z"));
    expect(told).toEqual([t.subscription.id]);
  });

  it("a coupon for a first payment only still works on the trial's app until it's charged", async () => {
    const t = await trialing();
    const license = await licenseOf(t.store, t.client.id);
    expect(await licenseForCoupon(t.store, t.app, license)).toBeNull();
    t.stripe.chargeTrial();
    await stripeInvoicePaid(renewalDeps(t.store, STRIPE, t.stripe.fetcher, { now: at(7) }), "in_charge");
    const paid = await licenseOf(t.store, t.client.id);
    expect(await licenseForCoupon(t.store, t.app, paid)).toBe(paid);
  });

  it("a key that can't make the coupon: paid now, with no trial", async () => {
    const who = await newcomer();
    const stripe = fakeStripeBilling();
    stripe.state.noCoupons = true;
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const coupon = { ok: true as const, coupon: { id: "c-1", code: "HALF" } as Coupon, fullCents: 2000, discountCents: 1000, amountCents: 1000 };
    const { payment } = await startPaying(who, STRIPE, stripe.fetcher, { appId: who.app.id, trialDays: 7, coupon, offer: { charged: { cents: 1000, currency: "USD" }, shown: { cents: 1000, currency: "USD" } } });
    expect(stripe.state.session!.form.get("mode")).toBe("payment");
    expect(payment).toMatchObject({ amountCents: 1000 });
    expect(payment.trialDays ?? null).toBeNull();
  });
});

describe("320 one trial for an account", () => {
  async function twoTabs(over: { down?: boolean } = {}) {
    const who = await newcomer();
    const other = newApp(who.client.id, null, NOW);
    await who.store.createApp(other);
    const stripe = fakeStripeBilling();
    const first = await startPaying(who, STRIPE, stripe.fetcher, { appId: who.app.id, trialDays: 7 });
    const second = await startPaying(who, STRIPE, stripe.fetcher, { appId: other.id, trialDays: 7 });
    stripe.pay("cs_1");
    stripe.pay("cs_2");
    const one = await settle(who, STRIPE, stripe.fetcher, first.payment);
    // Only the calls that change something fail: the subscription is read before.
    const fetcher = over.down ? ((async (url: string, init?: RequestInit) => ((init?.method ?? "GET") === "GET" ? stripe.fetcher(url, init) : Response.json({ error: { message: "down" } }, { status: 500 }))) as typeof fetch) : stripe.fetcher;
    const two = await settle(who, STRIPE, fetcher, second.payment);
    return { ...who, other, stripe, first, second, one, two };
  }

  it("the second one finished starts nothing, and its subscription ends before it charges", async () => {
    const t = await twoTabs();
    expect([t.one.kind, t.two.kind]).toEqual(["paid", "trial_used"]);
    expect(t.stripe.stops()).toEqual(["POST sub_2", "DELETE sub_2"]);
    expect(t.stripe.subscriptions.get("sub_2")?.status).toBe("canceled");
    const second = (await paymentsOf(t.store, t.client.id)).find((p) => p.id === t.second.payment.id);
    expect(second).toMatchObject({ status: "failed" });
    expect(await t.store.getLicenseForApp(t.client.id, t.other.id)).toBeNull();
    // It can't be brought back, and coming back to its page says the same.
    const sub = (await t.store.getYallappSubscriptionByRef("stripe", "sub_2"))!;
    expect(sub).toMatchObject({ status: "canceled", currentPeriodEnd: null });
    expect(await renewAgain(stopDeps(t.store, t.stripe.fetcher), sub)).toBe("over");
    expect((await settle(t, STRIPE, t.stripe.fetcher, second!)).kind).toBe("trial_used");
  });

  it("both finished at the same moment: one starts", async () => {
    const who = await newcomer();
    const stripe = fakeStripeBilling();
    const tabs = [await startPaying(who, STRIPE, stripe.fetcher, { appId: who.app.id, trialDays: 7 }), await startPaying(who, STRIPE, stripe.fetcher, { appId: who.app.id, trialDays: 7 })];
    stripe.pay("cs_1");
    stripe.pay("cs_2");
    const done = await Promise.all(tabs.map((t) => settle(who, STRIPE, stripe.fetcher, t.payment)));
    expect(done.map((d) => d.kind).sort()).toEqual(["paid", "trial_used"]);
    // The one that started goes on; the other is over at Stripe.
    expect([...stripe.subscriptions.values()].map((s) => [s.status, s.cancel_at_period_end]).sort()).toEqual([["canceled", true], ["trialing", false]]);
    expect((await licenseOf(who.store, who.client.id))?.expiresAt).toEqual(TRIAL_UNTIL);
  });

  it("one Stripe didn't end is asked again until it does, and shows as not stopped meanwhile", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const t = await twoTabs({ down: true });
    expect(t.two.kind).toBe("trial_used");
    const sub = (await t.store.getYallappSubscriptionByRef("stripe", "sub_2"))!;
    expect(sub).toMatchObject({ status: "active", cancelAtPeriodEnd: false, stopAskedAt: NOW });
    // What our team is told of (lib/watch/payments.ts).
    expect((await t.store.listYallappSubscriptionsToStop({ askedBefore: at(1), limit: 5 })).map((s) => s.id)).toEqual([sub.id]);
    expect(await stopLeftRenewals(stopDeps(t.store, t.stripe.fetcher, at(1)))).toEqual({ stopped: 1, failed: 0 });
    expect(t.stripe.stops()).toEqual(["POST sub_2", "DELETE sub_2"]);
  });

  it("the coupon a second trial was started with is free again", async () => {
    const t = await twoTabs();
    expect((await t.store.listCouponRedemptions({ clientId: t.client.id })).filter((r) => r.status === "pending")).toEqual([]);
  });

  it("one started before our team gave a plan doesn't start after it", async () => {
    const who = await newcomer();
    const stripe = fakeStripeBilling();
    const { payment } = await startPaying(who, STRIPE, stripe.fetcher, { appId: who.app.id, trialDays: 7 });
    await activateClient(who.store, { clientId: who.client.id, appId: who.app.id, plan: "growth", activeUntil: days(60), paymentNote: "" }, KEY, NOW);
    stripe.pay();
    expect((await settle(who, STRIPE, stripe.fetcher, payment)).kind).toBe("trial_used");
    expect(stripe.stops()).toEqual(["POST sub_1", "DELETE sub_1"]);
    expect((await licenseOf(who.store, who.client.id))?.expiresAt).toEqual(days(60));
  });

  it("after one, cancelled or not, there is no other", async () => {
    const t = await trialing();
    const client = (await t.store.getClientById(t.client.id))!;
    expect(await trialFor(t.store, { client, period: "1", provider: "stripe" })).toBe(0);
    await stopRenewals(stopDeps(t.store, t.stripe.fetcher), [t.subscription], "test");
    expect(await trialFor(t.store, { client, period: "36", provider: "stripe" })).toBe(0);
  });
});

describe("320 cancelled, declined or started sooner", () => {
  it("cancelled during the trial: nothing is charged, the app stops at the trial's end exactly, and it can be brought back until then", async () => {
    const t = await trialing();
    const done = await stopRenewals(stopDeps(t.store, t.stripe.fetcher, days(2)), [t.subscription], "asked by the client");
    expect(done.failed).toEqual([]);
    expect(t.stripe.stops()).toEqual(["POST sub_1"]);
    expect(await kept(t)).toMatchObject({ cancelAtPeriodEnd: true });
    expect((await licenseOf(t.store, t.client.id))?.expiresAt).toEqual(TRIAL_ENDS);
    expect(await renewAgain(stopDeps(t.store, t.stripe.fetcher, days(3)), await kept(t))).toBe("renews");
    expect(t.stripe.resumes()).toEqual(["POST sub_1"]);
    expect(await renewalsOf(t.store, t.client.id)).toEqual([]);
    expect(await kept(t)).toMatchObject({ cancelAtPeriodEnd: false, currentPeriodEnd: TRIAL_ENDS });
    // It waits for the charge again.
    expect((await licenseOf(t.store, t.client.id))?.expiresAt).toEqual(TRIAL_UNTIL);
    // Cancelled again, and the trial over: there is nothing left to bring back.
    await stopRenewals(stopDeps(t.store, t.stripe.fetcher, days(3)), [await kept(t)], "asked by the client");
    expect(await renewAgain(stopDeps(t.store, t.stripe.fetcher, days(8)), await kept(t))).toBe("over");
  });

  it("an account suspended or deleted during the trial is never charged: asked before its end, or in the hour before Stripe charges", async () => {
    for (const why of ["suspended", "deleted"] as const) {
      const t = await trialing();
      expect((await stopClientRenewals(stopDeps(t.store, t.stripe.fetcher, days(2)), t.client.id, why)).failed).toEqual([]);
      expect(t.stripe.stops()).toEqual(["POST sub_1"]);
      expect(await renewalsOf(t.store, t.client.id)).toEqual([]);
    }
    // The trial is over, and Stripe has named the first period without charging it yet: asked to stop at its end it would still be charged.
    const late = await trialing();
    late.stripe.chargeTrial("in_draft", "sub_1", { status: "draft", amount_paid: 0 });
    expect((await stopClientRenewals(stopDeps(late.store, late.stripe.fetcher, new Date(TRIAL_ENDS.getTime() + 20 * 60_000)), late.client.id, "suspended")).failed).toEqual([]);
    expect(late.stripe.stops().at(-1)).toBe("DELETE sub_1");
    expect(late.stripe.subscriptions.get("sub_1")).toMatchObject({ status: "canceled" });
  });

  it("a declined first charge: the app stops then, the client is asked to pay once, and it's back with a whole period from the day it's paid", async () => {
    const t = await trialing();
    t.stripe.chargeTrial("in_charge", "sub_1", { status: "open" });
    const failed: string[] = [];
    const deps = renewalDeps(t.store, STRIPE, t.stripe.fetcher, { now: at(7), failed: async (s) => void failed.push(s.payUrl ?? "") });
    expect(await stripeInvoiceFailed(deps, "in_charge")).toBe("noted");
    expect(failed).toEqual(["https://invoice.stripe.test/in_charge"]);
    expect(await kept(t)).toMatchObject({ status: "past_due" });
    const stopped = (await licenseOf(t.store, t.client.id))!;
    expect(stopped.expiresAt).toEqual(at(7));
    expect(await trialOver(t.store, t.app, stopped, at(7))).toBe(true);
    expect(await trialHolds(t.store, t.app)).toBe(true);
    // Stripe tries the card again, and is declined again: nothing moves and nobody is told twice.
    const later = renewalDeps(t.store, STRIPE, t.stripe.fetcher, { now: at(8), failed: async (s) => void failed.push(s.payUrl ?? "") });
    expect(await stripeInvoiceFailed(later, "in_charge")).toBe("noted");
    expect(failed).toHaveLength(1);
    expect((await licenseOf(t.store, t.client.id))?.expiresAt).toEqual(at(7));
    Object.assign(t.stripe.state.invoices.get("in_charge")!, { status: "paid", amount_paid: 2000 });
    expect(await stripeInvoicePaid(renewalDeps(t.store, STRIPE, t.stripe.fetcher, { now: at(9) }), "in_charge")).toBe("renewed");
    // Paid on 21 October: a month from that day (and a renewing plan's three days), not from the 19th.
    expect((await licenseOf(t.store, t.client.id))?.expiresAt).toEqual(endOfDay("2026-11-24"));
    expect(await trialHolds(t.store, t.app)).toBe(false);
    // The renewals after it have the three days they always had: a declined one doesn't stop the app.
    t.stripe.chargeTrial("in_next", "sub_1", { status: "open" });
    expect(await stripeInvoiceFailed(renewalDeps(t.store, STRIPE, t.stripe.fetcher, { now: new Date("2026-11-19T11:00:00Z") }), "in_next")).toBe("noted");
    expect((await licenseOf(t.store, t.client.id))?.expiresAt).toEqual(endOfDay("2026-11-24"));
  });

  it("a declined first charge paid another way: the app is back for that whole period, and the declined one isn't tried again", async () => {
    const t = await trialing();
    t.stripe.chargeTrial("in_charge", "sub_1", { status: "open" });
    await stripeInvoiceFailed(renewalDeps(t.store, STRIPE, t.stripe.fetcher, { now: at(7) }), "in_charge");
    const { payment } = await startPaying(t, STRIPE, t.stripe.fetcher, { appId: t.app.id, now: days(10) });
    t.stripe.pay("cs_2");
    expect((await settle(t, STRIPE, t.stripe.fetcher, payment, days(10))).kind).toBe("paid");
    expect((await licenseOf(t.store, t.client.id))?.expiresAt).toEqual(endOfDay("2026-11-25"));
    expect(t.stripe.stops().at(-1)).toBe("DELETE sub_1");
    expect(t.stripe.subscriptions.get("sub_1")).toMatchObject({ status: "canceled" });
  });

  it("the webhook of the state alone (past_due) stops the app too, and only once the trial is over", async () => {
    const t = await trialing();
    const updated = async (now: Date) => {
      const body = Buffer.from(JSON.stringify({ id: "evt_2", type: "customer.subscription.updated", livemode: false, data: { object: { id: "sub_1", object: "subscription" } } }));
      return handleYallappStripeWebhook(webhookDeps(t.store, STRIPE, t.stripe.fetcher, { now }), body, stripeSignatureHeader(body, WHSEC, Math.floor(now.getTime() / 1000)));
    };
    // Something our team tried to charge at Stripe during the trial.
    t.stripe.state.subscription.status = "past_due";
    expect((await updated(days(3))).status).toBe(200);
    expect((await licenseOf(t.store, t.client.id))?.expiresAt).toEqual(TRIAL_UNTIL);
    t.stripe.state.subscription.status = "trialing";
    await updated(days(4));
    t.stripe.chargeTrial("in_charge", "sub_1", { status: "open" });
    await updated(at(7, 61));
    expect((await licenseOf(t.store, t.client.id))?.expiresAt).toEqual(at(7, 61));
  });

  it("cancelled on Stripe's own page, or after the trial's end and before the charge: the same end", async () => {
    const own = await trialing();
    own.stripe.state.subscription.cancel_at_period_end = true;
    await syncSubscription(renewalDeps(own.store, STRIPE, own.stripe.fetcher, { now: days(2) }), own.subscription, { renew: false });
    expect((await licenseOf(own.store, own.client.id))?.expiresAt).toEqual(TRIAL_ENDS);
    const late = await trialing();
    late.stripe.chargeTrial("in_draft", "sub_1", { status: "draft", amount_paid: 0 });
    await stopRenewals(stopDeps(late.store, late.stripe.fetcher, at(7, 20)), [late.subscription], "asked by the client");
    expect(late.stripe.stops().at(-1)).toBe("DELETE sub_1");
    expect((await licenseOf(late.store, late.client.id))?.expiresAt).toEqual(TRIAL_ENDS);
  });

  it("cancelled once Stripe had charged it, before we heard: the app isn't stopped, and has the period it paid for", async () => {
    const t = await trialing();
    t.stripe.chargeTrial();
    await stopRenewals(stopDeps(t.store, t.stripe.fetcher, at(7, 70)), [t.subscription], "asked by the client");
    expect((await licenseOf(t.store, t.client.id))?.expiresAt).toEqual(TRIAL_UNTIL);
    expect(await stripeInvoicePaid(renewalDeps(t.store, STRIPE, t.stripe.fetcher, { now: at(7, 75) }), "in_charge")).toBe("renewed");
    expect((await licenseOf(t.store, t.client.id))?.expiresAt).toEqual(endOfDay("2026-11-22"));
  });

  it("a lower plan chosen for later, without paying: the trial stops, and the app with it, until that plan is paid", async () => {
    const t = await trialing();
    const done = await scheduleDowngradeOf(stopDeps(t.store, t.stripe.fetcher, days(2)), (await licenseOf(t.store, t.client.id))!, "starter");
    expect(done).toMatchObject({ ok: true, at: TRIAL_ENDS, stopped: true });
    expect(await licenseOf(t.store, t.client.id)).toMatchObject({ plan: "growth", nextPlan: "starter", nextPlanAt: TRIAL_ENDS, expiresAt: TRIAL_ENDS });
  });

  it("an end our team set sooner stays, whatever is cancelled or brought back", async () => {
    const t = await trialing();
    const license = (await licenseOf(t.store, t.client.id))!;
    await t.store.updateLicense(license.id, { expiresAt: days(5) }, days(1));
    await stopRenewals(stopDeps(t.store, t.stripe.fetcher, days(2)), [t.subscription], "asked by the client");
    await renewAgain(stopDeps(t.store, t.stripe.fetcher, days(3)), await kept(t));
    expect((await licenseOf(t.store, t.client.id))?.expiresAt).toEqual(days(5));
  });

  it("an invoice Stripe took back isn't a failure", async () => {
    const t = await trialing();
    t.stripe.state.invoices.set("in_void", { status: "void", amount_paid: 0, billing_reason: "subscription_update", period_end: 0, subscription: "sub_1" });
    expect(await stripeInvoiceFailed(renewalDeps(t.store, STRIPE, t.stripe.fetcher), "in_void")).toBe("ignored");
  });

  it("started now: charged today, for a period from today, once", async () => {
    const t = await trialing();
    t.stripe.state.now = days(2);
    const deps = renewalDeps(t.store, STRIPE, t.stripe.fetcher, { now: days(2) });
    const [one, two] = await Promise.all([startPlanNow(deps, t.subscription), startPlanNow(deps, t.subscription)]);
    expect([one, two]).toContain("started");
    // Its webhook after it adds nothing.
    expect(await stripeInvoicePaid(deps, "in_now_1")).toBe("already");
    const renewals = await renewalsOf(t.store, t.client.id);
    expect(renewals.map((p) => p.amountCents)).toEqual([2000]);
    expect((await licenseOf(t.store, t.client.id))?.expiresAt).toEqual(endOfDay("2026-11-17"));
    expect(await kept(t)).toMatchObject({ currentPeriodEnd: new Date("2026-11-14T10:00:00Z"), status: "active", cancelAtPeriodEnd: false });
    expect(await trialHolds(t.store, t.app)).toBe(false);
    expect(await startPlanNow(deps, await kept(t))).toBe("over");
    // The next month is an ordinary renewal.
    t.stripe.chargeTrial("in_next");
    expect(await stripeInvoicePaid(renewalDeps(t.store, STRIPE, t.stripe.fetcher, { now: new Date("2026-11-14T10:05:00Z") }), "in_next")).toBe("renewed");
    expect((await licenseOf(t.store, t.client.id))?.expiresAt).toEqual(endOfDay("2026-12-17"));
  });

  it("started now, its answer lost: the webhook gives it", async () => {
    const t = await trialing();
    t.stripe.state.now = days(2);
    const request = { subscription: "sub_1" };
    await t.stripe.fetcher(`https://api.stripe.test/v1/subscriptions/${request.subscription}`, { method: "POST", body: "trial_end=now&payment_behavior=error_if_incomplete" });
    expect(await stripeInvoicePaid(renewalDeps(t.store, STRIPE, t.stripe.fetcher, { now: days(2) }), "in_now_1")).toBe("renewed");
    expect((await licenseOf(t.store, t.client.id))?.expiresAt).toEqual(endOfDay("2026-11-17"));
  });

  it("started now with a declined card: nothing changes and the trial goes on", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const t = await trialing();
    t.stripe.state.declines = true;
    expect(await startPlanNow(renewalDeps(t.store, STRIPE, t.stripe.fetcher, { now: days(1) }), t.subscription)).toBe("declined");
    expect(await kept(t)).toMatchObject({ status: "active", currentPeriodEnd: TRIAL_ENDS });
    expect(await renewalsOf(t.store, t.client.id)).toEqual([]);
  });

  it("a cancelled trial isn't started by a page left open", async () => {
    const t = await trialing();
    await stopRenewals(stopDeps(t.store, t.stripe.fetcher), [t.subscription], "asked by the client");
    expect(await startPlanNow(renewalDeps(t.store, STRIPE, t.stripe.fetcher), await kept(t))).toBe("over");
    // Nor when only Stripe knows of it.
    expect(await startPlanNow(renewalDeps(t.store, STRIPE, t.stripe.fetcher), t.subscription)).toBe("over");
    expect(t.stripe.starts()).toBe(0);
  });

  it("another change billed at Stripe to a plan that isn't in a trial renews nothing", async () => {
    const who = await newcomer();
    const stripe = fakeStripeBilling();
    const { payment } = await startPaying(who, STRIPE, stripe.fetcher, { appId: who.app.id });
    stripe.pay();
    await settle(who, STRIPE, stripe.fetcher, payment);
    stripe.renew("in_change", Math.floor(days(40).getTime() / 1000), { billing_reason: "subscription_update" });
    expect(await stripeInvoicePaid(renewalDeps(who.store, STRIPE, stripe.fetcher, { now: days(9) }), "in_change")).toBe("ignored");
  });
});

describe("320 another plan during the trial", () => {
  const BOTH = plansWith({ growth: PLANS.growth, pro: { ...PLAN_INFO.pro, highlights: [...PLAN_INFO.pro.highlights], features: [...PLAN_INFO.pro.features], priceCents: 200000, usdCents: 4000, onRequest: false, billingMonths: 1 } });
  const PRO = { charged: { cents: 4000, currency: "USD" as const }, shown: { cents: 4000, currency: "USD" as const } };

  it("a higher one is paid now, with nothing credited for the trial, whose subscription stops uncharged", async () => {
    const t = await trialing();
    const history = await paidPeriods(t.store, t.client.id, t.app.id);
    const change = planChangeFor(await licenseOf(t.store, t.client.id), BOTH.pro, 1, BOTH, days(2), { renews: true, history });
    expect(change).toMatchObject({ kind: "upgrade", plan: "pro", creditDays: 0, activeUntil: endOfDay("2026-11-17") });
    const { payment } = await startPaying(t, STRIPE, t.stripe.fetcher, { appId: t.app.id, plan: BOTH.pro, offer: PRO, now: days(2) });
    expect(payment).toMatchObject({ amountCents: 4000 });
    t.stripe.pay("cs_2");
    expect((await settle(t, STRIPE, t.stripe.fetcher, payment, days(2))).kind).toBe("paid");
    expect(t.stripe.stops()).toEqual(["POST sub_1"]);
    expect(await kept(t)).toMatchObject({ cancelAtPeriodEnd: true });
    expect(await licenseOf(t.store, t.client.id)).toMatchObject({ plan: "pro", expiresAt: endOfDay("2026-11-17") });
    expect(await trialHolds(t.store, t.app)).toBe(false);
  });

  it("a lower one starts at the trial's end", async () => {
    const trial = { ends: TRIAL_ENDS, until: TRIAL_UNTIL };
    const change = planChangeFor({ plan: "pro", expiresAt: TRIAL_UNTIL, nextPlan: null, nextPlanAt: null }, BOTH.growth, 1, BOTH, days(2), { renews: true, history: [{ plan: "pro", months: 1, paidAt: NOW, trial }] });
    expect(change).toMatchObject({ kind: "downgrade", plan: "pro", nextPlan: "growth", nextPlanAt: TRIAL_ENDS });
    expect(change.activeUntil).toEqual(endOfDay("2026-11-19"));
  });

  it("the same plan paid by bank transfer meanwhile runs from the trial's end, and nothing is charged for it as well", async () => {
    const t = await trialing();
    await recordBankTransfer(
      { store: t.store, now: days(3), encryptionKey: KEY, fetcher: t.stripe.fetcher } as never,
      { client: (await t.store.getClientById(t.client.id))!, app: t.app, plan: "growth", months: 1, amountCents: 2000, currency: "USD", reference: "", recordedBy: "admin" },
    );
    expect((await licenseOf(t.store, t.client.id))?.expiresAt).toEqual(endOfDay("2026-11-19"));
    expect(t.stripe.stops()).toEqual(["POST sub_1"]);
    expect(await trialHolds(t.store, t.app)).toBe(false);
  });

  it("over and never paid is told from any other plan that ended", async () => {
    const over = async (t: Trialing, now: Date) => trialOver(t.store, t.app, await licenseOf(t.store, t.client.id), now);
    const t = await trialing();
    const end = (await licenseOf(t.store, t.client.id))!.expiresAt;
    expect([await over(t, days(6)), await over(t, new Date(end.getTime() - 1)), await over(t, end)]).toEqual([false, false, true]);
    expect(await trialOver(t.store, t.app, null, days(60))).toBe(false);
    // Paid once, and ended since: a plan that ended, as any.
    t.stripe.chargeTrial();
    expect(await stripeInvoicePaid(renewalDeps(t.store, STRIPE, t.stripe.fetcher, { now: days(7) }), "in_charge")).toBe("renewed");
    expect(await over(t, days(90))).toBe(false);
    // Nor one our team gave after the trial, or an account that never had one.
    const given = await trialing();
    await activateClient(given.store, { clientId: given.client.id, appId: given.app.id, plan: "growth", activeUntil: days(30), paymentNote: "" }, KEY, NOW);
    expect(await over(given, days(40))).toBe(false);
    const plain = await setupClient({ activeUntil: days(3) });
    expect(await trialOver(plain.store, { id: null, clientId: plain.client.id }, await licenseOf(plain.store, plain.client.id), days(40))).toBe(false);
  });

  it("a plan our team gives for longer ends the hold", async () => {
    const t = await trialing();
    await activateClient(t.store, { clientId: t.client.id, appId: t.app.id, plan: "growth", activeUntil: days(90), paymentNote: "" }, KEY, days(1));
    expect(await appTrial(t.store, t.app)).toBeNull();
    expect(await trialHolds(t.store, t.app)).toBe(false);
  });
});

describe("320 when a call is lost", () => {
  it("the checkout's webhook alone starts the trial, and one that couldn't is sent again", async () => {
    const who = await newcomer();
    const stripe = fakeStripeBilling();
    const { payment } = await startPaying(who, STRIPE, stripe.fetcher, { appId: who.app.id, trialDays: 7 });
    stripe.pay();
    const send = async (deps: Parameters<typeof handleYallappStripeWebhook>[0]) => {
      const body = Buffer.from(JSON.stringify({ id: "evt_1", type: "checkout.session.completed", livemode: false, data: { object: { id: "cs_1", object: "checkout.session", client_reference_id: `plan-${payment.id}`, payment_status: "no_payment_required", status: "complete" } } }));
      return handleYallappStripeWebhook(deps, body, stripeSignatureHeader(body, WHSEC, Math.floor(NOW.getTime() / 1000)));
    };
    const deps = webhookDeps(who.store, STRIPE, stripe.fetcher);
    expect((await send({ ...deps, settleFirst: async () => ({ status: "pending" }) })).status).toBe(503);
    expect((await send(deps)).status).toBe(200);
    expect((await licenseOf(who.store, who.client.id))?.expiresAt).toEqual(TRIAL_UNTIL);
    expect(await who.store.getYallappSubscriptionByRef("stripe", "sub_1")).toMatchObject({ currentPeriodEnd: TRIAL_ENDS });
  });

  it("the hourly check finds a first charge whose webhook never came, and nothing before the trial is over", async () => {
    const t = await trialing();
    const check = (now: Date) => checkDueSubscriptions({ store: t.store, now, limit: 5, depsFor: async () => renewalDeps(t.store, STRIPE, t.stripe.fetcher, { now }) });
    expect(await check(at(6))).toEqual({ checked: 0, renewed: 0, failed: 0 });
    t.stripe.chargeTrial();
    expect(await check(at(7, 65))).toEqual({ checked: 1, renewed: 1, failed: 0 });
    expect((await licenseOf(t.store, t.client.id))?.expiresAt).toEqual(endOfDay("2026-11-22"));
  });

  it("320.8 a charge heard hours later still counts from the trial's end; one heard once the app stopped counts from then", async () => {
    // Eleven and a half hours after the trial, and the next day already: the app never stopped.
    const trial = { ends: new Date("2026-10-19T14:00:00Z"), until: new Date("2026-10-20T02:00:00Z") };
    const charge = (now: Date, expiresAt = trial.until) =>
      planChangeFor({ plan: "growth", expiresAt, nextPlan: null, nextPlanAt: null }, PLANS.growth, 1, PLANS, now, { renews: true, charged: true, history: [{ plan: "growth", months: 1, paidAt: NOW, trial }] }).activeUntil;
    expect(charge(new Date("2026-10-20T01:30:00Z"))).toEqual(endOfDay("2026-11-22"));
    // Declined on the 19th and paid at that same moment: from the 20th, for the app was off.
    expect(charge(new Date("2026-10-20T01:30:00Z"), new Date("2026-10-19T15:00:00Z"))).toEqual(endOfDay("2026-11-23"));
    const stopped = await trialing();
    stopped.stripe.chargeTrial();
    expect(await stripeInvoicePaid(renewalDeps(stopped.store, STRIPE, stopped.stripe.fetcher, { now: days(9) }), "in_charge")).toBe("renewed");
    expect((await licenseOf(stopped.store, stopped.client.id))?.expiresAt).toEqual(endOfDay("2026-11-24"));
  });

  it("320.8 a WordPress site is told at the trial's end, as for any plan that ends", async () => {
    const who = await newcomer();
    await who.store.updateApp(who.app.id, { backend: "wordpress", siteUrl: "https://ada.test" } as never, NOW);
    const t = await trialing({}, who);
    const license = (await licenseOf(t.store, t.client.id))!;
    await t.store.claimActivation({ licenseId: license.id, siteUrl: "ada.test", siteUrlRaw: "https://ada.test/", pluginVersion: "0.4.6", wpVersion: "7.1.3", lms: "tutor", store: "", bookings: "", activatedAt: NOW, lastCheckedAt: NOW });
    const asked: string[] = [];
    const refresh = (now: Date) =>
      refreshEndedSites({ store: t.store, key: KEY, resolve: async () => ["93.184.215.14"], fetcher: async (url: string) => (asked.push(url), new Response("{}", { status: 202 })), now });
    await stopRenewals(stopDeps(t.store, t.stripe.fetcher, days(2)), [t.subscription], "asked by the client");
    expect(await refresh(new Date(TRIAL_ENDS.getTime() - 60_000))).toMatchObject({ ended: 0, asked: 0 });
    expect(await refresh(at(7))).toMatchObject({ ended: 1, asked: 1 });
    expect(await refresh(at(7, 20))).toMatchObject({ asked: 0 });
    expect(asked).toEqual(["https://ada.test/wp-json/yallapp/v1/license/refresh"]);
  });

  it("320.8 nothing heard at all: twelve hours, with the hourly check asking meanwhile; it finds a declined card and tells the client", async () => {
    const t = await trialing();
    const failed: string[] = [];
    const check = (now: Date) => checkDueSubscriptions({ store: t.store, now, limit: 5, depsFor: async () => renewalDeps(t.store, STRIPE, t.stripe.fetcher, { now, failed: async (s) => void failed.push(s.payUrl ?? "") }) });
    // Stripe hasn't charged it yet: the app goes on, to its last minute.
    expect((await check(at(7, 61))).checked).toBe(1);
    expect((await licenseOf(t.store, t.client.id))?.expiresAt).toEqual(TRIAL_UNTIL);
    expect(await trialOver(t.store, t.app, await licenseOf(t.store, t.client.id), TRIAL_UNTIL)).toBe(true);
    t.stripe.chargeTrial("in_charge", "sub_1", { status: "open" });
    expect(await check(at(7, 125))).toEqual({ checked: 1, renewed: 0, failed: 0 });
    expect((await licenseOf(t.store, t.client.id))?.expiresAt).toEqual(at(7, 125));
    expect(failed).toEqual(["https://invoice.stripe.test/in_charge"]);
    await check(at(7, 190));
    expect(failed).toHaveLength(1);
    // Paid on Stripe's page, and that webhook lost too.
    Object.assign(t.stripe.state.invoices.get("in_charge")!, { status: "paid", amount_paid: 2000 });
    t.stripe.state.subscription.status = "active";
    expect((await check(days(8))).renewed).toBe(1);
    expect((await licenseOf(t.store, t.client.id))?.expiresAt).toEqual(endOfDay("2026-11-23"));
  });

  it("nothing was heard until the first charge: the trial is settled by it, and the period given", async () => {
    const who = await newcomer();
    const stripe = fakeStripeBilling();
    await startPaying(who, STRIPE, stripe.fetcher, { appId: who.app.id, trialDays: 7 });
    stripe.pay();
    stripe.chargeTrial();
    expect(await stripeInvoicePaid({ ...webhookDeps(who.store, STRIPE, stripe.fetcher, { now: at(7) }), account: STRIPE }, "in_charge")).toBe("renewed");
    const payments = await paymentsOf(who.store, who.client.id);
    expect(payments.map((p) => [p.status, p.amountCents, p.trialDays ?? null]).sort()).toEqual([["paid", 0, 7], ["paid", 2000, null]]);
    expect((await licenseOf(who.store, who.client.id))?.expiresAt).toEqual(endOfDay("2026-11-22"));
  });

  it("a delivery cut short gives the trial once", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const who = await newcomer();
    const stripe = fakeStripeBilling();
    const { payment } = await startPaying(who, STRIPE, stripe.fetcher, { appId: who.app.id, trialDays: 7 });
    stripe.pay();
    // Stripe answers for the session, and not for its subscription.
    const half = (async (url: string, init?: RequestInit) => (url.includes("/v1/subscriptions/") ? Response.json({ error: { message: "down" } }, { status: 500 }) : stripe.fetcher(url, init))) as typeof fetch;
    expect((await settle(who, STRIPE, half, payment).catch(() => ({ kind: "pending" }))).kind).toBe("pending");
    const left = (await paymentsOf(who.store, who.client.id))[0] as PlanPayment;
    expect(left).toMatchObject({ status: "paid" });
    expect(left.undeliveredSince).not.toBeNull();
    expect(await licenseOf(who.store, who.client.id)).toBeNull();
    expect((await settle(who, STRIPE, stripe.fetcher, left, at(0, 20))).kind).toBe("paid");
    expect((await licenseOf(who.store, who.client.id))?.expiresAt).toEqual(TRIAL_UNTIL);
    expect(await who.store.getYallappSubscriptionByRef("stripe", "sub_1")).toMatchObject({ amountCents: 2000, currentPeriodEnd: TRIAL_ENDS });
  });
});

describe("320 told two days before the first charge", () => {
  const remind = async (store: MemoryStore, now: Date) => {
    const mailed: string[] = [];
    const done = await remindTrialsEnding({ store, now, baseUrl: "https://yallapp.test", mail: async (s) => void mailed.push(s.id) });
    return { ...done, mailed };
  };

  it("once, with the amount and the day", async () => {
    const t = await trialing();
    expect(await remind(t.store, days(4))).toEqual({ reminded: 0, mailed: [] });
    expect(await remind(t.store, at(5))).toEqual({ reminded: 1, mailed: [t.subscription.id] });
    expect(await remind(t.store, at(6))).toEqual({ reminded: 0, mailed: [] });
    const [notice] = (await t.store.listOwnerNotices({ clientId: t.client.id, open: true })).filter((n) => n.kind === "renewal_soon");
    expect(notice).toMatchObject({ title: "Untitled app's free trial ends on 19 Oct 2026", body: expect.stringContaining("$20 will be charged through Stripe on 19 Oct 2026") });
    // A yearly plan's own reminder doesn't come for it as well.
    expect(await remindRenewalsSoon({ store: t.store, now: at(5), baseUrl: "https://yallapp.test", mail: async () => undefined })).toEqual({ reminded: 0 });
    // Cancelled: it goes away.
    await stopRenewals(stopDeps(t.store, t.stripe.fetcher, at(6)), [t.subscription], "asked by the client");
    expect((await t.store.listOwnerNotices({ clientId: t.client.id, open: true })).filter((n) => n.kind === "renewal_soon")).toEqual([]);
  });

  it("not once it's cancelled, charged, or for a trial that short", async () => {
    const cancelled = await trialing();
    await stopRenewals(stopDeps(cancelled.store, cancelled.stripe.fetcher), [cancelled.subscription], "asked by the client");
    expect((await remind(cancelled.store, at(5))).reminded).toBe(0);
    const short = await trialing({ trialDays: 2 });
    expect((await remind(short.store, at(1))).reminded).toBe(0);
    const started = await trialing();
    started.stripe.state.now = days(1);
    await startPlanNow(renewalDeps(started.store, STRIPE, started.stripe.fetcher, { now: days(1) }), started.subscription);
    expect((await remind(started.store, days(31))).reminded).toBe(0);
  });
});

