import { currentPlanId } from "../billing/plan-change";
import type { DataStore } from "../data/store";
import type { Client, License } from "../data/types";
import { appPlanFrom, effectivePlans } from "../entitlements";
import { licenseState } from "../license/status";
import { hasFeature, type Plan, type PlanInfo } from "../plans";
import { platformSetting } from "../settings/platform";
import { planIncludedProducts, yallaItemDiscount } from "./rules";
import { isYallaProduct, YALLA_ITEMS, YALLA_PRODUCTS, type YallaCode, type YallaEntitlement, type YallaItem, type YallaProduct, type YallaProductsSetting } from "./types";

/**
 * 238 What an account has of Yalla LMS and the theme: what it bought (until
 * when), what its apps' plans include (Business has both) or an add-on gives,
 * and the discount its plan gives on the rest.
 */

export type YallaSource = "plan" | "addon" | "purchase";

export interface YallaHolding {
  source: YallaSource;
  until: Date;
}

export interface IncludedBy {
  source: "plan" | "addon";
  until: Date;
  license: License;
}

/**
 * A licence's own Yalla products: 251 what its plan includes by the rule
 * table (lib/yalla/rules.ts: 238's features until the team saves a rule),
 * else what an add-on gives; only while the licence is active.
 */
export async function includedByLicense(
  store: DataStore,
  client: Pick<Client, "status">,
  license: License,
  plans: Record<Plan, PlanInfo>,
  now: Date,
  setting?: YallaProductsSetting | null,
): Promise<Partial<Record<YallaProduct, IncludedBy>>> {
  if (licenseState(client, license, now) !== "active") return {};
  const products = setting === undefined ? (await platformSetting(store, "yallaProducts"))?.value : setting;
  const id = currentPlanId(license, now);
  const byPlan = planIncludedProducts(products, plans, id);
  // An add-on's own Yalla products: the plan's are taken out first, so a plan the rule says doesn't include one never counts as an add-on.
  const base = plans[id];
  const withAddons = base ? await appPlanFrom(store, { ...plans, [id]: { ...base, features: base.features.filter((f) => !isYallaProduct(f)) } }, license, now) : null;
  const out: Partial<Record<YallaProduct, IncludedBy>> = {};
  for (const product of YALLA_PRODUCTS) {
    if (byPlan.includes(product)) out[product] = { source: "plan", until: license.expiresAt, license };
    else if (hasFeature(withAddons, product)) out[product] = { source: "addon", until: license.expiresAt, license };
  }
  return out;
}

/** The account's bought products still running; nothing while its code is suspended or the account is. */
export function ownedOf(entitlements: readonly YallaEntitlement[], code: Pick<YallaCode, "status"> | null, client: Pick<Client, "status">, now: Date): Partial<Record<YallaProduct, YallaEntitlement>> {
  if (client.status === "suspended" || (code && code.status !== "active")) return {};
  const out: Partial<Record<YallaProduct, YallaEntitlement>> = {};
  for (const e of entitlements) if (e.activeUntil.getTime() > now.getTime()) out[e.product] = e;
  return out;
}

export interface AccountYalla {
  code: YallaCode | null;
  entitlements: YallaEntitlement[];
  /** Bought and running. */
  owned: Partial<Record<YallaProduct, YallaEntitlement>>;
  /** Included by one of the account's active plans (or an add-on). */
  included: Partial<Record<YallaProduct, IncludedBy>>;
  /** The best discount of the account's active plans (0 without one): 251 the best of `discounts`. */
  discountPercent: number;
  /** 251 Each item's best discount of the account's active plans, by the rule table (0 without one). */
  discounts: Record<YallaItem, number>;
  /** Whether the account has an active plan at all. */
  activePlan: boolean;
}

/** Everything about one account, for its dashboard page, the offer and the licence answers. */
export async function accountYalla(store: DataStore, client: Client, now: Date): Promise<AccountYalla> {
  const [code, entitlements, licenses, plans, products] = await Promise.all([
    store.getYallaCodeOfClient(client.id),
    store.listYallaEntitlements({ clientId: client.id }),
    store.listLicensesByClient(client.id),
    effectivePlans(store),
    platformSetting(store, "yallaProducts"),
  ]);
  const included: Partial<Record<YallaProduct, IncludedBy>> = {};
  const discounts = Object.fromEntries(YALLA_ITEMS.map((i) => [i, 0])) as Record<YallaItem, number>;
  let activePlan = false;
  for (const license of licenses) {
    if (licenseState(client, license, now) !== "active") continue;
    activePlan = true;
    const id = currentPlanId(license, now);
    for (const item of YALLA_ITEMS) discounts[item] = Math.max(discounts[item], yallaItemDiscount(products?.value, id, item));
    const own = await includedByLicense(store, client, license, plans, now, products?.value ?? null);
    for (const product of YALLA_PRODUCTS) {
      const by = own[product];
      // A plan wins over an add-on; between two of a kind, the one that runs longer.
      const had = included[product];
      if (by && (!had || (had.source === "addon" && by.source === "plan") || (had.source === by.source && by.until > had.until))) included[product] = by;
    }
  }
  const discountPercent = Math.max(0, ...Object.values(discounts));
  return { code, entitlements, owned: ownedOf(entitlements, code, client, now), included, discountPercent, discounts, activePlan };
}

/** 251 Whether an account has (or had) any of Yalla LMS, Yalla Exams or the theme of its own: its code or a purchase. */
export async function hasYallaWithoutApp(store: DataStore, clientId: string): Promise<boolean> {
  const [code, entitlements] = await Promise.all([store.getYallaCodeOfClient(clientId), store.listYallaEntitlements({ clientId, limit: 1 })]);
  return code !== null || entitlements.length > 0;
}
