import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { encryptPaymentKeys } from "@/lib/catalog/settings";
import { DEFAULT_CATALOG_SETTINGS, DEFAULT_HOSTED_SETTINGS, type App } from "@/lib/data/types";
import type { MemoryStore } from "@/lib/data/memory";
import { pageFontFamilies, servedAppearance } from "@/lib/fonts/look";
import { CatalogConnector } from "@/lib/hosted/connectors/catalog";
import { LogSender } from "@/lib/hosted/otp-sender";
import { handleHosted, type HostedContext } from "@/lib/hosted/service";
import { APP_SCREENS, screenSrc, WEBP_SCREENS } from "@/lib/marketing";
import { screenAltFor } from "@/lib/marketing-lang";
import { saveDraft } from "@/lib/pages/layout";
import { BUILT_IN_APP_DEFAULTS, defaultLayout } from "@/lib/pages/defaults";
import { itemSourcesFor } from "@/lib/pages/sources";
import { STUDIO_NODE_TYPES, type StudioNode, type StudioPage } from "@/lib/pages/types";
import { parseStudioPage } from "@/lib/pages/validate";
import { MAARAD_BOUTIQUES, MAARAD_COUPON, MAARAD_FLASH_SALE, makeMaaradSamples, removeMaaradSamples } from "@/lib/samples/maarad";
import { removeAllSamples } from "@/lib/samples/remove";
import { APP_WORDS, en as appEn } from "@/lib/studio/app-words";
import { MAARAD_IDS, MAARAD_INK, MAARAD_PROJECT, MAARAD_SHOWCASE_NAMES, MAARAD_TEMPLATE_ID, maaradHome } from "@/lib/studio/maarad";
import { MAARAD_WORDS } from "@/lib/studio/words/maarad";
import { ELEMENTS, newNode } from "@/lib/studio/elements";
import { shopElementsOf, shopTypeOfDesign } from "@/lib/studio/shop-types";
import { startLayout } from "@/lib/studio/start";
import { TEMPLATES, templatesFor, type SectionContext, type SectionWord } from "@/lib/studio/sections";
import { projectTemplatePicture } from "@/lib/studio/project-templates";
import { dashboardMessages } from "@/i18n/dashboard";
import { expectContract } from "./contract";
import { KEY, setupClient } from "./helpers";

/**
 * 289 Maarad, the clothes marketplace's premium template (lib/studio/maarad.ts),
 * the `boutiques` element and its samples (lib/samples/maarad.ts); and the
 * app's pictures of it: a project started from it with its samples, as the
 * hosted API serves its pages, boutiques, a product and a cart from three
 * boutiques (mobile/test/support/maarad/<lang>.json, read by
 * mobile/test/screenshots/maarad_screenshots_test.dart). On a fixed day,
 * so the files stay the same. YALLAPP_WRITE_MAARAD_SHOTS=1 writes them again.
 */

const NOW = new Date("2027-03-01T08:00:00Z");
const BASE = "https://demo.yallapp.test";
const FOLDER = join(process.cwd(), "..", "..", "mobile", "test", "support", "maarad");
/** The samples' pictures by their names, served from the platform's public folders. */
const assetUrl = (id: string) => (id.startsWith("logo-") ? `${BASE}/maarad/boutique-${id.slice(5)}.png` : `${BASE}/clothes-photos/${id.replace(/^cl-/, "")}.jpg`);

const STORE_APP: Pick<App, "appType" | "backend" | "vertical"> = { appType: "store", backend: "hosted", vertical: null };
const LANGS = { default: "en" as const, available: ["en" as const, "ar" as const, "tr" as const] };
const words = (lang: "en" | "ar" | "tr", app = "Maarad") => (word: SectionWord) => String(APP_WORDS[lang][word]).replaceAll("{app}", app);

function nodes(node: StudioNode, out: StudioNode[] = []): StudioNode[] {
  out.push(node);
  for (const c of node.children ?? []) nodes(c, out);
  if (node.card) nodes(node.card, out);
  return out;
}

