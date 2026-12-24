import "server-only";
import { cache as perRequest } from "react";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { after, connection } from "next/server";
import type { Lang } from "@/i18n/config";
import { getStore } from "../data";
import type { DataStore } from "../data/store";
import { findRedirect, redirectTarget } from "./redirect-rules";
import type { SeoRedirect } from "./types";

/**
 * 277 The redirects on the public website (Admin › SEO › Redirects). They
 * apply where the site would answer "page not found": an old or mistyped
 * address (`[lang]/[...rest]`, an unknown first part, an article, template,
 * solution, comparison, story or designer that isn't there), so no other
 * page does any work for them. Read like the SEO overrides: every redirect in
 * one query, kept a minute per server instance, and a slow database never
 * holds the page (after a short wait it is "not found", as before). A hit is
 * counted after the answer has gone.
 *
 * Next.js answers a permanent redirect with 308 and a temporary one with 307:
 * search engines read them as 301 and 302.
 */

const CACHE_MS = 60_000;
export const REDIRECT_WAIT_MS = 250;
/** 282.8 For an answer that stays for minutes (`kept` below): redirects read in the last seconds, and a slow database waited for longer. */
export const KEPT_ANSWER = { maxAgeMs: 5_000, waitMs: 3_000 } as const;

let cache: { at: number; list: SeoRedirect[] } | null = null;
let loading: Promise<SeoRedirect[]> | null = null;

export function clearSeoRedirectCache(): void {
  cache = null;
  loading = null;
}

function load(store: () => Promise<DataStore>, now: number): Promise<SeoRedirect[]> {
  loading ??= (async () => {
    try {
      const list = await (await store()).listSeoRedirects();
      cache = { at: now, list };
      return list;
    } finally {
      loading = null;
    }
  })();
  return loading;
}

/** Every redirect, from the cache or the database; null when the database didn't answer in time (a stale copy is used then, when there is one). */
export async function seoRedirects(options: { store?: () => Promise<DataStore>; now?: number; waitMs?: number; maxAgeMs?: number } = {}): Promise<SeoRedirect[] | null> {
  const now = options.now ?? Date.now();
  if (cache && now - cache.at < (options.maxAgeMs ?? CACHE_MS)) return cache.list;
  const stale = cache?.list ?? null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const read = load(options.store ?? getStore, now);
    read.catch(() => undefined);
    return (await Promise.race([read, new Promise<null>((resolve) => (timer = setTimeout(() => resolve(null), options.waitMs ?? REDIRECT_WAIT_MS)))])) ?? stale;
  } catch {
    return stale;
  } finally {
    clearTimeout(timer);
  }
}

/** Counts a hit after the answer has gone (never holding the redirect); once a request, though the page and its metadata both ask. */
const countHit = perRequest((id: number): void => {
  try {
    after(async () => {
      try {
        await (await getStore()).addSeoRedirectHits(id, 1, new Date());
      } catch (error) {
        console.error("[seo] redirect hit", error instanceof Error ? error.message : String(error));
      }
    });
  } catch {
    // Outside a request (a test): not counted.
  }
});

/** The address a missing page redirects to, if any. */
export async function redirectFor(lang: Lang, path: string, options: { waitMs?: number; maxAgeMs?: number } = {}): Promise<{ to: string; permanent: boolean; id: number } | null> {
  const list = await seoRedirects(options);
  const found = list ? findRedirect(list, lang, path) : null;
  return found ? { to: redirectTarget(found, lang), permanent: found.code === 301, id: found.id } : null;
}

/**
 * Where a public page would answer "not found": the redirect for its address
 * when there is one, else "not found". `path` is the English address (its
 * language apart).
 *
 * 282.8 `kept`: for the pages made ahead of time (`generateStaticParams`:
 * the articles, the solutions and the comparisons). Next.js can't turn such a
 * page into one made per request, so asking for the request there answers
 * "server error" to visitors and to Google. Its answer is kept as the page
 * itself is: made again after the route's `revalidate`, and at once when the
 * team saves a redirect for the address (app/actions/admin-seo-redirects.ts).
 * A hit is counted each time the answer is made, not on each visit.
 */
export async function redirectOrNotFound(lang: Lang, path: string, { kept = false }: { kept?: boolean } = {}): Promise<never> {
  // The answer follows the redirects saved now: elsewhere, a missing address is never kept as a static page.
  if (!kept) await connection();
  const found = await redirectFor(lang, path, kept ? KEPT_ANSWER : {});
  if (!found) notFound();
  countHit(found.id);
  if (found.permanent) permanentRedirect(found.to);
  redirect(found.to);
}
