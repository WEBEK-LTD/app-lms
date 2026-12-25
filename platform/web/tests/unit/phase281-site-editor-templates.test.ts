import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { ReactNode } from "react";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryStore } from "@/lib/data/memory";
import { builtInDocument, checkSiteDocument, fieldProblem, newSection } from "@/lib/site-editor/document";
import { editablePage, pageNoun, SITE_EDITOR_PAGES } from "@/lib/site-editor/pages";
import { fillItem, INDEX_PAGES, isPageTemplate, PAGE_TEMPLATES, TEMPLATE_EDITOR_PAGES, TEMPLATE_PAGE_SECTIONS, TEMPLATE_ROUTES, TEMPLATE_WIDGETS, type TemplateEditorPage } from "@/lib/site-editor/templates";
import type { SiteDocument, SiteSection } from "@/lib/site-editor/types";
import { widgetInfo, widgetsFor } from "@/lib/site-editor/widgets";
import { html, publishedTemplate, sha } from "./phase281-template-harness";

/**
 * 281 The site editor, part 5: page templates. A solution's page, a
 * template's, a Yallapp Studio story's, a documentation article's and an
 * occasion's are each edited once, as a template every page of its kind is
 * drawn from, each with its own item's data; the Solutions, Templates and
 * Docs index pages are edited as pages. With nothing published every page
 * is exactly as it was (its HTML in English, Arabic and Turkish compared
 * with the page before this part, two items or more of each kind).
 */

process.env.YALLAPP_BLOBS_DIR = mkdtempSync(join(tmpdir(), "site-editor-templates-"));
const store = new MemoryStore();
vi.mock("@/lib/data", () => ({ getStore: async () => store }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: () => undefined, delete: () => undefined, has: () => false, getAll: () => [] }),
  headers: async () => new Headers({ "x-country": "TR" }),
}));
vi.mock("next/navigation", async (original) => ({ ...(await original<object>()), useRouter: () => ({ refresh: () => undefined }), usePathname: () => "/", useParams: () => ({}), useSearchParams: () => new URLSearchParams() }));

const { SolutionsPage, SolutionPage } = await import("@/site/solutions");
const { TemplatesPage, TemplatePublicPage } = await import("@/site/templates");
const { StoryPage } = await import("@/site/story/page");
const { DocsIndexPage, DocPage } = await import("@/site/docs");
const { BlackFridayPage } = await import("@/site/occasions/black-friday");
const { NewYearPage } = await import("@/site/occasions/new-year");
const { FALLBACK_NEW_YEAR } = await import("@/site/occasions/new-year-offer");
const { clearPlatformSettingsCache } = await import("@/lib/settings/platform");
const { SiteSections } = await import("@/site/editor/render");
const { sectionWords, siteSectionComponent } = await import("@/site/page-sections");
const { templateItems } = await import("@/site/template-items");
const { TemplateCanvasFrame } = await import("@/site/template-canvas");
const { clearPublishedSitePages } = await import("@/lib/site-editor/published");

const NOW = new Date("2026-12-16T09:00:00Z");
const LIVE = new Date("2026-11-20T09:00:00Z");
const LANGS = ["en", "ar", "tr"] as const;
type L = (typeof LANGS)[number];

/** The New Year offer turned on (Admin › Occasions), for the page while it's on. */
async function newYearOn(on: boolean) {
  await store.setPlatformSetting("occasions", on ? ({ items: [{ ...FALLBACK_NEW_YEAR, active: true }] } as never) : null, "test", NOW);
  clearPlatformSettingsCache();
}

