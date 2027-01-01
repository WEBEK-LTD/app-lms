import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement, Fragment, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { docBySlug } from "@/content/docs";
import { formatMessage, messagesFor } from "@/i18n";
import { LANGS, type Lang } from "@/i18n/config";
import { COMPARE_TEXT, COMPETITORS } from "@/lib/compare";
import { contentPage } from "@/lib/content/site";
import { MemoryStore } from "@/lib/data/memory";
import { filterRel } from "@/lib/filter-links";
import { ALL_SOLUTIONS } from "@/lib/marketing";
import { integrationGroupsFor, solutionFor } from "@/lib/marketing-lang";
import { SEARCH_DESCRIPTIONS, SEARCH_TITLES } from "@/lib/search-titles";
import { fillApp } from "@/lib/site-editor/templates";
import { FILTERED_PATHS } from "@/lib/sitemap";
import { DESC_MAX, DESC_MIN, TITLE_MAX, textLength } from "@/lib/seo-bot/text";
import { feedTab, FeedTabs } from "@/components/community/site/feed";
import { cmLinks } from "@/components/community/site/links";
import type { CmWords } from "@/components/community/site/words";

/**
 * 322 The pages that sell say what people type in a search, in each language
 * (docs/SEO_KEYWORDS.md): their titles, headings, descriptions and questions.
 * The home page's heading is one sentence, and search engines aren't sent to
 * the filters of the templates and of the questions.
 */

const state = vi.hoisted(() => ({ store: null as unknown }));
vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: () => undefined, delete: () => undefined, has: () => false }),
  headers: async () => new Headers(),
}));
vi.mock("next/navigation", async (original) => ({ ...(await original<object>()), useRouter: () => ({ refresh: () => undefined, push: () => undefined }), usePathname: () => "/", useParams: () => ({}), useSearchParams: () => new URLSearchParams() }));

const { getSiteContent } = await import("@/lib/content/get");
const { translatedDefaults } = await import("@/lib/content/site-lang");
const { solutionMetadata } = await import("@/site/solutions");
const { HomeHero, homeWords } = await import("@/site/home-sections");
const { TemplatesFilters } = await import("@/site/templates-sections");

const store = () => state.store as MemoryStore;
beforeEach(() => {
  state.store = new MemoryStore();
});

const BRAND = " · Yallapp";
const HARD_WORDS = /marketplace|سوق إلكتروني|pazaryeri|—/i;
/** The regular apps' plans and their setup's own names (Studio's is the project's content source). */
const REGULAR_ONLY = /\b(Starter|Growth)\b|Website step|I don't have a website|«الموقع الإلكتروني»|ليس لديّ موقع|Web sitesi adım|Web sitem yok”/;

/** What people type: at least one of each group is in the page's title and heading together, and one of the first in each of the two. */
const WORDS: Record<string, Record<Lang, RegExp[]>> = {
  store: { en: [/store app|store into a mobile app/i, /mobile app/i], ar: [/إنشاء تطبيق/, /متجر/], tr: [/e-ticaret/i, /mobil uygulama/i] },
  delivery: { en: [/courier company/i, /delivery app/i], ar: [/شركة (ال)?شحن و(ال)?توصيل/, /مندوب|مناديب/], tr: [/kurye (firması|firmaları)/i, /kurye takibi/i, /teslimat uygulaması/i] },
  rides: { en: [/white-label taxi app/i], ar: [/تطبيق تاكسي وتوصيل ركاب/, /إنشاء تطبيق/], tr: [/taksi/i, /taksi uygulaması/i] },
  restaurant: { en: [/restaurant ordering app/i], ar: [/مطعم/, /تطبيق طلبات/, /إنشاء تطبيق مطعم/], tr: [/sipariş uygulaması/i, /restoran/i] },
  academy: { en: [/academy/i, /mobile app/i, /online courses/i, /Tutor LMS/], ar: [/أكاديمي/, /دورات/, /إنشاء تطبيق/], tr: [/online kurs/i, /mobil uygulama/i] },
  school: { en: [/school app for parents/i], ar: [/لأولياء الأمور/, /تطبيق مدرسة/], tr: [/okul/i, /veli/i, /okul mobil uygulaması/i] },
};
const PAGES = Object.keys(WORDS);

