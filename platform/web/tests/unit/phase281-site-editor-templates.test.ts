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
 * 307 And the docs' list, whose words about languages name the nine more: its only change.
 * 312 And Nakhla School's look D among the school's: its only change.
 */
const BEFORE: Record<string, Record<L, string>> = {
  "solutions": { en: "bba2968ba0bbde4f0d5f3281f2db70ec2d09d5202023a2c62e19d07f90c79b5b", ar: "637cfa56b701a5df554c33b04d8764f2706ec68b3b05afd8f7d1986465fc6408", tr: "04855defd0bb36d44aae2ff3d8c7c5f7d2e3161c7519635db68841d48db3f6bc" },
  "solution:academy": { en: "a367429923fcaa3792b930c66fa284094e3e9ad0a271b23d0144d835a58faaac", ar: "5e0c580ecd3dee157efe0d5c0cc1dee2ffb624c0b48c08e6d8ce83c05c54e4cb", tr: "0fdf4d01cc81e9a45347624700fa2b742b1199afe29a9716dc3d756342ee53ef" },
  "solution:school": { en: "5625f5e5316d30d1a3e19312a7289abcdb286bbf3de795c57a7733bc2a353c8d", ar: "5f21dbe9be7801e3c29547738a7768218b2c408a95d6166fa3b9cea49ff9e653", tr: "179513ee1796f17626c80f24dc575607da20cf4aedba8954847db2c7afe018f5" },
  "solution:delivery": { en: "8b2cdb37b195c64112fc3f56a67741d17f2cd9157986d2a44a3b5290068e1ef0", ar: "476f38a33abcc17a9f3f52640fdcc6f350b919f26136ac7ca55ea5ba728a432d", tr: "a919399756b0ece297726c98271080a21522ba963ba2f611f00dedc17cd2f95a" },
  "solution:car-showroom": { en: "d995553bb677d3b5b34eb40af9ce7d2ec38cf5bcad1c06a4c72add152094cebe", ar: "91bddffe461c7a72fdcb01676a86aa746a29c57ebbd9ed1c928d2040c8e533d1", tr: "47d78c9187e0d25cc6a217569981032440814c62d26704cee62fa7c349508f70" },
  "templates": { en: "56f3189298609bc1d4d6dff5a156c8ff320b97319a7bbc00106d9bc6d05eada2", ar: "92dc0ef1ae303111f725a546d9cb51bd2cc268818f1acbc633f02d506b3fea22", tr: "958d3e5a9c8e51d298bdebc6c8a6e65f51c6daf532a3adb507711c781ddec1cc" },
  "templates?q": { en: "a30e7ae94e384c19da0f4ae0c882ed854520366db282279c06a8337ebac98c11", ar: "b5c868f36737d622ef61c5ca2ffda87b2970e4484eb9d5a88845c5cd48bf7592", tr: "4b3f5f1e97c394d777c2458d839add8e72a16f0193f47a8f39424ad8ee482979" },
  "template:peony-house": { en: "275433488470345c3d9043ecf29a54797f6481427df8908866cd6f40ed892d68", ar: "bbd7005f0a5cf48339aff1449c049cfd95cd012482369646bbe8b5c55f483700", tr: "2ead9957066aba023fd73bba6b3b5128f0886a86f221124053c317804637d32d" },
  "template:quiet-market": { en: "c4e5ddab6b207bd1f3d30c2d5a977a65d4d7e63fa91e2e19b8f87f3faa4abdbd", ar: "b2b1f9307d6b6dcfdbed586ad6ef155c8677c956186c0d2e081c4eba4c398496", tr: "19159df87a6902aa3ea85f9ea719d23a383716a7c525fedfb6f38539eb201480" },
  "story:school": { en: "5155992abb4dcad8bbfc01e7e546dee950f2ab485b0fd14751a5c5ab7f7545a4", ar: "40fb1dff17b8e0a94b03682029712c0c617ad5c10c22d98d09c188f571f13c34", tr: "b3f2d9975d5af26f3bfe660875e39788edef82c2b90f14e5df8a2ef6a2cdcbe3" },
  "story:car-showroom": { en: "e6da0f27c44d84f0aefa85d6c4d059035b4677ef2fc07686843c700e04d9969e", ar: "ec4ea33aa91556e627dcab402a28533eb0af8a2d81f6cad93704198246ce7cd8", tr: "98d15686babd0a2fbccc46281d869a93882b2428ae087813cbae5b636099b8e2" },
  "docs": { en: "50ae1278fedf959ea600041a321374741b47ee5e8f839ebdceb43cb9e8b3b833", ar: "04d77f5c26be6560e963ff67df3256e286bc5c3852395dd10aaf6ed8c3a78a3b", tr: "3f7e3a4770fd4076eb1daf9f321227a993d443b7b316ef5d1189297f0ee88c9d" },
  "doc:getting-started": { en: "dceb014cfbf3ab9700635754be5385212b1adab299210e618c3e5ad483471ae8", ar: "e9e84cd6bf0fdca7929fb9e1102cf8906d9d346fa9e3c8c0c625f3cb7d4123e2", tr: "c2c15f613ec6d38e53495feabe58d77d31d313c528cf6321191f241acac7cb02" },
  "doc:create-account": { en: "b4fcbc607b518a60152807ce4fc67a0fd421dd55b891865d11e55c16a0645e7b", ar: "7323c2230a441fb87e08b2cf41359eb59cd903a997dbc6e26dbe067aaa2d0c39", tr: "725729b13485b1dc56cc830cc64d42e78398da7aaab4dfe15378616ba53a3f50" },
  "doc:yallapp-business": { en: "4741f246245ca0d332554c1724438f96dbc5ae486dede3ec889cf73cbab7f604", ar: "32d2eb5e91d80af065864264d66f050270220ef28360fd2f97e8b214d22b4e73", tr: "77d99732afd8ede8d37fadf35c8c6b183e83a8a397b85289e49d95ba4f264c87" },
  "doc:yallapp-studio": { en: "d14575521a70bb53b40690cc9d6cde4652cff95eedbb32b7f95cbc261b1fec68", ar: "2e5017b292b3287af9e18feaaf0c575d5c3caa522439c21aaa8b28b32953313c", tr: "2b60d5ba0cd221e3253f944709719cdc4990d4bf9c96566f1938b3c9a75c4411" },
  "occasion:black-friday": { en: "98cc225bc03ea1303ee89f7268804f3fb3f0f772bd43c15e6268a950fce8761c", ar: "372d037ea69d61a62db95a3f785116a86c8f58e364fbddc3cb1eeb7c50d02930", tr: "5a59d0ec2c01ec27660670d4d89402dbf0863c75592092823c9264106cbf24ca" },
  "occasion:black-friday@live": { en: "8bfa927fd0ca1b709312ede4668acee1f4b6ec532c463bc9a2a406940cac2af4", ar: "5020873094300d0fa6ae009b46d9e861865f528502ec130676df6b33aa17aa9f", tr: "f84fa3859f388d2e720925673bab22e4c729707779a9382221f6742fa429cea4" },
  "occasion:new-year": { en: "01bfe64c0dbbe5e5bf63bfcf2d882b4302944c2798b78330d09439c07aebe4fd", ar: "21a5e7ca794772965b116f5d5390a934c969a25110ab2e70082114f4aaad59f9", tr: "5bc95d62d401c929d0651b68fd8f390b5071bfb629d3836edf35c0ca24dfacf5" },
  "occasion:new-year@upcoming": { en: "01bfe64c0dbbe5e5bf63bfcf2d882b4302944c2798b78330d09439c07aebe4fd", ar: "21a5e7ca794772965b116f5d5390a934c969a25110ab2e70082114f4aaad59f9", tr: "5bc95d62d401c929d0651b68fd8f390b5071bfb629d3836edf35c0ca24dfacf5" },
  "occasion:new-year@live": { en: "8b6249ab1a80f5227904a0434032deb197776ba61ef59f8f185cb62791c885b8", ar: "1630e2db934d3103ca02c8cb9b01073bb418df36eb82442c77e81ec0c236f9f2", tr: "be927a05ad39c25b867409a4c570e4eab9fe389f9362bb399844f0fe222c426e" },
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
