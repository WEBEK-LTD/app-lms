import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { registerClient } from "@/lib/auth/accounts";
import { formatCents } from "@/lib/catalog/money";
import { MemoryStore } from "@/lib/data/memory";
import type { DataStore } from "@/lib/data/store";
import type { App, CatalogCurrency } from "@/lib/data/types";
import { demoKind, STUDIO_DEMO_TYPES } from "@/lib/demo/constants";
import { DEMO_DELIVERY_SERVICES, RIDES_DEMO_TYPES, TAXI_DEMO_TYPES } from "@/lib/demo/content";
import { DESIGN_ART } from "@/lib/demo/design-art";
import { setupDemoApps } from "@/lib/demo/setup";
import { makeFromDemo } from "@/lib/demo/start";
import { connectorFor } from "@/lib/hosted/connectors";
import { courseItem } from "@/lib/hosted/pages";
import { itemResolver } from "@/lib/hosted/pages/items";
import { productFallbacks } from "@/lib/hosted/pages/lists";
import { pickableContent, readProductPage, type Pickable } from "@/lib/hosted/pages/pickable";
import type { ProductPage } from "@/lib/hosted/pages/product-page";
import type { ItemSource, ItemsQuery, StudioNode } from "@/lib/pages/types";
import * as SAMPLES from "@/lib/samples/content";
import { REALTY_SAMPLE_PROJECTS } from "@/lib/realty/samples";
import { houseContent, LOOKS_CONTENT, houseVersions } from "@/lib/studio-market/house";
import { phoneScreen } from "@/lib/studio-market/catalog";
import { contentFor, type PhoneContent, type PhoneEntry, type PhonePage } from "@/lib/studio-market/phone-contents";
import { schoolParts } from "@/lib/studio-market/shared-samples";
import { LIST_SHOWS, listKey } from "@/lib/studio/list-entries";
import { DEMO_WORDS } from "./market-phones-words";

/**
 * 295.9 What Yallapp's demo apps show, as the market's phones are given it
 * (src/lib/studio-market/demo-contents/): the apps are made as Admin › Demo
 * apps makes them, and read as the apps themselves are answered, on a fixed
 * day. A demo in English alone is put in Arabic and Turkish here
 * (market-phones-words.ts); photos are the site's own files they came from.
 */

export const PHONE_LANGS = ["en", "ar", "tr"] as const;
type Lang = (typeof PHONE_LANGS)[number];
export type PhoneContents = Record<string, Record<Lang, PhoneContent>>;

const NOW = new Date("2026-12-24T10:00:00Z");
const DAY = 86_400_000;
const KEY = Buffer.alloc(32, 7);
const BASE = "https://yallapp.test";
const PUBLIC = join(process.cwd(), "public");
const assetUrl = (id: string) => `${BASE}/api/v1/assets/${id}`;
const ASSET = /\/api\/v1\/assets\/([0-9a-f-]{36})/;

// ——— The templates' pages ———

/** Every page of the templates, by whose content they show. */
export function pagesByContent(): Map<string, PhonePage[]> {
  const out = new Map<string, PhonePage[]>();
  for (const v of houseVersions(BASE)) {
    const key = houseContent(v);
    const pages = v.file.pages.map((p) => {
      const screen = phoneScreen(p.studio, demoKind(v.demo).engine, v.file.look?.screens);
      return { page: p.studio, drawn: Boolean(screen?.drawing), plain: screen?.plain ?? null };
    });
    out.set(key, [...(out.get(key) ?? []), ...pages]);
  }
  return out;
}

/** What their lists ask for, each once, with the most of it any of them shows. */
function queriesOf(pages: readonly PhonePage[]): { source: ItemSource; query: ItemsQuery }[] {
  const out = new Map<string, { source: ItemSource; query: ItemsQuery }>();
  const visit = (n: StudioNode): void => {
    if (n.type === "items" && n.source && n.query && !n.query.ids?.length) out.set(listKey(n.source, n.query), { source: n.source, query: { ...n.query, limit: LIST_SHOWS } });
    n.children?.forEach(visit);
  };
  pages.forEach((p) => visit(p.page.body));
  return [...out.values()];
}

