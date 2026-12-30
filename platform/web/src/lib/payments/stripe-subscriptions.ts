import { centsFromStripe, stripeErrorOf, stripeRequest, StripeError, type StripeKeys } from "./stripe";

/**
 * 291.4 Yallapp's own subscriptions on its Stripe account: a period of 1,
 * 6, 12, 24 or 36 months paid through Stripe Checkout in subscription mode
 * (lib/payments/stripe.ts createStripeSession with `recurring`), renewed by
 * Stripe each period. Here: reading an invoice and a subscription back with
 * our key (a webhook only says which one to read), stopping one, at the end
 * of its paid period or at once, and 298 taking such a stop back. The card it
 * charges: stripe-card.ts.
 *
 * Written for the API version stripe.ts names (2025-09-30.clover): an
 * invoice's subscription is under `parent.subscription_details`, a
 * subscription's period under its item; the older places are read too.
 */

type Options = { fetcher?: typeof fetch; baseUrl?: string | null };

const record = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const text = (value: unknown): string | null => (typeof value === "string" && value !== "" ? value : null);
const idOf = (value: unknown): string | null => text(value) ?? text(record(value)?.id);
const dateOf = (seconds: unknown): Date | null => (typeof seconds === "number" && Number.isFinite(seconds) && seconds > 0 ? new Date(seconds * 1000) : null);

/**
 * 291.4 A period's months as Stripe's interval: 1 and 6 months monthly
 * (every 1 or 6 months), 12, 24 and 36 months yearly (every 1, 2 or 3
 * years: Stripe's longest). Null for lifetime and anything else.
 */
export function stripeRecurringOf(months: number): { interval: "month" | "year"; intervalCount: number } | null {
  if (months === 1 || months === 6) return { interval: "month", intervalCount: months };
  if (months === 12 || months === 24 || months === 36) return { interval: "year", intervalCount: months / 12 };
  return null;
}

export interface StripeInvoice {
  id: string;
  /** Paid in full. */
  paid: boolean;
  /** Stripe's own: draft, open, paid, uncollectible, void. */
  status: string | null;
  /** What was paid, in cents (0 until it's paid). */
  amountPaidCents: number | null;
  amountDueCents: number | null;
  currency: string | null;
  subscription: string | null;
  customer: string | null;
  /** "subscription_create" for the first period (paid through Checkout), "subscription_cycle" for each renewal. */
  billingReason: string | null;
  /** Stripe's page where the client pays it (a failed renewal's link). */
  hostedUrl: string | null;
  /** The period it pays for. */
  periodStart: Date | null;
  periodEnd: Date | null;
}

function invoiceOf(json: Record<string, unknown>, id: string): StripeInvoice {
  const currency = text(json.currency)?.toUpperCase() ?? null;
  const cents = (amount: unknown) => (typeof amount === "number" && currency ? centsFromStripe(amount, currency) : null);
  // The line that runs the longest is the period's; others can be before it (what a change made in Stripe's dashboard costs).
  const period = list(record(json.lines)?.data)
    .map((line) => record(record(line)?.period))
    .map((p) => ({ start: dateOf(p?.start), end: dateOf(p?.end) }))
    .sort((a, b) => (b.end?.getTime() ?? 0) - (a.end?.getTime() ?? 0))[0];
  return {
    id,
    paid: json.status === "paid",
    status: text(json.status),
    amountPaidCents: cents(json.amount_paid),
    amountDueCents: cents(json.amount_due),
    currency,
    subscription: idOf(record(record(json.parent)?.subscription_details)?.subscription) ?? idOf(json.subscription),
    customer: idOf(json.customer),
    billingReason: text(json.billing_reason),
    hostedUrl: text(json.hosted_invoice_url),
    periodStart: period?.start ?? null,
    periodEnd: period?.end ?? null,
  };
}

/** An invoice as Stripe has it (GET /v1/invoices/{id}); null when Stripe has none by this ID. */
export async function getStripeInvoice(keys: StripeKeys, invoiceId: string, options: Options = {}): Promise<StripeInvoice | null> {
  const { status, json } = await stripeRequest(keys, "GET", `/v1/invoices/${encodeURIComponent(invoiceId)}`, undefined, options);
  if (status === 404) return null;
  if (status >= 400 || !json) throw new StripeError(stripeErrorOf(json, `Stripe answered HTTP ${status}.`));
  return invoiceOf(json, text(json.id) ?? invoiceId);
}

/** 291.4 A subscription's latest paid invoices, newest first (GET /v1/invoices?subscription=…&status=paid): a year of monthly ones, so the hourly check finds the renewals whose webhooks were lost. */
export async function listPaidStripeInvoices(keys: StripeKeys, subscriptionId: string, options: Options = {}): Promise<StripeInvoice[]> {
  const query = new URLSearchParams({ subscription: subscriptionId, status: "paid", limit: "12" });
  const { status, json } = await stripeRequest(keys, "GET", `/v1/invoices?${query.toString()}`, undefined, options);
  if (status >= 400 || !json) throw new StripeError(stripeErrorOf(json, `Stripe answered HTTP ${status}.`));
  return list(json.data).flatMap((i) => {
    const invoice = record(i);
    const id = text(invoice?.id);
    return invoice && id ? [invoiceOf(invoice, id)] : [];
  });
}

export interface StripeSubscription {
  id: string;
  /** Stripe's own: incomplete, incomplete_expired, trialing, active, past_due, canceled, unpaid, paused. */
  status: string;
  cancelAtPeriodEnd: boolean;
  /** The end of the period paid for: its next renewal. */
  currentPeriodEnd: Date | null;
  customer: string | null;
  /** Our reference ("plan-<id>"), from its metadata. */
  reference: string | null;
  /** 320 What each period costs, before any coupon; null when Stripe doesn't name one price. */
  price: { cents: number; currency: string } | null;
  /** 320.8 Its last invoice, paid or not. */
  latestInvoice: string | null;
}

