import "server-only";
import type { Metadata } from "next";
import { LANGS, type Lang } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import { storyCopyFor } from "@/content/stories";
import { blogPost } from "@/content/blog";
import { docBySlug } from "@/content/docs";
import { COMPETITORS } from "../compare";
import { getSiteContent } from "../content/get";
import { contentPage } from "../content/site";
import type { DataStore } from "../data/store";
import { kindNameFor, solutionFor } from "../marketing-lang";
import { PRIVATE_PATHS, sitemapEntries } from "../sitemap";
import { publicDesignerSlugs } from "../studio-market/designer-public";
import { templateKinds } from "../studio-market/kinds";
import { publicTemplate, publicTemplateSlugs, templatePath } from "../studio-market/public";
import { designerPath } from "../studio-market/designer-page";
import { templateText } from "../studio-market/templates";
import { isStoryId } from "@/site/story/types";
import { pageDescription, pageH1 } from "../site-editor/custom-pages";
import { publishedCustomSlugs } from "../site-editor/registry";
import { humanize } from "./humanize";
import { withoutOverrides } from "./overrides";
import { kindOfPath } from "./site-settings";
import { shownTitle } from "./text";
import type { SeoPageFacts } from "./types";

/**
 * 269 The pages the SEO bot looks after: every address of the website's own
 * sitemap (lib/sitemap.ts, with Studio Market's published templates and its
 * designers' pages), in English, Arabic and Turkish, made here in the server
 * (nothing is crawled). For each, its metadata as the page builds it (the
 * built-in texts, without overrides) and what the bot's rules read.
 */

export interface SeoPage {
  lang: Lang;
  /** The English address. */
  path: string;
  url: string;
  priority: number;
}

/** Pages the bot never touches, even when one turned up in the list: private areas, sign-in, search results. */
const NEVER = [...PRIVATE_PATHS, "/sign-in", "/sign-up", "/forgot-password", "/reset-password", "/docs/search", "/dashboard", "/admin"];

export function isBotPath(path: string): boolean {
  if (!path.startsWith("/") || path.includes("?") || path.includes("#")) return false;
  return !NEVER.some((p) => path === p.replace(/\/$/, "") || path.startsWith(p.endsWith("/") ? p : `${p}/`));
}

/** Every page of the sitemap in every language. */
export async function sitemapPages(store: DataStore, base: string, now: Date): Promise<SeoPage[]> {
  const paths: { path: string; priority: number }[] = sitemapEntries(base).map((e) => ({ path: e.url.slice(base.length) || "/", priority: e.priority ?? 0.5 }));
  const [templates, designers] = await Promise.all([publicTemplateSlugs(store).catch(() => []), publicDesignerSlugs(store, now).catch(() => [])]);
  paths.push(...templates.map((t) => ({ path: templatePath(t.slug), priority: 0.6 })));
  paths.push(...designers.map((d) => ({ path: designerPath(d.slug), priority: 0.5 })));
  // 281 The pages made in the site editor that are on the site.
  paths.push(...(await publishedCustomSlugs(store).catch(() => [])).map((slug) => ({ path: `/${slug}`, priority: 0.6 })));
  return paths.filter((p) => isBotPath(p.path)).flatMap(({ path, priority }) => LANGS.map((lang) => ({ lang, path, priority, url: `${base}${localePath(lang, path) === "/" ? "" : localePath(lang, path)}` })));
}

/** The kind of page an address is. */
export function pageKind(path: string): string {
  return kindOfPath(path);
}

/** The editable content behind a page's heading and first paragraph (lib/content/site.ts). */
const CONTENT_KEYS: Record<string, string> = {
  "/features": "features",
  "/integrations": "integrations",
  "/how-it-works": "how-it-works",
  "/faq": "faq",
  "/contact": "contact",
  "/solutions": "solutions",
  "/pricing": "pricing",
  "/docs": "docs",
  "/developers": "developers",
};

type Built = () => Promise<Metadata>;

