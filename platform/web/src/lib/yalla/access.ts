import { currentPlanId } from "../billing/plan-change";
import type { DataStore } from "../data/store";
import type { Client, License } from "../data/types";
import { effectivePlans, plansForApp } from "../entitlements";
import { licenseState } from "../license/status";
import { hasFeature, type Plan, type PlanInfo } from "../plans";
import { platformSetting } from "../settings/platform";
import { planYallaDiscount } from "./prices";
import { YALLA_PRODUCTS, type YallaCode, type YallaEntitlement, type YallaProduct } from "./types";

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

/** A licence's own Yalla products: from its plan, else from an add-on; only while the licence is active. */
export async function includedByLicense(
  store: DataStore,
  client: Pick<Client, "status">,
  license: License,
  plans: Record<Plan, PlanInfo>,
  now: Date,
): Promise<Partial<Record<YallaProduct, IncludedBy>>> {
  if (licenseState(client, license, now) !== "active") return {};
  const withAddons = await plansForApp(store, plans, license, now);
  const id = currentPlanId(license, now);
  const out: Partial<Record<YallaProduct, IncludedBy>> = {};
  for (const product of YALLA_PRODUCTS) {
    if (hasFeature(plans[id] ?? null, product)) out[product] = { source: "plan", until: license.expiresAt, license };
    else if (hasFeature(withAddons[id] ?? null, product)) out[product] = { source: "addon", until: license.expiresAt, license };
  }
  return out;
}

/** The account's bought products still running; nothing while its code is suspended or the account is. */
export function ownedOf(entitlements: readonly YallaEntitlement[], code: Pick<YallaCode, "status"> | null, client: Pick<Client, "status">, now: Date): Partial<Record<YallaProduct, YallaEntitlement>> {
  if (client.status === "suspended" || code?.status === "suspended") return {};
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
  /** The best discount of the account's active plans (0 without one). */
  discountPercent: number;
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
  let discountPercent = 0;
  let activePlan = false;
  for (const license of licenses) {
    if (licenseState(client, license, now) !== "active") continue;
    activePlan = true;
    discountPercent = Math.max(discountPercent, planYallaDiscount(products?.value, currentPlanId(license, now)));
    const own = await includedByLicense(store, client, license, plans, now);
    for (const product of YALLA_PRODUCTS) {
      const by = own[product];
      // A plan wins over an add-on; between two of a kind, the one that runs longer.
      const had = included[product];
      if (by && (!had || (had.source === "addon" && by.source === "plan") || (had.source === by.source && by.until > had.until))) included[product] = by;
    }
  }
  return { code, entitlements, owned: ownedOf(entitlements, code, client, now), included, discountPercent, activePlan };
}
