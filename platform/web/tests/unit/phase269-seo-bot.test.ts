import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Metadata } from "next";
import { MemoryStore } from "@/lib/data/memory";
import { encryptionKey } from "@/lib/env";
import { decryptSetting, encryptSetting } from "@/lib/settings/platform";
import { BOT_ACTOR, stepSeoBot, undoSeoChange, type SeoBotDeps } from "@/lib/seo-bot/bot";
import { gscAuthUrl, GSC_SCOPE, pageOfUrl, pickProperty } from "@/lib/seo-bot/gsc";
import { applySeoOverride, clearSeoOverrideCache, OVERRIDE_WAIT_MS, seoOverrides, seoPageMetadata, withoutOverrides } from "@/lib/seo-bot/overrides";
import { isBotPath, pageFacts, sitemapPages } from "@/lib/seo-bot/pages";
import { gscSetting, saveGscSetting, saveSeoBotSetting, seoBotSetting } from "@/lib/seo-bot/settings";
import type { SeoOverride, SeoPageFacts } from "@/lib/seo-bot/types";
import { NOW } from "./helpers";
import { seoPage } from "./seo-bot-helpers";

/** A slow database for the override wiring test: `slow.ms` holds getStore back. */
const slow = vi.hoisted(() => ({ ms: 0 }));
vi.mock("@/lib/data", async (original) => {
  const real = await original<typeof import("@/lib/data")>();
  return {
    ...real,
    getStore: () => (slow.ms ? new Promise((resolve) => setTimeout(() => resolve(real.getStore()), slow.ms)) : real.getStore()),
  };
});

const BASE = "https://yallapp.com.tr";
const LONG = "Connect your Shopify store · Integrations · Documentation · Yallapp";

const RIVAL_HTML = (title: string, h1: string) =>
  `<html><head><title>${title}</title><meta name="description" content="Push notifications for your shop app."></head><body><h1>${h1}</h1><h2>Push notifications</h2></body></html>`;

/** A site of four pages (two languages for one), Search Console and two competitors, all fake. */
function setup(facts: SeoPageFacts[] = defaultFacts()) {
  const store = new MemoryStore();
  let now = NOW;
  const requests: string[] = [];
  const revalidated: string[][] = [];
  const deps: SeoBotDeps = {
    store,
    now: () => now,
    base: BASE,
    pages: async () => facts.map((f) => ({ lang: f.lang, path: f.path, url: f.url, priority: f.priority })),
    facts: async (_store, page) => facts.find((f) => f.lang === page.lang && f.path === page.path) ?? null,
    encryptionKey,
    env: { SEARCH_CONSOLE_CLIENT_ID: "client-id.test", SEARCH_CONSOLE_CLIENT_SECRET: "client-secret-test" },
    fetcher: async (url) => {
      requests.push(url);
      if (url.endsWith("/robots.txt")) return new Response(url.includes("rival-two") ? "User-agent: *\nDisallow: /private\n" : "", { status: 200 });
      if (url === "https://rival-one.test/") return new Response(RIVAL_HTML("Restaurant app builder", "Online ordering app"), { headers: { "content-type": "text/html" } });
      if (url === "https://rival-two.test/") return new Response(RIVAL_HTML("Restaurant app builder for cafes", "Online ordering app"), { headers: { "content-type": "text/html" } });
      return new Response("", { status: 404 });
    },
    googleFetch: async (url, init) => {
      requests.push(url);
      if (url === "https://oauth2.googleapis.com/token") {
        const form = new URLSearchParams(String(init?.body));
        return form.get("refresh_token") === "refresh-token-test" ? Response.json({ access_token: "access-token-test" }) : Response.json({ error: "invalid_grant" }, { status: 400 });
      }
      if (url.includes("/searchAnalytics/query")) {
        expect(new Headers(init?.headers).get("authorization")).toBe("Bearer access-token-test");
        return Response.json({
          rows: [
            { keys: ["food ordering app", `${BASE}/solutions/restaurant`], clicks: 4, impressions: 180, ctr: 0.022, position: 8.4 },
            { keys: ["another site", "https://elsewhere.test/x"], clicks: 1, impressions: 50, ctr: 0.02, position: 5 },
          ],
        });
      }
      return new Response("", { status: 404 });
    },
    revalidate: (paths) => revalidated.push(paths),
    sleep: async () => undefined,
  };
  return {
    store,
    deps,
    requests,
    revalidated,
    later: (ms: number) => {
      now = new Date(now.getTime() + ms);
    },
  };
}

