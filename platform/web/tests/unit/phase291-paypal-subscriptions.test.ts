import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { paypalPlanKey } from "@/lib/billing/paypal-plans";
import { checkDueSubscriptions, handleYallappPaypalWebhook, renewsBy, stopRenewing } from "@/lib/billing/subscriptions";
import type { PlanPayment } from "@/lib/data/types";
import { paypalIntervalOf } from "@/lib/payments/paypal-subscriptions";
import { clearPlatformSettingsCache, encryptSetting, platformSetting } from "@/lib/settings/platform";
import { days, KEY, licenseOf, NOW, setupClient } from "./helpers";
import { fakePaypalBilling, PAYPAL, PAYPAL_HEADERS, renewalDeps, saveAccounts, settle, startPaying, webhookDeps } from "./phase291-fakes";

/**
 * 291.5 Yallapp's plans renewed by PayPal, monthly and yearly: the catalog
 * product and billing plan made once through the API and kept, the
 * subscription approved on PayPal's page, each payment PayPal takes
 * extending the license once (the webhook verified by PayPal itself), a
 * suspension emailed once, and cancelling.
 */

/** Yallapp's account set up, and a plan's first month started on it. */
async function started() {
  const setup = await setupClient({ plan: "growth", activeUntil: days(30) });
  await saveAccounts(setup.store);
  const paypal = fakePaypalBilling();
  const { url, payment } = await startPaying(setup, PAYPAL, paypal.fetcher);
  return { setup, paypal, url, payment };
}

async function paidFirstMonth() {
  const begun = await started();
  const { setup, paypal, payment } = begun;
  paypal.approve();
  const outcome = await settle(setup, PAYPAL, paypal.fetcher, payment);
  const subscription = (await setup.store.getYallappSubscriptionByRef("paypal", "I-SUB1"))!;
  return { ...begun, outcome, subscription };
}

/** PayPal's webhook for a payment it took, as it sends it. */
const sale = (n: number) => JSON.stringify({ id: `WH-${n}`, event_type: "PAYMENT.SALE.COMPLETED", resource: { id: `SALE-${n}`, billing_agreement_id: "I-SUB1", custom: "" } });

