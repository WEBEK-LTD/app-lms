import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { ReactNode } from "react";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { kindById } from "@/lib/app/kinds";
import { registerClient } from "@/lib/auth/accounts";
import type { BlobStore } from "@/lib/blobs";
import { MemoryStore } from "@/lib/data/memory";
import type { App, TemplateLicence } from "@/lib/data/types";
import { DEMO_TYPES, STUDIO_DEMO_TYPES, type DemoId } from "@/lib/demo/constants";
import { builtInDocument, checkSiteDocument, fieldProblem, newSection } from "@/lib/site-editor/document";
import { HOME_REUSABLE } from "@/lib/site-editor/marketing";
import { editablePage, SITE_EDITOR_PAGES } from "@/lib/site-editor/pages";
import { PAGES_REUSABLE, PRODUCT_PAGES, PRODUCT_SECTIONS, PRODUCT_WIDGETS, type ProductPage } from "@/lib/site-editor/products";
import type { SiteDocument, SiteSection } from "@/lib/site-editor/types";
import { widgetInfo, widgetsFor } from "@/lib/site-editor/widgets";
import { loadLayout, saveDraft } from "@/lib/pages/layout";
import type { StudioNode } from "@/lib/pages/types";
import { en as appEn } from "@/lib/studio/app-words";
import { makeStudioProject } from "@/lib/studio/new-project";
import { TEMPLATES, type SectionWord } from "@/lib/studio/sections";
import { rateTemplate } from "@/lib/studio-market/designer-page";
import { joinAsDesigner } from "@/lib/studio-market/designers";
import { decideReview } from "@/lib/studio-market/review";
import { sendForReview, startTemplate } from "@/lib/studio-market/templates";

/**
 * 281 The site editor, part 4: Yallapp Studio, Yallapp Courier, Yallapp
 * Community, the demo pages, the designers' pages, the API reference and the
 * comparison. Each is exactly as it was with nothing published (its HTML in
 * English, Arabic and Turkish, compared with the page before this part), its
 * sections are widgets whose texts start as today's, and once a document is
 * published the page is drawn from it, its data (plans, demo apps and their
 * downloads, the designers' templates and ratings, the API reference, the
 * comparison's tables) still where it was.
 */

const BLOBS = mkdtempSync(join(tmpdir(), "phase281-products-"));
process.env.YALLAPP_BLOBS_DIR = BLOBS;
afterAll(() => rmSync(BLOBS, { recursive: true, force: true }));

const store = new MemoryStore();
vi.mock("@/lib/data", () => ({ getStore: async () => store }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: () => undefined, delete: () => undefined, has: () => false, getAll: () => [] }),
  headers: async () => new Headers({ "x-country": "TR" }),
}));
vi.mock("next/navigation", async (original) => ({ ...(await original<object>()), useRouter: () => ({ refresh: () => undefined }), usePathname: () => "/", useParams: () => ({}), notFound: () => { throw new Error("not found"); } }));

/** Two demos ready to download (one of them Studio's, with its second app), so the pages show both kinds of demo. */
const READY: DemoId[] = [DEMO_TYPES[0]!, STUDIO_DEMO_TYPES.includes("school" as never) ? ("school" as DemoId) : STUDIO_DEMO_TYPES[0]!];
vi.mock("@/lib/demo/apps", async (original) => ({
  ...(await original<object>()),
  listDemoApps: async () => READY.map((id) => ({ demoTag: id })),
  downloadableDemos: async () => Object.fromEntries(READY.map((id) => [id, true])),
  downloadableSecondApps: async () => Object.fromEntries(READY.map((id) => [id, true])),
}));
vi.mock("@/lib/demo/constants", async (original) => {
  const real = await original<typeof import("@/lib/demo/constants")>();
  return { ...real, demoIdOf: (app: { demoTag?: DemoId }) => app.demoTag ?? real.demoIdOf(app as never) };
});

const { StudioPage, StudioDemoPage } = await import("@/site/studio");
const { CourierPage } = await import("@/site/courier-page");
const { CommunityPage } = await import("@/site/community-page");
const { DemoPage } = await import("@/site/demo");
const { DesignerPublicPage } = await import("@/site/designers");
const { DevelopersPage } = await import("@/site/docs");
const { ComparePage, CompareOnePage, DUO_SLUG } = await import("@/site/compare");
const { COMPETITORS } = await import("@/lib/compare");
const { SiteSections } = await import("@/site/editor/render");
const { sectionWords, siteSectionComponent } = await import("@/site/page-sections");
const { ProductCanvasFrame } = await import("@/site/product-frame");
const { clearPublishedSitePages } = await import("@/lib/site-editor/published");
const { renderToReadableStream } = await import("react-dom/server");

