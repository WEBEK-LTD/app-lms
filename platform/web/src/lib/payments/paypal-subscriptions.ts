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
 * back with our credentials (custom_id, plan, 291.12 its payments), never
 * taken from the redirect or the webhook, whose signature PayPal itself
 * verifies (verify-webhook-signature) with the webhook's ID.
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
 * regular cycle a month or a year at this price, renewing until stopped;
 * 298 with `firstCents`, a first period at a coupon's price before it
 * (PayPal's trial cycle, charged once).
 * PayPal tries a renewal it couldn't take again within the period; 291.12
 * one it still couldn't take suspends the subscription
 * (payment_failure_threshold 1) and isn't added to the next period's charge
 * (auto_bill_outstanding false): the plan stopped meanwhile, and the client
 * pays again from the dashboard when they want it.
 */
export async function createPaypalPlan(
  keys: PaypalKeys,
  request: { productId: string; name: string; months: number; cents: number; firstCents?: number | null; currency: string; requestId: string },
  options: Options = {},
): Promise<string> {
  const unit = paypalIntervalOf(request.months);
  const value = paypalValue(request.cents, request.currency);
  const first = request.firstCents ? paypalValue(request.firstCents, request.currency) : undefined;
  if (!unit || value === null || first === null) throw new PaypalError("PayPal can't renew this period or amount.");
  const cycle = (price: string) => ({ frequency: { interval_unit: unit, interval_count: 1 }, pricing_scheme: { fixed_price: { value: price, currency_code: request.currency } } });
  const { status, json } = await paypalRequest(
    keys,
    "POST",
    "/v1/billing/plans",
    {
      product_id: request.productId,
      name: request.name.slice(0, 127),
      status: "ACTIVE",
      billing_cycles: [
        ...(first ? [{ ...cycle(first), tenure_type: "TRIAL", sequence: 1, total_cycles: 1 }] : []),
        { ...cycle(value), tenure_type: "REGULAR", sequence: first ? 2 : 1, total_cycles: 0 },
      ],
      payment_preferences: { auto_bill_outstanding: false, setup_fee_failure_action: "CANCEL", payment_failure_threshold: 1 },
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
  /** The periods billed so far (298 with the first one at a coupon's price, a cycle of its own), 291.12 one PayPal gave up charging too: what was paid is in listPaypalPayments. */
  cyclesCompleted: number;
  /** The last payment PayPal took for it. */
  lastPaymentCents: number | null;
  lastPaymentCurrency: string | null;
  lastPaymentAt: Date | null;
  /** 291.12 The last payment it couldn't take. */
  lastFailedAt: Date | null;
  /** The next renewal; null when none is coming. */
  nextBillingAt: Date | null;
}

const dateOf = (value: unknown): Date | null => {
  const time = text(value);
  return time && Number.isFinite(Date.parse(time)) ? new Date(time) : null;
};

/** A subscription as PayPal has it (GET /v1/billing/subscriptions/{id}); null when PayPal has none by this ID. */
export async function getPaypalSubscription(keys: PaypalKeys, subscriptionId: string, options: Options = {}): Promise<PaypalSubscription | null> {
  const { status, json } = await paypalRequest(keys, "GET", `/v1/billing/subscriptions/${encodeURIComponent(subscriptionId)}`, undefined, options);
  if (status === 404) return null;
  if (status >= 400 || !json) throw new PaypalError(paypalErrorOf(json, `PayPal answered HTTP ${status}.`));
  const info = record(json.billing_info);
  const cycles = list(info?.cycle_executions).map((c) => record(c)?.cycles_completed);
  const last = record(info?.last_payment);
  const lastAmount = record(last?.amount);
  return {
    id: text(json.id) ?? subscriptionId,
    status: text(json.status) ?? "APPROVAL_PENDING",
    planId: text(json.plan_id),
    reference: text(json.custom_id),
    cyclesCompleted: cycles.reduce<number>((sum, n) => sum + (typeof n === "number" ? n : 0), 0),
    lastPaymentCents: decimalToCents(lastAmount?.value),
    lastPaymentCurrency: text(lastAmount?.currency_code)?.toUpperCase() ?? null,
    lastPaymentAt: dateOf(last?.time),
    lastFailedAt: dateOf(record(info?.last_failed_payment)?.time),
    nextBillingAt: dateOf(info?.next_billing_time),
  };
}

/** 291.12 One payment of a subscription, as PayPal lists it. */
export interface PaypalSubscriptionPayment {
  /** PayPal's transaction ID. */
  id: string;
  /** PayPal's own: COMPLETED, DECLINED, PARTIALLY_REFUNDED, PENDING, REFUNDED, FAILED. */
  status: string;
  at: Date;
  amountCents: number | null;
  currency: string | null;
}

/** 291.12 The payments of a subscription between two times, taken or not, oldest first (GET …/transactions). */
export async function listPaypalPayments(keys: PaypalKeys, subscriptionId: string, range: { from: Date; to: Date }, options: Options = {}): Promise<PaypalSubscriptionPayment[]> {
  const query = new URLSearchParams({ start_time: range.from.toISOString(), end_time: range.to.toISOString() });
  const { status, json } = await paypalRequest(keys, "GET", `/v1/billing/subscriptions/${encodeURIComponent(subscriptionId)}/transactions?${query.toString()}`, undefined, options);
  if (status >= 400 || !json) throw new PaypalError(paypalErrorOf(json, `PayPal answered HTTP ${status}.`));
  return list(json.transactions)
    .map(record)
    .flatMap((t) => {
      const id = text(t?.id);
      const at = dateOf(t?.time);
      if (!id || !at) return [];
      const gross = record(record(t?.amount_with_breakdown)?.gross_amount);
      return [{ id, status: text(t?.status) ?? "", at, amountCents: decimalToCents(gross?.value), currency: text(gross?.currency_code)?.toUpperCase() ?? null }];
    })
    .sort((a, b) => a.at.getTime() - b.at.getTime());
}

/** A payment PayPal took, whether or not it was given back since. */
export const paypalTook = (payment: Pick<PaypalSubscriptionPayment, "status">): boolean =>
  payment.status === "COMPLETED" || payment.status === "PARTIALLY_REFUNDED" || payment.status === "REFUNDED";

/**
 * 291.6 Stops a subscription (POST …/cancel): PayPal charges nothing more;
 * what was paid runs to its end. 291.12 When PayPal says it can't cancel it
 * in its state (422), it's read back: over there already is what was asked,
 * anything else is a refusal.
 */
export async function cancelPaypalSubscription(keys: PaypalKeys, subscriptionId: string, reason: string, options: Options = {}): Promise<void> {
  const { status, json } = await paypalRequest(keys, "POST", `/v1/billing/subscriptions/${encodeURIComponent(subscriptionId)}/cancel`, { reason: reason.slice(0, 127) }, options);
  if (status < 400) return;
  if (status === 422) {
    const read = await getPaypalSubscription(keys, subscriptionId, options);
    if (!read || read.status === "CANCELLED" || read.status === "EXPIRED") return;
  }
  throw new PaypalError(paypalErrorOf(json, "PayPal couldn't stop the subscription."));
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

/** 291.12 PayPal's own certificates, by their address: a webhook signed with any other isn't PayPal's, whoever sent it. */
function paypalCertificate(address: string): boolean {
  if (!URL.canParse(address)) return false;
  const { protocol, hostname } = new URL(address);
  return protocol === "https:" && (hostname === "paypal.com" || hostname.endsWith(".paypal.com"));
}

/**
 * Whether PayPal signed this webhook for our webhook's ID (POST
 * /v1/notifications/verify-webhook-signature). 291.12 The event goes back in
 * the very characters it came in (`body`, JSON read before): PayPal's
 * signature is on them, and writing the event again can change them (20.00
 * becomes 20). False for missing headers, a certificate that isn't PayPal's
 * (PayPal isn't asked then) or anything PayPal doesn't call SUCCESS.
 */
export async function verifyPaypalWebhook(keys: PaypalKeys, request: { webhookId: string; headers: PaypalWebhookHeaders; body: string }, options: Options = {}): Promise<boolean> {
  const h = request.headers;
  if (!h.transmissionId || !h.transmissionTime || !h.transmissionSig || !h.certUrl || !h.authAlgo || !paypalCertificate(h.certUrl)) return false;
  const check = JSON.stringify({
    auth_algo: h.authAlgo,
    cert_url: h.certUrl,
    transmission_id: h.transmissionId,
    transmission_sig: h.transmissionSig,
    transmission_time: h.transmissionTime,
    webhook_id: request.webhookId,
  });
  const { status, json } = await paypalRequest(keys, "POST", "/v1/notifications/verify-webhook-signature", `${check.slice(0, -1)},"webhook_event":${request.body}}`, options);
  if (status >= 500) throw new PaypalError("PayPal couldn't check the webhook.", { unreachable: true });
  return status < 400 && json?.verification_status === "SUCCESS";
}

/** PayPal's events for Yallapp's own account that this phase reads (its webhook should send these). */
export const YALLAPP_PAYPAL_EVENTS = ["BILLING.SUBSCRIPTION.ACTIVATED", "BILLING.SUBSCRIPTION.CANCELLED", "BILLING.SUBSCRIPTION.SUSPENDED", "BILLING.SUBSCRIPTION.PAYMENT.FAILED", "PAYMENT.SALE.COMPLETED"] as const;
