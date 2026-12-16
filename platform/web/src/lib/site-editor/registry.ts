import "server-only";
import type { MetadataRoute } from "next";
import { LANGS } from "@/i18n/config";
import { languageAlternates, localePath } from "@/i18n/paths";
import { getStore } from "../data";
import type { DataStore } from "../data/store";
import { type AddressCheck, customPagePath, pageTitle } from "./custom-pages";
import { builtInDocument, checkSiteDocument } from "./document";
import { editablePage, isCustomPageKey, isPartKey, SITE_PARTS } from "./pages";
import { builtInPart } from "./parts";
import type { SiteDocument, SitePageRecord } from "./types";

/**
 * 281 Every page the site editor can open: the site's own pages
 * (lib/site-editor/pages.ts), the header and the footer, and the pages
 * made from scratch (their records in the store). Server code.
 */

export type EditorPageKind = "page" | "part" | "custom";

export interface EditorPage {
  key: string;
  label: string;
  /** Its English address (the header's and footer's: the home page, where the canvas shows them). */
  path: string;
  kind: EditorPageKind;
  /** 281 part 5: a page template's pages, in words ("solution pages"). */
  template?: string;
}

/** A page made from scratch, for the editor's list and the checks of addresses. */
export interface CustomPageRow {
  key: string;
  title: string;
  /** Its address now: the draft's, else the published one's. */
  slug: string;
  /** The published address, when it's on the site. */
  live: string | null;
}

/** The working copy of a record: its draft, else what's published. */
const working = (page: SitePageRecord): SiteDocument | null => page.draft ?? page.published;

export function customPageRow(page: SitePageRecord): CustomPageRow | null {
  const doc = working(page);
  if (!doc?.meta) return null;
  return { key: page.key, title: pageTitle(doc, "en") || doc.meta.slug, slug: doc.meta.slug, live: page.published?.meta?.slug ?? null };
}

/** Every page made from scratch, by title. */
export async function listCustomPages(store?: DataStore): Promise<CustomPageRow[]> {
  const pages = await (store ?? (await getStore())).listSitePages();
  return pages
    .filter((p) => isCustomPageKey(p.key))
    .flatMap((p) => customPageRow(p) ?? [])
    .sort((a, b) => a.title.localeCompare(b.title));
}

/** What a page's address is checked against: the other pages made in the editor (drafts' and published addresses) and the redirects. */
export async function addressCheck(store: DataStore): Promise<AddressCheck> {
  const [pages, redirects] = await Promise.all([store.listSitePages(), store.listSeoRedirects()]);
  return {
    pages: pages.filter((p) => isCustomPageKey(p.key)).map((p) => ({ key: p.key, slugs: [p.draft?.meta?.slug, p.published?.meta?.slug].filter((s): s is string => Boolean(s)) })),
    redirects,
  };
}

/** The page the editor opens by its key, or null when there's none. */
export async function editorPage(key: unknown, store?: DataStore): Promise<EditorPage | null> {
  const own = editablePage(key);
  if (own) return { key: own.key, label: own.label, path: own.path, kind: "page", ...(own.template ? { template: own.template } : {}) };
  if (isPartKey(key)) {
    const part = SITE_PARTS.find((p) => p.key === key)!;
    return { key: part.key, label: part.label, path: part.path, kind: "part" };
  }
  if (!isCustomPageKey(key)) return null;
  const record = await (store ?? (await getStore())).getSitePage(key);
  const row = record ? customPageRow(record) : null;
  return row ? { key, label: row.title, path: customPagePath(row.slug), kind: "custom" } : null;
}

/**
 * The page as it is in code: the site's own pages' sections, the header and
 * footer as the code draws them. A page made from scratch has none (null).
 */
export function builtInFor(key: string): SiteDocument | null {
  if (isPartKey(key)) return builtInPart(key);
  if (isCustomPageKey(key)) return null;
  return builtInDocument(key);
}

/** The document the editor opens: the draft, else the published one, else the page as it is in code (or, for a page made from scratch, its draft as it was). */
export function editorDocument(key: string, record: SitePageRecord | null): SiteDocument | null {
  for (const doc of [record?.draft, record?.published, builtInFor(key)]) {
    if (!doc) continue;
    const check = checkSiteDocument(doc, key);
    if (check.ok) return check.doc;
  }
  return null;
}

/** 281 The addresses of the pages made in the editor that are on the site ("summer-offer"), for the sitemap and Admin › SEO. */
export async function publishedCustomSlugs(store: DataStore): Promise<string[]> {
  const rows = await store.listPublishedSitePages();
  return rows.flatMap((row) => {
    if (!isCustomPageKey(row.key)) return [];
    const check = checkSiteDocument(row.document, row.key);
    return check.ok && check.doc.meta ? [check.doc.meta.slug] : [];
  });
}

/** 281 The sitemap's entries of the pages made in the editor: each in English, Arabic and Turkish, naming all three. */
export function customPageSitemapEntries(base: string, slugs: readonly string[]): MetadataRoute.Sitemap {
  const url = (path: string) => `${base}${path}`;
  return slugs.flatMap((slug) => {
    const path = customPagePath(slug);
    const languages = Object.fromEntries(Object.entries(languageAlternates(path)).map(([lang, href]) => [lang, url(href)]));
    return LANGS.map((lang) => ({ url: url(localePath(lang, path)), priority: 0.6, alternates: { languages } }));
  });
}
