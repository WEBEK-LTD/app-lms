import { currencyDigits, ISO_CURRENCIES } from "../money/currencies";
import { createHmac, timingSafeEqual } from "node:crypto";
import { PaymentError } from "./errors";
import { stripeTestKey, validStripeKey } from "./stripe-keys";

export { stripeTestKey, validStripeKey };

/**
 * 96.1 Stripe: a hosted Checkout Session, with the owner's own secret key.
 * We create the session (mode "payment"), send the customer to its page,
 * and Stripe sends them back to `success_url` or `cancel_url`. Neither proves
 * anything: the session is read back from Stripe with the secret key, and
 * only `payment_status: "paid"` with our reference, amount and currency marks
 * anything paid. Requests are form-encoded; amounts are in the currency's
 * smallest unit (132.32 stripeAmount: zero-decimal and three-decimal
 * currencies as Stripe counts them). Test keys (`sk_test_…`, `rk_test_…`)
 * work on Stripe's test data.
 *
 * 132.32 Every request names the API version it was written for
 * (`Stripe-Version`), so a change of the account's default version in
 * Stripe's Dashboard changes nothing here, and every create carries an
 * idempotency key, so a retry never makes a second one
 * (docs.stripe.com/api-versions, docs.stripe.com/api/idempotent_requests).
 * 132.31 The webhook's signature is checked as Stripe's docs say
 * (verifyStripeSignature, docs.stripe.com/webhooks/signature).
 */

/** 132.32 The API version this module reads and writes (2025-09-30.clover changed nothing it uses). */
export const STRIPE_API_VERSION = "2025-09-30.clover";

export interface StripeKeys {
  /** The secret key (or a restricted key with Checkout Sessions and Refunds). */
  secretKey: string;
  /** Test keys: derived from the key itself. */
  sandbox: boolean;
}

export class StripeError extends PaymentError {
  /** 148 Stripe refused the amount as under the least it charges (its `amount_too_small`, or our own check). */
  readonly tooSmall: boolean;
  /** 320 The card couldn't be charged, and nothing changed at Stripe (HTTP 402). */
  readonly declined: boolean;

  constructor(message: string, options: { unreachable?: boolean; tooSmall?: boolean; declined?: boolean } = {}) {
    super(message, options);
    this.name = "StripeError";
    this.tooSmall = options.tooSmall ?? false;
    this.declined = options.declined ?? false;
  }
}

type Fetch = typeof fetch;
interface Options {
  fetcher?: Fetch;
  /** Stripe's address in tests (a fake server). */
  baseUrl?: string | null;
  /** 155 How long one request may take (20 seconds unless said). */
  timeoutMs?: number;
}

export const STRIPE_URL = "https://api.stripe.com";

/**
 * The currencies Yallapp sells in that Stripe charges (all of them). 135.4
 * Every active ISO 4217 currency but the few Stripe doesn't list
 * (docs.stripe.com/currencies): it has no Iraqi or Libyan dinar, Iranian,
 * Syrian, Sudanese or North Korean money, among others below.
 */
const STRIPE_LEAVES_OUT: ReadonlySet<string> = new Set(["BTN", "CUP", "ERN", "IQD", "IRR", "KPW", "LYD", "MRU", "SDG", "SSP", "STN", "SVC", "SYP", "TMT", "VED", "VES", "ZWG"]);
export const STRIPE_CURRENCIES: readonly string[] = ISO_CURRENCIES.filter((code) => !STRIPE_LEAVES_OUT.has(code));

/**
 * 132.32 How Stripe counts amounts (docs.stripe.com/currencies): most
 * currencies in cents; zero-decimal ones in whole units (¥500 is 500);
 * three-decimal ones in thousandths, the last digit 0; ISK and UGX are
 * whole units written with two decimals (always …00). Yallapp keeps every
 * amount in cents (hundredths), so these turn one into the other.
 */
export const STRIPE_ZERO_DECIMAL: ReadonlySet<string> = new Set(["BIF", "CLP", "DJF", "GNF", "JPY", "KMF", "KRW", "MGA", "PYG", "RWF", "VND", "VUV", "XAF", "XOF", "XPF"]);
export const STRIPE_THREE_DECIMAL: ReadonlySet<string> = new Set(["BHD", "JOD", "KWD", "OMR", "TND"]);
const STRIPE_WHOLE_TWO_DECIMAL: ReadonlySet<string> = new Set(["ISK", "UGX"]);

/** Our cents as Stripe's amount in this currency; null when the currency can't take it (fractions of a zero-decimal currency). */
export function stripeAmount(cents: number, currency: string): number | null {
  const code = currency.toUpperCase();
  if (!Number.isSafeInteger(cents) || cents < 0) return null;
  if (STRIPE_ZERO_DECIMAL.has(code)) return cents % 100 === 0 ? cents / 100 : null;
  if (STRIPE_WHOLE_TWO_DECIMAL.has(code)) return cents % 100 === 0 ? cents : null;
  // Thousandths, rounded to tens as Stripe asks: our cents times ten always are.
  if (STRIPE_THREE_DECIMAL.has(code)) return cents * 10;
  return cents;
}

