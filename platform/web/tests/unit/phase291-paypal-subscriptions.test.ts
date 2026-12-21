import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { completePlanPayment, deliverPaidPlanPayment, startPlanPayment } from "@/lib/billing/plan-payment";
import { paypalPlanKey } from "@/lib/billing/paypal-plans";
import { checkDueSubscriptions, handleYallappPaypalWebhook, renewsBy, stopRenewing, type SubscriptionDeps, type YallappWebhookDeps } from "@/lib/billing/subscriptions";
import { sha256Hex } from "@/lib/crypto/tokens";
import type { PlanPayment } from "@/lib/data/types";
import type { PaymentAccount } from "@/lib/payments/provider";
import { paypalIntervalOf, type PaypalWebhookHeaders } from "@/lib/payments/paypal-subscriptions";
import { PLAN_INFO, plansWith } from "@/lib/plans";
import { clearPlatformSettingsCache, encryptSetting, platformSetting } from "@/lib/settings/platform";
import { fetcherFor, type FakeAnswer, type FakeRequest } from "./fake-stripe-paypal";
import { days, KEY, licenseOf, NOW, setupClient } from "./helpers";

/**
 * 291.5 Yallapp's plans renewed by PayPal, monthly and yearly: the catalog
 * product and billing plan made once through the API and kept, the
 * subscription approved on PayPal's page, each paid cycle extending the
 * license once (the webhook verified by PayPal itself), a suspension
 * emailed once, and cancelling.
 */

const PAYPAL: Extract<PaymentAccount, { provider: "paypal" }> = { provider: "paypal", keys: { clientId: "yallapp-client", secret: "yallapp-secret", sandbox: true } };
const PLANS = plansWith({ growth: { ...PLAN_INFO.growth, highlights: [...PLAN_INFO.growth.highlights], features: [...PLAN_INFO.growth.features], priceCents: 100000, usdCents: 2000, onRequest: false, billingMonths: 1 } });
const OFFER = { charged: { cents: 2000, currency: "USD" as const }, shown: { cents: 2000, currency: "USD" as const } };
const HEADERS: PaypalWebhookHeaders = { transmissionId: "t-1", transmissionTime: NOW.toISOString(), transmissionSig: "sig", certUrl: "https://api.sandbox.paypal.com/cert", authAlgo: "SHA256withRSA" };

/** A fake PayPal: products, plans and one subscription, and the webhook check. */
function fakePaypalBilling() {
  const calls: FakeRequest[] = [];
  const state = {
    products: 0,
    plans: [] as Record<string, unknown>[],
    subscription: null as null | { body: Record<string, unknown>; status: string; cycles: number },
    verification: "SUCCESS",
  };
  const ok = (json: unknown, status = 200): FakeAnswer => ({ status, json });
  const subscriptionJson = () => {
    const s = state.subscription!;
    return {
      id: "I-SUB1",
      status: s.status,
      plan_id: s.body.plan_id,
      custom_id: s.body.custom_id,
      billing_info: {
        cycle_executions: [{ tenure_type: "REGULAR", sequence: 1, cycles_completed: s.cycles }],
        ...(s.cycles ? { last_payment: { amount: { value: "20.00", currency_code: "USD" } } } : {}),
        next_billing_time: days(30 * (s.cycles + 1)).toISOString(),
      },
    };
  };
  const handle = (r: FakeRequest): FakeAnswer => {
    if (r.path === "/v1/oauth2/token") return ok({ access_token: "A21-token" });
    if (r.method === "POST" && r.path === "/v1/catalogs/products") {
      state.products++;
      return ok({ id: `PROD-${state.products}` }, 201);
    }
    if (r.method === "POST" && r.path === "/v1/billing/plans") {
      state.plans.push(JSON.parse(r.body) as Record<string, unknown>);
      return ok({ id: `P-${state.plans.length}` }, 201);
    }
    if (r.method === "POST" && r.path === "/v1/billing/subscriptions") {
      state.subscription = { body: JSON.parse(r.body) as Record<string, unknown>, status: "APPROVAL_PENDING", cycles: 0 };
      return ok({ id: "I-SUB1", status: "APPROVAL_PENDING", links: [{ rel: "approve", href: "https://www.sandbox.paypal.com/webapps/billing/subscriptions?ba_token=BA-1" }] }, 201);
    }
    if (r.method === "GET" && r.path === "/v1/billing/subscriptions/I-SUB1" && state.subscription) return ok(subscriptionJson());
    if (r.method === "POST" && r.path === "/v1/billing/subscriptions/I-SUB1/cancel" && state.subscription) {
      state.subscription.status = "CANCELLED";
      return ok({});
    }
    if (r.method === "POST" && r.path === "/v1/notifications/verify-webhook-signature") return ok({ verification_status: state.verification });
    return { status: 404, json: { name: "RESOURCE_NOT_FOUND", message: `No route ${r.method} ${r.path}` } };
  };
  return { calls, state, fetcher: fetcherFor(handle, calls) };
}

