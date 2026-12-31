import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { checkDueSubscriptions, handleYallappStripeWebhook, renewsBy, stopRenewing, stripeInvoicePaid, type SubscriptionDeps } from "@/lib/billing/subscriptions";
import type { PlanPayment } from "@/lib/data/types";
import { getStripeSession, stripeSignatureHeader } from "@/lib/payments/stripe";
import { stripeRecurringOf } from "@/lib/payments/stripe-subscriptions";
import { clearPlatformSettingsCache, encryptSetting } from "@/lib/settings/platform";
import { fetcherFor } from "./fake-stripe-paypal";
import { days, KEY, licenseOf, NOW, setupClient } from "./helpers";
import { fakeStripeBilling, PERIOD_END, renewalDeps, saveAccounts, settle, startPaying, STRIPE, webhookDeps, WHSEC } from "./phase291-fakes";

/**
 * 291.4 Yallapp's plans renewed by Stripe: Checkout in subscription mode,
 * each paid invoice extending the license once (read back from Stripe, its
 * webhook signed), and stopping at the end of the paid period (changing the
 * card: phase291-change-card.test.ts). 291.6 The hourly check catches a renewal
 * whose webhook was lost, 291.12 also while Stripe already names the next
 * period without having charged it.
 */

/** The end of the second month. */
const NEXT_END = PERIOD_END + 31 * 86_400;

async function paidFirstMonth() {
  const setup = await setupClient({ plan: "growth", activeUntil: days(30) });
  const stripe = fakeStripeBilling();
  const { url, payment } = await startPaying(setup, STRIPE, stripe.fetcher);
  stripe.pay();
  const outcome = await settle(setup, STRIPE, stripe.fetcher, payment);
  const subscription = (await setup.store.getYallappSubscriptionByRef("stripe", "sub_1"))!;
  return { setup, stripe, url, payment, outcome, subscription };
}

function depsOf(setup: Awaited<ReturnType<typeof setupClient>>, fetcher: typeof fetch, delivered: PlanPayment[] = [], now = NOW): SubscriptionDeps {
  return renewalDeps(setup.store, STRIPE, fetcher, { delivered, now });
}

/** A webhook as Stripe sends it: the event naming one object, signed with the endpoint's secret. */
function signedEvent(type: string, id: string, now = NOW) {
  const body = Buffer.from(JSON.stringify({ id: "evt_1", type, livemode: false, data: { object: { id } } }));
  return { body, signature: stripeSignatureHeader(body, WHSEC, Math.floor(now.getTime() / 1000)) };
}

