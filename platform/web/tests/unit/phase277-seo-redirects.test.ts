import { describe, expect, it } from "vitest";
import { MemoryStore } from "@/lib/data/memory";
import { cleanSitePath, findRedirect, followRedirect, redirectFromInput, redirectProblem, redirectRefusal, redirectTarget, splitLang } from "@/lib/seo-bot/redirect-rules";
import { clearSeoRedirectCache, seoRedirects } from "@/lib/seo-bot/redirects";
import type { SeoRedirect } from "@/lib/seo-bot/types";
import { NOW } from "./helpers";

const BASE = "https://yallapp.com.tr";
let next = 1;
const redirect = (patch: Partial<SeoRedirect> & Pick<SeoRedirect, "fromPath" | "toPath">): SeoRedirect => ({
  id: next++,
  lang: "all",
  code: 301,
  hits: 0,
  lastHitAt: null,
  note: null,
  createdAt: NOW,
  createdBy: "owner@yallapp.test",
  updatedAt: NOW,
  updatedBy: "owner@yallapp.test",
  ...patch,
});
const check = { allowed: (path: string) => !path.startsWith("/dashboard") && !path.startsWith("/admin"), live: (_lang: string, path: string) => ["/", "/pricing", "/contact"].includes(path) };

describe("277 SEO redirects: addresses", () => {
  it("reads a path or a full address of the site, without its query, # or trailing slash", () => {
    expect(cleanSitePath("old-page/")).toBe("/old-page");
    expect(cleanSitePath("https://www.yallapp.com.tr/ar/docs/old?x=1#top", BASE)).toBe("/ar/docs/old");
    expect(cleanSitePath("https://elsewhere.test/a", BASE)).toBeNull();
    expect(cleanSitePath("/a//b")).toBe("/a/b");
    expect(cleanSitePath("/%D8%AA%D8%B3%D8%B9%D9%8A%D8%B1")).toBe("/تسعير");
    expect(cleanSitePath("/a/../admin")).toBeNull();
    expect(cleanSitePath("/a b")).toBeNull();
    expect(cleanSitePath("   ")).toBeNull();
    expect(splitLang("/ar/old")).toEqual({ lang: "ar", path: "/old" });
    expect(splitLang("/tr")).toEqual({ lang: "tr", path: "/" });
    expect(splitLang("/en/old")).toEqual({ lang: "en", path: "/en/old" });
  });

  it("takes the language from a prefixed address, keeps the target in English and defaults to 301", () => {
    expect(redirectFromInput({ from: "/ar/old", to: "/ar/pricing", lang: "all", code: "", note: " " }, BASE)).toEqual({ fromPath: "/old", toPath: "/pricing", lang: "ar", code: 301, note: null });
    expect(redirectFromInput({ from: "/old", to: "/pricing", lang: "tr", code: "302", note: "Kampanya" }, BASE)).toEqual({ fromPath: "/old", toPath: "/pricing", lang: "tr", code: 302, note: "Kampanya" });
    expect(redirectFromInput({ from: "/old", to: "/pricing", lang: "xx", code: "999", note: "" }, BASE)).toMatchObject({ lang: "all", code: 301 });
    expect(redirectFromInput({ from: "", to: "/pricing", lang: "all", code: "301", note: "" }, BASE)).toBeNull();
  });
});

describe("277 SEO redirects: rules", () => {
  it("prefers a language's own redirect and sends each visitor to the page in their language", () => {
    const list = [redirect({ fromPath: "/old", toPath: "/pricing" }), redirect({ fromPath: "/old", toPath: "/contact", lang: "ar" })];
    expect(findRedirect(list, "ar", "/old")?.toPath).toBe("/contact");
    expect(findRedirect(list, "tr", "/old")?.toPath).toBe("/pricing");
    expect(findRedirect(list, "tr", "/older")).toBeNull();
    expect(redirectTarget(list[0]!, "tr")).toBe("/tr/pricing");
    expect(redirectTarget(list[0]!, "en")).toBe("/pricing");
  });

  it("finds chains and loops, in every language a redirect is for", () => {
    const a = redirect({ fromPath: "/a", toPath: "/b" });
    const b = redirect({ fromPath: "/b", toPath: "/c", lang: "ar" });
    expect(followRedirect([a, b], a)).toMatchObject({ loop: false, end: "/c", steps: ["/ar/a", "/ar/b", "/ar/c"] });
    expect(redirectProblem([a, b], a)?.kind).toBe("chain");
    expect(redirectProblem([a, b], b)).toBeNull();
    const back = redirect({ fromPath: "/c", toPath: "/a" });
    expect(redirectProblem([a, b, back], back)?.kind).toBe("loop");
    expect(redirectProblem([], redirect({ fromPath: "/x", toPath: "/x" }))?.kind).toBe("self");
  });

  it("refuses a redirect to itself, from a live page, round in a circle, taken already or outside the public site", () => {
    const list = [redirect({ fromPath: "/a", toPath: "/b" }), redirect({ fromPath: "/old", toPath: "/pricing", lang: "ar" })];
    const candidate = (patch: Partial<SeoRedirect>) => ({ id: 0, fromPath: "/new", toPath: "/pricing", lang: "all" as const, code: 301 as const, note: null, ...patch });
    expect(redirectRefusal(list, candidate({}), check)).toBeNull();
    expect(redirectRefusal(list, candidate({ toPath: "/new" }), check)).toBe("self");
    expect(redirectRefusal(list, candidate({ fromPath: "/contact" }), check)).toBe("live");
    expect(redirectRefusal(list, candidate({ fromPath: "/b", toPath: "/a" }), check)).toBe("loop");
    expect(redirectRefusal(list, candidate({ fromPath: "/old", lang: "ar" }), check)).toBe("taken");
    // The same address for every language beside one language's: both may be there.
    expect(redirectRefusal(list, candidate({ fromPath: "/old" }), check)).toBeNull();
    expect(redirectRefusal(list, candidate({ toPath: "/dashboard/apps" }), check)).toBe("invalid");
    expect(redirectRefusal(list, candidate({ fromPath: "/" }), check)).toBe("invalid");
    // Saving a redirect again (same id) isn't a clash with itself.
    expect(redirectRefusal(list, { ...list[1]!, toPath: "/contact" }, check)).toBeNull();
  });
});

describe("277 SEO redirects on the website", () => {
  it("reads every redirect once a minute and never waits long for a slow database", async () => {
    clearSeoRedirectCache();
    const store = new MemoryStore();
    await store.saveSeoRedirect(redirect({ id: 0, fromPath: "/old", toPath: "/pricing" }));
    expect((await seoRedirects({ store: async () => store, now: 1_000 }))?.map((r) => r.fromPath)).toEqual(["/old"]);
    await store.saveSeoRedirect(redirect({ id: 0, fromPath: "/older", toPath: "/pricing" }));
    expect(await seoRedirects({ store: async () => store, now: 30_000 })).toHaveLength(1);
    expect(await seoRedirects({ store: async () => store, now: 120_000 })).toHaveLength(2);
    // Down: the stale copy.
    expect(await seoRedirects({ store: async () => Promise.reject(new Error("down")), now: 300_000 })).toHaveLength(2);
    clearSeoRedirectCache();
    const started = Date.now();
    expect(await seoRedirects({ store: () => new Promise(() => undefined), waitMs: 20 })).toBeNull();
    expect(Date.now() - started).toBeLessThan(500);
    clearSeoRedirectCache();
  });
});
