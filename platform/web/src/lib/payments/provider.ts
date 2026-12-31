import type { CatalogCurrency, PaymentProviderId, YallappLocalProviderId, YallappProviderId } from "../data/types";
import { PaymentError } from "./errors";
import { createFawaterkInvoice, getFawaterkInvoice, checkFawaterkKeys, type FawaterkKeys } from "./fawaterk";
import { checkIyzicoKeys, initializeCheckoutForm, retrieveCheckoutForm, type IyzicoKeys } from "./iyzico";
import { checkKashierKeys, createKashierSession, getKashierSessionPayment, type KashierKeys } from "./kashier";
import { checkPaypalKeys, confirmPaypalOrder, createPaypalOrder, PAYPAL_CURRENCIES, type PaypalKeys } from "./paypal";
import { checkStripeKeys, createStripeSession, getStripeIntent, getStripeSession, STRIPE_CURRENCIES, type StripeKeys } from "./stripe";
import { stripeRecurringOf } from "./stripe-subscriptions";
import { createPaypalSubscription, getPaypalSubscription, listPaypalPayments, paypalTook } from "./paypal-subscriptions";

/**
 * 37 One interface for the card payment providers: iyzico (Turkey), Kashier
 * and Fawaterk (Egypt); 96.1 Stripe and PayPal, for clients' own accounts. Every flow (plan payments, a shop's orders, events'
 * tickets, a restaurant's orders, donations) starts a checkout on the
 * provider's hosted page and confirms it afterwards by reading the payment
 * back from the provider with our own keys: a callback, redirect or webhook
 * is only a trigger. 47 Refunds: refund.ts.
 */

export type { PaymentProviderId, YallappLocalProviderId, YallappProviderId };

/** Every gateway a client can take payments with (their own account). */
export const PAYMENT_PROVIDERS: PaymentProviderId[] = ["iyzico", "kashier", "fawaterk", "stripe", "paypal"];

/** 96.1 The gateways Yallapp's own plans can be paid through; 291.3 with Stripe and PayPal, in dollars. */
export const YALLAPP_PROVIDERS: YallappProviderId[] = ["iyzico", "kashier", "fawaterk", "stripe", "paypal"];

/** 291.3 The local gateways among them: Kashier and Fawaterk (pounds), iyzico. */
export const YALLAPP_LOCAL_PROVIDERS: YallappLocalProviderId[] = ["iyzico", "kashier", "fawaterk"];

export const PROVIDER_NAME: Record<PaymentProviderId, string> = { iyzico: "iyzico", kashier: "Kashier", fawaterk: "Fawaterk", stripe: "Stripe", paypal: "PayPal" };

/**
 * The currencies each provider takes. iyzico: Turkish lira, dollars, euros.
 * Kashier: Egyptian pounds, dollars, euros. Fawaterk: Egyptian pounds and
 * the Gulf currencies its vendors enable. 96.1 Stripe: all of them. PayPal:
 * dollars and euros (it has no lira, pound, riyal or dirham). 135.4 Since
 * an app sells in any currency: Stripe takes nearly every one, PayPal its
 * 24; iyzico, Kashier and Fawaterk keep the ones above (their documented
 * lists), and a checkout never sends any other (checkout() refuses it).
 */
export const PROVIDER_CURRENCIES: Record<PaymentProviderId, CatalogCurrency[]> = {
  iyzico: ["TRY", "USD", "EUR"],
  kashier: ["EGP", "USD", "EUR"],
  fawaterk: ["EGP", "USD", "SAR", "AED", "EUR"],
  stripe: [...STRIPE_CURRENCIES],
  paypal: [...PAYPAL_CURRENCIES],
};

export function isPaymentProvider(value: unknown): value is PaymentProviderId {
  return typeof value === "string" && (PAYMENT_PROVIDERS as string[]).includes(value);
}

/** 96.1 One of the gateways for Yallapp's own plans. */
export function isYallappProvider(value: unknown): value is YallappProviderId {
  return typeof value === "string" && (YALLAPP_PROVIDERS as string[]).includes(value);
}

