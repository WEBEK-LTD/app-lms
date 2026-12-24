import { describe, expect, it } from "vitest";
import { paypalWebhookCheck, stripeCouponsMissing, stripeWebhookCheck } from "@/lib/billing/webhook-check";
import { YALLAPP_PAYPAL_EVENTS } from "@/lib/payments/paypal-subscriptions";
import { YALLAPP_STRIPE_EVENTS } from "@/lib/payments/stripe-subscriptions";

/** 291.15 What Stripe and PayPal say of Yallapp's own webhook, for Admin › Settings › Payments. */

const URL_STRIPE = "https://yallapp.test/api/pay/stripe/yallapp";
const URL_PAYPAL = "https://yallapp.test/api/pay/paypal/yallapp";
const LIVE = { secretKey: "sk_live_webhook_check", sandbox: false };
const PAYPAL = { clientId: "webhook-check-client", secret: "webhook-check-secret", sandbox: true };

const answers = (routes: Record<string, { status?: number; json: unknown }>) =>
  (async (input: string | URL | Request, init?: RequestInit) => {
    const { pathname } = new URL(String(input instanceof Request ? input.url : input));
    const answer = routes[`${init?.method ?? "GET"} ${pathname}`] ?? { status: 404, json: {} };
    return Response.json(answer.json, { status: answer.status ?? 200 });
  }) as typeof fetch;
const down = (async () => {
  throw new TypeError("fetch failed");
}) as unknown as typeof fetch;

describe("Yallapp's own webhook in Stripe", () => {
  const check = (data: unknown[], status = 200) => stripeWebhookCheck(LIVE, URL_STRIPE, { fetcher: answers({ "GET /v1/webhook_endpoints": { status, json: status === 200 ? { object: "list", data } : { error: { message: "no" } } } }) });
  const endpoint = (over: Record<string, unknown> = {}) => ({ id: "we_1", url: URL_STRIPE, status: "enabled", enabled_events: [...YALLAPP_STRIPE_EVENTS], ...over });

  it("is right when it's on, at our address, with every event we read", async () => {
    expect(await check([endpoint()])).toEqual({ ok: true, text: "Stripe's webhook endpoint is on, with its 6 events." });
    // Every event, more events than ours, or the address with a slash at its end.
    expect(await check([endpoint({ enabled_events: ["*"] })])).toMatchObject({ ok: true });
    expect(await check([endpoint({ url: `${URL_STRIPE}/`, enabled_events: [...YALLAPP_STRIPE_EVENTS, "charge.refunded"] })])).toMatchObject({ ok: true });
  });

  it("says what to do in Stripe otherwise", async () => {
    expect(await check([])).toEqual({ ok: false, text: `Stripe has no webhook endpoint with Snapshot events at ${URL_STRIPE} in live mode: add it as the steps here say.` });
    expect(await check([endpoint({ url: "https://yallapp.test/api/pay/stripe/webhook/some-shop" })])).toMatchObject({ ok: false, text: expect.stringContaining("Stripe has no webhook endpoint") });
    expect(await check([endpoint({ status: "disabled" })])).toEqual({ ok: false, text: `The webhook endpoint at ${URL_STRIPE} is turned off in Stripe: turn it on.` });
    expect(await check([endpoint({ enabled_events: YALLAPP_STRIPE_EVENTS.filter((e) => !e.startsWith("invoice.")) })])).toEqual({
      ok: false,
      text: "The webhook endpoint in Stripe doesn't send invoice.paid and invoice.payment_failed: add them there.",
    });
    expect(await check([endpoint({ enabled_events: YALLAPP_STRIPE_EVENTS.slice(0, 5) })])).toMatchObject({ text: "The webhook endpoint in Stripe doesn't send customer.subscription.deleted: add it there." });
  });

  it("reads the best of several at our address, never one that's off", async () => {
    expect(await check([endpoint({ enabled_events: ["invoice.paid"] }), endpoint({ id: "we_2" })])).toMatchObject({ ok: true });
    expect(await check([endpoint({ enabled_events: ["invoice.paid"] }), endpoint({ id: "we_2", status: "disabled" })])).toMatchObject({ ok: false, text: expect.stringContaining("doesn't send") });
  });

  it("claims nothing when Stripe can't say", async () => {
    expect(await check([], 403)).toBeNull();
    expect(await check([], 500)).toBeNull();
    expect(await stripeWebhookCheck(LIVE, URL_STRIPE, { fetcher: down })).toBeNull();
  });
});

describe("298 whether the Stripe key may make coupons", () => {
  const missing = (status: number, json: unknown = {}) => stripeCouponsMissing(LIVE, { fetcher: answers({ "POST /v1/coupons": { status, json } }) });

  it("says what to change for a restricted key, and nothing otherwise", async () => {
    expect(await missing(403, { error: { message: "The provided key does not have the required permissions for this endpoint." } })).toBe(
      "This restricted key can't make coupons in Stripe, so a plan paid with a coupon won't renew on its own: give the key Coupons: Write there.",
    );
    // Asked for a coupon without a discount: a key that may make them is told what's missing, and none is made.
    expect(await missing(400, { error: { message: "You must pass either `percent_off` or `amount_off`." } })).toBeNull();
    expect(await missing(500)).toBeNull();
    expect(await stripeCouponsMissing(LIVE, { fetcher: down })).toBeNull();
  });
});

describe("Yallapp's own webhook in PayPal", () => {
  const ID = "8PT597110X687430LKGECATA";
  const check = (json: unknown, status = 200) =>
    paypalWebhookCheck(PAYPAL, ID, URL_PAYPAL, {
      fetcher: answers({ "POST /v1/oauth2/token": { json: { access_token: "A21AA", expires_in: 3600 } }, [`GET /v1/notifications/webhooks/${ID}`]: { status, json } }),
    });
  const types = (names: readonly string[]) => names.map((name) => ({ name, status: "ENABLED" }));

  it("is right when the saved ID is ours, with every event we read", async () => {
    expect(await check({ id: ID, url: URL_PAYPAL, event_types: types(YALLAPP_PAYPAL_EVENTS) })).toEqual({ ok: true, text: "PayPal's webhook is there, with its 5 events." });
    expect(await check({ id: ID, url: URL_PAYPAL, event_types: types(["*"]) })).toMatchObject({ ok: true });
  });

  it("says what to do in PayPal otherwise", async () => {
    expect(await check({ name: "INVALID_RESOURCE_ID" }, 404)).toEqual({ ok: false, text: `PayPal has no webhook ${ID} on this app: copy the ID again from the app's page there.` });
    expect(await check({ id: ID, url: "https://old.test/paypal", event_types: types(YALLAPP_PAYPAL_EVENTS) })).toEqual({ ok: false, text: `PayPal sends the webhook ${ID} to https://old.test/paypal: change its address to ${URL_PAYPAL} there.` });
    expect(await check({ id: ID, url: URL_PAYPAL, event_types: types(["PAYMENT.SALE.COMPLETED"]) })).toMatchObject({ ok: false, text: expect.stringMatching(/^The webhook in PayPal doesn't send BILLING\.SUBSCRIPTION\.ACTIVATED, .+ and BILLING\.SUBSCRIPTION\.PAYMENT\.FAILED: add them there\.$/) });
  });

  it("claims nothing when PayPal can't say", async () => {
    expect(await check({}, 500)).toBeNull();
    expect(await paypalWebhookCheck({ ...PAYPAL, clientId: "unreachable-client" }, ID, URL_PAYPAL, { fetcher: down })).toBeNull();
  });
});
