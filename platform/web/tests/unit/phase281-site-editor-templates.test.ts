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
 */
const BEFORE: Record<string, Record<L, string>> = {
  "solutions": { en: "4b6ccc94e3de8f62096c4490a47f2a0381aaf9fd96e6353e232e203699159da9", ar: "c464db4526269a94aa75f96bb6ba1a161d68f83192a7062df879b6bed430fc4a", tr: "4866b0a1f4d55a420741162962e23809551021d7b4fd4c45f9e27dac330ff6dd" },
  "solution:academy": { en: "67012b6e780bf2b1891072e44df19b470937fabe24b0e57a483f66c3dae30814", ar: "4d70f7babda7f9eea4ae9cc530a678720b9dd10181c69e8707a5e1d71ca399fd", tr: "6746fd6bd6cc6e6742d3ad767050fdd88e6a9f9198489ee3c12deb651274157c" },
  "solution:school": { en: "4b6d4644927f7ceb92dce37641c9b7e4e663868203292b6631f8422a79915e99", ar: "59ccaad11206d7b6713c9e8e687bff811ac2eb6fe78e3be504304d47998820f9", tr: "2b817d9d9ea71d5a293c66daccafcdb9e37cbb0b83ad7bf909f19daec6f7b9e9" },
  "solution:delivery": { en: "fed6429c40aa6053531a9e30b1041a77175c6d03ff93b1b09fd219dfa5676302", ar: "a4cc1645c3f04ad4b43ea2510e275b55bac817d2643661b9bdbcc3612057bd60", tr: "cf1b04e69bdc56415815991aae688a577b3c0795768fbbd1c3eff58f84b02960" },
  "solution:car-showroom": { en: "f0a73b2c65c1fb1ad8ba1867eff49de7cc319c54f568fbc4e8f1efe97eec92a9", ar: "cd0178660184df0b7406b5b9de73eb53a6e6f57a4bd2be7b6ac7fdb42ebc59a1", tr: "baff7112d6ca23f6731ea779162f463aefbb40cf98bfc854e76e2f12c670fc54" },
  "templates": { en: "6ec36075d86d41a3b52fa1a15c27849857d2f77a504b490dc1a0188db6b9231b", ar: "232e472b09b52d71c1d250480230c25c4446637d1b5a552bae2abe9612d7738e", tr: "bf5293ad80ef61e74595f36805f975c3435bcd1fa38c6580e3e84fd39946c13e" },
  "templates?q": { en: "d04f317912dc6d326b07fc1eae1d0b58f9fe5637d73a2c9ccad7125e23d2a433", ar: "602f8fa467ee17fbab11a6b66643963e5809c916a897798c9f18d062da91e10e", tr: "2201ecea7bda82342ab446af45292a136582ec68cb028adf53b34c9daae35f18" },
  "template:peony-house": { en: "59ab08eeee0d27f4f2a43e40c6d885cb7fe60f9b86b6ada2b5496aca66b1bff5", ar: "410ca6cb681db988a283c658b9ec004c12685f7b1619edd168a56864c017f5b4", tr: "972dfc986842d9675567215e0a2c10e3859c84486b81fdb2e82d58f7235f382f" },
  "template:quiet-market": { en: "48ef6dcecb2cb948225ee6af85381ff2479626146330a01ef6bcd72f22f7e6f1", ar: "27bbf4e5939d40b52dada456b84a4698be11e61830220716599abfe8048053db", tr: "7f1d40d763132aa1491189e2d08211cdeead0512344e2b4df107a3c15fcf4752" },
  "story:school": { en: "5eb2d897c77b8ee7783917a6c439b14d302b965e79735bde3fb6da6be7b9ed90", ar: "c0a7166080311cd48ad459984015ef9a32a603b2b5da4d40d1c45cb6f15845bf", tr: "06104f9c86f5dab8eec1ed67dfb041429a97daa73262fcebd319e2a51c0cc69a" },
  "story:car-showroom": { en: "6467734f52e9c369a1105f80048543773ad35a0b1532ae460d8092b130d50803", ar: "f0e2e48df0dbf78d85319a4930c728b4ef37e1f68df2fb51285bead64ba91cdc", tr: "932bf266ee80e0f611e92b1710e1c6c2f13a3af3377ef2546ed7dc0daa34de8f" },
  "docs": { en: "c736e562c84670c283db762c18d8301b9e2117d80fbaa26d78f55d53a2b43798", ar: "d89dd5a0a5781b75adb073a5bcdfa51351164467096f80b65915d6c5442d4516", tr: "62a406f4655c8d99122528b9b995f3302bb51b9b54bb6fe67490009902e04456" },
  "doc:getting-started": { en: "bb506b562c224fb723e06dcaf79fc96f2e97e2b148a42976715e1ea60984fba0", ar: "2228b34dc806322a92bb30cd634ac3b735796f4d1c730abd0341b0f38a564ad6", tr: "0238c78b1c152cf29b7f5bac15bf54b5d57b46147e289606bb04a8a871ecdd15" },
  "doc:create-account": { en: "fda79aabb74f4183b6cd3526cd96f90550a429dc5f50b67b0e21c2585186301b", ar: "e4ede953147328195b17e8d48ae76af8e42efd3cd24d303c2cba288e38367bbc", tr: "0a7411594912c17a9fcb45ac6975b9af6c4bb4450620eedb623fa86c690c8c8f" },
  "doc:yallapp-business": { en: "2747f23c9f8edcd0bee37b267d4bec57b0fc078c74da804078e023cae93c372c", ar: "32884d8ed5caab2816a92cf707ee64609c5841f0aefcab4555cde1e070eb0e8e", tr: "d97d99b449a02a1e420cd0f6d30df43e225b7fff3c535dfa4e5ba3e54842bfd8" },
  "doc:yallapp-studio": { en: "4bd0f553b43087e82c3b48b1adf1965a630ea412a8d8ecd0fa335e303fe926d2", ar: "c855a4687dadc60b3678154fc8e2254209b11b1cfd3e4747e478790ff6433ba3", tr: "aedeb2f6c659abed5e7fb61c85b0c585b31d2adf7affaa7561d01c6235012911" },
  "occasion:black-friday": { en: "7ec54b20beb5135bbefe07c8e5a6ef59e2c501d36bbdcc613e19b27a65ce9f77", ar: "8aa0010b77b656041ee1c3f0d5a266b50b52e7ab6bf65b38ec680dded780320a", tr: "4accd3b6dc591c285856c216b0b8c43d21ebc15068a42a8cf8da973b3b6e2d91" },
  "occasion:black-friday@live": { en: "9fda7254cb0740a879b312185f4e5cb0311b6d4d7096d9523ed0ffd3eae46395", ar: "8955fa85c2dec00736e5e7c35a51dbae7d56022a9e47acf9b4f5efd54df21a36", tr: "c95c2bc5f87ae0cffdc7373940af8bd6a8a7edfcd3534455c0d48ff58260b4ee" },
  "occasion:new-year": { en: "119ef863f910c42cc364d2fcb51b363add7a37b9ef6aa8555f4b07d9332592c7", ar: "d1a7edbc3ad15033a56f7ca4f10370fa2e455bc38466d1d84a0bd0efe922a82c", tr: "fbd5c013c6acf1cfcaa4ae238d21e93be293b7f3333835669d8bb673cf2f1e49" },
  "occasion:new-year@upcoming": { en: "119ef863f910c42cc364d2fcb51b363add7a37b9ef6aa8555f4b07d9332592c7", ar: "d1a7edbc3ad15033a56f7ca4f10370fa2e455bc38466d1d84a0bd0efe922a82c", tr: "fbd5c013c6acf1cfcaa4ae238d21e93be293b7f3333835669d8bb673cf2f1e49" },
  "occasion:new-year@live": { en: "09412fbee39788dfb0db097a78f3a3742d56c21c815839e558096c3435ccb94a", ar: "8b5d26b1a3ce10a4496db62b05a46f0a6fa51fe0f61302c305b52d004a0a30de", tr: "6cbd59ed5def8c1a60cd02c09b61bf0edf9b0e79d7e73d6b0ebf29621fb128b4" },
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
