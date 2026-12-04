import type { BillingDetails } from "../billing/plan-payment";
import { isLifetimeEnd, periodEnd } from "../billing/periods";
import { shownOf, type Offer } from "../billing/prices";
import { newId, randomToken, sha256Hex } from "../crypto/tokens";
import type { DataStore } from "../data/store";
import type { Client, PlanPayment, User } from "../data/types";
import { startCheckout, type PaymentAccount, type ProviderUrls } from "../payments/provider";
import { ensureYallaCode } from "./codes";
import { BILLING_MONTHS } from "./prices";
import { productsOfItem, yallaItemName, type PaidYalla, type YallaBilling, type YallaCode, type YallaEntitlement, type YallaItem, type YallaProduct } from "./types";

/**
 * 238 Paying for Yalla LMS, the theme or both: by card on Yallapp's plan
 * gateway, as add-ons are (a `plan_payments` row with purpose "yalla", no
 * app and no plan, the item and its discount kept on it). Once the provider
 * confirms it (once: `payPlanPayment` takes a payment only once), each
 * product runs a year from the later of today and its end, and an account
 * without an app gets its own code.
 */

export const YALLA_MONTHS = 12;

/** 251 What a period is called on the provider's page and the receipt line. */
const PERIOD_NAME: Record<YallaBilling, string> = { year: "1 year", month: "1 month", once: "for good" };

export { YALLA_ITEM_NAMES } from "./types";

/** Records the payment and starts it on the provider's page; returns the page to send the client to. */
export async function startYallaPayment(deps: {
  store: DataStore;
  account: PaymentAccount;
  fetcher?: typeof fetch;
  urls?: ProviderUrls;
  now: Date;
  client: Client;
  user: User;
  paid: PaidYalla;
  offer: Pick<Offer, "charged" | "shown">;
  billingDetails: BillingDetails;
  ip: string;
  callbackUrls: (token: string) => { returnUrl: string; webhookUrl: string | null };
}): Promise<string> {
  const { client, user, account, offer, paid } = deps;
  if (offer.charged.cents <= 0) throw new Error("A free payment doesn't go to the provider");
  const token = randomToken(24);
  const payment: PlanPayment = {
    id: newId(),
    clientId: client.id,
    appId: null,
    plan: null,
    // 251 A month, a year, or 0 for good (as lifetime plans).
    months: BILLING_MONTHS[paid.billing ?? "year"],
    amountCents: offer.charged.cents,
    currency: offer.charged.currency,
    status: "pending",
    tokenHash: sha256Hex(token),
    paymentId: null,
    createdAt: deps.now,
    paidAt: null,
    paymentProvider: account.provider,
    providerRef: null,
    ...shownOf(offer),
    purpose: "yalla",
    yalla: paid,
  };
  const name = `${yallaItemName(paid.item, paid.products)} (${PERIOD_NAME[paid.billing ?? "year"]})`;
  const { returnUrl, webhookUrl } = deps.callbackUrls(token);
  const started = await startCheckout(
    account,
    {
      reference: `plan-${payment.id}`,
      amountCents: payment.amountCents,
      currency: payment.currency,
      description: name,
      lines: [{ id: `yalla-${paid.item}`, name, cents: payment.amountCents, category: "Subscription", digital: true }],
      customer: {
        id: `client-${client.id}`,
        name: user.name,
        email: user.email,
        phone: client.whatsapp.startsWith("+") ? client.whatsapp : `+${client.whatsapp}`,
        city: deps.billingDetails.city,
        address: deps.billingDetails.address,
        ip: deps.ip,
      },
      returnUrl,
      webhookUrl,
      iyzico: { conversationId: `plan-${payment.id}`, basketId: payment.id, shipping: false },
    },
    { fetcher: deps.fetcher, urls: deps.urls },
  );
  await deps.store.createPlanPayment({ ...payment, providerRef: started.providerRef.slice(0, 191) });
  return started.url;
}

export interface YallaApplied {
  entitlements: YallaEntitlement[];
  /** The account's own code (made now when it had none and has no app), else null. */
  code: YallaCode | null;
}

/**
 * Gives an account a year of each product of an item (251 or the item's
 * period: a month, or for good), from the later of today and that
 * product's end: a paid payment (`payment`) or the team's grant
 * (`grantedBy`). A payment already applied to a product (its
 * `lastPaymentId`) isn't applied again, so a replay changes nothing.
 */
export async function giveYallaYear(
  store: DataStore,
  input: { clientId: string; item: YallaItem; now: Date; encryptionKey: Buffer; payment?: Pick<PlanPayment, "id"> | null; grantedBy?: string | null; billing?: YallaBilling; products?: readonly YallaProduct[] },
): Promise<YallaApplied> {
  const { clientId, item, now } = input;
  const billing = input.billing ?? "year";
  const months = BILLING_MONTHS[billing];
  const current = await store.listYallaEntitlements({ clientId });
  const out: YallaEntitlement[] = [];
  const products = input.products?.length ? productsOfItem(item, input.products) : productsOfItem(item);
  for (const product of products) {
    const had = current.find((e) => e.product === product) ?? null;
    if (input.payment && had?.lastPaymentId === input.payment.id) {
      out.push(had);
      continue;
    }
    const next: YallaEntitlement = {
      id: had?.id ?? newId(),
      clientId,
      product: product as YallaProduct,
      activeUntil: periodEnd(had && had.activeUntil > now ? had.activeUntil : null, months, now),
      boughtAs: item === "bundle" ? "bundle" : "single",
      source: input.grantedBy ? "grant" : "purchase",
      // 251 Bought for good: nothing to renew, and no reminder.
      renew: isLifetimeEnd(periodEnd(had && had.activeUntil > now ? had.activeUntil : null, months, now)) ? false : input.grantedBy ? (had?.renew ?? false) : true,
      lastPaymentId: input.payment?.id ?? had?.lastPaymentId ?? null,
      grantedBy: input.grantedBy ?? null,
      remindedFor: null,
      createdAt: had?.createdAt ?? now,
      updatedAt: now,
    };
    await store.saveYallaEntitlement(next);
    out.push(next);
  }
  // One code per account: an account with an app uses its app's code; one without gets its own.
  const licenses = await store.listLicensesByClient(clientId);
  const code = licenses.length ? await store.getYallaCodeOfClient(clientId) : await ensureYallaCode(store, clientId, input.encryptionKey, now);
  return { entitlements: out, code };
}

/** A paid purpose-"yalla" payment: what it bought. */
export async function applyPaidYalla(store: DataStore, payment: PlanPayment, now: Date, encryptionKey: Buffer): Promise<YallaApplied> {
  if (payment.purpose !== "yalla" || !payment.yalla) throw new Error("This payment isn't for Yalla LMS & theme");
  return giveYallaYear(store, { clientId: payment.clientId, item: payment.yalla.item, now, encryptionKey, payment, billing: payment.yalla.billing ?? "year", products: payment.yalla.products });
}

/** The owner stops (or resumes) the yearly renewal of a product: it runs to its end either way. */
export async function setYallaRenewal(store: DataStore, clientId: string, product: YallaProduct, renew: boolean, now: Date): Promise<boolean> {
  const had = (await store.listYallaEntitlements({ clientId })).find((e) => e.product === product);
  // 251 Bought for good: there's no renewal to turn off or on.
  if (!had || had.renew === renew || isLifetimeEnd(had.activeUntil)) return false;
  await store.saveYallaEntitlement({ ...had, renew, updatedAt: now });
  return true;
}