/** Stripe's amount in this currency as our cents; null when it isn't a whole number of cents. */
export function centsFromStripe(amount: number, currency: string): number | null {
  const code = currency.toUpperCase();
  if (!Number.isSafeInteger(amount)) return null;
  if (STRIPE_ZERO_DECIMAL.has(code)) return amount * 100;
  if (STRIPE_THREE_DECIMAL.has(code)) return amount % 10 === 0 ? amount / 10 : null;
  return amount;
}

/**
 * 132.32 The least Stripe charges, in cents, where the currency is the
 * account's settlement currency (docs.stripe.com/currencies#minimum-and-maximum-charge-amounts):
 * 0.50 USD, 0.50 EUR, 2.00 AED and the others below. A payment in another
 * currency must come to the settlement currency's least once converted, so
 * for the lira, the pound and the riyal there's no fixed amount here: Stripe
 * says so itself when it refuses one.
 */
export const STRIPE_MINIMUM_CENTS: Readonly<Record<string, number>> = {
  USD: 50,
  EUR: 50,
  AED: 200,
  AUD: 50,
  BGN: 100,
  BRL: 50,
  CAD: 50,
  CHF: 50,
  CZK: 1500,
  DKK: 250,
  GBP: 30,
  HKD: 400,
  HUF: 17500,
  INR: 50,
  JPY: 5000,
  MXN: 1000,
  MYR: 200,
  NOK: 300,
  NZD: 50,
  PLN: 200,
  RON: 200,
  SEK: 300,
  SGD: 50,
  THB: 1000,
};

/** The least Stripe takes in this currency, in cents; null when it depends on the account's settlement currency. */
export function stripeMinimumCents(currency: string): number | null {
  return STRIPE_MINIMUM_CENTS[currency.toUpperCase()] ?? null;
}

/** Stripe's form encoding: nested keys in brackets (`line_items[0][quantity]`). */
export function stripeForm(params: Record<string, unknown>, prefix = ""): string[] {
  const out: string[] = [];
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    const name = prefix ? `${prefix}[${key}]` : key;
    if (Array.isArray(value)) {
      value.forEach((item, i) => {
        if (item && typeof item === "object") out.push(...stripeForm(item as Record<string, unknown>, `${name}[${i}]`));
        else out.push(`${encodeURIComponent(`${name}[${i}]`)}=${encodeURIComponent(String(item))}`);
      });
    } else if (typeof value === "object") {
      out.push(...stripeForm(value as Record<string, unknown>, name));
    } else {
      out.push(`${encodeURIComponent(name)}=${encodeURIComponent(String(value))}`);
    }
  }
  return out;
}

async function call(
  keys: StripeKeys,
  method: "GET" | "POST" | "DELETE",
  path: string,
  params: Record<string, unknown> | undefined,
  options: Options & { idempotencyKey?: string },
): Promise<{ status: number; json: Record<string, unknown> | null }> {
  const base = (options.baseUrl || STRIPE_URL).replace(/\/+$/, "");
  let response: Response;
  try {
    response = await (options.fetcher ?? fetch)(`${base}${path}`, {
      method,
      headers: {
        authorization: `Bearer ${keys.secretKey}`,
        accept: "application/json",
        "stripe-version": STRIPE_API_VERSION,
        ...(method === "POST" ? { "content-type": "application/x-www-form-urlencoded" } : {}),
        ...(options.idempotencyKey ? { "idempotency-key": options.idempotencyKey } : {}),
      },
      ...(params === undefined ? {} : { body: stripeForm(params).join("&") }),
      signal: AbortSignal.timeout(options.timeoutMs ?? 20_000),
    });
  } catch {
    throw new StripeError("Stripe can't be reached.", { unreachable: true });
  }
  const json = (await response.json().catch(() => null)) as Record<string, unknown> | null;
  return { status: response.status, json: json && typeof json === "object" ? json : null };
}

/** 291.4 One request to Stripe with these keys, for lib/payments/stripe-subscriptions.ts (Yallapp's own subscriptions). */
export function stripeRequest(
  keys: StripeKeys,
  method: "GET" | "POST" | "DELETE",
  path: string,
  params: Record<string, unknown> | undefined,
  options: Options & { idempotencyKey?: string } = {},
): Promise<{ status: number; json: Record<string, unknown> | null }> {
  return call(keys, method, path, params, options);
}

const record = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
const text = (value: unknown): string | null => (typeof value === "string" && value !== "" ? value : null);

/**
 * 291.17 Opens a Checkout Session, always outside Stripe's Managed Payments
 * (docs.stripe.com/payments/managed-payments/set-up). New Stripe accounts can
 * have it on by default: Stripe then sells in the account's place, takes a fee
 * of its own, sells digital products only and refuses a line without a product
 * tax code ("Invalid line_items[0]: the product tax code is missing"). Here the
 * account's own business sells, whatever that setting says: its name is on the
 * receipt and the terms, and its orders, renewals and refunds are its own.
 * Stripe takes the parameter from version 2025-03-31.basil on; if it ever
 * answers that it doesn't know it, the session is opened without it.
 */
export async function openCheckoutSession(
  keys: StripeKeys,
  params: Record<string, unknown>,
  options: Options & { idempotencyKey?: string } = {},
): Promise<{ status: number; json: Record<string, unknown> | null }> {
  const path = "/v1/checkout/sessions";
  const opened = await call(keys, "POST", path, { ...params, managed_payments: { enabled: false } }, options);
  if (opened.status !== 400 || !text(record(opened.json?.error)?.param)?.startsWith("managed_payments")) return opened;
  // Stripe keeps one answer per idempotency key: another request, another key.
  return call(keys, "POST", path, params, { ...options, ...(options.idempotencyKey ? { idempotencyKey: `${options.idempotencyKey}-plain` } : {}) });
}

