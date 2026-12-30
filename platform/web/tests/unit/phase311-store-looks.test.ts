import { mkdirSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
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
const assetUrl = (id: string) => `${BASE}/looks/${id}.png`;

const COLOURS: Record<string, [string, string]> = {
  "نبيتي": ["burgundy", "#5B1622"],
  "أخضر": ["forest", "#1C4032"],
  "كحلي": ["navy", "#1C2747"],
  "أسود": ["black", "#17171A"],
  "رملي": ["sand", "#C4A986"],
  "جملي": ["camel", "#A9743A"],
  "إسبريسو": ["espresso", "#3B281E"],
  "أبيض": ["white", "#F2F0EC"],
};
const SIZES = ["S", "M", "L", "XL", "2XL", "3XL"];

function ctxOf(lang: "en" | "ar" | "tr"): SectionContext {
  let n = 0;
  return { brand: "#111111", source: "products", app: "Lujain", lang, w: (word: SectionWord) => String(APP_WORDS[lang][word]).replaceAll("{app}", "Lujain"), newId: () => `lk-${++n}`, picture: (f: string) => `${BASE}/design-pictures/${f}` };
}

const all = (node: StudioNode, out: StudioNode[] = []): StudioNode[] => {
  out.push(node);
  for (const c of node.children ?? []) all(c, out);
  return out;
};

async function shop(design: string): Promise<{ store: MemoryStore; app: App; polo: number }> {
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
    catalogSettings: { ...DEFAULT_CATALOG_SETTINGS, currency: "EGP", shippingCents: 6000, freeShippingOverCents: 150000, payment: encryptPaymentKeys(APP_ID, "sandbox-api", "sandbox-secret", true, KEY) },
  };
  await store.createApp(app);
  const make = async (name: string, category: string, photos: string[], price: number, sale: number | null, extra: Record<string, unknown> = {}) => {
    const c = await store.createCatalogCategory({ appId: app.id, name: category, now: NOW });
    const input = { appId: app.id, name, description: "قطن مضلّع بياقة مفتوحة.", priceCents: price * 100, salePriceCents: sale === null ? null : sale * 100, stock: null, sku: null, categoryIds: [c.id], imageAssetIds: photos, featured: true, digital: false, active: true, options: null, variants: null, ...extra };
    return store.createCatalogProduct(input as unknown as Parameters<MemoryStore["createCatalogProduct"]>[0], NOW);
  };
  const names = Object.keys(COLOURS);
  const items = names.flatMap((c, ci) => SIZES.map((s, si) => ({ id: ci * 10 + si + 1, values: [s, c], priceCents: null, salePriceCents: null, stock: s === "2XL" && ci % 2 === 0 ? 0 : 5, sku: null, active: true })));
  for (const [name, category, photo, price, sale] of [
    ["تيشيرت ثقيل", "تيشيرتات", "tee-white", 520, null],
    ["بولو بكم طويل", "كم طويل", "longsleeve-forest", 1050, null],
    ["بنطلون مستقيم", "بناطيل", "trousers-sand", 980, null],
    ["أوفرشيرت", "أوفرشيرت", "overshirt-camel", 1490, 1266],
  ] as const) await make(name, category, [photo], price, sale);
  const polo = await make("بولو مضلّع", "بولو", Object.values(COLOURS).map(([f]) => `polo-${f}`), 890, null, {
    variants: { attributes: [{ name: "المقاس", values: SIZES }, { name: "اللون", values: names }], items },
    details: { swatches: Object.fromEntries(names.map((n) => [n, COLOURS[n]![1]])), valuePhotos: Object.fromEntries(names.map((n, i) => [n, i + 1])), sizeWeights: { S: [58, 66], M: [66, 75], L: [75, 85], XL: [85, 95], "2XL": [95, 105], "3XL": [105, 115] } },
  });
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

  it("are offered nowhere until they open", () => {
    expect(STORE_LOOKS_OPEN).toBe(false);
    expect(ELEMENTS).not.toContain(LOOK_SCENE_ELEMENT);
    expect(TEMPLATES.filter((t) => (STORE_LOOK_IDS as readonly string[]).includes(t.id))).toEqual([]);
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
    const { store, app, polo } = await shop(id);
    const ctx: SectionContext = { ...ctxOf("ar"), app: app.appName!, source: itemSourcesFor(app)[0] ?? null };
    const ready = { ...defaultLayout(app, BUILT_IN_APP_DEFAULTS, NOW), languages: LANGS };
    const layout = startLayout(app, template, ready, NOW, ctx, null);
    const saved = await saveDraft(store, app, layout, NOW);
    expect(saved.ok, saved.ok ? "" : saved.errors.slice(0, 3).join("; ")).toBe(true);
    const scenes = layout.pages.flatMap((p) => (p.studio ? all(p.studio.body) : []).filter((n) => n.type === "look_scene").map((n) => `${n.look_scene!.look}/${n.look_scene!.scene}`));
    expect([...scenes].sort()).toEqual(LOOK_SCENES.map((s) => `${look}/${s}`).sort());
    const call = async (method: string, route: string, options: { query?: Record<string, string>; param?: string } = {}) => {
      const path = options.param === undefined ? route : route.replace(/\{[^}]+\}/, options.param);
      const context: HostedContext = { store, app, active: true, now: NOW, ip: "203.0.113.9", secret: "test-hosted-secret", sender: new LogSender(), push: false, assetUrl, platformUrl: "https://yallapp.test", preview: { draft: true }, connector: new CatalogConnector({ store, app, assetUrl, platformUrl: "https://yallapp.test", boutiques: true }) };
      const result = await handleHosted(context, { method, path: path.split("/").filter(Boolean), query: new URLSearchParams(options.query ?? {}), body: undefined, token: null, headers: new Headers({ "accept-language": "ar" }) });
      expectContract(method, route, result);
      expect(result.status, `${method} ${path}`).toBeLessThan(300);
      return result.body as Record<string, unknown>;
    };
    const product = await call("GET", "/store/products/{product_id}", { param: String(polo) });
    const red = (product.variations as { attributes: Record<string, string>; image_url: string | null }[]).filter((v) => Object.values(v.attributes).includes("نبيتي"));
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
      product: { [polo]: product },
    };
    mkdirSync(folder, { recursive: true });
    writeFileSync(`${folder}/${look}.json`, JSON.stringify(out, null, 1));
  });
});
