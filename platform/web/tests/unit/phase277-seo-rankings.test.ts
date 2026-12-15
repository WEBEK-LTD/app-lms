import { describe, expect, it } from "vitest";
import { MemoryStore } from "@/lib/data/memory";
import { encryptionKey } from "@/lib/env";
import { encryptSetting } from "@/lib/settings/platform";
import { stepSeoBot, type SeoBotDeps } from "@/lib/seo-bot/bot";
import { addDays, dailySeries, dayOf, FIRST_DAYS, pagesForQueries, rankMoves, RECENT_DAYS, searchByDay, sumByQuery } from "@/lib/seo-bot/rankings";
import { saveGscSetting, saveSeoBotSetting, seoBotSetting } from "@/lib/seo-bot/settings";
import type { SeoRankDay } from "@/lib/seo-bot/types";
import { NOW } from "./helpers";
import { seoPage } from "./seo-bot-helpers";

const BASE = "https://yallapp.com.tr";
const day = (patch: Partial<SeoRankDay>): SeoRankDay => ({ day: "2031-03-10", query: "app builder", path: "/", lang: "en", clicks: 1, impressions: 10, position: 10, ...patch });

/** Two weeks of one query on two pages, and one that fell. */
function twoWeeks(): SeoRankDay[] {
  const rows: SeoRankDay[] = [];
  for (let i = 0; i < 14; i++) {
    const d = addDays("2031-03-01", i);
    const thisWeek = i >= 7;
    rows.push(day({ day: d, query: "restaurant app", path: "/solutions/restaurant", position: thisWeek ? 4 : 9, impressions: 30, clicks: thisWeek ? 3 : 1 }));
    rows.push(day({ day: d, query: "restaurant app", path: "/pricing", position: 30, impressions: 2, clicks: 0 }));
    rows.push(day({ day: d, query: "تطبيق متجر", lang: "ar", path: "/solutions/store", position: thisWeek ? 12 : 6, impressions: 20 }));
    rows.push(day({ day: d, query: "tiny", path: "/docs/x", position: thisWeek ? 1 : 50, impressions: i % 3 === 0 ? 1 : 0 }));
    rows.push(day({ day: d, query: "", path: "", clicks: 10 + i, impressions: 400, position: 14 }));
  }
  return rows;
}

describe("277 SEO rankings: over time", () => {
  it("sums a query on a page over days, its position weighted by impressions", () => {
    const sums = sumByQuery([day({ position: 2, impressions: 30 }), day({ day: "2031-03-11", position: 10, impressions: 10 }), day({ query: "", path: "" })]);
    expect(sums).toEqual([{ query: "app builder", path: "/", lang: "en", clicks: 2, impressions: 40, position: 4 }]);
  });

  it("finds the week's winners and losers, leaving out searches seen too little", () => {
    const moves = rankMoves(twoWeeks());
    expect(moves.to).toBe("2031-03-14");
    expect(moves.winners).toEqual([{ query: "restaurant app", path: "/solutions/restaurant", lang: "en", before: 9, after: 4, clicks: 21, impressions: 210 }]);
    expect(moves.losers.map((m) => [m.query, m.before, m.after])).toEqual([["تطبيق متجر", 6, 12]]);
    expect(rankMoves([])).toEqual({ winners: [], losers: [], to: null });
  });

  it("knows which page ranks for each search and which others show for it too", () => {
    const pages = pagesForQueries(twoWeeks());
    const restaurant = pages.find((p) => p.query === "restaurant app")!;
    expect(restaurant.path).toBe("/solutions/restaurant");
    expect(restaurant.others.map((o) => o.path)).toEqual(["/pricing"]);
    expect(pages[0]!.query).toBe("restaurant app");
  });

  it("lays the site's days out with a gap for a day without data", () => {
    const totals = twoWeeks().filter((r) => !r.query && r.day !== "2031-03-03");
    const series = dailySeries(totals, "2031-03-01", "2031-03-04");
    expect(series.days).toEqual(["2031-03-01", "2031-03-02", "2031-03-03", "2031-03-04"]);
    expect(series.clicks).toEqual([10, 11, null, 13]);
  });

  it("reads Search Console by day: the queries on our pages and the site's whole days", async () => {
    const bodies: Record<string, unknown>[] = [];
    const rows = await searchByDay("token-test", "sc-domain:yallapp.com.tr", BASE, "2031-03-01", "2031-03-02", async (_url, init) => {
      const body = JSON.parse(String(init?.body)) as { dimensions: string[] };
      bodies.push(body);
      if (body.dimensions.length === 1) return Response.json({ rows: [{ keys: ["2031-03-01"], clicks: 12, impressions: 500, position: 13.27 }] });
      return Response.json({
        rows: [
          { keys: ["2031-03-01", "Uygulama yapma ", `${BASE}/tr/solutions/store`], clicks: 2, impressions: 40, position: 7.04 },
          { keys: ["2031-03-01", "uygulama yapma", `${BASE}/tr/solutions/store/`], clicks: 1, impressions: 10, position: 12 },
          { keys: ["2031-03-01", "elsewhere", "https://other.test/x"], clicks: 1, impressions: 1, position: 1 },
          { keys: ["bad-day", "x", `${BASE}/`], clicks: 1, impressions: 1, position: 1 },
        ],
      });
    });
    expect(bodies.map((b) => b.dimensions)).toEqual([["date", "query", "page"], ["date"]]);
    expect(rows).toEqual([
      { day: "2031-03-01", query: "Uygulama yapma", path: "/solutions/store", lang: "tr", clicks: 2, impressions: 40, position: 7 },
      { day: "2031-03-01", query: "uygulama yapma", path: "/solutions/store", lang: "tr", clicks: 1, impressions: 10, position: 12 },
      { day: "2031-03-01", query: "", path: "", lang: "en", clicks: 12, impressions: 500, position: 13.3 },
    ]);
  });
});

