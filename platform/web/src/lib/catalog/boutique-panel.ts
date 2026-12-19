import type { DataStore } from "../data/store";
import type { App, CatalogCategory, CatalogCurrency, CatalogProduct, CatalogProductInput, CatalogVariant, Restaurant, RestaurantStaff, VendorRole } from "../data/types";
import { checkPhoto, savePhotoAsset } from "../market/photos";
import { boutiqueOrderView, boutiqueOrders, getBoutique, loadBoutiqueStatement, movePart, PART_STATUSES, type BoutiqueOrderView, type BoutiqueStatement, type MovePartResult } from "./boutiques";
import { parsePrice } from "./money";
import { orderNumber, catalogSettings } from "./settings";
import { allCombinations, parseVariants, variantsOf, VARIANT_LIMITS } from "./variants";

/**
 * 289 The vendors' web panel (/partner/{appId}) for a boutique in a store:
 * its orders (its own lines only, the customer's first name and city, its
 * part's status), its own products (name, description, prices, categories,
 * photos, sizes and colours with their stock), its month's statement (the
 * owner's numbers) and, for its owner, its staff. Every read and change
 * checks that the signed-in staff member's boutique owns the product or the
 * order's part; anything else is "not found".
 */

export type BoutiqueTab = "orders" | "products" | "statement" | "staff";

const ROLE_TABS: Record<VendorRole, BoutiqueTab[]> = {
  owner: ["orders", "products", "statement", "staff"],
  manager: ["orders", "products", "statement"],
  orders: ["orders", "products"],
  picker: ["orders"],
};

export function boutiqueTabsFor(role: VendorRole | undefined): BoutiqueTab[] {
  return ROLE_TABS[role ?? "manager"];
}

export function boutiqueCan(staff: Pick<RestaurantStaff, "role">, tab: BoutiqueTab): boolean {
  return boutiqueTabsFor(staff.role).includes(tab);
}

export interface BoutiquePanel {
  store: DataStore;
  app: App;
  staff: RestaurantStaff;
  vendor: Restaurant;
  currency: CatalogCurrency;
}

/** The signed-in staff member's boutique in a store app: null when the app isn't a store, or the boutique is gone or hidden. */
export async function boutiquePanelContext(store: DataStore, app: App, staff: RestaurantStaff): Promise<BoutiquePanel | null> {
  if (app.connector?.kind !== "catalog" || staff.appId !== app.id) return null;
  const vendor = await getBoutique(store, app.id, staff.restaurantId);
  if (!vendor || !vendor.active) return null;
  return { store, app, staff, vendor, currency: catalogSettings(app).currency };
}

// Orders

export type BoutiqueOrderFilter = "open" | "done" | "all";

/** Its orders, newest first: "open" (new or preparing or shipped), "done" (delivered or cancelled) or all; the last 100. */
export async function boutiquePanelOrders(ctx: BoutiquePanel, filter: BoutiqueOrderFilter): Promise<BoutiqueOrderView[]> {
  const orders = await boutiqueOrders(ctx.store, ctx.app.id, { vendorId: ctx.vendor.id, max: 2000 });
  const views = orders.map((o) => boutiqueOrderView(o, ctx.vendor.id, orderNumber(o))).filter((v): v is BoutiqueOrderView => v !== null);
  const open = (v: BoutiqueOrderView) => v.status === "new" || v.status === "preparing" || v.status === "shipped";
  return views.filter((v) => filter === "all" || (filter === "open" ? open(v) : !open(v))).slice(0, 100);
}

/** Moves its own part of an order (new → preparing → shipped → delivered; cancelled before shipped). */
export async function moveBoutiquePart(ctx: BoutiquePanel, orderId: number, to: string, now: Date): Promise<MovePartResult> {
  const status = PART_STATUSES.find((s) => s === to);
  if (!status) return { ok: false, error: "not_allowed" };
  return movePart(ctx.store, ctx.app.id, orderId, ctx.vendor.id, status, now);
}

export function boutiquePanelStatement(ctx: BoutiquePanel, from: Date, to: Date): Promise<BoutiqueStatement> {
  return loadBoutiqueStatement(ctx.store, ctx.app.id, ctx.vendor.id, from, to);
}

// Products

export const BOUTIQUE_PRODUCT_LIMITS = { name: 120, description: 5000, photos: 6, perPage: 30 } as const;

/** Whether this product is the boutique's own (every product action checks it). */
export function ownsProduct(ctx: Pick<BoutiquePanel, "app" | "vendor">, p: Pick<CatalogProduct, "appId" | "vendorId"> | null | undefined): p is CatalogProduct {
  return !!p && p.appId === ctx.app.id && p.vendorId === ctx.vendor.id;
}

