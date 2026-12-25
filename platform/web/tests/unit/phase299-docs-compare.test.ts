import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DocsNav } from "@/components/docs-nav";
import { linkLang } from "@/components/community/site/words";
import { STARTER_COURSES, STARTER_LANGS, STARTER_QUESTIONS, STARTER_TUTORIALS, type Localized } from "@/content/community-starter";
import { DOCS } from "@/content/docs";
import { LANGS, type Lang } from "@/i18n/config";
import { COMPARE_TEXT, COMPETITORS, DUO_TABLE, DUO_TEXT, REGULAR_TABLE, STUDIO_TABLE, cellOf, leadOver, leadRows } from "@/lib/compare";
import { MemoryStore } from "@/lib/data/memory";
import { STUDIO_ONLY_FEATURES } from "@/lib/plans";

/**
 * 299.9 The guides, the comparison and the Community's page say what the
 * product does today, found while the owner asked for a look over the menus
 * and every page in them (25 December 2026).
 */

const store = new MemoryStore();
const request = vi.hoisted(() => ({ cookie: undefined as string | undefined, headers: {} as Record<string, string> }));
vi.mock("@/lib/data", () => ({ getStore: async () => store }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (name: string) => (name === "community_lang" && request.cookie ? { value: request.cookie } : undefined) }),
  headers: async () => new Headers(request.headers),
}));

const { getSiteContent } = await import("@/lib/content/get");
const { docData } = await import("@/site/docs-sections");
const { Mark, PairTable } = await import("@/site/compare-sections");
const { CommunityHero, CommunityLooks, WORDS, communityUrl } = await import("@/site/community-sections");

const markup = (node: ReactNode) => renderToStaticMarkup(createElement("div", null, node));
/** Every guide's texts in a language, by its address. */
const guides = async (lang: Lang) => Promise.all(DOCS.map(async (d) => ({ slug: d.slug, ...(await getSiteContent(d.key, lang)) }) as { slug: string; title: string; description: string; body: string }));

describe("299.9 the comparison counts and shows only what it knows", () => {
  it("counts as not listed only the rows marked so, never the ones a competitor has with limits", () => {
    for (const c of COMPETITORS) {
      const rows = [...(c.tables.includes("regular") ? REGULAR_TABLE : []), ...(c.tables.includes("studio") ? STUDIO_TABLE : [])].flatMap((cat) => cat.rows);
      const notListed = rows.filter((r) => r.yallapp.mark === "yes" && cellOf(r, c.id).mark === "notListed");
      expect(leadOver(c), c.id).toEqual({ ours: notListed.length, total: rows.length });
      expect(leadRows(c).map((r) => r.label), c.id).toEqual(notListed.map((r) => r.label));
    }
    expect(COMPETITORS.some((c) => REGULAR_TABLE.some((cat) => cat.rows.some((r) => cellOf(r, c.id).mark === "part")))).toBe(true);
  });

  it("says from which plan a feature comes, where not every plan has it", () => {
    const note = (id: string) => REGULAR_TABLE.flatMap((cat) => cat.rows).find((r) => r.id === id)?.yallapp.note;
    for (const id of ["publish", "chat", "roles", "cards", "iap", "loyalty"]) for (const lang of LANGS) expect(note(id)?.[lang], `${id} ${lang}`).toMatch(/Growth|Pro/);
  });

  it("answers a question that isn't yes or no without a yes", () => {
    const row = DUO_TABLE.flatMap((cat) => cat.rows).find((r) => r.regular.says)!;
    for (const lang of LANGS) {
      const html = markup(createElement(Mark, { cell: row.regular, lang }));
      expect(html).toContain(row.regular.note![lang]);
      expect(html).not.toContain(COMPARE_TEXT[lang].yes);
    }
  });

  it("shows both answers under the feature's name on a phone, still a table for a screen reader", () => {
    const [first] = DUO_TABLE;
    const rows = first!.rows.map((r) => ({ id: r.id, label: r.label.ar, cells: [r.regular, r.studio] as [typeof r.regular, typeof r.studio] }));
    const html = markup(createElement(PairTable, { lang: "ar", title: first!.title.ar, columns: [{ id: "regular", name: DUO_TEXT.ar.regular }, { id: "studio", name: DUO_TEXT.ar.studio, marked: true }], rows }));
    expect(html.match(/data-compare-answer="regular"/g)).toHaveLength(rows.length);
    expect(html.match(/data-compare-answer="studio"/g)).toHaveLength(rows.length);
    for (const part of ['role="table"', "<caption", 'role="columnheader"', 'role="rowheader"', 'role="cell"', "max-sm:grid-cols-2"]) expect(html).toContain(part);
    expect(html).not.toMatch(/overflow-x|min-w-\[/);
  });

  it("names every kind of app only Studio makes", () => {
    const ids = DUO_TABLE.flatMap((cat) => cat.rows).filter((r) => r.regular.mark === "no" && r.studio.mark === "yes").map((r) => r.id);
    for (const id of ["travel", "showroom"]) expect(ids).toContain(id);
    expect(STUDIO_ONLY_FEATURES).toEqual(expect.arrayContaining(["travel", "car_showroom"]));
  });
});

describe("299.9 the guides", () => {
  it("have a previous and a next article in Arabic and Turkish too, in the page's language", async () => {
    const slugs = DOCS.map((d) => d.slug);
    for (const lang of LANGS) {
      const base = lang === "en" ? "/docs/" : `/${lang}/docs/`;
      const middle = (await docData(lang, "google-play"))!;
      expect(middle.previous?.href.startsWith(base), lang).toBe(true);
      expect(middle.next?.href.startsWith(base), lang).toBe(true);
      const all = await Promise.all(slugs.map((slug) => docData(lang, slug)));
      expect(all.filter((d) => d!.previous).length, lang).toBe(slugs.length - 1);
      expect(all.filter((d) => d!.next).length, lang).toBe(slugs.length - 1);
    }
  });

  it("send people to the prices for the plans' storage, which the team sets, instead of numbers", async () => {
    for (const lang of LANGS) {
      for (const g of await guides(lang)) {
        const sizes = [...g.body.matchAll(/([\d.,]+) ?(?:GB|TB|غيغابايت|جيجابايت)/g)].map((m) => m[1]);
        // The largest video file, which the code sets.
        expect(sizes, `${lang} ${g.slug}`).toEqual(g.slug === "media" ? ["5"] : []);
      }
      expect((await guides(lang)).find((g) => g.slug === "media")!.body, lang).toContain("](/pricing)");
    }
  });

  it("name Services & companies among the kinds of app", async () => {
    const words: Record<Lang, string> = { en: "Services & companies", ar: "خدمات وشركات", tr: "Hizmetler ve şirketler" };
    for (const lang of LANGS) {
      const text = (await guides(lang)).find((g) => g.slug === "app-types")!;
      expect(text.body, lang).toContain(words[lang]);
      expect(text.body, lang).toContain("](/solutions/services)");
    }
  });

  it("are in Modern Standard Arabic, with WhatsApp in Latin letters; the dashboard's own labels stay as they are", async () => {
    for (const g of await guides("ar")) {
      // A bold label is quoted from the dashboard, whose Arabic is Egyptian.
      const own = `${g.title}\n${g.description}\n${g.body.replace(/\*\*[^*]+\*\*/g, "")}`;
      expect(own, g.slug).not.toMatch(/واتساب|كورس/);
    }
  });
});

describe("299.9 the docs' menu", () => {
  it("has its search in view on a phone, over the button that opens the list", () => {
    const html = markup(createElement(DocsNav, { groups: [{ title: "Getting started", links: [{ href: "/docs/getting-started", label: "Start" }] }], current: "/docs" }));
    const [search, button, list] = [html.indexOf('role="search"'), html.indexOf("aria-expanded"), html.indexOf("/docs/getting-started")];
    expect(search).toBeGreaterThan(0);
    expect(search).toBeLessThan(button);
    expect(button).toBeLessThan(list);
    expect(/<form[^>]*class="([^"]*)"/.exec(html)![1]).not.toContain("hidden");
  });
});

