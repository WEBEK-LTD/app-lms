import { existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LookSceneCanvas } from "@/components/studio/look-scene";
import { LOOK_SCENE_HEIGHTS } from "@/lib/studio/look-scene-heights";
import { newApp } from "@/lib/app/setup";
import { detailsFormText, optionExtras, parseDetailsForm, valuePhoto } from "@/lib/catalog/details";
import { encryptPaymentKeys } from "@/lib/catalog/settings";
import { DEFAULT_CATALOG_SETTINGS, DEFAULT_HOSTED_SETTINGS, type App } from "@/lib/data/types";
import type { MemoryStore } from "@/lib/data/memory";
import { pageFontFamilies, servedAppearance } from "@/lib/fonts/look";
import { CatalogConnector } from "@/lib/hosted/connectors/catalog";
import { LogSender } from "@/lib/hosted/otp-sender";
import { handleHosted, type HostedContext } from "@/lib/hosted/service";
import { saveDraft } from "@/lib/pages/layout";
import { BUILT_IN_APP_DEFAULTS, defaultLayout } from "@/lib/pages/defaults";
import { itemSourcesFor } from "@/lib/pages/sources";
import { LOOK_SCENES, STORE_LOOKS, type StudioNode, type StudioPage } from "@/lib/pages/types";
import { parseStudioPage } from "@/lib/pages/validate";
import { APP_WORDS } from "@/lib/studio/app-words";
import { LOOK_COLOURS, LOOK_PIECES, LOOK_SIZES, isStoreLook, makeLookSamples } from "@/lib/samples/looks";
import type { SampleLang } from "@/lib/samples/content";
import { sourcesIn } from "@/lib/samples/sources";
import { onlyNight } from "@/lib/studio/page-colours";
import { seedSamples } from "@/lib/samples/seed";
import { removeAllSamples } from "@/lib/samples/remove";
import { projectTemplatePicture } from "@/lib/studio/project-templates";
import { ar } from "@/i18n/messages/ar";
import { en } from "@/i18n/messages/en";
import { tr } from "@/i18n/messages/tr";
import { ELEMENTS, LOOK_SCENE_ELEMENT, newNode } from "@/lib/studio/elements";
import { shopTypeOfDesign } from "@/lib/studio/shop-types";
import { TEMPLATES, type SectionContext, type SectionWord } from "@/lib/studio/sections";
import { startLayout } from "@/lib/studio/start";
import { lookOfTemplate, STORE_LOOK_IDS, STORE_LOOKS_SPEC, storeLookProject, storeLookTemplates } from "@/lib/studio/store-looks";
import { STORE_LOOKS_OPEN } from "@/lib/studio/store-looks-open";
import { dashboardMessages } from "@/i18n/dashboard";
import { expectContract } from "./contract";
import { KEY, setupClient } from "./helpers";

/**
 * 311 The seven store looks (lib/studio/store-looks.ts), their living
 * scenes' element (`look_scene`) and each colour's own photo
 * (`ProductDetails.valuePhotos`). YALLAPP_LOOK_DATA=<folder> also writes
 * each look's project as the hosted API serves it, to draw with the app.
 */

const NOW = new Date("2027-03-01T08:00:00Z");
const BASE = "https://demo.yallapp.test";
const APP_ID = "c0ffee31-9000-4311-8311-000000000311";
const LANGS = { default: "ar" as const, available: ["en" as const, "ar" as const, "tr" as const] };
const STORE_APP: Pick<App, "appType" | "backend" | "vertical"> = { appType: "store", backend: "hosted", vertical: null };
/** The language the projects are made and served in (YALLAPP_LOOK_LANG, to draw them in another). */
const SHOWN_LANG = (process.env.YALLAPP_LOOK_LANG ?? "ar") as SampleLang;
const assetUrl = (id: string) => `${BASE}/looks/${id}.png`;

function ctxOf(lang: "en" | "ar" | "tr"): SectionContext {
  let n = 0;
  return { brand: "#111111", source: "products", app: "Lujain", lang, w: (word: SectionWord) => String(APP_WORDS[lang][word]).replaceAll("{app}", "Lujain"), newId: () => `lk-${++n}`, picture: (f: string) => `${BASE}/design-pictures/${f}` };
}

const all = (node: StudioNode, out: StudioNode[] = []): StudioNode[] => {
  out.push(node);
  for (const c of node.children ?? []) all(c, out);
  return out;
};