function ctxOf(lang: "en" | "ar" | "tr" = "en", picture = true): SectionContext {
  let n = 0;
  return { brand: MAARAD_INK.ink, source: "products", app: "Maarad", lang, w: words(lang), newId: () => `mr-${++n}`, ...(picture ? { picture: (f: string) => `${BASE}/design-pictures/${f}` } : {}) };
}

/** 289 One id, so the pictures' data stays the same run after run. */
const APP_ID = "c0ffee28-9000-4289-8289-000000000289";

async function marketplace(lang: "en" | "ar"): Promise<{ store: MemoryStore; app: App }> {
  const { store } = await setupClient();
  const client = (await store.listClients({ filter: "all", now: NOW }))[0]!.client;
  const base = newApp(client.id, null, NOW, "store");
  const app: App = {
    ...base,
    id: APP_ID,
    section: "studio",
    backend: "hosted",
    appName: MAARAD_SHOWCASE_NAMES.clothes_maarad[lang],
    design: MAARAD_TEMPLATE_ID,
    websiteDoneAt: NOW,
    connector: { kind: "catalog" },
    primaryColor: MAARAD_PROJECT.primary,
    hostedSettings: { ...DEFAULT_HOSTED_SETTINGS, ...base.hostedSettings, defaultCountryCode: "+966", studioScreens: MAARAD_PROJECT.screens(BASE) },
    catalogSettings: { ...DEFAULT_CATALOG_SETTINGS, currency: "SAR", shippingCents: 2500, freeShippingOverCents: 50000, payment: encryptPaymentKeys(APP_ID, "sandbox-api", "sandbox-secret", true, KEY) },
  };
  await store.createApp(app);
  // The photos' and wordmarks' names as their assets.
  await makeMaaradSamples({ store, now: NOW, lang, picture: async (name) => name, logo: async (key) => `logo-${key}` }, app);
  return { store, app: (await store.getAppById(app.id))! };
}

