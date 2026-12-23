import { sha256Hex } from "../crypto/tokens";
import { decimalToCents, PaymentError } from "./errors";

/**
 * 96.1 PayPal: an order (Orders v2, intent CAPTURE) with the owner's own
 * REST app (client ID and secret). We create the order, send the customer to
 * PayPal to approve it, and PayPal sends them back to `return_url` or
 * `cancel_url`. Neither proves anything: the order is read back from PayPal,
 * captured if it was approved, and only a COMPLETED capture with our
 * reference, amount and currency marks anything paid. Capturing an order
 * twice is refused by PayPal, so a second confirmation reads the capture
 * back instead. Amounts are decimal strings in major units ("450.00").
 */

export interface PaypalKeys {
  clientId: string;
  secret: string;
  /** Sandbox credentials (developer.paypal.com) instead of live ones. */
  sandbox: boolean;
}

export class PaypalError extends PaymentError {
  constructor(message: string, options: { unreachable?: boolean } = {}) {
    super(message, options);
    this.name = "PaypalError";
  }
}

type Fetch = typeof fetch;
interface Options {
  fetcher?: Fetch;
  /** PayPal's address in tests (a fake server). */
  baseUrl?: string | null;
}

export const PAYPAL_URLS = { live: "https://api-m.paypal.com", sandbox: "https://api-m.sandbox.paypal.com" };

/**
 * The currencies Yallapp sells in that PayPal takes (it has no Turkish lira,
 * Egyptian pound, riyal or dirham). 135.4 Every one PayPal's REST API lists
 * (developer.paypal.com/reference/currency-codes); BRL, CNY and MYR only for
 * accounts in those countries, as PayPal says when it refuses one.
 */
export const PAYPAL_CURRENCIES = ["USD", "EUR", "GBP", "AUD", "BRL", "CAD", "CHF", "CNY", "CZK", "DKK", "HKD", "HUF", "ILS", "JPY", "MXN", "MYR", "NOK", "NZD", "PHP", "PLN", "SEK", "SGD", "THB", "TWD"] as const;

/** 135.2 PayPal writes these without decimals (¥1250, not ¥1250.00). */
const PAYPAL_WHOLE: ReadonlySet<string> = new Set(["HUF", "JPY", "TWD"]);

/** Our cents as PayPal's amount ("12.50", "1250"); null for a fraction of a currency PayPal writes whole. */
export function paypalValue(cents: number, currency: string): string | null {
  if (PAYPAL_WHOLE.has(currency.toUpperCase())) return cents % 100 === 0 ? String(cents / 100) : null;
  return (cents / 100).toFixed(2);
}

export function paypalBaseUrl(keys: Pick<PaypalKeys, "sandbox">, override?: string | null): string {
  return (override || (keys.sandbox ? PAYPAL_URLS.sandbox : PAYPAL_URLS.live)).replace(/\/+$/, "");
}

const record = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const text = (value: unknown): string | null => (typeof value === "string" && value !== "" ? value : null);

function errorOf(json: Record<string, unknown> | null, fallback: string): string {
  const detail = record(list(json?.details)[0]);
  return text(detail?.description) ?? text(json?.message) ?? text(json?.error_description) ?? fallback;
}

async function send(url: string, init: RequestInit, options: Options): Promise<{ status: number; json: Record<string, unknown> | null }> {
  let response: Response;
  try {
    response = await (options.fetcher ?? fetch)(url, { ...init, signal: AbortSignal.timeout(20_000) });
  } catch {
    throw new PaypalError("PayPal can't be reached.", { unreachable: true });
  }
  const json = (await response.json().catch(() => null)) as Record<string, unknown> | null;
  return { status: response.status, json: json && typeof json === "object" ? json : null };
}

/** An access token for the REST app (client credentials) and its life in seconds; null when PayPal refuses the credentials. */
async function newToken(keys: PaypalKeys, options: Options): Promise<{ token: string; seconds: number } | null> {
  const { status, json } = await send(
    `${paypalBaseUrl(keys, options.baseUrl)}/v1/oauth2/token`,
    {
      method: "POST",
      headers: {
        authorization: `Basic ${Buffer.from(`${keys.clientId}:${keys.secret}`).toString("base64")}`,
        "content-type": "application/x-www-form-urlencoded",
        accept: "application/json",
      },
      body: "grant_type=client_credentials",
    },
    options,
  );
  if (status === 401 || status === 400) return null;
  const token = text(json?.access_token);
  if (status >= 400 || !token) throw new PaypalError(errorOf(json, `PayPal answered HTTP ${status}.`));
  return { token, seconds: typeof json?.expires_in === "number" ? json.expires_in : 0 };
}

