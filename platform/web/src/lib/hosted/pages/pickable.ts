// 208 A clothes shop's size chart.
import { getHomeServicesStore } from "../../home-services/store/get";
import { getRealtyStore } from "../../realty/store/get";
import { fashionOf, sizeChartJson } from "../../selling/fashion";
// 211 An electronics shop's trade-in and Build your PC.
import { techOf, tradeInEstimate } from "../../selling/tech";
import { facetsJson } from "../../selling/filters";
// 289 A store's boutiques.
import { boutiqueOpen, listBoutiques, vendorJson } from "../../catalog/boutiques";
import { assetUrl } from "../../assets";

/** 212 The listing filters' first choice, as the editor's canvas draws it. */
function firstFilter(f: ReturnType<typeof facetsJson>) {
  const c = f.choices[0];
  return c ? { name: c.name, values: c.values.slice(0, 12).map((v) => ({ label: v.label, swatch: (v as { swatch?: string | null }).swatch ?? null })) } : null;
}
import { readApiList } from "../../app/api-check";
import type { DataStore } from "../../data/store";
import { ENGINES, isAppType } from "../../app/kinds";
import type { App, CatalogCurrency, TradeInSettings } from "../../data/types";
import type { ItemSource } from "../../pages/types";
import { offeredTypes } from "../../rides/settings";
import { connectorFor } from "../connectors";
import { itemResolver } from "./items";
import { itemSourcesFor } from "../../pages/sources";
import type { ShopCategories } from "../../studio/shop-categories";
import { productPageOf, type ProductPage } from "./product-page";
import { readShopCategories } from "./shop-categories";
import type { RideClasses } from "../../studio/ride-classes";
import { rideClassesOf } from "./ride-classes";
import "./sources";
import type { Connector } from "../connectors/types";
import { catalogSettings } from "../../catalog/settings";
import { listedSales, unitsLeft } from "../../selling/flash-sales";
import { giftMessagesJson, giftOccasionsOf } from "../../selling/gift-messages";
import { appLanguagesOf, couponShown, publicCouponJson } from "../../selling/store";
import { formatCents } from "../../catalog/money";
import { bouquetOf } from "../../selling/bouquet";
import { tickerLines } from "../../school/news-ticker";
import { facultyOf, type FacultyMember } from "../../teachers/faculty";
import { isPublished, isTeachersApp } from "../../teachers/service";
import { isReviewTeacher } from "../../teachers/review";
import { courseSetup } from "../../courses/setup";
import { siteRestBase } from "../../app/rest-base";

/** An entry as the app's list card shows it: its picture, its line under the title, its price and its badge (`Item`). */
export interface PickableEntry {
  id: string;
  title: string;
  subtitle?: string | null;
  imageUrl?: string | null;
  price?: string | null;
  badge?: string | null;
  /** 128.8 A course's rating, for a card's `rating` element. */
  rating?: number | null;
  /** 258 B A course's first category (a card's `tag`), and whether the student is enrolled (`enrolled`). */
  tag?: string | null;
  enrolled?: boolean;
  /** 258 B A course's short line (a card's `line`). */
  line?: string | null;
  /** 131 A product's sale (`ProductSummary.sale`), for a card's `sale` and `was_price` elements and the flash sale. */
  sale?: { was: string; now: string; percentOff: number; endsAt: string | null; remaining: number | null; total: number | null } | null;
  /** 289.14 A product's "Buy X, get Y" offer (`ProductSummary.offer`), for a card's `offer` element. */
  offer?: { buy: number; get: number; percent: number } | null;
  /** 289.16 A product's group price (`ProductSummary.group_deal.price`, "₺350"), for a card's `group_price` element. */
  groupPrice?: string | null;
  /** 211 A product's specs (Yallapp's catalog), for the tech elements on the canvas; missing: none. */
  specs?: { key: string | null; label: string; value: string }[];
  /** 295.7 A sample's price as a number, so a list by price shows the samples in its order (a showroom's cars by the day are its cheapest). */
  amount?: number | null;
  /** 295.9 Only for what an element names (a flash sale's products beside a shop's own): in no list, and never the product page's product. */
  aside?: true;
}