describe("289 Maarad, the clothes marketplace's template", () => {
  const template = TEMPLATES.find((t) => t.id === MAARAD_TEMPLATE_ID)!;

  it("is registered for a store without a vertical, recommended and new, the whole project, a clothes shop", () => {
    expect(MAARAD_IDS).toEqual(["clothes_maarad"]);
    expect(template).toMatchObject({ fits: { types: ["store"], plain: true }, recommended: true, isNew: true });
    expect(template.project).toBe(MAARAD_PROJECT);
    expect(template.demo).toBeUndefined();
    expect(templatesFor({ type: "store", vertical: null }).map((t) => t.id)).toContain(MAARAD_TEMPLATE_ID);
    expect(templatesFor({ type: "store", vertical: "restaurant" }).map((t) => t.id)).not.toContain(MAARAD_TEMPLATE_ID);
    expect(templatesFor({ type: "lms", vertical: null }).map((t) => t.id)).not.toContain(MAARAD_TEMPLATE_ID);
    expect(shopTypeOfDesign(MAARAD_TEMPLATE_ID)?.id).toBe("clothes");
    expect(shopElementsOf({ appType: "store", vertical: null, design: MAARAD_TEMPLATE_ID })).toBe("clothes");
    expect(projectTemplatePicture(template)).toBe("/screens/maarad-home.webp");
    for (const lang of ["en", "ar", "tr"] as const) {
      const studio = dashboardMessages(lang).studio as unknown as Record<string, string>;
      expect(studio.tpl_clothes_maarad, lang).toBeTruthy();
      expect(studio.tplText_clothes_maarad, lang).toBeTruthy();
    }
  });

  it("has its words in English, Arabic and Turkish, each in the app's words", () => {
    const keys = Object.keys(MAARAD_WORDS.en);
    expect(keys.length).toBeGreaterThan(40);
    for (const lang of ["ar", "tr"] as const) expect(Object.keys(MAARAD_WORDS[lang]).sort()).toEqual([...keys].sort());
    for (const lang of ["en", "ar", "tr"] as const) {
      for (const key of keys) {
        const value = (MAARAD_WORDS[lang] as Record<string, string>)[key]!;
        expect(value.trim(), `${lang} ${key}`).not.toBe("");
        expect((APP_WORDS[lang] as Record<string, string>)[key], `${lang} ${key}`).toBe(value);
      }
    }
    expect(MAARAD_WORDS.ar.mrdBoutiques).toMatch(/[؀-ۿ]/);
  });

  it("makes a valid home of Studio's own elements only, in each language, with its translations", () => {
    const allowed = new Set<string>(STUDIO_NODE_TYPES);
    for (const lang of ["en", "ar", "tr"] as const) {
      const page = template.make(ctxOf(lang));
      const all = nodes(page.body);
      for (const n of all) expect(allowed.has(n.type), n.type).toBe(true);
      const types = new Set(all.map((n) => n.type));
      for (const t of ["marquee", "search", "stories", "slider", "photo_hero", "categories", "boutiques", "flash_sale", "coupon", "items"]) expect(types.has(t as StudioNode["type"]), t).toBe(true);
      // Both boutiques' styles, the recently viewed list, new arrivals, best sellers and the cheapest first.
      expect(all.filter((n) => n.type === "boutiques").map((n) => n.boutiques?.style)).toEqual(["rail", "logos"]);
      expect(all.some((n) => n.type === "items" && n.recent)).toBe(true);
      expect(all.filter((n) => n.type === "items" && !n.recent).map((n) => n.query?.sort)).toEqual(["newest", "popular", "price_asc"]);
      const result = parseStudioPage(page, STORE_APP, LANGS);
      expect(result.ok, JSON.stringify(result.ok ? [] : result.errors.slice(0, 5))).toBe(true);
      if (lang === "en") {
        const marquee = all.find((n) => n.type === "marquee")!;
        expect(marquee.translations?.ar?.text).toBe(MAARAD_WORDS.ar.mrdTicker);
      }
    }
  });

  it("uses fonts from the platform's library with Arabic letters, flat colours and no gradient", () => {
    const fonts = JSON.parse(readFileSync(join(process.cwd(), "src", "lib", "fonts", "google-fonts.json"), "utf8")) as { families: { family: string; arabic?: boolean }[] };
    const byName = new Map(fonts.families.map((f) => [f.family, f]));
    const page = maaradHome(ctxOf());
    const families = new Set([MAARAD_PROJECT.appearance.font_family!, MAARAD_PROJECT.appearance.arabic_font!, ...nodes(page.body).map((n) => n.font?.family).filter((f): f is string => !!f)]);
    expect([...families].sort()).toEqual(["Alexandria", "Readex Pro"]);
    for (const f of families) expect(byName.get(f)?.arabic, f).toBe(true);
    const text = JSON.stringify([page, MAARAD_PROJECT.tab_bar, MAARAD_PROJECT.appearance, MAARAD_PROJECT.pages!(ctxOf()), MAARAD_PROJECT.screens(BASE)]);
    expect(text).not.toMatch(/gradient|"glow"|linear-|radial-/i);
    expect(MAARAD_PROJECT.appearance).toMatchObject({ light_background: "#F7F6F3", dark_background: "#0E0E10", light_surface: "#FFFFFF", dark_surface: "#18181B" });
    // The platform's own photos and marks, each there and credited.
    const credits = readFileSync(join(process.cwd(), "public", "clothes-photos", "CREDITS.md"), "utf8");
    for (const url of new Set(text.match(/\/clothes-photos\/[a-z0-9-]+\.jpg/g) ?? [])) {
      expect(existsSync(join(process.cwd(), "public", url)), url).toBe(true);
      expect(credits, url).toContain(url.split("/").pop()!);
    }
    for (const file of ["mark-maarad.png", ...MAARAD_BOUTIQUES.map((b) => `boutique-${b.key}.png`)]) {
      expect(existsSync(join(process.cwd(), "public", "maarad", file)), file).toBe(true);
      expect(readFileSync(join(process.cwd(), "public", "maarad", "CREDITS.md"), "utf8")).toContain(file);
    }
  });

  it("is the whole project: its bar, tabs, product page and screens in its colours", () => {
    expect(MAARAD_PROJECT.tab_bar).toMatchObject({ design: "float", background: "#FFFFFF", active: MAARAD_INK.ink });
    const pages = MAARAD_PROJECT.pages!(ctxOf());
    expect(pages.map((p) => p.slug)).toEqual(["product"]);
    expect(pages[0]!.studio.screen).toBe("product");
    expect(pages[0]!.title).toBe(appEn.pProductPage);
    const screens = MAARAD_PROJECT.screens(BASE);
    expect(screens.sign_in?.image_url).toBe(`${BASE}/clothes-photos/street-walk.jpg`);
    expect(screens.launch?.logo_url).toBe(`${BASE}/maarad/mark-maarad.png`);
  });
});