/** 291.3 One of Yallapp's local gateways (the billing setting's `planProvider`). */
export function isYallappLocalProvider(value: unknown): value is YallappLocalProviderId {
  return typeof value === "string" && (YALLAPP_LOCAL_PROVIDERS as string[]).includes(value);
}

export function providerTakes(provider: PaymentProviderId, currency: string): boolean {
  return (PROVIDER_CURRENCIES[provider] as string[]).includes(currency);
}

/** 296 iyzico's checkout is refused without the buyer's city and address; the others ask for what they need on their own page. */
export function needsBillingAddress(provider: PaymentProviderId): boolean {
  return provider === "iyzico";
}

/** 135.4 The currencies to name in a sentence: all of a short list; the first 8 and "+N" of a long one (Stripe's 150, PayPal's 24). */
export function takenCurrencies(provider: PaymentProviderId): string[] {
  const list = PROVIDER_CURRENCIES[provider];
  return list.length > 10 ? [...list.slice(0, 8), `+${list.length - 8}`] : [...list];
}

/** "EGP, USD or EUR"; "USD, EUR, GBP, … or +16" for a long list. */
export function currencyList(provider: PaymentProviderId): string {
  const list = takenCurrencies(provider);
  return list.length > 1 ? `${list.slice(0, -1).join(", ")} or ${list[list.length - 1]}` : list.join("");
}

/** A merchant account with its keys: a client's own, or Yallapp's. */
export type PaymentAccount =
  | { provider: "iyzico"; keys: IyzicoKeys }
  | { provider: "kashier"; keys: KashierKeys }
  | { provider: "fawaterk"; keys: FawaterkKeys }
  | { provider: "stripe"; keys: StripeKeys }
  | { provider: "paypal"; keys: PaypalKeys };

export function sandboxOf(account: PaymentAccount): boolean {
  return account.keys.sandbox;
}

/** Each provider's address in tests (fake servers); null or missing: the real one. */
export type ProviderUrls = Partial<Record<PaymentProviderId, string | null>>;

export interface ProviderOptions {
  fetcher?: typeof fetch;
  urls?: ProviderUrls;
}

export interface CheckoutLine {
  id: string;
  name: string;
  /** This line's total. */
  cents: number;
  category: string;
  digital: boolean;
  /** iyzico marketplace: the shop selling it, and its share of `cents`. */
  subMerchant?: { key: string; cents: number };
}

export interface CheckoutRequest {
  /** Ours, unique per payment: "plan-<id>", "order-<id>", "donation-<id>". */
  reference: string;
  amountCents: number;
  currency: CatalogCurrency;
  /** 325 Yallapp's own prices: Stripe's page shows and charges them in dollars, never in the client's own currency first. */
  ownCurrencyOnly?: boolean;
  /** One line about what is paid, for the provider's page. */
  description: string;
  /** They add up to `amountCents`. */
  lines: CheckoutLine[];
  customer: {
    /** Ours, e.g. "client-<id>". */
    id: string;
    name: string;
    email: string;
    /** E.164; null when not asked. */
    phone: string | null;
    city: string;
    /** Null: the city stands in. */
    address: string | null;
    ip: string;
  };
  /** iyzico posts its token here; Kashier, Fawaterk, Stripe and PayPal send the customer back here. */
  returnUrl: string;
  /** Kashier and Fawaterk post their webhook here; null for none (iyzico has no webhook). */
  webhookUrl: string | null;
  /** iyzico's own IDs, as before Phase 37, and whether a shipping address is sent. */
  iyzico: { conversationId: string; basketId: string; shipping: boolean };
  /** 49 When the provider's page should stop taking the payment (Kashier takes it); missing: the provider's default. */
  pageExpiresAt?: Date | null;
  /** 144 Stripe: its card form inside our payment page (Embedded Checkout) instead of its own page; the other providers ignore it. */
  stripeEmbedded?: boolean;
  /**
   * 291.4 Renewed by the gateway each `months` until stopped (Yallapp's own
   * plans and add-ons): Stripe as a subscription (1 to 36 months); 291.5
   * PayPal with the billing plan made for it (`paypalPlanId`, 1 or 12
   * months). The other gateways ignore it: their payment is a single one.
   * 298 `after`: what each later period costs when a coupon lowers this one
   * (PayPal's plan has both prices itself).
   */
  recurring?: { months: number; paypalPlanId?: string | null; after?: { amountCents: number; coupon: string } | null; /** 320 Stripe: free for these days first, `amountCents` charged when they're over. */ trialDays?: number | null } | null;
}

