import { stripeErrorOf, stripeRequest, StripeError, type StripeKeys } from "./stripe";

/**
 * 291.12 Another card for a subscription on Yallapp's Stripe account, the way
 * Stripe documents it (docs.stripe.com/payments/checkout/subscriptions/update-payment-details):
 * a Checkout Session in setup mode takes the card and charges nothing, then
 * the subscription is told to use it. Stripe's Customer Portal isn't enough:
 * it changes the customer's card, and a subscription started by Checkout has
 * its own, which wins over the customer's, so its renewals would go on being
 * charged to the old one.
 */

type Options = { fetcher?: typeof fetch; baseUrl?: string | null };

const record = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
const text = (value: unknown): string | null => (typeof value === "string" && value !== "" ? value : null);
const idOf = (value: unknown): string | null => text(value) ?? text(record(value)?.id);
const dateOf = (seconds: unknown): Date | null => (typeof seconds === "number" && Number.isFinite(seconds) && seconds > 0 ? new Date(seconds * 1000) : null);

/** Opens Stripe's page that takes the card: its address. `returnUrl` may hold {CHECKOUT_SESSION_ID}, which Stripe fills in. */
export async function startStripeCardChange(
  keys: StripeKeys,
  request: { customer: string; subscription: string; currency: string; returnUrl: string; cancelUrl: string },
  options: Options = {},
): Promise<string> {
  const { status, json } = await stripeRequest(
    keys,
    "POST",
    "/v1/checkout/sessions",
    {
      mode: "setup",
      customer: request.customer,
      currency: request.currency.toLowerCase(),
      success_url: request.returnUrl,
      cancel_url: request.cancelUrl,
      metadata: { subscription_id: request.subscription },
      setup_intent_data: { metadata: { subscription_id: request.subscription } },
    },
    options,
  );
  const url = text(json?.url);
  if (status >= 400 || !url) throw new StripeError(stripeErrorOf(json, "Stripe couldn't open its page for the card."));
  return url;
}

export interface StripeCardChange {
  /** The subscription the card is for. */
  subscription: string;
  customer: string | null;
  paymentMethod: string;
  /** When the card was given. */
  givenAt: Date | null;
}

/** The card given on that page, read back from Stripe; null when the session isn't a card change, or isn't finished. */
export async function getStripeCardChange(keys: StripeKeys, sessionId: string, options: Options = {}): Promise<StripeCardChange | null> {
  const query = new URLSearchParams({ "expand[]": "setup_intent.payment_method" });
  const { status, json } = await stripeRequest(keys, "GET", `/v1/checkout/sessions/${encodeURIComponent(sessionId)}?${query.toString()}`, undefined, options);
  if (status === 404) return null;
  if (status >= 400 || !json) throw new StripeError(stripeErrorOf(json, `Stripe answered HTTP ${status}.`));
  const intent = record(json.setup_intent);
  const subscription = text(record(json.metadata)?.subscription_id);
  const paymentMethod = idOf(intent?.payment_method);
  if (json.mode !== "setup" || json.status !== "complete" || intent?.status !== "succeeded" || !subscription || !paymentMethod) return null;
  return { subscription, customer: idOf(json.customer), paymentMethod, givenAt: dateOf(record(intent.payment_method)?.created) };
}

/**
 * Charges the subscription's renewals to this card from now on. False when
 * it has a newer one already: the page's address opened again, or a webhook
 * Stripe sends days later, never brings an older card back.
 */
export async function setStripeCard(keys: StripeKeys, change: StripeCardChange, options: Options = {}): Promise<boolean> {
  const path = `/v1/subscriptions/${encodeURIComponent(change.subscription)}`;
  const query = new URLSearchParams({ "expand[]": "default_payment_method" });
  const read = await stripeRequest(keys, "GET", `${path}?${query.toString()}`, undefined, options);
  if (read.status >= 400 || !read.json) throw new StripeError(stripeErrorOf(read.json, `Stripe answered HTTP ${read.status}.`));
  if (idOf(read.json.default_payment_method) === change.paymentMethod) return true;
  const kept = dateOf(record(read.json.default_payment_method)?.created);
  if (kept && change.givenAt && kept.getTime() > change.givenAt.getTime()) return false;
  const { status, json } = await stripeRequest(keys, "POST", path, { default_payment_method: change.paymentMethod }, options);
  if (status >= 400 || !json) throw new StripeError(stripeErrorOf(json, "Stripe couldn't change the card."));
  return true;
}

/**
 * The card a client pays a failed renewal with, on Stripe's own page, is the
 * one its next renewals are charged to: without this Stripe goes back to the
 * card that failed. Set when a renewal fails.
 */
export async function keepCardOfNextPayment(keys: StripeKeys, subscriptionId: string, options: Options = {}): Promise<void> {
  const { status, json } = await stripeRequest(keys, "POST", `/v1/subscriptions/${encodeURIComponent(subscriptionId)}`, { payment_settings: { save_default_payment_method: "on_subscription" } }, options);
  if (status >= 400 || !json) throw new StripeError(stripeErrorOf(json, `Stripe answered HTTP ${status}.`));
}