describe("289 the boutiques element", () => {
  const ok = (node: StudioNode, app: Pick<App, "appType" | "backend" | "vertical"> = STORE_APP) => parseStudioPage({ body: { id: "root", type: "column", children: [node] } } as StudioPage, app, LANGS);

  it("is offered to stores only, starting as a rail of eight", () => {
    const entry = ELEMENTS.find((e) => e.type === "boutiques")!;
    expect(entry).toMatchObject({ only: "store", group: "premium" });
    const made = newNode("boutiques", { source: "products", brand: "#000000", text: () => "", newId: () => "b1" });
    expect(made.boutiques).toEqual({ style: "rail", count: 8 });
    expect(ok(made).ok).toBe(true);
  });

  it("takes its style, a whole count from 1 to 20 and a short title; never outside a shop", () => {
    const node = (boutiques: unknown): StudioNode => ({ id: "b", type: "boutiques", boutiques } as StudioNode);
    for (const style of ["rail", "grid", "logos"]) expect(ok(node({ style, count: 1, title: "Ours" })).ok, style).toBe(true);
    expect(ok(node({ style: "row" })).ok).toBe(false);
    expect(ok(node({ count: 0 })).ok).toBe(false);
    expect(ok(node({ count: 21 })).ok).toBe(false);
    expect(ok(node({ count: 2.5 })).ok).toBe(false);
    expect(ok(node({ title: "x".repeat(121) })).ok).toBe(false);
    expect(ok(node({ style: "rail" }), { appType: "lms", backend: "hosted", vertical: null }).ok).toBe(false);
  });
});