/** The function that builds each page's metadata (the same the page uses), imported when first needed. */
async function builder(lang: Lang, path: string, now: Date): Promise<Built | null> {
  const [first, second, third] = path.slice(1).split("/");
  if (third) return null;
  if (path === "/") return async () => (await import("@/site/home")).homeMetadata(lang);
  if (second) {
    switch (first) {
      case "solutions":
        return async () => (await import("@/site/solutions")).solutionMetadata(lang, second);
      case "yallapp-studio":
        return async () => (await import("@/site/story/page")).storyMetadata(lang, second);
      case "compare":
        return async () => (await import("@/site/compare")).compareOneMetadata(lang, second);
      case "templates":
        return async () => (await import("@/site/templates")).templateMetadata(lang, second);
      case "designers":
        return async () => (await import("@/site/designers")).designerMetadata(lang, second);
      case "docs":
        return async () => (await import("@/site/docs")).docMetadata(lang, second);
      case "blog":
        return async () => (await import("@/site/blog")).blogPostMetadata(lang, second);
      case "demo":
        return second === "studio" ? async () => (await import("@/site/studio")).studioDemoMetadata(lang) : null;
      default:
        return null;
    }
  }
  switch (first) {
    case "solutions":
      return async () => (await import("@/site/solutions")).solutionsMetadata(lang);
    case "features":
      return async () => (await import("@/site/features")).featuresMetadata(lang);
    case "integrations":
      return async () => (await import("@/site/features")).integrationsMetadata(lang);
    case "how-it-works":
      return async () => (await import("@/site/features")).howMetadata(lang);
    case "pricing":
      return async () => (await import("@/site/pricing")).pricingMetadata(lang);
    case "app-builder":
      return async () => (await import("@/site/app-builder")).appBuilderMetadata(lang);
    case "lifetime-app-builder":
      return async () => (await import("@/site/app-builder")).lifetimeMetadata(lang);
    case "yallapp-studio":
      return async () => (await import("@/site/studio")).studioMetadata(lang);
    case "black-friday":
      return async () => (await import("@/site/occasions/black-friday")).blackFridayMetadata(lang, now);
    case "new-year":
      return async () => (await import("@/site/occasions/new-year")).newYearMetadata(lang, now);
    case "yallapp-community":
      return async () => (await import("@/site/community-page")).communityPageMetadata(lang);
    case "yallapp-courier":
      return async () => (await import("@/site/courier-page")).courierPageMetadata(lang);
    case "compare":
      return async () => (await import("@/site/compare")).compareMetadata(lang);
    case "demo":
      return async () => (await import("@/site/demo")).demoMetadata(lang);
    case "templates":
      return async () => (await import("@/site/templates")).templatesMetadata(lang);
    case "docs":
      return async () => (await import("@/site/docs")).docsMetadata(lang);
    case "blog":
      return async () => (await import("@/site/blog")).blogMetadata(lang);
    case "developers":
      return async () => (await import("@/site/docs")).developersMetadata(lang);
    case "faq":
      return async () => (await import("@/site/contact")).faqMetadata(lang);
    case "contact":
      return async () => (await import("@/site/contact")).contactMetadata(lang);
    case "resellers":
      return async () => (await import("@/site/resellers")).resellersMetadata(lang);
    case "terms":
    case "privacy":
    case "refund":
      return async () => (await import("@/site/legal")).legalMetadata(lang, first);
    case "delete-account":
      return async () => (await import("@/site/delete-account")).deleteAccountMetadata(lang);
    default:
      // 281 A page made in the site editor at this address, when it's on the site.
      return async () => {
        const metadata = await (await import("@/site/custom-page")).customPageMetadataAt(lang, path);
        if (!metadata) throw new Error(`No page at ${path}`);
        return metadata;
      };
  }
}

type Extras = Pick<SeoPageFacts, "summary" | "distinguish" | "primaryKeyword" | "h1"> & { langMissing?: boolean };