/** The pages before this part: two items or more of each kind, and each index page (with and without a search). */
const PAGES: Record<string, (lang: L) => Promise<ReactNode>> = {
  solutions: (lang) => SolutionsPage({ lang }),
  "solution:academy": (lang) => SolutionPage({ lang, id: "academy" }),
  "solution:school": (lang) => SolutionPage({ lang, id: "school" }),
  "solution:delivery": (lang) => SolutionPage({ lang, id: "delivery" }),
  "solution:car-showroom": (lang) => SolutionPage({ lang, id: "car-showroom" }),
  templates: (lang) => TemplatesPage({ lang, params: {} }),
  "templates?q": (lang) => TemplatesPage({ lang, params: { q: "Peony" } }),
  "template:peony-house": (lang) => TemplatePublicPage({ lang, slug: "peony-house" }),
  "template:quiet-market": (lang) => TemplatePublicPage({ lang, slug: "quiet-market", demo: "1" }),
  "story:school": (lang) => StoryPage({ lang, id: "school" }),
  "story:car-showroom": (lang) => StoryPage({ lang, id: "car-showroom" }),
  docs: (lang) => DocsIndexPage({ lang }),
  "doc:getting-started": (lang) => DocPage({ lang, slug: "getting-started" }),
  "doc:create-account": (lang) => DocPage({ lang, slug: "create-account" }),
  "doc:yallapp-business": (lang) => DocPage({ lang, slug: "yallapp-business" }),
  "doc:yallapp-studio": (lang) => DocPage({ lang, slug: "yallapp-studio" }),
  "occasion:black-friday": (lang) => BlackFridayPage({ lang }),
  "occasion:black-friday@live": (lang) => BlackFridayPage({ lang, now: LIVE }),
  "occasion:new-year": (lang) => NewYearPage({ lang }),
  "occasion:new-year@upcoming": (lang) => NewYearPage({ lang, now: LIVE }),
};

/**
 * Each page's HTML with nothing published, as it was before this part (the same mocks and day, the two
 * templates below; ids the store makes left out). A later change to a page's own content changes these on
 * purpose: print the new ones then.
 * 292 Taken again on 24 December 2026: the company under the footer is their only change; 294 and twice more that day, for the three contact numbers and (294.8) the single WhatsApp links, now picked in the browser.
 * 295.7 And for every template on Studio Market: the car showroom's page (its five templates), the docs' list and Studio's guide (any of Studio's templates, 21 demos), and in Arabic and Turkish the templates themselves (a name with Arabic words is written right to left, and the home is called by its name). 295.8 And for Studio's words about its demos' looks: some have more than two.
 * 295.11 And a template's own page: each card of what it includes has a class of its own (`mk-incl-item`), its only change.
 */
