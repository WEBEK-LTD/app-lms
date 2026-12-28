import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";
import { CACHE_SECONDS, CACHED_PAGES, KEPT_PAGES, keptPageHeaders } from "@/lib/geo-vary";

/**
 * 270.6 The pages made ahead of time (`revalidate = 300`) stay in Netlify's
 * cache from their first visit: which ones are in the list, that nothing made
 * for one person is, and what Netlify's own runtime makes of their answers.
 */

const APP = join(import.meta.dirname, "../../src/app");

/** Every page and route handler of the app: an address it answers (each `[part]` filled in), its file and its text. */
function routes(dir = APP, path = ""): { address: string; file: string; text: string }[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const at = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (/^[_@]/.test(entry.name)) return [];
      if (entry.name.startsWith("(")) return routes(at, path);
      const languages = entry.name === "[lang]" ? ["ar", "tr"] : [entry.name.replace(/^\[+(?:\.{3})?(\w+)\]+$/, "some-$1")];
      return languages.flatMap((part) => routes(at, `${path}/${part}`));
    }
    const own = /^(?:page|route)\.tsx?$/.test(entry.name) ? "" : /^(?:opengraph|twitter)-image\.tsx$/.test(entry.name) ? `/${entry.name.replace(/\.tsx$/, "")}` : null;
    return own === null ? [] : [{ address: `${path}${own}` || "/", file: at.slice(APP.length + 1), text: readFileSync(at, "utf8") }];
  });
}

const ALL = routes();

/** The addresses' patterns, read as Next.js reads those of `headers()`. */
async function kept(): Promise<(address: string) => boolean> {
  const { buildCustomRoute } = await import("next/dist/lib/build-custom-route" as string);
  const patterns = KEPT_PAGES.map((source) => new RegExp(buildCustomRoute("header", { source, headers: keptPageHeaders() }).regex, "i"));
  return (address) => patterns.some((p) => p.test(address));
}

describe("270.6 the pages made ahead of time stay in Netlify's cache from their first visit", () => {
  it("lists every one of them, in every language", async () => {
    const isKept = await kept();
    const ahead = ALL.filter((r) => /^export const revalidate = 300;$/m.test(r.text) && r.file.endsWith("page.tsx"));
    expect(ahead.length).toBe(KEPT_PAGES.length);
    expect(ahead.filter((r) => !isKept(r.address)).map((r) => r.file)).toEqual([]);
    for (const page of ["/docs/create-account", "/ar/docs/integrations", "/tr/solutions/fitness", "/compare/some-name", "/docs/searching"]) expect(isKept(page), page).toBe(true);
  });

  it("holds nothing else: no page made per request, no route handler, no picture", async () => {
    const isKept = await kept();
    const others = ALL.filter((r) => !(/^export const revalidate = 300;$/m.test(r.text) && r.file.endsWith("page.tsx")));
    expect(others.length).toBeGreaterThan(300);
    expect(others.filter((r) => isKept(r.address)).map((r) => r.file)).toEqual([]);
    // The documentation's search reads what was typed: a copy of one search would answer the next one.
    for (const page of ["/docs/search", "/docs/search/", "/ar/docs/search", "/tr/docs/search/", "/Docs/Search", "/", "/dashboard", "/docs/create-account/opengraph-image"]) expect(isKept(page), page).toBe(false);
    expect(KEPT_PAGES.filter((page) => CACHED_PAGES.includes(page))).toEqual([]);
  });

  it("makes a page again before answering once it's five minutes old, so none is answered as stale", async () => {
    expect(CACHE_SECONDS).toBe(300);
    // One second more: for the build's own pages Netlify's runtime reads "the same as `revalidate`" as "never".
    expect(nextConfig.expireTime).toBe(301);
    const rules = await nextConfig.headers!();
    for (const page of KEPT_PAGES) expect(rules.find((r) => r.source === page)?.headers, page).toEqual(keptPageHeaders());
  });

  it("is what Netlify's Next.js runtime passes on to its cache, for a page read or made again", async () => {
    const { setCacheControlHeaders } = await import("@netlify/plugin-nextjs/dist/run/headers.js" as string);
    const own = keptPageHeaders()[0]!;
    const told = (nextCache: string, method = "GET") => {
      // Next.js's own line for a page with that `revalidate` and that `expireTime`.
      const headers = new Headers({ "cache-control": `s-maxage=${CACHE_SECONDS}, stale-while-revalidate=1`, "x-nextjs-cache": nextCache, [own.key]: own.value });
      setCacheControlHeaders({ headers, status: 200 }, new Request("https://yallapp.com.tr/docs/integrations", { method }), {});
      return headers;
    };
    // What Next.js says of a page made again before the answer, one still fresh, and one made for the first time.
    for (const nextCache of ["REVALIDATED", "HIT", "MISS"]) {
      const headers = told(nextCache);
      expect(headers.get("netlify-cdn-cache-control"), nextCache).toBe("public, s-maxage=300, stale-while-revalidate=604800, durable");
      // Browsers keep none, as before.
      expect(headers.get("cache-control"), nextCache).toBe("public, max-age=0, must-revalidate");
      expect(headers.has("cdn-cache-control"), nextCache).toBe(false);
    }
    // Why `expireTime` is needed as well: of a stale answer it keeps nothing, whatever the header says.
    expect(told("STALE").get("netlify-cdn-cache-control")).toBe("public, max-age=0, must-revalidate, durable");
  });
});
