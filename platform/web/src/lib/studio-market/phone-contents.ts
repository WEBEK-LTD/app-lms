import type { Pickable, PickableCommerce, PickableEntry, ScreenRow, ScreenRows } from "../hosted/pages/pickable";
import type { ProductPage } from "../hosted/pages/product-page";
import { STUDIO_BOUTIQUE_COUNT, STUDIO_PRODUCT_TYPES, type ItemSource, type ItemsQuery, type StudioNode, type StudioPage } from "../pages/types";
import { listCount, listKey, samplesInOrder, specCounts } from "../studio/list-entries";
import { plainScreenTakes, type PlainRows, type PlainScreen } from "../studio/plain-screens";

/**
 * 295.9 What the market's phones show in a template's lists, sales and
 * screens: a template of Yallapp's its demo's own content (recorded in
 * demo-contents/, from the demo's app), a designer's the shared samples.
 * Given once for a page of phones, by whose content it is and language
 * (phones.ts), and only what its phones draw (`contentFor`). Light and
 * without a clock: the browser works out when a sale ends and the day a
 * school's news came (`phonePickable`).
 */

/** An entry without what follows the clock; `daysAgo`, the day it came (a school's news, whose badge is its date). */
export type PhoneEntry = Omit<PickableEntry, "sale"> & { sale?: { was: string; now: string; percentOff: number }; daysAgo?: number };
type PhoneRow = PhoneEntry & Pick<ScreenRow, "icon">;

type OfShop = "sizeChart" | "deliverySlots" | "tradeIn" | "pcBuilder" | "listingFilter" | "boutiques" | "specCounts";
const OF_SHOP: readonly OfShop[] = ["sizeChart", "deliverySlots", "tradeIn", "pcBuilder", "listingFilter", "boutiques", "specCounts"];

export interface PhoneContent extends Pick<PickableCommerce, OfShop> {
  items: Partial<Record<ItemSource, PhoneEntry[]>>;
  /** What each list the pages have gives, by what it asks (`Pickable.lists`). */
  lists?: Partial<Record<string, string[]>>;
  categories?: Pickable["categories"];
  rows?: Partial<Record<ScreenRows, PhoneRow[]>>;
  sales?: Omit<PickableCommerce["flashSales"][number], "startsAt" | "endsAt">[];
  coupons?: Pick<PickableCommerce["coupons"][number], "code" | "percentOff" | "amountOff">[];
  /** 295.10 The product its product pages open on, as the app's own page of it says. */
  productPage?: ProductPage;
  /** 295.13 A sample of each of its pages' screens that hold only the person's own (screen-samples/). */
  screens?: Pickable["screens"];
}

/** A page a phone draws; around one of the app's screens, what it shows of it: the canvas's drawing of it, or `plain`. */
export interface PhonePage {
  page: StudioPage;
  drawn?: boolean;
  plain?: PlainScreen | null;
}

const PRODUCT_TYPES = new Set<string>(STUDIO_PRODUCT_TYPES);
const isRows = (from: PlainRows): from is ScreenRows => from === "dishes" || from === "rooms" || from === "flights" || from === "teachers" || from === "parts";

/** A list's entries: the content's own answer; without one (the shared samples, a design changed since), what it asks as far as the entries tell. */
function answer(content: PhoneContent, source: ItemSource, query: Partial<ItemsQuery> | null | undefined): PhoneEntry[] {
  const all = content.items[source] ?? [];
  const known = content.lists?.[listKey(source, query)];
  if (known) return known.flatMap((id) => all.find((e) => e.id === id) ?? []);
  const asked = query?.ids?.length ? all.filter((e) => query.ids!.includes(e.id)) : query?.on_sale ? all.filter((e) => e.sale) : all;
  return samplesInOrder((asked.length ? asked : all) as PickableEntry[], query?.sort) as PhoneEntry[];
}

/**
 * Of a content, what these pages draw and nothing else, so a page of phones
 * carries no more than it shows: the entries of its lists with their
 * answers, the first categories, the sale with its products. The canvas
 * draws the pages the same with it (tests/unit/phase295-market-phones.test.ts).
 */