/** 295.9 What the app's screens show that no list has, a row each (`Pickable.rows`). */
export type ScreenRows = "dishes" | "rooms" | "flights" | "teachers" | "parts";
/** An entry in such a row: with an icon where it has no picture. */
export type ScreenRow = PickableEntry & { icon?: string };

/** 131 A store's flash sales, coupons shown in the app and card messages, for Studio's inspector and canvas. */
export interface PickableCommerce {
  flashSales: { id: number; title: string; startsAt: string; endsAt: string; percentOff: number | null; remaining: number | null; total: number | null; productIds: number[] }[];
  coupons: { code: string; percentOff: number | null; amountOff: string | null; minOrder: string | null; endsAt: string | null }[];
  /** `GET /store/gift-messages` in each of the app's languages: the gift checkout's occasions and messages. */
  giftMessages: Record<string, ReturnType<typeof giftMessagesJson>>;
  /** 174.6 A sample sale's was and now prices, in the shop's own currency (shown, marked as a sample, until a sale is on). */
  samplePrices?: { was: string; now: string };
  /** 162 Whether Build your bouquet is set up (Store › Delivery & offers): a Start that opens it says so in the inspector. */
  bouquet?: boolean;
  /** 208 The shop's size chart (its titles in the shop's language); null: none set up. */
  sizeChart?: { headers: string[]; rows: string[][]; unit: "cm" | "in" } | null;
  /** 210 The shop's delivery days and times the `delivery_slots` element shows (Store › Delivery & offers); null: off. */
  deliverySlots?: { closedWeekdays: number[]; sameDay: boolean; slots: { start: string; end: string; full: boolean }[] } | null;
  /** 211 Trade-in as it opens (its first device, what that is worth like new, and the most any is) and Build your PC's parts in order (Store › Delivery & offers › Electronics); null: off. */
  tradeIn?: { model: string; storages: string[]; estimate: string; top: string } | null;
  pcBuilder?: { parts: string[] } | null;
  /** 212 The first choice the `listing_filters` element shows (the shop's sizes, else colours), from its products. */
  listingFilter?: { name: string; values: { label: string; swatch: string | null }[] } | null;
  /** 289 The store's boutiques open now, in the owner's order, as the `boutiques` element draws them. */
  boutiques?: { id: number; name: string; logo: string | null; cover: string | null; area: string | null; rating: number | null }[];
  /** 295.9 How many products have each value of a spec, the most first, where the products here aren't the whole shop's (the market's phones); missing, they are counted. */
  specCounts?: Partial<Record<string, [value: string, count: number][]>>;
}