async function html(node: ReactNode): Promise<string> {
  let failure: unknown = null;
  const stream = await renderToReadableStream(node, { onError: (e) => void (failure ??= e) });
  await stream.allReady;
  const text = await new Response(stream).text();
  if (failure) throw failure;
  return text;
}

const sha = (text: string) => createHash("sha256").update(text).digest("hex");
const LANGS = ["en", "ar", "tr"] as const;
type L = (typeof LANGS)[number];

/* ===== A designer with two published templates and ratings (as tests/unit/studio-market-designer-page.test.ts makes one). ===== */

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

const NOW = new Date("2026-11-23T10:00:00Z");
const BLANK = TEMPLATES.find((t) => t.id === "blank")!;
const appWords = (name: string) => (word: SectionWord) => String(appEn[word]).replaceAll("{app}", name);
let n = 0;

async function account(name: string) {
  n += 1;
  return registerClient(store, { name, email: `products-${n}@designer.test`, whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
}

async function designerAccount(name: string) {
  const { client } = await account(name);
  const joined = await joinAsDesigner(store, { id: client.id }, { name, slug: "studio-nur", country: "TR", bio: "Calm shops.", terms: true }, NOW);
  if (!joined.ok) throw new Error("join");
  const app: App = await makeStudioProject(store, { clientId: client.id, name: `${name} project`, kind: kindById("store")!, source: "catalog", template: BLANK, words: appWords(name), lang: "en" }, NOW);
  const record = await loadLayout(store, app, NOW);
  const first = record.draft.pages.findIndex((x) => x.studio);
  const pages = record.draft.pages.map((p, i) => (i === first && p.studio ? { ...p, studio: { ...p.studio, body: { ...p.studio.body, children: [{ id: "t1", type: "text", text: "Hello" } as StudioNode] } } } : p));
  expect((await saveDraft(store, app, { ...record.draft, pages }, NOW)).ok).toBe(true);
  return { designer: joined.designer, app };
}

async function published(who: Awaited<ReturnType<typeof designerAccount>>, title: string) {
  let t = await startTemplate(store, who.designer, who.app, NOW);
  await store.updateMarketTemplate(t.id, { texts: { en: { title, short: "Peonies, calmly.", description: "A flower shop." } }, screens: [(await loadLayout(store, who.app, NOW)).draft.pages.find((p) => p.studio)!.slug], free: true, plans: [] }, NOW);
  t = (await store.getMarketTemplate(t.id))!;
  const sent = await sendForReview({ store, blobs: new MemoryBlobs(), now: NOW, baseUrl: "https://yallapp.com.tr" }, t, who.app, { rights: true, note: "" }, "designer@page.test");
  if (!sent.ok) throw new Error(sent.message);
  const decided = await decideReview(store, sent.template, { decision: "approved", notes: "", teamNote: "", checks: [] }, { email: "deniz@yallapp.test", name: "Deniz" }, NOW);
  if (!decided.ok) throw new Error("review");
  return (await store.getMarketTemplate(t.id))!;
}

/** What changes from run to run (new ids and the templates' addresses), made the same for the comparison. */
let steady: [string, string][] = [];
const unvaried = (text: string) => steady.reduce((out, [from, to]) => out.replaceAll(from, to), text).replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, "<id>");

const DESIGNER = "studio-nur";

beforeEach(() => clearPublishedSitePages());
beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-16T09:00:00Z") });
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  const nur = await designerAccount("Nur");
  const first = await published(nur, "Peony House");
  const second = await published(nur, "Tulip Corner");
  steady = [first, second].flatMap((t, i) => [[t.slug, `template-${i}`] as [string, string], [t.id, `id-${i}`] as [string, string]]);
  for (const [name, t, stars, minutes] of [["Ahmed Kamal", first, 5, 0], ["Lale Su", first, 4, 5]] as const) {
    const buyer = await account(name);
    const l: TemplateLicence = { id: `licence-${name}`, templateId: t.id, clientId: buyer.client.id, plan: "free", status: "active", appId: null, versionId: null, startsAt: NOW, endsAt: null, movedAt: null, afterEnd: null, remindedEarlyFor: null, remindedLastFor: null, endedAt: null, createdAt: NOW, updatedAt: NOW };
    await store.createTemplateLicence(l);
    await rateTemplate(store, t, { clientId: buyer.client.id, name }, { stars, comment: `${stars} stars` }, new Date(NOW.getTime() + minutes * 60_000));
  }
});
afterAll(() => {
  vi.useRealTimers();
});

