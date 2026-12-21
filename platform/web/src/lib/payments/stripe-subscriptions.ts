import { centsFromStripe, stripeErrorOf, stripeRequest, StripeError, type StripeKeys } from "./stripe";

/**
 * 291.4 Yallapp's own subscriptions on its Stripe account: a period of 1,
 * 6, 12, 24 or 36 months paid through Stripe Checkout in subscription mode
 * (lib/payments/stripe.ts createStripeSession with `recurring`), renewed by
 * Stripe each period. Here: reading an invoice and a subscription back with
 * our key (a webhook only says which one to read), stopping one at the end
 * of its paid period, and Stripe's own billing page where the client
 * changes the card.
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
  /** The end of the period it pays for. */
  periodEnd: Date | null;
}

/** An invoice as Stripe has it (GET /v1/invoices/{id}); null when Stripe has none by this ID. */
export async function getStripeInvoice(keys: StripeKeys, invoiceId: string, options: Options = {}): Promise<StripeInvoice | null> {
  const { status, json } = await stripeRequest(keys, "GET", `/v1/invoices/${encodeURIComponent(invoiceId)}`, undefined, options);
  if (status === 404) return null;
  if (status >= 400 || !json) throw new StripeError(stripeErrorOf(json, `Stripe answered HTTP ${status}.`));
  const currency = text(json.currency)?.toUpperCase() ?? null;
  const cents = (amount: unknown) => (typeof amount === "number" && currency ? centsFromStripe(amount, currency) : null);
  const line = record(list(record(json.lines)?.data)[0]);
  return {
    id: text(json.id) ?? invoiceId,
    paid: json.status === "paid",
    status: text(json.status),
    amountPaidCents: cents(json.amount_paid),
    amountDueCents: cents(json.amount_due),
    currency,
    subscription: idOf(record(record(json.parent)?.subscription_details)?.subscription) ?? idOf(json.subscription),
    customer: idOf(json.customer),
    billingReason: text(json.billing_reason),
    hostedUrl: text(json.hosted_invoice_url),
    periodEnd: dateOf(record(line?.period)?.end) ?? dateOf(json.period_end),
  };
}

/** 291.4 A subscription's latest paid invoices' IDs, newest first (GET /v1/invoices?subscription=…&status=paid): the hourly check finds a renewal whose webhook was lost. */
export async function listPaidStripeInvoices(keys: StripeKeys, subscriptionId: string, options: Options & { limit?: number } = {}): Promise<string[]> {
  const query = new URLSearchParams({ subscription: subscriptionId, status: "paid", limit: String(options.limit ?? 3) });
  const { status, json } = await stripeRequest(keys, "GET", `/v1/invoices?${query.toString()}`, undefined, options);
  if (status >= 400 || !json) throw new StripeError(stripeErrorOf(json, `Stripe answered HTTP ${status}.`));
  return list(json.data)
    .map((i) => text(record(i)?.id))
    .filter((id): id is string => id !== null);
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
}

function subscriptionOf(json: Record<string, unknown>, fallbackId: string): StripeSubscription {
  const item = record(list(record(json.items)?.data)[0]);
  return {
    id: text(json.id) ?? fallbackId,
    status: text(json.status) ?? "incomplete",
    // A cancel date set for the period's end is the same stop.
    cancelAtPeriodEnd: json.cancel_at_period_end === true || (typeof json.cancel_at === "number" && json.status !== "canceled"),
    currentPeriodEnd: dateOf(item?.current_period_end) ?? dateOf(json.current_period_end),
    customer: idOf(json.customer),
    reference: text(record(json.metadata)?.reference),
  };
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
 * runs to its end.
 */
export async function stopStripeSubscription(keys: StripeKeys, subscriptionId: string, options: Options = {}): Promise<StripeSubscription> {
  const { status, json } = await stripeRequest(keys, "POST", `/v1/subscriptions/${encodeURIComponent(subscriptionId)}`, { cancel_at_period_end: true }, { ...options, idempotencyKey: `stop-${subscriptionId}` });
  if (status >= 400 || !json) throw new StripeError(stripeErrorOf(json, "Stripe couldn't stop the renewal."));
  return subscriptionOf(json, subscriptionId);
}

/**
 * 291.6 Stripe's own billing page for a customer (the Customer Portal),
 * where the client changes the card the renewals are charged to; Stripe
 * sends them back to `returnUrl`. Its look and what it allows are set in
 * Stripe's Dashboard (Settings › Billing › Customer portal).
 */
export async function stripeBillingPortal(keys: StripeKeys, request: { customer: string; returnUrl: string }, options: Options = {}): Promise<string> {
  const { status, json } = await stripeRequest(keys, "POST", "/v1/billing_portal/sessions", { customer: request.customer, return_url: request.returnUrl }, options);
  const url = text(json?.url);
  if (status >= 400 || !url) throw new StripeError(stripeErrorOf(json, "Stripe couldn't open its billing page."));
  return url;
}

/** Stripe's events for Yallapp's own account that this phase reads (its webhook endpoint should send these). */
export const YALLAPP_STRIPE_EVENTS = ["checkout.session.completed", "invoice.paid", "invoice.payment_failed", "customer.subscription.updated", "customer.subscription.deleted"] as const;
