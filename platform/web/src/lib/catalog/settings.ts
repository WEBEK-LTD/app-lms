import { decrypt, encrypt } from "../crypto/encryption";
import type { DataStore } from "../data/store";
import {
  DEFAULT_CATALOG_SETTINGS,
  type App,
  type CatalogOrder,
  type CatalogSettings,
  type MarketplacePayment,
  type OwnIyzicoPayment,
  type OwnPayment,
} from "../data/types";
import type { IyzicoKeys } from "../payments/iyzico";
import type { PaymentAccount } from "../payments/provider";
import type { PayoutDetails } from "./marketplace";
import { yallappAccountFor } from "../settings/platform";
import { manualChoices } from "./manual";

export const paymentContext = (appId: string) => `app:payment:${appId}`;

export function catalogSettings(app: App): CatalogSettings {
  return { ...DEFAULT_CATALOG_SETTINGS, ...(app.catalogSettings ?? {}) };
}

/**
 * 19 Whether the app's payment page can take a card payment: Card payments
 * are set up with the owner's own keys (37 iyzico, Kashier, Fawaterk, Stripe or PayPal), or
 * it's a demo, whose payment page charges nothing (96.2 or bank transfer or
 * the owner's own method is offered). Products and paid courses
 * aren't offered for sale without it. 72 A shop that had joined the old
 * marketplace (selling through Yallapp's account) has no payments until it
 * adds its own account: Yallapp never takes payments for its clients' sales.
 */
export function paymentsSetUp(app: Pick<App, "catalogSettings" | "demo">): boolean {
  // 96.2 Or bank transfer, or the owner's own method.
  return isOwnPayment(app.catalogSettings?.payment) || manualChoices(app.catalogSettings?.manualPayments).length > 0 || app.demo === true;
}

export function encryptPaymentKeys(appId: string, apiKey: string, secretKey: string, sandbox: boolean, key: Buffer): OwnIyzicoPayment {
  return {
    provider: "iyzico",
    apiKeyEncrypted: encrypt(apiKey, key, paymentContext(appId)),
    secretKeyEncrypted: encrypt(secretKey, key, paymentContext(appId)),
    sandbox,
  };
}

/** 37 What the owner enters for their own account, per provider. */
export type OwnPaymentInput =
  | { provider: "iyzico"; apiKey: string; secretKey: string; sandbox: boolean }
  | { provider: "kashier"; merchantId: string; apiKey: string; secretKey: string; sandbox: boolean }
  | { provider: "fawaterk"; apiKey: string; sandbox: boolean }
  /** 96.1 A test key (sk_test_…) runs on Stripe's test data; 132.30 with its publishable key, 132.31 and the webhook's signing secret. */
  | { provider: "stripe"; secretKey: string; sandbox: boolean; publishableKey?: string | null; webhookSecret?: string | null; /** 188 Not a secret. */ applePayMerchantId?: string | null }
  | { provider: "paypal"; clientId: string; secret: string; sandbox: boolean };

/** 37 The client's own account with its keys encrypted (context `app:payment:<app id>`, as iyzico's always were). */
export function encryptOwnPayment(appId: string, input: OwnPaymentInput, key: Buffer): OwnPayment {
  return sealOwnPayment(paymentContext(appId), input, key);
}

/** 92.6 An own account's keys encrypted under `context` (an app's, or an agency's `agency:payment:<id>`). */
export function sealOwnPayment(context: string, input: OwnPaymentInput, key: Buffer): OwnPayment {
  const seal = (value: string) => encrypt(value, key, context);
  if (input.provider === "iyzico") return { provider: "iyzico", apiKeyEncrypted: seal(input.apiKey), secretKeyEncrypted: seal(input.secretKey), sandbox: input.sandbox };
  if (input.provider === "kashier") {
    return { provider: "kashier", merchantId: input.merchantId, apiKeyEncrypted: seal(input.apiKey), secretKeyEncrypted: seal(input.secretKey), sandbox: input.sandbox };
  }
  if (input.provider === "stripe") {
    return {
      provider: "stripe",
      secretKeyEncrypted: seal(input.secretKey),
      sandbox: input.sandbox,
      ...(input.publishableKey ? { publishableKey: input.publishableKey } : {}),
      ...(input.webhookSecret ? { webhookSecretEncrypted: seal(input.webhookSecret) } : {}),
      ...(input.applePayMerchantId ? { applePayMerchantId: input.applePayMerchantId } : {}),
    };
  }
  if (input.provider === "paypal") return { provider: "paypal", clientId: input.clientId, secretEncrypted: seal(input.secret), sandbox: input.sandbox };
  return { provider: "fawaterk", apiKeyEncrypted: seal(input.apiKey), sandbox: input.sandbox };
}