export async function boutiqueProductList(ctx: BoutiquePanel, input: { q: string; page: number }): Promise<{ items: CatalogProduct[]; total: number; perPage: number }> {
  const q = input.q.trim().toLocaleLowerCase("tr");
  const own = (await ctx.store.listCatalogProducts(ctx.app.id)).filter((p) => ownsProduct(ctx, p));
  const hits = own
    .filter((p) => !q || p.name.toLocaleLowerCase("tr").includes(q) || (p.sku ?? "").toLocaleLowerCase("tr").includes(q))
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime() || b.id - a.id);
  const perPage = BOUTIQUE_PRODUCT_LIMITS.perPage;
  const page = Math.max(1, input.page);
  return { items: hits.slice((page - 1) * perPage, page * perPage), total: hits.length, perPage };
}

/** One of its products; null for another boutique's, the store's own, or none. */
export async function boutiqueProduct(ctx: BoutiquePanel, id: number): Promise<CatalogProduct | null> {
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  const p = await ctx.store.getCatalogProduct(ctx.app.id, id);
  return ownsProduct(ctx, p) ? p : null;
}

/** The store's categories the boutique may put its products in. */
export async function boutiqueCategories(ctx: Pick<BoutiquePanel, "store" | "app">): Promise<CatalogCategory[]> {
  return (await ctx.store.listCatalogCategories(ctx.app.id)).sort((a, b) => a.position - b.position || a.id - b.id);
}

/** The product's sizes and colours as the panel edits them (its first two variations); `editable` false when the owner gave it more. */
export function sizesAndColours(p: Pick<CatalogProduct, "variants"> | null): { sizes: string[]; colours: string[]; sizeName: string | null; colourName: string | null; editable: boolean } {
  const v = p ? variantsOf(p) : null;
  if (!v) return { sizes: [], colours: [], sizeName: null, colourName: null, editable: true };
  return { sizes: v.attributes[0]?.values ?? [], colours: v.attributes[1]?.values ?? [], sizeName: v.attributes[0]?.name ?? null, colourName: v.attributes[1]?.name ?? null, editable: v.attributes.length <= 2 };
}

/** "S, M, L" → ["S", "M", "L"] (each once, in order). */
export function valuesOf(text: string): string[] {
  return [...new Set(text.split(/[,،\n]/).map((x) => x.replace(/\s+/g, " ").trim().slice(0, VARIANT_LIMITS.name)).filter(Boolean))];
}

/** The key of a combination's stock field: its values joined. */
export function comboKey(values: readonly string[]): string {
  return values.join("|");
}

export interface BoutiqueProductForm {
  name: string;
  description: string;
  price: string;
  salePrice: string;
  categoryIds: string[];
  active: boolean;
  /** The product's stock without sizes or colours; "" not counted. */
  stock: string;
  sizes: string;
  colours: string;
  /** Each combination's stock by `comboKey`; a new combination starts at 0. */
  comboStock: Record<string, string>;
  /** The names the new variations take (the panel's words for Size and Colour). */
  sizeName: string;
  colourName: string;
  removePhotos: string[];
}

export type SaveProductResult = { ok: true; id: number } | { ok: false; error: string };

const wholeStock = (raw: string | undefined): number | null | undefined => {
  const text = (raw ?? "").trim();
  if (text === "") return null;
  const n = Number(text);
  return Number.isInteger(n) && n >= 0 && n <= 1_000_000 ? n : undefined;
};

/**
 * Adds a product (sold by this boutique) or changes one of its own. Another
 * boutique's product, or the store's own, is "not found", as a missing one.
 */
