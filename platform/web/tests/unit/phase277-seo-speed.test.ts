import { describe, expect, it } from "vitest";
import { MemoryStore } from "@/lib/data/memory";
import { stepSeoBot, type SeoBotDeps } from "@/lib/seo-bot/bot";
import { saveSeoBotSetting, seoBotSetting } from "@/lib/seo-bot/settings";
import { checkPageSpeed, PAGESPEED_API, parsePageSpeed, rate, shownVitals, speedCheckable, speedDue, SPEED_AGAIN_MS } from "@/lib/seo-bot/speed";
import type { SeoSpeed } from "@/lib/seo-bot/types";
import { NOW } from "./helpers";
import { seoPage } from "./seo-bot-helpers";

const BASE = "https://yallapp.com.tr";

/** A PageSpeed Insights answer, as Google gives it (the parts read). */
const answer = (field: "page" | "origin" | "none" = "page") => ({
  lighthouseResult: {
    categories: { performance: { score: 0.63 } },
    audits: {
      "largest-contentful-paint": { numericValue: 4211.4 },
      "cumulative-layout-shift": { numericValue: 0.08712 },
      "total-blocking-time": { numericValue: 352.2 },
      "first-contentful-paint": { numericValue: 1620.9 },
    },
  },
  ...(field === "page"
    ? { loadingExperience: { metrics: { LARGEST_CONTENTFUL_PAINT_MS: { percentile: 2380 }, CUMULATIVE_LAYOUT_SHIFT_SCORE: { percentile: 7 }, INTERACTION_TO_NEXT_PAINT: { percentile: 168 } } } }
    : field === "origin"
      ? { loadingExperience: { origin_fallback: true, metrics: { LARGEST_CONTENTFUL_PAINT_MS: { percentile: 2900 } } }, originLoadingExperience: { metrics: { LARGEST_CONTENTFUL_PAINT_MS: { percentile: 2900 }, INTERACTION_TO_NEXT_PAINT: { percentile: 240 } } } }
      : {}),
});

const row = (patch: Partial<SeoSpeed>): SeoSpeed => ({ path: "/", lang: "en", strategy: "mobile", checkedAt: NOW, score: 80, labLcpMs: 2000, labCls: 0.01, labTbtMs: 100, labFcpMs: 900, fieldLcpMs: null, fieldCls: null, fieldInpMs: null, fieldSource: null, error: null, ...patch });

