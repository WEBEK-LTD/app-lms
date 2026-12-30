import { createHash } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { ICON_NAMES } from "@/components/icon-names";
import { StudioView } from "@/components/studio/view";
import { messagesFor } from "@/i18n";
import { registerClient } from "@/lib/auth/accounts";
import type { BlobStore } from "@/lib/blobs";
import { MemoryStore } from "@/lib/data/memory";
import type { App } from "@/lib/data/types";
import { demoKind, STUDIO_DEMO_TYPES } from "@/lib/demo/constants";
import { isDemoItself, offeredOnStart, startTemplates, templateInfo } from "@/lib/demo/start-templates";
import { loadLayout } from "@/lib/pages/layout";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { appWords } from "@/lib/studio/app-words";
import { makeStudioProject } from "@/lib/studio/new-project";
import { sampleEntries } from "@/lib/studio/sample-entries";
import { TEMPLATES } from "@/lib/studio/sections";
import { applyTemplate, restorePrevious, updateToLatest, type MarketDeps } from "@/lib/studio-market/apply";
import { buyerLicences, filterCards, marketCatalog, pageName, readMarketQuery } from "@/lib/studio-market/catalog";
import { ensureHouseTemplates, HOUSE_DESIGNER, houseAppName, houseKinds, houseTemplateId, houseTemplates, houseTexts, houseVersions, type HouseTemplate } from "@/lib/studio-market/house";
import { templateFits } from "@/lib/studio-market/kinds";
import { publicTemplate, publicTemplateSlugs, templateSitemapEntries } from "@/lib/studio-market/public";
import { TEMPLATE_LANGS } from "@/lib/studio-market/templates";
import { titleDir } from "@/lib/studio-market/title-dir";
import { STORE_LOOK_IDS } from "@/lib/studio/store-looks";
import { STORE_LOOKS_OPEN } from "@/lib/studio/store-looks-open";

/** 311 The seven store looks, once they are open. */
const OPEN_LOOKS: readonly string[] = STORE_LOOKS_OPEN ? STORE_LOOK_IDS : [];

/**
 * 295.7 Studio Market and /templates list every template /start shows, from
 * the same list: the demos' looks, as they were, and those of their own (the
 * car showroom's five, Majd the demo itself, and Maarad). A template added
 * to Studio's registry is listed by itself once its words are in i18n/
 * messages `marketHouse.own` in the three languages; until then these fail.
 */

const BLOBS = mkdtempSync(join(tmpdir(), "market-templates-"));
process.env.YALLAPP_BLOBS_DIR = BLOBS;
afterAll(() => rmSync(BLOBS, { recursive: true, force: true }));

class MemoryBlobs implements BlobStore {
  files = new Map<string, { data: Buffer; contentType: string }>();
  async put(key: string, data: Buffer, contentType: string) {
    this.files.set(key, { data, contentType });
  }
  async get(key: string) {
    return this.files.get(key) ?? null;
  }
  async delete(key: string) {
    this.files.delete(key);
  }
}

const NOW = new Date("2026-12-24T10:00:00Z");
const LATER = new Date("2026-12-25T10:00:00Z");
const LANGS = { default: "en" as const, available: ["en" as const, "ar" as const, "tr" as const] };
const BLANK = TEMPLATES.find((t) => t.id === "blank")!;
const own = houseTemplates().filter((t) => !t.look);
const template = (id: string): HouseTemplate => houseTemplates().find((t) => t.id === id)!;

let store: MemoryStore;
let blobs: MemoryBlobs;
let n = 0;
const deps = (now = NOW): MarketDeps => ({ store, blobs, now });
const house = (now = NOW) => ensureHouseTemplates({ store, blobs, now });

