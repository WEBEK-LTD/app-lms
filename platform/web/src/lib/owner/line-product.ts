import type { DashT } from "@/i18n/dashboard";
import type { Lang } from "@/i18n/config";
import { formatDate } from "@/i18n/format";
import { assetUrl } from "../assets";
import { detailsOf } from "../catalog/details";
import { dimensionsLine, makeDaysLine } from "../catalog/product-details";
import { productDescriptionIn, translatedInfo, translatedSpec, wordIn } from "../catalog/product-langs";
import type { DataStore } from "../data/store";
import type { CatalogCurrency, CatalogOrder, CatalogOrderLine, CatalogProduct } from "../data/types";
import { linkFor, yallappLinkBase } from "../links/table";
import { specLabel } from "../selling/specs";
import { money } from "./sales";

/**
 * 306 The product of an order's line in Yallapp Business, in full, as the
 * owner asked ("these are clients' money, don't shorten it"): its pictures,
 * its link (the one the app's Share button sends), its description and
 * everything the shop wrote about it, each under its name in the person's
 * language. Only on an order's own page (a list carries the line's picture).
 * What was ordered (the name, the choices, the price) stays the line's, as
 * it was then; the product is as it is today, and missing once deleted.
 */

export interface LineProducts {
  /** The products of the lines, by ID. */
  products: Map<number, CatalogProduct>;
  /** The shop's categories and its boutiques, by ID. */
  categories: Map<number, string>;
  vendors: Map<number, string>;
}

export async function lineProducts(store: DataStore, appId: string, orders: CatalogOrder[], lang: Lang): Promise<LineProducts> {
  const lines = orders.flatMap((o) => o.lines);
  // 113.1 A bundle's line names a bundle, not a product.
  const ids = [...new Set(lines.filter((l) => !l.bundle).map((l) => l.productId))];
  const [products, categories] = await Promise.all([
    Promise.all(ids.map((id) => store.getCatalogProduct(appId, id))),
    ids.length ? store.listCatalogCategories(appId) : [],
  ]);
  const own = products.filter((p): p is CatalogProduct => p !== null && p.appId === appId);
  const vendorIds = [...new Set([...lines.map((l) => l.vendorId), ...own.map((p) => p.vendorId)].filter((id): id is number => typeof id === "number"))];
  const vendors = await Promise.all(vendorIds.map((id) => store.getRestaurant(appId, id)));
  return {
    products: new Map(own.map((p) => [p.id, p])),
    categories: new Map(categories.map((c) => [c.id, c.names?.[lang]?.trim() || c.name])),
    vendors: new Map(vendors.flatMap((v) => (v ? [[v.id, v.name] as const] : []))),
  };
}

const clean = (value: string | null | undefined): string | null => value?.trim() || null;

/** The age it is for: whole years as years, else months. */
function agesLine(ages: { min: number; max: number | null }, t: DashT): string {
  const years = ages.min % 12 === 0 && (ages.max === null || ages.max % 12 === 0) && (ages.min > 0 || ages.max !== null);
  const n = (months: number) => String(years ? months / 12 : months);
  const range = ages.max === null ? `${n(ages.min)}+` : `${n(ages.min)}–${n(ages.max)}`;
  return t(years ? "owner.productYears" : "owner.productMonths", { range });
}

/** "2027-06" as a month of the person's calendar. */
function monthLine(value: string, lang: Lang): string {
  const at = new Date(`${value}-01T00:00:00Z`);
  return Number.isNaN(at.getTime()) ? value : formatDate(lang, at, { month: "long", year: "numeric", timeZone: "UTC" });
}

/** `OrderLine.product`; null for a line without one (a bundle, a product deleted since). */
export function lineProductJson(
  ctx: { t: DashT; lang: Lang; baseUrl: string },
  appId: string,
  currency: CatalogCurrency,
  line: CatalogOrderLine,
  found: LineProducts,
) {
  const { t, lang } = ctx;
  const product = line.bundle ? undefined : found.products.get(line.productId);
  const vendorId = line.vendorId ?? product?.vendorId ?? null;
  const details: { label: string; value: string }[] = [];
  const add = (label: string, value: string | null | undefined) => {
    const text = clean(value);
    if (text && !details.some((d) => d.label === label && d.value === text)) details.push({ label, value: text });
  };
  if (line.bundle) {
    for (const c of line.bundle.courses) add(t("owner.productCourse"), c.title);
    return { id: line.productId, url: null, sku: null, images: line.imageAssetId ? [assetUrl(line.imageAssetId)] : [], description: null, details, info: [] };
  }
  if (!product) return null;

  const variant = line.variantId ? (product.variants?.items.find((v) => v.id === line.variantId) ?? null) : null;
  // The choices as named attributes ("Size: L"), when they are still the product's; the line keeps its own words.
  if (variant) (product.variants?.attributes ?? []).forEach((a, i) => add(wordIn(product, lang, a.name), variant.values[i] ? wordIn(product, lang, variant.values[i]!) : null));
  const sku = clean(variant?.sku) ?? clean(product.sku);
  add(t("owner.productSku"), sku);
  add(t("owner.productCategory"), product.categoryIds.flatMap((id) => found.categories.get(id) ?? []).join(lang === "ar" ? "، " : ", "));
  add(t("owner.productBrand"), product.brand);
  add(t("owner.productShop"), vendorId !== null ? found.vendors.get(vendorId) : null);

  const price = variant?.priceCents ?? product.priceCents;
  const sale = variant && variant.priceCents !== null ? variant.salePriceCents : product.salePriceCents;
  add(t("owner.productPriceNow"), money(sale ?? price, currency).formatted);
  if (sale !== null && sale < price) add(t("owner.productPriceBefore"), money(price, currency).formatted);
  const stock = variant ? variant.stock : product.stock;
  if (stock !== null) add(t("owner.productStock"), String(stock));

  const weight = line.weightGrams ?? product.weightGrams ?? null;
  if (weight) add(t("owner.productWeight"), weight >= 1000 ? t("owner.productKg", { n: String(Math.round(weight / 10) / 100) }) : t("owner.productGrams", { n: String(weight) }));
  add(t("owner.productSize"), dimensionsLine(product.dimensions, lang));
  add(t("owner.productMade"), makeDaysLine(product.makeDays, lang));
  const more = detailsOf(product.details);
  const kept = more ? translatedInfo(product, lang, more) : null;
  for (const f of kept?.facts ?? []) add(wordIn(product, lang, f.name), wordIn(product, lang, f.value));
  for (const s of product.specs ?? []) add(specLabel(s, lang), translatedSpec(product, lang, s).value);
  if (kept?.expiry) add(t("shopTypes.detailsExpiry"), monthLine(kept.expiry, lang));
  if (kept?.ageMonths) add(t("owner.productAges"), agesLine(kept.ageMonths, t));
  add(t("shopTypes.detailsBadges"), (kept?.badges ?? []).map((b) => t(`shopTypes.detailsBadge_${b}`)).join(lang === "ar" ? "، " : ", "));

  const pictures = [...new Set([line.imageAssetId, ...product.imageAssetIds].filter((id): id is string => Boolean(id)))];
  return {
    id: product.id,
    url: linkFor(yallappLinkBase(ctx.baseUrl, appId), "product", product.id),
    sku,
    images: pictures.map(assetUrl),
    description: clean(productDescriptionIn(product, lang)),
    details,
    info: (kept?.info ?? []).map((i) => ({ title: t(`shopTypes.detailsInfo_${i.kind}`), text: i.text })),
  };
}
