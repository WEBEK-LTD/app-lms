import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { BLOG_POSTS, blogPath } = await import("@/content/blog");
const { BLOG_WORDS } = await import("@/site/blog-text");
const { blogLd, blogPostingLd, readingMinutes, relatedLabel } = await import("@/site/blog");
const { parseGuide } = await import("@/lib/content/site");
const { parseMarkdown } = await import("@/lib/content/markdown");
const { siteSitemap, robotsRules } = await import("@/lib/sitemap");
const { BRAND, SEPARATOR } = await import("@/lib/seo-bot/text");
const { llmsText } = await import("@/lib/llms");
const { LOCALIZED } = await import("@/content/localized");
const { LANGS } = await import("@/i18n/config");
const { APP_SCREENS } = await import("@/lib/marketing");

const BASE = "https://yallapp.test";
/** A page's title as a search shows it. */
const shownTitle = (title: string) => `${title}${SEPARATOR}${BRAND}`;
const all = BLOG_POSTS.flatMap((post) => LANGS.map((lang) => ({ post, lang, t: post.text[lang], name: `${post.slug} (${lang})` })));
const wordsOf = (text: string) => text.split(/\s+/).filter(Boolean).length;

type Node = { t: string; href?: string; c?: Node[]; items?: Node[][]; blocks?: Node[] };
/** Every link of an article's body. */
function links(nodes: Node[]): string[] {
  return nodes.flatMap((n) => [...(n.t === "link" && n.href ? [n.href] : []), ...links(n.c ?? []), ...(n.items ?? []).flatMap(links), ...links(n.blocks ?? [])]);
}