describe("277 SEO speed: PageSpeed Insights", () => {
  it("reads the score, the lab figures and real visits' Core Web Vitals, the page's or else the site's", () => {
    expect(parsePageSpeed(answer("page"))).toEqual({ score: 63, labLcpMs: 4211, labCls: 0.087, labTbtMs: 352, labFcpMs: 1621, fieldLcpMs: 2380, fieldCls: 0.07, fieldInpMs: 168, fieldSource: "page" });
    expect(parsePageSpeed(answer("origin"))).toMatchObject({ fieldLcpMs: 2900, fieldInpMs: 240, fieldCls: null, fieldSource: "origin" });
    expect(parsePageSpeed(answer("none"))).toMatchObject({ score: 63, fieldLcpMs: null, fieldSource: null });
    expect(parsePageSpeed(null)).toMatchObject({ score: null, labLcpMs: null });
    // Real visits come first when there are some.
    expect(shownVitals(row({ fieldSource: "page", fieldLcpMs: 2380, fieldCls: 0.07 }))).toEqual({ lcpMs: 2380, cls: 0.07, inpMs: null, field: true });
    expect(shownVitals(row({}))).toEqual({ lcpMs: 2000, cls: 0.01, inpMs: null, field: false });
  });

  it("rates the figures in Google's bands", () => {
    expect([rate("score", 95), rate("score", 70), rate("score", 30), rate("score", null)]).toEqual(["good", "improve", "poor", null]);
    expect([rate("lcp", 2500), rate("lcp", 4000), rate("lcp", 4001)]).toEqual(["good", "improve", "poor"]);
    expect([rate("cls", 0.1), rate("cls", 0.2), rate("cls", 0.3)]).toEqual(["good", "improve", "poor"]);
    expect([rate("inp", 200), rate("inp", 500), rate("inp", 501)]).toEqual(["good", "improve", "poor"]);
  });

  it("asks for the page on phones or computers, with the key when there is one, and keeps a failure as the check's error", async () => {
    const asked: string[] = [];
    const page = { path: "/pricing", lang: "ar" as const, url: `${BASE}/ar/pricing` };
    const ok = await checkPageSpeed(
      async (url) => {
        asked.push(url);
        return Response.json(answer());
      },
      page,
      "desktop",
      { key: "key-test", timeoutMs: 1000, now: NOW },
    );
    expect(ok).toMatchObject({ path: "/pricing", lang: "ar", strategy: "desktop", score: 63, error: null, checkedAt: NOW });
    const url = new URL(asked[0]!);
    expect(`${url.origin}${url.pathname}`).toBe(PAGESPEED_API);
    expect(Object.fromEntries(url.searchParams)).toEqual({ url: `${BASE}/ar/pricing`, strategy: "desktop", category: "performance", key: "key-test" });
    const quota = await checkPageSpeed(async () => Response.json({ error: { message: "Quota exceeded" } }, { status: 429 }), page, "mobile", { timeoutMs: 1000, now: NOW });
    expect(quota).toMatchObject({ score: null, error: expect.stringContaining("quota") });
    const down = await checkPageSpeed(async () => Promise.reject(new TypeError("fetch failed")), page, "mobile", { timeoutMs: 1000, now: NOW });
    expect(down.error).toBe("PageSpeed Insights couldn't be reached");
    expect(speedCheckable(BASE)).toBe(true);
    expect(speedCheckable("http://localhost:3000")).toBe(false);
    expect(speedCheckable("https://yallapp.test")).toBe(false);
  });

  it("checks pages never checked first (the home pages, then by priority), then those a week old", () => {
    const pages = [
      { path: "/docs/a", lang: "en" as const, priority: 0.4 },
      { path: "/", lang: "ar" as const, priority: 1 },
      { path: "/pricing", lang: "en" as const, priority: 0.9 },
      { path: "/", lang: "en" as const, priority: 1 },
    ];
    expect(speedDue(pages, [], NOW, 3).map((p) => `${p.lang}:${p.path}`)).toEqual(["en:/", "ar:/", "en:/pricing"]);
    const old = new Date(NOW.getTime() - SPEED_AGAIN_MS);
    const recent = new Date(NOW.getTime() - 86_400_000);
    const checked = [
      row({ path: "/", lang: "en", checkedAt: old }),
      row({ path: "/", lang: "en", strategy: "desktop", checkedAt: old }),
      row({ path: "/", lang: "ar", checkedAt: recent }),
      row({ path: "/", lang: "ar", strategy: "desktop", checkedAt: recent }),
      // Only one of its two checks: not done yet.
      row({ path: "/pricing", lang: "en", checkedAt: recent }),
    ];
    expect(speedDue(pages, checked, NOW, 5).map((p) => `${p.lang}:${p.path}`)).toEqual(["en:/pricing", "en:/docs/a", "en:/"]);
    expect(speedDue(pages, checked, NOW, 0)).toEqual([]);
  });
});

describe("277 SEO speed: the bot's step", () => {
  it("checks a few pages each run on phones and computers and keeps them with their date", async () => {
    const store = new MemoryStore();
    const facts = [seoPage({ path: "/", priority: 1, url: BASE }), seoPage({ path: "/pricing", priority: 0.9 }), seoPage({ path: "/docs/a", priority: 0.4 })];
    const asked: string[] = [];
    const deps: SeoBotDeps = {
      store,
      now: () => NOW,
      base: BASE,
      pages: async () => facts.map((f) => ({ lang: f.lang, path: f.path, url: f.url, priority: f.priority })),
      facts: async (_store, page) => facts.find((f) => f.path === page.path) ?? null,
      env: { PAGESPEED_API_KEY: "key-test" },
      fetcher: async () => new Response("", { status: 404 }),
      googleFetch: async () => new Response("", { status: 404 }),
      revalidate: () => undefined,
      sleep: async () => undefined,
      speedFetch: async (url) => {
        asked.push(url);
        return Response.json(answer());
      },
    };
    await saveSeoBotSetting(store, { ...(await seoBotSetting(store)), speedPages: 2, pageBudget: 0 }, "owner@yallapp.test", NOW);
    const step = await stepSeoBot(deps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    expect(step.run?.status).toBe("done");
    expect(step.run?.summary.speedChecked).toBe(2);
    expect(asked).toHaveLength(4);
    expect(asked.every((u) => new URL(u).searchParams.get("key") === "key-test")).toBe(true);
    const kept = await store.listSeoSpeed();
    expect(kept.map((r) => `${r.path}:${r.strategy}`).sort()).toEqual(["/:desktop", "/:mobile", "/pricing:desktop", "/pricing:mobile"]);
    expect(kept.every((r) => r.score === 63 && r.checkedAt.getTime() === NOW.getTime())).toBe(true);

    // A local address is never sent to Google.
    const local = new MemoryStore();
    const none: string[] = [];
    await stepSeoBot({ ...deps, store: local, base: "http://localhost:3210", speedFetch: async (url) => (none.push(url), Response.json(answer())) }, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    expect(none).toEqual([]);
  });
});