function subscriptionOf(json: Record<string, unknown>, fallbackId: string): StripeSubscription {
  const item = record(list(record(json.items)?.data)[0]);
  const currentPeriodEnd = dateOf(item?.current_period_end) ?? dateOf(json.current_period_end);
  const cancelAt = dateOf(json.cancel_at);
  return {
    id: text(json.id) ?? fallbackId,
    status: text(json.status) ?? "incomplete",
    // A cancel date up to the period's end is the same stop; a later one still charges the periods before it.
    cancelAtPeriodEnd: json.cancel_at_period_end === true || (json.status !== "canceled" && cancelAt !== null && (currentPeriodEnd === null || cancelAt.getTime() <= currentPeriodEnd.getTime())),
    currentPeriodEnd,
    customer: idOf(json.customer),
    reference: text(record(json.metadata)?.reference),
    price: priceOf(record(item?.price)),
    latestInvoice: idOf(json.latest_invoice),
  };
}

/** 320 A subscription item's price in cents. */
function priceOf(price: Record<string, unknown> | null): StripeSubscription["price"] {
  const currency = text(price?.currency)?.toUpperCase() ?? null;
  const amount = price?.unit_amount;
  const cents = typeof amount === "number" && currency ? centsFromStripe(amount, currency) : null;
  return cents !== null && currency ? { cents, currency } : null;
}

/** A subscription as Stripe has it (GET /v1/subscriptions/{id}); null when Stripe has none by this ID. */
export async function getStripeSubscription(keys: StripeKeys, subscriptionId: string, options: Options = {}): Promise<StripeSubscription | null> {
  const { status, json } = await stripeRequest(keys, "GET", `/v1/subscriptions/${encodeURIComponent(subscriptionId)}`, undefined, options);
  if (status === 404) return null;
  if (status >= 400 || !json) throw new StripeError(stripeErrorOf(json, `Stripe answered HTTP ${status}.`));
  return subscriptionOf(json, subscriptionId);
}

/**
 * 291.6 Stops renewing at the end of the paid period (cancel_at_period_end):
 * Stripe charges nothing more and ends the subscription then; what was paid
 * runs to its end. 291.12 Without an idempotency key: asking twice changes
 * nothing, and with one Stripe answers for a day what it answered the first
 * time, an error included, or a stop taken back since.
 */
export async function stopStripeSubscription(keys: StripeKeys, subscriptionId: string, options: Options = {}): Promise<StripeSubscription> {
  const { status, json } = await stripeRequest(keys, "POST", `/v1/subscriptions/${encodeURIComponent(subscriptionId)}`, { cancel_at_period_end: true }, options);
  if (status >= 400 || !json) throw new StripeError(stripeErrorOf(json, "Stripe couldn't stop the renewal."));
  return subscriptionOf(json, subscriptionId);
}

/**
 * 298 Takes back a stop at the end of the paid period (cancel_at_period_end:
 * false), while that period runs: the subscription renews again as before.
 * Stripe refuses it for one that is over. Without an idempotency key, as the
 * stop.
 */
export async function resumeStripeSubscription(keys: StripeKeys, subscriptionId: string, options: Options = {}): Promise<StripeSubscription> {
  const { status, json } = await stripeRequest(keys, "POST", `/v1/subscriptions/${encodeURIComponent(subscriptionId)}`, { cancel_at_period_end: false }, options);
  if (status >= 400 || !json) throw new StripeError(stripeErrorOf(json, "Stripe couldn't start the renewal again."));
  return subscriptionOf(json, subscriptionId);
}

/** 291.12 Ends a subscription now (DELETE), for one whose current period nobody paid: Stripe doesn't charge that period, or stops trying the card for it. */
export async function cancelStripeSubscription(keys: StripeKeys, subscriptionId: string, options: Options = {}): Promise<StripeSubscription> {
  const { status, json } = await stripeRequest(keys, "DELETE", `/v1/subscriptions/${encodeURIComponent(subscriptionId)}`, undefined, options);
  if (status >= 400 || !json) throw new StripeError(stripeErrorOf(json, "Stripe couldn't stop the renewal."));
  return subscriptionOf(json, subscriptionId);
}

/**
 * 320 Ends a free trial now (trial_end: now): Stripe charges the first period
 * at once, and the next ones from today. When the card can't be charged,
 * Stripe changes nothing and says why (`error_if_incomplete`): the trial goes
 * on. `key`: the same request sent twice is done once. `invoice`: the one it
 * made, to be read back.
 */
export async function startStripePlanNow(keys: StripeKeys, subscriptionId: string, key: string, options: Options = {}): Promise<{ subscription: StripeSubscription; invoice: string | null }> {
  const { status, json } = await stripeRequest(keys, "POST", `/v1/subscriptions/${encodeURIComponent(subscriptionId)}`, { trial_end: "now", payment_behavior: "error_if_incomplete" }, { ...options, idempotencyKey: key });
  if (status >= 400 || !json) throw new StripeError(stripeErrorOf(json, "Stripe couldn't charge the card."), { declined: status === 402 });
  return { subscription: subscriptionOf(json, subscriptionId), invoice: idOf(json.latest_invoice) };
}

/** Stripe's events for Yallapp's own account that this phase reads (its webhook endpoint should send these). */
export const YALLAPP_STRIPE_EVENTS = ["checkout.session.completed", "checkout.session.async_payment_succeeded", "invoice.paid", "invoice.payment_failed", "customer.subscription.updated", "customer.subscription.deleted"] as const;