/** Entries and categories the page editor offers to pick from. */
export interface Pickable {
  items: Partial<Record<ItemSource, PickableEntry[]>>;
  /** 208 With the main category a sub-category is in, and its photo (the category menu's rows). */
  categories: Partial<Record<ItemSource, { id: string; name: string; parent_id?: string; image_url?: string }[]>>;
  /**
   * 295.9 The entries each list of the pages gives, in its order, by what it asks (lib/studio/list-entries.ts `listKey`): the market's
   * phones, whose content knows its lists' answers (lib/studio-market/phone-contents.ts). Missing, a list shows the entries as they come.
   */
  lists?: Partial<Record<string, string[]>>;
  /** 295.9 What the app's screens show that no list has (a restaurant's dishes, a hotel's rooms), for a page drawn around one in the market's phones. */
  rows?: Partial<Record<ScreenRows, ScreenRow[]>>;
  /** Studio's canvas: the samples a list shows while it has no entries of its own, by language (lib/studio/sample-entries.ts); never offered to pick. */
  samples?: Partial<Record<string, Partial<Record<ItemSource, PickableEntry[]>>>>;
  /** 131 A store's flash sales, coupons and card messages. */
  commerce?: PickableCommerce;
  /** 295.10 The product the product page's elements open on, as the app's own page of it says; missing, the first product, with a sample for the rest. */
  productPage?: ProductPage;
  /** 295.13 A sample of the app's screens that hold only the person's own, by screen: the market's phones alone (lib/studio-market/screen-samples/). */
  screens?: Partial<Record<string, import("../../studio/screen-sample").ScreenSample>>;
  /** 157 The shop's categories a template's lists of them show (lib/studio/shop-categories.ts), as the app gets them. */
  shopCategories?: ShopCategories;
  /** 178 The company's vehicle types and currency a template's car classes show (lib/studio/ride-classes.ts), as the app gets them. */
  rideClasses?: RideClasses;
  /** 165 Dashboard › Stories, for Studio's canvas (the story elements whose source is the dashboard). */
  stories?: import("../../stories/view").StoryView[];
  /** 165 Whether the owner has saved them in Dashboard › Stories: until then the story elements follow this design (and stay editable here). */
  storiesSaved?: boolean;
  /** 179.7 A school's news to everyone, the lines Nakhla's ticker runs in the app (lib/school/news-ticker.ts). */
  schoolNews?: string[];
  /** 179.7 An academy's active teachers, as Rawaq's faculty shows them in the app (lib/teachers/faculty.ts). */
  faculty?: FacultyMember[];
}

/** 110 The cards the app shows for a source the platform fills (lib/hosted/pages/sources.ts), by entry. */
async function cardsOf(app: App, source: ItemSource, store: DataStore, now: Date, lang: string | null): Promise<Map<string, PickableEntry>> {
  const resolver = itemResolver(source);
  if (!resolver) return new Map();
  try {
    const cards = await resolver({ appId: app.id, userId: null, lang: lang ?? "en", store, now }, { limit: 50, category_id: null, featured: false, sort: "newest", ids: [] });
    return new Map(cards.map((c) => [c.id, { id: c.id, title: c.title, subtitle: c.subtitle ?? null, imageUrl: c.image_url ?? null, price: c.price_label ?? null, badge: c.badge ?? null, rating: c.rating ?? null }]));
  } catch {
    return new Map();
  }
}

/** A card's facts from the app API's JSON (a course's picture, price and teacher). */
function cardFacts(x: Record<string, unknown>): Omit<PickableEntry, "id" | "title"> {
  const text = (v: unknown) => (typeof v === "string" && v ? v : null);
  const price = (x.price ?? null) as { formatted?: unknown } | string | null;
  return {
    imageUrl: text(x.image_url) ?? text(x.cover_url) ?? (Array.isArray(x.images) ? text(x.images[0]) : null),
    price: typeof price === "string" ? text(price) : text(price?.formatted),
    // 211 A product's main specs on one line.
    subtitle: text((x.instructor as { name?: unknown } | undefined)?.name) ?? text(x.subtitle) ?? text(x.spec_line),
    rating: typeof x.rating === "number" && x.rating > 0 ? Math.round(x.rating * 10) / 10 : null,
    sale: saleFacts(x.sale),
    ...(offerFacts(x.offer) ? { offer: offerFacts(x.offer) } : {}),
    ...(x.group_deal && typeof x.group_deal === "object" && text((x.group_deal as { price?: unknown }).price) ? { groupPrice: text((x.group_deal as { price?: unknown }).price) } : {}),
    ...(Array.isArray(x.specs) && x.specs.length ? { specs: (x.specs as Record<string, unknown>[]).map((sp) => ({ key: text(sp.key), label: String(sp.label ?? ""), value: String(sp.value ?? "") })) } : {}),
  };
}