/**
 * 291.12 PayPal's tokens last hours, and it asks that they be used again
 * instead of asking for one before each call: kept in this process for as
 * long as they last, by what answered (a test's own fetch, or the real one),
 * the address and the app's credentials.
 */
const tokens = new WeakMap<Fetch, Map<string, { token: string; until: number }>>();
/** Not used in its last minute: the call it goes with must still find it good. */
const TOKEN_MARGIN_S = 60;

async function accessToken(keys: PaypalKeys, options: Options): Promise<{ token: string; kept: boolean; forget: () => void } | null> {
  const fetcher = options.fetcher ?? fetch;
  const key = sha256Hex([paypalBaseUrl(keys, options.baseUrl), keys.clientId, keys.secret].join("\n"));
  const mine = tokens.get(fetcher) ?? new Map<string, { token: string; until: number }>();
  tokens.set(fetcher, mine);
  const forget = () => void mine.delete(key);
  const had = mine.get(key);
  if (had && had.until > Date.now()) return { token: had.token, kept: true, forget };
  const fresh = await newToken(keys, options);
  if (!fresh) return null;
  if (fresh.seconds > TOKEN_MARGIN_S) mine.set(key, { token: fresh.token, until: Date.now() + (fresh.seconds - TOKEN_MARGIN_S) * 1000 });
  return { token: fresh.token, kept: false, forget };
}

async function call(
  keys: PaypalKeys,
  method: "GET" | "POST",
  path: string,
  body: unknown,
  options: Options & { requestId?: string },
): Promise<{ status: number; json: Record<string, unknown> | null }> {
  const access = await accessToken(keys, options);
  if (!access) throw new PaypalError("PayPal didn't accept the client ID and secret.");
  const answer = await send(
    `${paypalBaseUrl(keys, options.baseUrl)}${path}`,
    {
      method,
      headers: {
        authorization: `Bearer ${access.token}`,
        accept: "application/json",
        ...(method === "POST" ? { "content-type": "application/json" } : {}),
        ...(options.requestId ? { "paypal-request-id": options.requestId } : {}),
      },
      ...(body === undefined ? {} : { body: typeof body === "string" ? body : JSON.stringify(body) }),
    },
    options,
  );
  // A kept token PayPal no longer takes: once more with a new one (nothing was done with the first).
  if (answer.status !== 401 || !access.kept) return answer;
  access.forget();
  return call(keys, method, path, body, options);
}

/** 291.5 One request to PayPal with these credentials, for lib/payments/paypal-subscriptions.ts (Yallapp's own subscriptions). 291.12 A string body is JSON already written, sent as it is. */
export function paypalRequest(
  keys: PaypalKeys,
  method: "GET" | "POST",
  path: string,
  body: unknown,
  options: Options & { requestId?: string } = {},
): Promise<{ status: number; json: Record<string, unknown> | null }> {
  return call(keys, method, path, body, options);
}

/** 291.5 PayPal's own words about a refused request, or `fallback`. */
export function paypalErrorOf(json: Record<string, unknown> | null, fallback: string): string {
  return errorOf(json, fallback);
}

const decimal = (cents: number, currency: string) => {
  const value = paypalValue(cents, currency);
  if (value === null) throw new PaypalError(`PayPal takes ${currency} in whole amounts only.`);
  return value;
};

export interface PaypalOrderRequest {
  /** Our reference ("order-<id>"): the purchase unit's custom_id and reference_id. */
  reference: string;
  amountCents: number;
  currency: string;
  description: string;
  returnUrl: string;
}