function defaultFacts(): SeoPageFacts[] {
  return [
    seoPage({ path: "/docs/shopify", title: LONG, priority: 0.4 }),
    seoPage({ path: "/solutions/restaurant", title: "Restaurant app builder · Yallapp", priority: 0.8 }),
    seoPage({ path: "/solutions/restaurant", lang: "ar", title: "منشئ تطبيقات المطاعم · Yallapp", description: "أنشئ تطبيقاً لمطعمك بدون برمجة، مع الطلبات والقائمة والحجوزات، وانشره على Google Play و App Store." }),
    seoPage({ path: "/contact", description: "", summary: "Write to the Yallapp team about your app, a partnership or an invoice. We answer every message within one working day." }),
  ];
}

async function connectSearchConsole(store: MemoryStore) {
  await saveGscSetting(
    store,
    { refreshTokenEncrypted: encryptSetting("seoGsc", "refresh-token-test", encryptionKey()), property: "sc-domain:yallapp.com.tr", connectedBy: "owner@yallapp.test", connectedAt: NOW.toISOString(), lastError: null },
    "owner@yallapp.test",
    NOW,
  );
}

async function competitors(store: MemoryStore, patch: Partial<Awaited<ReturnType<typeof seoBotSetting>>> = {}) {
  const setting = await seoBotSetting(store);
  await saveSeoBotSetting(store, { ...setting, competitors: [{ name: "Rival One", urls: ["https://rival-one.test/"] }, { name: "Rival Two", urls: ["https://rival-two.test/", "https://rival-two.test/private/plans"] }], ...patch }, "owner@yallapp.test", NOW);
}

beforeEach(() => {
  clearSeoOverrideCache();
  slow.ms = 0;
});