export function contentFor(content: PhoneContent, pages: readonly PhonePage[]): PhoneContent {
  const products = content.items.products ?? [];
  const specced = products.filter((e) => e.specs?.length);
  const kept = new Map<ItemSource, Set<string>>();
  const withSpecs = new Set<string>();
  const keep = (source: ItemSource, entries: readonly PhoneEntry[], specs = false) => {
    if (!kept.has(source)) kept.set(source, new Set());
    for (const e of entries) {
      kept.get(source)!.add(e.id);
      if (specs) withSpecs.add(e.id);
    }
  };
  const lists: Partial<Record<string, string[]>> = {};
  const list = (source: ItemSource, query: Partial<ItemsQuery> | null, count: number) => {
    const shown = answer(content, source, query).slice(0, count);
    if (!shown.length) return;
    keep(source, shown);
    const key = listKey(source, query);
    if ((lists[key]?.length ?? 0) < shown.length) lists[key] = shown.map((e) => e.id);
  };
  /** How much of each source's categories: the names of the first, with their photos, or all of them. */
  const categories = new Map<ItemSource, "names" | "photos" | "all">();
  const rows: Partial<Record<ScreenRows, number>> = {};
  const sales = new Set<number>();
  const coupons = new Set<string>();
  const shop = new Set<OfShop>();
  const specs: Partial<Record<string, [string, number][]>> = {};
  let boutiques = 0;
  const opened = products.some((e) => e.id === content.productPage?.id) ? content.productPage : undefined;
  /** 295.10 Of the product's own page, what the elements of these pages draw; null: none has any. */
  let said = null as Partial<ProductPage> | null;

  const visit = (n: StudioNode): void => {
    if (n.type === "items" && n.source) list(n.source, n.query ?? null, listCount(n.query));
    else if (n.type === "categories" && n.source) {
      const had = categories.get(n.source);
      const asks = n.style === "rows" ? "all" : n.style === "pictures" || n.style === "circles" ? "photos" : "names";
      if (!had || asks === "all" || (asks === "photos" && had === "names")) categories.set(n.source, asks);
    } else if (n.type === "flash_sale") {
      const sale = content.sales?.find((s) => s.id === n.flash_sale?.sale_id) ?? content.sales?.[0];
      if (sale) sales.add(sale.id);
      const most = n.flash_sale?.limit ?? 6;
      keep("products", products.filter((e) => e.sale && (!sale || sale.productIds.includes(Number(e.id)))).slice(0, most));
    } else if (n.type === "coupon" && n.coupon?.bind === "public") {
      const coupon = content.coupons?.find((c) => c.code === n.code) ?? content.coupons?.[0];
      if (coupon) coupons.add(coupon.code);
    } else if (n.type === "size_chart" || n.type === "size_finder") shop.add("sizeChart");
    else if (n.type === "delivery_slots") shop.add("deliverySlots");
    else if (n.type === "trade_in") shop.add("tradeIn");
    else if (n.type === "pc_builder") shop.add("pcBuilder");
    else if (n.type === "listing_filters") shop.add("listingFilter");
    else if (n.type === "boutiques") boutiques = Math.max(boutiques, n.boutiques?.count ?? STUDIO_BOUTIQUE_COUNT.default);
    else if (n.type === "spec_table" || n.type === "compare") {
      const ids = n.tech?.ids ?? [];
      const picked = ids.flatMap((id) => specced.find((e) => e.id === id) ?? []);
      keep("products", (picked.length ? picked : specced).slice(0, n.type === "compare" ? Math.min(Math.max(ids.length, 2), 3) : 1), true);
    } else if (n.type === "spec_filter") {
      const key = n.tech?.spec ?? "ram";
      const counts = (content.specCounts?.[key] ?? specCounts(products as Pick<PickableEntry, "specs">[], key)).slice(0, n.tech?.rows ?? 8);
      if (counts.length > (specs[key]?.length ?? 0)) specs[key] = counts;
    } else if (PRODUCT_TYPES.has(n.type) && opened) {
      keep("products", products.filter((e) => e.id === opened.id));
      said ??= {};
      if (n.type === "product_gallery") said.images = opened.images;
      else if (n.type === "product_variants") said.choices = opened.choices;
      else if (n.type === "product_description") said.text = opened.text;
      else if (n.type === "product_specs") Object.assign(said, { details: opened.details, size: opened.size });
      else if (n.type === "product_delivery") Object.assign(said, { size: opened.size, made: opened.made, returnDays: opened.returnDays, installmentsSoon: opened.installmentsSoon });
      else if (n.type === "product_related") {
        const which = n.product_part?.related === "complete_look" ? "look" : "related";
        const most = Math.min(n.product_part?.rows ?? (n.product_part?.look === "grid" ? 4 : 6), 6);
        const goes = opened[which].filter((id) => products.some((e) => e.id === id)).slice(0, most);
        keep("products", products.filter((e) => goes.includes(e.id)));
        if (goes.length > (said[which]?.length ?? 0)) said[which] = goes;
      }
    } else if (PRODUCT_TYPES.has(n.type)) {
      // The canvas shows the shop's first product, its photos then the next ones', and the next under it (product-page.tsx).
      const next = n.type === "product_related" ? Math.min(n.product_part?.rows ?? (n.product_part?.look === "grid" ? 4 : 6), 6) : 0;
      keep("products", products.slice(0, 1 + next), n.type === "product_specs");
      if (n.type === "product_gallery") keep("products", products.filter((e) => e.imageUrl).slice(0, 4));
    }
    for (const c of n.children ?? []) visit(c);
  };

  for (const { page, plain, drawn } of pages) {
    visit(page.body);
    // The academy's screens the canvas draws show its courses and their subjects.
    if (drawn && content.items.courses) {
      list("courses", null, content.items.courses.length);
      if (!categories.has("courses")) categories.set("courses", "names");
    }
    // 313 A flower look's shop shows its filters: the categories' names.
    if (plain?.look === "cards" && plain.shop && !categories.has("products")) categories.set("products", "names");
    for (const { from, most } of plain ? plainScreenTakes(plain) : []) {
      if (isRows(from)) rows[from] = Math.max(rows[from] ?? 0, most);
      else list(from, null, most);
    }
  }

  const out: PhoneContent = { items: {} };
  for (const [source, ids] of kept)
    if (ids.size)
      out.items[source] = content.items[source]!.filter((e) => ids.has(e.id)).map((e) => {
        if (!e.specs || (source === "products" && withSpecs.has(e.id))) return e;
        const { specs: _specs, ...rest } = e;
        void _specs;
        return rest;
      });
  if (Object.keys(lists).length) out.lists = lists;
  for (const [source, much] of categories) {
    const all = content.categories?.[source] ?? [];
    const shown = much === "all" ? all : all.filter((c) => !c.parent_id).slice(0, 6).map((c) => (much === "photos" ? c : { id: c.id, name: c.name }));
    if (shown.length) out.categories = { ...out.categories, [source]: shown };
  }
  for (const [key, most] of Object.entries(rows) as [ScreenRows, number][]) if (content.rows?.[key]?.length) out.rows = { ...out.rows, [key]: content.rows[key]!.slice(0, most) };
  if (sales.size) out.sales = content.sales!.filter((s) => sales.has(s.id)).map((s) => ({ ...s, productIds: s.productIds.filter((id) => kept.get("products")?.has(String(id))) }));
  if (coupons.size) out.coupons = content.coupons!.filter((c) => coupons.has(c.code));
  for (const key of shop) if (content[key]) Object.assign(out, { [key]: content[key] });
  if (boutiques && content.boutiques?.length) out.boutiques = content.boutiques.slice(0, boutiques);
  if (opened && said) {
    const { id, price, was, from } = opened;
    out.productPage = { id, price, was, from, images: [], choices: [], text: [], details: [], related: [], look: [], ...said };
  }
  if (Object.keys(specs).length) out.specCounts = specs;
  return out;
}

