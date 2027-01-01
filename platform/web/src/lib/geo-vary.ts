/**
 * 52 The pages that show Yallapp's prices, and 268 how Netlify keeps a copy
 * of the public pages made per request.
 *
 * The pages are rendered per request (`dynamic = "force-dynamic"`), and
 * Next.js sends them with `Cache-Control: private, no-cache, no-store`, so
 * browsers and other proxies keep no copy. Netlify's cache keeps one
 * (`Netlify-CDN-Cache-Control`, `cachedPageHeaders`) per address and per
 * signed-in session. 294.8 Not per country: the prices are in dollars for
 * everyone (291.2), and the visitor's own currency and WhatsApp number are
 * chosen in the browser (components/visitor-currency.tsx,
 * components/whatsapp-link.tsx). A cached page must never read the
 * visitor's country (lib/geo.ts): whoever opened it first would decide for
 * everyone. A plain `Vary` can't be added: Next.js replaces it on app pages
 * with its own (`rsc, next-router-…`). No imports: next.config.ts reads it.
 */

/** 268 Signed-in people get their own copies, never one made for someone else. */
export const SESSION_VARY_COOKIES = ["yallapp_session", "yallapp_manage"] as const;

/**
 * The pages that show plan prices: the home page, the pricing page and (103R) Yallapp Studio's page
 * (the dashboard is private anyway), 55 also in Arabic and Turkish.
 */
/** 124 And Black Friday's page, with each plan's price with the offer; 253 New Year's too; 288 and the lifetime app builder's. */
export const PRICED_PAGES = ["/", "/pricing", "/yallapp-studio", "/black-friday", "/new-year", "/lifetime-app-builder", "/ar", "/ar/pricing", "/ar/yallapp-studio", "/ar/black-friday", "/ar/new-year", "/ar/lifetime-app-builder", "/tr", "/tr/pricing", "/tr/yallapp-studio", "/tr/black-friday", "/tr/new-year", "/tr/lifetime-app-builder"] as const;

/**
 * 268 The public pages made per request (`force-dynamic`: plans, prices,
 * templates and settings from the admin) that Netlify's cache now keeps for
 * a few minutes: the priced pages above and the rest, in every language. A
 * copy is served at once and made again in the background once it's
 * `CACHE_SECONDS` old, so a change in the admin shows within minutes. Each
 * copy is per signed-in session and per address (285 with the query
 * parameters in `CACHE_VARY_QUERY`). Patterns as next.config.ts's `headers()` reads them.
 */
export const CACHE_SECONDS = 300;

const CACHED_PATHS = ["", "/pricing", "/yallapp-studio", "/yallapp-studio/:story", "/yallapp-courier", "/templates", "/templates/:slug", "/designers/:slug", "/demo", "/demo/studio", "/black-friday", "/new-year", "/lifetime-app-builder"] as const;

export const CACHED_PAGES: string[] = ["", "/ar", "/tr"].flatMap((lang) => CACHED_PATHS.map((path) => `${lang}${path}` || "/"));

/**
 * 285 The address parts those pages read: the market's search and filters
 * (`q`, `kind`, `price`, `sort`, `designer`), the pricing page's `period`, a
 * template's `demo` and the demo pages' `download`. Netlify's Next.js runtime
 * keys its cache only on the query parameters it is told about, so without
 * these a search was served the market's cached copy, and a cold cache kept a
 * search's results (hidden from search engines) as the market's page for
 * everyone. Others (utm_source, fbclid, gclid…) still share the one copy.
 */
export const CACHE_VARY_QUERY = ["q", "kind", "price", "sort", "designer", "period", "demo", "download"] as const;

/**
 * 270.8 The address part a page is asked for again with when its own files
 * are gone (components/fresh-page-script.tsx): a number nobody used before,
 * so Netlify's cache has no copy to answer with.
 */
export const FRESH_QUERY = "fresh";

/** The cache key Netlify uses for those pages: the address parts above and the session cookies. */
export function pageVaryHeaders(): { key: string; value: string }[] {
  return [{ key: "Netlify-Vary", value: `query=${[...CACHE_VARY_QUERY, FRESH_QUERY].join("|")},cookie=${SESSION_VARY_COOKIES.join("|")}` }];
}

/**
 * 317.14 For an address that answers `public` and reads its query: Netlify's
 * Next.js runtime leaves the query out of its cache's key unless it is named
 * here. Without it the first answer went to everyone for as long as it was
 * kept: the live activity's cards in the language of whoever came first, and
 * one search's fonts for every search. `public-answers.test.ts` holds every
 * such address to it.
 */
export function varyByQuery(...names: [string, ...string[]]): { "netlify-vary": string } {
  return { "netlify-vary": `query=${names.join("|")}` };
}

/** 268 The cached pages' headers: the cache key above and how long Netlify keeps a copy (browsers keep none). */
export function cachedPageHeaders(): { key: string; value: string }[] {
  return [...pageVaryHeaders(), { key: "Netlify-CDN-Cache-Control", value: `public, durable, s-maxage=${CACHE_SECONDS}, stale-while-revalidate=86400` }];
}

/**
 * 270.6 The public pages Next.js makes ahead of time and again every five
 * minutes (`export const revalidate = 300`: the documentation, the solutions,
 * the comparisons and the pages about Yallapp), in every language. Netlify's
 * runtime tells its cache to keep nothing of a page Next.js answers as stale,
 * and that is what the first visit after five quiet minutes got: each of
 * those waited for the server, four to seven seconds when it had to start.
 * With next.config.ts's `expireTime` such a visit gets the page made anew,
 * never a stale one, and this header keeps it: served at once from then on,
 * made again in the background once it's `CACHE_SECONDS` old.
 *
 * Only pages that are the same for everyone may be here: the header also
 * reaches a page made per request, whose copy would then go to other people.
 * The documentation's search is one (`/docs/search`), so its address is left
 * out. `phase270-kept-pages.test.ts` holds the list against the app's routes.
 */
const KEPT_PATHS = [
  "/app-builder",
  "/blog",
  "/blog/:slug",
  "/compare",
  "/compare/:name",
  "/contact",
  "/developers",
  "/docs",
  "/docs/:slug((?!search(?:/|$))[^/]+)",
  "/faq",
  "/features",
  "/how-it-works",
  "/integrations",
  "/resellers",
  "/solutions",
  "/solutions/:id",
  "/yallapp-community",
] as const;

export const KEPT_PAGES: string[] = ["", "/ar", "/tr"].flatMap((lang) => KEPT_PATHS.map((path) => `${lang}${path}`));

/** A week: these pages can go days without a visit, and every deploy empties the cache anyway. */
const KEPT_STALE_SECONDS = 7 * 86_400;

/** 270.6 What Netlify's cache is told about those pages (its Next.js runtime reads this header in place of Next.js's own). */
export function keptPageHeaders(): { key: string; value: string }[] {
  return [
    { key: "CDN-Cache-Control", value: `public, s-maxage=${CACHE_SECONDS}, stale-while-revalidate=${KEPT_STALE_SECONDS}` },
    // 270.8 A page asked for again gets a copy of its own; the runtime adds this to its own key.
    { key: "Netlify-Vary", value: `query=${FRESH_QUERY}` },
  ];
}