/** 289.14 A product's `offer` as the canvas words it. */
function offerFacts(value: unknown): PickableEntry["offer"] {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const whole = (n: unknown) => (typeof n === "number" && Number.isInteger(n) && n > 0 ? n : null);
  const [buy, get, percent] = [whole(v.buy), whole(v.get), whole(v.percent)];
  return buy && get && percent && percent <= 100 ? { buy, get, percent } : null;
}

/** 131 A product's `sale` as the canvas draws it. */
function saleFacts(value: unknown): PickableEntry["sale"] {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  if (typeof v.was_formatted !== "string" || typeof v.now_formatted !== "string") return null;
  return {
    was: v.was_formatted,
    now: v.now_formatted,
    percentOff: typeof v.percent_off === "number" ? v.percent_off : 0,
    endsAt: typeof v.ends_at === "string" ? v.ends_at : null,
    remaining: typeof v.remaining === "number" ? v.remaining : null,
    total: typeof v.total === "number" ? v.total : null,
  };
}

/** 295.10 The trade-in as the app opens it. */
function openedTradeIn(settings: TradeInSettings | null, currency: CatalogCurrency): PickableCommerce["tradeIn"] {
  const model = settings?.models[0];
  if (!settings || !model?.storages[0]) return null;
  return {
    model: model.name,
    storages: model.storages.map((s) => s.label),
    estimate: formatCents(tradeInEstimate(settings, model.name, model.storages[0].label, "like_new") ?? 0, currency),
    top: formatCents(Math.max(...settings.models.flatMap((m) => m.storages.map((s) => s.cents))), currency),
  };
}

/** 131 A store's flash sales, the coupons it shows in the app and its card messages in each language. */
export async function pickableCommerce(store: DataStore, app: App, now: Date, lang: string | null = null): Promise<PickableCommerce | undefined> {
  if (app.appType !== "store") return undefined;
  const [sales, coupons, occasions, languages] = await Promise.all([store.listFlashSales(app.id), store.listCatalogCoupons(app.id), giftOccasionsOf(store, app, now), appLanguagesOf(store, app)]);
  const currency = catalogSettings(app).currency;
  return {
    flashSales: listedSales(sales, now).map((s) => ({
      id: s.id,
      title: (lang && s.titles?.[lang]) || s.title,
      startsAt: s.startsAt.toISOString(),
      endsAt: s.endsAt.toISOString(),
      percentOff: s.discount.kind === "percent" ? s.discount.percent : null,
      remaining: unitsLeft(s),
      total: s.limit,
      productIds: s.productIds,
    })),
    coupons: coupons
      .filter((c) => couponShown(c, now))
      .map((c) => {
        const j = publicCouponJson(c, currency);
        return { code: j.code, percentOff: j.percent_off, amountOff: j.amount_off_formatted, minOrder: j.min_order_formatted, endsAt: j.ends_at };
      }),
    giftMessages: Object.fromEntries(languages.available.map((lang) => [lang, giftMessagesJson(occasions, lang, languages.default)])),
    samplePrices: { was: formatCents(50_000, currency as CatalogCurrency), now: formatCents(40_000, currency as CatalogCurrency) },
    bouquet: bouquetOf(app) !== null,
    // 208 The size chart the `size_chart` element shows (Store › Delivery & offers › Clothes).
    sizeChart: sizeChartJson(fashionOf(app)?.sizeChart ?? null, lang),
    // 210 The delivery days and times the `delivery_slots` element shows.
    deliverySlots: (() => {
      const d = app.catalogSettings?.delivery;
      return d?.enabled ? { closedWeekdays: [...d.closedWeekdays], sameDay: d.sameDay, slots: d.slots.map((s) => ({ start: s.start, end: s.end, full: s.capacity === 0 })) } : null;
    })(),
    // 211 What the trade-in and Build your PC elements show.
    tradeIn: openedTradeIn(techOf(app)?.tradeIn ?? null, currency as CatalogCurrency),
    pcBuilder: techOf(app)?.pcBuilder ? { parts: techOf(app)!.pcBuilder!.steps.map((s) => s.part) } : null,
    // 212 What the listing filters show, for Yallapp's own products.
    listingFilter: app.connector?.kind === "catalog" ? firstFilter(facetsJson((await store.listCatalogProducts(app.id)).filter((p) => p.active && !p.addon), currency as CatalogCurrency, lang)) : null,
    // 289 What the boutiques element shows, for Yallapp's own catalog.
    boutiques: app.connector?.kind === "catalog" ? (await listBoutiques(store, app.id)).filter(boutiqueOpen).map((v) => vendorJson(v, 0, assetUrl)).map(({ id, name, logo, cover, area, rating }) => ({ id, name, logo, cover, area, rating })) : [],
  };
}