beforeEach(() => {
  store = new MemoryStore();
  blobs = new MemoryBlobs();
  clearPlatformSettingsCache();
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

async function account(name: string): Promise<string> {
  n += 1;
  const { client } = await registerClient(store, { name, email: `${name.toLowerCase().replace(/\W+/g, "-")}-${n}@market-templates.test`, whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
  return client.id;
}

/** The demo account, as Admin › Demo apps makes it, whose designer lists them. */
async function demoAccount(): Promise<void> {
  await store.setPlatformSetting("demo", { clientId: await account("Yallapp demos") }, "team@yallapp.test", NOW);
  clearPlatformSettingsCache();
}

async function showroom(clientId: string, name: string): Promise<App> {
  return makeStudioProject(store, { clientId, name, kind: demoKind("car_showroom"), source: "catalog", template: BLANK, words: appWords("en", name), lang: "en", languages: LANGS }, NOW);
}

const digest = (value: unknown) => createHash("sha256").update(JSON.stringify(value)).digest("hex").slice(0, 16);

/**
 * The looks' listings on yallapp.com.tr as they were on 24 December 2026,
 * before the templates of their own were listed: each demo's ids, addresses,
 * versions, kinds and words. Rows on the live database and the apps that
 * have them go by these ids. A demo whose design or words change on purpose
 * makes a new version (an update for the apps that have it): put its new
 * line here. The ids and addresses themselves never change.
 * 299.11 Taken again on 25 December 2026: their short line says "the whole
 * design, free", their only change (the versions are the same).
 * 312 And Nakhla School's look D after its look C: the other looks' rows are the same.
 */
const LOOKS: Record<string, string> = {
  delivery: "4fc502943c08c373",
  food: "b7340f9b545f29d9",
  marketplace: "17eaaa14a6ec0a15",
  rides: "d95957b663030cca",
  taxi: "d64609ace1e3d51b",
  school: "a32927a9725d841f",
  instructors: "a546a07856d91d4c",
  travel: "3b17a60937ad4ba0",
  premium_academy: "4c8c5dc73fd819c5",
  // 299.8 flowers, crochet, furniture and computers: a Turkish line of each says "siz" as well; their versions are as they were.
  // 318.5 crochet, furniture, electronics and computers: their custom forms' words in every language, and the best seller's strip; new versions.
  // 313 And four more flower looks, C to F; A and B, and every other listing, are as they were (compared with the code before).
  flowers: "17e206b1844ff09a",
  clothes: "8923091b75b080e1",
  beauty: "e3e08fd791e75b43",
  kids: "a55db9f80b032589",
  toys: "227a7f8113c89171",
  decor: "6c1162eed24ab299",
  crochet: "d3280ac3b9e7c36c",
  furniture: "96cd83a180a1e342",
  electronics: "a1274fe46a31468c",
  mobiles: "e8ee79e091dda5d0",
  computers: "9563f467254c6910",
};
/** Their ids alone, in the market's order. */
const LOOKS_ORDER = "e3ac82430f6543cf";

describe("295.7 the looks' listings stay as they were", () => {
  it("each look's id, address, version, kinds and words, in the same order and before the templates of their own", () => {
    const all = houseVersions("https://yallapp.com.tr");
    const looks = all.filter((v) => v.look);
    expect(Object.fromEntries(STUDIO_DEMO_TYPES.flatMap((demo) => {
      const rows = looks.filter((v) => v.demo === demo).map((v) => [v.look, v.templateId, v.slug, v.versionId, v.kinds, v.texts]);
      return rows.length ? [[demo, digest(rows)]] : [];
    }))).toEqual(LOOKS);
    expect(digest(looks.map((v) => v.templateId))).toBe(LOOKS_ORDER);
    expect(all.slice(0, looks.length)).toEqual(looks);
  });
});

describe("295.7 the templates of their own", () => {
  it("are listed from /start's own list: every template for a whole app that any account may take", () => {
    expect(houseTemplates().map((t) => t.id).sort()).toEqual(STUDIO_DEMO_TYPES.flatMap((demo) => startTemplates(demo).map((t) => t.id)).sort());
    expect(houseTemplates().every((t) => offeredOnStart(templateInfo(t)))).toBe(true);
    expect(own.map((t) => t.id)).toEqual(expect.arrayContaining(["showroom_majd", "showroom_diwan", "showroom_mizan", "showroom_layan", "showroom_raya", "clothes_maarad"]));
    // Not a client's own (`sites`), nor the premium academy's first one, the same as its demo's look A.
    const listed = new Set(houseTemplates().map((t) => t.id));
    for (const t of TEMPLATES.filter((x) => x.sites)) expect(listed.has(t.id), t.id).toBe(false);
    expect(listed.has("academy_premium")).toBe(false);
    // None is left off for want of words or a design that fails the checker.
    expect(houseVersions().map((v) => v.id)).toEqual(houseTemplates().map((t) => t.id));
  });

  it("have their words in English, Arabic and Turkish (i18n/messages marketHouse.own), and no words are left of a template that is gone", () => {
    for (const lang of TEMPLATE_LANGS) {
      const words: Partial<Record<string, { app: string; name: string; text: string }>> = messagesFor(lang).marketHouse.own;
      // 311 (The store looks' are written before they open.)
      expect(Object.keys(words).sort(), lang).toEqual([...new Set([...own.map((t) => t.id), ...STORE_LOOK_IDS])].sort());
      for (const t of own) {
        expect(words[t.id]!.app, `${lang} ${t.id}`).toBe(houseAppName(t));
        expect(words[t.id]!.name && words[t.id]!.text, `${lang} ${t.id}`).toBeTruthy();
      }
      const titles = houseVersions().map((v) => v.texts[lang]!.title);
      expect(new Set(titles).size, lang).toBe(titles.length);
    }
    // One without words isn't on the market, and doesn't take the others with it.
    expect(houseTexts({ id: "showroom_new", demo: "car_showroom", look: null })).toBeNull();
  });

  it("say what they are: the demo itself (Majd), or a template by its own name", () => {
    expect(own.filter(isDemoItself).map((t) => t.id)).toEqual(["showroom_majd", "realty_nasma"]);
    expect(houseTexts(template("showroom_majd"))!.en!.short).toBe("The Majd Motors demo itself: the whole design, free.");
    expect(houseTexts(template("showroom_raya"))!.en).toMatchObject({ title: "Raya Auto · The bold day", short: "The Raya Auto template: the whole design, free." });
    expect(houseTexts(template("showroom_raya"))!.en!.description).toContain("what a new project from this template starts with");
    expect(houseTexts(template("clothes_maarad"))!.tr!.title).toBe("Maarad · Çok butik, tek mağaza");
  });

  it("never say marketplace, in their words or on their pages (Multi-vendor, متعدد المتاجر, Çok satıcılı)", () => {
    for (const v of houseVersions().filter((x) => !x.look)) {
      for (const lang of TEMPLATE_LANGS) expect(Object.values(v.texts[lang]!).join(" "), `${v.id} ${lang}`).not.toMatch(/market ?place|pazar ?yeri|ماركت ?بليس/i);
      expect(v.text, v.id).not.toMatch(/marketplace|pazaryeri/i);
    }
  });

  it("show under their kind: the showroom's under Car showroom, Maarad under Store", () => {
    for (const t of own) expect(houseKinds(t), t.id).toEqual([t.id === "clothes_maarad" || OPEN_LOOKS.includes(t.id) ? "store" : t.demo]);
  });
});

describe("295.7 on the market", () => {
  it("are found as the looks are: the catalogue, its filters and search, the website's page, the sitemap", async () => {
    await demoAccount();
    const cards = (await marketCatalog(store, "tr", NOW, blobs)).cards;
    const shown = (params: Record<string, string>) => filterCards(cards, readMarketQuery(params)).map((c) => c.id).sort();
    const showrooms = own.filter((t) => t.demo === "car_showroom");
    expect(shown({ kind: "car_showroom" })).toEqual(showrooms.map((t) => houseTemplateId(t)).sort());
    expect(shown({ kind: "store" })).toContain(houseTemplateId(template("clothes_maarad")));
    expect(shown({ price: "free", q: "raya auto" })).toEqual([houseTemplateId(template("showroom_raya"))]);
    const sitemap = new Set(templateSitemapEntries("https://yallapp.test", await publicTemplateSlugs(store)).map((entry) => entry.url));
    for (const v of houseVersions().filter((x) => !x.look)) {
      for (const lang of ["", "/ar", "/tr"]) expect(sitemap.has(`https://yallapp.test${lang}/templates/${v.slug}`), v.slug).toBe(true);
      expect(await publicTemplate(store, v.slug)).toMatchObject({ template: { id: v.templateId, free: true }, designer: { name: HOUSE_DESIGNER.name }, version: { id: v.versionId } });
      expect(cards.find((c) => c.id === v.templateId), v.id).toMatchObject({ title: v.texts.tr!.title, price: { kind: "free" }, cover: expect.objectContaining({ lang: "tr" }) });
    }
  });

  it("a showroom's phone is drawn with its sample cars: never an empty box, and under Rent the cars by the day", async () => {
    await demoAccount();
    const cards = (await marketCatalog(store, "en", NOW, blobs)).cards;
    const words = { price: "Price", addPicture: "Add a picture", addVideo: "Add a video", send: "Send", search: "Search", days: "Days", hours: "Hours", minutes: "Minutes", seconds: "Seconds", copy: "Copy" };
    const pickable = { items: {}, categories: {}, samples: sampleEntries(NOW) };
    for (const t of own.filter((x) => x.demo === "car_showroom")) {
      const cover = cards.find((c) => c.id === houseTemplateId(t))!.cover!;
      const home = renderToStaticMarkup(createElement(StudioView, { page: cover.page, lang: "en", defaultLang: cover.defaultLang, dark: false, look: cover.look, pickable, words }));
      expect(home, t.id).toContain("/showroom-photos/");
      for (const empty of ["[1]", ">Price<", "Add a picture"]) expect(home, `${t.id} ${empty}`).not.toContain(empty);
      // Majd and Raya show the two cars for rent on their home, each by the day.
      if (t.id === "showroom_majd" || t.id === "showroom_raya") expect(home.match(/SAR\u00a0[\d,]+ \/ day/g), t.id).toHaveLength(2);
    }
  });

  it("their phones call the app by its name, not by the template's title, and never write a screen's id in the code", async () => {
    await demoAccount();
    const cards = (await marketCatalog(store, "tr", NOW, blobs)).cards;
    for (const t of houseTemplates()) expect(cards.find((c) => c.id === houseTemplateId(t))!.cover!.look.name, t.id).toBe(houseAppName(t));
    const words = { price: "Price", addPicture: "Add a picture", addVideo: "Add a video", send: "Send", search: "Search", days: "Days", hours: "Hours", minutes: "Minutes", seconds: "Seconds", copy: "Copy" };
    const pickable = { items: {}, categories: {}, samples: sampleEntries(NOW) };
    for (const v of houseVersions().filter((x) => !x.look)) {
      const { look, defaultLang } = cards.find((c) => c.id === v.templateId)!.cover!;
      for (const p of v.file.pages) {
        const html = renderToStaticMarkup(createElement(StudioView, { page: p.studio, lang: "tr", defaultLang, dark: false, look, pickable, words }));
        // (An icon may have the screen's name, as the settings' does.)
        if (p.studio.screen) expect(html.replace(/<span class="material-symbols-rounded"[^>]*>[^<]*<\/span>/g, ""), `${v.id} ${p.slug}`).not.toContain(`>${p.studio.screen}<`);
        // The Cars page lists cars, and Saved the ones a person kept.
        if (p.studio.screen === "showroom_cars" || p.studio.screen === "showroom_saved") expect(html, `${v.id} ${p.slug}`).toContain('data-studio-screen-entries="6"');
      }
    }
  });

  it("no page of any of the 68 writes an icon's name: each is drawn with the site's icon font, a courier's on its way too", () => {
    const words = { price: "Price", addPicture: "Add a picture", addVideo: "Add a video", send: "Send", search: "Search", days: "Days", hours: "Hours", minutes: "Minutes", seconds: "Seconds", copy: "Copy" };
    const pickable = { items: {}, categories: {}, samples: sampleEntries(NOW) };
    const icons = new Set<string>(ICON_NAMES);
    for (const v of houseVersions()) {
      const look = { name: houseAppName(v), logoUrl: null, brand: "#111111", font: "Inter", tabs: v.file.look!.tabs ?? [], activeTab: null, accent: null };
      for (const p of v.file.pages) {
        const html = renderToStaticMarkup(createElement(StudioView, { page: p.studio, lang: "en", defaultLang: "en", dark: false, look, pickable, words }));
        // Each text with the element it stands in: an icon's name in any but the icon font's is read as a word ("_whe" on the couriers' circle).
        const written = [...html.matchAll(/<[a-z0-9]+([^>]*)>([^<]+)/g)].filter(([, attributes, text]) => icons.has(text!.trim()) && !attributes!.includes("material-symbols-rounded"));
        expect(written.map((m) => m[2]), `${v.id} ${p.slug}`).toEqual([]);
      }
    }
  });

  it("their pages are named in the reader's language, every template's: a tab's page, the home, and the ones around a screen whose top is its own", () => {
    for (const v of houseVersions()) for (const p of v.file.pages) expect(pageName(p, "ar"), `${v.id} ${p.slug}`).toMatch(/\p{Script=Arabic}/u);
    const raya = houseVersions().find((v) => v.id === "showroom_raya")!.file;
    const names = (lang: string) => raya.pages.map((p) => pageName(p, lang));
    expect(names("en")).toEqual(raya.pages.map((p) => p.title));
    expect(names("ar")).toEqual(expect.arrayContaining(["الرئيسية", "السيارات", "صفحة سيارة", "حجز تجربة قيادة"]));
    expect(names("tr")).toEqual(expect.arrayContaining(["Ana sayfa", "Araçlar", "Bir aracın sayfası", "Test sürüşü randevusu"]));
    // One its designer named otherwise keeps that name.
    const car = raya.pages.find((p) => p.studio.screen === "showroom_car")!;
    expect(pageName({ ...car, title: "Our cars" }, "ar")).toBe("Our cars");
    // The tab and the bar say it too, in the design itself (they said Cars on an Arabic phone); Maarad's product page has its name as well.
    expect(raya.look!.tabs!.find((t) => t.id === "cars")).toMatchObject({ label: "Cars", translations: { ar: { label: "السيارات" }, tr: { label: "Araçlar" } } });
    expect(raya.pages.find((p) => p.slug === "cars")!.studio.header).toMatchObject({ title: "Cars", translations: { ar: { title: "السيارات" }, tr: { title: "Araçlar" } } });
    expect(houseVersions().find((v) => v.id === "clothes_maarad")!.file.pages.find((p) => p.slug === "product")).toMatchObject({ title: "Product page", translations: { ar: { title: "صفحة المنتج" }, tr: { title: "Ürün sayfası" } } });
  });

  it("a name with Arabic words runs right to left on an Arabic page, even after a Latin one", () => {
    const { en, ar, tr } = houseTexts(template("showroom_majd"))!;
    expect(titleDir(ar!.title, "ar")).toBe("rtl");
    expect(titleDir(en!.title, "ar")).toBe("auto");
    expect(titleDir(en!.title, "en")).toBe("auto");
    expect(titleDir(tr!.title, "tr")).toBe("auto");
    expect(titleDir(ar!.title, "en")).toBe("auto");
  });

  it("a market with the looks alone, as the live one: each is made once by two readers at once, the looks' rows untouched", async () => {
    await demoAccount();
    await house();
    const ids = own.map((t) => houseTemplateId(t));
    for (const id of ids) {
      store["marketVersions"].delete((await store.getMarketTemplate(id))!.currentVersionId!);
      store["marketTemplates"].delete(id);
    }
    const before = await store.listMarketTemplates({ statuses: ["published"] });
    expect(before).toHaveLength(houseTemplates().length - own.length);
    const versions = await store.listMarketTemplateVersions(before.map((t) => t.currentVersionId!));

    await Promise.all([house(LATER), house(LATER), marketCatalog(store, "en", LATER, blobs)]);
    const after = await store.listMarketTemplates({ statuses: ["published"] });
    expect(after).toHaveLength(houseTemplates().length);
    expect(after.filter((t) => !ids.includes(t.id))).toEqual(before);
    expect(await store.listMarketTemplateVersions(versions.map((v) => v.id))).toEqual(versions);
    for (const v of houseVersions().filter((x) => !x.look)) {
      expect(await store.getMarketTemplate(v.templateId)).toMatchObject({ slug: v.slug, currentVersionId: v.versionId, texts: v.texts, free: true, plans: [], publishedAt: null });
      expect([...store["marketVersions"].values()].filter((x) => x.templateId === v.templateId).map((x) => x.id)).toEqual([v.versionId]);
    }
    expect(await store.listTemplateDesigners()).toHaveLength(1);
    expect(await house(LATER)).toBe(0);
  });
});

describe("295.7 applied to an app", () => {
  it("opens as its template opens: Majd by night, Layan as the phone is, the app's own way again after going back", async () => {
    await demoAccount();
    await house();
    const buyer = await account("Buyer");
    const app = await showroom(buyer, "Nile Cars");
    const mode = async () => (await loadLayout(store, (await store.getAppById(app.id))!, NOW)).draft.appearance.theme_mode;
    const before = await mode();
    const put = async (id: string) => {
      const listing = (await store.getMarketTemplate(houseTemplateId(template(id))))!;
      const done = await applyTemplate(deps(), { clientId: buyer, apps: [(await store.getAppById(app.id))!], appId: app.id, template: listing, by: "buyer@market-templates.test", plan: null });
      expect(done, done.ok ? "" : done.message).toMatchObject({ ok: true, licence: { plan: "free", endsAt: null } });
      return done.ok ? done.application.id : "";
    };
    const majd = await put("showroom_majd");
    expect(await mode()).toBe("dark");
    expect(await restorePrevious(deps(), { clientId: buyer, apps: [(await store.getAppById(app.id))!], applicationId: majd, by: "buyer@market-templates.test", plan: null })).toEqual({ ok: true });
    expect(await mode()).toBe(before);
    await put("showroom_mizan");
    expect(await mode()).toBe("dark");
    await put("showroom_layan");
    expect(await mode()).toBe("system");
  });

  it("fits its own kind alone: a showroom's isn't for a store, nor Maarad for a showroom", async () => {
    await demoAccount();
    await house();
    const buyer = await account("Buyer");
    const cars = await showroom(buyer, "Nile Cars");
    const shop = await makeStudioProject(store, { clientId: buyer, name: "Dina's Closet", kind: demoKind("clothes"), source: "catalog", template: BLANK, words: appWords("en", "Dina's Closet"), lang: "en", languages: LANGS }, NOW);
    for (const t of own) {
      const listing = (await store.getMarketTemplate(houseTemplateId(t)))!;
      expect(templateFits(listing, cars), t.id).toBe(t.demo === "car_showroom");
      expect(templateFits(listing, shop), t.id).toBe(t.id === "clothes_maarad" || OPEN_LOOKS.includes(t.id));
    }
  });

  it("is in My templates with its version, and its next one is an update", async () => {
    await demoAccount();
    await house();
    const code = houseVersions().find((v) => v.id === "showroom_raya")!;
    // The version this code made before.
    const older = { ...(await store.getMarketTemplateVersion(code.versionId))!, id: "1b8a3c9e-0000-4000-8000-000000000295", number: 1 };
    store["marketVersions"].delete(code.versionId);
    await store.createMarketTemplateVersion(older);
    await store.updateMarketTemplate(code.templateId, { currentVersionId: older.id }, NOW);
    const buyer = await account("Buyer");
    const app = await showroom(buyer, "Nile Cars");
    expect(await applyTemplate(deps(), { clientId: buyer, apps: [app], appId: app.id, template: (await store.getMarketTemplate(code.templateId))!, by: "buyer@market-templates.test", plan: null })).toMatchObject({ ok: true, licence: { versionId: older.id } });
    expect((await buyerLicences(store, buyer, [app], "ar", NOW))[0]).toMatchObject({ card: { title: code.texts.ar!.title }, update: false, state: "active" });

    expect(await house(LATER)).toBe(1);
    const [row] = await buyerLicences(store, buyer, [app], "ar", LATER);
    expect(row).toMatchObject({ update: true, state: "active", renewable: false });
    expect(await updateToLatest(deps(LATER), { clientId: buyer, apps: [app], applicationId: row!.application!.id, template: (await store.getMarketTemplate(code.templateId))!, by: "buyer@market-templates.test", plan: null })).toMatchObject({ ok: true });
    expect((await store.getTemplateLicence(row!.licence.id))!.versionId).toBe(code.versionId);
  });
});
