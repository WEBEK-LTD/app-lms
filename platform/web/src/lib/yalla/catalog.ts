import type { DataStore } from "../data/store";
import type { PluginRelease } from "../data/types";
import { compareVersions } from "../semver";
import { platformSetting } from "../settings/platform";
import { yallaItemsOnSale } from "./offer";
import { yallaBillingOf, yallaBundleOf, yallaPricesOf, yallaSitesOf } from "./prices";
import { YALLA_ITEMS, YALLA_PRODUCTS, type YallaBilling, type YallaItem, type YallaItemPrice, type YallaProduct, type YallaProductsSetting } from "./types";

/**
 * 251 What Yalla LMS & theme sells right now, from the team's setting and
 * the published releases: the prices, each item's period, the bundle's
 * products, how many sites each product may be on per code, each
 * product's newest release, and the items on sale.
 */
export interface YallaCatalog {
  setting: YallaProductsSetting | null;
  prices: Record<YallaItem, YallaItemPrice>;
  billing: Record<YallaItem, YallaBilling>;
  bundle: YallaProduct[];
  sites: Record<YallaProduct, number>;
  latest: Partial<Record<YallaProduct, PluginRelease>>;
  items: YallaItem[];
}

/** The newest published release of a product (by version number), or null. */
export function latestOf(releases: readonly PluginRelease[], product: YallaProduct): PluginRelease | null {
  return releases.filter((r) => r.published && r.product === product).sort((a, b) => compareVersions(b.version, a.version))[0] ?? null;
}

export function catalogOf(setting: YallaProductsSetting | null | undefined, releases: readonly PluginRelease[]): YallaCatalog {
  const bundle = yallaBundleOf(setting);
  const latest: Partial<Record<YallaProduct, PluginRelease>> = {};
  for (const p of YALLA_PRODUCTS) {
    const r = latestOf(releases, p);
    if (r) latest[p] = r;
  }
  const prices = yallaPricesOf(setting);
  return {
    setting: setting ?? null,
    prices,
    billing: Object.fromEntries(YALLA_ITEMS.map((i) => [i, yallaBillingOf(setting, i)])) as Record<YallaItem, YallaBilling>,
    bundle,
    sites: Object.fromEntries(YALLA_PRODUCTS.map((p) => [p, yallaSitesOf(setting, p)])) as Record<YallaProduct, number>,
    latest,
    items: yallaItemsOnSale(YALLA_PRODUCTS.filter((p) => latest[p]), bundle, YALLA_PRODUCTS.filter((p) => prices[p].usdCents > 0)),
  };
}

export async function yallaCatalog(store: DataStore, options: { fresh?: boolean } = {}): Promise<YallaCatalog> {
  const [setting, releases] = await Promise.all([platformSetting(store, "yallaProducts", options), store.listReleases()]);
  return catalogOf(setting?.value, releases);
}
