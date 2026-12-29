import { catalogSettings } from "../catalog/settings";
import type { DataStore } from "../data/store";
import type { App } from "../data/types";
import { withServedNames } from "./french";
import { unchanged } from "./rows";
import { priceFor, type EntryDeps } from "./entries";
import { BEAUTY_PRODUCT_NAMES, demoTranslations } from "./product-names";
import { BEAUTY_CATEGORIES, BEAUTY_COMMERCE, BEAUTY_COUPON, BEAUTY_CURRENCY, BEAUTY_FLASH_SALE, BEAUTY_PRODUCTS, beautyCategoriesOf, beautyDetails, beautyVariants } from "./beauty";
import type { BeautyPhotoName } from "./shop-photos";

/**
 * 209 Velours's entries (lib/demo/beauty.ts): its main categories and
 * their sub-categories by name (each named in Arabic and Turkish too, the
 * skin types and the brands among them), its products by SKU in their
 * sub-category, main category, skin types and brand, their photos the
 * platform's, their shades with the stock of each, their details
 * (ingredients, how to use, facts, genuine, expiry, swatches). The demo's
 * are updated in place and what is no longer in the demo is removed; an
 * app started from the demo gets them as samples, only added (lib/samples/demo.ts).
 */
export async function demoBeautyProducts(deps: EntryDeps, app: App): Promise<void> {
  const { store, now } = deps;
  const marked = deps.sample ? { sample: true as const } : {};
  const currency = catalogSettings(app).currency;
  const money = (cents: number) => priceFor(deps, cents, BEAUTY_CURRENCY, currency);
  const categories = await store.listCatalogCategories(app.id);
  const categoryIds = new Map<string, number>();
  const wanted = new Set<string>();
  for (const main of BEAUTY_CATEGORIES) {
    wanted.add(main.name);
    const found = categories.find((c) => c.name === main.name);
    const mainId = found ? found.id : (await store.createCatalogCategory({ appId: app.id, name: main.name, names: withServedNames(main.name, main.names, !deps.sample), now, ...marked })).id;
    if (found && found.parentId) await store.setCatalogCategoryParent(app.id, found.id, null);
    categoryIds.set(main.name, mainId);
    for (const sub of main.subs) {
      wanted.add(sub.name);
      const had = categories.find((c) => c.name === sub.name);
      const subId = had ? had.id : (await store.createCatalogCategory({ appId: app.id, name: sub.name, names: withServedNames(sub.name, sub.names, !deps.sample), parentId: mainId, now, ...marked })).id;
      if (had && had.parentId !== mainId) await store.setCatalogCategoryParent(app.id, had.id, mainId);
      categoryIds.set(sub.name, subId);
    }
  }
  if (!deps.sample) for (const c of categories) if (!wanted.has(c.name)) await store.deleteCatalogCategory(app.id, c.id, now);
  const products = await store.listCatalogProducts(app.id);
  // Each photo saved once, however many products show it.
  const photos = new Map<string, Promise<string>>();
  const photo = (name: BeautyPhotoName) => {
    if (!photos.has(name)) photos.set(name, deps.picture(`bt-${name}`, "product"));
    return photos.get(name)!;
  };
  // Created last to first, so the newest-first lists show them in the demo's order.
  for (const [i, seed] of [...BEAUTY_PRODUCTS].reverse().entries()) {
    const priceCents = money(seed.priceCents);
    const sale = seed.salePriceCents === null ? null : money(seed.salePriceCents);
    const input = {
      appId: app.id,
      name: seed.name,
      description: seed.description,
      priceCents,
      salePriceCents: sale !== null && sale < priceCents ? sale : null,
      // Its main category and sub-category, its skin types and its brand.
      categoryIds: beautyCategoriesOf(seed).map((name) => categoryIds.get(name)!),
      imageAssetIds: await Promise.all(seed.photos.map(photo)),
      stock: seed.shades ? null : 10 + ((BEAUTY_PRODUCTS.indexOf(seed) * 7) % 30),
      digital: false,
      // The ready-made routines (the home's routine card lists them).
      featured: seed.featured,
      active: true,
      sku: deps.sample ? null : seed.sku,
      // Its shades, each with its own stock.
      variants: beautyVariants(seed, BEAUTY_PRODUCTS.indexOf(seed)),
      optionGroups: null,
      addon: false,
      addonFor: null,
      // Its facts, ingredients, how to use it, genuine, its expiry and its shades' colours.
      details: beautyDetails(seed),
      // 224 Its name in Arabic and Turkish too.
      translations: demoTranslations(!deps.sample, BEAUTY_PRODUCT_NAMES, seed.sku, { variants: beautyVariants(seed, BEAUTY_PRODUCTS.indexOf(seed)), details: beautyDetails(seed) }),
      ...marked,
    };
    if (deps.sample) {
      await store.createCatalogProduct(input, new Date(now.getTime() - (BEAUTY_PRODUCTS.length - 1 - i) * 60_000));
      continue;
    }
    const found = products.find((x) => x.sku === seed.sku);
    // A refresh leaves alone a product already as the demo has it.
    if (found && !unchanged(found, input)) await store.updateCatalogProduct(app.id, found.id, input, now);
    if (!found) await store.createCatalogProduct(input, now);
  }
  if (deps.sample) return;
  const skus = new Set(BEAUTY_PRODUCTS.map((x) => x.sku));
  for (const x of products) if (!x.sku || !skus.has(x.sku)) await store.deleteCatalogProduct(app.id, x.id);
}