/** 295.10 The elements their product pages have, by what each asks of the product; none: the app's own product screen. */
function askedOfProduct(pages: readonly PhonePage[]): Set<string> {
  const out = new Set<string>();
  const visit = (n: StudioNode): void => {
    if (n.type.startsWith("product_")) out.add(`${n.type.slice(8)} ${n.product_part?.look ?? ""}`).add(n.type === "product_related" ? (n.product_part?.related ?? "related") : n.type.slice(8));
    n.children?.forEach(visit);
  };
  pages.forEach((p) => visit(p.page.body));
  return out;
}

/** How many of them a product fills. */
function fills(page: ProductPage, asked: ReadonlySet<string>): number {
  const has: [string, boolean][] = [
    ["variants", page.choices.length > 0],
    ["variants swatches", page.choices.some((c) => c.options.some((o) => o.swatch))],
    ["gallery stacked", page.images.length > 1],
    ["gallery thumbs", page.images.length > 1],
    ["description", page.text.length > 0],
    ["specs", page.details.length > 0],
    ["specs dimensions", Boolean(page.size)],
    ["related", page.related.length > 3],
    ["complete_look", page.look.length > 1],
  ];
  return has.filter(([what, yes]) => yes && asked.has(what)).length;
}

// ——— The demos' words in Arabic and Turkish ———

/** The longest line of a school's news in a list (lib/hosted/pages/sources.ts). */
const cut = (text: string) => (text.length > 140 ? `${text.slice(0, 139)}…` : text);

/** Every text Studio's samples have in the three languages, by its English; a text they put in two ways ("Business", a course's and a paper's), each. */
function sampleWords(): Map<string, { ar: string; tr: string }[]> {
  const out = new Map<string, { ar: string; tr: string }[]>();
  const add = (en: string, ar: string, tr: string) => {
    const known = out.get(en) ?? [];
    if (!known.some((w) => w.ar === ar && w.tr === tr)) out.set(en, [...known, { ar, tr }]);
  };
  const visit = (v: unknown): void => {
    if (!v || typeof v !== "object") return;
    const { en, ar, tr } = v as Record<Lang, unknown>;
    if (typeof en === "string" && typeof ar === "string" && typeof tr === "string") {
      add(en, ar, tr);
      if (cut(en) !== en) add(cut(en), cut(ar), cut(tr));
    } else Object.values(v).forEach(visit);
  };
  Object.entries(SAMPLES).forEach(([name, v]) => (name.startsWith("SAMPLE_") ? visit(v) : undefined));
  // 310 A real estate company's projects, by their names and their cities.
  REALTY_SAMPLE_PROJECTS.forEach(({ name, city }) => visit([name, city]));
  return out;
}

const samples = sampleWords();

/** A text of a demo written in English alone, in `lang`; several on one line, each. It has to be known, and one way: a phone in Arabic never says it in English by accident. */
function say(text: string, lang: Lang): string {
  if (lang === "en" || !/\p{L}{2}/u.test(text)) return text;
  const own = DEMO_WORDS[text];
  if (own !== undefined) return own ? own[lang === "ar" ? 0 : 1] : text;
  const known = new Set((samples.get(text) ?? []).map((w) => w[lang]));
  if (known.size === 1) return [...known][0]!;
  if (!known.size && text.includes(" · ")) return text.split(" · ").map((t) => say(t, lang)).join(" · ");
  throw new Error(`"${text}" has ${known.size ? "two" : "no"} ${lang} words for the market's phones: say which in tests/unit/market-phones-words.ts`);
}

// ——— The apps ———

interface Demo {
  app: App;
  store: DataStore;
  /** The file of a picture's bytes. */
  blob: (key: string) => Buffer | null;
  /** Written in English alone. */
  english: boolean;
}