export interface StartedCheckout {
  /** The provider's payment page. */
  url: string;
  /** The provider's reference, kept on the payment to read it back: iyzico's token, Kashier's session, Fawaterk's invoice. */
  providerRef: string;
  /**
   * 49 When the provider's page stops taking the payment, as far as we know:
   * iyzico's token life, the expiry we gave Kashier; null for Fawaterk, whose
   * invoice takes no expiry to the minute.
   */
  expiresAt: Date | null;
  /** 144 Stripe's Embedded Checkout: the session's secret Stripe.js mounts the card form with (`url` is then where it ends). */
  stripeClientSecret?: string;
  /** 153 iyzico's Checkout Form for our own page (its `checkoutFormContent`), the same payment as `url`. */
  iyzicoFormContent?: string;
  /** 320 Whether the free trial asked for starts with it (Stripe); without it the amount is paid now. */
  trial?: boolean;
}

/** Starts a payment on the provider's page. Throws PaymentError when it can't start. */
export async function startCheckout(account: PaymentAccount, request: CheckoutRequest, options: ProviderOptions = {}): Promise<StartedCheckout> {
  const sum = request.lines.reduce((total, line) => total + line.cents, 0);
  if (sum !== request.amountCents || request.amountCents <= 0) throw new Error("The checkout lines don't add up to the amount");
  if (!providerTakes(account.provider, request.currency)) {
    throw new PaymentError(`${PROVIDER_NAME[account.provider]} doesn't take payments in ${request.currency}.`);
  }
  // 96.1 Stripe: a Checkout Session; PayPal: an order the customer approves. One line with the total (their pages show it).
  if (account.provider === "stripe") {
    const embedded = request.stripeEmbedded === true;
    const every = request.recurring ? stripeRecurringOf(request.recurring.months) : null;
    const { sessionId, url, clientSecret, expiresAt, trial } = await createStripeSession(
      account.keys,
      {
        reference: request.reference,
        amountCents: request.amountCents,
        currency: request.currency,
        ownCurrencyOnly: request.ownCurrencyOnly === true,
        description: request.description,
        customerEmail: request.customer.email || null,
        returnUrl: request.returnUrl,
        expiresAt: request.pageExpiresAt ?? null,
        embedded,
        // 291.4 A period Stripe renews: Checkout in subscription mode.
        recurring: every && { ...every, after: request.recurring?.after ?? null, trialDays: request.recurring?.trialDays ?? null },
      },
      { fetcher: options.fetcher, baseUrl: options.urls?.stripe },
    );
    if (embedded && clientSecret) return { url: request.returnUrl, providerRef: sessionId, expiresAt, stripeClientSecret: clientSecret };
    return { url: url!, providerRef: sessionId, expiresAt, ...(trial ? { trial } : {}) };
  }
  // 291.5 A month or a year PayPal renews: a subscription on the plan made for it, approved on PayPal's page.
  if (account.provider === "paypal" && request.recurring?.paypalPlanId) {
    const { subscriptionId, url } = await createPaypalSubscription(
      account.keys,
      { planId: request.recurring.paypalPlanId, reference: request.reference, email: request.customer.email || null, returnUrl: request.returnUrl },
      { fetcher: options.fetcher, baseUrl: options.urls?.paypal },
    );
    return { url, providerRef: subscriptionId, expiresAt: null };
  }
  if (account.provider === "paypal") {
    const { orderId, url } = await createPaypalOrder(
      account.keys,
      { reference: request.reference, amountCents: request.amountCents, currency: request.currency, description: request.description, returnUrl: request.returnUrl },
      { fetcher: options.fetcher, baseUrl: options.urls?.paypal },
    );
    // PayPal keeps an order the customer hasn't approved for three hours.
    return { url, providerRef: orderId, expiresAt: null };
  }
  const [first, ...rest] = request.customer.name.trim().split(/\s+/);
  const firstName = first || request.customer.name;
  const lastName = rest.join(" ") || firstName;
  if (account.provider === "kashier") {
    const { sessionId, sessionUrl } = await createKashierSession(
      account.keys,
      {
        // Kashier refuses an order reference it has seen: each attempt gets its own suffix.
        order: `${request.reference}-${Date.now().toString(36)}`,
        amountCents: request.amountCents,
        currency: request.currency,
        merchantRedirect: request.returnUrl,
        serverWebhook: request.webhookUrl,
        customer: { email: request.customer.email, reference: request.customer.id },
        description: request.description,
        expiresAt: request.pageExpiresAt ?? null,
      },
      { fetcher: options.fetcher, baseUrl: options.urls?.kashier },
    );
    return { url: sessionUrl, providerRef: sessionId, expiresAt: request.pageExpiresAt ?? null };
  }
  if (account.provider === "fawaterk") {
    const { invoiceId, url } = await createFawaterkInvoice(
      account.keys,
      {
        reference: request.reference,
        amountCents: request.amountCents,
        currency: request.currency,
        customer: { firstName, lastName, email: request.customer.email, phone: request.customer.phone, address: request.customer.address },
        items: request.lines.map((l) => ({ name: l.name, cents: l.cents })),
        successUrl: request.returnUrl,
        failUrl: request.returnUrl,
        pendingUrl: request.returnUrl,
        webhookUrl: request.webhookUrl,
      },
      { fetcher: options.fetcher, baseUrl: options.urls?.fawaterk },
    );
    return { url, providerRef: invoiceId, expiresAt: null };
  }
  const decimal = (cents: number) => (cents / 100).toFixed(2);
  const { customer } = request;
  // 168 iyzico needs a city: the address's last part when the order needed none typed (lib/catalog/payment.ts cityOptionalFor).
  const city = customer.city || customer.address?.split(/[,،]/).pop()?.trim() || "-";
  const address = { contactName: customer.name, city, country: "Turkey", address: customer.address ?? city };
  const price = decimal(request.amountCents);
  const startedAt = Date.now();
  const { token, paymentPageUrl, tokenExpireSeconds, formContent } = await initializeCheckoutForm(
    account.keys,
    {
      conversationId: request.iyzico.conversationId,
      price,
      paidPrice: price,
      currency: request.currency,
      basketId: request.iyzico.basketId,
      callbackUrl: request.returnUrl,
      buyer: {
        id: customer.id,
        name: firstName,
        surname: lastName,
        ...(customer.phone ? { gsmNumber: customer.phone } : {}),
        email: customer.email,
        // iyzico asks for a Turkish ID number; Yallapp doesn't collect it, so it sends this placeholder.
        identityNumber: "11111111111",
        registrationAddress: customer.address ?? city,
        ip: customer.ip,
        city,
        country: "Turkey",
      },
      billingAddress: address,
      ...(request.iyzico.shipping ? { shippingAddress: address } : {}),
      basketItems: request.lines.map((l) => ({
        id: l.id,
        name: l.name,
        category1: l.category,
        itemType: l.digital ? ("VIRTUAL" as const) : ("PHYSICAL" as const),
        price: decimal(l.cents),
        ...(l.subMerchant ? { subMerchantKey: l.subMerchant.key, subMerchantPrice: decimal(l.subMerchant.cents) } : {}),
      })),
    },
    { fetcher: options.fetcher, baseUrl: options.urls?.iyzico },
  );
  return {
    url: paymentPageUrl,
    providerRef: token,
    expiresAt: new Date(startedAt + (tokenExpireSeconds ?? 1800) * 1000),
    ...(formContent ? { iyzicoFormContent: formContent } : {}),
  };
}

