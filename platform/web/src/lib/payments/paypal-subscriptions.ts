import { decimalToCents } from "./errors";
import { paypalErrorOf, PaypalError, paypalRequest, paypalValue, type PaypalKeys } from "./paypal";

/**
 * 291.5 Yallapp's own subscriptions on its PayPal account: a month or a
 * year (PayPal's plans bill every N days, weeks, months or years, but Yallapp
 * renews 1 and 12 months through it; 6, 24 and 36 months and lifetime stay a
 * single order). A subscription needs a billing plan, and a plan a catalog
 * product: both are made through PayPal's API the first time an item,
 * period and price is sold (lib/billing/subscriptions.ts keeps their IDs).
 * The client approves the subscription on PayPal's page; it is then read
 * back with our credentials (custom_id, plan, cycles paid), never taken from
 * the redirect or the webhook, whose signature PayPal itself verifies
 * (verify-webhook-signature) with the webhook's ID.
 */

type Options = { fetcher?: typeof fetch; baseUrl?: string | null };

const record = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const text = (value: unknown): string | null => (typeof value === "string" && value !== "" ? value : null);

/** 291.5 The periods PayPal renews for Yallapp: a month, a year. Null for the others (a single order). */
export function paypalIntervalOf(months: number): "MONTH" | "YEAR" | null {
  if (months === 1) return "MONTH";
  if (months === 12) return "YEAR";
  return null;
}

/** Makes a catalog product (POST /v1/catalogs/products); returns its ID. */
export async function createPaypalProduct(keys: PaypalKeys, request: { name: string; requestId: string }, options: Options = {}): Promise<string> {
  const { status, json } = await paypalRequest(
    keys,
    "POST",
    "/v1/catalogs/products",
    { name: request.name.slice(0, 127), type: "SERVICE", category: "SOFTWARE" },
    { ...options, requestId: request.requestId },
  );
  const id = text(json?.id);
  if (status >= 400 || !id) throw new PaypalError(paypalErrorOf(json, "PayPal couldn't make the product."));
  return id;
}

/**
 * Makes an active billing plan for a product (POST /v1/billing/plans): one
 * regular cycle a month or a year at this price, renewing until stopped; an
 * unpaid renewal is retried (auto_bill_outstanding) and the subscription
 * suspended after three failures.
 */
export async function createPaypalPlan(
  keys: PaypalKeys,
  request: { productId: string; name: string; months: number; cents: number; currency: string; requestId: string },
  options: Options = {},
): Promise<string> {
  const unit = paypalIntervalOf(request.months);
  const value = paypalValue(request.cents, request.currency);
  if (!unit || value === null) throw new PaypalError("PayPal can't renew this period or amount.");
  const { status, json } = await paypalRequest(
    keys,
    "POST",
    "/v1/billing/plans",
    {
      product_id: request.productId,
      name: request.name.slice(0, 127),
      status: "ACTIVE",
      billing_cycles: [
        { frequency: { interval_unit: unit, interval_count: 1 }, tenure_type: "REGULAR", sequence: 1, total_cycles: 0, pricing_scheme: { fixed_price: { value, currency_code: request.currency } } },
      ],
      payment_preferences: { auto_bill_outstanding: true, setup_fee_failure_action: "CANCEL", payment_failure_threshold: 3 },
    },
    { ...options, requestId: request.requestId },
  );
  const id = text(json?.id);
  if (status >= 400 || !id) throw new PaypalError(paypalErrorOf(json, "PayPal couldn't make the plan."));
  return id;
}

/** Starts a subscription for the client to approve (POST /v1/billing/subscriptions); returns its ID and PayPal's page. */
export async function createPaypalSubscription(
  keys: PaypalKeys,
  request: { planId: string; reference: string; email: string | null; returnUrl: string },
  options: Options = {},
): Promise<{ subscriptionId: string; url: string }> {
  const { status, json } = await paypalRequest(
    keys,
    "POST",
    "/v1/billing/subscriptions",
    {
      plan_id: request.planId,
      custom_id: request.reference.slice(0, 127),
      ...(request.email ? { subscriber: { email_address: request.email } } : {}),
      application_context: { return_url: request.returnUrl, cancel_url: request.returnUrl, user_action: "SUBSCRIBE_NOW", shipping_preference: "NO_SHIPPING" },
    },
    { ...options, requestId: `${request.reference}-${Date.now().toString(36)}` },
  );
  const id = text(json?.id);
  const url = text(
    list(json?.links)
      .map(record)
      .find((l) => l?.rel === "approve")?.href,
  );
  if (status >= 400 || !id || !url) throw new PaypalError(paypalErrorOf(json, "PayPal couldn't start the subscription."));
  return { subscriptionId: id, url };
}

