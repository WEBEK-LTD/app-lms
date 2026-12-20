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
  demoDownloadBuild: async () => ({ id: "build" }),
  demoSecondAppBuild: async () => ({ id: "build-2" }),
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
  "yallapp-studio": { en: "3055321ac9c336a764487527498a0c0090d1a620ac732c95740d62d681c3a3a6", ar: "b8ffe090696166dff87ac4f1c6ef2243ce352ba293df1d29b11ade468ee5ffff", tr: "92985d977ad05773771a789f4b76f8a9bebb351b4a63b870ba8b5066aa94ab48" },
  "yallapp-courier": { en: "2c2d171155243df09c5185bf0ba5e9160a2c20fb5c0dfa84cdc6278788481f10", ar: "997fd4191fc6f3169052de5fec437d16fd43ef7c7225ff9ad55ef143d932e8d5", tr: "28c81dc1bb235a311354e05511321bafab976606a7b3e799fe7af89b31e62667" },
  "yallapp-community": { en: "ab3c3423903ca9a1e9d99c09afc769ba25231eafe092eb0e65085279953b08c1", ar: "fa5dc2586e5d950515e4f4ab6fa73d60f5d52621d7905cdbe7680e81c737f608", tr: "64f13cebb84f3692de8ab5d3677b18b1735e8cd3e599ec719579b96aaeb9f156" },
  demo: { en: "a50dba8e75d1ba22431de7d29d50956d5b59b252cbec4051e360a3da882492f2", ar: "c80e164675f2c6e78567ac0966673db698d6a272890d29eecaea445d4fc34768", tr: "1be54c25ac4cf3552a388b088066023aea4f5d9d4502c9427ceef5aeb2287dd3" },
  "demo-studio": { en: "6318032a34654c469f81a3ab73f1285843af35a251d9a8ce0330fa159935d9c7", ar: "0f10d6a77a9e27d703c10af696d7dd7127cb41105fbb3e615a96915ddcc55798", tr: "f31031efed3d6b8af48d5a4e42ae14cec5defd434c77ff4b5c19f476c89f2ee5" },
  designers: { en: "a138ccc719cfc7ef0e9caceceded31e2d8fd4c400af626521c782dd80db11cbe", ar: "dfe5b96136ef25b7dc7dbcc945be5389df877861d5aefdcd390045f435ce91e5", tr: "6ef5c3b5c5b8389839ce42c7287158d16f1d5539676490b94cd1f73d1c12e213" },
  developers: { en: "fbef5a11bfc4d04c6c245f25cde3cd8321640ea28a24fbd6e03a76ab16f5e2bd", ar: "5b9fe54d743c554483400b1dae41e07646225c82ca1b860c4e51a34349379aa3", tr: "8687927117ce9d4c1817e6d2ca4e40c61010096106da5c5a07d82e0ac2ef34fa" },
  compare: { en: "3e6d2ed418616a07c28859f5578ce56b70d1602a39eb270665fdb8d86f5d7315", ar: "2ed2c8df58fd6875d19dbea6a5eba5dc0ebe88ca180a127a911ef1f5620040f4", tr: "83e115e49f2c67b86bf1399cdf1d6ddbe46355e902f6882c3c79316569574ac6" },
  "demo-unavailable": { en: "129f337399bfd461cc68f8ade58d7ccf9bd340ab51cc0f127253b2a6e67b693e", ar: "bd5e0eb016573e9c6aa361f6ae9d5514b876bf2a3b01a56e8ffa405b5ca9783d", tr: "3b58833762f89146c1f2301793b306cd49c5b3b0bd549491fa7666d1dbf527a2" },
  "demo-studio-unavailable": { en: "e87bf9b79c66cea336e681a5f7a04fe468d2aead7e626faf410688dc64042cf9", ar: "a1931a626e786810a2a95b78e351b4b5cdd37a7d846bd082b5788d9d8b05976c", tr: "4de76aeddfe2adddd565ec2936033fa6d6f8e3ea286b3f403a128a8b6cca73be" },
  "compare-one": { en: "4d8f49d1143ce5946d6b7aed6d5ca05cb5cb4d7718bfcf70246644857bcdbe4a", ar: "a23349ea720d01f8df8852f06feba673ddfe90fde2e26a21d66ac170a3e71ceb", tr: "1095b99e2c4d6073db5efadfc557ea9b49ec8b43b46da8ccc4845d8c3a04ed50" },
  "compare-duo": { en: "aa54d9d2dbdf312a1927c13efcbfe6a1716ec1f3716a614ab6c892b7124ce09a", ar: "49f8ad0444f0d54c03ad170019c9f50b065c6ea4df00960e8bc15781f737f3ee", tr: "f3c2daa863d8c687be7ae1d9ff3e86e548fa66842382a2139fc51fbd7ee396e5" },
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
