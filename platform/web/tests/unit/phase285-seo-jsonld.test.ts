import { describe, expect, it } from "vitest";
import { MemoryStore } from "@/lib/data/memory";
import { pageFacts, sitemapPages } from "@/lib/seo-bot/pages";
import { textLength } from "@/lib/seo-bot/text";
import { SEARCH_TITLES } from "@/lib/search-titles";
import { runAudit } from "@/lib/seo-bot/audit";
import { NOW } from "./helpers";

const BASE = "https://yallapp.com.tr";
// 285 These pages render a breadcrumb (JSON-LD) on the live site, yet the audit called it missing on all 21 of them.
const PATHS = ["/solutions", "/docs", "/developers", "/terms", "/privacy", "/refund", "/delete-account"];

describe("285 Structured data in the SEO audit", () => {
  it("counts the breadcrumb these pages carry, in every language", async () => {
    const store = new MemoryStore();
    for (const lang of ["en", "ar", "tr"] as const) {
      for (const path of PATHS) {
        const url = `${BASE}${lang === "en" ? "" : `/${lang}`}${path}`;
        const facts = await pageFacts(store, { lang, path, url, priority: 0.5 }, NOW);
        expect(facts, `${lang}${path}`).toMatchObject({ path, lang, jsonLd: true });
        const audit = runAudit([facts!], NOW);
        expect(audit.issues.filter((i) => i.type === "jsonld_missing"), `${lang}${path}`).toEqual([]);
      }
    }
  });
});

describe("285 Search titles long enough", () => {
  it("are 20 to 50 characters before \" · Yallapp\", and no two the same in a language", () => {
    const seen = new Map<string, string>();
    for (const [path, byLang] of Object.entries(SEARCH_TITLES)) {
      for (const [lang, title] of Object.entries(byLang)) {
        expect(textLength(title!), `${lang}${path}`).toBeGreaterThanOrEqual(20);
        expect(textLength(title!), `${lang}${path}`).toBeLessThanOrEqual(50);
        const key = `${lang}:${title!.toLowerCase()}`;
        expect(seen.get(key), `${lang}${path}`).toBeUndefined();
        seen.set(key, path);
      }
    }
  });

  it("leave no page of the site with a title too short or (299.1) too long, and add no other title issue", async () => {
    const store = new MemoryStore();
    const facts = [];
    for (const page of await sitemapPages(store, BASE, NOW)) {
      const f = await pageFacts(store, page, NOW);
      if (f) facts.push(f);
    }
    const issues = runAudit(facts, NOW).issues;
    expect(issues.filter((i) => i.type === "title_short").map((i) => `${i.lang}${i.path}`)).toEqual([]);
    // 299.1 A title too long is cut by the SEO bot at a word, which can leave half a sentence ("kendi mobil uygulamanızı").
    expect(issues.filter((i) => i.type === "title_long").map((i) => `${i.lang}${i.path}`)).toEqual([]);
    expect(issues.filter((i) => i.type === "title_duplicate").map((i) => `${i.lang}${i.path}`)).toEqual([]);
    // A search title is what the page's <title> says.
    const team = facts.find((f) => f.lang === "ar" && f.path === "/docs/team")!;
    expect(team.title).toBe("فريقك: دعوة زملائك وتحديد صلاحياتهم · Yallapp");
  }, 300_000);
});

describe("285 the cached pages keep a copy per search and filter", () => {
  it("keys Netlify's cache on every address part the market, pricing and demo pages read", async () => {
    const { CACHE_VARY_QUERY, FRESH_QUERY, pageVaryHeaders } = await import("@/lib/geo-vary");
    const { isFiltered } = await import("@/site/templates-sections");
    for (const key of ["q", "kind", "price", "sort", "designer"]) {
      expect(isFiltered({ [key]: "x" }), key).toBe(true);
      expect(CACHE_VARY_QUERY, key).toContain(key);
    }
    for (const key of ["period", "demo", "download"]) expect(CACHE_VARY_QUERY, key).toContain(key);
    expect(pageVaryHeaders()[0]!.value.startsWith(`query=${[...CACHE_VARY_QUERY, FRESH_QUERY].join("|")},`)).toBe(true);
  });

  it("Netlify's Next.js runtime keeps those parts in the key it sends", async () => {
    const { setVaryHeaders } = await import("@netlify/plugin-nextjs/dist/run/headers.js" as string);
    const { pageVaryHeaders } = await import("@/lib/geo-vary");
    const headers = new Headers({ "netlify-vary": pageVaryHeaders()[0]!.value });
    setVaryHeaders(headers, new Request("https://yallapp.com.tr/templates?q=menu"), { basePath: "" });
    const query = headers.get("netlify-vary")!.split(",").find((d) => d.startsWith("query="))!;
    expect(query.split("=")[1]!.split("|")).toEqual(expect.arrayContaining(["_rsc", "q", "kind", "price", "sort", "designer"]));
  });
});
