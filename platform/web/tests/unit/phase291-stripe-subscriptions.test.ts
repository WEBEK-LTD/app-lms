import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { completePlanPayment, deliverPaidPlanPayment, startPlanPayment } from "@/lib/billing/plan-payment";
import { checkDueSubscriptions, changeCardUrl, handleYallappStripeWebhook, renewsBy, stopRenewing, stripeInvoicePaid, type SubscriptionDeps, type YallappWebhookDeps } from "@/lib/billing/subscriptions";
import { sha256Hex } from "@/lib/crypto/tokens";
import type { PlanPayment } from "@/lib/data/types";
import type { PaymentAccount } from "@/lib/payments/provider";
import { getStripeSession, stripeSignatureHeader } from "@/lib/payments/stripe";
import { stripeRecurringOf } from "@/lib/payments/stripe-subscriptions";
import { PLAN_INFO, plansWith } from "@/lib/plans";
import { clearPlatformSettingsCache, encryptSetting } from "@/lib/settings/platform";
import { fetcherFor, type FakeAnswer, type FakeRequest } from "./fake-stripe-paypal";
import { days, KEY, licenseOf, NOW, setupClient } from "./helpers";

/**
 * 291.4 Yallapp's plans renewed by Stripe: Checkout in subscription mode,
 * each paid invoice extending the license once (read back from Stripe, its
 * webhook signed), stopping at the end of the paid period, and Stripe's
 * billing page for the card. 291.6 The hourly check catches a renewal
 * whose webhook was lost.
 */

const STRIPE: PaymentAccount = { provider: "stripe", keys: { secretKey: "sk_test_yallapp", sandbox: true } };
const WHSEC = "whsec_yallapp_test";
const PLANS = plansWith({ growth: { ...PLAN_INFO.growth, highlights: [...PLAN_INFO.growth.highlights], features: [...PLAN_INFO.growth.features], priceCents: 100000, usdCents: 2000, onRequest: false, billingMonths: 1 } });
const OFFER = { charged: { cents: 2000, currency: "USD" as const }, shown: { cents: 2000, currency: "USD" as const } };
const PERIOD_END = Math.floor(days(31).getTime() / 1000);

/** A fake Stripe with one subscription's session, the subscription and its invoices. */
function fakeStripeBilling() {
  const calls: FakeRequest[] = [];
  const state = {
    session: null as null | { form: URLSearchParams; paid: boolean },
    subscription: { status: "active", cancel_at_period_end: false, current_period_end: PERIOD_END, reference: "" },
    invoices: new Map<string, { status: string; amount_paid: number; billing_reason: string; period_end: number }>(),
  };
  const ok = (json: unknown): FakeAnswer => ({ status: 200, json });
  const subscriptionJson = () => ({
    id: "sub_1",
    status: state.subscription.status,
    cancel_at_period_end: state.subscription.cancel_at_period_end,
    customer: "cus_1",
    metadata: { reference: state.subscription.reference },
    items: { data: [{ current_period_end: state.subscription.current_period_end }] },
  });
  const handle = (r: FakeRequest): FakeAnswer => {
    if (r.method === "POST" && r.path === "/v1/checkout/sessions") {
      const form = new URLSearchParams(r.body);
      state.session = { form, paid: false };
      state.subscription.reference = form.get("subscription_data[metadata][reference]") ?? "";
      return ok({ id: "cs_1", url: "https://checkout.stripe.test/cs_1" });
    }
    if (r.method === "GET" && r.path === "/v1/checkout/sessions/cs_1" && state.session) {
      const f = state.session.form;
      return ok({
        id: "cs_1",
        status: state.session.paid ? "complete" : "open",
        payment_status: state.session.paid ? "paid" : "unpaid",
        amount_total: Number(f.get("line_items[0][price_data][unit_amount]")),
        currency: f.get("line_items[0][price_data][currency]"),
        client_reference_id: f.get("client_reference_id"),
        subscription: "sub_1",
        invoice: "in_first",
        customer: "cus_1",
      });
    }
    if (r.method === "GET" && r.path === "/v1/subscriptions/sub_1") return ok(subscriptionJson());
    if (r.method === "POST" && r.path === "/v1/subscriptions/sub_1") {
      if (new URLSearchParams(r.body).get("cancel_at_period_end") === "true") state.subscription.cancel_at_period_end = true;
      return ok(subscriptionJson());
    }
    if (r.method === "GET" && r.path.startsWith("/v1/invoices?")) {
      const ids = [...state.invoices.entries()].filter(([, i]) => i.status === "paid").map(([id]) => ({ id }));
      return ok({ data: ids.reverse() });
    }
    const invoice = /^\/v1\/invoices\/([^/?]+)$/.exec(r.path);
    if (r.method === "GET" && invoice) {
      const found = state.invoices.get(invoice[1]!);
      if (!found) return { status: 404, json: { error: { message: "No such invoice" } } };
      return ok({
        id: invoice[1],
        status: found.status,
        amount_paid: found.amount_paid,
        amount_due: 2000,
        currency: "usd",
        customer: "cus_1",
        billing_reason: found.billing_reason,
        hosted_invoice_url: `https://invoice.stripe.test/${invoice[1]}`,
        parent: { subscription_details: { subscription: "sub_1" } },
        lines: { data: [{ period: { end: found.period_end } }] },
      });
    }
    if (r.method === "POST" && r.path === "/v1/billing_portal/sessions") return ok({ url: `https://billing.stripe.test/p/${new URLSearchParams(r.body).get("customer")}` });
    return { status: 404, json: { error: { message: `No route ${r.method} ${r.path}` } } };
  };
  return { calls, state, fetcher: fetcherFor(handle, calls) };
}