/** What a payment should be: ours, for this amount and currency. */
export interface ExpectedPayment {
  reference: string;
  amountCents: number;
  currency: string;
  /** Kashier's session or Fawaterk's invoice to read back (from the trigger, or kept when the payment started). */
  providerRef: string | null;
  /** iyzico: the token its callback brought, and our IDs as sent. */
  iyzico?: { token: string; conversationId: string; basketId: string };
  /** 298 PayPal's subscriptions: when its first payment can have been taken, from its start to now. */
  between?: { from: Date; to: Date };
  /** 320 Stripe: the payment is a free trial, so its session is done with nothing to pay, and only as a subscription's. Any other payment has to be paid. */
  trial?: boolean;
}

export type Confirmation =
  | {
      paid: true;
      paymentId: string;
      transactionIds: string[];
      /** 291.4 Paid as the first period of a subscription the gateway renews: its ID, and Stripe's customer (for its billing page). */
      subscription?: { id: string; customer: string | null };
    }
  /** "unpaid": not (yet) paid; "mismatch": paid, but not this payment (another reference, amount or currency). */
  | { paid: false; reason: "unpaid" | "mismatch" };

/**
 * Reads the payment back from the provider and checks it is this one:
 * paid, our reference, the exact amount (iyzico: at least it, as its price
 * may include instalment interest) and the currency. Throws PaymentError
 * when the provider can't be asked.
 */