/** The words of the page a visitor reads beside its heading: the line under it, who it is for, its questions. */
const BODY: Record<string, Record<Lang, RegExp[]>> = {
  store: { en: [/online shop/i, /WooCommerce or Shopify/], ar: [/عمل تطبيق/, /ووردبريس \(WordPress\)/, /ووكومرس \(WooCommerce\)/, /سلة \(Salla\)/, /زد \(Zid\)/], tr: [/e-ticaret/i, /mobil uygulama/i] },
  delivery: { en: [/courier tracking app/i], ar: [/شركة شحن/, /برنامج/], tr: [/kurye takip uygulaması/i, /kargo/i] },
  rides: { en: [/white-label taxi app/i], ar: [/تاكسي/], tr: [/taksi uygulaması/i] },
  restaurant: { en: [/ordering app for my restaurant/i, /branded/i], ar: [/عمل تطبيق مطعم/], tr: [/sipariş uygulaması/i] },
  academy: { en: [/course app/i, /mobile app/i], ar: [/كورسات/, /ووردبريس \(WordPress\)/], tr: [/online kurs/i, /mobil uygulama/i] },
  school: { en: [/app for parents/i], ar: [/لأولياء الأمور/], tr: [/veli bilgilendirme uygulaması/i] },
};

describe("322 the six pages that sell", () => {
  it("carry their language's search words in the title and in the heading, within a search result's lengths", async () => {
    for (const id of PAGES) {
      for (const lang of LANGS) {
        const at = `${lang} ${id}`;
        const path = `/solutions/${id}`;
        const h1 = (await getSiteContent(`solution-${id}`, lang)).title!;
        const metadata = await solutionMetadata(lang, id);
        const title = String(metadata.title);
        expect(title, at).toBe(SEARCH_TITLES[path]![lang]);
        const [first, ...rest] = WORDS[id]![lang];
        expect(title, `${at}: the title`).toMatch(first!);
        expect(h1, `${at}: the heading`).toMatch(first!);
        for (const words of rest) expect(`${title} ${h1}`, at).toMatch(words);
        expect(textLength(`${title}${BRAND}`), at).toBeGreaterThanOrEqual(30);
        expect(textLength(`${title}${BRAND}`), at).toBeLessThanOrEqual(TITLE_MAX);
        expect(metadata.description, at).toBe(SEARCH_DESCRIPTIONS[path]![lang]);
        expect(textLength(metadata.description!), at).toBeGreaterThanOrEqual(DESC_MIN);
        expect(textLength(metadata.description!), at).toBeLessThanOrEqual(DESC_MAX);
        expect(`${title} ${h1} ${metadata.description}`, at).not.toMatch(HARD_WORDS);
      }
    }
  });

  it("keep the slogan as the first words under the heading, within the field's length", () => {
    for (const id of PAGES) {
      const page = contentPage(`solution-${id}`)!;
      const most = page.fields.find((f) => f.name === "intro")!.max;
      for (const lang of LANGS) {
        const intro = lang === "en" ? page.defaults.intro! : translatedDefaults(page, lang).intro!;
        expect(intro, `${lang} ${id}`).toMatch(/^[^:.؛]{10,70}: /);
        expect(intro.length, `${lang} ${id}`).toBeLessThanOrEqual(most);
      }
    }
  });

  it("show the team's own introduction in a search once it is edited", async () => {
    await store().setSiteContent("solution-store", { intro: "Our own words about the shops' app, written by the team in the admin." }, "team@yallapp.test", new Date());
    expect((await solutionMetadata("en", "store")).description).toBe("Our own words about the shops' app, written by the team in the admin.");
    // The other languages have their own words still.
    expect((await solutionMetadata("tr", "store")).description).toBe(SEARCH_DESCRIPTIONS["/solutions/store"]!.tr);
  });

  it("have the words in what a visitor reads, with questions in people's own words", async () => {
    for (const id of PAGES) {
      const count = solutionFor("en", id)!.faq!.length;
      for (const lang of LANGS) {
        const at = `${lang} ${id}`;
        const s = solutionFor(lang, id)!;
        expect(s.faq, at).toHaveLength(count);
        expect(s.faq!.length, at).toBeGreaterThanOrEqual(4);
        for (const { q, a } of s.faq!) {
          expect(q, at).toMatch(/[?؟]$/);
          expect(a.length, `${at}: ${q}`).toBeGreaterThan(20);
        }
        const text = [(await getSiteContent(s.contentKey, lang)).intro, s.audience, ...s.sources, ...s.faq!.flatMap((f) => [f.q, f.a])].join("\n");
        for (const words of BODY[id]![lang]) expect(text, at).toMatch(words);
        expect(text, at).not.toMatch(HARD_WORDS);
        // Studio is what new customers see: a question says "the plans that include it", never a regular plan's name or step.
        expect(s.faq!.map((f) => f.a).join("\n"), at).not.toMatch(REGULAR_ONLY);
      }
    }
  });
});