/** Each page as visitors get it, by its key in the site editor. */
const PAGES: Record<ProductPage, (lang: L) => Promise<ReactNode> | ReactNode> = {
  "yallapp-studio": (lang) => StudioPage({ lang }),
  "yallapp-courier": (lang) => CourierPage({ lang }),
  "yallapp-community": (lang) => CommunityPage({ lang }),
  demo: (lang) => DemoPage({ lang }),
  "demo-studio": (lang) => StudioDemoPage({ lang }),
  designers: (lang) => DesignerPublicPage({ lang, slug: DESIGNER }),
  developers: (lang) => DevelopersPage({ lang }),
  compare: (lang) => ComparePage({ lang }),
};

/** Pages around them that share their code, and the demo pages after a download that isn't there. */
const AROUND: Record<string, (lang: L) => Promise<ReactNode> | ReactNode> = {
  "demo-unavailable": (lang) => DemoPage({ lang, download: "unavailable" }),
  "demo-studio-unavailable": (lang) => StudioDemoPage({ lang, download: "unavailable" }),
  "compare-one": (lang) => CompareOnePage({ lang, name: COMPETITORS[0]!.id }),
  "compare-duo": (lang) => CompareOnePage({ lang, name: DUO_SLUG }),
};

/**
 * Each page's HTML with nothing published, as it was before this part (the same mocks, day, demo
 * downloads and designer; the designer's new ids made the same), and the pages around them that share
 * their code. A later change to a page's own content changes these on purpose: print the new ones then.
 * 292 Taken again on 24 December 2026: the company under the footer is their only change; 294 and twice more that day, for the three contact numbers and (294.8) the single WhatsApp links, now picked in the browser.
 * 320 Yallapp Studio's page again on 30 December 2026: only React's ids, after the free trial's place under the plans.
 * 302 The developers page counts one more endpoint, the courier's days.
 * 331 And the home services' own group of them.
 * 295.8 And for Studio's words about its demos' looks: some have more than two.
 * 312 And Nakhla School's look D among the school's: its only change.
 * 313 The Studio demos page shows the flower shop's looks C to F too, under its "More looks".
 */