/** A project started from the look, with the samples it gets (lib/samples/looks.ts). */
async function shop(design: string, lang: SampleLang): Promise<{ store: MemoryStore; app: App; polo: number }> {
  const { store } = await setupClient();
  const client = (await store.listClients({ filter: "all", now: NOW }))[0]!.client;
  const base = newApp(client.id, null, NOW, "store");
  const project = storeLookProject(lookOfTemplate(design as (typeof STORE_LOOK_IDS)[number]));
  const app: App = {
    ...base,
    id: APP_ID,
    section: "studio",
    backend: "hosted",
    appName: "Lujain",
    design,
    websiteDoneAt: NOW,
    connector: { kind: "catalog" },
    primaryColor: project.primary,
    hostedSettings: { ...DEFAULT_HOSTED_SETTINGS, ...base.hostedSettings, defaultCountryCode: "+20", studioScreens: project.screens(BASE) },
    catalogSettings: { ...DEFAULT_CATALOG_SETTINGS, currency: process.env.YALLAPP_LOOK_CURRENCY ?? "EGP", shippingCents: 6000, freeShippingOverCents: 150000, payment: encryptPaymentKeys(APP_ID, "sandbox-api", "sandbox-secret", true, KEY) },
  };
  await store.createApp(app);
  await makeLookSamples({ store, now: NOW, lang, photo: async (name) => name }, app);
  const polo = (await store.listCatalogProducts(app.id)).find((p) => p.name === LOOK_PIECES[0]!.name[lang])!;
  return { store, app: (await store.getAppById(app.id))!, polo: polo.id };
}

describe("311 the look_scene element", () => {
  const ok = (node: unknown, app: Pick<App, "appType" | "backend" | "vertical"> = STORE_APP) => parseStudioPage({ body: { id: "root", type: "column", children: [node] } } as StudioPage, app, LANGS);

  it("is a clothes shop's, starts as the dye bath and takes every look's every scene", () => {
    expect(LOOK_SCENE_ELEMENT).toMatchObject({ type: "look_scene", only: "store" });
    expect(ok(newNode("look_scene", { source: "products", brand: "#000000", text: () => "", newId: () => "l1" })).ok).toBe(true);
    for (const look of STORE_LOOKS) for (const scene of LOOK_SCENES) expect(ok({ id: "l", type: "look_scene", look_scene: { look, scene, count: 4, product_id: 7 }, text: "تسوّق" }).ok, `${look}/${scene}`).toBe(true);
  });

  it("refuses an unknown look or scene, a wrong count or product, and any app but a shop", () => {
    const node = (look_scene: unknown) => ({ id: "l", type: "look_scene", look_scene });
    expect(ok(node(null)).ok).toBe(false);
    expect(ok(node({ look: "neon", scene: "hero" })).ok).toBe(false);
    expect(ok(node({ look: "asli", scene: "footer" })).ok).toBe(false);
    expect(ok(node({ look: "asli", scene: "products", count: 13 })).ok).toBe(false);
    expect(ok(node({ look: "asli", scene: "hero", product_id: 1.5 })).ok).toBe(false);
    expect(ok(node({ look: "asli", scene: "hero" }), { appType: "lms", backend: "hosted", vertical: null }).ok).toBe(false);
  });
});

describe("311 a photo for each colour", () => {
  it("is written as its place, kept, and given back as written", () => {
    const parsed = parseDetailsForm({ detailValuePhotos: "نبيتي: 2\nأخضر: 1" });
    expect(parsed).toEqual({ ok: true, value: { valuePhotos: { "نبيتي": 2, "أخضر": 1 } } });
    expect(parsed.ok && detailsFormText(parsed.value).valuePhotos).toBe("نبيتي: 2\nأخضر: 1");
    expect(parseDetailsForm({ detailValuePhotos: "نبيتي: 0" }).ok).toBe(false);
    expect(parseDetailsForm({ detailValuePhotos: "نبيتي: blue" }).ok).toBe(false);
  });

  it("is the variation's photo, and none when the photo is gone", () => {
    const details = { valuePhotos: { Navy: 2, Red: 9 } };
    expect(valuePhoto(details, ["M", "Navy"], ["a", "b"])).toBe("b");
    expect(valuePhoto(details, ["M", "Red"], ["a", "b"])).toBeNull();
    expect(valuePhoto(null, ["M"], ["a"])).toBeNull();
  });
});