export interface PaypalSubscription {
  id: string;
  /** PayPal's own: APPROVAL_PENDING, APPROVED, ACTIVE, SUSPENDED, CANCELLED, EXPIRED. */
  status: string;
  planId: string | null;
  /** Our reference ("plan-<id>"), its custom_id. */
  reference: string | null;
  /** The periods paid so far (the regular cycles completed). */
  cyclesCompleted: number;
  /** The last payment PayPal took for it. */
  lastPaymentCents: number | null;
  lastPaymentCurrency: string | null;
  /** The next renewal; null when none is coming. */
  nextBillingAt: Date | null;
}

/** A subscription as PayPal has it (GET /v1/billing/subscriptions/{id}); null when PayPal has none by this ID. */
export async function getPaypalSubscription(keys: PaypalKeys, subscriptionId: string, options: Options = {}): Promise<PaypalSubscription | null> {
  const { status, json } = await paypalRequest(keys, "GET", `/v1/billing/subscriptions/${encodeURIComponent(subscriptionId)}`, undefined, options);
  if (status === 404) return null;
  if (status >= 400 || !json) throw new PaypalError(paypalErrorOf(json, `PayPal answered HTTP ${status}.`));
  const info = record(json.billing_info);
  const regular = list(info?.cycle_executions)
    .map(record)
    .find((c) => c?.tenure_type === "REGULAR");
  const last = record(record(info?.last_payment)?.amount);
  const next = text(info?.next_billing_time);
  return {
    id: text(json.id) ?? subscriptionId,
    status: text(json.status) ?? "APPROVAL_PENDING",
    planId: text(json.plan_id),
    reference: text(json.custom_id),
    cyclesCompleted: typeof regular?.cycles_completed === "number" ? regular.cycles_completed : 0,
    lastPaymentCents: decimalToCents(last?.value),
    lastPaymentCurrency: text(last?.currency_code)?.toUpperCase() ?? null,
    nextBillingAt: next && Number.isFinite(Date.parse(next)) ? new Date(next) : null,
  };
}

/** 291.6 Stops a subscription (POST …/cancel): PayPal charges nothing more; what was paid runs to its end. */
export async function cancelPaypalSubscription(keys: PaypalKeys, subscriptionId: string, reason: string, options: Options = {}): Promise<void> {
  const { status, json } = await paypalRequest(keys, "POST", `/v1/billing/subscriptions/${encodeURIComponent(subscriptionId)}/cancel`, { reason: reason.slice(0, 127) }, options);
  // 422: already cancelled or expired, which is what was asked.
  if (status >= 400 && status !== 422) throw new PaypalError(paypalErrorOf(json, "PayPal couldn't stop the subscription."));
}

/** PayPal's headers on a webhook, which its verify-webhook-signature call checks. */
export interface PaypalWebhookHeaders {
  transmissionId: string | null;
  transmissionTime: string | null;
  transmissionSig: string | null;
  certUrl: string | null;
  authAlgo: string | null;
}

export function paypalWebhookHeaders(headers: Headers): PaypalWebhookHeaders {
  return {
    transmissionId: headers.get("paypal-transmission-id"),
    transmissionTime: headers.get("paypal-transmission-time"),
    transmissionSig: headers.get("paypal-transmission-sig"),
    certUrl: headers.get("paypal-cert-url"),
    authAlgo: headers.get("paypal-auth-algo"),
  };
}

/**
 * Whether PayPal signed this webhook for our webhook's ID (POST
 * /v1/notifications/verify-webhook-signature, with the event as it came).
 * False for missing headers or anything PayPal doesn't call SUCCESS.
 */
export async function verifyPaypalWebhook(keys: PaypalKeys, request: { webhookId: string; headers: PaypalWebhookHeaders; event: Record<string, unknown> }, options: Options = {}): Promise<boolean> {
  const h = request.headers;
  if (!h.transmissionId || !h.transmissionTime || !h.transmissionSig || !h.certUrl || !h.authAlgo) return false;
  const { status, json } = await paypalRequest(
    keys,
    "POST",
    "/v1/notifications/verify-webhook-signature",
    {
      auth_algo: h.authAlgo,
      cert_url: h.certUrl,
      transmission_id: h.transmissionId,
      transmission_sig: h.transmissionSig,
      transmission_time: h.transmissionTime,
      webhook_id: request.webhookId,
      webhook_event: request.event,
    },
    options,
  );
  if (status >= 500) throw new PaypalError("PayPal couldn't check the webhook.", { unreachable: true });
  return status < 400 && json?.verification_status === "SUCCESS";
}

/** PayPal's events for Yallapp's own account that this phase reads (its webhook should send these). */
export const YALLAPP_PAYPAL_EVENTS = ["BILLING.SUBSCRIPTION.ACTIVATED", "BILLING.SUBSCRIPTION.CANCELLED", "BILLING.SUBSCRIPTION.SUSPENDED", "PAYMENT.SALE.COMPLETED"] as const;