async function paidFirstMonth() {
  const setup = await setupClient({ plan: "growth", activeUntil: days(30) });
  const stripe = fakeStripeBilling();
  let token = "";
  const url = await startPlanPayment({
    store: setup.store,
    account: STRIPE,
    fetcher: stripe.fetcher,
    now: NOW,
    client: setup.client,
    user: setup.user,
    plan: PLANS.growth,
    billing: { city: "Cairo", address: "26 July Street, Zamalek" },
    ip: "203.0.113.5",
    callbackUrls: (t) => {
      token = t;
      return { returnUrl: `https://yallapp.test/api/pay/plan/${t}`, webhookUrl: null };
    },
    offer: OFFER,
  });
  const payment = (await setup.store.getPlanPaymentByToken(sha256Hex(token)))!;
  stripe.state.session!.paid = true;
  stripe.state.invoices.set("in_first", { status: "paid", amount_paid: 2000, billing_reason: "subscription_create", period_end: PERIOD_END });
  const outcome = await completePlanPayment({ store: setup.store, account: STRIPE, fetcher: stripe.fetcher, now: NOW, payment, encryptionKey: KEY });
  const subscription = (await setup.store.getYallappSubscriptionByRef("stripe", "sub_1"))!;
  return { setup, stripe, url, payment, outcome, subscription };
}

