/**
 * 52 Pages whose prices follow the visitor's country (pounds in Egypt,
 * dollars elsewhere), and the request headers that decide it (lib/geo.ts).
 *
 * The pages are rendered per request (`dynamic = "force-dynamic"`), and
 * Next.js sends them with `Cache-Control: private, no-cache, no-store`, so
 * browsers and other proxies keep no copy. 268 Netlify's cache keeps one
 * (`Netlify-CDN-Cache-Control`, `cachedPageHeaders`), per Egypt, Türkiye or neither, per
 * country header value and per signed-in session. A plain `Vary` can't be added:
 * Next.js replaces it on app pages with its own (`rsc, next-router-…`).
 * No imports: next.config.ts reads it.
 */

/**
 * 268 Without Accept-Language: it split the cache into a copy per browser
 * language list. It only counts when the host sends no country (lib/geo.ts),
 * and Netlify always sends one, so it never decides a cached page.
 */
export const COUNTRY_VARY_HEADERS = ["X-Yallapp-Client-Country", "X-Country", "CF-IPCountry"] as const;

/** 268 A signed-in client's account country comes first: their pages are their own copies. */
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
 * copy is per Egypt, Türkiye or neither, per signed-in session and per address (285 with
 * the query parameters in `CACHE_VARY_QUERY`). Patterns as next.config.ts's `headers()` reads them.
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

/** The cache key Netlify uses for those pages: the address parts above, the headers above, the session cookies, and Egypt, 294 Türkiye (their own WhatsApp number) or neither by its own geolocation. */
export function countryVaryHeaders(): { key: string; value: string }[] {
  return [{ key: "Netlify-Vary", value: `query=${CACHE_VARY_QUERY.join("|")},header=${COUNTRY_VARY_HEADERS.join("|")},cookie=${SESSION_VARY_COOKIES.join("|")},country=eg|tr` }];
}

/** 268 The cached pages' headers: the cache key above and how long Netlify keeps a copy (browsers keep none). */
export function cachedPageHeaders(): { key: string; value: string }[] {
  return [...countryVaryHeaders(), { key: "Netlify-CDN-Cache-Control", value: `public, durable, s-maxage=${CACHE_SECONDS}, stale-while-revalidate=86400` }];
}