/** Stripe's own words, with any key in them cut to its last four characters (Stripe masks most of it already). */
export function scrubStripeText(value: string): string {
  return value.replace(/\b((?:sk|rk|pk)_(?:test|live)_|whsec_)[A-Za-z0-9*+/=]+/g, (whole, prefix: string) => `${prefix}…${whole.slice(-4).replace(/\*/g, "")}`);
}

export function stripeErrorOf(json: Record<string, unknown> | null, fallback: string): string {
  return errorOf(json, fallback);
}

function errorOf(json: Record<string, unknown> | null, fallback: string): string {
  const message = text(record(json?.error)?.message);
  return message ? scrubStripeText(message) : fallback;
}


export interface StripeSessionRequest {
  /** Our reference ("order-<id>"): the session's client_reference_id and metadata. */
  reference: string;
  amountCents: number;
  currency: string;
  /**
   * 325 Shown and charged in `currency` alone. Without it Stripe's page opens
   * in the customer's own currency wherever the account has Adaptive Pricing
   * on, with ours behind it; Stripe has no setting to open in ours first.
   */
  ownCurrencyOnly?: boolean;
  /** One line about what is paid, shown on Stripe's page. */
  description: string;
  customerEmail: string | null;
  /** Where Stripe sends the customer back, paid or not. */
  returnUrl: string;
  /** When the page stops taking the payment: Stripe takes 30 minutes to 24 hours from now. */
  expiresAt?: Date | null;
  now?: Date;
  /**
   * 144 Stripe's card form inside our own payment page (Embedded Checkout,
   * `ui_mode: embedded`): the same session, its secret for Stripe.js in
   * place of a page to go to; Stripe sends the customer to `returnUrl` once
   * it's done.
   */
  embedded?: boolean;
  /**
   * 291.4 Renewed by Stripe each period: a subscription (Checkout's mode
   * "subscription"), its price and product carried in the session, so
   * nothing is made in Stripe's Dashboard beforehand. Stripe renews at most
   * every 3 years. 298 `after`: what each period after the first one costs,
   * when the first is lowered by a coupon of ours (`coupon`: its code, which
   * Stripe's page names). 320 `trialDays`: the card is taken now and nothing is
   * charged; the first period (at `amountCents`) is, when these days are over.
   */
  recurring?: { interval: "month" | "year"; intervalCount: number; after?: { amountCents: number; coupon: string } | null; trialDays?: number | null } | null;
}

/** A Checkout Session started: its ID (to read it back), and its page (hosted) or its secret for Stripe.js (144 embedded). */
export interface StripeSessionStarted {
  sessionId: string;
  url: string | null;
  clientSecret: string | null;
  expiresAt: Date;
  /** 320 Whether it starts with the free trial asked for: not when what is paid can't be renewed (no coupon to be had), so it's paid now. */
  trial?: boolean;
}

/**
 * 298 What the first period costs less than the ones after it, as a coupon
 * at Stripe that takes it off once: made for this one payment, used once, and
 * over a day after its page. Checkout then shows both prices, and Stripe
 * charges each renewal in full by itself. Null when the key may not make one:
 * a restricted key needs "Coupons: Write" of its own beside Checkout's. 320
 * After a free trial it's for the month the subscription starts in: "once"
 * could be spent on the trial's own invoice of 0. The trial is shorter than
 * that month and the shortest period isn't (trial.ts MAX_TRIAL_DAYS), so it
 * lowers the first charge alone.
 */
async function firstPeriodDiscount(keys: StripeKeys, request: { off: number; currency: string; coupon: string; reference: string; until: Date; key: string; trial: boolean }, options: Options): Promise<string | null> {
  const { status, json } = await call(
    keys,
    "POST",
    "/v1/coupons",
    {
      name: request.coupon.slice(0, 40),
      amount_off: request.off,
      currency: request.currency.toLowerCase(),
      ...(request.trial ? { duration: "repeating", duration_in_months: 1 } : { duration: "once" }),
      max_redemptions: 1,
      redeem_by: Math.floor(request.until.getTime() / 1000) + 24 * 3600,
      metadata: { reference: request.reference },
    },
    { ...options, idempotencyKey: request.key },
  );
  if (status === 403) {
    console.error("[stripe] this key can't make coupons, so the payment covers its first period only", request.reference, errorOf(json, "HTTP 403"));
    return null;
  }
  const id = text(json?.id);
  if (status >= 400 || !id) throw new StripeError(errorOf(json, "Stripe couldn't start the payment."));
  return id;
}

