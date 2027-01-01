import type { MemoryStore } from "@/lib/data/memory";
import { runAudit } from "@/lib/seo-bot/audit";
import { addDays } from "@/lib/seo-bot/rankings";
import type { SeoChange, SeoRankDay, SeoRun, SeoSpeed } from "@/lib/seo-bot/types";
import { seoPage } from "./seo-bot-helpers";

/** 326 A website the SEO bot has worked on: a run with its audit, keywords and links, its changes, speed, rankings, a redirect and the week's report. */

export const BASE = "https://www.example.com";

const facts = [
  seoPage({ path: "/", kind: "home", priority: 1, title: "Yallapp: mobile app builder for your business", url: BASE }),
  seoPage({ path: "/pricing", priority: 0.9, title: "Pricing · Yallapp", url: `${BASE}/pricing` }),
  seoPage({ path: "/pricing", lang: "ar", priority: 0.9, title: "أسعار تطبيق نشاطك التجاري وباقاته · Yallapp", description: "باقات واضحة لتطبيق نشاطك", url: `${BASE}/ar/pricing` }),
  seoPage({ path: "/solutions/academy", kind: "solution", url: `${BASE}/solutions/academy`, canonical: false }),
  seoPage({ path: "/solutions/academy", lang: "tr", kind: "solution", url: `${BASE}/tr/solutions/academy` }),
];

