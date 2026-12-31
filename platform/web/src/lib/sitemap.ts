import type { MetadataRoute } from "next";
import { BLOG_POSTS, blogPath } from "@/content/blog";
import { DOCS } from "@/content/docs";
import { LANGS } from "@/i18n/config";
import { languageAlternates, localePath } from "@/i18n/paths";
import { ALL_SOLUTIONS } from "./marketing";
import { compareParams } from "./compare";
import { STORY_IDS, storyPath } from "@/site/story/types";

/** 32 The sitemap and robots.txt: only yallapp.com.tr's public pages are listed, and the private areas are kept out. */

/** Paths that are never for search engines: signed-in areas, the API, payment and donation pages, shop links and downloads. */
export const PRIVATE_PATHS = [
  "/dashboard",
  "/studio",
  "/admin",
  "/api/",
  "/pay/",
  "/give/",
  "/receipts/",
  "/fee-receipts/",
  "/oauth/",
  "/shop/",
  // 105.2 Shared rides.
  "/r/",
  "/pending",
  // 121 Where a new account chooses the editor or Studio.
  "/start",
  "/preview-app/",
  "/demo/download/",
  // 114 A campaign email's unsubscribe page.
  "/unsubscribe/",
  // 115.7 The vendors' web panel.
  "/partner/",
  // 115.12 A marketplace's joining forms: shared by the owner, never listed.
  "/join/",
  // 106 Studio Market's designer area and its joining form.
  "/designer/",
  // 92 An agency's own dashboard.
  "/agency",
];

/**
 * 322 The market's and the questions' filters and sorts: the same page again,
 * hundreds of times. They say noindex, yet a week of Google's log (24 to 31
 * December) had about 40 of them among its 100 most read addresses, in place
 * of the pages that sell. The templates and the questions are in the sitemaps.
 */
export const FILTERED_PATHS = ["/templates?", "/ar/templates?", "/tr/templates?", "/community/questions?*tab=", "/community/questions?*tag="];

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

/** "15 October 2026" (the legal pages' "Last updated") as a date; null when it isn't one. */
export function parseUpdated(value: string | undefined): Date | null {
  const match = value?.trim().match(/^(\d{1,2}) ([A-Za-z]+) (\d{4})$/);
  if (!match) return null;
  const month = MONTHS.indexOf(match[2]!.toLowerCase());
  const day = Number(match[1]);
  if (month < 0 || day < 1 || day > 31) return null;
  return new Date(Date.UTC(Number(match[3]), month, day));
}

/** Every public page, with the legal pages' "Last updated" dates (by path) where known. */
export function sitemapEntries(base: string, updated: Record<string, string | undefined> = {}): MetadataRoute.Sitemap {
  const entry = (path: string, priority: number): MetadataRoute.Sitemap[number] => {
    const lastModified = parseUpdated(updated[path]);
    return { url: `${base}${path === "/" ? "" : path}`, priority, ...(lastModified ? { lastModified } : {}) };
  };
  return [
    entry("/", 1),
    entry("/solutions", 0.9),
    ...ALL_SOLUTIONS.map((s) => entry(`/solutions/${s.id}`, 0.8)),
    entry("/features", 0.8),
    entry("/integrations", 0.8),
    entry("/how-it-works", 0.8),
    entry("/pricing", 0.9),
    // 288 The app builder's page and the lifetime app builder's.
    entry("/app-builder", 0.9),
    entry("/lifetime-app-builder", 0.9),
    entry("/yallapp-studio", 0.9),
    // The Studio story pages, one per bundle.
    ...STORY_IDS.map((id) => entry(storyPath(id), 0.8)),
    // 124 Black Friday's page: the same address every year, listed when the offer is over too.
    entry("/black-friday", 0.8),
    // 253 New Year's page, listed when the offer is over too.
    entry("/new-year", 0.8),
    // 232 Yallapp Community on the marketing site; the Community itself lists its own pages (/community/sitemap.xml).
    entry("/yallapp-community", 0.7),
    // 104.8 Yallapp Courier, Yallapp's own app for delivery companies' couriers.
    entry("/yallapp-courier", 0.7),
    entry("/compare", 0.8),
    ...compareParams().map((c) => entry(`/compare/${c.name}`, 0.7)),
    entry("/demo", 0.7),
    entry("/demo/studio", 0.7),
    // 106.13 Studio Market's public page; its published templates are added by app/sitemap.ts (lib/studio-market/public.ts).
    entry("/templates", 0.8),
    entry("/docs", 0.7),
    ...DOCS.map((d) => entry(`/docs/${d.slug}`, 0.6)),
    // 322 The blog's articles, each with the day its text last changed.
    ...(BLOG_POSTS.length ? [entry("/blog", 0.7)] : []),
    ...BLOG_POSTS.map((p) => ({ ...entry(blogPath(p.slug), 0.7), lastModified: new Date(`${p.updated ?? p.published}T00:00:00Z`) })),
    entry("/developers", 0.5),
    entry("/faq", 0.6),
    entry("/contact", 0.6),
    // 92.11 The resellers page, for agencies.
    entry("/resellers", 0.6),
    entry("/terms", 0.3),
    entry("/privacy", 0.3),
    entry("/refund", 0.3),
    entry("/delete-account", 0.3),
  ];
}

/**
 * 55 The sitemap: every public page in English, Arabic and Turkish, each
 * entry naming all three versions (hreflang, English as x-default).
 */
export function siteSitemap(base: string, updated: Record<string, string | undefined> = {}): MetadataRoute.Sitemap {
  const url = (path: string) => `${base}${path === "/" ? "" : path}`;
  return sitemapEntries(base, updated).flatMap((entry) => {
    const path = entry.url.slice(base.length) || "/";
    const languages = Object.fromEntries(Object.entries(languageAlternates(path)).map(([lang, href]) => [lang, url(href)]));
    return LANGS.map((lang) => ({ ...entry, url: url(localePath(lang, path)), alternates: { languages } }));
  });
}

export function robotsRules(base: string): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: [...PRIVATE_PATHS, ...FILTERED_PATHS] }],
    // 232 The Community site lists its own pages (app/community/sitemap.ts).
    sitemap: [`${base}/sitemap.xml`, `${base}/community/sitemap.xml`],
    host: base,
  };
}