const HOUR = 3_600_000;

/** When a sale in the phones ends: the first midnight (UTC) at least six hours away, so its countdown always runs. */
export function phoneSaleEnd(now: Date): Date {
  const end = new Date(now.getTime() + 6 * HOUR);
  end.setUTCHours(24, 0, 0, 0);
  return end;
}

/** A content as the canvas reads it, with what follows the clock worked out for `now`. */
export function phonePickable(content: PhoneContent, now: Date): Pickable {
  const entry = <T extends PhoneEntry>({ daysAgo, sale, ...e }: T) => ({
    ...e,
    ...(sale ? { sale: { ...sale, endsAt: null, remaining: null, total: null } } : {}),
    ...(daysAgo === undefined ? {} : { badge: new Date(now.getTime() - daysAgo * 24 * HOUR).toISOString().slice(0, 10) }),
  });
  const each = <K extends string, T extends PhoneEntry>(of: Partial<Record<K, T[]>>) => Object.fromEntries((Object.entries(of) as [K, T[]][]).map(([k, list]) => [k, list.map(entry)]));
  return {
    items: each(content.items) as Pickable["items"],
    categories: content.categories ?? {},
    ...(content.lists ? { lists: content.lists } : {}),
    ...(content.rows ? { rows: each(content.rows) as Pickable["rows"] } : {}),
    ...(content.productPage ? { productPage: content.productPage } : {}),
    ...(content.screens ? { screens: content.screens } : {}),
    commerce: {
      flashSales: (content.sales ?? []).map((s) => ({ ...s, startsAt: now.toISOString(), endsAt: phoneSaleEnd(now).toISOString() })),
      coupons: (content.coupons ?? []).map((c) => ({ ...c, minOrder: null, endsAt: null })),
      giftMessages: {},
      ...Object.fromEntries(OF_SHOP.flatMap((k) => (content[k] ? [[k, content[k]]] : []))),
    },
  };
}