/** The demos' texts have each language of the app only in the shops' and the showroom's. */
const ENGLISH_ONLY: readonly string[] = ["delivery", "food", "marketplace", "rides", "taxi", "school", "instructors", "premium_academy", "travel", "flowers", "realty"];

/** The pictures the demos draw themselves, by what they are of: the same drawing among the site's files. */
const DRAWN = new Map([...DEMO_DELIVERY_SERVICES, ...RIDES_DEMO_TYPES, ...TAXI_DEMO_TYPES].flatMap((x) => (x.picture && DESIGN_ART[`art-${x.picture}.png`] ? [[x.name, `/design-pictures/art-${x.picture}.png`] as const] : [])));

/** The site's pictures by their bytes; only those of a size a demo's picture has are read. */
function publicFiles(sizes: ReadonlySet<number>): Map<string, string> {
  const out = new Map<string, string>();
  const walk = (dir: string): void => {
    for (const e of readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      const path = join(dir, e.name);
      if (e.isDirectory()) walk(path);
      else if (/\.(jpe?g|png|webp)$/.test(e.name) && sizes.has(statSync(path).size)) {
        const hash = sha(readFileSync(path));
        if (!out.has(hash)) out.set(hash, path.slice(PUBLIC.length));
      }
    }
  };
  walk(PUBLIC);
  return out;
}
const sha = (data: Buffer) => createHash("sha256").update(data).digest("hex");

/** Without what isn't there, so a phone is sent only what it shows. */
function tidy<T>(value: T): T {
  if (Array.isArray(value)) return value.map(tidy) as T;
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(Object.entries(value).flatMap(([k, v]) => (v === null || v === undefined || v === "" ? [] : [[k, tidy(v)]]))) as T;
}

/** What a list of the app answers, by its entries' ids; a shop's list of nothing, what the app shows instead. */
async function answered({ app, store }: Demo, source: ItemSource, query: ItemsQuery, lang: Lang): Promise<string[]> {
  const resolver = itemResolver(source);
  if (resolver) return (await resolver({ appId: app.id, userId: null, lang, store, now: NOW }, query)).map((x) => x.id);
  const connector = connectorFor(app, KEY, { store, assetUrl, platformUrl: BASE })!;
  const ask = async (q: ItemsQuery) => {
    const [path, params] =
      source === "courses"
        ? [["courses"], { per_page: String(q.limit), orderby: q.sort === "popular" ? "popular" : "newest" }]
        : [["store", "products"], { per_page: String(q.limit), orderby: q.sort, ...(q.category_id ? { category: String(q.category_id) } : {}), ...(q.featured ? { featured: "true" } : {}), ...(q.on_sale ? { on_sale: "true" } : {}), ...(q.max_price ? { max_price: String(q.max_price) } : {}) }];
    const result = await connector.handle({ method: "GET", path: path as string[], query: new URLSearchParams(params as Record<string, string>), body: undefined, user: null, now: NOW, lang });
    return ((result?.body as { items?: { id: number }[] } | undefined)?.items ?? []).map((x) => String(x.id));
  };
  let ids = await ask(query);
  if (!ids.length && source === "products") for (const next of productFallbacks(query)) if ((ids = await ask(next)).length) break;
  return ids;
}

/** What each course's and car's card says that the editor's lists don't: a free one's price, its category or make. */
async function cardFacts({ app, store }: Demo, lang: Lang): Promise<Map<string, Pick<PhoneEntry, "price" | "tag" | "line">>> {
  const query: ItemsQuery = { limit: 50, category_id: null, featured: false, sort: "newest", ids: [] };
  if (app.appType === "lms") {
    const connector = connectorFor(app, KEY, { store, assetUrl, platformUrl: BASE })!;
    const result = await connector.handle({ method: "GET", path: ["courses"], query: new URLSearchParams({ per_page: "50" }), body: undefined, user: null, now: NOW, lang });
    const items = ((result?.body as { items?: Record<string, unknown>[] } | undefined)?.items ?? []).flatMap((c) => courseItem(c, lang) ?? []);
    return new Map(items.map((c) => [c.id, { price: c.price_label, tag: c.tag }]));
  }
  if (app.appType === "car_showroom") return new Map((await itemResolver("showroom_cars")!({ appId: app.id, userId: null, lang, store, now: NOW }, query)).map((c) => [c.id, { tag: c.tag }]));
  return new Map();
}

