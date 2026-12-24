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
 * 292 Taken again on 24 December 2026: the company under the footer is their only change.
 * 295.7 The car showroom's page (its five templates), and the docs' list and Studio's guide (any of Studio's templates, 21 demos) taken again: nothing else on them changed.
 * And the templates in Arabic and Turkish: a name with Arabic words is written right to left, and the home is called by its name there.
 */
const BEFORE: Record<string, Record<L, string>> = {
  "solutions": { en: "fce808d9c2655b2ad79087b0fb35f5be6a8459f3849ffcd80942d47fa8294bbb", ar: "7363361b995844f58755259d29be23b929ef4d2243ef061f797806696079ff38", tr: "0e87a916afedbd2aca1540cae451c4292fd09f862c93776b76e2fec3c91c53b4" },
  "solution:academy": { en: "817bd53be1bda196652979c40ee1d0695945f8fd1b61f2b82fede62671150c19", ar: "a59769b4d781a26e51f6c4d407acb91755db55f16c8812b003d56a7c24d425bf", tr: "417df7baab500474386104fa97d80d70f547358b6be2fed230c9546f300e1724" },
  "solution:school": { en: "053adcace42318d9bf9eb81a933271bd187c23152a1fbd635fdb50304d8d98e2", ar: "2ed0368f93d15919dea3d207b25dc7946043a5abcd0860c01847e99c31ed3421", tr: "6324a5e5705e00b0842f814fc2b5a05fc1f1166a8a0ae717ca58aa07ec42571d" },
  "solution:delivery": { en: "42bf605dd0873c4d3d8cd4905c233bdf5fa53159ce42b2003dee822a408e89ed", ar: "16e81b6fb360ea3e90afea50709f848ac8bfffdf650a216a05ca0891a1874351", tr: "bd3578c93eadbfbd1c0c4cacf63bf0847f77c190a22c1c919f57ff50358fd298" },
  "solution:car-showroom": { en: "8a2f7c12ed993f9b2087bbb4f2a3a1807a15840a8c6d998eff04b89fc53bd304", ar: "841bb640cfecc362dec7ff5e873bbb6040c7dbfce1ebdaef01820e88d7c785c9", tr: "7f783f49952b03680f2ffc075a44672024ac0bd949618a6db1e07ac75ae4036a" },
  "templates": { en: "11fdb93daa1b3499019ace1588a3981adcffe4b99f08f279abb19fef7abe4176", ar: "41ae749e2ed7cef92b38f97ef909c634657be14e8cdec982d5499b08eb4eab91", tr: "ec105edf352bf4f4576f893e99007afb024a9454eea732f13fb13edfedcab436" },
  "templates?q": { en: "23e5e0dd5316973a4df2f8871427251e64b9df3ab3ab3fcef29cad45451a6bbc", ar: "c044d5a17002f97c7bbec269a179f2f330de0e7675ef6818faaa8bf31ada35f0", tr: "3144f7f08a91e2ab69dc9ab4e591874fdd48e20a2000dffc3b6a8f806293c897" },
  "template:peony-house": { en: "63d7d83baae326036eeae4124a77fa39e955949b4345b26a859eb97d8523f6af", ar: "4f45f7be028d24fb71bea53bd2cd3cf05b2e1abaa2ba3c77dfe50e7e3887d5a4", tr: "fd6f842441cfa7ee5a78d7e859787e14c8d60605846fb389a017754439cc9333" },
  "template:quiet-market": { en: "d00da7121dbc98a1b6465a891f85eb4462b22a6924ac59e6b57c56d64f444442", ar: "dc845a021c333856c97e50bf09e3c8bb0abcc06f0c8ba851cb3bc440f7c511f0", tr: "f13baa51de92c51ec4667aac784e65b6620b9f85d3e8724b55c277b5ec6876f2" },
  "story:school": { en: "6938b33e1d6173a9c0d60bf98246bae6dd6cf1c678081bc15eeba581e20a664b", ar: "698990ddea206e9063118d657f07cf2b0dcd8d21b841525ba7fa2befae41931e", tr: "9e747c4df20a26b74ca66e98e4ea2204e42de64252dc6a8766da6626d584d9ee" },
  "story:car-showroom": { en: "9f8e55640193d32dac9f3e1ab22bc697b31fef6ba843fc49c87d25b160ed97db", ar: "10e9c14e92c4e0dab93ca4343de45184c506b5cb440ed4f20171d21356f81c50", tr: "6f201713534a7e26497ab32a4dd473f629b286abbcd0abd9f2625c097134cbd6" },
  "docs": { en: "66d892ef2e0e967a956d743b91c5ce9a3ce38d93eaf3952cc996e95cd2007233", ar: "641f9c772441bb68f0b22b50f1566628f6a25c692f05e014484c73463c9a9885", tr: "7b69adf57bdad55560b49f1fd4af275f33102b1c314425458e9043741f682097" },
  "doc:getting-started": { en: "f7632213f6467dd0acc552d08e662ec959c65d53a5303f844c015eb6277e2f29", ar: "b54325f6b7dcbf220200e35b427e3cd6c17aaea9a17c4ae01c3a30efa900a377", tr: "85b2ff3be79c0218926ceaa32d3bc1d677f64cb0bb8e84bc903d15a40f0c5a32" },
  "doc:create-account": { en: "d0a32c612e24866faec63d7eee2ca19998c5d9aad321307e93e20cbbaf8cc8b6", ar: "2a2f023fe623e23fb48a83bce611106727450360ec6db47460876eea95eceff5", tr: "eb07c57c37cf5839921532b41e45a6c580332f4e05fb8cdb11784a7a8985cda8" },
  "doc:yallapp-business": { en: "8cc40368d8f26f6c4bb342945483e67b4b85a037900c6b0284287f892ddf1c54", ar: "28b61c51c770a54838d312d208d91f1d66a844465503fe82190416fd2cc7a43e", tr: "ac0ab40185e3a2654f10f7ae89a166315e4075b4f74738dcd5e1b337c13f33b6" },
  "doc:yallapp-studio": { en: "68cab0fb593698eb4f0b6c58532dbb850b2b04371182d294437863f60816fb49", ar: "8f24507174a6d3519409f606cf02750492d3c75b15b9a288c6ecbc340b39eaf4", tr: "f6b225663887bd4e373622891b4b4c86ad32a0d87a5fdf99dd0e01578d155e5d" },
  "occasion:black-friday": { en: "9d5db53494bc21346bd8e1f3e08300a22ee81823e8be947fa419a2c9349eaa04", ar: "c05693a00eefc7b95a933803c2defc37932f0090094bae791b24fbbd6ac6ae93", tr: "83d98da6d098a85b900eb9fc73720497df47201e8537214c862769bf27d72ba5" },
  "occasion:black-friday@live": { en: "96880202306fab7c95b6ac127dcd0a01c206f04a3c77da5c2e81ee7c9f4f83f5", ar: "3e1a0442f51a1ebaac2be758f583afb750b264c8f57cf463aaa0d4381e7909fb", tr: "a1dec9e51538386889f178483c8ac09efa7ff104f81287e2cd024636f9d1943f" },
  "occasion:new-year": { en: "4a24468db096caa41e62bbfdd2744991129079b599a6bd94f2ec55d549755059", ar: "a7307db35b2aa20b5e890116c735aa5ed62ef1500ceb6ad93179f767a6440d62", tr: "a5e4bed8bbcb3d1f4cd3d8ff2f0d62084ae42efea01b14668498006c1f80ef38" },
  "occasion:new-year@upcoming": { en: "4a24468db096caa41e62bbfdd2744991129079b599a6bd94f2ec55d549755059", ar: "a7307db35b2aa20b5e890116c735aa5ed62ef1500ceb6ad93179f767a6440d62", tr: "a5e4bed8bbcb3d1f4cd3d8ff2f0d62084ae42efea01b14668498006c1f80ef38" },
  "occasion:new-year@live": { en: "159223735481b530038d3de08f869c9c2920e5784e34064c26cbf7611bdfb588", ar: "69d7e5ee548f5a7b09e2574d4bc47930593e56c411c2184c7e4a11222cb30d38", tr: "f400cf59303e7b65cfeb647c087830e7f8088c2b2cce6c39bd54a75a49e09bf1" },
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