describe("311 the weight each size is for", () => {
  it("is written from-to in kg, kept, served with the size, and refused when wrong", () => {
    const parsed = parseDetailsForm({ detailSizeWeights: "M: 66-75\nL: 75 – 85" });
    expect(parsed).toEqual({ ok: true, value: { sizeWeights: { M: [66, 75], L: [75, 85] } } });
    if (!parsed.ok) return;
    expect(detailsFormText(parsed.value).sizeWeights).toBe("M: 66-75\nL: 75-85");
    expect(optionExtras(parsed.value, "M")).toEqual({ weight_kg: { min: 66, max: 75 } });
    expect(optionExtras(parsed.value, "S")).toEqual({});
    for (const wrong of ["M: 75-66", "M: heavy", "M: 0-20", "66-75"]) expect(parseDetailsForm({ detailSizeWeights: wrong }).ok, wrong).toBe(false);
  });
});

describe("311 the seven store looks", () => {
  it("are templates of the clothes shop, named in the dashboard's three languages", () => {
    expect(STORE_LOOK_IDS.map(lookOfTemplate)).toEqual([...STORE_LOOKS]);
    for (const id of STORE_LOOK_IDS) {
      expect(storeLookTemplates().find((t) => t.id === id), id).toMatchObject({ fits: { types: ["store"], plain: true }, isNew: true });
      expect(shopTypeOfDesign(id)?.id).toBe("clothes");
      for (const lang of ["en", "ar", "tr"] as const) {
        const studio = dashboardMessages(lang).studio as unknown as Record<string, string>;
        expect(studio[`tpl_${id}`], `${id} ${lang}`).toBeTruthy();
        expect(studio[`tplText_${id}`], `${id} ${lang}`).toBeTruthy();
      }
    }
  });

  it("are offered nowhere until they open, and everywhere then", () => {
    expect(ELEMENTS.includes(LOOK_SCENE_ELEMENT)).toBe(STORE_LOOKS_OPEN);
    expect(TEMPLATES.map((t) => t.id).filter((id) => (STORE_LOOK_IDS as readonly string[]).includes(id))).toEqual(STORE_LOOKS_OPEN ? [...STORE_LOOK_IDS] : []);
  });

  it("open by night alone where the look is, on the canvas and in the market too", () => {
    for (const look of STORE_LOOKS) expect(onlyNight(storeLookProject(look).appearance), look).toBe(look === "bayt" || look === "malaab");
  });

  it("have their garments asked for by any page of theirs (seedForDesign)", () => {
    for (const t of storeLookTemplates()) expect([...sourcesIn(t.make(ctxOf("en")))], t.id).toContain("products");
  });

  it("have words that read on their buttons and pages, by day and by night", () => {
    const channel = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    const light = (hex: string) => [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16) / 255)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i]!, 0);
    const contrast = (a: string, b: string) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);
    for (const look of STORE_LOOKS) {
      const { ink: k, ...s } = STORE_LOOKS_SPEC[look];
      for (const [a, b] of [[k.ink, k.page], [k.muted, k.page], [k.accent, k.page], [s.onFill, s.fill], [k.darkInk, k.darkPage], [k.darkMuted, k.darkPage], [k.darkAccent, k.darkPage], [s.darkOnFill, s.darkFill], [s.bar.inactive!, s.bar.background!], [s.bar.dark_inactive!, s.bar.dark_background!]] as const) expect(contrast(a, b), `${look} ${a} on ${b}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each(STORE_LOOK_IDS)("%s: a project started from it saves and is served whole, each scene where it belongs", async (id) => {
    const look = lookOfTemplate(id);
    const template = storeLookTemplates().find((t) => t.id === id)!;
    for (const lang of ["en", "ar", "tr"] as const) {
      const parsed = parseStudioPage(template.make(ctxOf(lang)), STORE_APP, { ...LANGS, default: lang });
      expect(parsed.ok, JSON.stringify(parsed).slice(0, 300)).toBe(true);
    }
    const lang = SHOWN_LANG;
    const { store, app, polo } = await shop(id, lang);
    const ctx: SectionContext = { ...ctxOf(lang), app: app.appName!, source: itemSourcesFor(app)[0] ?? null };
    const ready = { ...defaultLayout(app, BUILT_IN_APP_DEFAULTS, NOW), languages: { ...LANGS, default: lang } };
    const layout = startLayout(app, template, ready, NOW, ctx, null);
    const saved = await saveDraft(store, app, layout, NOW);
    expect(saved.ok, saved.ok ? "" : saved.errors.slice(0, 3).join("; ")).toBe(true);
    const scenes = layout.pages.flatMap((p) => (p.studio ? all(p.studio.body) : []).filter((n) => n.type === "look_scene").map((n) => `${n.look_scene!.look}/${n.look_scene!.scene}`));
    expect([...scenes].sort()).toEqual(LOOK_SCENES.map((s) => `${look}/${s}`).sort());
    const call = async (method: string, route: string, options: { query?: Record<string, string>; param?: string } = {}) => {
      const path = options.param === undefined ? route : route.replace(/\{[^}]+\}/, options.param);
      const context: HostedContext = { store, app, active: true, now: NOW, ip: "203.0.113.9", secret: "test-hosted-secret", sender: new LogSender(), push: false, assetUrl, platformUrl: "https://yallapp.test", preview: { draft: true }, connector: new CatalogConnector({ store, app, assetUrl, platformUrl: "https://yallapp.test", boutiques: true }) };
      const result = await handleHosted(context, { method, path: path.split("/").filter(Boolean), query: new URLSearchParams(options.query ?? {}), body: undefined, token: null, headers: new Headers({ "accept-language": lang }) });
      expectContract(method, route, result);
      expect(result.status, `${method} ${path}`).toBeLessThan(300);
      return result.body as Record<string, unknown>;
    };
    const product = await call("GET", "/store/products/{product_id}", { param: String(polo) });
    const red = (product.variations as { attributes: Record<string, string>; image_url: string | null }[]).filter((v) => Object.values(v.attributes).includes(LOOK_COLOURS[0]!.name[lang]));
    expect(red.length).toBeGreaterThan(0);
    for (const v of red) expect(v.image_url).toBe(assetUrl("polo-burgundy"));
    const query = { platform: "android" };
    const pages: Record<string, unknown> = {};
    for (const p of layout.pages) pages[p.slug] = await call("GET", "/pages/{slug}", { param: p.slug, query });
    const folder = process.env.YALLAPP_LOOK_DATA;
    if (!folder) return;
    const out = {
      app_name: app.appName,
      config: await call("GET", "/config", { query: { ...query, app_version: "1.0.0" } }),
      appearance: servedAppearance(layout.appearance, BASE, [], pageFontFamilies(layout.pages, layout.appearance)),
      navigation: await call("GET", "/pages", { query }),
      pages,
      categories: await call("GET", "/store/categories"),
      products: await call("GET", "/store/products", { query: { per_page: "20" } }),
      product_id: polo,
      product: Object.fromEntries(await Promise.all((await store.listCatalogProducts(app.id)).map(async (p) => [p.id, await call("GET", "/store/products/{product_id}", { param: String(p.id) })]))),
    };
    mkdirSync(folder, { recursive: true });
    writeFileSync(`${folder}/${look}.json`, JSON.stringify(out, null, 1));
  });
});

describe("311 the looks' covers, market words and samples", () => {
  const pub = (path: string) => join(process.cwd(), "public", path);

  it("each has a light cover of its own and its words on the market in three languages", () => {
    for (const t of storeLookTemplates()) {
      const picture = projectTemplatePicture(t)!;
      expect(picture, t.id).toBe(`/screens/look-${lookOfTemplate(t.id as (typeof STORE_LOOK_IDS)[number])}-home.webp`);
      expect(existsSync(pub(picture)), picture).toBe(true);
      expect(statSync(pub(picture)).size, picture).toBeLessThan(160_000);
      for (const [lang, m] of Object.entries({ en, ar, tr })) {
        const own = (m.marketHouse.own as Record<string, { app: string; name: string; text: string }>)[t.id];
        expect(own?.name && own.text && own.app, `${t.id} ${lang}`).toBeTruthy();
      }
    }
  });

  it("has a picture of every scene as the app draws it, in three languages, by night too, for the canvas and the market's phones", () => {
    for (const look of STORE_LOOKS)
      for (const scene of LOOK_SCENES)
        for (const lang of ["en", "ar", "tr"] as const) {
          const name = `${look}-${scene}-${lang}`;
          expect(LOOK_SCENE_HEIGHTS[name], name).toBeGreaterThan(100);
          for (const file of STORE_LOOKS_SPEC[look].night ? [name] : [name, `${name}-night`]) {
            expect(existsSync(pub(`looks-scenes/${file}.webp`)), file).toBe(true);
            expect(statSync(pub(`looks-scenes/${file}.webp`)).size, file).toBeLessThan(90_000);
          }
        }
  });

  it("is drawn with that picture while its words are the template's, and with the owner's own words without it", () => {
    const at = (word: string | null, lang: string, dark = false, scene: (typeof LOOK_SCENES)[number] = "shop") =>
      renderToStaticMarkup(createElement(LookSceneCanvas, { node: { id: "l", type: "look_scene", look_scene: { look: "sabgha", scene } }, title: word, dark, name: null, lang }));
    expect(at("تسوّق", "ar")).toContain("sabgha-shop-ar.webp");
    expect(at("Shop", "en", true)).toContain("sabgha-shop-en-night.webp");
    expect(at(null, "tr", false, "product")).toContain("sabgha-product-tr.webp");
    expect(at("Our shelves", "en")).not.toContain("looks-scenes");
    expect(at("Our shelves", "en")).toContain("Our shelves");
    expect(at("Boutique", "fr")).not.toContain("looks-scenes");
  });

  it("says the shop's and the cart's word in each of the app's languages", () => {
    for (const id of STORE_LOOK_IDS) {
      const t = storeLookTemplates().find((x) => x.id === id)!;
      const layout = startLayout({ ...STORE_APP, id: "a", appName: "Lujain" } as App, t, { ...defaultLayout(STORE_APP as App, BUILT_IN_APP_DEFAULTS, NOW), languages: { ...LANGS, default: "en" } }, NOW, ctxOf("en"), null);
      const words = layout.pages.flatMap((p) => (p.studio ? all(p.studio.body) : [])).filter((n) => n.look_scene?.scene === "shop" || n.look_scene?.scene === "cart");
      expect(words.map((n) => n.translations?.ar?.text).sort(), id).toEqual(["السلة", "تسوّق"]);
      expect(words.map((n) => n.translations?.tr?.text).sort(), id).toEqual(["Mağaza", "Sepet"]);
    }
  });

  it("has a photo of every piece in every colour", () => {
    for (const p of LOOK_PIECES) for (const c of p.colours) expect(existsSync(pub(`looks-photos/${p.garment}-${c}.webp`)), `${p.garment}-${c}`).toBe(true);
  });

  it.each(["en", "ar", "tr"] as const)("a project started from one gets the pieces in its language (%s), and they all go again", async (lang) => {
    const { store } = await setupClient();
    const client = (await store.listClients({ filter: "all", now: NOW }))[0]!.client;
    const app: App = { ...newApp(client.id, null, NOW, "store"), section: "studio", backend: "hosted", connector: { kind: "catalog" }, design: "clothes_sabgha", catalogSettings: { ...DEFAULT_CATALOG_SETTINGS, currency: "SAR" } };
    expect(isStoreLook(app)).toBe(true);
    expect(isStoreLook({ design: "clothes_maarad" })).toBe(false);
    await store.createApp(app);
    const blobs = new Map<string, string>();
    const put = async (key: string, _data: Buffer, type: string) => void blobs.set(key, type);
    expect(await seedSamples({ store, putBlob: put, now: NOW }, app.id, { sources: ["products"], lang })).toEqual(["products"]);
    const products = await store.listCatalogProducts(app.id);
    expect(products.map((p) => p.name).sort()).toEqual(LOOK_PIECES.map((p) => p.name[lang]).sort());
    // The newest is the one the scenes open with, in eight colours, each with its photo and swatch.
    const polo = products.reduce((a, b) => (a.createdAt > b.createdAt ? a : b));
    expect(polo.name).toBe(LOOK_PIECES[0]!.name[lang]);
    expect(new Set(polo.imageAssetIds).size).toBe(LOOK_COLOURS.length);
    expect(polo.variants!.items).toHaveLength(LOOK_COLOURS.length * LOOK_SIZES.length);
    expect(Object.keys(polo.details!.swatches!)).toEqual(LOOK_COLOURS.map((c) => c.name[lang]));
    expect(Object.values(polo.details!.valuePhotos!)).toEqual(LOOK_COLOURS.map((_, i) => i + 1));
    for (const p of products) {
      expect(p.sample).toBe(true);
      expect(p.priceCents).toBeGreaterThan(0);
      expect(Object.keys(p.details!.sizeWeights!)).toEqual([...LOOK_SIZES]);
    }
    expect([...blobs.values()].every((t) => t === "image/webp")).toBe(true);
    expect(blobs.size).toBe(12);
    // Asked again: nothing doubled.
    expect(await seedSamples({ store, putBlob: put, now: NOW }, app.id, { sources: ["products"], lang })).toEqual([]);
    const gone: string[] = [];
    expect(await removeAllSamples({ store, deleteBlob: async (k) => void gone.push(k), now: NOW }, app.id)).toBe(LOOK_PIECES.length);
    expect(await store.listCatalogProducts(app.id)).toEqual([]);
    expect(await store.listCatalogCategories(app.id)).toEqual([]);
    expect(gone.sort()).toEqual([...blobs.keys()].sort());
  });
});