const BEFORE: Record<string, Record<L, string>> = {
  "solutions": { en: "04b502bafab4b529be59aae7a14336cca2bdf88b17074b0d5f3f01b032cdc996", ar: "c04fa7b419d85fbf7c3949e395e43a82e78e48a886a7b2c2d2526f161b11d84f", tr: "383a17ab4589ca82671e40889b5ce039aab3c6fcedbcf62c7c94d89046b29def" },
  "solution:academy": { en: "d9f80dca15ee063fb7a8c101c7502d8d2db56780289157b6042e75a1877294c4", ar: "f609eb68db1a2decad1b30336cee8bacbe7a3b88d55b37e7ad3b717a67ed73c7", tr: "c020b8947cb722b83085cfbb372354de734a1593ad6cac58b392e223376ca628" },
  "solution:school": { en: "f6edec9e28e1f1f589b49096960df4a1bf462def09ec8a6be0b71b2fa55d61fc", ar: "ffcfdc891d7ef3ba35c96f019a8e18b14377a2c607962428d529697b24e1607f", tr: "f75de872dabce450c0cc34c389118971e9c594385c1d9ef0c75e79b94a8665de" },
  "solution:delivery": { en: "31cff6099660dbb19bef66edf160c3deb89d3b7be0a23b6eb002c95e12040d0c", ar: "a8152fd042cae1f355a79c249a3bfd573a30f49440c42ca311a206ee46090799", tr: "59da328de0fc849cfaad374d7de45bc139320ddabb3d5557c46bcaa1cc633594" },
  "solution:car-showroom": { en: "3e7eac1f84cb6df060b697f7d96c0fd604ba27be3cfb3523721d55fb13c252fc", ar: "ad83c4396a529f8d698ff3b6448f14dabe065192e5ba03720769fadb2fcfae4a", tr: "c99d78fa71fe87445420ff2abb95e81776303dc0a1dd0c912d0bbd95b4a2df21" },
  "templates": { en: "11525cd32a0858f238dced4529a5b63b42cd2546df5b7fbbe9ac6ce7c095dc8a", ar: "36cde8c6742f6c726a42da4fd44bc9c8d0c66ac2629076c59e5e9167ef0f9c46", tr: "9ba7569785a023b7d498f6ded5b22f95571203bbb550abc37d7fadb0a254c3ec" },
  "templates?q": { en: "1cd66e4c41524642c82e6547c5ccf6883af023e6a066975407a22ceaa1e8362b", ar: "2a3ef32125cfd7f5deace5de8d44b7743c66d799c87014d745e62547e90a1fb3", tr: "57b2462e6db5fc35de66a124a64c5604c4b60e3a36cffefa3c21eb01bad4acfe" },
  "template:peony-house": { en: "34e4d9f2fd2e5a45639d0e32f1ac72d396f066011aec6b189124408312734715", ar: "0ee51d24db54cb9f5b97b5a6758e639838f5b4261099d061ee338e862cd99277", tr: "d6f26bd4e46f978aeed347be2c0997cba3890e3b89572ffcd82928a6ce61628a" },
  "template:quiet-market": { en: "11a49601fedbf44764f30de710ecf5fd0e03f5fee724ba3063758b1fed690dd3", ar: "c69a4c8a8a63e251a0866451407d55fcfa2093f4ec99350dd78d3e98ae7ad149", tr: "635da0dd3ca3001ce25047e635cadb8349c5475368701abf4578256eeaccdcaf" },
  "story:school": { en: "f6bdf52cb98fe2116e2696e7636abee64cab19f98202efaea09ca72368d6a99c", ar: "46a004a9c04b9a13d8b5ab918cd8407c713e326ce8b4753492598e5c01aa8981", tr: "4f0aae9ae8ab620ad60fbadc625dc064a67e59408f1134e1bb4737e8a3a3b60f" },
  "story:car-showroom": { en: "85131d6f5601bcc3696eabfe7edf03f5f1f8c2643be3765680213f5d3910121c", ar: "a27eec8cb3e8375545e3e1a025214badcd43790778060e57531ea3a02579690a", tr: "cc433ecce74564cd5cbcc4d512edca6a0a4a81eaa4f0899fb931063d5665ca55" },
  "docs": { en: "7cde0f78680d4d6302ba1227b9c523e68c3863165063113b3d03bc91bc2577a5", ar: "c63c146219e64ba21a77da5bd14218bd88d654d0f17ffc612e157d74b22b6597", tr: "b362892d9c1748933da9bfc2860a2e5a53bbf3104584289ce4dc8acd4e25871f" },
  "doc:getting-started": { en: "a45d958b55df9be7c343f5c294a0f7a0872d5456244fa309ddd1ee84ef3449a6", ar: "8033f04af95eda43aba4d0cda9faea7357228cdca0187fcb20efed65af2118cb", tr: "5df5055df469804c28aefd90e25e694a80167020513ed311280861b64d25368c" },
  "doc:create-account": { en: "b92511adb9c0de50f60bc6be23f96412138d1e553f37e89ae231bbc19537d15b", ar: "59026b48f578a884c3e402536a823d7b54d1bcb8418fff5f2162f72a9d0cd2a2", tr: "9020c1b5a02b6c3ef8677d748c051073604741d711473cf880d3b8b4b14ae9a1" },
  "doc:yallapp-business": { en: "4094a97b40171352933051937b0934a8c3f8c205867c4ebe8ba7249d8fb4a1f5", ar: "e735f02ca7683761b58c0e6b479083ee063b8a88dddc20cf6d4e910c9eeeb8d0", tr: "2c9d9ad153b460c5138be2833d923136bb71cfe0af86978514fb593305adfd89" },
  "doc:yallapp-studio": { en: "80ff585cc3f189d509c606b42ad04a6143fe3c3294fc03f762b12b73cae1b49c", ar: "f5ec9fa3a344874a194764e1fd63e630dbe99976ab61cda7a6cf8b510f415cbb", tr: "849d14a76362359b0220229d435cd8db8a9dd75d2c597b22454882a6b3e22406" },
  "occasion:black-friday": { en: "399a7502df1e000d1198d3a2a43edd61aeba677101a970fc218ec6bc0a19d3e1", ar: "482c15a978522d955177ab6e618566fbeb3f0b9ace9dbe15ebbccd37286f9d34", tr: "375bd3d3f1644f4f134ee13b6f8bb942ac11843278850919b92434dcfa8aef49" },
  "occasion:black-friday@live": { en: "17b3cafe52d15ea2ff77f30f4f079fb02a5b5bc5535844552a654125021754d3", ar: "87bad4ac7200a73942ddd2b2eb3dfdebae5ec90ed109f1f7d6b4559e63fc8918", tr: "18a4e027c0ce419af2bbaa3b649c37cd9d3b23495b9df7daf5d4cffb364f5c01" },
  "occasion:new-year": { en: "fc34fdb432670d0364aa8c8ae7e6a1c58dc0193c2fa74820bf778f9fb5349297", ar: "a3f85f4085a5dfdf40afe60da59f70e1814b6bf37043080d7a59c9378c8ac275", tr: "1a0bf1e881f5125da600f15ad74c99afb01786fb4f88c3d33cc3cf57a3c695f4" },
  "occasion:new-year@upcoming": { en: "fc34fdb432670d0364aa8c8ae7e6a1c58dc0193c2fa74820bf778f9fb5349297", ar: "a3f85f4085a5dfdf40afe60da59f70e1814b6bf37043080d7a59c9378c8ac275", tr: "1a0bf1e881f5125da600f15ad74c99afb01786fb4f88c3d33cc3cf57a3c695f4" },
  "occasion:new-year@live": { en: "3bd98b7a911502b619f0b8638bbab0134e2b0be7550e56ae938ec416f375e2ef", ar: "5169fdfebe547136aa3843a4ccbbb164023e78d6d4ecb87132aefa17c323831f", tr: "432e50c7678fbdb440f6b9bb6f0db219733afc64672cb7bfd434a72f5150c67e" },
};