describe("289 Maarad's samples", () => {
  it("are seven boutiques, Lujain's pieces each sold by one, a flash sale across four and the code, all samples", async () => {
    const { store, app } = await marketplace("ar");
    const vendors = (await store.listRestaurants(app.id)).filter((r) => r.kind === "boutique");
    expect(vendors.map((v) => v.name)).toEqual(MAARAD_BOUTIQUES.map((b) => b.name.ar));
    expect(vendors.every((v) => v.sample && v.logoAssetId?.startsWith("logo-") && v.coverAssetId?.startsWith("cl-"))).toBe(true);
    const products = await store.listCatalogProducts(app.id);
    expect(products.length).toBeGreaterThan(40);
    expect(products.every((p) => p.sample && p.vendorId && vendors.some((v) => v.id === p.vendorId))).toBe(true);
    for (const v of vendors) expect(products.some((p) => p.vendorId === v.id), v.name).toBe(true);
    // Sizes and colours, sale prices.
    expect(products.some((p) => p.variants?.attributes.some((a) => a.name === "Size"))).toBe(true);
    expect(products.filter((p) => p.salePriceCents !== null).length).toBeGreaterThan(2);
    const [sale] = await store.listFlashSales(app.id);
    expect(sale!.productIds).toHaveLength(MAARAD_FLASH_SALE.skus.length);
    expect(new Set(sale!.productIds.map((id) => products.find((p) => p.id === id)!.vendorId)).size).toBeGreaterThanOrEqual(4);
    expect(await store.getCatalogCouponByCode(app.id, MAARAD_COUPON.code)).toMatchObject({ public: true, value: 20 });
  });

  it("go with Remove all samples: the boutiques, the sale and the unused code", async () => {
    const { store, app } = await marketplace("en");
    const removed = await removeAllSamples({ store, now: NOW, deleteBlob: async () => {} }, app.id);
    expect(removed).toBeGreaterThan(40);
    expect(await store.listCatalogProducts(app.id)).toHaveLength(0);
    expect((await store.listRestaurants(app.id)).filter((r) => r.kind === "boutique")).toHaveLength(0);
    expect(await store.listFlashSales(app.id)).toHaveLength(0);
    expect(await store.getCatalogCouponByCode(app.id, MAARAD_COUPON.code)).toBeNull();
    expect(await removeMaaradSamples(store, app, new Set())).toEqual({ removed: 0, assets: [] });
  });

  it("aren't made twice, nor in a shop with products of its own", async () => {
    const { store, app } = await marketplace("en");
    const count = (await store.listCatalogProducts(app.id)).length;
    expect(await makeMaaradSamples({ store, now: NOW, lang: "en", picture: async (n) => n, logo: async (k) => k }, app)).toBe(false);
    expect(await store.listCatalogProducts(app.id)).toHaveLength(count);
  });
});

function check(name: string, data: string): void {
  const file = join(FOLDER, name);
  if (process.env.YALLAPP_WRITE_MAARAD_SHOTS) {
    mkdirSync(FOLDER, { recursive: true });
    writeFileSync(file, data);
  }
  expect(readFileSync(file, "utf8"), `mobile/test/support/maarad/${name} is out of date`).toBe(data);
}