describe("299.9 the Community's starter posts", () => {
  it("never call a multi-vendor app a marketplace", () => {
    const texts = (l: Localized) => STARTER_LANGS.map((lang) => l[lang]);
    const all = [
      ...STARTER_QUESTIONS.flatMap((q) => [q.title, q.body, q.answer]),
      ...STARTER_TUTORIALS.flatMap((t) => [t.title, t.summary, t.body]),
      ...STARTER_COURSES.flatMap((c) => [c.title, c.summary, ...c.lessons.flatMap((l) => [l.title, l.body]), ...c.quiz.flatMap((q) => [q.prompt, ...q.options])]),
    ].flatMap(texts);
    for (const text of all) expect(text).not.toMatch(/marketplace|سوق إلكتروني|سوقك|إعدادات السوق|طلبات السوق|pazar ?yeri|واتساب/i);
    expect(STARTER_TUTORIALS.flatMap((t) => t.tags)).not.toContain("marketplace");
  });
});

describe("299.9 the Community's page on the site", () => {
  const props = (lang: Lang) => ({ lang, w: (key: string) => key, v: (key: string) => key });

  it("captions its pictures as sample content, and promises no app and no result", () => {
    const sample: Record<Lang, string> = { en: "Sample content", ar: "محتوى للعرض", tr: "Örnek içerik" };
    for (const lang of LANGS) {
      const caption = new RegExp(`<figcaption[^>]*>${sample[lang]}</figcaption>`, "g");
      expect(markup(createElement(CommunityHero, props(lang))).match(caption), lang).toHaveLength(1);
      expect(markup(createElement(CommunityLooks, props(lang))).match(caption), lang).toHaveLength(WORDS[lang].shots.length);
      expect(WORDS[lang].intro, lang).not.toMatch(/Community app|تطبيق Yallapp Community|Community uygulama/);
      expect(JSON.stringify(WORDS[lang]), lang).not.toMatch(/\d ?%|%\d/);
    }
  });

  it("opens the Community in the page's language", () => {
    for (const lang of LANGS) {
      expect(communityUrl(lang)).toBe(`https://community.yallapp.com.tr/?lang=${lang}`);
      for (const part of [CommunityHero, CommunityLooks]) expect(markup(createElement(part, props(lang))), lang).toContain(`href="${communityUrl(lang)}"`);
      expect(linkLang(new URL(communityUrl(lang)).search)).toBe(lang);
    }
    for (const address of [null, "", "/", "/?lang=", "/?lang=de", "/?tab=latest"]) expect(linkLang(address)).toBeNull();
  });
});

describe("299.9 the Community's language", () => {
  beforeEach(() => {
    vi.resetModules();
    request.cookie = undefined;
    request.headers = {};
  });
  const lang = async () => (await import("@/components/community/site/context")).siteLang();

  it("is the visitor's choice, else the link's, else the browser's, else English", async () => {
    expect(await lang()).toBe("en");
    request.headers = { "accept-language": "tr-TR,tr;q=0.9" };
    expect(await lang()).toBe("tr");
    request.headers = { "accept-language": "tr-TR,tr;q=0.9", "x-yallapp-path": "/?lang=ar" };
    expect(await lang()).toBe("ar");
    request.cookie = "en";
    expect(await lang()).toBe("en");
  });
});