const FLIGHT_WORDS: Record<Lang, { direct: string; oneStop: string; time: (h: number, m: number) => string }> = {
  en: { direct: "Direct", oneStop: "1 stop", time: (h, m) => `${h}h ${m}m` },
  ar: { direct: "مباشرة", oneStop: "توقف واحد", time: (h, m) => `${h} س ${m} د` },
  tr: { direct: "Aktarmasız", oneStop: "1 aktarma", time: (h, m) => `${h} sa ${m} dk` },
};

/** What the app's screens list that no list of a page has: a restaurant's dishes, a hotel's rooms, the flights, the teachers. */
async function rowsOf({ app, store }: Demo, pick: Pickable, lang: Lang): Promise<NonNullable<PhoneContent["rows"]>> {
  const t = (text: string) => say(text, lang);
  const pounds = (cents: number, currency: string) => formatCents(cents, currency as CatalogCurrency);
  if (app.appType === "food") {
    const id = Number(pick.items.restaurants![0]!.id);
    const menu = await store.getRestaurantMenu(app.id, id);
    const dishes = (menu?.sections ?? []).flatMap((s) => s.dishes).slice(0, 6);
    return { dishes: dishes.map((d) => ({ id: String(d.id), title: t(d.name), imageUrl: d.imageAssetId ? assetUrl(d.imageAssetId) : null, price: pounds(d.priceCents, "EGP") })) };
  }
  if (app.appType === "travel") {
    // Each route once, on its first day.
    const all = await store.listTravelFlights(app.id);
    const flights = all.filter((f, i) => all.findIndex((o) => o.from.code === f.from.code && o.to.code === f.to.code) === i);
    const words = FLIGHT_WORDS[lang];
    return {
      rooms: (await store.listTravelRooms(app.id, Number(pick.items.hotels![0]!.id))).map((r) => ({ id: String(r.id), title: t(r.name), imageUrl: r.photos[0] ? assetUrl(r.photos[0]) : null, price: pounds(r.nightlyCents, "USD") })),
      flights: flights.slice(0, 6).map((f) => ({
        id: String(f.id),
        title: `${t(f.from.city)} – ${t(f.to.city)}`,
        subtitle: [f.departs.slice(11), words.time(Math.floor(f.minutes / 60), f.minutes % 60), f.stops ? `${words.oneStop}${f.via ? ` · ${f.via}` : ""}` : words.direct].join(" · "),
        price: pounds(Math.min(...f.fares.map((x) => x.cents)), "USD"),
      })),
    };
  }
  if (app.appType === "lms" && pick.faculty) return { teachers: pick.faculty.map((m) => ({ id: String(m.id), title: t(m.name), subtitle: t(m.subjects.join(" · ")) })) };
  if (app.appType === "school") return { parts: schoolParts(lang) };
  return {};
}

/** 295.10 The product their product pages open on, as its own page in the app says it: the first, as the app lists them, that fills the most of them. */
async function productPageOf({ app, store }: Demo, pick: Pickable, asked: ReadonlySet<string>, lang: Lang): Promise<ProductPage | null> {
  if (!asked.size) return null;
  const connector = connectorFor(app, KEY, { store, assetUrl, platformUrl: BASE })!;
  let best: ProductPage | null = null;
  for (const e of pick.items.products ?? []) {
    const page = await readProductPage(app, connector, e.id, NOW, lang);
    if (page && (!best || fills(page, asked) > fills(best, asked))) best = page;
  }
  return best;
}