describe("289 Maarad's pictures for the website (mobile/test/support/maarad)", () => {
  it.each(["en", "ar"] as const)("%s: the project, its boutiques, a product and a cart from three boutiques as the hosted API serves them", async (lang) => {
    const { store, app } = await marketplace(lang);
    const template = TEMPLATES.find((t) => t.id === MAARAD_TEMPLATE_ID)!;
    const ctx: SectionContext = { ...ctxOf("en"), app: app.appName!, source: itemSourcesFor(app)[0] ?? null };
    const ready = { ...defaultLayout(app, BUILT_IN_APP_DEFAULTS, NOW), languages: { default: "en" as const, available: ["en" as const, "ar" as const, "tr" as const] } };
    const layout = startLayout(app, template, ready, NOW, ctx, null);
    const saved = await saveDraft(store, app, layout, NOW);
    expect(saved.ok, saved.ok ? "" : saved.errors.slice(0, 3).join("; ")).toBe(true);
    const sender = new LogSender();
    const call = async (method: string, route: string, options: { query?: Record<string, string>; params?: string[]; body?: unknown } = {}) => {
      let concrete = route;
      for (const param of options.params ?? []) concrete = concrete.replace(/\{[^}]+\}/, param);
      const context: HostedContext = {
        store,
        app,
        active: true,
        now: NOW,
        ip: "203.0.113.9",
        secret: "test-hosted-secret",
        sender,
        push: false,
        assetUrl,
        platformUrl: "https://yallapp.test",
        preview: { draft: true },
        connector: new CatalogConnector({ store, app, assetUrl, platformUrl: "https://yallapp.test", boutiques: true }),
      };
      const result = await handleHosted(context, { method, path: concrete.split("/").filter(Boolean), query: new URLSearchParams(options.query ?? {}), body: options.body, token: null, headers: new Headers({ "accept-language": lang }) });
      expectContract(method, route, result);
      expect(result.status, `${method} ${concrete}`).toBeLessThan(300);
      return result.body as Record<string, unknown>;
    };
    const platform = { platform: "android" };
    const out: Record<string, unknown> = { app_name: app.appName };
    out.config = await call("GET", "/config", { query: { ...platform, app_version: "1.0.0" } });
    out.appearance = servedAppearance(layout.appearance, BASE, [], pageFontFamilies(layout.pages, layout.appearance));
    out.navigation = await call("GET", "/pages", { query: platform });
    const pages: Record<string, unknown> = {};
    for (const page of layout.pages.filter((p) => p.slug === "home" || p.slug === "product")) pages[page.slug] = await call("GET", "/pages/{slug}", { params: [page.slug], query: platform });
    out.pages = pages;
    out.categories = await call("GET", "/store/categories");
    const vendors = (await call("GET", "/store/vendors")).vendors as { id: number; name: string; productCount: number }[];
    expect(vendors).toHaveLength(MAARAD_BOUTIQUES.length);
    out.vendors = vendors;
    // Nawar Atelier's page: its products.
    const nawar = vendors[0]!;
    out.vendor_products = { [nawar.id]: await call("GET", "/store/products", { query: { vendor: String(nawar.id), per_page: "20" } }) };
    out.products = await call("GET", "/store/products", { query: { per_page: "20" } });
    // The camel wrap dress's page, sold by Nawar.
    const all = await store.listCatalogProducts(app.id);
    const dress = all.find((p) => p.name === "Camel wrap midi dress")!;
    const detail: Record<string, unknown> = {};
    for (const p of [dress]) detail[p.id] = await call("GET", "/store/products/{product_id}", { params: [String(p.id)] });
    out.product_id = dress.id;
    out.product = detail;
    // A cart from three boutiques: the red dress in M (Nawar), the floral bag (Kohl) and the stacked bracelets (Lulu).
    const red = all.find((p) => p.name === "Red front-slit midi dress")!;
    const bag = all.find((p) => p.name === "Floral shoulder bag")!;
    const bracelets = all.find((p) => p.name === "Stacked bracelets")!;
    const sized = red.variants!.items.find((i) => i.stock !== 0 && i.values[0] === "M" && i.values[1] === "Red")!;
    const lines = [
      { product_id: red.id, variation_id: sized.id, quantity: 1 },
      { product_id: bag.id, quantity: 1 },
      { product_id: bracelets.id, quantity: 2 },
    ];
    const quote = await call("POST", "/store/cart", { body: { lines } });
    expect(new Set((quote.lines as { vendorId?: number; vendor_id?: number }[]).map((l) => l.vendorId ?? l.vendor_id)).size).toBe(3);
    out.cart = { lines, quote };
    out.flash_sales = await call("GET", "/store/flash-sales");
    check(`${lang}.json`, `${JSON.stringify(out, null, 1)}\n`);
  });
});

describe("289 Maarad's pictures on the website", () => {
  const NAMES = ["maarad-home", "maarad-home-2", "maarad-home-dark", "maarad-home-ar", "maarad-boutique", "maarad-product", "maarad-cart", "maarad-boutiques"];

  it("has each picture as a small WebP, with its words in English, Arabic and Turkish", () => {
    const own = APP_SCREENS.filter((s) => s.startsWith("maarad-"));
    expect([...own].sort()).toEqual([...NAMES].sort());
    for (const name of own) {
      expect(WEBP_SCREENS.has(name), name).toBe(true);
      expect(screenSrc(name)).toBe(`/screens/${name}.webp`);
      const file = join(process.cwd(), "public", "screens", `${name}.webp`);
      expect(existsSync(file), file).toBe(true);
      expect(statSync(file).size, name).toBeLessThan(160_000);
      for (const lang of ["en", "ar", "tr"] as const) expect(screenAltFor(lang)[name]?.trim(), `${name} ${lang}`).toBeTruthy();
      expect(screenAltFor("ar")[name]).toMatch(/[؀-ۿ]/);
    }
  });
});