async function items(connector: Connector, path: string[], now: Date, lang: string | null): Promise<Record<string, unknown>[]> {
  try {
    const result = await connector.handle({ method: "GET", path, query: new URLSearchParams({ per_page: "50", platform: "android", with_specs: "1" }), body: undefined, user: null, now, lang });
    const list = (result?.status === 200 ? (result.body as { items?: unknown })?.items : null) ?? [];
    return Array.isArray(list) ? (list as Record<string, unknown>[]) : [];
  } catch {
    // The platform can't be reached: the editor asks for IDs instead.
    return [];
  }
}

/** 295.10 What the app's page of a product says of it (product-page.ts); null when it can't be read. */
export async function readProductPage(app: App, connector: Connector, id: string, now: Date, lang: string | null): Promise<ProductPage | null> {
  try {
    const result = await connector.handle({ method: "GET", path: ["store", "products", id], query: new URLSearchParams({ platform: "android" }), body: undefined, user: null, now, lang });
    return result?.status === 200 ? productPageOf(result.body, app) : null;
  } catch {
    return null;
  }
}

/** Where a WordPress site (the Yallapp plugin) or a client's own API answers; null for other apps. */
export function ownApiBase(app: Pick<App, "backend" | "siteUrl" | "apiBaseUrl"> & Partial<Pick<App, "hostedSettings">>): string | null {
  if (app.backend === "custom_api") return app.apiBaseUrl ?? null;
  // 241 In the form the site answers on.
  if (app.backend === "wordpress" && app.siteUrl) return siteRestBase({ siteUrl: app.siteUrl, hostedSettings: app.hostedSettings ?? null });
  return null;
}

interface PickableDeps {
  store: DataStore;
  key: Buffer;
  assetUrl: (id: string) => string;
  platformUrl: string;
  readList?: typeof readApiList;
  lang?: string;
  /** 295.10 With the first product's own page, for a canvas that draws the product page's elements: a shop's whose products Yallapp keeps. */
  productPage?: boolean;
}

/**
 * The courses, products, services or listings and their categories, read the way the
 * app reads them: from the connected platform on the hosted API, or from the
 * client's WordPress site or own API. 295.9 With a `lang`, as the app shows them in
 * it (a shop's names and size chart in Arabic); without one, in their own words.
 */
export async function pickableContent(
  app: App,
  deps: PickableDeps,
  now: Date,
): Promise<Pickable> {
  const content = await pickableOwn(app, deps, now);
  // 131 A store's flash sales, coupons shown in the app and card messages (Yallapp keeps them for every source).
  const commerce = await pickableCommerce(deps.store, app, now, deps.lang ?? null).catch(() => undefined);
  // 157 The shop's categories for the template's lists of them, so the canvas draws them as the app does.
  const shopCategories = await pickableShopCategories(app, deps, now).catch(() => null);
  // 179.7 A school's news and an academy's teachers, for the template's ticker and faculty on the canvas.
  const schoolNews = app.appType === "school" ? tickerLines(await deps.store.listSchoolAnnouncements(app.id).catch(() => [])) : null;
  const faculty = isTeachersApp(app)
    ? facultyOf(
        (await deps.store.listTeachers(app.id, { statuses: ["active"] }).catch(() => [])).filter((t) => !isReviewTeacher(app, t)),
        courseSetup(app).courses,
        isPublished,
      )
    : null;
  // 178 The company's vehicle types for the template's car classes, likewise.
  const rideClasses = app.backend === "hosted" ? await rideClassesOf(app, deps.store).catch(() => null) : null;
  return { ...content, ...(commerce ? { commerce } : {}), ...(shopCategories ? { shopCategories } : {}), ...(schoolNews ? { schoolNews } : {}), ...(faculty ? { faculty } : {}), ...(rideClasses ? { rideClasses } : {}) };
}