/** 37 Whether the payment settings are the client's own account (not selling through Yallapp's). */
export function isOwnPayment(payment: CatalogSettings["payment"] | undefined): payment is OwnPayment {
  return payment != null && payment.provider !== "yallapp";
}

/** 37 The client's own account with its keys decrypted (server only); null when they don't use their own account. */
export function ownPaymentAccount(app: App, key: Buffer): PaymentAccount | null {
  return openOwnPayment(catalogSettings(app).payment, paymentContext(app.id), key);
}

/** 92.6 An own account sealed under `context`, its keys decrypted (server only); null when there's none or it can't be opened. */
export function openOwnPayment(payment: CatalogSettings["payment"] | null | undefined, context: string, key: Buffer): PaymentAccount | null {
  if (!isOwnPayment(payment ?? undefined)) return null;
  const own = payment as OwnPayment;
  const open = (value: string) => decrypt(value, key, context);
  try {
    if (own.provider === "kashier") {
      return {
        provider: "kashier",
        keys: { merchantId: own.merchantId, apiKey: open(own.apiKeyEncrypted), secretKey: open(own.secretKeyEncrypted), sandbox: own.sandbox },
      };
    }
    if (own.provider === "fawaterk") return { provider: "fawaterk", keys: { apiKey: open(own.apiKeyEncrypted), sandbox: own.sandbox } };
    if (own.provider === "stripe") return { provider: "stripe", keys: { secretKey: open(own.secretKeyEncrypted), sandbox: own.sandbox } };
    if (own.provider === "paypal") return { provider: "paypal", keys: { clientId: own.clientId, secret: open(own.secretEncrypted), sandbox: own.sandbox } };
    return { provider: "iyzico", keys: { apiKey: open(own.apiKeyEncrypted), secretKey: open(own.secretKeyEncrypted), sandbox: own.sandbox } };
  } catch {
    return null;
  }
}

/**
 * 132 Everything saved for the client's own account, decrypted (server
 * only): what a field left empty on the payments page keeps, and what
 * "Test connection" tests when nothing new is typed. Null when there's none
 * (or it can't be opened).
 */
export function ownPaymentInput(app: App, key: Buffer): OwnPaymentInput | null {
  return openOwnPaymentInput(catalogSettings(app).payment, paymentContext(app.id), key);
}

/** 92.6 Everything saved for an own account sealed under `context`, decrypted (server only). */
export function openOwnPaymentInput(payment: CatalogSettings["payment"] | null | undefined, context: string, key: Buffer): OwnPaymentInput | null {
  const account = openOwnPayment(payment, context, key);
  if (!account || !isOwnPayment(payment ?? undefined)) return null;
  if (account.provider === "kashier") return { provider: "kashier", ...account.keys };
  if (account.provider === "fawaterk") return { provider: "fawaterk", ...account.keys };
  if (account.provider === "paypal") return { provider: "paypal", ...account.keys };
  if (account.provider === "iyzico") return { provider: "iyzico", ...account.keys };
  let webhookSecret: string | null = null;
  if (payment?.provider === "stripe" && payment.webhookSecretEncrypted) {
    try {
      webhookSecret = decrypt(payment.webhookSecretEncrypted, key, context);
    } catch {
      webhookSecret = null;
    }
  }
  return {
    provider: "stripe",
    ...account.keys,
    publishableKey: payment?.provider === "stripe" ? (payment.publishableKey ?? null) : null,
    webhookSecret,
    ...(payment?.provider === "stripe" && payment.applePayMerchantId ? { applePayMerchantId: payment.applePayMerchantId } : {}),
  };
}

/** The client's own iyzico keys, decrypted (server only); null when they don't use their own iyzico account. */
export function paymentKeys(app: App, key: Buffer): IyzicoKeys | null {
  const account = ownPaymentAccount(app, key);
  return account?.provider === "iyzico" ? account.keys : null;
}

/** 37 The payee's details for the team's transfers (Kashier or Fawaterk), encrypted like the keys. */
export function encryptPayout(appId: string, details: PayoutDetails, key: Buffer): string {
  return encrypt(JSON.stringify(details), key, paymentContext(appId));
}