describe("269 SEO bot: a run", () => {
  it("audits, reads Search Console and competitors, fixes what's wrong, brings in keywords and logs every change with an audit entry", async () => {
    const { store, deps, requests, revalidated } = setup();
    await connectSearchConsole(store);
    await competitors(store);
    const step = await stepSeoBot(deps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    expect(step.more).toBe(false);
    expect(step.run).toMatchObject({ status: "done", stage: "done", trigger: "manual", startedBy: "owner@yallapp.test" });

    const run = (await store.getSeoRun(step.run!.id))!;
    expect(run.summary.pages).toBe(4);
    expect(run.summary.gscRows).toBe(1);
    expect(run.summary.competitorPages).toBe(2);
    expect(run.summary.scoreAfter!).toBeGreaterThan(run.summary.scoreBefore!);
    expect(run.keywords!.gsc).toEqual([{ query: "food ordering app", path: "/solutions/restaurant", lang: "en", clicks: 4, impressions: 180, ctr: 0.022, position: 8.4 }]);
    expect(run.keywords!.competitors.map((p) => p.phrase)).toContain("online ordering app");
    expect(run.keywords!.pagesSkipped).toEqual([{ url: "https://rival-two.test/private/plans", why: "robots.txt doesn't allow it" }]);
    // 277 The pages read are kept for "us and competitors" by keyword.
    expect(run.keywords!.pages?.map((p) => [p.site, p.url, p.title])).toEqual([
      ["Rival One", "https://rival-one.test/", "Restaurant app builder"],
      ["Rival Two", "https://rival-two.test/", "Restaurant app builder for cafes"],
    ]);
    // robots.txt was read before each site's pages, and the disallowed page never asked for.
    expect(requests.indexOf("https://rival-one.test/robots.txt")).toBeLessThan(requests.indexOf("https://rival-one.test/"));
    expect(requests).not.toContain("https://rival-two.test/private/plans");

    const changes = (await store.listSeoChanges({ offset: 0, limit: 50 })).items;
    const by = (path: string, field: string) => changes.find((c) => c.path === path && c.field === field);
    expect(by("/docs/shopify", "title")).toMatchObject({ reason: "title_long", beforeValue: null, afterValue: "Connect your Shopify store · Integrations · Yallapp", beforeText: LONG, runId: run.id, createdBy: BOT_ACTOR });
    expect(by("/contact", "description")).toMatchObject({ reason: "desc_missing", afterValue: "Write to the Yallapp team about your app, a partnership or an invoice. We answer every message within one working day." });
    expect(by("/solutions/restaurant", "title")).toMatchObject({ reason: "keyword_gsc", keyword: "food ordering app", afterValue: "Restaurant app builder – Food ordering app · Yallapp" });
    expect(run.summary.changes).toBe(changes.length);

    expect(await store.getSeoOverride("/docs/shopify", "en")).toMatchObject({ title: "Connect your Shopify store · Integrations · Yallapp", description: null, source: "bot", updatedBy: BOT_ACTOR });
    // The Arabic page was right: untouched.
    expect(await store.getSeoOverride("/solutions/restaurant", "ar")).toBeNull();

    const audit = await store.listAuditEntries({ action: "seo.bot_change", offset: 0, limit: 50 });
    expect(audit.total).toBe(changes.length);
    expect(audit.items.every((e) => e.actorEmail === BOT_ACTOR && e.targetType === "seo_page")).toBe(true);
    expect(revalidated.flat()).toEqual(expect.arrayContaining(["/docs/shopify", "/contact", "/solutions/restaurant"]));
  });

  it("works without Search Console and keeps the error when it fails", async () => {
    const { store, deps } = setup();
    await competitors(store);
    const plain = await stepSeoBot({ ...deps, env: {} }, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    expect((await store.getSeoRun(plain.run!.id))!.keywords).toMatchObject({ gsc: [], gscError: null });

    await saveGscSetting(store, { refreshTokenEncrypted: encryptSetting("seoGsc", "revoked-token", encryptionKey()), property: "sc-domain:yallapp.com.tr", connectedBy: "o", connectedAt: NOW.toISOString(), lastError: null }, "o", NOW);
    const failed = await stepSeoBot(deps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    expect(failed.run!.status).toBe("done");
    expect((await store.getSeoRun(failed.run!.id))!.keywords!.gscError).toBe("Google answered 400 (invalid_grant)");
    expect((await gscSetting(store))!.lastError).toBe("Google answered 400 (invalid_grant)");
  });

  it("goes in steps when its time runs out, and the schedule waits a day between runs", async () => {
    const { store, deps, later } = setup();
    await competitors(store, { competitors: [] });
    let tick = 0;
    // Each clock read moves on a second: a budget of 4 seconds stops after a page or two.
    const stepped = { ...deps, clock: () => (tick += 1000) };
    const first = await stepSeoBot(stepped, { trigger: "schedule", actor: BOT_ACTOR, budgetMs: 4000 });
    expect(first.more).toBe(true);
    const saved = (await store.getSeoRun(first.run!.id))!;
    expect(saved.stage).toBe("audit");
    expect(saved.progress?.factsDone).toBeGreaterThan(0);
    let step = first;
    for (let i = 0; i < 20 && step.more; i++) step = await stepSeoBot(stepped, { trigger: "schedule", actor: BOT_ACTOR, budgetMs: 4000 });
    expect(step.more).toBe(false);
    expect(step.run!.id).toBe(first.run!.id);
    expect((await store.getSeoRun(first.run!.id))!.facts).toHaveLength(4);

    later(3_600_000);
    expect(await stepSeoBot(deps, { trigger: "schedule", actor: BOT_ACTOR, budgetMs: 60_000 })).toMatchObject({ more: false, idle: "ran_recently" });
    later(20 * 3_600_000);
    const next = await stepSeoBot(deps, { trigger: "schedule", actor: BOT_ACTOR, budgetMs: 60_000 });
    expect(next.run!.id).not.toBe(first.run!.id);
    expect(next.idle).toBeUndefined();
  });
});

describe("276 SEO bot: a long run carries on", () => {
  it("a run halfway after 5 hours carries on instead of staying running with nothing working on it", async () => {
    const { store, deps, later } = setup();
    await competitors(store, { competitors: [] });
    let tick = 0;
    const stepped = { ...deps, clock: () => (tick += 1000) };
    const first = await stepSeoBot(stepped, { trigger: "schedule", actor: BOT_ACTOR, budgetMs: 4000 });
    expect(first.more).toBe(true);
    const before = (await store.getSeoRun(first.run!.id))!.progress?.factsDone ?? 0;
    later(5 * 3_600_000);
    const next = await stepSeoBot(stepped, { trigger: "schedule", actor: BOT_ACTOR, budgetMs: 4000 });
    expect(next.idle).toBeUndefined();
    expect(next.run!.id).toBe(first.run!.id);
    const after = (await store.getSeoRun(first.run!.id))!;
    expect(after.stage !== "audit" || (after.progress?.factsDone ?? 0) > before).toBe(true);
  });

  it("a run still running after a day's gap is left, and a new one starts", async () => {
    const { store, deps, later } = setup();
    await competitors(store, { competitors: [] });
    let tick = 0;
    const stepped = { ...deps, clock: () => (tick += 1000) };
    const first = await stepSeoBot(stepped, { trigger: "schedule", actor: BOT_ACTOR, budgetMs: 4000 });
    later(21 * 3_600_000);
    const next = await stepSeoBot(stepped, { trigger: "schedule", actor: BOT_ACTOR, budgetMs: 4000 });
    expect(next.run!.id).not.toBe(first.run!.id);
    const old = (await store.getSeoRun(first.run!.id))!;
    expect(old.status).toBe("failed");
    expect(old.summary.notes).toContain("Left unfinished; a new run started.");
  });
});

describe("269 SEO bot: pause and undo", () => {
  it("paused, it checks and reads keywords and changes nothing", async () => {
    const { store, deps } = setup();
    await competitors(store, { paused: true });
    const step = await stepSeoBot(deps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    const run = (await store.getSeoRun(step.run!.id))!;
    expect(run.status).toBe("done");
    expect(run.summary).toMatchObject({ paused: true, changes: 0, notes: ["Paused: nothing was changed."] });
    expect(run.audit!.issues.length).toBeGreaterThan(0);
    expect(run.keywords!.pagesRead).toBe(2);
    expect(await store.listSeoOverrides()).toEqual([]);
    expect((await store.listSeoChanges({ offset: 0, limit: 10 })).total).toBe(0);
  });

  it("undoes a change in one click, back to the built-in text, and the bot leaves that field alone afterwards", async () => {
    const { store, deps, later } = setup();
    await competitors(store, { competitors: [] });
    await stepSeoBot(deps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    const change = (await store.listSeoChanges({ path: "/docs/shopify", field: "title", offset: 0, limit: 1 })).items[0]!;
    const undone = await undoSeoChange(store, change.id, "owner@yallapp.test", NOW);
    expect(undone).toMatchObject({ ok: true, change: { id: change.id, undoneBy: "owner@yallapp.test" } });
    // Nothing else was overridden on the page: the override is gone, the built-in title shows.
    expect(await store.getSeoOverride("/docs/shopify", "en")).toBeNull();
    expect(await undoSeoChange(store, change.id, "owner@yallapp.test", NOW)).toEqual({ ok: false, error: "That change was undone already." });

    later(60_000);
    await stepSeoBot(deps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    const titleChanges = (await store.listSeoChanges({ path: "/docs/shopify", field: "title", offset: 0, limit: 10 })).items;
    expect(titleChanges).toHaveLength(1);
    expect(await store.getSeoOverride("/docs/shopify", "en")).toBeNull();
  });

  it("keeps a page's other field when undoing one, and refuses to undo a change a newer one replaced", async () => {
    const { store, deps } = setup([seoPage({ path: "/contact", title: LONG, description: "", summary: "Write to the Yallapp team about your app, a partnership or an invoice. We answer every message within one working day." })]);
    await competitors(store, { competitors: [] });
    await stepSeoBot(deps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    const [title] = (await store.listSeoChanges({ field: "title", offset: 0, limit: 1 })).items;
    const [description] = (await store.listSeoChanges({ field: "description", offset: 0, limit: 1 })).items;
    expect(title && description).toBeTruthy();

    // The team set the description again since.
    const current = (await store.getSeoOverride("/contact", "en"))!;
    await store.saveSeoOverride({ ...current, description: "A newer description the team wrote for the contact page, long enough." });
    expect(await undoSeoChange(store, description!.id, "owner@yallapp.test", NOW)).toEqual({ ok: false, error: "The text changed again after this. Undo the newer change first." });

    expect(await undoSeoChange(store, title!.id, "owner@yallapp.test", NOW)).toMatchObject({ ok: true });
    expect(await store.getSeoOverride("/contact", "en")).toMatchObject({ title: null, description: "A newer description the team wrote for the contact page, long enough." });
  });

  it("puts one keyword on a page, not another one each run", async () => {
    const { store, deps, later } = setup();
    await connectSearchConsole(store);
    await competitors(store);
    await stepSeoBot(deps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    later(60_000);
    await stepSeoBot(deps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    const restaurant = (await store.listSeoChanges({ path: "/solutions/restaurant", lang: "en", offset: 0, limit: 10 })).items;
    expect(restaurant.filter((c) => c.reason === "keyword_gsc" || c.reason === "keyword_gap")).toHaveLength(1);
  });
});

describe("269 SEO overrides on the website", () => {
  const override = (patch: Partial<SeoOverride>): SeoOverride => ({
    path: "/pricing",
    lang: "ar",
    title: "أسعار منشئ التطبيقات · Yallapp",
    description: "خطط Yallapp لإنشاء تطبيق جوال لمتجرك أو أكاديميتك أو مطعمك، شهرياً أو سنوياً، مع تجربة مجانية.",
    ogTitle: null,
    ogDescription: null,
    source: "bot",
    updatedAt: NOW,
    updatedBy: BOT_ACTOR,
    ogImage: null,
    locked: false,
    noindex: false,
    noSitemap: false,
    ...patch,
  });

  it("an override wins over the page's built-in title and description, share cards included", async () => {
    const { getStore } = await vi.importActual<typeof import("@/lib/data")>("@/lib/data");
    const store = await getStore();
    const { pricingMetadata } = await import("@/site/pricing");
    const builtIn = await withoutOverrides(() => pricingMetadata("ar"));
    await store.saveSeoOverride(override({}));
    clearSeoOverrideCache();
    const shown = await pricingMetadata("ar");
    expect(shown.title).toEqual({ absolute: "أسعار منشئ التطبيقات · Yallapp" });
    expect(shown.description).toBe(override({}).description);
    expect(shown.openGraph?.title).toBe("أسعار منشئ التطبيقات · Yallapp");
    expect(shown.alternates).toEqual(builtIn.alternates);
    // Other languages keep their own texts; the audit reads the built-in ones.
    expect((await pricingMetadata("en")).title).toEqual((await withoutOverrides(() => pricingMetadata("en"))).title);
    expect((await withoutOverrides(() => pricingMetadata("ar"))).title).toEqual(builtIn.title);
    await store.deleteSeoOverride("/pricing", "ar");
    clearSeoOverrideCache();
  });

  it("a slow database never holds a page: it shows the built-in text after a short wait", async () => {
    const { getStore } = await vi.importActual<typeof import("@/lib/data")>("@/lib/data");
    const store = await getStore();
    await store.saveSeoOverride(override({ path: "/contact" }));
    slow.ms = 2000;
    const started = Date.now();
    const meta = await seoPageMetadata("ar", { title: "اتصل بنا", description: "تواصل مع فريق Yallapp.", path: "/contact" });
    expect(Date.now() - started).toBeLessThan(OVERRIDE_WAIT_MS + 400);
    expect(meta.title).toBe("اتصل بنا");
    await store.deleteSeoOverride("/contact", "ar");
  });

  it("keeps a copy for a minute and uses the stale copy when the database fails", async () => {
    const one = new MemoryStore();
    await one.saveSeoOverride(override({}));
    const first = await seoOverrides({ store: async () => one, now: 1_000 });
    expect(first?.get("ar:/pricing")?.title).toBe("أسعار منشئ التطبيقات · Yallapp");
    await one.deleteSeoOverride("/pricing", "ar");
    expect((await seoOverrides({ store: async () => one, now: 30_000 }))?.get("ar:/pricing")).toBeDefined();
    const failing = await seoOverrides({ store: async () => Promise.reject(new Error("down")), now: 120_000 });
    expect(failing?.get("ar:/pricing")).toBeDefined();
    expect((await seoOverrides({ store: async () => one, now: 200_000 }))?.get("ar:/pricing")).toBeUndefined();
    clearSeoOverrideCache();
    expect(await seoOverrides({ store: () => new Promise(() => undefined), waitMs: 10 })).toBeNull();
  });

  it("applies only what an override sets", () => {
    const meta: Metadata = { title: "Pricing", description: "Built in.", openGraph: { title: "Pricing", description: "Built in." } };
    expect(applySeoOverride(meta, null)).toBe(meta);
    expect(applySeoOverride(meta, { title: null, description: "New description.", ogTitle: null, ogDescription: null })).toEqual({
      title: "Pricing",
      description: "New description.",
      openGraph: { title: "Pricing", description: "New description." },
    });
  });
});

describe("269 SEO pages and Search Console", () => {
  it("lists the public sitemap pages in every language, never the dashboard, sign-in or admin", async () => {
    const pages = await sitemapPages(new MemoryStore(), BASE, NOW);
    expect(pages.length).toBeGreaterThan(30);
    expect(pages.filter((p) => p.path === "/pricing").map((p) => [p.lang, p.url])).toEqual([
      ["en", `${BASE}/pricing`],
      ["ar", `${BASE}/ar/pricing`],
      ["tr", `${BASE}/tr/pricing`],
    ]);
    expect(pages.some((p) => /^\/(dashboard|admin|sign-in|sign-up)/.test(p.path))).toBe(false);
    expect(isBotPath("/dashboard/apps")).toBe(false);
    expect(isBotPath("/sign-in")).toBe(false);
    expect(isBotPath("/solutions/academy")).toBe(true);
  });

  it("reads a page's real facts: its built-in texts, canonical, languages and structured data", async () => {
    const store = new MemoryStore();
    const facts = await pageFacts(store, { lang: "ar", path: "/pricing", url: `${BASE}/ar/pricing`, priority: 0.9 }, NOW);
    expect(facts).toMatchObject({ path: "/pricing", lang: "ar", canonical: true, hreflang: true, jsonLd: true, kind: "page" });
    expect(facts!.title).toMatch(/Yallapp/);
    expect(facts!.description.length).toBeGreaterThan(0);
    expect(await pageFacts(store, { lang: "en", path: "/no-such-page", url: `${BASE}/no-such-page`, priority: 0.1 }, NOW)).toBeNull();
  });

  it("asks Google for read-only Search Console access with a refresh token, and finds the site's property", () => {
    const url = new URL(gscAuthUrl({ id: "client-id.test" }, "https://yallapp.com.tr/api/admin/seo/google/callback", "state-1"));
    expect(url.origin + url.pathname).toBe("https://accounts.google.com/o/oauth2/v2/auth");
    expect(url.searchParams.get("scope")).toBe(GSC_SCOPE);
    expect(GSC_SCOPE).toBe("https://www.googleapis.com/auth/webmasters.readonly");
    expect(url.searchParams.get("access_type")).toBe("offline");
    expect(url.searchParams.get("state")).toBe("state-1");
    expect(pickProperty(["https://other.test/", "https://www.yallapp.com.tr/", "sc-domain:yallapp.com.tr"], BASE)).toBe("sc-domain:yallapp.com.tr");
    expect(pickProperty(["https://www.yallapp.com.tr/"], BASE)).toBe("https://www.yallapp.com.tr/");
    expect(pickProperty(["https://other.test/"], BASE)).toBeNull();
    expect(pageOfUrl(`${BASE}/ar/pricing/`, BASE)).toEqual({ path: "/pricing", lang: "ar" });
    expect(pageOfUrl(`${BASE}/tr`, BASE)).toEqual({ path: "/", lang: "tr" });
    expect(pageOfUrl("https://www.yallapp.com.tr/docs", BASE)).toEqual({ path: "/docs", lang: "en" });
    expect(pageOfUrl("https://other.test/x", BASE)).toBeNull();
  });

  it("stores the refresh token encrypted", async () => {
    const store = new MemoryStore();
    await connectSearchConsole(store);
    const saved = (await gscSetting(store))!;
    expect(saved.refreshTokenEncrypted).not.toContain("refresh-token-test");
    expect(decryptSetting("seoGsc", saved.refreshTokenEncrypted, encryptionKey())).toBe("refresh-token-test");
  });
});