export async function saveBoutiqueProduct(ctx: BoutiquePanel, id: number | null, form: BoutiqueProductForm, photos: Uint8Array[], now: Date): Promise<SaveProductResult> {
  const existing = id === null ? null : await boutiqueProduct(ctx, id);
  if (id !== null && !existing) return { ok: false, error: "Product not found." };
  const name = form.name.replace(/\s+/g, " ").trim().slice(0, BOUTIQUE_PRODUCT_LIMITS.name);
  if (!name) return { ok: false, error: "Enter the product's name." };
  const description = form.description.trim().slice(0, BOUTIQUE_PRODUCT_LIMITS.description);
  const priceCents = parsePrice(form.price, ctx.currency);
  if (priceCents === null || priceCents <= 0) return { ok: false, error: "Enter the price like 450 or 450.50." };
  let salePriceCents: number | null = null;
  if (form.salePrice.trim()) {
    salePriceCents = parsePrice(form.salePrice, ctx.currency);
    if (salePriceCents === null || salePriceCents <= 0 || salePriceCents >= priceCents) return { ok: false, error: "The sale price must be lower than the price." };
  }
  const known = new Set((await boutiqueCategories(ctx)).map((c) => c.id));
  const categoryIds = [...new Set(form.categoryIds.map(Number))].filter((n) => known.has(n));

  // Sizes and colours, each combination with its stock.
  const current = sizesAndColours(existing);
  let variants = existing ? (variantsOf(existing) ?? null) : null;
  let stock: number | null;
  if (current.editable) {
    const attributes = [
      { name: current.sizeName ?? form.sizeName, values: valuesOf(form.sizes) },
      { name: current.colourName ?? form.colourName, values: valuesOf(form.colours) },
    ].filter((a) => a.values.length > 0);
    if (attributes.length === 0) variants = null;
    else {
      const before = new Map((variants?.items ?? []).map((i) => [comboKey(i.values), i]));
      const items: Partial<CatalogVariant>[] = [];
      for (const values of allCombinations(attributes)) {
        const key = comboKey(values);
        const old = before.get(key);
        const count = key in form.comboStock ? wholeStock(form.comboStock[key]) : (old?.stock ?? 0);
        if (count === undefined) return { ok: false, error: "Enter each size and colour's stock as a whole number." };
        items.push({ id: old?.id, values, priceCents: old?.priceCents ?? null, salePriceCents: old?.salePriceCents ?? null, stock: count, sku: old?.sku ?? null, active: old?.active ?? true });
      }
      const parsed = parseVariants(JSON.stringify({ attributes, items }));
      if (!parsed.ok) return { ok: false, error: parsed.message };
      variants = parsed.variants;
    }
  } else if (variants) {
    // The owner's variations (more than two): only each combination's stock changes here.
    const items: CatalogVariant[] = [];
    for (const i of variants.items) {
      const key = comboKey(i.values);
      const count = key in form.comboStock ? wholeStock(form.comboStock[key]) : i.stock;
      if (count === undefined) return { ok: false, error: "Enter each size and colour's stock as a whole number." };
      items.push({ ...i, stock: count });
    }
    variants = { ...variants, items };
  }
  if (variants) stock = existing?.stock ?? null;
  else {
    const read = wholeStock(form.stock);
    if (read === undefined) return { ok: false, error: "Enter the stock as a whole number, or leave it empty." };
    stock = read;
  }

  // Photos: those kept, then the new ones.
  const remove = new Set(form.removePhotos);
  const kept = (existing?.imageAssetIds ?? []).filter((a) => !remove.has(a));
  if (kept.length + photos.length > BOUTIQUE_PRODUCT_LIMITS.photos) return { ok: false, error: `A product can have up to ${BOUTIQUE_PRODUCT_LIMITS.photos} photos.` };
  const checked = [];
  for (const data of photos) {
    const check = checkPhoto(data);
    if (!check.ok) return { ok: false, error: check.error };
    checked.push({ data, type: check.type });
  }
  const imageAssetIds = [...kept];
  for (const p of checked) imageAssetIds.push(await savePhotoAsset(ctx.store, ctx.app.clientId, p.data, p.type, now));

  const fields = { name, description, priceCents, salePriceCents, categoryIds, imageAssetIds, stock, variants, active: form.active };
  if (existing) {
    await ctx.store.updateCatalogProduct(ctx.app.id, existing.id, { ...fields, vendorId: ctx.vendor.id, sample: false }, now);
    return { ok: true, id: existing.id };
  }
  const input: CatalogProductInput = { appId: ctx.app.id, ...fields, digital: false, featured: false, sku: null, optionGroups: null, vendorId: ctx.vendor.id };
  const made = await ctx.store.createCatalogProduct(input, now);
  return { ok: true, id: made.id };
}

/** Removes one of its own products; false for any other. */
export async function deleteBoutiqueProduct(ctx: BoutiquePanel, id: number): Promise<boolean> {
  const p = await boutiqueProduct(ctx, id);
  if (!p) return false;
  await ctx.store.deleteCatalogProduct(ctx.app.id, p.id);
  return true;
}

/** Each combination's stock fields in a form: "stock:<values>" → value. */
export function comboStockOf(entries: Iterable<[string, FormDataEntryValue]>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of entries) if (k.startsWith("stock:") && typeof v === "string") out[k.slice(6)] = v;
  return out;
}