describe("291.4 Stripe renews Yallapp's plans", () => {
  beforeEach(() => clearPlatformSettingsCache());
  afterEach(() => clearPlatformSettingsCache());

  it("renews 1, 6, 12, 24 and 36 months, never lifetime, a coupon or an agency's payment", () => {
    expect([1, 6, 12, 24, 36].map(stripeRecurringOf)).toEqual([
      { interval: "month", intervalCount: 1 },
      { interval: "month", intervalCount: 6 },
      { interval: "year", intervalCount: 1 },
      { interval: "year", intervalCount: 2 },
      { interval: "year", intervalCount: 3 },
    ]);
    expect(stripeRecurringOf(1200)).toBeNull();
    expect(renewsBy("stripe", 12)).toBe(true);
    expect(renewsBy("stripe", 0)).toBe(false);
    expect(renewsBy("stripe", 1200)).toBe(false);
    expect(renewsBy("stripe", 1, { agency: true })).toBe(false);
    expect(renewsBy("kashier", 1)).toBe(false);
    expect(renewsBy("paypal", 6)).toBe(false);
  });

  it("starts Checkout in subscription mode with the price and product in the session", async () => {
    const { stripe, url, payment } = await paidFirstMonth();
    expect(url).toBe("https://checkout.stripe.test/cs_1");
    const form = stripe.state.session!.form;
    expect(form.get("mode")).toBe("subscription");
    // 325 In dollars on Stripe's page too, whatever its Adaptive Pricing setting says.
    expect(form.get("adaptive_pricing[enabled]")).toBe("false");
    expect(form.get("line_items[0][price_data][recurring][interval]")).toBe("month");
    expect(form.get("line_items[0][price_data][recurring][interval_count]")).toBe("1");
    expect(form.get("line_items[0][price_data][unit_amount]")).toBe("2000");
    expect(form.get("line_items[0][price_data][currency]")).toBe("usd");
    expect(form.get("line_items[0][price_data][product_data][name]")).toContain("Yallapp");
    expect(form.get("subscription_data[metadata][reference]")).toBe(`plan-${payment.id}`);
    expect(form.has("payment_intent_data[metadata][reference]")).toBe(false);
  });

  it("keeps the subscription once its first period is paid, read back from Stripe", async () => {
    const { setup, outcome, subscription, payment } = await paidFirstMonth();
    expect(outcome.kind).toBe("paid");
    const paid = (await setup.store.listPlanPayments({ id: payment.id, limit: 1 }))[0]!;
    expect(paid).toMatchObject({ status: "paid", paymentId: "in_first", undeliveredSince: null });
    expect(subscription).toMatchObject({ provider: "stripe", providerRef: "sub_1", customerRef: "cus_1", firstPaymentId: payment.id, months: 1, amountCents: 2000, currency: "USD", status: "active", cancelAtPeriodEnd: false });
    expect(subscription.currentPeriodEnd?.getTime()).toBe(PERIOD_END * 1000);
  });

  it("extends the license once per paid invoice, however often it's sent", async () => {
    const { setup, stripe, subscription } = await paidFirstMonth();
    const before = (await licenseOf(setup.store, setup.client.id))!.expiresAt;
    stripe.renew("in_2", NEXT_END);
    const delivered: PlanPayment[] = [];
    const deps = depsOf(setup, stripe.fetcher, delivered);
    expect(await stripeInvoicePaid(deps, "in_first")).toBe("first");
    expect(await stripeInvoicePaid(deps, "in_2")).toBe("renewed");
    expect(await stripeInvoicePaid(deps, "in_2")).toBe("already");
    expect(delivered).toHaveLength(1);
    expect(delivered[0]).toMatchObject({ status: "paid", paymentId: "in_2", amountCents: 2000, currency: "USD", paymentProvider: "stripe", plan: "growth", months: 1 });
    const after = (await licenseOf(setup.store, setup.client.id))!.expiresAt;
    expect(after.getTime()).toBeGreaterThan(before.getTime());
    expect(after.getUTCMonth()).toBe((before.getUTCMonth() + 1) % 12);
    const renewals = (await setup.store.listPlanPayments({ clientId: setup.client.id, limit: 10 })).filter((p) => p.renewalOf);
    expect(renewals).toHaveLength(1);
    expect(renewals[0]!.undeliveredSince).toBeNull();
    // The end of the period that invoice paid; the first one, read again, doesn't take it back.
    const end = async () => (await setup.store.getYallappSubscription(subscription.id))!.currentPeriodEnd?.getTime();
    expect(await end()).toBe(NEXT_END * 1000);
    expect(await stripeInvoicePaid(deps, "in_first")).toBe("first");
    expect(await end()).toBe(NEXT_END * 1000);
  });

  it("291.11 renews after our team deleted the first payment, and never records a deleted renewal twice", async () => {
    const { setup, stripe, payment } = await paidFirstMonth();
    const { store } = setup;
    const by = { at: NOW, by: "owner@yallapp.test" };
    await store.setPlanPaymentsDeleted({ ids: [payment.id], deleted: by });
    const before = (await licenseOf(store, setup.client.id))!.expiresAt;
    stripe.renew("in_2", NEXT_END);
    const delivered: PlanPayment[] = [];
    const deps = depsOf(setup, stripe.fetcher, delivered);
    // The first period's own invoice, sent again: nothing to extend, and the payment stays deleted.
    expect(await stripeInvoicePaid(deps, "in_first")).toBe("first");
    expect(await stripeInvoicePaid(deps, "in_2")).toBe("renewed");
    const after = (await licenseOf(store, setup.client.id))!.expiresAt;
    expect(after.getTime()).toBeGreaterThan(before.getTime());
    // The renewal is real money: listed, though the payment it was copied from is deleted.
    const listed = await store.listPlanPayments({ clientId: setup.client.id, limit: 10 });
    expect(listed.map((p) => [p.paymentId, p.deletedAt ?? null])).toEqual([["in_2", null]]);

    await store.setPlanPaymentsDeleted({ ids: [listed[0]!.id], deleted: by });
    expect(await stripeInvoicePaid(deps, "in_2")).toBe("already");
    expect(delivered).toHaveLength(1);
    expect((await licenseOf(store, setup.client.id))!.expiresAt.getTime()).toBe(after.getTime());
    expect(await store.listPlanPayments({ clientId: setup.client.id, limit: 10 })).toEqual([]);
  });

  it("verifies the webhook's signature before reading anything", async () => {
    const { setup, stripe } = await paidFirstMonth();
    await saveAccounts(setup.store);
    stripe.renew("in_2", NEXT_END);
    const delivered: PlanPayment[] = [];
    const deps = webhookDeps(setup.store, STRIPE, stripe.fetcher, { delivered });
    const { body, signature } = signedEvent("invoice.paid", "in_2");
    const calls = stripe.calls.length;

    expect(await handleYallappStripeWebhook(deps, body, null)).toMatchObject({ status: 400, body: { error: "invalid_signature" } });
    expect(await handleYallappStripeWebhook(deps, body, stripeSignatureHeader(body, "whsec_someone_else", Math.floor(NOW.getTime() / 1000)))).toMatchObject({ status: 400 });
    expect(delivered).toHaveLength(0);
    expect(stripe.calls.length).toBe(calls);

    expect(await handleYallappStripeWebhook(deps, body, signature)).toEqual({ status: 200, body: { received: true, renewal: "renewed" } });
    expect(await handleYallappStripeWebhook(deps, body, signature)).toEqual({ status: 200, body: { received: true, renewal: "already" } });
    expect(delivered).toHaveLength(1);
  });

  it("291.15 refuses a Thin event with what to change in Stripe, and reads nothing", async () => {
    const { setup, stripe } = await paidFirstMonth();
    await saveAccounts(setup.store);
    stripe.renew("in_2", NEXT_END);
    const delivered: PlanPayment[] = [];
    const deps = webhookDeps(setup.store, STRIPE, stripe.fetcher, { delivered });
    const calls = stripe.calls.length;
    const body = Buffer.from(JSON.stringify({ id: "evt_thin", object: "v2.core.event", type: "v1.invoice.paid", livemode: false, related_object: { id: "in_2", type: "invoice", url: "/v1/invoices/in_2" } }));
    expect(await handleYallappStripeWebhook(deps, body, stripeSignatureHeader(body, WHSEC, Math.floor(NOW.getTime() / 1000)))).toEqual({
      status: 400,
      body: { error: "thin_payload", message: expect.stringContaining("payload style Snapshot") },
    });
    expect(delivered).toHaveLength(0);
    expect(stripe.calls.length).toBe(calls);
  });

  it("asks for the signing secret before taking webhooks", async () => {
    const { setup, stripe } = await paidFirstMonth();
    const deps = webhookDeps(setup.store, STRIPE, stripe.fetcher);
    const body = Buffer.from("{}");
    expect((await handleYallappStripeWebhook(deps, body, "t=1,v1=00")).status).toBe(404);
    await setup.store.setPlatformSetting("stripe", { secretKeyEncrypted: encryptSetting("stripe", "sk_test_yallapp", KEY), webhookSecretEncrypted: null, sandbox: true }, "admin", NOW);
    expect(await handleYallappStripeWebhook(deps, body, "t=1,v1=00")).toMatchObject({ status: 400, body: { error: "no_signing_secret" } });
  });

  it("keeps a failed renewal and emails the client its page to pay, once", async () => {
    const { setup, stripe, subscription } = await paidFirstMonth();
    await saveAccounts(setup.store);
    stripe.renew("in_3", NEXT_END, { status: "open", amount_paid: 0 });
    const emailed: string[] = [];
    const deps = webhookDeps(setup.store, STRIPE, stripe.fetcher, { failed: async (s) => void emailed.push(s.payUrl ?? "") });
    const { body, signature } = signedEvent("invoice.payment_failed", "in_3");
    await handleYallappStripeWebhook(deps, body, signature);
    await handleYallappStripeWebhook(deps, body, signature);
    expect(emailed).toEqual(["https://invoice.stripe.test/in_3"]);
    expect(await setup.store.getYallappSubscription(subscription.id)).toMatchObject({ status: "past_due", failedRef: "in_3", payUrl: "https://invoice.stripe.test/in_3" });

    // Paid on that page: the period is given, and the failure is over.
    stripe.renew("in_3", NEXT_END);
    const paid = signedEvent("invoice.paid", "in_3");
    expect((await handleYallappStripeWebhook(deps, paid.body, paid.signature)).body).toEqual({ received: true, renewal: "renewed" });
    expect(await setup.store.getYallappSubscription(subscription.id)).toMatchObject({ status: "active", failedAt: null, failedRef: null, payUrl: null });
  });

  it("stops renewing at the end of the paid period", async () => {
    const { setup, stripe, subscription } = await paidFirstMonth();
    const deps = depsOf(setup, stripe.fetcher);
    const paidUntil = (await licenseOf(setup.store, setup.client.id))!.expiresAt!.getTime();
    const stopped = await stopRenewing(deps, subscription);
    const call = stripe.calls.find((c) => c.method === "POST" && c.path === "/v1/subscriptions/sub_1")!;
    expect(new URLSearchParams(call.body).get("cancel_at_period_end")).toBe("true");
    // 291.12 With a key, Stripe would answer a stop asked again as it did the first time, an error included.
    expect(call.headers["idempotency-key"]).toBeUndefined();
    expect(stopped).toMatchObject({ status: "active", cancelAtPeriodEnd: true });
    expect(stopped.currentPeriodEnd?.getTime()).toBe(PERIOD_END * 1000);
    expect(await setup.store.getYallappSubscription(subscription.id)).toMatchObject({ cancelAtPeriodEnd: true });
    // The license keeps what was paid.
    expect((await licenseOf(setup.store, setup.client.id))!.expiresAt!.getTime()).toBe(paidUntil);
  });

  it("reads what was asked for from a session the customer paid in their own currency (Adaptive Pricing)", async () => {
    const fetcher = fetcherFor(() => ({
      status: 200,
      json: { id: "cs_9", status: "complete", payment_status: "paid", amount_total: 1876, currency: "eur", client_reference_id: "plan-x", currency_conversion: { amount_subtotal: 2000, amount_total: 2000, fx_rate: "0.938", source_currency: "usd" } },
    }));
    expect(await getStripeSession(STRIPE.keys, "cs_9", { fetcher })).toMatchObject({ paid: true, amountCents: 2000, currency: "USD", reference: "plan-x" });
  });

  it("finds a renewal whose webhook was lost in the hourly check", async () => {
    const { setup, stripe, subscription } = await paidFirstMonth();
    stripe.renew("in_2", NEXT_END);
    const later = new Date(PERIOD_END * 1000 + 2 * 3_600_000);
    const delivered: PlanPayment[] = [];
    const run = () => checkDueSubscriptions({ store: setup.store, now: later, limit: 5, depsFor: async () => depsOf(setup, stripe.fetcher, delivered, later) });
    expect(await run()).toEqual({ checked: 1, renewed: 1, failed: 0 });
    // Asked about again only after another hour, and still once.
    expect(await run()).toEqual({ checked: 0, renewed: 0, failed: 0 });
    expect(delivered).toHaveLength(1);
    expect((await setup.store.getYallappSubscription(subscription.id))!.currentPeriodEnd?.getTime()).toBe(NEXT_END * 1000);
  });

  it("291.12 keeps the end of what was paid while Stripe already names the next period, and finds its payment without any webhook", async () => {
    const { setup, stripe, subscription } = await paidFirstMonth();
    await saveAccounts(setup.store);
    const { store } = setup;
    const licenseEnd = async () => (await licenseOf(store, setup.client.id))!.expiresAt.toISOString();
    const kept = async () => (await store.getYallappSubscription(subscription.id))!;
    const paidUntil = await licenseEnd();
    const at = (minutes: number) => new Date(PERIOD_END * 1000 + minutes * 60_000);

    // The period turned: Stripe names the next one's end at once, its invoice still a draft for about an hour.
    stripe.renew("in_2", NEXT_END, { status: "draft", amount_paid: 0 });
    expect(stripe.state.subscription.current_period_end).toBe(NEXT_END);
    const updated = signedEvent("customer.subscription.updated", "sub_1", at(1));
    expect((await handleYallappStripeWebhook(webhookDeps(store, STRIPE, stripe.fetcher, { now: at(1) }), updated.body, updated.signature)).body).toEqual({ received: true, synced: true });
    expect((await kept()).currentPeriodEnd?.getTime()).toBe(PERIOD_END * 1000);

    // An hour later it isn't charged yet, nor two hours later (its card is slow): still due, nothing extended.
    const run = (now: Date) => checkDueSubscriptions({ store, now, limit: 5, depsFor: async () => depsOf(setup, stripe.fetcher, [], now) });
    expect(await run(at(65))).toEqual({ checked: 1, renewed: 0, failed: 0 });
    expect((await kept()).currentPeriodEnd?.getTime()).toBe(PERIOD_END * 1000);
    expect(await run(at(130))).toEqual({ checked: 1, renewed: 0, failed: 0 });
    expect(await licenseEnd()).toBe(paidUntil);

    // Charged, and its webhook lost: the next check gives the period, once, and only then the end moves.
    Object.assign(stripe.state.invoices.get("in_2")!, { status: "paid", amount_paid: 2000 });
    expect(await run(at(195))).toEqual({ checked: 1, renewed: 1, failed: 0 });
    expect((await kept()).currentPeriodEnd?.getTime()).toBe(NEXT_END * 1000);
    expect(new Date(await licenseEnd()).getTime()).toBeGreaterThan(new Date(paidUntil).getTime());
    expect(await run(at(260))).toEqual({ checked: 0, renewed: 0, failed: 0 });
    expect((await store.listPlanPayments({ clientId: setup.client.id, limit: 10 })).filter((p) => p.renewalOf)).toHaveLength(1);
  });
});