describe("291.5 PayPal renews Yallapp's plans", () => {
  beforeEach(() => clearPlatformSettingsCache());
  afterEach(() => clearPlatformSettingsCache());

  it("renews a month or a year; 6, 24 and 36 months and lifetime stay one order", () => {
    expect([1, 12, 6, 24, 36, 0, 1200].map(paypalIntervalOf)).toEqual(["MONTH", "YEAR", null, null, null, null, null]);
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
    await startPaying(setup, PAYPAL, paypal.fetcher);
    expect(paypal.state.products).toBe(1);
    expect(paypal.state.plans).toHaveLength(1);
  });

  it("keeps the subscription once its first payment is taken", async () => {
    const { outcome, subscription, payment } = await paidFirstMonth();
    expect(outcome.kind).toBe("paid");
    expect(subscription).toMatchObject({ provider: "paypal", providerRef: "I-SUB1", firstPaymentId: payment.id, status: "active", amountCents: 2000, currency: "USD", currentPeriodEnd: days(31) });
  });

  it("extends the license once per payment PayPal took; a webhook PayPal didn't sign is refused", async () => {
    const { setup, paypal, subscription } = await paidFirstMonth();
    const { store, client } = setup;
    const before = (await licenseOf(store, client.id))!.expiresAt;
    const delivered: PlanPayment[] = [];
    const at = days(31);
    const deps = webhookDeps(store, PAYPAL, paypal.fetcher, { delivered, now: at });
    paypal.charge("SALE-2", at);

    paypal.state.verification = "FAILURE";
    expect(await handleYallappPaypalWebhook(deps, sale(2), PAYPAL_HEADERS)).toMatchObject({ status: 400, body: { error: "invalid_signature" } });
    expect(await handleYallappPaypalWebhook(deps, sale(2), { ...PAYPAL_HEADERS, transmissionSig: null })).toMatchObject({ status: 400 });
    expect(delivered).toHaveLength(0);

    paypal.state.verification = "SUCCESS";
    expect(await handleYallappPaypalWebhook(deps, sale(2), PAYPAL_HEADERS)).toEqual({ status: 200, body: { received: true, synced: true } });
    expect(await handleYallappPaypalWebhook(deps, sale(2), PAYPAL_HEADERS)).toEqual({ status: 200, body: { received: true, synced: true } });
    expect(delivered).toHaveLength(1);
    expect(delivered[0]).toMatchObject({ paymentId: "SALE-2", paymentProvider: "paypal", amountCents: 2000, currency: "USD", renewalOf: subscription.id });
    const verify = paypal.calls.filter((c) => c.path === "/v1/notifications/verify-webhook-signature").at(-1)!;
    expect(JSON.parse(verify.body)).toMatchObject({ webhook_id: "8PT597110X687430LKGECATA", transmission_id: "t-1", webhook_event: { id: "WH-2" } });
    const after = (await licenseOf(store, client.id))!.expiresAt;
    expect(after.getUTCMonth()).toBe((before.getUTCMonth() + 1) % 12);
    expect((await store.getYallappSubscription(subscription.id))!.currentPeriodEnd).toEqual(days(62));

    // The next one's webhook lost: the hourly check finds what PayPal took since.
    paypal.charge("SALE-3", days(62));
    const later = new Date(days(62).getTime() + 2 * 3_600_000);
    const run = () => checkDueSubscriptions({ store, now: later, limit: 5, depsFor: async () => renewalDeps(store, PAYPAL, paypal.fetcher, { delivered, now: later }) });
    expect(await run()).toEqual({ checked: 1, renewed: 1, failed: 0 });
    expect(await run()).toEqual({ checked: 0, renewed: 0, failed: 0 });
    expect(delivered.map((p) => p.paymentId)).toEqual(["SALE-2", "SALE-3"]);
  });

  it("291.12 keeps the end of what was paid while PayPal already names the next period, and finds its payment without any webhook", async () => {
    const { setup, paypal, subscription } = await paidFirstMonth();
    const { store, client } = setup;
    const before = (await licenseOf(store, client.id))!.expiresAt;
    const delivered: PlanPayment[] = [];
    const hours = (n: number) => new Date(days(31).getTime() + n * 3_600_000);
    const paidTo = async () => (await store.getYallappSubscription(subscription.id))!.currentPeriodEnd;
    const check = (now: Date) => checkDueSubscriptions({ store, now, limit: 5, depsFor: async () => renewalDeps(store, PAYPAL, paypal.fetcher, { delivered, now }) });

    // The payment waits for the client's bank: PayPal is on to the next period, its last payment is still the first one.
    paypal.state.subscription!.nextBilling = days(62);
    const updated = JSON.stringify({ event_type: "BILLING.SUBSCRIPTION.ACTIVATED", resource: { id: "I-SUB1" } });
    expect(await handleYallappPaypalWebhook(webhookDeps(store, PAYPAL, paypal.fetcher, { delivered, now: hours(1) }), updated, PAYPAL_HEADERS)).toEqual({ status: 200, body: { received: true, synced: true } });
    expect(await paidTo()).toEqual(days(31));
    expect(await check(hours(3))).toEqual({ checked: 1, renewed: 0, failed: 0 });
    expect(await paidTo()).toEqual(days(31));
    expect((await licenseOf(store, client.id))!.expiresAt).toEqual(before);

    // It came in, and its webhook didn't.
    paypal.charge("SALE-2", hours(4));
    expect(await check(hours(5))).toEqual({ checked: 1, renewed: 1, failed: 0 });
    expect(delivered.map((p) => p.paymentId)).toEqual(["SALE-2"]);
    expect(await paidTo()).toEqual(days(31, hours(4)));
    expect((await licenseOf(store, client.id))!.expiresAt.getUTCMonth()).toBe((before.getUTCMonth() + 1) % 12);
    expect(await check(hours(7))).toEqual({ checked: 0, renewed: 0, failed: 0 });
  });

  it("asks for the webhook's ID before taking webhooks", async () => {
    const { setup, paypal } = await paidFirstMonth();
    await setup.store.setPlatformSetting("paypal", { clientId: "yallapp-client", secretEncrypted: encryptSetting("paypal", "yallapp-secret", KEY), sandbox: true, webhookId: null }, "admin", NOW);
    expect(await handleYallappPaypalWebhook(webhookDeps(setup.store, PAYPAL, paypal.fetcher), sale(2), PAYPAL_HEADERS)).toMatchObject({ status: 400, body: { error: "no_webhook_id" } });
  });

  it("emails a suspended subscription once, and stops renewing when asked", async () => {
    const { setup, paypal, subscription } = await paidFirstMonth();
    const emailed: (string | null)[] = [];
    const deps = webhookDeps(setup.store, PAYPAL, paypal.fetcher, { failed: async (s) => void emailed.push(s.payUrl) });
    paypal.state.subscription!.status = "SUSPENDED";
    const suspended = JSON.stringify({ event_type: "BILLING.SUBSCRIPTION.SUSPENDED", resource: { id: "I-SUB1" } });
    await handleYallappPaypalWebhook(deps, suspended, PAYPAL_HEADERS);
    await handleYallappPaypalWebhook(deps, suspended, PAYPAL_HEADERS);
    // 291.12 Without a link to PayPal, whose pages can't pay it: the email opens our Plan page.
    expect(emailed).toEqual([null]);
    expect(await setup.store.getYallappSubscription(subscription.id)).toMatchObject({ status: "past_due" });

    paypal.state.subscription!.status = "ACTIVE";
    const stopped = await stopRenewing({ store: setup.store, account: PAYPAL, fetcher: paypal.fetcher, now: NOW }, subscription);
    expect(paypal.calls.some((c) => c.method === "POST" && c.path === "/v1/billing/subscriptions/I-SUB1/cancel")).toBe(true);
    expect(stopped).toMatchObject({ status: "canceled", cancelAtPeriodEnd: true });
    // The paid period runs to its end.
    expect(stopped.currentPeriodEnd).toEqual(days(31));
  });

  it("291.12 gives both periods when the first one is only heard of with the second's webhook", async () => {
    // The client approved it on PayPal's page and never came back, and every webhook before this one was lost.
    const { setup, paypal, payment } = await started();
    const { store, client } = setup;
    paypal.approve();
    paypal.charge("SALE-2", days(31));
    const heard = { now: new Date(days(31).getTime() + 60_000) };
    expect(await handleYallappPaypalWebhook(webhookDeps(store, PAYPAL, paypal.fetcher, heard), sale(2), PAYPAL_HEADERS)).toMatchObject({ status: 200 });
    const paid = await store.listPlanPayments({ clientId: client.id, status: "paid", limit: 10 });
    expect(paid.find((p) => p.id === payment.id)).toMatchObject({ status: "paid", undeliveredSince: null });
    expect(paid.filter((p) => p.renewalOf).map((p) => p.paymentId)).toEqual(["SALE-2"]);
    // Two months from the day both were given, and the days a renewing plan runs longer.
    expect((await licenseOf(store, client.id))!.expiresAt.toISOString()).toBe("2027-01-15T23:59:59.999Z");
  });
});