export async function seedSeo(store: MemoryStore, now: Date): Promise<{ run: SeoRun; change: SeoChange }> {
  const audit = runAudit(facts, now);
  const run: SeoRun = {
    id: "11111111-1111-4111-8111-111111111111",
    trigger: "schedule",
    startedBy: "SEO bot",
    startedAt: new Date(now.getTime() - 86_400_000),
    finishedAt: new Date(now.getTime() - 86_000_000),
    status: "done",
    stage: "done",
    summary: { pages: facts.length, issues: audit.issues.length, scoreBefore: 80, scoreAfter: audit.score, changes: 2, competitorPages: 3, gscRows: 2, paused: false, notes: ["Paused: nothing was changed.", "3 redirects added from the link check."], brokenLinks: 1, orphans: 1, speedChecked: 4 },
    facts,
    audit,
    keywords: {
      at: now.toISOString(),
      gsc: [
        { query: "app builder", path: "/pricing", lang: "en", clicks: 12, impressions: 300, ctr: 0.04, position: 6.3 },
        { query: "تطبيق متجر", path: "/pricing", lang: "ar", clicks: 4, impressions: 90, ctr: 0.0444, position: 8 },
      ],
      competitors: [{ phrase: "no code app", lang: "en", weight: 9, sites: 2, sources: ["https://rival.example/features"] }],
      gap: [{ keyword: "no code app", lang: "en", source: "competitor", path: "/pricing", targeted: false }],
      mapped: [
        { keyword: "app builder", lang: "en", source: "gsc", path: "/pricing", targeted: false },
        { keyword: "no code app", lang: "en", source: "competitor", path: "/pricing", targeted: false },
        { keyword: "fleet", lang: "en", source: "suggest", path: null, targeted: false },
      ],
      suggestions: ["app builder free"],
      pages: [{ site: "Rival", url: "https://rival.example/features", lang: "en", title: "Rival app builder with push messages", description: "An app builder for shops with push messages.", headings: ["Push messages"] }],
      pagesRead: 3,
      pagesSkipped: [{ url: "https://rival.example/private", why: "robots.txt doesn't allow it" }],
      gscError: null,
    },
    links: {
      at: now.toISOString(),
      pagesRead: facts.length,
      pagesFailed: [{ path: "/solutions/academy", lang: "tr", status: 500 }],
      broken: [{ target: "/old-pricing", status: 404, from: [`${BASE}/pricing`], pages: 2 }],
      orphans: [{ path: "/solutions/academy", lang: "en", inbound: 1, suggestions: [{ path: "/pricing", lang: "en", title: "Pricing", shared: ["academy", "app"] }] }],
      inbound: { "en:/pricing": 9, "en:/solutions/academy": 1 },
      redirects: [{ fromPath: "/old-pricing", lang: "en", toPath: "/pricing", why: "Linked from 2 pages, and it answers 404", score: 0.9 }],
    },
    progress: null,
  };
  await store.saveSeoRun({ ...run, id: "22222222-2222-4222-8222-222222222222", startedAt: new Date(now.getTime() - 2 * 86_400_000), facts: null, audit: null, keywords: null, links: null, status: "failed", summary: { ...run.summary, scoreAfter: null, scoreBefore: 71 } });
  await store.saveSeoRun(run);

  const change = await store.addSeoChange({ runId: run.id, path: "/pricing", lang: "en", field: "title", beforeValue: null, afterValue: "App builder pricing and plans · Yallapp", beforeText: "Pricing · Yallapp", afterText: "App builder pricing and plans · Yallapp", reason: "title_short", keyword: "app builder", createdAt: now, createdBy: "SEO bot", undoneAt: null, undoneBy: null });
  await store.saveSeoOverride({ path: "/pricing", lang: "en", title: "App builder pricing and plans · Yallapp", description: null, ogTitle: null, ogDescription: null, source: "bot", updatedAt: now, updatedBy: "SEO bot", ogImage: null, locked: false, noindex: false, noSitemap: false, focusKeyword: null });

  const speed = (path: string, strategy: SeoSpeed["strategy"], patch: Partial<SeoSpeed>): SeoSpeed => ({ path, lang: "en", strategy, checkedAt: now, score: 92, labLcpMs: 1800, labCls: 0.02, labTbtMs: 50, labFcpMs: 900, fieldLcpMs: null, fieldCls: null, fieldInpMs: null, fieldSource: null, error: null, ...patch });
  await store.saveSeoSpeed(speed("/", "mobile", {}));
  await store.saveSeoSpeed(speed("/pricing", "mobile", { score: 41, labLcpMs: 5200, labCls: 0.31, fieldLcpMs: 4800, fieldCls: 0.28, fieldInpMs: 240, fieldSource: "page" }));
  await store.saveSeoSpeed(speed("/pricing", "desktop", { score: null, labLcpMs: null, labCls: null, error: "PageSpeed Insights gave no score" }));

  const today = now.toISOString().slice(0, 10);
  const days: SeoRankDay[] = [];
  for (let back = 40; back >= 2; back--) {
    const day = addDays(today, -back);
    const late = back <= 8;
    days.push({ day, query: "", path: "", lang: "en", clicks: 10 + (late ? 5 : 0), impressions: 200, position: 9.5 });
    days.push({ day, query: "app builder", path: "/pricing", lang: "en", clicks: 3, impressions: 40, position: late ? 4 : 8 });
    days.push({ day, query: "app builder", path: "/", lang: "en", clicks: 1, impressions: 10, position: 12 });
    days.push({ day, query: "متجر", path: "/pricing", lang: "ar", clicks: 1, impressions: 20, position: late ? 9 : 5 });
  }
  await store.saveSeoRankDays(days);

  await store.saveSeoReport({
    week: today,
    createdAt: now,
    emailedTo: ["boss@yallapp.test"],
    emailDone: true,
    data: {
      from: addDays(today, -7),
      to: addDays(today, -1),
      changes: { bot: 3, team: 1, undone: 0, latest: [{ path: "/pricing", lang: "en", field: "title", reason: "title_short", afterText: "App builder pricing and plans · Yallapp" }] },
      score: { before: 80, after: 88 },
      pages: facts.length,
      issues: { now: 4, before: 7, added: [{ type: "title_short", path: "/pricing", lang: "en", detail: "17 characters (at least 30)" }], fixed: 4 },
      keywords: { connected: true, winners: [{ query: "app builder", path: "/pricing", lang: "en", before: 8, after: 4, clicks: 20, impressions: 280 }], losers: [{ query: "متجر", path: "/pricing", lang: "ar", before: 5, after: 9, clicks: 7, impressions: 140 }], clicks: 105, clicksBefore: 70 },
      slowest: [{ path: "/pricing", lang: "en", strategy: "mobile", score: 41, lcpMs: 4800 }],
      links: { broken: 1, orphans: 1 },
    },
  });
  await store.saveSeoRedirect({ id: 0, fromPath: "/first", toPath: "/second", lang: "all", code: 301, hits: 4, lastHitAt: now, note: "Moved", createdAt: now, createdBy: "boss@yallapp.test", updatedAt: now, updatedBy: "boss@yallapp.test" });
  await store.saveSeoRedirect({ id: 0, fromPath: "/second", toPath: "/pricing", lang: "all", code: 302, hits: 1, lastHitAt: null, note: null, createdAt: now, createdBy: "boss@yallapp.test", updatedAt: now, updatedBy: "boss@yallapp.test" });
  return { run, change };
}