/** 157 The shop's categories as hosted `GET /pages` gives the template's lists of them; none for an app whose pages its own site serves. */
async function pickableShopCategories(app: App, deps: { store: DataStore; key: Buffer; assetUrl: (id: string) => string; platformUrl: string }, now: Date): Promise<ShopCategories | null> {
  if (app.backend !== "hosted" || !itemSourcesFor(app).includes("products")) return null;
  const connector = connectorFor(app, deps.key, { store: deps.store, assetUrl: deps.assetUrl, platformUrl: deps.platformUrl });
  return connector ? readShopCategories(app, deps.store, connector, { platform: "android", now }) : null;
}

async function pickableOwn(
  app: App,
  deps: PickableDeps,
  now: Date,
): Promise<Pickable> {
  const lang = deps.lang ?? null;
  const out: Pickable = { items: {}, categories: {} };
  const base = ownApiBase(app);
  if (base) return ownApiPickable(app, base, deps.readList ?? readApiList);
  if (app.backend !== "hosted") return out;
  // 20 What the engine lists (lib/app/kinds.ts).
  const engine = isAppType(app.appType) ? ENGINES[app.appType].pages : null;
  if (!engine) return out;
  // 19 Real estate: the published listings (a list block shows only those), from the dashboard's own data.
  if (!engine.read) {
    if (engine.source === "listings") {
      const listings = (await deps.store.listListings(app.id)).filter((l) => l.status === "published").slice(0, 200);
      out.items.listings = listings.map((l) => ({ id: String(l.id), title: l.reference ? `${l.title} (${l.reference})` : l.title }));
    }
    // 28 Events: the published ones still to come (a list block shows only those).
    if (engine.source === "events") {
      const events = (await deps.store.listEvents(app.id)).filter((e) => e.status === "published" && e.endAt.getTime() > now.getTime()).slice(0, 200);
      out.items.events = events.map((e) => ({ id: String(e.id), title: `${e.title} (${e.startAt.toISOString().slice(0, 10)})` }));
    }
    // 29 Campaigns that are open or closed (drafts aren't in the app).
    if (engine.source === "campaigns") {
      const campaigns = (await deps.store.listCampaigns(app.id)).filter((c) => c.status !== "draft").slice(0, 200);
      out.items.campaigns = campaigns.map((c) => ({ id: String(c.id), title: c.title }));
    }
    // 104 A delivery company's services the app shows.
    if (engine.source === "delivery_services") {
      const services = (await deps.store.listDeliveryServices(app.id)).filter((s) => s.active);
      out.items.delivery_services = services.map((s) => ({ id: String(s.id), title: s.name }));
    }
    // 110 A food company's restaurants and a ride company's vehicle types the app shows.
    if (engine.source === "restaurants") {
      const restaurants = (await deps.store.listRestaurants(app.id)).filter((r) => r.active).slice(0, 200);
      out.items.restaurants = restaurants.map((r) => ({ id: String(r.id), title: r.name }));
    }
    if (engine.source === "vehicle_types") {
      out.items.vehicle_types = offeredTypes(await deps.store.listVehicleTypes(app.id)).map((t) => ({ id: String(t.id), title: t.name }));
    }
    // 126 A travel company's hotels.
    if (engine.source === "hotels") {
      out.items.hotels = (await deps.store.listTravelHotels(app.id)).filter((h) => h.active).map((h) => ({ id: String(h.id), title: h.name }));
    }
    // 310 A real estate company's published projects.
    if (engine.source === "realty_projects") {
      out.items.realty_projects = (await (await getRealtyStore()).listProjects(app.id)).filter((p) => p.status === "published").map((p) => ({ id: String(p.id), title: p.name }));
    }
    // 331 A home services company's services.
    if (engine.source === "home_services") {
      out.items.home_services = (await (await getHomeServicesStore()).listServices(app.id)).filter((s) => s.active).map((s) => ({ id: String(s.id), title: s.name.text }));
    }
    // 260 A car showroom's cars shown in the app.
    if (engine.source === "showroom_cars") {
      out.items.showroom_cars = (await deps.store.listShowroomVehicles(app.id)).filter((v) => v.active).map((v) => ({ id: String(v.id), title: `${v.make} ${v.model}`.trim() }));
    }
    // 105.4 A school's news to the whole school.
    if (engine.source === "school_news") {
      out.items.school_news = (await deps.store.listSchoolAnnouncements(app.id)).filter((a) => a.audience === "school").slice(0, 200).map((a) => ({ id: String(a.id), title: a.title }));
    }
    // Studio's canvas draws each entry as the app's card: its picture, line, price and badge.
    const list = out.items[engine.source];
    if (list?.length) {
      const cards = await cardsOf(app, engine.source, deps.store, now, lang);
      out.items[engine.source] = list.map((e) => ({ ...cards.get(e.id), ...e }));
    }
    return out;
  }
  const connector = connectorFor(app, deps.key, { store: deps.store, assetUrl: deps.assetUrl, platformUrl: deps.platformUrl });
  if (!connector) return out;
  const { read, source } = engine;
  out.items[source] = (await items(connector, read.items.split("/"), now, lang)).map((x) => ({ id: String(x.id), title: String(x[read.title] ?? ""), ...cardFacts(x) }));
  out.categories[source] = (await items(connector, read.categories.split("/"), now, lang)).map((c) => ({
    id: String(c.id),
    name: String(c.name ?? ""),
    // 208 The category menu draws the sub-categories in their main one's row, with their photos.
    ...(c.parent_id !== null && c.parent_id !== undefined && c.parent_id !== 0 ? { parent_id: String(c.parent_id) } : {}),
    ...(typeof c.image_url === "string" && c.image_url ? { image_url: c.image_url } : {}),
  }));
  const first = source === "products" && deps.productPage && app.connector?.kind === "catalog" ? out.items.products?.find((e) => e.title) : undefined;
  const page = first ? await readProductPage(app, connector, first.id, now, lang) : null;
  if (page) out.productPage = page;
  return out;
}

/** The same lists from a WordPress site or a client's own API, in parallel. */
async function ownApiPickable(app: App, base: string, readList: typeof readApiList): Promise<Pickable> {
  const out: Pickable = { items: {}, categories: {} };
  const q = "?per_page=50&platform=android";
  const titles = (list: Record<string, unknown>[], field: string) =>
    list.filter((x) => x.id !== undefined && x.id !== null).map((x) => ({ id: String(x.id), title: String(x[field] ?? "") }));
  const names = (list: Record<string, unknown>[]) =>
    list.filter((x) => x.id !== undefined && x.id !== null).map((x) => ({ id: String(x.id), name: String(x.name ?? "") }));
  const engine = isAppType(app.appType) ? ENGINES[app.appType].pages : null;
  if (engine?.read) {
    const { read, source } = engine;
    const [items, categories] = await Promise.all([readList(base, `/${read.items}${q}`), readList(base, `/${read.categories}${q}`)]);
    out.items[source] = titles(items, read.title);
    out.categories[source] = names(categories);
  }
  return out;
}