describe("322 the other pages' words", () => {
  it("the pricing and the integrations page say what people type, and the pricing promises no plan for every app", async () => {
    const pricing: Record<Lang, RegExp> = { en: /app costs/i, ar: /تكلفة إنشاء تطبيق/, tr: /mobil uygulama fiyatları/i };
    const integrations: Record<Lang, RegExp> = { en: /WordPress, Shopify or Wix site into an app/, ar: /ووردبريس/, tr: /uygulamaya çevirin/ };
    for (const lang of LANGS) {
      const m = messagesFor(lang).meta;
      const priceHeading = (await getSiteContent("pricing", lang)).title!;
      expect(m.pricingTitle, lang).toMatch(pricing[lang]);
      expect(priceHeading, lang).toMatch(pricing[lang]);
      expect(priceHeading, lang).not.toMatch(/every app|لكل تطبيق|her uygulama/i);
      expect((await getSiteContent("integrations", lang)).title, lang).toMatch(integrations[lang]);
      for (const title of [m.pricingTitle, m.integrationsTitle]) expect(textLength(`${title}${BRAND}`), title).toBeLessThanOrEqual(TITLE_MAX);
    }
  });

  it("the Arabic integrations name Salla, Zid and WooCommerce in both forms, their marks by the brand's own name", () => {
    const items = integrationGroupsFor("ar").flatMap((g) => g.items);
    for (const [name, label] of [["Salla", "سلة (Salla)"], ["Zid", "زد (Zid)"], ["WooCommerce", "ووكومرس (WooCommerce)"]]) expect(items.find((i) => i.name === name)?.label).toBe(label);
  });

  it("a comparison is titled with the search it answers, for every platform", () => {
    const alternative: Record<Lang, RegExp> = { en: / alternative: /, ar: /^بديل /, tr: / alternatifi: / };
    for (const lang of LANGS) {
      const m = COMPARE_TEXT[lang];
      for (const c of COMPETITORS) {
        const title = formatMessage(lang, m.vsMetaTitle, { name: c.name });
        for (const text of [title, formatMessage(lang, m.vsTitle, { name: c.name })]) {
          expect(text, lang).toMatch(alternative[lang]);
          expect(text, lang).toContain(c.name);
        }
        expect(textLength(`${title}${BRAND}`), title).toBeGreaterThanOrEqual(30);
        expect(textLength(`${title}${BRAND}`), title).toBeLessThanOrEqual(TITLE_MAX);
        expect(SEARCH_TITLES[`/compare/${c.id}`]?.[lang], `${lang} ${c.id}`).toBeUndefined();
      }
    }
  });

  it("the guides people look for by name say so", async () => {
    expect((await getSiteContent(docBySlug("ticimax")!.key, "tr")).title).toMatch(/Ticimax .*mobil uygulama/);
    expect((await getSiteContent(docBySlug("salla")!.key, "ar")).title).toMatch(/تطبيق جوّال لمتجرك على سلة \(Salla\)/);
    expect((await getSiteContent(docBySlug("zid")!.key, "ar")).title).toMatch(/تطبيق جوّال لمتجرك على زد \(Zid\)/);
    for (const [slug, lang] of [["ticimax", "tr"], ["salla", "ar"], ["zid", "ar"]] as const) {
      const { description } = await getSiteContent(docBySlug(slug)!.key, lang);
      expect(textLength(description!), slug).toBeGreaterThanOrEqual(DESC_MIN);
      expect(textLength(description!), slug).toBeLessThanOrEqual(DESC_MAX);
    }
  });

  it('says "an academy app", and "a university app"', () => {
    const { tryTitle } = messagesFor("en").solutions;
    expect(fillApp("en", tryTitle, "academy app")).toBe("Try an academy app on your phone");
    expect(fillApp("en", tryTitle, "university app")).toBe("Try a university app on your phone");
    for (const { id } of ALL_SOLUTIONS) {
      const s = solutionFor("en", id)!;
      expect(fillApp("en", tryTitle, s.app), id).toMatch(/ (an (?!uni)[aeiou]|a (?![aeio]))/);
    }
    // Turkish and Arabic are filled as typed.
    expect(fillApp("tr", messagesFor("tr").solutions.tryTitle, "akademi uygulaması")).toBe("Telefonunuzda bir akademi uygulaması deneyin");
  });
});

