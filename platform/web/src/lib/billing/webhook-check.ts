import { paypalRequest, PaypalError, type PaypalKeys } from "../payments/paypal";
import { YALLAPP_PAYPAL_EVENTS } from "../payments/paypal-subscriptions";
import { listStripeWebhookEndpoints, probeStripeCoupons, StripeError, type StripeKeys } from "../payments/stripe";
import { YALLAPP_STRIPE_EVENTS } from "../payments/stripe-subscriptions";

/**
 * 291.15 What Stripe and PayPal say of the webhook that tells Yallapp of its
 * own renewals: there, at our address, turned on, and sending every event we
 * read. Admin › Settings › Payments says it when the keys are saved and on
 * "Test connection", so a step missed in their dashboards shows at once, not
 * at the first renewal. Null when the gateway can't say (a restricted key, or
 * no answer): nothing is claimed then.
 */
export interface OwnWebhookCheck {
  ok: boolean;
  /** One sentence for our team: what's right, or what to do in the gateway's dashboard. */
  text: string;
}

/** Where each gateway sends Yallapp's own webhooks (app/api/pay/…/yallapp/route.ts). */
export const STRIPE_WEBHOOK_PATH = "/api/pay/stripe/yallapp";
export const PAYPAL_WEBHOOK_PATH = "/api/pay/paypal/yallapp";

interface Options {
  fetcher?: typeof fetch;
  baseUrl?: string | null;
}

const sameAddress = (a: string, b: string) => a.replace(/\/+$/, "") === b.replace(/\/+$/, "");
const missingFrom = (sent: readonly string[], wanted: readonly string[]) => (sent.includes("*") ? [] : wanted.filter((event) => !sent.includes(event)));
const listed = (events: readonly string[]) => (events.length > 1 ? `${events.slice(0, -1).join(", ")} and ${events.at(-1)}` : events[0]!);

/** Yallapp's own endpoint in Stripe, in the key's mode. Several at one address: the one that sends the most of what we read. */
export async function stripeWebhookCheck(keys: StripeKeys, url: string, options: Options = {}): Promise<OwnWebhookCheck | null> {
  let endpoints;
  try {
    endpoints = await listStripeWebhookEndpoints(keys, options);
  } catch (e) {
    if (e instanceof StripeError) return null;
    throw e;
  }
  if (endpoints.kind !== "ok") return null;
  const mode = keys.sandbox ? "test" : "live";
  const ours = endpoints.value.filter((endpoint) => sameAddress(endpoint.url, url));
  if (!ours.length) return { ok: false, text: `Stripe has no webhook endpoint with Snapshot events at ${url} in ${mode} mode: add it as the steps here say.` };
  const on = ours.filter((endpoint) => !endpoint.status || endpoint.status === "enabled");
  if (!on.length) return { ok: false, text: `The webhook endpoint at ${url} is turned off in Stripe: turn it on.` };
  const missing = on.map((endpoint) => missingFrom(endpoint.events, YALLAPP_STRIPE_EVENTS)).sort((a, b) => a.length - b.length)[0]!;
  if (missing.length) return { ok: false, text: `The webhook endpoint in Stripe doesn't send ${listed(missing)}: add ${missing.length > 1 ? "them" : "it"} there.` };
  return { ok: true, text: `Stripe's webhook endpoint is on, with its ${YALLAPP_STRIPE_EVENTS.length} events.` };
}

/**
 * 298 What to change in Stripe when the key saved may not make coupons (a
 * restricted one): a plan paid with a coupon then covers one period and
 * doesn't renew on its own. Null when it may, or when Stripe can't say.
 */
export async function stripeCouponsMissing(keys: StripeKeys, options: Options = {}): Promise<string | null> {
  try {
    const coupons = await probeStripeCoupons(keys, options);
    return coupons.kind === "forbidden" ? "This restricted key can't make coupons in Stripe, so a plan paid with a coupon won't renew on its own: give the key Coupons: Write there." : null;
  } catch (e) {
    if (e instanceof StripeError) return null;
    throw e;
  }
}

/** The webhook saved for Yallapp's own PayPal app, read by its ID (GET /v1/notifications/webhooks/{id}). */
export async function paypalWebhookCheck(keys: PaypalKeys, webhookId: string, url: string, options: Options = {}): Promise<OwnWebhookCheck | null> {
  let answer;
  try {
    answer = await paypalRequest(keys, "GET", `/v1/notifications/webhooks/${encodeURIComponent(webhookId)}`, undefined, options);
  } catch (e) {
    if (e instanceof PaypalError) return null;
    throw e;
  }
  const { status, json } = answer;
  if (status === 404) return { ok: false, text: `PayPal has no webhook ${webhookId} on this app: copy the ID again from the app's page there.` };
  if (status >= 400 || !json) return null;
  const address = typeof json.url === "string" ? json.url : "";
  if (address && !sameAddress(address, url)) return { ok: false, text: `PayPal sends the webhook ${webhookId} to ${address}: change its address to ${url} there.` };
  const events = (Array.isArray(json.event_types) ? json.event_types : []).flatMap((type) => (typeof type === "object" && type && "name" in type && typeof type.name === "string" ? [type.name] : []));
  const missing = missingFrom(events, YALLAPP_PAYPAL_EVENTS);
  if (missing.length) return { ok: false, text: `The webhook in PayPal doesn't send ${listed(missing)}: add ${missing.length > 1 ? "them" : "it"} there.` };
  return { ok: true, text: `PayPal's webhook is there, with its ${YALLAPP_PAYPAL_EVENTS.length} events.` };
}