/**
 * "Preview it on my app first": the buyer's own entries, categories, sale and
 * the rest wherever their app has some, the template's content where it has
 * none, so nothing is an empty box. The two are never in one list: beside
 * the app's own products, the content's stay only for what an element names
 * (its flash sale, two compared), under numbers of their own. `ownCoupons`:
 * a shop without a coupon is given none, so its code stands marked a sample.
 */
export function withOwnContent(shown: Pickable, own: Pickable, ownCoupons = false): Pickable {
  const items = { ...shown.items };
  const lists = { ...shown.lists };
  const categories = { ...shown.categories };
  const sources = (Object.keys(own.items) as ItemSource[]).filter((s) => own.items[s]?.length);
  for (const source of sources) {
    items[source] = [...own.items[source]!, ...(shown.items[source] ?? []).map((e) => ({ ...e, id: `-${e.id}`, aside: true as const }))];
    for (const key of Object.keys(lists)) if (key === source || key.startsWith(`${source}|`)) delete lists[key];
  }
  for (const source of Object.keys(own.categories) as ItemSource[]) if (own.categories[source]?.length) categories[source] = own.categories[source];
  const theirs = own.commerce;
  const sales = sources.includes("products") ? shown.commerce?.flashSales.map((s) => ({ ...s, productIds: s.productIds.map((id) => -id) })) : shown.commerce?.flashSales;
  const { specCounts: counted, ...shop } = shown.commerce ?? {};
  // 295.10 The content's product stands for none of the app's own.
  const productPage = sources.includes("products") ? own.productPage : shown.productPage;
  return {
    ...own,
    productPage,
    items,
    categories,
    lists,
    ...(shown.screens ? { screens: shown.screens } : {}),
    // A restaurant's dishes and a hotel's rooms are the content's: not under the app's own.
    ...(shown.rows ? { rows: sources.length ? { parts: shown.rows.parts } : shown.rows } : {}),
    commerce: {
      ...shop,
      ...(counted && !own.items.products?.some((e) => e.specs?.length) ? { specCounts: counted } : {}),
      ...Object.fromEntries(OF_SHOP.flatMap((k) => (Array.isArray(theirs?.[k]) ? (theirs[k] as unknown[]).length > 0 : theirs?.[k]) ? [[k, theirs![k]]] : [])),
      flashSales: theirs?.flashSales.length ? theirs.flashSales : (sales ?? []),
      coupons: ownCoupons || theirs?.coupons.length ? (theirs?.coupons ?? []) : (shown.commerce?.coupons ?? []),
      giftMessages: theirs?.giftMessages ?? {},
      ...(theirs?.samplePrices ? { samplePrices: theirs.samplePrices } : {}),
    },
  };
}