describe("277 SEO rankings: the bot's step", () => {
  it("keeps 90 days the first time, then the latest days each run, and does nothing without Search Console", async () => {
    const store = new MemoryStore();
    let now = NOW;
    const asked: { startDate: string; endDate: string }[] = [];
    const facts = [seoPage({ path: "/solutions/restaurant" })];
    const deps: SeoBotDeps = {
      store,
      now: () => now,
      base: BASE,
      pages: async () => facts.map((f) => ({ lang: f.lang, path: f.path, url: f.url, priority: f.priority })),
      facts: async () => facts[0]!,
      encryptionKey,
      env: { SEARCH_CONSOLE_CLIENT_ID: "client-id.test", SEARCH_CONSOLE_CLIENT_SECRET: "client-secret-test" },
      fetcher: async () => new Response("", { status: 404 }),
      googleFetch: async (url, init) => {
        if (url === "https://oauth2.googleapis.com/token") return Response.json({ access_token: "access-token-test" });
        const body = JSON.parse(String(init?.body)) as { startDate: string; endDate: string; dimensions: string[] };
        if (body.dimensions.includes("date")) asked.push({ startDate: body.startDate, endDate: body.endDate });
        if (body.dimensions.length === 1) return Response.json({ rows: [{ keys: [body.endDate], clicks: 5, impressions: 90, position: 11 }] });
        if (body.dimensions.includes("date")) return Response.json({ rows: [{ keys: [body.endDate, "food ordering app", `${BASE}/solutions/restaurant`], clicks: 4, impressions: 80, position: 8.4 }] });
        return Response.json({ rows: [] });
      },
      revalidate: () => undefined,
      sleep: async () => undefined,
    };
    await saveSeoBotSetting(store, { ...(await seoBotSetting(store)), pageBudget: 0 }, "owner@yallapp.test", NOW);
    // Not connected: nothing asked.
    await stepSeoBot(deps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    expect(asked).toEqual([]);

    await saveGscSetting(
      store,
      { refreshTokenEncrypted: encryptSetting("seoGsc", "refresh-token-test", encryptionKey()), property: "sc-domain:yallapp.com.tr", connectedBy: "owner@yallapp.test", connectedAt: NOW.toISOString(), lastError: null },
      "owner@yallapp.test",
      NOW,
    );
    now = new Date(NOW.getTime() + 2 * 86_400_000);
    await stepSeoBot(deps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    const today = dayOf(now);
    expect(asked.slice(-2)).toEqual([
      { startDate: addDays(today, -FIRST_DAYS), endDate: today },
      { startDate: addDays(today, -FIRST_DAYS), endDate: today },
    ]);
    expect(await store.listSeoRankDays({ from: addDays(today, -1), to: today, limit: 10 })).toEqual([{ day: today, query: "food ordering app", path: "/solutions/restaurant", lang: "en", clicks: 4, impressions: 80, position: 8.4 }]);
    expect(await store.listSeoRankDays({ from: addDays(today, -1), to: today, totals: true, limit: 10 })).toEqual([{ day: today, query: "", path: "", lang: "en", clicks: 5, impressions: 90, position: 11 }]);

    now = new Date(now.getTime() + 86_400_000);
    await stepSeoBot(deps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    expect(asked.at(-1)).toEqual({ startDate: addDays(dayOf(now), -RECENT_DAYS), endDate: dayOf(now) });
  });
});