/** Creates a Checkout Session, hosted on Stripe's page or (144) embedded in ours. */
export async function createStripeSession(keys: StripeKeys, request: StripeSessionRequest, options: Options = {}): Promise<StripeSessionStarted> {
  const now = (request.now ?? new Date()).getTime();
  const min = now + 31 * 60_000;
  const max = now + 23 * 60 * 60_000;
  const wanted = request.expiresAt ? request.expiresAt.getTime() : max;
  const expiresAt = new Date(Math.min(max, Math.max(min, wanted)));
  // 132.32 In Stripe's units for the currency, and never under the least Stripe takes (it would refuse it).
  const unitAmount = stripeAmount(request.amountCents, request.currency);
  if (unitAmount === null) throw new StripeError(`Stripe doesn't take this amount in ${request.currency.toUpperCase()}.`);
  const least = stripeMinimumCents(request.currency);
  if (least !== null && request.amountCents < least) throw new StripeError(`Stripe takes payments of at least ${(least / 100).toFixed(currencyDigits(request.currency))} ${request.currency.toUpperCase()}.`, { tooSmall: true });
  const every = request.recurring ?? null;
  if (every && (every.intervalCount < 1 || (every.interval === "year" ? every.intervalCount > 3 : every.intervalCount > 36))) {
    throw new StripeError("Stripe renews a subscription at most every 3 years.");
  }
  // 320 Free for these days first: the card is always asked for, and a subscription left without one ends with them.
  const trialDays = every?.trialDays ?? 0;
  // 298 Lowered for its first period: the line is what each period costs, and a coupon takes the rest off once.
  const after = every?.after && every.after.amountCents > request.amountCents ? every.after : null;
  const full = after ? stripeAmount(after.amountCents, request.currency) : unitAmount;
  if (full === null) throw new StripeError(`Stripe doesn't take this amount in ${request.currency.toUpperCase()}.`);
  const discount = after ? await firstPeriodDiscount(keys, { off: full - unitAmount, currency: request.currency, coupon: after.coupon, reference: request.reference, until: expiresAt, key: `${request.reference}-${now}-coupon`, trial: trialDays > 0 }, options) : null;
  // No coupon to be had: the lowered period is sold on its own, never renewed at a price Stripe's page doesn't show.
  const recurring = after && !discount ? null : every;
  const { status, json } = await openCheckoutSession(
    keys,
    {
      mode: recurring ? "subscription" : "payment",
      ...(request.embedded ? { ui_mode: "embedded", return_url: request.returnUrl } : { success_url: request.returnUrl, cancel_url: request.returnUrl }),
      client_reference_id: request.reference,
      ...(request.customerEmail ? { customer_email: request.customerEmail } : {}),
      expires_at: Math.floor(expiresAt.getTime() / 1000),
      metadata: { reference: request.reference },
      ...(request.ownCurrencyOnly ? { adaptive_pricing: { enabled: false } } : {}),
      // 291.4 A subscription keeps the reference too: each renewal's invoice is traced back to the payment that started it.
      ...(recurring
        ? {
            subscription_data: {
              metadata: { reference: request.reference },
              description: request.description.slice(0, 500),
              ...(trialDays > 0 ? { trial_period_days: trialDays, trial_settings: { end_behavior: { missing_payment_method: "cancel" } } } : {}),
            },
            ...(trialDays > 0 ? { payment_method_collection: "always" } : {}),
          }
        : { payment_intent_data: { metadata: { reference: request.reference }, description: request.description.slice(0, 500) } }),
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: request.currency.toLowerCase(),
            unit_amount: discount ? full : unitAmount,
            product_data: { name: request.description.slice(0, 250) || request.reference },
            ...(recurring ? { recurring: { interval: recurring.interval, interval_count: recurring.intervalCount } } : {}),
          },
        },
      ],
      ...(discount ? { discounts: [{ coupon: discount }] } : {}),
    },
    // 144 Its own key when embedded, so Stripe's page can follow at once if the form won't start.
    { ...options, idempotencyKey: `${request.reference}-${now}${request.embedded ? "-embedded" : ""}` },
  );
  const id = text(json?.id);
  const url = text(json?.url);
  const clientSecret = text(json?.client_secret);
  if (status >= 400 || !id || (request.embedded ? !clientSecret : !url)) {
    // 148 Under the least Stripe charges once converted to the account's currency (MAD 1.00 is about USD 0.10, under 0.50).
    const tooSmall = text(record(json?.error)?.code) === "amount_too_small";
    throw new StripeError(errorOf(json, "Stripe couldn't start the payment."), { tooSmall });
  }
  return { sessionId: id, url: request.embedded ? null : url, clientSecret: request.embedded ? clientSecret : null, expiresAt, ...(recurring && trialDays > 0 ? { trial: true } : {}) };
}

export interface StripePayment {
  paid: boolean;
  /** 320 Complete with nothing to pay: a subscription's free trial. Only a payment of ours that is one may take it for done. */
  nothingDue?: boolean;
  /** Our reference, as we gave it. */
  reference: string | null;
  amountCents: number | null;
  currency: string | null;
  /** The PaymentIntent, which a refund names. */
  paymentIntent: string | null;
  /** 291.4 A subscription's session: the subscription, its first invoice and the customer Stripe made; null for a single payment. */
  subscription?: string | null;
  invoice?: string | null;
  customer?: string | null;
}

