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
  "solutions": { en: "2333a9b297f8f6071739789bc31cd83d9636cbea90d3d17940300a64f2d2ed00", ar: "eea8fc1a038636e599dfcbf431cc037ab85ecfaeb8801f55128b12e36144fd74", tr: "f4ad74282bd8e6b36e4bb7a5ef3e9d4747012fc7557b3915f7148caa86388990" },
  "solution:academy": { en: "ba947ea0db2160e2938a4926397e75f2326f8b36484f04b74bc04e9111357fea", ar: "38d691a49c52322f7278600d194dba5bf57bdfda96b8a1277cf1f8ed744f747e", tr: "802aa5cdcaa55da59412182d3dbc4d0293ae4fe4c9d9caf432e6c5d8f3e196ff" },
  "solution:school": { en: "3c8a24fb05b8808b32bf043d7f9319be72e376748b60e4e323a1e5ce89012cbb", ar: "c40bddbf068a429177b2036284846048d59a489cb3fddff38e3f3337a40b7813", tr: "7415fb40b03d1c8681f486ad2ce76cc7de20cedfb62042f84dfd87d0c9071909" },
  "solution:delivery": { en: "d0095fe58c74995b47536af2a9b69fef1d3b1d4dc317774e9d7edec49ccd2111", ar: "2ff8788aa724bc732b9913e4645db09e302931c0fb2fb39962ddcc10d7762193", tr: "c695bb8543f3622fb1259804878988155db1740b1be8b1871e8a5eb2f0692e8a" },
  "solution:car-showroom": { en: "2d1a15905bcdbfe5d732243b1f14d5501b291c8c93e80c4b5c58769f5590441c", ar: "878b3151643556b64994ce544a09c21e06b748002dbb1fd0afcd12d32aafd9ff", tr: "56964dc1c70e121cdeac78d3ec55654fc6968c6db932ab8f8422bf76922911e0" },
  "templates": { en: "9a5f36ba0256115d0d22da3279f8ec8688f604e7a38f2bf4a0aebc18775795b7", ar: "63fde2dd853e6797b83911437d65b7baa2caf4445fc232961db455876eb6aa8c", tr: "56b5d1c641cbd13bbbd77e995f84e105148525d426857d6011dcd8e8b9ecffb6" },
  "templates?q": { en: "f66ef5c65f8056c0198d8703e94443cb449f6df94b98b867b3506188d045b536", ar: "f78768dfe5cb28a1d0a8cb6958075f1af69a796e625dabb634c6451e600b50e7", tr: "dfda22253809332e746825dd798f280d9154256294000638f56443cf0cc12534" },
  "template:peony-house": { en: "07716ef42cb52b1b63fb6078ff84dcc18e726b41a1cbfa83864549ada9adcb5f", ar: "29f5b4f48f565ceb5ff9af430127a4794e448cd05e2dbd1c4689159b4d9eeac8", tr: "887632f76b643fa629850b1a301ee687445fec9206323ac0a6f0e8849519dabc" },
  "template:quiet-market": { en: "b9016fb5c0fd0b504933184af1b3e83061ce44b2c04ccb4fe0ac6b293da59d39", ar: "9ba3168fc217b160e45755f0cb54e4a83e5c9796cbce9258d59623cd1181f5c7", tr: "856092f03b473840b8f7f55577fe0a0b9138fa7e25eef00844437543972bf351" },
  "story:school": { en: "fd1e9fb62b95e9d8f5541e45c48e72dcc7ceab81bd55d59facb4002d4ee52255", ar: "7bceb8abda551f342aa7ebd92c51c74b46d87128a573523d211a2afabfac39e6", tr: "be862108bf5476857edb84f4e533ef3a53a5afb71996c63a18bbca03e2959b16" },
  "story:car-showroom": { en: "869fdad79533ed4f2951aeb2a1e61c7a6c948ecbe648904d17b6d898097825f1", ar: "e149a0d8e892047301f11d5da05c83f25327f3d30c2512f0df7697c03b42c09e", tr: "86050eca1ecd5855e748c12fc33e2aeec79069d1cb2598d74561c19a7ad4d897" },
  "docs": { en: "de01ff451b74ffdc7b3a2e0e822d936ad222d4f85365d5cb60678114c21998f1", ar: "3f383b6dcb9b1c739b0d5ac8088369e52aa848892535d4b76b83f81ecab98905", tr: "1a9d1935e6e0db46a93d87c259ff514c5bf67ab38def9c05f1592e9d793e66bd" },
  "doc:getting-started": { en: "f7a8d63b98e2e6d82641e0927a47bf74eeb3004e58bab3504d223357479fdf92", ar: "0711211b381636419d26e7680ce8ac3a34fcd63fb2f2153f457271a5ab9f35f9", tr: "ee68be32a091dde4505d4fefac9ff63c6c7f5c4b8266cc1edb1132dbbbc4e501" },
  "doc:create-account": { en: "e69209dc5059614e04165be277de826ed0d6e84823123f3071e66a77a6b50ea2", ar: "3d52c9ec692919138c33fa5bbcdfa46712368807c672faf48134e245e1d96f7e", tr: "7087f15107efd3b819cfd6378a8c15e582887076ad2a40197b1ca398b3f1f2d2" },
  "doc:yallapp-business": { en: "a7dfd967be6624c654e8ec371605dc4e632db3c057f9cb4c65b8a6f8b59f5c31", ar: "aff73389a828bb260854f2ce78f627a21a9b0d2bc787ceeb212218b41cd22e74", tr: "5e013d905e655e44b1ad5356d134ffd8039bcd9a3512f86b8015ba9dfb6691db" },
  "doc:yallapp-studio": { en: "ccd675320512c7ca5f8bca6175e1762e48951ad27faca99ed1b0cb6ff30eb226", ar: "fd5589d3d4f665fe1b4421f44fe4ec9aea2f1b466faba29bfc619ebef935a402", tr: "897aecc402346101fd5c9bacd9c65c1b664d78e2123953057adbca4855a71d2d" },
  "occasion:black-friday": { en: "f058a7081ae45a579c6e51b4423357a7cee02728e7a977fa903f0becfeeca4b8", ar: "4c6a1da8251ba6c2b085c08841629a745c02c51bf6d8d65cf463c2a9fac51409", tr: "141bbeb646add7d942ffe7c769681d0104f967c7a5734c22e2c39fb74a61af9c" },
  "occasion:black-friday@live": { en: "78ed4df5a19974951e31b1a59bb7e5e2c83d1d293e4f6a4e698e6232df33f8f5", ar: "11cc63f649863d9fb90c5db472abc1b7a5c5fe21b6afc2405019118a3936553f", tr: "0fcfe83ee872c7f2227819604e706051c29fecee1f90adc0c7abc9e33dc17518" },
  "occasion:new-year": { en: "a2108f35dba71ff7be9bdca50173fa2d876326b098052196b72ec4b68fc045d1", ar: "c04f7df24fbb83aa9786fb16a4f5506e95a281c9d7d280c73c3f8d00b3959a1a", tr: "c679e197cf7a569490fd257987b6c3ceda6d7c79b37868580ecad3cf6a90db2e" },
  "occasion:new-year@upcoming": { en: "a2108f35dba71ff7be9bdca50173fa2d876326b098052196b72ec4b68fc045d1", ar: "c04f7df24fbb83aa9786fb16a4f5506e95a281c9d7d280c73c3f8d00b3959a1a", tr: "c679e197cf7a569490fd257987b6c3ceda6d7c79b37868580ecad3cf6a90db2e" },
  "occasion:new-year@live": { en: "ce865690988e072c924655763fc540221906ff47cbd03388c760cfcd17872dda", ar: "14ee018b404bdf030a0f76204a3e6f6b4ef31ecf1d596775e19bb9cdbaa9f322", tr: "aa647b00e67f5fac5732ebbd4471547f318a16d3d3d53bf44ce5cf78033dc593" },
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