/** What the bot's rules read of a page beyond its metadata: its first paragraph, what tells it apart, its keyword, its heading. */
async function extras(store: DataStore, lang: Lang, path: string): Promise<Extras> {
  const [first, second] = path.slice(1).split("/");
  // An address's words are English: they tell an English page apart only.
  const none: Extras = { summary: null, distinguish: second && lang === "en" ? [humanize(second)] : [], primaryKeyword: null };
  try {
    // 288 The app builder's page and the lifetime app builder's: the search each is for.
    if (path === "/app-builder" || path === "/lifetime-app-builder") {
      const { APP_BUILDER, LIFETIME } = await import("@/site/app-builder-text");
      const w = (path === "/app-builder" ? APP_BUILDER : LIFETIME)[lang];
      return { summary: w.intro, distinguish: [], primaryKeyword: w.keyword, h1: w.title };
    }
    // 281 A page made in the site editor: its description and its main heading.
    if (first && !second && !CONTENT_KEYS[path]) {
      const custom = await (await import("@/site/custom-page")).customPageAt(path, { request: false });
      if (custom) return { summary: pageDescription(custom.doc, lang) || null, distinguish: [], primaryKeyword: null, h1: pageH1(custom.doc, lang) };
    }
    const key = CONTENT_KEYS[path];
    if (key && contentPage(key)) {
      const text = await getSiteContent(key, lang);
      return { summary: text.intro ?? null, distinguish: [], primaryKeyword: null, h1: text.title ?? null };
    }
    if (first === "solutions" && second) {
      const s = solutionFor(lang, second);
      if (!s) return none;
      const text = await getSiteContent(s.contentKey, lang);
      return { summary: text.intro ?? s.summary ?? null, distinguish: [s.name], primaryKeyword: s.appsTitle, h1: text.title ?? null };
    }
    if (first === "docs" && second) {
      const article = docBySlug(second);
      if (!article) return none;
      const text = await getSiteContent(article.key, lang);
      const { docSectionName } = await import("@/components/docs-shell");
      return { summary: text.description ?? text.intro ?? null, distinguish: [docSectionName(lang, article.section)], primaryKeyword: text.title ?? null, h1: text.title ?? null };
    }
    // 322 An article of the blog: the search it answers.
    if (first === "blog" && second) {
      const t = blogPost(second)?.text[lang];
      return t ? { summary: t.intro, distinguish: [], primaryKeyword: t.keyword, h1: t.title } : none;
    }
    if (first === "templates" && second) {
      const found = await publicTemplate(store, second);
      if (!found) return none;
      const text = templateText(found.template, lang);
      const kinds = templateKinds(found.template).map((k) => kindNameFor(lang, k.name));
      return {
        summary: text.short || text.description || null,
        distinguish: [found.designer.name, ...kinds].filter(Boolean),
        primaryKeyword: kinds[0] ?? null,
        h1: text.title,
        langMissing: lang !== "en" && !found.template.texts[lang as keyof typeof found.template.texts]?.title,
      };
    }
    if (first === "compare" && second) {
      const c = COMPETITORS.find((x) => x.id === second);
      return c ? { summary: c.what[lang], distinguish: [c.name], primaryKeyword: null } : none;
    }
    if (first === "yallapp-studio" && second && isStoryId(second)) {
      const t = storyCopyFor(lang).stories[second];
      return { summary: t.metaDescription, distinguish: lang === "en" ? [humanize(second)] : [], primaryKeyword: null };
    }
  } catch {
    // The database didn't answer: the metadata alone.
  }
  return none;
}

/** A page's facts with its built-in texts (the bot applies the overrides itself); null for a page that isn't there or isn't indexed. */
export async function pageFacts(store: DataStore, page: SeoPage, now: Date): Promise<SeoPageFacts | null> {
  const build = await builder(page.lang, page.path, now);
  if (!build) return null;
  let meta: Metadata;
  try {
    meta = await withoutOverrides(build);
  } catch {
    return null;
  }
  const robots = meta.robots;
  if (robots && typeof robots === "object" && robots.index === false) return null;
  const title = shownTitle(meta.title);
  const description = typeof meta.description === "string" ? meta.description : "";
  const languages = (meta.alternates?.languages ?? {}) as Record<string, unknown>;
  const more = await extras(store, page.lang, page.path);
  return {
    path: page.path,
    lang: page.lang,
    url: page.url,
    priority: page.priority,
    kind: pageKind(page.path),
    title,
    description,
    builtInTitle: title,
    builtInDescription: description,
    canonical: Boolean(meta.alternates?.canonical),
    hreflang: LANGS.every((l) => Boolean(languages[l])) && Boolean(languages["x-default"]),
    // 285 Every page built in src/site carries structured data now (a breadcrumb at least); the list of pages without it had gone stale.
    jsonLd: true,
    ...(more.h1 !== undefined ? { h1: more.h1 } : {}),
    summary: more.summary ? more.summary.slice(0, 1000) : null,
    distinguish: more.distinguish.filter(Boolean).slice(0, 4),
    primaryKeyword: more.primaryKeyword,
    langMissing: more.langMissing ?? false,
  };
}