describe("322 the home page's heading", () => {
  const draw = async (lang: Lang, own: Record<string, string> = {}, editing = false) => {
    const words = { ...(await homeWords(lang)).homeHero!, ...own };
    const props = { lang, editing, w: (field: string) => words[field] ?? "", v: (field: string) => words[field] ?? "" } as unknown as Parameters<typeof HomeHero>[0];
    return renderToStaticMarkup(createElement(Fragment, null, (await HomeHero(props)) as ReactNode));
  };
  const headings = (html: string) => [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => m[1]!);

  it("is one sentence with the search words, and the title with its turning word is drawn for the eye only", async () => {
    const words: Record<Lang, RegExp> = { en: /mobile app for your business/, ar: /أنشئ تطبيق جوّال/, tr: /mobil uygulama/ };
    for (const lang of LANGS) {
      const html = await draw(lang);
      const { heroHeading } = messagesFor(lang).home;
      expect(headings(html), lang).toEqual([heroHeading]);
      expect(heroHeading, lang).toMatch(words[lang]);
      const shown = html.match(/<div aria-hidden="true" class="hero-title [^"]*" style="--hero-chars:\d+">([\s\S]*?)<\/div>/)![1]!;
      expect(shown, lang).toContain('class="hero-word"');
      expect(html, lang).toContain('aria-labelledby="hero-title"');
      expect(html, lang).toContain('<h1 id="hero-title" class="sr-only">');
    }
  });

  it("is the team's own title when they wrote one, turning or still", async () => {
    expect(headings(await draw("en", { title: "Your school, in every pocket.", titleWords: "your school, your shop" }))).toEqual(["Your school, in every pocket."]);
    const still = await draw("en", { title: "One app for our city" });
    expect(headings(still)).toEqual(["One app for our city"]);
    expect(still).not.toContain("hero-word");
  });
});

describe("322 the filters and sorts", () => {
  const links = (html: string) => [...html.matchAll(/<a\b[^>]*>/g)].map((m) => ({ href: m[0].match(/href="([^"]*)"/)![1]!.replace(/&amp;/g, "&"), rel: m[0].match(/\brel="([^"]*)"/)?.[1] }));

  it("are the addresses robots.txt keeps crawlers from, and nothing else", () => {
    const closed = FILTERED_PATHS.map((p) => new RegExp(`^${p.replace(/[.?]/g, "\\$&").replace(/\*/g, ".*")}`));
    for (const href of ["/templates", "/templates?kind=store", "/ar/templates?price=free&sort=name", "/tr/templates?designer=nile", "/templates/leqaa", "/community/questions", "/community/questions?tab=latest", "/community/questions?section=design&tag=colours", "/community/questions?section=design", "/community/questions/how-to"]) {
      expect(filterRel(href), href).toBe(closed.some((p) => p.test(href)) ? "nofollow" : undefined);
    }
  });

  it("of the templates page are nofollow, and the plain page isn't", async () => {
    for (const lang of LANGS) {
      const props = { lang, params: { kind: "store", price: "free" }, w: () => "", v: () => "" } as unknown as Parameters<typeof TemplatesFilters>[0];
      const all = links(renderToStaticMarkup(createElement(Fragment, null, (await TemplatesFilters(props)) as ReactNode)));
      expect(all.length, lang).toBeGreaterThanOrEqual(6);
      for (const { href, rel } of all) expect(rel, href).toBe("nofollow");
      const plain = links(renderToStaticMarkup(createElement(Fragment, null, (await TemplatesFilters({ ...props, params: {} })) as ReactNode)));
      expect(plain.find((l) => !l.href.includes("?")), lang).toMatchObject({ rel: undefined });
      expect(plain.filter((l) => l.href.includes("?")).every((l) => l.rel === "nofollow"), lang).toBe(true);
    }
  });

  it("of the questions are nofollow; the first tab and a section aren't", () => {
    const w = new Proxy({}, { get: (_, name) => String(name) }) as unknown as CmWords;
    const tabs = (section?: string, tag?: string) => links(renderToStaticMarkup(createElement(FeedTabs, { w, tab: feedTab(undefined), section, sections: [], base: (q) => cmLinks.questions({ ...q, tag }) })));
    expect(tabs().map((l) => l.rel)).toEqual([undefined, "nofollow", "nofollow", "nofollow"]);
    expect(tabs("design").map((l) => l.rel)).toEqual([undefined, "nofollow", "nofollow", "nofollow"]);
    expect(tabs(undefined, "colours").map((l) => l.rel)).toEqual(["nofollow", "nofollow", "nofollow", "nofollow"]);
  });

  it("no public page links to one without it", () => {
    const files = ["src/site", "src/components/community/site", "src/app/community"].flatMap((dir) =>
      readdirSync(join(process.cwd(), dir), { recursive: true, encoding: "utf8" })
        .filter((f) => f.endsWith(".tsx"))
        .map((f) => join(process.cwd(), dir, f)),
    );
    const found: string[] = [];
    for (const file of files) {
      for (const line of readFileSync(file, "utf8").split("\n")) {
        if (/<Link\b/.test(line) && /MARKET_PATH\)\}\?|cmLinks\.questions\(\{ (tab|tag):/.test(line)) {
          found.push(file);
          expect(line, file).toMatch(/ rel=/);
        }
      }
    }
    expect(found.length).toBeGreaterThanOrEqual(6);
  });
});