const section = (type: string, patch: Partial<SiteSection> = {}): SiteSection => ({ ...newSection(type), ...patch });
const doc = (...sections: SiteSection[]): SiteDocument => ({ version: 1, sections });
const error = (d: unknown, page: string) => {
  const check = checkSiteDocument(d, page);
  return check.ok ? null : check.error;
};
const hidden = (s: SiteSection): SiteSection => ({ ...s, advanced: { ...s.advanced, show: { desktop: false, tablet: false, phone: false } } });
/** The page as it is in code, with one section's English texts of our own. */
const withTexts = (page: TemplateEditorPage, type: string, en: Record<string, string>) => doc(...builtInDocument(page).sections.map((s) => (s.type === type ? { ...s, content: { en } } : s)));

async function publish(page: string, document: SiteDocument | null) {
  const rev = (await store.getSitePage(page))?.rev ?? 0;
  const saved = await store.publishSitePage({ key: page, document, rev, by: "team@yallapp.test", note: "test", now: new Date() });
  expect(saved.ok).toBe(true);
  clearPublishedSitePages();
}

beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"], now: NOW });
  await publishedTemplate(store, 1, { title: "Peony House", slug: "peony-house", now: NOW });
  await publishedTemplate(store, 2, { title: "Quiet Market", slug: "quiet-market", free: true, now: NOW });
}, 60_000);
afterAll(() => {
  vi.useRealTimers();
});
beforeEach(() => clearPublishedSitePages());