export async function confirmCheckout(account: PaymentAccount, expected: ExpectedPayment, options: ProviderOptions = {}): Promise<Confirmation> {
  if (account.provider === "kashier") {
    if (!expected.providerRef) return { paid: false, reason: "unpaid" };
    const payment = await getKashierSessionPayment(account.keys, expected.providerRef, { fetcher: options.fetcher, baseUrl: options.urls?.kashier });
    if (!payment.paid) return { paid: false, reason: "unpaid" };
    const ours = payment.merchantOrderId !== null && (payment.merchantOrderId === expected.reference || payment.merchantOrderId.startsWith(`${expected.reference}-`));
    if (!ours || payment.amountCents !== expected.amountCents || payment.currency?.toUpperCase() !== expected.currency) return { paid: false, reason: "mismatch" };
    return { paid: true, paymentId: (payment.transactionId ?? expected.providerRef).slice(0, 64), transactionIds: [] };
  }
  if (account.provider === "stripe") {
    if (!expected.providerRef) return { paid: false, reason: "unpaid" };
    // 188 The app's PaymentSheet: a PaymentIntent of ours, paid in full in this currency.
    if (expected.providerRef.startsWith("pi_")) {
      const intent = await getStripeIntent(account.keys, expected.providerRef, { fetcher: options.fetcher, baseUrl: options.urls?.stripe });
      if (!intent || intent.status !== "succeeded") return { paid: false, reason: "unpaid" };
      if (intent.reference !== expected.reference || intent.amountCents !== expected.amountCents || intent.currency !== expected.currency) return { paid: false, reason: "mismatch" };
      return { paid: true, paymentId: intent.id.slice(0, 64), transactionIds: [] };
    }
    const session = await getStripeSession(account.keys, expected.providerRef, { fetcher: options.fetcher, baseUrl: options.urls?.stripe });
    // 320 A free trial of ours: complete, nothing due, and a subscription that charges later.
    if (expected.trial && !session.subscription) return { paid: false, reason: "unpaid" };
    if (!session.paid && !(expected.trial && session.nothingDue)) return { paid: false, reason: "unpaid" };
    // 320 With nothing due there is no amount to compare, whatever total its session shows (what the plan costs is read from the subscription).
    const free = Boolean(expected.trial && session.nothingDue);
    if (session.reference !== expected.reference || (!free && session.amountCents !== expected.amountCents) || session.currency !== expected.currency) return { paid: false, reason: "mismatch" };
    // 291.4 A subscription's session: its first invoice is the payment (each renewal's invoice is another one).
    if (session.subscription) {
      return { paid: true, paymentId: (session.invoice ?? session.subscription).slice(0, 64), transactionIds: [], subscription: { id: session.subscription, customer: session.customer ?? null } };
    }
    return { paid: true, paymentId: (session.paymentIntent ?? expected.providerRef).slice(0, 64), transactionIds: [] };
  }
  // 291.5 A PayPal subscription (I-…): active, ours, and its first period paid at this amount.
  if (account.provider === "paypal" && expected.providerRef?.startsWith("I-")) {
    const request = { fetcher: options.fetcher, baseUrl: options.urls?.paypal };
    const subscription = await getPaypalSubscription(account.keys, expected.providerRef, request);
    if (!subscription || subscription.cyclesCompleted < 1 || subscription.lastPaymentCents === null) return { paid: false, reason: "unpaid" };
    let first: { amountCents: number | null; currency: string | null } = { amountCents: subscription.lastPaymentCents, currency: subscription.lastPaymentCurrency };
    // 298 Read for the first time once PayPal had charged another period (nothing of the first one reached us): after a coupon's, that one cost more.
    if (expected.between && subscription.cyclesCompleted > 1 && first.amountCents !== expected.amountCents) {
      first = (await listPaypalPayments(account.keys, subscription.id, expected.between, request)).find(paypalTook) ?? first;
    }
    if (subscription.reference !== expected.reference || first.amountCents !== expected.amountCents || first.currency !== expected.currency) return { paid: false, reason: "mismatch" };
    return { paid: true, paymentId: subscription.id.slice(0, 64), transactionIds: [], subscription: { id: subscription.id, customer: null } };
  }
  if (account.provider === "paypal") {
    if (!expected.providerRef) return { paid: false, reason: "unpaid" };
    // Captured here when the customer approved it: PayPal takes the money only now.
    const order = await confirmPaypalOrder(account.keys, expected.providerRef, { fetcher: options.fetcher, baseUrl: options.urls?.paypal });
    if (!order.paid) return { paid: false, reason: "unpaid" };
    if (order.reference !== expected.reference || order.amountCents !== expected.amountCents || order.currency !== expected.currency) return { paid: false, reason: "mismatch" };
    return { paid: true, paymentId: (order.captureId ?? expected.providerRef).slice(0, 64), transactionIds: [] };
  }
  if (account.provider === "fawaterk") {
    if (!expected.providerRef) return { paid: false, reason: "unpaid" };
    const invoice = await getFawaterkInvoice(account.keys, expected.providerRef, { fetcher: options.fetcher, baseUrl: options.urls?.fawaterk });
    if (!invoice.paid) return { paid: false, reason: "unpaid" };
    if (invoice.reference !== expected.reference || invoice.amountCents !== expected.amountCents || invoice.currency?.toUpperCase() !== expected.currency) {
      return { paid: false, reason: "mismatch" };
    }
    return { paid: true, paymentId: (invoice.invoiceId ?? expected.providerRef).slice(0, 64), transactionIds: [] };
  }
  if (!expected.iyzico) return { paid: false, reason: "unpaid" };
  const result = await retrieveCheckoutForm(
    account.keys,
    { token: expected.iyzico.token, conversationId: expected.iyzico.conversationId },
    { fetcher: options.fetcher, baseUrl: options.urls?.iyzico },
  );
  if (!result.paid || !result.paymentId) return { paid: false, reason: "unpaid" };
  if (result.basketId !== expected.iyzico.basketId || result.paidCents < expected.amountCents || (result.currency !== null && result.currency !== expected.currency)) {
    return { paid: false, reason: "mismatch" };
  }
  return { paid: true, paymentId: result.paymentId, transactionIds: result.transactionIds };
}

/** "Test connection": whether the provider accepts the keys, with a call that changes nothing. Null when it couldn't be asked. */
export async function checkAccount(account: PaymentAccount, options: ProviderOptions = {}): Promise<boolean | null> {
  if (account.provider === "kashier") return checkKashierKeys(account.keys, { fetcher: options.fetcher, baseUrl: options.urls?.kashier });
  if (account.provider === "fawaterk") return checkFawaterkKeys(account.keys, { fetcher: options.fetcher, baseUrl: options.urls?.fawaterk });
  if (account.provider === "stripe") return checkStripeKeys(account.keys, { fetcher: options.fetcher, baseUrl: options.urls?.stripe });
  if (account.provider === "paypal") return checkPaypalKeys(account.keys, { fetcher: options.fetcher, baseUrl: options.urls?.paypal });
  return checkIyzicoKeys(account.keys, { fetcher: options.fetcher, baseUrl: options.urls?.iyzico });
}

export { PaymentError };