/** All an app's phones could show, in a language, its photos under the platform's addresses. */
async function contentOf(demo: Demo, queries: ReturnType<typeof queriesOf>, asked: ReadonlySet<string>, lang: Lang): Promise<PhoneContent> {
  const { app, store, english } = demo;
  const t = (text: string) => (english ? say(text, lang) : text);
  const pick = await pickableContent(app, { store, key: KEY, assetUrl, platformUrl: BASE, lang }, NOW);
  const facts = await cardFacts(demo, lang);
  const entry = (source: ItemSource) => (e: NonNullable<Pickable["items"][ItemSource]>[number]): PhoneEntry => {
    const { sale, badge, ...rest } = { ...e, ...facts.get(e.id) };
    // A school's news has its day there, which follows the clock.
    const news = source === "school_news" && badge ? { daysAgo: Math.round((Date.parse(NOW.toISOString().slice(0, 10)) - Date.parse(badge)) / DAY) } : null;
    // A project's badge is the app's own word, in the reader's language already.
    return {
      ...rest,
      title: t(e.title),
      subtitle: e.subtitle ? t(e.subtitle) : null,
      imageUrl: DRAWN.get(e.title) && source !== "products" ? DRAWN.get(e.title) : e.imageUrl,
      ...(rest.tag ? { tag: t(rest.tag) } : {}),
      ...(news ?? { badge: badge && source !== "realty_projects" ? t(badge) : (badge ?? null) }),
      ...(sale ? { sale: { was: sale.was, now: sale.now, percentOff: sale.percentOff } } : {}),
    };
  };
  const items = Object.fromEntries((Object.entries(pick.items) as [ItemSource, NonNullable<Pickable["items"][ItemSource]>][]).map(([source, list]) => [source, list.map(entry(source))]));
  const lists: Record<string, string[]> = {};
  for (const { source, query } of queries) lists[listKey(source, query)] = await answered(demo, source, query, lang);
  const shop = pick.commerce;
  return tidy({
    items,
    lists,
    categories: Object.fromEntries(Object.entries(pick.categories).map(([source, all]) => [source, all.map((c) => ({ ...c, name: t(c.name) }))])),
    rows: await rowsOf(demo, pick, lang),
    productPage: await productPageOf(demo, pick, asked, lang),
    ...(shop
      ? {
          // Its name is in each language in every demo.
          sales: shop.flashSales.map(({ id, title, percentOff, remaining, total, productIds }) => ({ id, title, percentOff, remaining, total, productIds })),
          coupons: shop.coupons.map((c) => ({ code: c.code, percentOff: c.percentOff, amountOff: c.amountOff })),
          sizeChart: shop.sizeChart,
          deliverySlots: shop.deliverySlots,
          tradeIn: shop.tradeIn,
          pcBuilder: shop.pcBuilder,
          listingFilter: shop.listingFilter ? { name: t(shop.listingFilter.name), values: shop.listingFilter.values.map((v) => ({ ...v, label: t(v.label) })) } : null,
          boutiques: shop.boutiques?.length ? shop.boutiques : null,
        }
      : {}),
  } as unknown as PhoneContent);
}

/** Maarad, whose boutiques /start makes with an app of its look: in a language, a Saudi shop as its pictures on the site show it. */
async function maarad(lang: Lang, blob: Demo["blob"]): Promise<Demo> {
  const store = new MemoryStore();
  const { client } = await registerClient(store, { name: "Maarad", email: "maarad@yallapp.test", whatsapp: "+966500000000", siteUrl: "", password: null }, NOW);
  const { app } = await makeFromDemo(store, { clientId: client.id, plan: null, lang }, { demo: "clothes", template: "clothes_maarad", name: "Maarad", colour: "#1F5C4A", logoAssetId: null, iconAssetId: null }, NOW);
  return { app, store, blob, english: false };
}