async function start(setup: Awaited<ReturnType<typeof setupClient>>, fetcher: typeof fetch) {
  let token = "";
  const url = await startPlanPayment({
    store: setup.store,
    account: PAYPAL,
    fetcher,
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
  return { url, payment: (await setup.store.getPlanPaymentByToken(sha256Hex(token)))! };
}

async function paidFirstMonth() {
  const setup = await setupClient({ plan: "growth", activeUntil: days(30) });
  const paypal = fakePaypalBilling();
  await setup.store.setPlatformSetting("paypal", { clientId: "yallapp-client", secretEncrypted: encryptSetting("paypal", "yallapp-secret", KEY), sandbox: true, webhookId: "8PT597110X687430LKGECATA" }, "admin", NOW);
  const { url, payment } = await start(setup, paypal.fetcher);
  paypal.state.subscription!.status = "ACTIVE";
  paypal.state.subscription!.cycles = 1;
  const outcome = await completePlanPayment({ store: setup.store, account: PAYPAL, fetcher: paypal.fetcher, now: NOW, payment, encryptionKey: KEY });
  const subscription = (await setup.store.getYallappSubscriptionByRef("paypal", "I-SUB1"))!;
  return { setup, paypal, url, payment, outcome, subscription };
}

function webhookDeps(setup: Awaited<ReturnType<typeof setupClient>>, fetcher: typeof fetch, extra: Partial<SubscriptionDeps> & { delivered?: PlanPayment[] } = {}): YallappWebhookDeps {
  return {
    store: setup.store,
    fetcher,
    now: NOW,
    encryptionKey: KEY,
    deliver: async (payment) => {
      extra.delivered?.push(payment);
      return deliverPaidPlanPayment({ store: setup.store, now: NOW, encryptionKey: KEY }, payment);
    },
    failed: extra.failed,
    settleFirst: async () => undefined,
  };
}

const sale = (cycle: number) => JSON.stringify({ id: `WH-${cycle}`, event_type: "PAYMENT.SALE.COMPLETED", resource: { id: `SALE-${cycle}`, billing_agreement_id: "I-SUB1", custom: "" } });

describe("291.5 PayPal renews Yallapp's plans", () => {
  beforeEach(() => clearPlatformSettingsCache());
  afterEach(() => clearPlatformSettingsCache());

  it("renews a month or a year; 6, 24 and 36 months and lifetime stay one order", () => {
    expect([1, 12, 6, 24, 36, 1200].map(paypalIntervalOf)).toEqual(["MONTH", "YEAR", null, null, null, null]);
    expect(renewsBy("paypal", 1)).toBe(true);
    expect(renewsBy("paypal", 12)).toBe(true);
    expect(renewsBy("paypal", 24)).toBe(false);
  });

  it("makes the product and plan once, keeps them, and sends the client to approve the subscription", async () => {
    const { setup, paypal, url, payment } = await paidFirstMonth();
    expect(url).toBe("https://www.sandbox.paypal.com/webapps/billing/subscriptions?ba_token=BA-1");
    expect(payment).toMatchObject({ paymentProvider: "paypal", providerRef: "I-SUB1" });
    expect(paypal.state.products).toBe(1);
    expect(paypal.state.plans).toHaveLength(1);
    expect(paypal.state.plans[0]).toMatchObject({
      product_id: "PROD-1",
      status: "ACTIVE",
      billing_cycles: [{ frequency: { interval_unit: "MONTH", interval_count: 1 }, tenure_type: "REGULAR", total_cycles: 0, pricing_scheme: { fixed_price: { value: "20.00", currency_code: "USD" } } }],
    });
    expect(paypal.state.subscription!.body).toMatchObject({ plan_id: "P-1", custom_id: `plan-${payment.id}` });
    const kept = (await platformSetting(setup.store, "paypalPlans", { fresh: true }))!.value.plans;
    const key = paypalPlanKey(PAYPAL, { item: "plan-growth", months: 1, cents: 2000, currency: "USD" });
    expect(kept[key]).toMatchObject({ productId: "PROD-1", planId: "P-1" });
    // The plan's creation carries a request ID made from the key: two first payments at once get the same plan.
    expect(paypal.calls.find((c) => c.path === "/v1/billing/plans")!.headers["paypal-request-id"]).toMatch(/^yallapp-plan-[0-9a-f]{32}$/);

    // The next payment uses the plan kept.
    await start(setup, paypal.fetcher);
    expect(paypal.state.products).toBe(1);
    expect(paypal.state.plans).toHaveLength(1);
  });

  it("keeps the subscription once its first cycle is paid", async () => {
    const { outcome, subscription, payment } = await paidFirstMonth();
    expect(outcome.kind).toBe("paid");
    expect(subscription).toMatchObject({ provider: "paypal", providerRef: "I-SUB1", firstPaymentId: payment.id, status: "active", amountCents: 2000, currency: "USD" });
  });

  it("extends the license once per paid cycle; a webhook PayPal didn't sign is refused", async () => {
    const { setup, paypal } = await paidFirstMonth();
    const before = (await licenseOf(setup.store, setup.client.id))!.expiresAt!;
    const delivered: PlanPayment[] = [];
    const deps = webhookDeps(setup, paypal.fetcher, { delivered });
    paypal.state.subscription!.cycles = 2;

    paypal.state.verification = "FAILURE";
    expect(await handleYallappPaypalWebhook(deps, sale(2), HEADERS)).toMatchObject({ status: 400, body: { error: "invalid_signature" } });
    expect(await handleYallappPaypalWebhook(deps, sale(2), { ...HEADERS, transmissionSig: null })).toMatchObject({ status: 400 });
    expect(delivered).toHaveLength(0);

    paypal.state.verification = "SUCCESS";
    expect(await handleYallappPaypalWebhook(deps, sale(2), HEADERS)).toEqual({ status: 200, body: { received: true, synced: true } });
    expect(await handleYallappPaypalWebhook(deps, sale(2), HEADERS)).toEqual({ status: 200, body: { received: true, synced: true } });
    expect(delivered).toHaveLength(1);
    expect(delivered[0]).toMatchObject({ paymentId: "I-SUB1:2", paymentProvider: "paypal", amountCents: 2000 });
    const verify = paypal.calls.filter((c) => c.path === "/v1/notifications/verify-webhook-signature").at(-1)!;
    expect(JSON.parse(verify.body)).toMatchObject({ webhook_id: "8PT597110X687430LKGECATA", transmission_id: "t-1", webhook_event: { id: "WH-2" } });
    const after = (await licenseOf(setup.store, setup.client.id))!.expiresAt!;
    expect(after.getUTCMonth()).toBe((before.getUTCMonth() + 1) % 12);

    // A webhook lost: the hourly check counts the cycles paid since.
    paypal.state.subscription!.cycles = 3;
    const later = days(70);
    const sub = (await setup.store.getYallappSubscriptionByRef("paypal", "I-SUB1"))!;
    await setup.store.updateYallappSubscription(sub.id, { currentPeriodEnd: days(60), updatedAt: days(60) });
    const result = await checkDueSubscriptions({ store: setup.store, now: later, limit: 5, depsFor: async () => ({ ...webhookDeps(setup, paypal.fetcher, { delivered }), account: PAYPAL, now: later }) });
    expect(result).toEqual({ checked: 1, renewed: 1, failed: 0 });
    expect(delivered.map((p) => p.paymentId)).toEqual(["I-SUB1:2", "I-SUB1:3"]);
  });

  it("asks for the webhook's ID before taking webhooks", async () => {
    const { setup, paypal } = await paidFirstMonth();
    await setup.store.setPlatformSetting("paypal", { clientId: "yallapp-client", secretEncrypted: encryptSetting("paypal", "yallapp-secret", KEY), sandbox: true, webhookId: null }, "admin", NOW);
    expect(await handleYallappPaypalWebhook(webhookDeps(setup, paypal.fetcher), sale(2), HEADERS)).toMatchObject({ status: 400, body: { error: "no_webhook_id" } });
  });

  it("emails a suspended subscription once, and stops renewing when asked", async () => {
    const { setup, paypal, subscription } = await paidFirstMonth();
    const emailed: string[] = [];
    const deps = webhookDeps(setup, paypal.fetcher, { failed: async (s) => void emailed.push(s.payUrl ?? "") });
    paypal.state.subscription!.status = "SUSPENDED";
    const suspended = JSON.stringify({ event_type: "BILLING.SUBSCRIPTION.SUSPENDED", resource: { id: "I-SUB1" } });
    await handleYallappPaypalWebhook(deps, suspended, HEADERS);
    await handleYallappPaypalWebhook(deps, suspended, HEADERS);
    expect(emailed).toEqual(["https://www.sandbox.paypal.com/myaccount/autopay/"]);
    expect(await setup.store.getYallappSubscription(subscription.id)).toMatchObject({ status: "past_due" });

    paypal.state.subscription!.status = "ACTIVE";
    const stopped = await stopRenewing({ store: setup.store, account: PAYPAL, fetcher: paypal.fetcher, now: NOW }, subscription);
    expect(paypal.calls.some((c) => c.method === "POST" && c.path === "/v1/billing/subscriptions/I-SUB1/cancel")).toBe(true);
    expect(stopped).toMatchObject({ status: "canceled", cancelAtPeriodEnd: true });
  });
});