/** 37 Who the team pays a marketplace shop's share to (Kashier or Fawaterk); null for iyzico, which pays the shop itself. */
export function payoutDetails(app: App, key: Buffer): PayoutDetails | null {
  const payment = catalogSettings(app).payment;
  if (payment?.provider !== "yallapp" || !payment.payoutEncrypted) return null;
  try {
    return JSON.parse(decrypt(payment.payoutEncrypted, key, paymentContext(app.id))) as PayoutDetails;
  } catch {
    return null;
  }
}

/** 37 The provider of Yallapp's account a marketplace shop joined with. */
export function marketplaceVia(payment: MarketplacePayment): PaymentAccount["provider"] {
  return payment.via ?? "iyzico";
}

/** Shipping for a subtotal: flat, free over the threshold, none for digital-only orders. */
export function shippingFor(settings: CatalogSettings, subtotalCents: number, physical: boolean): number {
  if (!physical) return 0;
  if (settings.freeShippingOverCents !== null && subtotalCents >= settings.freeShippingOverCents) return 0;
  return settings.shippingCents;
}

/** The number customers and the client see. */
export function orderNumber(order: Pick<CatalogOrder, "id">): string {
  return String(1000 + order.id);
}

/** How long a payment page link works. */
export const PAY_LINK_MINUTES = 60;

/** 289.16 How long a group order's link works: its members have a day to pay once their group completes. */
export const GROUP_PAY_LINK_MINUTES = 24 * 60;

export function payLinkExpired(order: Pick<CatalogOrder, "createdAt"> & Partial<Pick<CatalogOrder, "groupBuy">>, now: Date): boolean {
  return now.getTime() - order.createdAt.getTime() > (order.groupBuy ? GROUP_PAY_LINK_MINUTES : PAY_LINK_MINUTES) * 60_000;
}

export const ORDER_STATUS_LABELS: Record<CatalogOrder["status"], string> = {
  pending: "Waiting for payment",
  processing: "Paid",
  completed: "Completed",
  cancelled: "Cancelled",
  failed: "Payment failed",
  refunded: "Refunded",
};

export interface CheckoutAccount {
  /** 37 The merchant account and its provider. */
  account: PaymentAccount;
  /**
   * Set only for an order of the old marketplace, started before Phase 72
   * through Yallapp's account (subMerchantKey: iyzico only, empty
   * otherwise), to confirm, refund or release it. New payments never have one.
   */
  marketplace: { subMerchantKey: string; commissionPercent: number } | null;
}

/**
 * The account a shop's payments go to: always the shop's own; null when the
 * shop can't take payments. 72 Yallapp never collects payments for its
 * clients: a shop that had joined the old marketplace gets null until it
 * adds its own account.
 */
export async function checkoutAccount(_store: DataStore, app: App, key: Buffer): Promise<CheckoutAccount | null> {
  // 16 Demo apps never charge a card, whatever keys they have.
  if (app.demo) return null;
  const payment = catalogSettings(app).payment;
  if (!isOwnPayment(payment)) return null;
  const account = ownPaymentAccount(app, key);
  return account ? { account, marketplace: null } : null;
}

/** Yallapp's commission on an amount, rounded to the cent. */
export function commissionOf(cents: number, percent: number): number {
  return Math.round((cents * percent) / 100);
}

/**
 * The account an order was started with: Yallapp's for marketplace orders
 * (they carry a commission), else the shop's own. The shop may have switched
 * accounts since, so this follows the order, not the current settings.
 */
export async function accountForOrder(
  store: DataStore,
  app: App,
  order: Pick<CatalogOrder, "commissionCents" | "paymentProvider">,
  key: Buffer,
): Promise<CheckoutAccount | null> {
  if (app.demo) return null;
  // 37 The provider the payment started with (none recorded: iyzico).
  const provider = order.paymentProvider ?? "iyzico";
  if (order.commissionCents === null) {
    const account = ownPaymentAccount(app, key);
    return account && account.provider === provider ? { account, marketplace: null } : null;
  }
  const account = await yallappAccountFor(store, provider, key);
  const payment = catalogSettings(app).payment;
  return account ? { account, marketplace: payment?.provider === "yallapp" ? { subMerchantKey: payment.subMerchantKey, commissionPercent: 0 } : null } : null;
}