/**
 * 295.10 The demo, and a project started from Velours (its template, or the
 * demo on /start), get "Complete the look", as looks C and D show it on a
 * product's page ("Complete the routine", "Wear it with"); a shop with a
 * choice of its own keeps it.
 */
export async function beautyPartsForSamples(deps: Pick<EntryDeps, "store" | "now">, app: App): Promise<void> {
  if (app.catalogSettings?.fashion) return;
  await deps.store.updateApp(app.id, { catalogSettings: { ...catalogSettings(app), fashion: structuredClone(BEAUTY_COMMERCE.fashion) } }, deps.now);
}

/** 209 Velours's commerce on the demo: the flash deals (a few products a share off, ending in hours) and its code shown in the app. */
export async function demoBeautyCommerce(deps: EntryDeps, app: App): Promise<void> {
  const { store, now } = deps;
  await beautyPartsForSamples(deps, app);
  await refreshBeautySale(store, app, now);
  if (!(await store.getCatalogCouponByCode(app.id, BEAUTY_COUPON.code))) {
    await store.createCatalogCoupon({ appId: app.id, code: BEAUTY_COUPON.code, kind: "percent", value: BEAUTY_COUPON.percent, minOrderCents: BEAUTY_COUPON.minOrderCents, endsAt: null, maxUses: null, active: true, createdAt: now, startsAt: null, public: true });
  }
}

/** 209 Velours's flash deals from now, for a little over a day (made again by the daily job, lib/demo/cleanup.ts), its units sold back to the demo's own. */
export async function refreshBeautySale(store: DataStore, app: Pick<App, "id">, now: Date): Promise<void> {
  const products = await store.listCatalogProducts(app.id);
  const ids = products.filter((x) => x.sku !== null && (BEAUTY_FLASH_SALE.skus as readonly string[]).includes(x.sku)).map((x) => x.id);
  const endsAt = new Date(now.getTime() + BEAUTY_FLASH_SALE.hours * 3_600_000);
  const sale = (await store.listFlashSales(app.id)).find((f) => f.title === BEAUTY_FLASH_SALE.title);
  const terms = { productIds: ids, categoryId: null, discount: { kind: "percent" as const, percent: BEAUTY_FLASH_SALE.percent }, startsAt: now, endsAt, limit: BEAUTY_FLASH_SALE.limit, platformCode: null, active: true, titles: { ...BEAUTY_FLASH_SALE.titles } };
  const made = sale ?? (await store.createFlashSale({ appId: app.id, title: BEAUTY_FLASH_SALE.title, ...terms, createdAt: now, updatedAt: now }));
  await store.updateFlashSale(app.id, made.id, { ...terms, sold: BEAUTY_FLASH_SALE.sold, updatedAt: now });
}