function depsOf(setup: Awaited<ReturnType<typeof setupClient>>, fetcher: typeof fetch, delivered: PlanPayment[] = []): SubscriptionDeps {
  return {
    store: setup.store,
    account: STRIPE,
    fetcher,
    now: NOW,
    encryptionKey: KEY,
    deliver: async (payment) => {
      delivered.push(payment);
      return deliverPaidPlanPayment({ store: setup.store, now: NOW, encryptionKey: KEY }, payment);
    },
  };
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
    expect(renewsBy("stripe", 1200)).toBe(false);
    expect(renewsBy("stripe", 1, { coupon: true })).toBe(false);
    expect(renewsBy("stripe", 1, { agency: true })).toBe(false);
    expect(renewsBy("kashier", 1)).toBe(false);
    expect(renewsBy("paypal", 6)).toBe(false);
  });

  it("starts Checkout in subscription mode with the price and product in the session", async () => {
    const { stripe, url, payment } = await paidFirstMonth();
    expect(url).toBe("https://checkout.stripe.test/cs_1");
    const form = stripe.state.session!.form;
    expect(form.get("mode")).toBe("subscription");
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
    expect(paid).toMatchObject({ status: "paid", paymentId: "in_first" });
    expect(subscription).toMatchObject({ provider: "stripe", providerRef: "sub_1", customerRef: "cus_1", firstPaymentId: payment.id, months: 1, amountCents: 2000, currency: "USD", status: "active", cancelAtPeriodEnd: false });
    expect(subscription.currentPeriodEnd?.getTime()).toBe(PERIOD_END * 1000);
  });

  it("extends the license once per paid invoice, however often it's sent", async () => {
    const { setup, stripe } = await paidFirstMonth();
    const before = (await licenseOf(setup.store, setup.client.id))!.expiresAt!;
    stripe.state.invoices.set("in_2", { status: "paid", amount_paid: 2000, billing_reason: "subscription_cycle", period_end: PERIOD_END + 31 * 86_400 });
    const delivered: PlanPayment[] = [];
    const deps = depsOf(setup, stripe.fetcher, delivered);
    expect(await stripeInvoicePaid(deps, "in_first")).toBe("first");
    expect(await stripeInvoicePaid(deps, "in_2")).toBe("renewed");
    expect(await stripeInvoicePaid(deps, "in_2")).toBe("already");
    expect(delivered).toHaveLength(1);
    expect(delivered[0]).toMatchObject({ status: "paid", paymentId: "in_2", amountCents: 2000, currency: "USD", paymentProvider: "stripe", plan: "growth", months: 1 });
    const after = (await licenseOf(setup.store, setup.client.id))!.expiresAt!;
    expect(after.getTime()).toBeGreaterThan(before.getTime());
    expect(after.getUTCMonth()).toBe((before.getUTCMonth() + 1) % 12);
    const renewals = (await setup.store.listPlanPayments({ clientId: setup.client.id, limit: 10 })).filter((p) => p.renewalOf);
    expect(renewals).toHaveLength(1);
  });

  it("291.11 renews after our team deleted the first payment, and never records a deleted renewal twice", async () => {
    const { setup, stripe, payment } = await paidFirstMonth();
    const { store } = setup;
    const by = { at: NOW, by: "owner@yallapp.test" };
    await store.setPlanPaymentsDeleted({ ids: [payment.id], deleted: by });
    const before = (await licenseOf(store, setup.client.id))!.expiresAt!;
    stripe.state.invoices.set("in_2", { status: "paid", amount_paid: 2000, billing_reason: "subscription_cycle", period_end: PERIOD_END + 31 * 86_400 });
    const delivered: PlanPayment[] = [];
    const deps = depsOf(setup, stripe.fetcher, delivered);
    // The first period's own invoice, sent again: nothing to extend, and the payment stays deleted.
    expect(await stripeInvoicePaid(deps, "in_first")).toBe("first");
    expect(await stripeInvoicePaid(deps, "in_2")).toBe("renewed");
    const after = (await licenseOf(store, setup.client.id))!.expiresAt!;
    expect(after.getTime()).toBeGreaterThan(before.getTime());
    // The renewal is real money: listed, though the payment it was copied from is deleted.
    const listed = await store.listPlanPayments({ clientId: setup.client.id, limit: 10 });
    expect(listed.map((p) => [p.paymentId, p.deletedAt ?? null])).toEqual([["in_2", null]]);

    await store.setPlanPaymentsDeleted({ ids: [listed[0]!.id], deleted: by });
    expect(await stripeInvoicePaid(deps, "in_2")).toBe("already");
    expect(delivered).toHaveLength(1);
    expect((await licenseOf(store, setup.client.id))!.expiresAt!.getTime()).toBe(after.getTime());
    expect(await store.listPlanPayments({ clientId: setup.client.id, limit: 10 })).toEqual([]);
  });

  it("verifies the webhook's signature before reading anything", async () => {
    const { setup, stripe } = await paidFirstMonth();
    await setup.store.setPlatformSetting("stripe", { secretKeyEncrypted: encryptSetting("stripe", "sk_test_yallapp", KEY), webhookSecretEncrypted: encryptSetting("stripe", WHSEC, KEY), sandbox: true }, "admin", NOW);
    stripe.state.invoices.set("in_2", { status: "paid", amount_paid: 2000, billing_reason: "subscription_cycle", period_end: PERIOD_END + 31 * 86_400 });
    const delivered: PlanPayment[] = [];
    const deps: YallappWebhookDeps = { ...depsOf(setup, stripe.fetcher, delivered), settleFirst: async () => undefined };
    const body = Buffer.from(JSON.stringify({ id: "evt_1", type: "invoice.paid", livemode: false, data: { object: { id: "in_2" } } }));
    const at = Math.floor(NOW.getTime() / 1000);

    expect(await handleYallappStripeWebhook(deps, body, null)).toMatchObject({ status: 400, body: { error: "invalid_signature" } });
    expect(await handleYallappStripeWebhook(deps, body, stripeSignatureHeader(body, "whsec_someone_else", at))).toMatchObject({ status: 400 });
    expect(delivered).toHaveLength(0);

    const signed = stripeSignatureHeader(body, WHSEC, at);
    expect(await handleYallappStripeWebhook(deps, body, signed)).toEqual({ status: 200, body: { received: true, renewal: "renewed" } });
    expect(await handleYallappStripeWebhook(deps, body, signed)).toEqual({ status: 200, body: { received: true, renewal: "already" } });
    expect(delivered).toHaveLength(1);
  });

  it("asks for the signing secret before taking webhooks", async () => {
    const { setup, stripe } = await paidFirstMonth();
    const deps: YallappWebhookDeps = { ...depsOf(setup, stripe.fetcher), settleFirst: async () => undefined };
    const body = Buffer.from("{}");
    expect((await handleYallappStripeWebhook(deps, body, "t=1,v1=00")).status).toBe(404);
    await setup.store.setPlatformSetting("stripe", { secretKeyEncrypted: encryptSetting("stripe", "sk_test_yallapp", KEY), webhookSecretEncrypted: null, sandbox: true }, "admin", NOW);
    expect(await handleYallappStripeWebhook(deps, body, "t=1,v1=00")).toMatchObject({ status: 400, body: { error: "no_signing_secret" } });
  });

  it("keeps a failed renewal and emails the client its page to pay, once", async () => {
    const { setup, stripe, subscription } = await paidFirstMonth();
    await setup.store.setPlatformSetting("stripe", { secretKeyEncrypted: encryptSetting("stripe", "sk_test_yallapp", KEY), webhookSecretEncrypted: encryptSetting("stripe", WHSEC, KEY), sandbox: true }, "admin", NOW);
    stripe.state.invoices.set("in_3", { status: "open", amount_paid: 0, billing_reason: "subscription_cycle", period_end: PERIOD_END + 31 * 86_400 });
    const emailed: string[] = [];
    const deps: YallappWebhookDeps = { ...depsOf(setup, stripe.fetcher), settleFirst: async () => undefined, failed: async (s) => void emailed.push(s.payUrl ?? "") };
    const body = Buffer.from(JSON.stringify({ type: "invoice.payment_failed", livemode: false, data: { object: { id: "in_3" } } }));
    const signed = stripeSignatureHeader(body, WHSEC, Math.floor(NOW.getTime() / 1000));
    await handleYallappStripeWebhook(deps, body, signed);
    await handleYallappStripeWebhook(deps, body, signed);
    expect(emailed).toEqual(["https://invoice.stripe.test/in_3"]);
    expect(await setup.store.getYallappSubscription(subscription.id)).toMatchObject({ status: "past_due", failedRef: "in_3", payUrl: "https://invoice.stripe.test/in_3" });
  });

  it("stops renewing at the end of the paid period, and opens Stripe's page to change the card", async () => {
    const { setup, stripe, subscription } = await paidFirstMonth();
    const deps = depsOf(setup, stripe.fetcher);
    const paidUntil = (await licenseOf(setup.store, setup.client.id))!.expiresAt!.getTime();
    const stopped = await stopRenewing(deps, subscription);
    const call = stripe.calls.find((c) => c.method === "POST" && c.path === "/v1/subscriptions/sub_1")!;
    expect(new URLSearchParams(call.body).get("cancel_at_period_end")).toBe("true");
    expect(call.headers["idempotency-key"]).toBe("stop-sub_1");
    expect(stopped).toMatchObject({ status: "active", cancelAtPeriodEnd: true });
    expect(stopped.currentPeriodEnd?.getTime()).toBe(PERIOD_END * 1000);
    expect(await setup.store.getYallappSubscription(subscription.id)).toMatchObject({ cancelAtPeriodEnd: true });
    // The license keeps what was paid.
    expect((await licenseOf(setup.store, setup.client.id))!.expiresAt!.getTime()).toBe(paidUntil);

    expect(await changeCardUrl(deps, subscription, "https://yallapp.test/dashboard/license")).toBe("https://billing.stripe.test/p/cus_1");
    const portal = stripe.calls.find((c) => c.path === "/v1/billing_portal/sessions")!;
    expect(new URLSearchParams(portal.body).get("return_url")).toBe("https://yallapp.test/dashboard/license");
  });

  it("reads what was asked for from a session the customer paid in their own currency (Adaptive Pricing)", async () => {
    const fetcher = fetcherFor(() => ({
      status: 200,
      json: { id: "cs_9", status: "complete", payment_status: "paid", amount_total: 1876, currency: "eur", client_reference_id: "plan-x", currency_conversion: { amount_subtotal: 2000, amount_total: 2000, fx_rate: "0.938", source_currency: "usd" } },
    }));
    expect(await getStripeSession(STRIPE.keys as { secretKey: string; sandbox: boolean }, "cs_9", { fetcher })).toMatchObject({ paid: true, amountCents: 2000, currency: "USD", reference: "plan-x" });
  });

  it("finds a renewal whose webhook was lost in the hourly check", async () => {
    const { setup, stripe, subscription } = await paidFirstMonth();
    stripe.state.invoices.set("in_2", { status: "paid", amount_paid: 2000, billing_reason: "subscription_cycle", period_end: PERIOD_END + 31 * 86_400 });
    stripe.state.subscription.current_period_end = PERIOD_END + 31 * 86_400;
    const later = new Date(PERIOD_END * 1000 + 2 * 3_600_000);
    const delivered: PlanPayment[] = [];
    const run = () =>
      checkDueSubscriptions({ store: setup.store, now: later, limit: 5, depsFor: async () => ({ ...depsOf(setup, stripe.fetcher, delivered), now: later }) });
    expect(await run()).toEqual({ checked: 1, renewed: 1, failed: 0 });
    // Asked about again only after another hour, and still once.
    expect(await run()).toEqual({ checked: 0, renewed: 0, failed: 0 });
    expect(delivered).toHaveLength(1);
    expect((await setup.store.getYallappSubscription(subscription.id))!.currentPeriodEnd?.getTime()).toBe((PERIOD_END + 31 * 86_400) * 1000);
  });
});
