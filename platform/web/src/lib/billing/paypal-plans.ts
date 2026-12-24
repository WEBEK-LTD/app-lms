import { sha256Hex } from "../crypto/tokens";
import type { DataStore } from "../data/store";
import type { PaymentAccount, ProviderUrls } from "../payments/provider";
import { createPaypalPlan, createPaypalProduct } from "../payments/paypal-subscriptions";
import { platformSetting } from "../settings/platform";

/**
 * 291.5 The PayPal billing plan for one item, period and price of Yallapp's
 * (a plan, an add-on): made through PayPal's API the first time it is sold
 * (a catalog product, then an active plan on it), then kept in the
 * `paypalPlans` setting and used again. A new price is another key, so a
 * new plan, 298 and so is a coupon's price for the first period; subscriptions
 * already running keep the plan they started on.
 * Both creates carry a PayPal-Request-Id made from the key, so two first
 * payments at once get the same product and plan from PayPal.
 */

/** Saved as the setting's author: no admin made these. */
const SAVED_BY = "payments";

/** The plan's key: the PayPal account (mode and client ID), the item, its months, currency and price, 298 and its first period's when it's lower. */
export function paypalPlanKey(account: Extract<PaymentAccount, { provider: "paypal" }>, item: { item: string; months: number; cents: number; firstCents?: number | null; currency: string }): string {
  const owner = `${account.keys.sandbox ? "sandbox" : "live"}:${sha256Hex(account.keys.clientId).slice(0, 12)}`;
  return `${owner}:${item.item}:${item.months}:${item.currency}:${item.cents}${item.firstCents ? `:first-${item.firstCents}` : ""}`.slice(0, 191);
}

/** The billing plan's ID for this item, period and price; made at PayPal (and kept) when there's none yet. */
export async function paypalPlanFor(
  store: DataStore,
  account: Extract<PaymentAccount, { provider: "paypal" }>,
  item: { item: string; name: string; months: number; cents: number; firstCents?: number | null; currency: string },
  options: { fetcher?: typeof fetch; urls?: ProviderUrls; now: Date },
): Promise<string> {
  const key = paypalPlanKey(account, item);
  const kept = (await platformSetting(store, "paypalPlans", { fresh: true }))?.value.plans[key];
  if (kept) return kept.planId;
  const request = { fetcher: options.fetcher, baseUrl: options.urls?.paypal };
  const id = sha256Hex(key).slice(0, 32);
  const productId = await createPaypalProduct(account.keys, { name: item.name, requestId: `yallapp-product-${id}` }, request);
  const planId = await createPaypalPlan(account.keys, { productId, name: item.name, months: item.months, cents: item.cents, firstCents: item.firstCents, currency: item.currency, requestId: `yallapp-plan-${id}` }, request);
  // Read again just before saving: another item's plan made meanwhile stays.
  const plans = (await platformSetting(store, "paypalPlans", { fresh: true }))?.value.plans ?? {};
  await store.setPlatformSetting("paypalPlans", { plans: { ...plans, [key]: { productId, planId, createdAt: options.now.toISOString() } } }, SAVED_BY, options.now);
  return planId;
}