describe("281 part 5: the page templates in the editor", () => {
  it("edits each template and index page, each starting as it is in code", () => {
    for (const page of TEMPLATE_EDITOR_PAGES) {
      expect(editablePage(page)?.key, page).toBe(page);
      const built = builtInDocument(page);
      expect(built.sections.map((s) => s.type), page).toEqual(TEMPLATE_PAGE_SECTIONS[page]);
      expect(error(built, page), page).toBeNull();
    }
    const label = (key: string) => SITE_EDITOR_PAGES.find((p) => p.key === key)!.label;
    expect(PAGE_TEMPLATES.map(label)).toEqual(["Solution page (template)", "Template page (template)", "Story page (template)", "Doc article (template)", "Occasion page (template)"]);
    expect(INDEX_PAGES.map(label)).toEqual(["Solutions", "Templates", "Docs"]);
    expect(pageNoun(editablePage("solution")!)).toBe("the solution pages' template");
    expect(pageNoun(editablePage("docs")!)).toBe("the Docs page");
    // Legal pages, sign-in and the dashboard stay out of the editor.
    for (const key of ["terms", "privacy", "refund", "sign-in", "dashboard"]) expect(editablePage(key), key).toBeNull();
  });

  it("offers each template its own sections, the basic widgets and (outside the market's and the docs' columns) the home page's reusable ones", () => {
    const solution = widgetsFor("solution").map((w) => w.type);
    expect(solution).toEqual(expect.arrayContaining(["heading", "text", "solutionTitle", "solutionOthers", "homeContact"]));
    expect(solution).not.toContain("storyHero");
    expect(widgetsFor("doc").map((w) => w.type)).not.toContain("homeContact");
    expect(error(doc(section("storyHero")), "solution")).toMatch(/can't be used on this page/);
    expect(error(doc(section("solutionTitle")), "home")).toMatch(/can't be used on this page/);
    expect(error(doc(section("docBody"), section("docBody")), "doc")).toMatch(/only be on the page once/);
    for (const w of TEMPLATE_WIDGETS) expect(siteSectionComponent(w.type), w.type).toBeDefined();
  });

  it("starts every text as today's, in each language: plain text within its limits", async () => {
    for (const page of TEMPLATE_EDITOR_PAGES)
      for (const lang of LANGS) {
        const words = await sectionWords(page, lang);
        for (const type of TEMPLATE_PAGE_SECTIONS[page]) {
          const info = widgetInfo(type)!;
          expect(info.data || info.fields.length, type).toBeTruthy();
          for (const field of info.fields) {
            const value = words[type]?.[field.name];
            expect(typeof value, `${page} ${lang} ${type}.${field.name}`).toBe("string");
            expect(fieldProblem(field, value!), `${page} ${lang} ${type}.${field.name}`).toBeNull();
          }
        }
      }
  }, 60_000);

  it("fills in an item's own words where a text names them, and leaves other braces alone", () => {
    expect(fillItem("What makes a great {name} app", { name: "school" })).toBe("What makes a great school app");
    expect(fillItem("Next: {title} {other}", { title: "Payments" })).toBe("Next: Payments {other}");
  });

  it("refreshes every page of a template by its routes, which are the site's", () => {
    for (const page of PAGE_TEMPLATES) {
      expect(TEMPLATE_ROUTES[page].length, page).toBeGreaterThan(0);
      for (const route of TEMPLATE_ROUTES[page]) expect(existsSync(new URL(`../../src/app${route}/page.tsx`, import.meta.url)), route).toBe(true);
    }
    for (const page of INDEX_PAGES) expect(TEMPLATE_ROUTES[page]).toEqual([]);
  });

  it("lists each template's items for the canvas's picker", async () => {
    const ids = async (page: string) => (await templateItems(page)).map((i) => i.id);
    expect(await ids("solution")).toEqual(expect.arrayContaining(["academy", "school", "car-showroom"]));
    expect((await ids("template")).sort()).toEqual(["peony-house", "quiet-market"]);
    expect(await ids("story")).toEqual(expect.arrayContaining(["school", "car-showroom"]));
    expect(await ids("doc")).toEqual(expect.arrayContaining(["getting-started", "yallapp-business"]));
    expect(await ids("occasion")).toEqual(["black-friday", "new-year"]);
    expect(await ids("docs")).toEqual([]);
    for (const page of PAGE_TEMPLATES) expect(isPageTemplate(page)).toBe(true);
  });
});

describe("281 part 5: the pages with nothing published", () => {
  it("are exactly as they were, in English, Arabic and Turkish", async () => {
    for (const [key, page] of Object.entries(PAGES))
      for (const lang of LANGS) {
        const out = await html(await page(lang));
        expect(out, `${key} ${lang}`).not.toContain("se-sec");
        expect(sha(out), `${key} ${lang}`).toBe(BEFORE[key]![lang]);
      }
  }, 300_000);

  it("keeps New Year's page while its offer is on exactly as it was", async () => {
    await newYearOn(true);
    try {
      for (const lang of LANGS) expect(sha(await html(await NewYearPage({ lang }))), lang).toBe(BEFORE["occasion:new-year@live"]![lang]);
    } finally {
      await newYearOn(false);
    }
  }, 60_000);
});

describe("281 part 5: a template from a published document", () => {
  it("draws every solution's page from the one template, each with its own solution, and the pages in code again once it's taken back", async () => {
    const built = builtInDocument("solution");
    const edited = doc(
      ...built.sections.map((s) => {
        if (s.type === "solutionOthers") return { ...s, content: { en: { title: "Every other kind we make" } } };
        if (s.type === "solutionHighlights") return { ...s, content: { en: { title: "Why a {name} app works" } } };
        if (s.type === "solutionFaq") return hidden(s);
        return s;
      }),
      section("heading", { content: { en: { text: "Made with care, kind by kind" } } }),
    );
    await publish("solution", edited);
    try {
      const academy = await html(await SolutionPage({ lang: "en", id: "academy" }));
      const school = await html(await SolutionPage({ lang: "en", id: "school" }));
      for (const [id, out] of [["academy", academy], ["school", school]] as const) {
        expect(out, id).toContain("Every other kind we make");
        expect(out, id).toContain("Made with care, kind by kind");
        expect(out, id).toContain('class="se-sec');
        expect(out, id).not.toContain("data-se-");
        // Still the page's place for search results.
        expect(out, id).toContain("BreadcrumbList");
      }
      // Each its own solution: its title, and its name where the text names it.
      expect(academy).toMatch(/Why a [^<]*academ[^<]* app works/i);
      expect(school).toMatch(/Why a [^<]*school[^<]* app works/i);
      // The school's questions hidden, their structured data still the page's.
      const faqTitle = (await sectionWords("solution", "en")).solutionFaq!.title!;
      expect(school).not.toContain(faqTitle);
      expect(school).toContain("FAQPage");
      // Arabic has no texts of its own here: the built-in Arabic ones show.
      const ar = await html(await SolutionPage({ lang: "ar", id: "school" }));
      expect(ar).not.toContain("Every other kind we make");
      // The Solutions index page is a page of its own, untouched.
      expect(sha(await html(await SolutionsPage({ lang: "en" })))).toBe(BEFORE.solutions!.en);
    } finally {
      await publish("solution", null);
    }
    expect(sha(await html(await SolutionPage({ lang: "en", id: "academy" })))).toBe(BEFORE["solution:academy"]!.en);
    expect(sha(await html(await SolutionPage({ lang: "en", id: "school" })))).toBe(BEFORE["solution:school"]!.en);
  }, 120_000);

  it("draws the templates', stories', articles' and occasions' pages from their templates, each with its own item", async () => {
    await publish("template", withTexts("template", "templateDetails", { ratingsTitle: "What buyers said" }));
    await publish("story", withTexts("story", "storyPlans", { title: "Plans for every story" }));
    await publish("doc", withTexts("doc", "docNext", { help: "Ask us on WhatsApp", next: "Then read: {title}" }));
    await publish("occasion", doc(...builtInDocument("occasion").sections.filter((s) => s.type !== "occasionTerms"), section("heading", { content: { en: { text: "One offer a season" } } })));
    try {
      const peony = await html(await TemplatePublicPage({ lang: "en", slug: "peony-house" }));
      const quiet = await html(await TemplatePublicPage({ lang: "en", slug: "quiet-market" }));
      for (const [name, out] of [["Peony House", peony], ["Quiet Market", quiet]] as const) {
        expect(out, name).toContain("What buyers said");
        expect(out, name).toContain(name);
        expect(out, name).toContain('"@type":"Product"');
      }
      for (const id of ["school", "car-showroom"]) {
        const out = await html(await StoryPage({ lang: "en", id }));
        expect(out, id).toContain("Plans for every story");
        expect(out, id).toContain(`data-story="${id}"`);
      }
      const start = await html(await DocPage({ lang: "en", slug: "getting-started" }));
      const business = await html(await DocPage({ lang: "en", slug: "yallapp-business" }));
      for (const out of [start, business]) {
        expect(out).toContain("Ask us on WhatsApp");
        expect(out).toMatch(/Then read: [^<{]+</);
        // The column's gaps kept between and inside the sections.
        expect(out).toContain('<div class="se-flow">');
      }
      expect(business).toContain("data-doc-business-app");
      expect(start).not.toContain("data-doc-business-app");
      const friday = await html(await BlackFridayPage({ lang: "en" }));
      const year = await html(await NewYearPage({ lang: "en" }));
      for (const out of [friday, year]) {
        expect(out).toContain("One offer a season");
        expect(out).toContain("FAQPage");
      }
      expect(friday).toContain("data-bf");
      expect(year).toContain("data-ny");
      expect(year).not.toContain("data-bf");
      // Index pages are pages of their own: the docs' index is as it was.
      expect(sha(await html(await DocsIndexPage({ lang: "en" })))).toBe(BEFORE.docs!.en);
    } finally {
      for (const page of ["template", "story", "doc", "occasion"]) await publish(page, null);
    }
    expect(sha(await html(await DocPage({ lang: "en", slug: "getting-started" })))).toBe(BEFORE["doc:getting-started"]!.en);
    expect(sha(await html(await BlackFridayPage({ lang: "en" })))).toBe(BEFORE["occasion:black-friday"]!.en);
  }, 180_000);

  it("draws the index pages from their documents", async () => {
    await publish("docs", withTexts("docs", "docsStart", { title: "Begin here" }));
    await publish("templates", withTexts("templates", "templatesEvery", { title: "All of the templates" }));
    await publish("solutions", withTexts("solutions", "solutionsStudio", { title: "Made in Studio" }));
    try {
      expect(await html(await DocsIndexPage({ lang: "en" }))).toContain("Begin here");
      expect(await html(await TemplatesPage({ lang: "en", params: {} }))).toContain("All of the templates");
      expect(await html(await SolutionsPage({ lang: "en" }))).toContain("Made in Studio");
    } finally {
      for (const page of ["docs", "templates", "solutions"]) await publish(page, null);
    }
  }, 120_000);

  it("marks the sections and their texts in the editor's canvas, with the item it shows, in the template's frame", async () => {
    for (const [page, item] of [["solution", "school"], ["template", "peony-house"], ["story", "school"], ["doc", "getting-started"], ["occasion", "new-year"], ["docs", undefined]] as const) {
      const sections = await SiteSections({ doc: builtInDocument(page), lang: "en", page, item, now: NOW, editing: true });
      const out = await html(await TemplateCanvasFrame({ page, lang: "en", item, now: NOW, children: sections }));
      expect(out, page).toContain(`data-se-type="${TEMPLATE_PAGE_SECTIONS[page][0]}"`);
      expect(out, page).toContain('data-se-part="header"');
      expect(out, page).not.toContain("application/ld+json");
      expect(out, page).not.toContain("<main");
    }
    const solution = await html(await SiteSections({ doc: builtInDocument("solution"), lang: "en", page: "solution", item: "school", now: NOW, editing: true }));
    expect(solution).toContain('data-se-field="title"');
    // The solution's own words aren't typed in the editor: a text naming them shows them filled in.
    expect(solution).toMatch(/What makes a great school app/i);
  }, 120_000);
});

describe("281 part 5: visitors never load the editor", () => {
  const read = (file: string) => readFileSync(new URL(`../../${file}`, import.meta.url), "utf8");
  it("keeps the editor's code out of the public pages", () => {
    for (const file of [
      "src/site/solutions.tsx",
      "src/site/solutions-sections.tsx",
      "src/site/templates.tsx",
      "src/site/templates-sections.tsx",
      "src/site/story-sections.tsx",
      "src/site/docs.tsx",
      "src/site/docs-sections.tsx",
      "src/site/occasion-sections.tsx",
      "src/site/page-templates.tsx",
      "src/site/template-sections.tsx",
      "src/site/frame-parts.tsx",
    ]) {
      const code = read(file);
      expect(code, file).not.toMatch(/"use client"/);
      const imports = code.split("\n").filter((line) => /^import |^} from /.test(line)).join("\n");
      expect(imports, file).not.toMatch(/site-editor-canvas|admin\/site-editor|site-editor\/edit|site-editor\/protocol|actions\/site-editor/);
    }
  });
});

describe("281.46 the page templates' sections, loaded only where drawn", () => {
  it("each kind's file draws exactly the widgets made for its pages", async () => {
    const { TEMPLATE_KIND, TEMPLATE_SECTION_FILES } = await import("@/site/template-sections");
    for (const [kind, load] of Object.entries(TEMPLATE_SECTION_FILES)) {
      const drawn = Object.keys(await load()).sort();
      const made = TEMPLATE_WIDGETS.filter((w) => TEMPLATE_KIND[w.pages![0] as TemplateEditorPage] === kind)
        .map((w) => w.type)
        .sort();
      expect(drawn, kind).toEqual(made);
    }
  });

  it("the section list every page reaches imports no kind's file", () => {
    for (const file of ["src/site/template-sections.tsx", "src/site/page-sections.tsx", "src/site/editor/render.tsx"]) {
      const imports = readFileSync(file, "utf8")
        .split("\n")
        .filter((line) => /^import |^} from /.test(line))
        .join("\n");
      expect(imports, file).not.toMatch(/solutions-sections|templates-sections|story-sections|docs-sections|occasion-sections/);
    }
  });
});