/** 311 A shop started from a store look, with the garments its scenes draw. */
async function looks(lang: Lang, blob: Demo["blob"]): Promise<Demo> {
  const store = new MemoryStore();
  const { client } = await registerClient(store, { name: "Looks", email: "looks@yallapp.test", whatsapp: "+966500000000", siteUrl: "", password: null }, NOW);
  const { app } = await makeFromDemo(store, { clientId: client.id, plan: null, lang }, { demo: "clothes", template: "clothes_sabgha", name: "Sabgha", colour: "#6E1F2C", logoAssetId: null, iconAssetId: null }, NOW);
  return { app, store, blob, english: false };
}

/** What the demos show now, only what their templates' pages draw. About ten seconds. */
export async function demoContentsNow(): Promise<PhoneContents> {
  const folder = mkdtempSync(join(tmpdir(), "yallapp-phones-"));
  const had = { blobs: process.env.YALLAPP_BLOBS_DIR, url: process.env.APP_URL };
  Object.assign(process.env, { YALLAPP_BLOBS_DIR: folder, APP_URL: BASE });
  try {
    const store = new MemoryStore();
    const blobs = new Map<string, Buffer>();
    const made = await setupDemoApps(
      { store, encryptionKey: KEY, putBlob: async (key, data) => void blobs.set(key, data), assetUrl, platformUrl: BASE, contact: { whatsapp: "+905440000000", email: "info@yallapp.test" }, actorEmail: "admin@yallapp.test", now: NOW },
      STUDIO_DEMO_TYPES,
    );
    const pages = pagesByContent();
    const raw: { key: string; lang: Lang; demo: Demo; content: PhoneContent }[] = [];
    for (const [key, of] of pages) {
      const queries = queriesOf(of);
      const asked = askedOfProduct(of);
      for (const lang of PHONE_LANGS) {
        const demo: Demo =
          key === "clothes_maarad"
            ? await maarad(lang, (k) => (existsSync(join(folder, k)) ? readFileSync(join(folder, k)) : null))
            : key === LOOKS_CONTENT
              ? await looks(lang, (k) => (existsSync(join(folder, k)) ? readFileSync(join(folder, k)) : null))
            : { app: (await store.getAppById(made.apps.find((a) => a.type === key)!.appId))!, store, blob: (k) => blobs.get(k) ?? null, english: ENGLISH_ONLY.includes(key) };
        raw.push({ key, lang, demo, content: contentFor(await contentOf(demo, queries, asked, lang), of) });
      }
    }
    // The photos: the site's files with the same bytes.
    const bytes = new Map<string, Buffer>();
    const wanted: { of: (typeof raw)[number]; text: string; ids: string[] }[] = [];
    for (const of of raw) {
      const text = JSON.stringify(of.content);
      const ids = [...new Set([...text.matchAll(new RegExp(ASSET, "g"))].map((m) => m[1]!))];
      for (const id of ids) {
        const asset = await of.demo.store.getAsset(id);
        const data = asset ? of.demo.blob(asset.blobKey) : null;
        if (data) bytes.set(id, data);
      }
      wanted.push({ of, text, ids });
    }
    const files = publicFiles(new Set([...bytes.values()].map((d) => d.length)));
    const out: PhoneContents = {};
    for (const { of, text, ids } of wanted) {
      let mapped = text;
      for (const id of ids) {
        const file = bytes.has(id) ? files.get(sha(bytes.get(id)!)) : undefined;
        if (!file) throw new Error(`A picture of the ${of.key} demo (${id}) isn't one of the site's files: phones on the market can't show it`);
        mapped = mapped.replaceAll(assetUrl(id), file);
      }
      (out[of.key] ??= {} as Record<Lang, PhoneContent>)[of.lang] = JSON.parse(mapped) as PhoneContent;
    }
    return out;
  } finally {
    rmSync(folder, { recursive: true, force: true });
    for (const [name, value] of [["YALLAPP_BLOBS_DIR", had.blobs], ["APP_URL", had.url]] as const) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  }
}

