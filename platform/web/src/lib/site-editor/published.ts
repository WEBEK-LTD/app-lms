import "server-only";
import { cache } from "react";
import { getStore } from "../data";
import { siteRegularOpen } from "../studio-only";
import type { DataStore } from "../data/store";
import { checkSiteDocument } from "./document";
import { isCustomPageKey } from "./pages";
import { withoutRegularEditor } from "./studio-only";
import type { SiteDocument } from "./types";

/**
 * 281 The documents the site editor published, for the public pages. Read
 * in one query and kept a few seconds per server instance (the pages
 * themselves are kept by Netlify's cache, Phase 270, and a publish clears
 * them); a slow or failing database never holds a page: after a short
 * wait the page shows the last copy read, or else the page as the site's
 * code makes it (like the SEO overrides, lib/seo-bot/overrides.ts). A
 * document that doesn't pass the checks is never shown.
 */

/** Short: a publish on another instance shows within seconds, before Netlify keeps the page again. */
const CACHE_MS = 5_000;
/** How long a page waits for the documents before showing the page in code. */
export const PUBLISHED_WAIT_MS = 1_500;

let cached: { at: number; map: Map<string, SiteDocument> } | null = null;
let loading: Promise<Map<string, SiteDocument>> | null = null;

/** After a publish: this instance reads the documents again on its next page. */
export function clearPublishedSitePages(): void {
  cached = null;
  loading = null;
}

function load(store: () => Promise<DataStore>, now: number): Promise<Map<string, SiteDocument>> {
  loading ??= (async () => {
    try {
      const map = new Map<string, SiteDocument>();
      for (const row of await (await store()).listPublishedSitePages()) {
        const check = checkSiteDocument(row.document, row.key);
        if (check.ok) map.set(row.key, check.doc);
        else console.error(`[site-editor] the published ${row.key} page (version ${row.version}) doesn't pass the checks; the page in code shows`, check.error);
      }
      cached = { at: now, map };
      return map;
    } finally {
      loading = null;
    }
  })();
  return loading;
}

/** Every published document: from the cache or the database; the last copy (or none) when the database doesn't answer in time. */
export async function publishedSitePages(options: { store?: () => Promise<DataStore>; now?: number; waitMs?: number } = {}): Promise<Map<string, SiteDocument>> {
  const now = options.now ?? Date.now();
  if (cached && now - cached.at < CACHE_MS) return cached.map;
  const stale = cached?.map ?? new Map<string, SiteDocument>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const read = load(options.store ?? getStore, now);
    read.catch(() => undefined);
    return (await Promise.race([read, new Promise<null>((resolve) => (timer = setTimeout(() => resolve(null), options.waitMs ?? PUBLISHED_WAIT_MS)))])) ?? stale;
  } catch {
    return stale;
  } finally {
    clearTimeout(timer);
  }
}

/** 323 A document as visitors see it now: without the regular editor's sections and links while it's closed to new customers. */
const asOffered = async (doc: SiteDocument): Promise<SiteDocument> => ((await siteRegularOpen()) ? doc : withoutRegularEditor(doc));

/** A page's published document for this render (read once per render), or null: the page as the site's code makes it. */
export const publishedSitePage = cache(async (key: string): Promise<SiteDocument | null> => {
  const doc = (await publishedSitePages()).get(key);
  return doc ? asOffered(doc) : null;
});

/** 281 The page made from scratch in the site editor that is published at this address ("summer-offer"), or null. */
export async function publishedCustomPage(slug: string): Promise<{ key: string; doc: SiteDocument } | null> {
  for (const [key, doc] of await publishedSitePages()) if (isCustomPageKey(key) && doc.meta?.slug === slug) return { key, doc: await asOffered(doc) };
  return null;
}