const BEFORE: Record<string, Record<L, string>> = {
  "yallapp-studio": { en: "f5e7f44093df4254cc5f32c9417dc242ba9727050f35d1169b446688bb11eea0", ar: "fc34172dffd0a92fbee10f556756c83a0f0e38706a5002735f362d34b2205ac7", tr: "f7759ea42cc0b4cd27913c21b8f1d4536b248fe95822c46fe98b5adb57175b97" },
  "yallapp-courier": { en: "faa72f3622d69bff5167734fdc1f9112e6da1b698deefb87790b3f91affba3e1", ar: "600b6b4ea4a8dd968a4e8d4d763d2d759aa590155b0f755fa72cc1b84cd550ee", tr: "74b331786bff59ad18cb2d8ca152c7c93eda9bfc5531b75d54bf2958c7320e10" },
  "yallapp-community": { en: "4b7a76e4dfdaf672e4d96824c677e33cdeef552e458d032db27e084ed6f86a92", ar: "e03678949265205e41f39e31748d87c06a73baf76188f8ed374c36d85aecadd7", tr: "71848d5b47263658f16e2ae02c8891b3fa3f2d735c3133ea067fa62cba247710" },
  demo: { en: "84baaaa604dde7b61669a4476fe222fafb2533a150c61e61a033716db1671d55", ar: "3fab0742b3526fb8409b5bbe3d14c5e57d4c08a56a6a497490966fa7e35d5f98", tr: "ed7a4252664093cb68d8315e2c289a9a00f2f8e64e7b3cdae49416e345ffab9b" },
  "demo-studio": { en: "7fd454767ce820b460c18b925c433f7eed8fd4f1a9e39af08833f68d72ce03c7", ar: "efd60411f8b5620027d52f7d59cfbaf5cbf2ea3411ded450034a828dbc80130d", tr: "f7d5211e13d9e65cd1eabfd4990c2ae4eae198415727c784c22ff6d93a1c546f" },
  designers: { en: "7170150b146e4c18346860736d3db1157d7bc0d78ca4b7279ae5cc6d498689cb", ar: "1d05b7a85fc5613cf84d65cf13fc8fc565d3f9599c324929f79f79eb64091fae", tr: "3c7e8d9b83b969db518f0b58c135b27ad0cc14349acec9a8f802b2f6cf27f0f9" },
  developers: { en: "0a1f2fe343555a80203c78deeb0cb1052fae9076571106a1c37a25f60a0ced6a", ar: "173e68be96dc17fb0aeef9699c7c2e5ba3eaa57faffcf5eea33de1e4bbebeb4c", tr: "70252100beea28c7c8f62abc27b1fff10d1292fb9a4792bec30edfaa613eab0a" },
  compare: { en: "adf90074f83ca91cce94ba01db5ceb44250585ce266e80ccd574ee94259c49bd", ar: "c395ada1aae39a8b327acfff4a0ddb01f06c9089520a59277e5c3623ee5860c8", tr: "e51d09904df531a37ca6ebc715ffdfb19877d0ed03a49d67ce5a4d7ec16ee4aa" },
  "demo-unavailable": { en: "b0abf6b945d5ea40b5a08e30da5a0565bb4b6d9870a7e392c186bfa398d36355", ar: "52a44c91e1cd1db5da779b67c3cebf1859ac4ca3b0294b75ef483ef0d8b62853", tr: "9c8a16beab17c4dc1f44aebf28cd10b0eb498abcdb20bd6a10b89391940db527" },
  "demo-studio-unavailable": { en: "0e8f1c5dcff906362f9f7d598affd6516e913baa2c9fc318e8c21dbf17b7a322", ar: "d055f468c9b12149476fd485bbdcdb78f4640c5f5c7752e27e4d87e25f61f217", tr: "c9ef832821e7f364d67e9d1d0ddd463c1702e5ac6ec9f2a67e6cf532e2d28230" },
  "compare-one": { en: "930ed5b5801d010e6ca9c885f5690b56c4d175258d4abae6ce9670d16b5d0db3", ar: "f598464eea43b9f7b8b9fb42d6fc70081042356af71057bbe6f94fc47624860e", tr: "e0f3a953603b177b558da167debb2ab91f5acc499aa3f0244372bcb869e8e814" },
  "compare-duo": { en: "13b5a2cb3f4a2d495e8b7939f3280e40325104bcfaa6f8ea55648fcf82b417a4", ar: "2fe75b6553fee457dc199eb709e9d09b277330649d2d2107444f1669e182a6b3", tr: "69842c6c804bc5bd0b7031abed4866357a2567a01f5f5187d536a95c903b9726" },
};

/** Text as React writes it in HTML. */
const escaped = (text: string) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#x27;");

const section = (type: string, patch: Partial<SiteSection> = {}): SiteSection => ({ ...newSection(type), ...patch });
const doc = (...sections: SiteSection[]): SiteDocument => ({ version: 1, sections });
const error = (d: unknown, page: string) => {
  const check = checkSiteDocument(d, page);
  return check.ok ? null : check.error;
};

async function publish(page: string, document: SiteDocument | null) {
  const rev = (await store.getSitePage(page))?.rev ?? 0;
  const saved = await store.publishSitePage({ key: page, document, rev, by: "team@yallapp.test", note: "test", now: new Date() });
  expect(saved.ok).toBe(true);
  clearPublishedSitePages();
}

