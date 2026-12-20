import "server-only";
import { AsyncLocalStorage } from "node:async_hooks";
import type { Metadata } from "next";
import type { Lang } from "@/i18n/config";
import { getStore } from "../data";
import type { DataStore } from "../data/store";
import { siteMetadata } from "../seo";
import { applySiteMetadata } from "./site-apply";
import { seoSiteSettings } from "./site-cache";
import type { SeoOverride } from "./types";

/**
 * 269 The SEO bot's (and the team's) titles and descriptions on the public
 * website: a page's override wins over its built-in text. Cheap: all the
 * overrides are read in one query, kept a minute per server instance, and a
 * slow or missing database never holds a page: after a short wait the page
 * shows its built-in text (and the read finishes for the next page).
 */

const CACHE_MS = 60_000;
/** How long a page waits for the overrides before showing its built-in text. */
export const OVERRIDE_WAIT_MS = 250;

let cache: { at: number; map: Map<string, SeoOverride> } | null = null;
let loading: Promise<Map<string, SeoOverride>> | null = null;

const keyOf = (lang: Lang, path: string) => `${lang}:${path}`;

/** After a change: this instance reads the overrides again on its next page. */
export function clearSeoOverrideCache(): void {
  cache = null;
  loading = null;
}

function load(store: () => Promise<DataStore>, now: number): Promise<Map<string, SeoOverride>> {
  loading ??= (async () => {
    try {
      const map = new Map((await (await store()).listSeoOverrides()).map((o) => [keyOf(o.lang, o.path), o]));
      cache = { at: now, map };
      return map;
    } finally {
      loading = null;
    }
  })();
  return loading;
}

/**
 * Every override, from the cache or the database. Null when the database
 * didn't answer within `waitMs` or failed (a stale copy is used then, when
 * there is one).
 */
export async function seoOverrides(options: { store?: () => Promise<DataStore>; now?: number; waitMs?: number } = {}): Promise<Map<string, SeoOverride> | null> {
  const now = options.now ?? Date.now();
  if (cache && now - cache.at < CACHE_MS) return cache.map;
  const stale = cache?.map ?? null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const read = load(options.store ?? getStore, now);
    read.catch(() => undefined);
    return await Promise.race([read, new Promise<null>((resolve) => (timer = setTimeout(() => resolve(null), options.waitMs ?? OVERRIDE_WAIT_MS)))]) ?? stale;
  } catch {
    return stale;
  } finally {
    clearTimeout(timer);
  }
}

/** The robots line of a page the team hid from search engines: not indexed, its links still followed. */
export const HIDDEN_ROBOTS: Metadata["robots"] = { index: false, follow: true };

/**
 * Metadata with a page's override applied: its title as the whole title, its
 * description, and the share cards with them; 277 its share image, and
 * `noindex` when the team hid it from search engines.
 */
export function applySeoOverride(
  metadata: Metadata,
  override: (Pick<SeoOverride, "title" | "description" | "ogTitle" | "ogDescription"> & Partial<Pick<SeoOverride, "ogImage" | "noindex">>) | null | undefined,
): Metadata {
  if (!override) return metadata;
  const hidden = override.noindex === true;
  const image = override.ogImage?.trim() || null;
  if (!override.title && !override.description && !override.ogTitle && !override.ogDescription && !image && !hidden) return metadata;
  const title = override.title?.trim() || null;
  const description = override.description?.trim() || null;
  const ogTitle = override.ogTitle?.trim() || title;
  const ogDescription = override.ogDescription?.trim() || description;
  const out: Metadata = { ...metadata };
  if (title) out.title = { absolute: title };
  if (description) out.description = description;
  const images = image ? [{ url: image, ...(ogTitle ? { alt: ogTitle } : {}) }] : null;
  if (metadata.openGraph) out.openGraph = { ...metadata.openGraph, ...(ogTitle ? { title: ogTitle } : {}), ...(ogDescription ? { description: ogDescription } : {}), ...(images ? { images } : {}) };
  if (metadata.twitter) out.twitter = { ...metadata.twitter, ...(ogTitle ? { title: ogTitle } : {}), ...(ogDescription ? { description: ogDescription } : {}), ...(images ? { images } : {}) };
  if (hidden) out.robots = HIDDEN_ROBOTS;
  return out;
}

const builtInOnly = new AsyncLocalStorage<boolean>();

/** Runs `work` with the built-in texts only (the audit reads them so, and applies the overrides itself). */
export function withoutOverrides<T>(work: () => Promise<T>): Promise<T> {
  return builtInOnly.run(true, work);
}

/**
 * A public page's metadata (lib/seo.ts `siteMetadata`) with 280 the site's SEO settings and its override.
 * `path` is the page's English address; the override is the language's.
 */
export async function seoPageMetadata(lang: Lang, page: Parameters<typeof siteMetadata>[1]): Promise<Metadata> {
  // 280 With Admin › SEO › Settings (templates, share cards, verification, kinds hidden from search), from their own one-minute cache.
  const [site, overrides] = await Promise.all([seoSiteSettings(), builtInOnly.getStore() ? null : seoOverrides()]);
  const metadata = applySiteMetadata(siteMetadata(lang, page), lang, page, site);
  if (builtInOnly.getStore()) return metadata;
  return applySeoOverride(metadata, overrides?.get(keyOf(lang, page.path)));
}

/**
 * 277 Whether a sitemap address is left out: the team hid its page from
 * search engines or took it out of the sitemap. `url` is the full address
 * (its language in its path).
 */
export function hiddenFromSitemap(overrides: ReadonlyMap<string, Pick<SeoOverride, "noindex" | "noSitemap">> | null, url: string, base: string): boolean {
  if (!overrides?.size) return false;
  const pathname = url.startsWith(base) ? url.slice(base.length) || "/" : url;
  const first = pathname.split("/")[1] ?? "";
  const lang = first === "ar" || first === "tr" ? first : "en";
  const path = lang === "en" ? pathname : pathname.slice(lang.length + 1) || "/";
  const override = overrides.get(keyOf(lang, path));
  return Boolean(override && (override.noindex || override.noSitemap));
}
