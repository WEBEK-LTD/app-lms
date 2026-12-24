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
 */
const BEFORE: Record<string, Record<L, string>> = {
  "yallapp-studio": { en: "b5086a855932c4587536a0a068814c2160f78857ebac3d744e4302d4bed07f2d", ar: "2cef50958dc0aabe41fbc0b76d1838acf2085355e0be328b7da863e5d80d85c7", tr: "032ff3778819ca7a483d71d00e1f7eda2875d056e048e7157efc17a9ee92874a" },
  "yallapp-courier": { en: "c0a0a55c514c0e92c3d0a7215b236dc99ef4f2b69c0ce59c235fadb911ec757b", ar: "00d76bc26c1cd249a858140b02605144f6dd87ae31f68d7fe65a973825dde06a", tr: "cc84351c30d8ca4d6ae908cad3be2faadd075edb4c36a4b3cba802ff4cdb602c" },
  "yallapp-community": { en: "519a8fda42520eff9f52bc09a5ce0cee210a0058f9572c0adbd16473a4f05a14", ar: "283843b72e84e79bbb84c126b33ae1a8a44fc37dbc8855997fc3c1f78369f607", tr: "2f41618000cfd92906284aa1bb019f78b4244688fb612c328ebea6ace5640f99" },
  demo: { en: "0b9439eb6558ca98e0b8470bc9f75661d9764a796391cc83f05ad799384740b6", ar: "5b272d650c706048420e5778ad00e8ba22023372b71d609e1dee16c0468963ff", tr: "af9e57687a9a40b0360927cc537a79def15260277fe1f32d549c7877355af7e1" },
  "demo-studio": { en: "0cf965c15fd644cb88e908bb983ace9ae6470814b96a7998c12695777a977718", ar: "f05e040bab653511ddd842079dd4dcd1a8e75ee19243487a298902b998a454eb", tr: "593a5fe68d2e2af2a82c641c0c938bf211784b662077b2911d946682cc94acd1" },
  designers: { en: "baa1e0bf481f10df4c22231332a1442b6f9e49a59f5416c88f7641a76f0d2e65", ar: "24a7f5f8b2f37981b97c7e1510ef265b3a3cc3f7b968ae1b377f8e3dda9bd87d", tr: "38009db4c56841aeba6d299983bf3cce1c228f6390e6488babb68d71ea1345df" },
  developers: { en: "80277670cd5588d007d2410ad5c395b0770352819f0341e7f0c366d861d12230", ar: "eaf04838100c808896de23c0402a1e6befa2b4c51db739e57cfb702279306136", tr: "05c934f57f43f8a54c3a1ff22a0420c20dffc2036af8b2a2d86b77090fa61556" },
  compare: { en: "3d458a5cc152b024b1dc803176b1d381b5ee42539defe64a9ba06a512b0a6823", ar: "3afc178143004b135db6d116a79e2a344a7289c07b13a83b38db0d38eb0a070e", tr: "d2e439f98df8383b4842d016f45d74bbb2915a33541452f63d192996ae3cedf4" },
  "demo-unavailable": { en: "9bbb61d3671e923309ea2961cdef45b287cd97937fb0ab7d8d7970c5fedac00f", ar: "3c94ce6e38644894d21e877d984c1417a6f2f8ad52a2bd44ff9fbda735410f16", tr: "6dc8815fbf8c795d13d571bbe1d811ddde4e5d7afb9b435a3754ecdfc231c74a" },
  "demo-studio-unavailable": { en: "32628ede2a42d0ec8693db8fb21aaa5517a85afcffb0fa54b95c9ace74710858", ar: "4962ee7099418be29901149f4a52ebbdd95e05979ce7beca445a1a992051a58c", tr: "62d1ed543063213a55a8c9b50a6bcb7486f36e2e02d737fd3e463b14e506f88b" },
  "compare-one": { en: "c33f1dbeec06f65709411a9b654600bb9eaa0af948fe0cdbed6bb1991beb2b9c", ar: "2ad4948c56cc4af84cbb38667be949c06257fa19a4caa4a5b03cbbe5500645ef", tr: "1f3df485c5ad90c626e47de1b30eb4da296c3484178e8c8e7cfd298e4d72f04f" },
  "compare-duo": { en: "9eda4f00027b7d39fa1751690d4cd9f9ff49cdf13b380fd6bc292d0b3bd83289", ar: "2169ffeff559049bc07f66002609978a85b3d344177a7afa6fa9dedb9413151a", tr: "28f5fbbbfbbb9fc79eed698c0183637b0905fcbf4a62078667f34d1d89cb68f6" },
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