describe("322 the blog's articles", () => {
  it("are there, each at one address, newest first", () => {
    expect(BLOG_POSTS.length).toBeGreaterThanOrEqual(6);
    expect(new Set(BLOG_POSTS.map((p) => p.slug)).size).toBe(BLOG_POSTS.length);
    for (const p of BLOG_POSTS) {
      expect(p.slug, p.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(p.published, p.slug).toMatch(/^20\d\d-\d\d-\d\d$/);
      if (p.updated) expect(p.updated >= p.published, p.slug).toBe(true);
      expect(APP_SCREENS, p.slug).toContain(p.screen);
    }
    const days = BLOG_POSTS.map((p) => p.published);
    expect([...days].sort().reverse()).toEqual(days);
  });

  it("have a title and a description that fit a search result, and their own in every language", () => {
    for (const { t, name } of all) {
      const title = shownTitle(t.metaTitle);
      expect(title.length, `${name}: ${title}`).toBeGreaterThanOrEqual(30);
      expect(title.length, `${name}: ${title}`).toBeLessThanOrEqual(60);
      expect(t.description.length, `${name}: ${t.description}`).toBeGreaterThanOrEqual(70);
      expect(t.description.length, `${name}: ${t.description}`).toBeLessThanOrEqual(160);
    }
    expect(new Set(all.map((a) => a.t.metaTitle)).size).toBe(all.length);
    expect(new Set(all.map((a) => a.t.description)).size).toBe(all.length);
    for (const lang of LANGS) {
      const w = BLOG_WORDS[lang];
      expect(shownTitle(w.metaTitle).length, lang).toBeLessThanOrEqual(60);
      expect(w.metaDescription.length, lang).toBeLessThanOrEqual(160);
    }
  });

  it("answer first, then explain in full, with questions and answers", () => {
    for (const { post, lang, t, name } of all) {
      expect(wordsOf(t.intro), `${name}: the answer`).toBeGreaterThanOrEqual(25);
      expect(wordsOf(t.intro), `${name}: the answer`).toBeLessThanOrEqual(80);
      expect(wordsOf(t.body), `${name}: the text`).toBeGreaterThanOrEqual(550);
      expect(readingMinutes(post, lang), name).toBeLessThanOrEqual(10);
      const doc = parseGuide(t.body);
      expect(doc.steps.length, `${name}: parts`).toBeGreaterThanOrEqual(4);
      expect(t.faq.length, `${name}: questions`).toBeGreaterThanOrEqual(3);
      for (const f of t.faq) expect(f.a, `${name}: ${f.q}`).not.toMatch(/\]\(|\*\*/);
    }
    for (const post of BLOG_POSTS) {
      const parts = LANGS.map((lang) => parseGuide(post.text[lang].body).steps.length);
      expect(new Set(parts).size, `${post.slug}: ${parts}`).toBe(1);
    }
  });

  it("lead to pages of the site that are there", () => {
    const pages = new Set(siteSitemap(BASE).map((e) => e.url.slice(BASE.length) || "/"));
    for (const { post, lang, t, name } of all) {
      const own = links(parseMarkdown(t.body) as Node[]).filter((href) => href.startsWith("/"));
      expect(new Set(own).size, `${name}: links in the text`).toBeGreaterThanOrEqual(3);
      // Written by their English address: the page adds the reader's language.
      for (const href of own) expect(pages.has(href) || ["/sign-up", "/community"].includes(href), `${name}: ${href}`).toBe(true);
      expect(post.related.length, post.slug).toBeGreaterThanOrEqual(3);
      for (const path of post.related) {
        expect(pages.has(path), `${post.slug}: ${path}`).toBe(true);
        expect(relatedLabel(lang, path), `${name}: ${path}`).toBeTruthy();
        // 322.11 A guide's name is in the reader's language.
        if (lang !== "en" && path.startsWith("/docs/")) expect(relatedLabel(lang, path), `${name}: ${path}`).toBe(LOCALIZED[lang].docs[path.slice("/docs/".length)]?.title);
      }
    }
  });

  it("keep to the site's words", () => {
    for (const { lang, t, name } of all) {
      const text = [t.title, t.metaTitle, t.description, t.intro, t.body, ...t.faq.flatMap((f) => [f.q, f.a])].join("\n");
      expect(text, name).not.toMatch(/marketplace|سوق إلكتروني|pazaryeri/i);
      expect(text, name).not.toMatch(/\bAI\b|artificial intelligence|الذكاء الاصطناعي|yapay zek/i);
      expect(text, name).not.toMatch(/webek ltd|Netlify|TurkTicaret/i);
      // No price that goes stale: the pricing page has them.
      expect(text, name).not.toMatch(/[$€£₺]\s?\d|\d\s?(?:USD|EUR|TRY|EGP|دولار|جنيه|dolar|TL)\b/);
      if (lang === "ar") expect(text, name).toMatch(/[\u0600-\u06ff]/);
    }
  });
});

describe("322 the blog for search and answer engines", () => {
  it("is in the sitemap in every language, with the day each text changed", () => {
    const map = new Map(siteSitemap(BASE).map((e) => [e.url, e]));
    for (const post of BLOG_POSTS)
      for (const prefix of ["", "/ar", "/tr"]) {
        const entry = map.get(`${BASE}${prefix}${blogPath(post.slug)}`);
        expect(entry, `${prefix}${post.slug}`).toBeTruthy();
        expect((entry!.lastModified as Date).toISOString().slice(0, 10)).toBe(post.updated ?? post.published);
      }
    expect(map.has(`${BASE}/ar/blog`)).toBe(true);
  });

  it("names each article, its dates, its language and Yallapp as its writer", () => {
    const ld = blogPostingLd(BLOG_POSTS[0]!, "ar", BASE);
    expect(ld).toMatchObject({ "@type": "BlogPosting", inLanguage: "ar", datePublished: BLOG_POSTS[0]!.published, author: { "@id": `${BASE}/#organization` }, mainEntityOfPage: `${BASE}/ar${blogPath(BLOG_POSTS[0]!.slug)}` });
  });

  it("322.9 and its first page tells search engines what it lists, in its own language", () => {
    for (const lang of LANGS) {
      const ld = blogLd(lang, BASE) as { url: string; inLanguage: string; blogPost: { headline: string; url: string; "@id": string }[] };
      expect(ld).toMatchObject({ "@type": "Blog", inLanguage: lang, url: `${BASE}${lang === "en" ? "" : `/${lang}`}/blog` });
      expect(ld.blogPost.map((p) => p.headline)).toEqual(BLOG_POSTS.map((p) => p.text[lang].title));
      // Each one the article's own page describes, by the same name.
      expect(ld.blogPost.map((p) => p["@id"])).toEqual(BLOG_POSTS.map((p) => blogPostingLd(p, lang, BASE)["@id"]));
    }
  });

  it("is in the summary for assistants, and no assistant's reader is kept out", () => {
    for (const lang of ["en", "ar"] as const) for (const post of BLOG_POSTS) expect(llmsText(lang, BASE)).toContain(`${BASE}${lang === "ar" ? "/ar" : ""}${blogPath(post.slug)}`);
    const rules = [robotsRules(BASE).rules].flat();
    expect(rules.map((r) => r.userAgent)).toEqual(["*"]);
    expect(rules[0]!.disallow).not.toContain("/blog");
  });
});