/** Creates an order for the customer to approve; returns its ID (to read it back) and PayPal's page. */
export async function createPaypalOrder(keys: PaypalKeys, request: PaypalOrderRequest, options: Options = {}): Promise<{ orderId: string; url: string }> {
  const { status, json } = await call(
    keys,
    "POST",
    "/v2/checkout/orders",
    {
      intent: "CAPTURE",
      purchase_units: [
        {
          reference_id: request.reference.slice(0, 256),
          custom_id: request.reference.slice(0, 127),
          description: request.description.slice(0, 127),
          amount: { currency_code: request.currency, value: decimal(request.amountCents, request.currency) },
        },
      ],
      payment_source: {
        paypal: {
          experience_context: { return_url: request.returnUrl, cancel_url: request.returnUrl, user_action: "PAY_NOW", shipping_preference: "NO_SHIPPING" },
        },
      },
    },
    { ...options, requestId: `${request.reference}-${Date.now().toString(36)}` },
  );
  const id = text(json?.id);
  const link = list(json?.links)
    .map(record)
    .find((l) => l && (l.rel === "payer-action" || l.rel === "approve"));
  const url = text(link?.href);
  if (status >= 400 || !id || !url) throw new PaypalError(errorOf(json, "PayPal couldn't start the payment."));
  return { orderId: id, url };
}

export interface PaypalPayment {
  paid: boolean;
  /** The order's custom_id: our reference. */
  reference: string | null;
  amountCents: number | null;
  currency: string | null;
  /** The capture, which a refund names. */
  captureId: string | null;
}

function paymentOf(order: Record<string, unknown> | null): PaypalPayment {
  const unit = record(list(order?.purchase_units)[0]);
  const capture = record(list(record(unit?.payments)?.captures)[0]);
  const amount = record(capture?.amount) ?? record(unit?.amount);
  return {
    paid: order?.status === "COMPLETED" && capture?.status === "COMPLETED",
    reference: text(capture?.custom_id) ?? text(unit?.custom_id) ?? text(unit?.reference_id),
    amountCents: decimalToCents(amount?.value),
    currency: text(amount?.currency_code)?.toUpperCase() ?? null,
    captureId: text(capture?.id),
  };
}

/**
 * The order as PayPal has it, captured first when the customer approved it
 * (GET /v2/checkout/orders/{id}, then POST …/capture once).
 */
export async function confirmPaypalOrder(keys: PaypalKeys, orderId: string, options: Options = {}): Promise<PaypalPayment> {
  const path = `/v2/checkout/orders/${encodeURIComponent(orderId)}`;
  const read = await call(keys, "GET", path, undefined, options);
  if (read.status === 404) return { paid: false, reference: null, amountCents: null, currency: null, captureId: null };
  if (read.status >= 400 || !read.json) throw new PaypalError(errorOf(read.json, `PayPal answered HTTP ${read.status}.`));
  if (read.json.status !== "APPROVED") return paymentOf(read.json);
  const captured = await call(keys, "POST", `${path}/capture`, {}, { ...options, requestId: `capture-${orderId}` });
  if (captured.status < 400 && captured.json) return paymentOf(captured.json);
  // Captured meanwhile (a second return, the pending check): read it back.
  const again = await call(keys, "GET", path, undefined, options);
  if (again.status >= 400 || !again.json) throw new PaypalError(errorOf(captured.json, "PayPal couldn't find the payment."));
  return paymentOf(again.json);
}

/** Refunds part or all of a capture (POST /v2/payments/captures/{id}/refund); returns PayPal's refund ID. */
export async function refundPaypalCapture(
  keys: PaypalKeys,
  request: { captureId: string; cents: number; currency: string; note: string; key: string },
  options: Options = {},
): Promise<{ reference: string }> {
  const { status, json } = await call(
    keys,
    "POST",
    `/v2/payments/captures/${encodeURIComponent(request.captureId)}/refund`,
    { amount: { value: decimal(request.cents, request.currency), currency_code: request.currency }, note_to_payer: request.note.slice(0, 255) || undefined },
    { ...options, requestId: request.key },
  );
  const id = text(json?.id);
  if (status >= 400 || !id || json?.status === "FAILED" || json?.status === "CANCELLED") throw new PaypalError(errorOf(json, "PayPal couldn't make the refund."));
  return { reference: id };
}

/** Whether PayPal accepts the client ID and secret (an access token, which changes nothing); null when it couldn't be asked. */
export async function checkPaypalKeys(keys: PaypalKeys, options: Options = {}): Promise<boolean | null> {
  try {
    return (await newToken(keys, options)) !== null;
  } catch (e) {
    if (e instanceof PaypalError) return null;
    throw e;
  }
}