/** A Checkout Session as Stripe has it (GET /v1/checkout/sessions/{id}). */
export async function getStripeSession(keys: StripeKeys, sessionId: string, options: Options = {}): Promise<StripePayment> {
  const { status, json } = await call(keys, "GET", `/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, undefined, options);
  if (status === 404) return { paid: false, reference: null, amountCents: null, currency: null, paymentIntent: null };
  if (status >= 400 || !json) throw new StripeError(errorOf(json, `Stripe answered HTTP ${status}.`));
  const intent = json.payment_intent;
  // 291.4 With Adaptive Pricing the customer pays in their own currency; what we asked for (the source currency) is under currency_conversion.
  const conversion = record(json.currency_conversion);
  const source = conversion && text(conversion.source_currency) ? conversion : null;
  const currency = text(source ? source.source_currency : json.currency)?.toUpperCase() ?? null;
  const total = source ? source.amount_total : json.amount_total;
  return {
    paid: json.payment_status === "paid" && json.status === "complete",
    ...(json.payment_status === "no_payment_required" && json.status === "complete" ? { nothingDue: true } : {}),
    reference: text(json.client_reference_id) ?? text(record(json.metadata)?.reference),
    // 132.32 Back from Stripe's units to cents.
    amountCents: typeof total === "number" && currency ? centsFromStripe(total, currency) : null,
    currency,
    paymentIntent: text(intent) ?? text(record(intent)?.id),
    subscription: text(json.subscription) ?? text(record(json.subscription)?.id),
    invoice: text(json.invoice) ?? text(record(json.invoice)?.id),
    customer: text(json.customer) ?? text(record(json.customer)?.id),
  };
}

/** Refunds part or all of a payment (POST /v1/refunds); returns Stripe's refund ID. */
export async function refundStripePayment(
  keys: StripeKeys,
  request: { paymentIntent: string; cents: number; key: string; /** 132.32 For Stripe's units; missing: cents. */ currency?: string },
  options: Options = {},
): Promise<{ reference: string }> {
  const amount = request.currency ? stripeAmount(request.cents, request.currency) : request.cents;
  if (amount === null) throw new StripeError("Stripe couldn't make the refund.");
  const { status, json } = await call(keys, "POST", "/v1/refunds", { payment_intent: request.paymentIntent, amount, reason: "requested_by_customer" }, { ...options, idempotencyKey: request.key });
  const id = text(json?.id);
  if (status >= 400 || !id || json?.status === "failed" || json?.status === "canceled") throw new StripeError(errorOf(json, "Stripe couldn't make the refund."));
  return { reference: id };
}

/** Whether Stripe accepts the key, with a call that changes nothing (GET /v1/balance); null when it couldn't be asked. */
export async function checkStripeKeys(keys: StripeKeys, options: Options = {}): Promise<boolean | null> {
  try {
    const { status } = await call(keys, "GET", "/v1/balance", undefined, options);
    if (status === 401) return false;
    // A restricted key without the balance permission is still a key Stripe knows.
    return status < 400 || status === 403 ? true : null;
  } catch (e) {
    if (e instanceof StripeError) return null;
    throw e;
  }
}

// 132.31 Webhooks: Stripe signs each one with the endpoint's signing secret.

/** Stripe's libraries accept a webhook signed up to 5 minutes ago (docs.stripe.com/webhooks/signature). */
export const STRIPE_SIGNATURE_TOLERANCE_SECONDS = 300;

/** The v1 signature: HMAC-SHA256, keyed with the whole signing secret, of "<timestamp>.<raw body>", in hex. */
export function stripeSignature(payload: string | Uint8Array, secret: string, timestamp: number): string {
  return createHmac("sha256", secret).update(`${timestamp}.`, "utf8").update(payload).digest("hex");
}

/** The Stripe-Signature header Stripe would send for this body (tests, and the dashboard's own check). */
export function stripeSignatureHeader(payload: string | Uint8Array, secret: string, timestamp: number): string {
  return `t=${timestamp},v1=${stripeSignature(payload, secret, timestamp)}`;
}

export type StripeSignatureCheck = { ok: true; timestamp: number } | { ok: false; reason: "no_header" | "no_timestamp" | "no_signature" | "mismatch" | "too_old" };

/**
 * Whether a webhook's Stripe-Signature header signs this raw body with this
 * secret, as Stripe's docs say to check it by hand: the header's `t` and
 * every `v1` (several while a rolled secret is still active; `v0` and any
 * other scheme ignored, so nothing downgrades it), the expected signature
 * compared in constant time with each, then the timestamp no older than the
 * tolerance. The body must be the bytes as they came: parsed and written
 * again, it no longer matches.
 */
export function verifyStripeSignature(
  payload: string | Uint8Array,
  header: string | null | undefined,
  secret: string,
  options: { now?: Date; toleranceSeconds?: number } = {},
): StripeSignatureCheck {
  if (!header) return { ok: false, reason: "no_header" };
  let timestamp: number | null = null;
  const signatures: string[] = [];
  for (const part of header.split(",")) {
    const at = part.indexOf("=");
    if (at < 1) continue;
    const key = part.slice(0, at).trim();
    const value = part.slice(at + 1).trim();
    if (key === "t" && timestamp === null && /^\d{1,12}$/.test(value)) timestamp = Number(value);
    else if (key === "v1" && /^[0-9a-f]{64}$/i.test(value)) signatures.push(value.toLowerCase());
  }
  if (timestamp === null) return { ok: false, reason: "no_timestamp" };
  if (signatures.length === 0) return { ok: false, reason: "no_signature" };
  const expected = Buffer.from(stripeSignature(payload, secret, timestamp), "utf8");
  const matches = signatures.some((signature) => {
    const given = Buffer.from(signature, "utf8");
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
  if (!matches) return { ok: false, reason: "mismatch" };
  const tolerance = options.toleranceSeconds ?? STRIPE_SIGNATURE_TOLERANCE_SECONDS;
  const age = Math.floor((options.now ?? new Date()).getTime() / 1000) - timestamp;
  if (tolerance > 0 && age > tolerance) return { ok: false, reason: "too_old" };
  return { ok: true, timestamp };
}

// 132.34 "Test connection": calls that change nothing (one creates a test payment and cancels it, test keys only).

/** How a check went: Stripe answered (with what), refused the key (401), or the key may not do this (403, a restricted key). */
export type StripeProbe<T> = { kind: "ok"; value: T } | { kind: "refused"; message: string } | { kind: "forbidden"; message: string } | { kind: "error"; status: number; message: string };

function probeOf<T>(status: number, json: Record<string, unknown> | null, value: (json: Record<string, unknown>) => T): StripeProbe<T> {
  if (status === 401) return { kind: "refused", message: errorOf(json, "Invalid API key.") };
  if (status === 403) return { kind: "forbidden", message: errorOf(json, "This key can't do this.") };
  if (status >= 400 || !json) return { kind: "error", status, message: errorOf(json, `Stripe answered HTTP ${status}.`) };
  return { kind: "ok", value: value(json) };
}

export interface StripeAccountInfo {
  id: string | null;
  /** The business's name as Stripe shows it, else the Dashboard's display name. */
  name: string | null;
  country: string | null;
  defaultCurrency: string | null;
  /** Whether Stripe lets the account take live payments yet (it needs the account activated). */
  chargesEnabled: boolean | null;
}

/** The account the key belongs to (GET /v1/account). Throws StripeError when Stripe can't be reached. */
export async function readStripeAccount(keys: StripeKeys, options: Options = {}): Promise<StripeProbe<StripeAccountInfo>> {
  const { status, json } = await call(keys, "GET", "/v1/account", undefined, options);
  return probeOf(status, json, (account) => {
    const profile = record(account.business_profile);
    const settings = record(record(account.settings)?.dashboard);
    return {
      id: text(account.id),
      name: text(profile?.name) ?? text(settings?.display_name),
      country: text(account.country),
      defaultCurrency: text(account.default_currency)?.toUpperCase() ?? null,
      chargesEnabled: typeof account.charges_enabled === "boolean" ? account.charges_enabled : null,
    };
  });
}

/** Whether the key may use Checkout Sessions, which every payment starts with (GET /v1/checkout/sessions?limit=1). */
export async function probeStripeCheckout(keys: StripeKeys, options: Options = {}): Promise<StripeProbe<true>> {
  const { status, json } = await call(keys, "GET", "/v1/checkout/sessions?limit=1", undefined, options);
  return probeOf(status, json, () => true as const);
}

export interface StripeWebhookEndpoint {
  url: string;
  /** "enabled" or "disabled". */
  status: string | null;
  /** The events it sends; ["*"] for all. */
  events: string[];
}

/**
 * 291.15 Whether a signed event came as Stripe's "Thin" payload (a
 * `v2.core.event`, offered beside "Snapshot" when an endpoint is added): it
 * says what happened and where to read it, never the payment itself, which
 * is what our endpoints read. Such an endpoint has to be added again with
 * Snapshot (docs.stripe.com/event-destinations).
 */
export function thinStripeEvent(event: Record<string, unknown>): boolean {
  return event.object === "v2.core.event";
}

/** 291.15 What a thin event is answered (400): Stripe shows it beside the event it couldn't deliver. */
export const THIN_EVENT_REFUSED = { error: "thin_payload", message: "This endpoint sends Thin events, which don't hold the payment. Add it again in Stripe with the payload style Snapshot." } as const;

/**
 * 298 Whether the key may make coupons in Stripe, which a coupon on a
 * renewing plan needs: a restricted key may not, or may only read them. Asks
 * for one without a discount (POST /v1/coupons), which Stripe refuses (400),
 * so nothing is made.
 */
export async function probeStripeCoupons(keys: StripeKeys, options: Options = {}): Promise<StripeProbe<true>> {
  const { status, json } = await call(keys, "POST", "/v1/coupons", { duration: "once" }, options);
  return status === 400 ? { kind: "ok", value: true } : probeOf(status, json, () => true as const);
}

/** The account's webhook endpoints in the key's mode (GET /v1/webhook_endpoints). */
export async function listStripeWebhookEndpoints(keys: StripeKeys, options: Options = {}): Promise<StripeProbe<StripeWebhookEndpoint[]>> {
  const { status, json } = await call(keys, "GET", "/v1/webhook_endpoints?limit=100", undefined, options);
  return probeOf(status, json, (list) =>
    (Array.isArray(list.data) ? list.data : []).flatMap((item) => {
      const endpoint = record(item);
      const url = text(endpoint?.url);
      if (!endpoint || !url) return [];
      const events = Array.isArray(endpoint.enabled_events) ? endpoint.enabled_events.filter((e): e is string => typeof e === "string") : [];
      return [{ url, status: text(endpoint.status), events }];
    }),
  );
}

/**
 * The optional test payment: a PaymentIntent of 0.50 USD (the least Stripe
 * charges in dollars), cancelled at once, so it shows in the Dashboard's test
 * payments as "Canceled". Test keys only: never with a live key.
 */
export async function stripeTestPayment(keys: StripeKeys, request: { key: string }, options: Options = {}): Promise<StripeProbe<{ id: string }>> {
  if (!stripeTestKey(keys.secretKey)) throw new Error("A test payment is made with test keys only.");
  const created = await call(
    keys,
    "POST",
    "/v1/payment_intents",
    {
      amount: 50,
      currency: "usd",
      payment_method_types: ["card"],
      description: "Yallapp connection test, cancelled at once",
      metadata: { purpose: "yallapp_connection_test" },
    },
    { ...options, idempotencyKey: `${request.key}-create` },
  );
  const id = text(created.json?.id);
  if (created.status >= 400 || !id) return probeOf(created.status >= 400 ? created.status : 502, created.json, () => ({ id: "" }));
  const cancelled = await call(keys, "POST", `/v1/payment_intents/${encodeURIComponent(id)}/cancel`, { cancellation_reason: "abandoned" }, { ...options, idempotencyKey: `${request.key}-cancel` });
  return probeOf(cancelled.status, cancelled.json, () => ({ id }));
}

// 155 Apple Pay and Google Pay in Stripe's card form: the payment page's domain registered in the account.

/** How one wallet stands on a registered domain: Stripe's `status`, and its words when it isn't active. */
export interface StripeWalletState {
  active: boolean;
  /** Stripe's `status_details.error_message`, keys cut out; null when active or Stripe gave none. */
  message: string | null;
}

/** A payment method domain as Stripe has it (docs.stripe.com/api/payment_method_domains/object). */
export interface StripeWalletDomain {
  id: string;
  domain: string;
  enabled: boolean;
  applePay: StripeWalletState;
  googlePay: StripeWalletState;
}

function walletState(value: unknown): StripeWalletState {
  const wallet = record(value);
  const message = text(record(wallet?.status_details)?.error_message);
  return { active: text(wallet?.status) === "active", message: message ? scrubStripeText(message).slice(0, 300) : null };
}

function walletDomainOf(json: Record<string, unknown>): StripeWalletDomain | null {
  const id = text(json.id);
  const domain = text(json.domain_name);
  if (!id || !domain) return null;
  return { id, domain, enabled: json.enabled !== false, applePay: walletState(json.apple_pay), googlePay: walletState(json.google_pay) };
}

/**
 * 155 Registers the payment page's domain for wallets in the account the
 * key belongs to, as Stripe asks for Elements and Embedded Checkout
 * (docs.stripe.com/payments/payment-methods/pmd-registration): Apple Pay and
 * Google Pay show in Stripe's form only on a domain registered in the
 * account that takes the payment, in each mode (test and live) apart.
 * Registered once: the domain is looked up first (GET
 * /v1/payment_method_domains?domain_name=…) and created only when the
 * account doesn't have it (POST /v1/payment_method_domains); one turned off
 * is turned on again, and one whose wallet isn't active yet is checked
 * again (…/validate), which is what Stripe asks after a fix. Stripe handles
 * Apple's merchant validation itself. Throws StripeError when Stripe can't
 * be reached.
 */
export async function registerStripeWalletDomain(keys: StripeKeys, domain: string, options: Options & { now?: Date } = {}): Promise<StripeProbe<StripeWalletDomain>> {
  const found = await call(keys, "GET", `/v1/payment_method_domains?domain_name=${encodeURIComponent(domain)}&limit=10`, undefined, options);
  const listed = probeOf(found.status, found.json, (list) =>
    (Array.isArray(list.data) ? list.data : []).flatMap((item) => {
      const one = record(item);
      const parsed = one ? walletDomainOf(one) : null;
      return parsed && parsed.domain.toLowerCase() === domain ? [parsed] : [];
    }),
  );
  if (listed.kind !== "ok") return listed;
  const known = listed.value.find((d) => d.enabled) ?? listed.value[0] ?? null;
  const read = (status: number, json: Record<string, unknown> | null): StripeProbe<StripeWalletDomain> => {
    const probe = probeOf(status, json, (one) => walletDomainOf(one));
    if (probe.kind !== "ok") return probe;
    return probe.value ? { kind: "ok", value: probe.value } : { kind: "error", status: 502, message: "Stripe answered without the domain." };
  };
  if (!known) {
    // One registration an hour per domain and mode, however many payments start at once.
    const hour = Math.floor((options.now ?? new Date()).getTime() / 3_600_000);
    const created = await call(keys, "POST", "/v1/payment_method_domains", { domain_name: domain, enabled: true }, { ...options, idempotencyKey: `yallapp-pmd-${domain}-${hour}` });
    return read(created.status, created.json);
  }
  if (!known.enabled) {
    const enabled = await call(keys, "POST", `/v1/payment_method_domains/${encodeURIComponent(known.id)}`, { enabled: true }, options);
    return read(enabled.status, enabled.json);
  }
  if (!known.applePay.active || !known.googlePay.active) {
    const validated = await call(keys, "POST", `/v1/payment_method_domains/${encodeURIComponent(known.id)}/validate`, {}, options);
    // A validation Stripe refuses still leaves the domain as it was.
    return validated.status < 400 ? read(validated.status, validated.json) : { kind: "ok", value: known };
  }
  return { kind: "ok", value: known };
}

// 188 Stripe's PaymentSheet in the apps: a PaymentIntent the app's native sheet confirms (card, Apple Pay, Google Pay).

export interface StripeIntentRequest {
  /** Our reference ("order-<id>"): the PaymentIntent's metadata, read back before anything is marked paid. */
  reference: string;
  amountCents: number;
  currency: string;
  /** One line about what is paid, on the receipt and in Stripe's Dashboard. */
  description: string;
  customerEmail: string | null;
  /** One PaymentIntent per order and payment: the same key answers with the same PaymentIntent (Stripe keeps a key 24 hours). */
  idempotencyKey: string;
}

/** A PaymentIntent as Stripe has it (docs.stripe.com/api/payment_intents/object). */
export interface StripeIntent {
  id: string;
  /** requires_payment_method, requires_confirmation, requires_action, processing, requires_capture, canceled or succeeded. */
  status: string;
  /** The secret the app's sheet confirms it with (never kept). */
  clientSecret: string | null;
  reference: string | null;
  /** In cents, back from Stripe's units (amount_received once paid, else amount). */
  amountCents: number | null;
  currency: string | null;
  livemode: boolean | null;
}

function intentOf(json: Record<string, unknown>): StripeIntent | null {
  const id = text(json.id);
  if (!id) return null;
  const currency = text(json.currency)?.toUpperCase() ?? null;
  const status = text(json.status) ?? "";
  const amount = status === "succeeded" && typeof json.amount_received === "number" ? json.amount_received : json.amount;
  return {
    id,
    status,
    clientSecret: text(json.client_secret),
    reference: text(record(json.metadata)?.reference),
    amountCents: typeof amount === "number" && currency ? centsFromStripe(amount, currency) : null,
    currency,
    livemode: typeof json.livemode === "boolean" ? json.livemode : null,
  };
}

/**
 * 188 Creates the PaymentIntent the app's PaymentSheet pays (POST
 * /v1/payment_intents): the order's amount and currency, our reference in
 * its metadata, the payment methods the account has on (cards, Apple Pay and
 * Google Pay among them) without redirects, which a native sheet can't
 * follow back. Same checks as a Checkout Session: Stripe's units, its least
 * amount.
 */
export async function createStripeIntent(keys: StripeKeys, request: StripeIntentRequest, options: Options = {}): Promise<StripeIntent> {
  const amount = stripeAmount(request.amountCents, request.currency);
  if (amount === null) throw new StripeError(`Stripe doesn't take this amount in ${request.currency.toUpperCase()}.`);
  const least = stripeMinimumCents(request.currency);
  if (least !== null && request.amountCents < least) throw new StripeError(`Stripe takes payments of at least ${(least / 100).toFixed(currencyDigits(request.currency))} ${request.currency.toUpperCase()}.`, { tooSmall: true });
  const { status, json } = await call(
    keys,
    "POST",
    "/v1/payment_intents",
    {
      amount,
      currency: request.currency.toLowerCase(),
      automatic_payment_methods: { enabled: true, allow_redirects: "never" },
      description: request.description.slice(0, 500),
      metadata: { reference: request.reference, source: "app_payment_sheet" },
      ...(request.customerEmail ? { receipt_email: request.customerEmail } : {}),
    },
    { ...options, idempotencyKey: request.idempotencyKey },
  );
  const intent = json && status < 400 ? intentOf(json) : null;
  if (!intent || !intent.clientSecret) {
    const tooSmall = text(record(json?.error)?.code) === "amount_too_small";
    throw new StripeError(errorOf(json, "Stripe couldn't start the payment."), { tooSmall });
  }
  return intent;
}

/** 188 A PaymentIntent read back (GET /v1/payment_intents/{id}); null when Stripe doesn't know it. */
export async function getStripeIntent(keys: StripeKeys, id: string, options: Options = {}): Promise<StripeIntent | null> {
  const { status, json } = await call(keys, "GET", `/v1/payment_intents/${encodeURIComponent(id)}`, undefined, options);
  if (status === 404) return null;
  if (status >= 400 || !json) throw new StripeError(errorOf(json, `Stripe answered HTTP ${status}.`));
  return intentOf(json);
}

/**
 * 188 Cancels a PaymentIntent no longer used (POST …/cancel), so it can't be
 * paid as well as the payment that replaces it. Returns it as Stripe has it
 * afterwards: a PaymentIntent already paid (or being paid) can't be
 * cancelled, and comes back as it is.
 */
export async function cancelStripeIntent(keys: StripeKeys, id: string, options: Options = {}): Promise<StripeIntent | null> {
  const { status, json } = await call(keys, "POST", `/v1/payment_intents/${encodeURIComponent(id)}/cancel`, { cancellation_reason: "abandoned" }, options);
  if (status < 400 && json) return intentOf(json);
  return getStripeIntent(keys, id, options);
}

/**
 * 188 Expires an open Checkout Session (POST …/expire) before the app's sheet
 * takes the payment, so the page's card form can't be paid as well. False
 * when it couldn't be expired (paid or expired already, or unknown): the
 * caller reads it back.
 */
export async function expireStripeSession(keys: StripeKeys, sessionId: string, options: Options = {}): Promise<boolean> {
  const { status } = await call(keys, "POST", `/v1/checkout/sessions/${encodeURIComponent(sessionId)}/expire`, {}, options);
  return status < 400;
}
