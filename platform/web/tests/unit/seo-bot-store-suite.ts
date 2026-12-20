import { randomUUID } from "node:crypto";
import { expect, it } from "vitest";
import type { DataStore } from "@/lib/data/store";
import type { SeoChange, SeoOverride, SeoRankDay, SeoRedirect, SeoRun, SeoSpeed, SeoWeeklyReport } from "@/lib/seo-bot/types";
import { NOW } from "./helpers";

/** 269 Admin › SEO's storage, the same on every store (MemoryStore, and MySQL or MariaDB with migration 0192; 277 and 0194). */
export function seoBotStoreSuite(store: () => DataStore) {
  const unique = () => `/test-${randomUUID().slice(0, 8)}`;
  const override = (patch: Partial<SeoOverride> = {}): SeoOverride => ({
    path: unique(),
    lang: "ar",
    title: "تطبيق لمتجرك · Yallapp",
    description: null,
    ogTitle: null,
    ogDescription: null,
    source: "bot",
    updatedAt: NOW,
    updatedBy: "SEO bot",
    ogImage: null,
    locked: false,
    noindex: false,
    noSitemap: false,
    focusKeyword: null,
    ...patch,
  });
  const change = (patch: Partial<Omit<SeoChange, "id">> = {}): Omit<SeoChange, "id"> => ({
    runId: randomUUID(),
    path: unique(),
    lang: "tr",
    field: "title",
    beforeValue: null,
    afterValue: "Mağazanız için uygulama · Yallapp",
    beforeText: "Uygulama · Yallapp",
    afterText: "Mağazanız için uygulama · Yallapp",
    reason: "title_short",
    keyword: "mağaza uygulaması",
    createdAt: NOW,
    createdBy: "SEO bot",
    undoneAt: null,
    undoneBy: null,
    ...patch,
  });
  const run = (patch: Partial<SeoRun> = {}): SeoRun => ({
    id: randomUUID(),
    trigger: "schedule",
    startedBy: "SEO bot",
    startedAt: NOW,
    finishedAt: null,
    status: "running",
    stage: "audit",
    summary: { pages: 0, issues: 0, scoreBefore: null, scoreAfter: null, changes: 0, competitorPages: 0, gscRows: 0, paused: false, notes: [] },
    facts: null,
    audit: null,
    keywords: null,
    links: null,
    progress: { factsDone: 3 },
    ...patch,
  });

  it("keeps a page's override per language, in Arabic and Turkish letters, and replaces and deletes it", async () => {
    const s = store();
    const ar = override();
    const tr = override({ path: ar.path, lang: "tr", title: "Mağaza uygulaması · Yallapp", description: "Şık, hızlı ve güvenli: İstanbul'daki mağazanız için uygulama." });
    await s.saveSeoOverride(ar);
    await s.saveSeoOverride(tr);
    expect(await s.getSeoOverride(ar.path, "ar")).toEqual(ar);
    expect(await s.getSeoOverride(ar.path, "tr")).toEqual(tr);
    expect(await s.getSeoOverride(ar.path, "en")).toBeNull();
    expect((await s.listSeoOverrides()).filter((o) => o.path === ar.path)).toEqual([ar, tr]);
    const later = new Date(NOW.getTime() + 60_000);
    await s.saveSeoOverride({ ...ar, description: "وصف جديد للصفحة", updatedAt: later });
    expect(await s.getSeoOverride(ar.path, "ar")).toMatchObject({ title: ar.title, description: "وصف جديد للصفحة", updatedAt: later });
    expect(await s.deleteSeoOverride(ar.path, "ar")).toBe(true);
    expect(await s.deleteSeoOverride(ar.path, "ar")).toBe(false);
    expect(await s.getSeoOverride(ar.path, "ar")).toBeNull();
    expect(await s.getSeoOverride(ar.path, "tr")).toEqual(tr);
  });

  it("logs changes newest first, by page, field and run, and marks one undone only once", async () => {
    const s = store();
    const path = unique();
    const runId = randomUUID();
    const first = await s.addSeoChange(change({ path, runId, createdAt: new Date(NOW.getTime() - 60_000) }));
    const second = await s.addSeoChange(change({ path, runId, field: "description", beforeValue: "قديم", afterValue: "جديد", beforeText: "قديم", afterText: "جديد", lang: "ar", reason: "desc_long", keyword: null }));
    expect(first.id).toBeGreaterThan(0);
    expect(second.id).not.toBe(first.id);
    expect(await s.getSeoChange(first.id)).toEqual(first);
    const byPath = await s.listSeoChanges({ path, offset: 0, limit: 10 });
    expect(byPath.total).toBe(2);
    expect(byPath.items.map((c) => c.id)).toEqual([second.id, first.id]);
    expect((await s.listSeoChanges({ path, lang: "tr", field: "title", offset: 0, limit: 10 })).items.map((c) => c.id)).toEqual([first.id]);
    expect((await s.listSeoChanges({ runId, offset: 1, limit: 10 })).items.map((c) => c.id)).toEqual([first.id]);
    const at = new Date(NOW.getTime() + 120_000);
    expect(await s.markSeoChangeUndone(first.id, "admin@yallapp.test", at)).toBe(true);
    expect(await s.markSeoChangeUndone(first.id, "other@yallapp.test", at)).toBe(false);
    expect(await s.getSeoChange(first.id)).toMatchObject({ undoneAt: at, undoneBy: "admin@yallapp.test" });
    expect(await s.markSeoChangeUndone(first.id + 1_000_000, "admin@yallapp.test", at)).toBe(false);
    expect(await s.getSeoChange(first.id + 1_000_000)).toBeNull();
  });

  it("keeps runs with their parts, lists them without, finds the latest with an audit, and clears old ones", async () => {
    const s = store();
    // A test database keeps runs from earlier test runs; start without them.
    await s.deleteSeoRunsBefore(new Date("2100-01-01T00:00:00Z"), 0);
    const base = new Date("2030-01-01T00:00:00Z").getTime();
    const old = run({ startedAt: new Date(base), status: "done", stage: "done", audit: { at: new Date(base).toISOString(), score: 71, pages: 3, issues: [{ type: "title_long", path: "/pricing", lang: "ar", detail: "72 characters" }], counts: { title_long: 1 } } });
    const newer = run({ startedAt: new Date(base + 3_600_000) });
    await s.saveSeoRun(old);
    await s.saveSeoRun(newer);
    expect(await s.getSeoRun(old.id)).toEqual(old);
    const listed = await s.listSeoRuns(2);
    expect(listed.map((r) => r.id)).toEqual([newer.id, old.id]);
    expect(listed[0]).not.toHaveProperty("facts");
    expect(listed[0]).not.toHaveProperty("audit");
    expect(listed[1]!.summary).toEqual(old.summary);
    expect((await s.latestSeoRunWith("any"))?.id).toBe(newer.id);
    expect((await s.latestSeoRunWith("audit"))?.id).toBe(old.id);
    expect((await s.latestSeoRunWith("audit"))?.audit?.issues[0]).toEqual({ type: "title_long", path: "/pricing", lang: "ar", detail: "72 characters" });
    const finished = { ...newer, status: "done" as const, stage: "done" as const, finishedAt: new Date(base + 3_700_000), progress: null, summary: { ...newer.summary, changes: 4, notes: ["Paused: nothing was changed."] } };
    await s.saveSeoRun(finished);
    expect(await s.getSeoRun(newer.id)).toEqual(finished);
    expect(await s.deleteSeoRunsBefore(new Date(base + 7_200_000), 1)).toBeGreaterThanOrEqual(1);
    expect(await s.getSeoRun(old.id)).toBeNull();
    expect(await s.getSeoRun(newer.id)).toEqual(finished);
  });

  it("277 keeps an override's share image, lock and indexing switches", async () => {
    const s = store();
    const o = override({ ogImage: "https://cdn.yallapp.test/share.png", locked: true, noindex: true, noSitemap: true, source: "team" });
    await s.saveSeoOverride(o);
    expect(await s.getSeoOverride(o.path, "ar")).toEqual(o);
    await s.saveSeoOverride({ ...o, ogImage: null, locked: false, noindex: false });
    expect(await s.getSeoOverride(o.path, "ar")).toMatchObject({ ogImage: null, locked: false, noindex: false, noSitemap: true });
    await s.deleteSeoOverride(o.path, "ar");
  });

  it("277 keeps a run's link check and finds the latest run with one", async () => {
    const s = store();
    await s.deleteSeoRunsBefore(new Date("2100-01-01T00:00:00Z"), 0);
    const links = { at: NOW.toISOString(), pagesRead: 2, pagesFailed: [], broken: [{ target: "/ar/docs/old", status: 404, from: ["https://yallapp.test/ar/docs"], pages: 1 }], orphans: [], inbound: { "ar:/docs": 3 }, redirects: [] };
    const withLinks = run({ startedAt: new Date("2031-01-01T00:00:00Z"), links });
    const later = run({ startedAt: new Date("2031-01-02T00:00:00Z") });
    await s.saveSeoRun(withLinks);
    await s.saveSeoRun(later);
    expect((await s.latestSeoRunWith("links"))?.links).toEqual(links);
    expect((await s.listSeoRuns(5))[1]).not.toHaveProperty("links");
    await s.deleteSeoRunsBefore(new Date("2100-01-01T00:00:00Z"), 0);
  });

  it("277 keeps redirects, one per address and language, and counts their hits", async () => {
    const s = store();
    const from = unique();
    const redirect = (patch: Partial<SeoRedirect> = {}): SeoRedirect => ({ id: 0, fromPath: from, lang: "all", toPath: "/pricing", code: 301, hits: 0, lastHitAt: null, note: "Eski fiyat sayfası", createdAt: NOW, createdBy: "admin@yallapp.test", updatedAt: NOW, updatedBy: "admin@yallapp.test", ...patch });
    const all = (await s.saveSeoRedirect(redirect()))!;
    expect(all.id).toBeGreaterThan(0);
    const ar = (await s.saveSeoRedirect(redirect({ lang: "ar", toPath: "/contact", code: 302, note: null })))!;
    expect(ar.id).not.toBe(all.id);
    expect(await s.saveSeoRedirect(redirect({ toPath: "/features" }))).toBeNull();
    expect(await s.getSeoRedirect(all.id)).toEqual(all);
    expect((await s.listSeoRedirects()).filter((r) => r.fromPath === from).map((r) => r.id)).toEqual([all.id, ar.id]);
    const changed = await s.saveSeoRedirect({ ...all, toPath: "/features", updatedAt: new Date(NOW.getTime() + 1000) });
    expect(changed).toMatchObject({ id: all.id, toPath: "/features" });
    expect(await s.saveSeoRedirect({ ...ar, lang: "all" })).toBeNull();
    expect(await s.saveSeoRedirect({ ...ar, id: ar.id + 1_000_000, fromPath: unique() })).toBeNull();
    const hit = new Date(NOW.getTime() + 5000);
    await s.addSeoRedirectHits(all.id, 3, hit);
    await s.addSeoRedirectHits(all.id, 1, hit);
    expect(await s.getSeoRedirect(all.id)).toMatchObject({ hits: 4, lastHitAt: hit });
    expect(await s.deleteSeoRedirect(all.id)).toBe(true);
    expect(await s.deleteSeoRedirect(all.id)).toBe(false);
    expect(await s.getSeoRedirect(all.id)).toBeNull();
    await s.deleteSeoRedirect(ar.id);
  });

  it("277 keeps one speed check a page, language and strategy", async () => {
    const s = store();
    const path = unique();
    const speed = (patch: Partial<SeoSpeed> = {}): SeoSpeed => ({ path, lang: "tr", strategy: "mobile", checkedAt: NOW, score: 72, labLcpMs: 3100, labCls: 0.04, labTbtMs: 180, labFcpMs: 1400, fieldLcpMs: null, fieldCls: null, fieldInpMs: null, fieldSource: null, error: null, ...patch });
    await s.saveSeoSpeed(speed());
    await s.saveSeoSpeed(speed({ strategy: "desktop", score: 96, labCls: 0.012 }));
    const later = speed({ checkedAt: new Date(NOW.getTime() + 60_000), score: 81, fieldLcpMs: 2300, fieldCls: 0.05, fieldInpMs: 190, fieldSource: "origin" });
    await s.saveSeoSpeed(later);
    const mine = (await s.listSeoSpeed()).filter((r) => r.path === path);
    expect(mine).toHaveLength(2);
    expect(mine.find((r) => r.strategy === "mobile")).toEqual(later);
    expect(mine.find((r) => r.strategy === "desktop")).toMatchObject({ score: 96, labCls: 0.012 });
    await s.saveSeoSpeed(speed({ score: null, labLcpMs: null, labCls: null, labTbtMs: null, labFcpMs: null, error: "PageSpeed Insights answered 500." }));
    expect((await s.listSeoSpeed()).find((r) => r.path === path && r.strategy === "mobile")).toMatchObject({ score: null, error: "PageSpeed Insights answered 500." });
  });

  it("277 keeps Search Console by day, replaces a day's row and clears old days", async () => {
    const s = store();
    await s.deleteSeoRankDaysBefore("2100-01-01");
    const day = (patch: Partial<SeoRankDay>): SeoRankDay => ({ day: "2031-03-01", query: "uygulama yapma", path: "/solutions/store", lang: "tr", clicks: 2, impressions: 40, position: 7.25, ...patch });
    await s.saveSeoRankDays([
      day({}),
      day({ day: "2031-03-02", clicks: 3, position: 6.5 }),
      day({ query: "تطبيق متجر", lang: "ar", path: "/solutions/store" }),
      day({ query: "", path: "", lang: "en", clicks: 20, impressions: 900, position: 12.4 }),
      day({ day: "2031-03-02", query: "", path: "", lang: "en", clicks: 25, impressions: 950, position: 11.9 }),
    ]);
    await s.saveSeoRankDays([day({ clicks: 5 })]);
    const queries = await s.listSeoRankDays({ from: "2031-03-01", to: "2031-03-02", limit: 10 });
    expect(queries).toHaveLength(3);
    expect(queries[0]!.day).toBe("2031-03-02");
    expect(queries.find((r) => r.day === "2031-03-01" && r.lang === "tr")).toMatchObject({ clicks: 5, impressions: 40, position: 7.25 });
    expect(await s.listSeoRankDays({ from: "2031-03-01", to: "2031-03-01", query: "تطبيق متجر", limit: 10 })).toEqual([day({ query: "تطبيق متجر", lang: "ar", path: "/solutions/store" })]);
    const totals = await s.listSeoRankDays({ from: "2031-03-01", to: "2031-03-02", totals: true, limit: 10 });
    expect(totals.map((r) => [r.day, r.clicks])).toEqual([
      ["2031-03-02", 25],
      ["2031-03-01", 20],
    ]);
    expect(await s.listSeoRankDays({ from: "2031-03-01", to: "2031-03-02", limit: 1 })).toHaveLength(1);
    expect(await s.deleteSeoRankDaysBefore("2031-03-02")).toBe(3);
    expect(await s.listSeoRankDays({ from: "2031-01-01", to: "2031-12-31", limit: 10 })).toHaveLength(1);
    await s.deleteSeoRankDaysBefore("2100-01-01");
  });

  it("277 keeps a weekly report a week, the latest first", async () => {
    const s = store();
    const report = (week: string, patch: Partial<SeoWeeklyReport> = {}): SeoWeeklyReport => ({
      week,
      createdAt: new Date(`${week}T06:00:00Z`),
      data: {
        from: week,
        to: week,
        changes: { bot: 3, team: 1, undone: 0, latest: [] },
        score: { before: 71, after: 78 },
        pages: 120,
        issues: { now: 14, before: 20, added: [], fixed: 6 },
        keywords: { connected: false, winners: [], losers: [], clicks: 0, clicksBefore: 0 },
        slowest: [],
        links: null,
      },
      emailedTo: [],
      emailDone: false,
      ...patch,
    });
    const first = report("2041-03-04");
    const second = report("2041-03-11");
    await s.saveSeoReport(first);
    await s.saveSeoReport(second);
    expect(await s.getSeoReport("2041-03-04")).toEqual(first);
    await s.saveSeoReport({ ...first, emailedTo: ["owner@yallapp.test"], emailDone: true });
    expect(await s.getSeoReport("2041-03-04")).toMatchObject({ emailedTo: ["owner@yallapp.test"], emailDone: true });
    expect((await s.listSeoReports(50)).filter((r) => r.week.startsWith("2041-")).map((r) => r.week)).toEqual(["2041-03-11", "2041-03-04"]);
    expect(await s.getSeoReport("2041-01-01")).toBeNull();
  });
}