describe("281 part 4: the product pages in the editor", () => {
  it("edits the eight pages, each starting as it is in code", () => {
    for (const page of PRODUCT_PAGES) {
      expect(editablePage(page)?.key, page).toBe(page);
      const built = builtInDocument(page);
      expect(built.sections.map((s) => s.type), page).toEqual(PRODUCT_SECTIONS[page]);
      expect(error(built, page), page).toBeNull();
    }
    expect(editablePage("demo-studio")?.path).toBe("/demo/studio");
    expect(editablePage("designers")?.path).toBe("/designers/[slug]");
    // Each listed once in the page picker.
    const keys = SITE_EDITOR_PAGES.map((p) => p.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("offers each page its own sections, the basic widgets and the home page's and part 3's reusable ones, nothing else", () => {
    const studio = widgetsFor("yallapp-studio").map((w) => w.type);
    expect(studio).toEqual(expect.arrayContaining(["heading", "text", "button", ...PRODUCT_SECTIONS["yallapp-studio"], ...HOME_REUSABLE, ...PAGES_REUSABLE]));
    expect(studio).not.toContain("demoApps");
    expect(studio).not.toContain("homeHero");
    expect(studio).not.toContain("pricingPlans");
    expect(widgetsFor("home").map((w) => w.type)).not.toContain("studioKinds");
    expect(widgetsFor("pricing").map((w) => w.type)).not.toContain("compareStats");
    expect(error(doc(section("studioKinds")), "demo")).toMatch(/can't be used on this page/);
    expect(error(doc(section("homeHero")), "compare")).toMatch(/can't be used on this page/);
    expect(error(doc(section("demoApps")), "home")).toMatch(/can't be used on this page/);
    expect(error(doc(section("homeReviews"), section("howNeed"), section("featuresCompare"), section("heading")), "yallapp-courier")).toBeNull();
    expect(error(doc(section("demoApps"), section("demoApps")), "demo")).toMatch(/only be on the page once/);
    // The home page's and part 3's pages' own documents are still theirs.
    expect(error(builtInDocument("home"), "home")).toBeNull();
    expect(error(builtInDocument("faq"), "faq")).toBeNull();
  });

  it("has a component for every section they can use", () => {
    for (const type of [...PRODUCT_WIDGETS.map((w) => w.type), ...HOME_REUSABLE, ...PAGES_REUSABLE]) expect(siteSectionComponent(type), type).toBeDefined();
    for (const w of PRODUCT_WIDGETS) expect(w.data || w.fields.length, w.type).toBeTruthy();
  });

  it("starts every text as today's, in each language: plain text within its limits, so the team can keep it as it is", async () => {
    for (const page of PRODUCT_PAGES)
      for (const lang of LANGS) {
        const words = await sectionWords(page, lang);
        for (const type of [...PRODUCT_SECTIONS[page], ...PAGES_REUSABLE]) {
          const info = widgetInfo(type)!;
          for (const field of info.fields) {
            const value = words[type]?.[field.name];
            expect(typeof value, `${page} ${lang} ${type}.${field.name}`).toBe("string");
            expect(fieldProblem(field, value!), `${page} ${lang} ${type}.${field.name}`).toBeNull();
            if (field.name === "title") expect(value, `${page} ${lang} ${type}.title`).not.toBe("");
          }
        }
      }
  }, 60_000);
});

describe("281 part 4: the pages with nothing published", () => {
  it("are exactly as they were, in English, Arabic and Turkish (and the pages that share their code)", async () => {
    for (const [key, page] of Object.entries({ ...PAGES, ...AROUND }))
      for (const lang of LANGS) {
        const out = unvaried(await html(await page(lang)));
        expect(out, `${key} ${lang}`).not.toContain("se-sec");
        expect(sha(out), `${key} ${lang}`).toBe(BEFORE[key]![lang]);
      }
  }, 180_000);
});

/** The field each page's first section has for its title. */
const FIRST_TITLE: Record<ProductPage, string> = {
  "yallapp-studio": "title",
  "yallapp-courier": "headline",
  "yallapp-community": "title",
  demo: "title",
  "demo-studio": "title",
  designers: "eyebrow",
  developers: "title",
  compare: "title",
};

describe("281 part 4: the pages from a published document", () => {
  /** The page as it is in code with a heading on top, its first section's title of our own, and its last section hidden everywhere. */
  function edited(page: ProductPage): SiteDocument {
    const built = builtInDocument(page);
    const [first, ...rest] = built.sections;
    const last = rest.pop()!;
    const hidden = { ...last, advanced: { ...last.advanced, show: { desktop: false, tablet: false, phone: false } } };
    return doc(section("heading", { content: { en: { text: `Fresh on the ${page} page` } } }), { ...first!, content: { en: { [FIRST_TITLE[page]]: `Our own ${page} title` } } }, ...rest, hidden);
  }

  it("draws each page from its document, in its order, in every language, and the page in code again when it's taken back", async () => {
    for (const page of PRODUCT_PAGES) {
      const lastType = PRODUCT_SECTIONS[page].at(-1)!;
      // The last section's own words: the closing band's title, or the API reference's list of groups.
      const lastMark = lastType === "developersReference" ? 'aria-label="Endpoint groups"' : escaped((await sectionWords(page, "en"))[lastType]!.title!);
      expect(unvaried(await html(await PAGES[page]("en"))), page).toContain(lastMark);
      await publish(page, edited(page));
      const en = unvaried(await html(await PAGES[page]("en")));
      expect(en, page).toContain(`Fresh on the ${page} page`);
      expect(en, page).toContain(`Our own ${page} title`);
      expect(en.indexOf(`Fresh on the ${page} page`), page).toBeLessThan(en.indexOf(`Our own ${page} title`));
      expect(en, page).toContain('class="se-sec');
      expect(en, page).not.toContain("data-se-");
      expect(en, page).not.toContain(lastMark);
      // 269 Still the page's place for search results.
      expect(en, page).toContain("BreadcrumbList");
      // Arabic has no title of its own: the built-in Arabic one shows, and the heading's English (a basic widget).
      const ar = await html(await PAGES[page]("ar"));
      expect(ar, page).not.toContain(`Our own ${page} title`);
      expect(ar, page).toContain(`Fresh on the ${page} page`);
      await publish(page, null);
      expect(sha(unvaried(await html(await PAGES[page]("en")))), page).toBe(BEFORE[page]!.en);
    }
  }, 180_000);

  it("keeps Studio's plans, kinds and stories where they come from, and its texts the editor's", async () => {
    const built = builtInDocument("yallapp-studio");
    await publish("yallapp-studio", doc(...built.sections.map((s) => (s.type === "studioPlans" ? { ...s, content: { en: { title: "Studio, plan by plan" } } } : s))));
    try {
      const out = await html(await StudioPage({ lang: "en" }));
      expect(out).toMatch(/<h2 id="plans-title">Studio, plan by plan<\/h2>/);
      expect(out).toContain('data-studio-plans-band="plans"');
      expect(out).toContain("data-studio-only");
      expect(out).toContain("data-story-link");
      // The film beside the title, as before.
      expect(out).toContain("/videos/studio-hero-en.mp4");
    } finally {
      await publish("yallapp-studio", null);
    }
  }, 60_000);

  it("keeps the demo apps, their downloads and the note after a missing download, and the demo pages' texts the editor's", async () => {
    await publish("demo", doc(...builtInDocument("demo").sections.map((s) => (s.type === "demoApps" ? { ...s, content: { en: { download: "Get it on Android" } } } : s))));
    await publish("demo-studio", doc(...builtInDocument("demo-studio").sections.map((s) => (s.type === "demoStudioSignIn" ? { ...s, content: { en: { title: "Sign in to any demo" } } } : s))));
    try {
      const demo = await html(await DemoPage({ lang: "en", download: "unavailable" }));
      expect(demo).toContain("Get it on Android");
      expect(demo).toMatch(/href="\/demo\/download\/[a-z-]+"/);
      expect(demo).toContain('role="status"');
      expect(demo).toContain('data-testid="demo-code"');
      const studio = await html(await StudioDemoPage({ lang: "en" }));
      expect(studio).toContain("Sign in to any demo");
      expect(studio).toContain('data-second-download=""');
      expect(studio).not.toContain('role="status"');
    } finally {
      await publish("demo", null);
      await publish("demo-studio", null);
    }
  }, 60_000);

  it("draws every designer's page from the one document, with their own profile, templates and ratings", async () => {
    await publish("designers", doc(section("heading", { content: { en: { text: "Made by our designers" } } }), ...builtInDocument("designers").sections.map((s) => (s.type === "designerTemplates" ? { ...s, content: { en: { title: "What {name} made" } } } : s))));
    try {
      const out = await html(await DesignerPublicPage({ lang: "en", slug: DESIGNER }));
      expect(out).toContain("Made by our designers");
      expect(out).toContain("What Nur made");
      expect(out).toContain("Peony House");
      expect(out).toContain("Tulip Corner");
      expect(out).toContain("data-rating-item");
      expect(out).toContain('"@type":"ProfilePage"');
      expect(out).toMatch(/data-designer-page="studio-nur"><div class="se-sec/);
      // A designer that isn't there is still not found.
      await expect(DesignerPublicPage({ lang: "en", slug: "nobody-here" })).rejects.toThrow();
    } finally {
      await publish("designers", null);
    }
  }, 60_000);

  it("keeps the API reference's endpoints and the comparison's tables where they come from, and takes part 3's sections", async () => {
    await publish("developers", doc(...builtInDocument("developers").sections.map((s) => (s.type === "developersIntro" ? { ...s, content: { en: { guide: "Read the guide first" } } } : s))));
    await publish("compare", doc(...builtInDocument("compare").sections, section("howNeed")));
    try {
      const dev = await html(await DevelopersPage({ lang: "en" }));
      expect(dev).toContain("Read the guide first");
      expect(dev).toContain('href="/developers/openapi.yaml"');
      expect(dev).toContain('aria-label="Endpoint groups"');
      expect(dev).toContain("[&amp;&gt;.se-sec]:flex");
      const compare = await html(await ComparePage({ lang: "en" }));
      expect(compare).toContain('data-compare-category="');
      expect(compare).toContain("data-compare-sources");
      expect(compare).toContain((await sectionWords("compare", "en")).howNeed!.title!);
    } finally {
      await publish("developers", null);
      await publish("compare", null);
    }
  }, 60_000);

  /** The page in the editor's canvas: its sections, in what they sit in there (src/site/product-frame.tsx). */
  const canvas = async (page: ProductPage, lang: L) => ProductCanvasFrame({ page, lang, children: await SiteSections({ doc: builtInDocument(page), lang, page, editing: true }) });

  it("marks the sections and their texts in the editor's canvas", async () => {
    for (const page of PRODUCT_PAGES) {
      const out = await html(await canvas(page, "ar"));
      for (const type of PRODUCT_SECTIONS[page]) expect(out, `${page} ${type}`).toContain(`data-se-type="${type}"`);
      expect(out, page).toContain(`data-se-field="${FIRST_TITLE[page]}"`);
    }
    // The designers' page shows the first designer with a published template.
    expect(await html(await canvas("designers", "en"))).toContain("Peony House");
  }, 60_000);
});

describe("281 part 4: visitors never load the editor", () => {
  const read = (file: string) => readFileSync(new URL(`../../${file}`, import.meta.url), "utf8");
  it("keeps the editor's code out of the public pages", () => {
    const files = ["studio", "studio-sections", "courier-page", "courier-sections", "community-page", "community-sections", "demo", "demo-sections", "designers", "designers-sections", "docs", "developers-sections", "compare", "compare-sections", "product-frame", "product-sections"];
    for (const file of files.map((f) => `src/site/${f}.tsx`)) {
      const code = read(file);
      expect(code, file).not.toMatch(/"use client"/);
      const imports = code.split("\n").filter((line) => /^import |^} from /.test(line)).join("\n");
      expect(imports, file).not.toMatch(/site-editor-canvas|admin\/site-editor|site-editor\/edit|site-editor\/protocol|actions\/site-editor/);
    }
  });
});

describe("281.46 the product pages' sections, loaded only where drawn", () => {
  it("each page's file draws exactly the widgets made for it, and no other section has their names", async () => {
    const { PRODUCT_FILE, PRODUCT_SECTION_FILES } = await import("@/site/product-sections");
    const { PRODUCT_WIDGETS } = await import("@/lib/site-editor/products");
    const { HOME_SECTION_COMPONENTS } = await import("@/site/home-sections");
    const { PAGE_SECTION_COMPONENTS } = await import("@/site/page-sections");
    for (const [file, load] of Object.entries(PRODUCT_SECTION_FILES)) {
      const drawn = Object.keys(await load()).sort();
      const made = PRODUCT_WIDGETS.filter((w) => PRODUCT_FILE[w.pages![0] as keyof typeof PRODUCT_FILE] === file)
        .map((w) => w.type)
        .sort();
      expect(drawn, file).toEqual(made);
      for (const type of drawn) expect(HOME_SECTION_COMPONENTS[type] ?? PAGE_SECTION_COMPONENTS[type], type).toBeUndefined();
    }
  });

  it("the section list every page reaches imports no product page's file", () => {
    for (const file of ["src/site/product-sections.tsx", "src/site/page-sections.tsx"]) {
      const imports = readFileSync(new URL(`../../${file}`, import.meta.url), "utf8")
        .split("\n")
        .filter((line) => /^import |^} from /.test(line))
        .join("\n");
      expect(imports, file).not.toMatch(/(studio|courier|community|demo|designers|developers|compare)-sections/);
    }
  });
});
