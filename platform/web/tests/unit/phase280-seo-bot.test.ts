import { describe, expect, it } from "vitest";
import { MemoryStore } from "@/lib/data/memory";
import { BOT_ACTOR, readAutomation, stepSeoBot, undoSeoChange, type SeoBotDeps } from "@/lib/seo-bot/bot";
import { emptyOverride } from "@/lib/seo-bot/fields";
import { pageTextProblem, setPageTexts } from "@/lib/seo-bot/manual";
import { planChanges } from "@/lib/seo-bot/plan";
import { automationAllows, keepsProtectedWords, runEveryMs } from "@/lib/seo-bot/site-apply";
import { defaultSeoSiteSettings, type SeoAutomationSetting } from "@/lib/seo-bot/site-settings";
import { focusChecks } from "@/lib/seo-bot/site-template";
import type { SeoOverride, SeoPageFacts } from "@/lib/seo-bot/types";
import { NOW } from "./helpers";
import { seoPage } from "./seo-bot-helpers";

const BASE = "https://yallapp.com.tr";
const ADMIN = "owner@yallapp.test";
const LONG = "Connect your Shopify store · Integrations · Documentation · Yallapp";
const SHORT = "Pricing · Yallapp";
const who = (path: string, lang: "en" | "ar" | "tr" = "en") => ({ path, lang, by: ADMIN, now: NOW });
const automation = (patch: Partial<SeoAutomationSetting> = {}): SeoAutomationSetting => ({ ...defaultSeoSiteSettings().automation, ...patch });

function botDeps(store: MemoryStore, facts: SeoPageFacts[]): SeoBotDeps {
  return {
    store,
    now: () => NOW,
    base: BASE,
    pages: async () => facts.map((f) => ({ lang: f.lang, path: f.path, url: f.url, priority: f.priority })),
    facts: async (_store, page) => facts.find((f) => f.lang === page.lang && f.path === page.path) ?? null,
    env: {},
    fetcher: async () => new Response("", { status: 404 }),
    googleFetch: async () => new Response("", { status: 404 }),
    revalidate: () => undefined,
    sleep: async () => undefined,
  };
}

describe("280 Focus keyword", () => {
  it("is kept per page and language, logged like the texts and undone", async () => {
    const store = new MemoryStore();
    const shown = { title: SHORT, description: "Plans and prices.", image: null };
    const [change] = await setPageTexts(store, who("/pricing", "tr"), { title: "", description: "", image: "", focus: "  mobil uygulama   fiyatları " }, shown);
    expect(change).toMatchObject({ field: "focus", beforeValue: null, afterValue: "mobil uygulama fiyatları", beforeText: "(no focus keyword)", reason: "manual" });
    // A focus keyword alone doesn't take the page's texts from the bot.
    expect(await store.getSeoOverride("/pricing", "tr")).toMatchObject({ focusKeyword: "mobil uygulama fiyatları", source: "bot", title: null });
    expect(await store.getSeoOverride("/pricing", "en")).toBeNull();
    // Leaving the field out of the form keeps it.
    expect(await setPageTexts(store, who("/pricing", "tr"), { title: "", description: "", image: "" }, shown)).toEqual([]);
    expect((await undoSeoChange(store, change!.id, ADMIN, NOW)).ok).toBe(true);
    expect(await store.getSeoOverride("/pricing", "tr")).toBeNull();
  });

  it("refuses one too long or naming registration details", () => {
    expect(pageTextProblem({ title: "", description: "", image: "", focus: "x".repeat(121) })).toBe("too_long");
    expect(pageTextProblem({ title: "", description: "", image: "", focus: "MERSIS 0123456789012345" })).toBe("registration");
    expect(pageTextProblem({ title: "", description: "", image: "", focus: "app builder" })).toBeNull();
  });

  it("the checks pass and fail on what the page says", () => {
    const checks = focusChecks("app builder", { title: "Mobile app builder · Yallapp", description: "Build an app without code.", path: "/app-builder", h1: "The app builder" }, "en");
    expect(Object.fromEntries(checks.map((c) => [c.id, c.pass]))).toMatchObject({ title: true, description: false, address: true, heading: true });
    expect(focusChecks("", { title: "x", description: "y", path: "/" }, "en")).toEqual([]);
  });

  it("the planner works the page's focus keyword in before Search Console's queries", () => {
    const facts = [seoPage({ path: "/pricing", title: SHORT, description: "Plans for every store, from the first app to many: prices in your currency and no fees a sale." })];
    const focus: SeoOverride = { ...emptyOverride("/pricing", "en", ADMIN, NOW), focusKeyword: "app builder pricing" };
    const keywords = { gsc: [{ path: "/pricing", lang: "en" as const, query: "mobile app cost", impressions: 900, clicks: 1, ctr: 0, position: 8 }], gap: [], competitors: [], mapped: [], at: NOW.toISOString() } as unknown as Parameters<typeof planChanges>[0]["keywords"];
    const changes = planChanges({ facts, overrides: new Map([["en:/pricing", focus]]), keywords, blocked: new Set(), maxChanges: 30 });
    const title = changes.find((c) => c.field === "title");
    expect(title?.keyword).toBe("app builder pricing");
    expect(title?.value.toLowerCase()).toContain("app builder pricing");
    // Without it the top query is used, as before.
    const before = planChanges({ facts, overrides: new Map(), keywords, blocked: new Set(), maxChanges: 30 });
    expect(before.find((c) => c.field === "title")?.keyword).toBe("mobile app cost");
  });
});

describe("280 Bot automation", () => {
  it("allows only the fields, languages and pages the team chose, never losing a protected word", () => {
    const change = { path: "/docs/shopify", lang: "en" as const, field: "title" as const, before: LONG, value: "Connect Shopify · Yallapp" };
    expect(automationAllows(change, automation())).toBe(true);
    expect(automationAllows(change, automation({ titles: false }))).toBe(false);
    expect(automationAllows({ ...change, field: "description" }, automation({ titles: false }))).toBe(true);
    expect(automationAllows({ ...change, field: "description" }, automation({ descriptions: false }))).toBe(false);
    expect(automationAllows({ ...change, lang: "ar" }, automation({ langs: ["en", "tr"] }))).toBe(false);
    expect(automationAllows(change, automation({ neverPaths: ["/docs/*"] }))).toBe(false);
    expect(automationAllows(change, automation({ neverPaths: ["/docs"] }))).toBe(true);
    expect(automationAllows(change, automation({ protectedWords: ["Integrations"] }))).toBe(false);
    expect(automationAllows(change, automation({ protectedWords: ["shopify"] }))).toBe(true);
    expect(keepsProtectedWords("Yallapp Pro plan", "Pro plan", ["yallapp"], "en")).toBe(false);
  });

  it("runs every day by default; less often when chosen", () => {
    expect(runEveryMs(automation())).toBe(20 * 3_600_000);
    expect(runEveryMs(automation({ runEvery: "week" }))).toBe(164 * 3_600_000);
  });

  it("the defaults change nothing in the planner", () => {
    const facts = [seoPage({ path: "/docs/a", title: LONG }), seoPage({ path: "/docs/b", title: SHORT, lang: "ar" })];
    const plain = planChanges({ facts, overrides: new Map(), keywords: null, blocked: new Set(), maxChanges: 30 });
    const allowed = planChanges({ facts, overrides: new Map(), keywords: null, blocked: new Set(), maxChanges: 30, allow: (c) => automationAllows(c, automation()) });
    expect(allowed).toEqual(plain);
    expect(plain.length).toBeGreaterThan(0);
  });

  it("a bot run leaves out what the team doesn't let it change", async () => {
    const store = new MemoryStore();
    expect(await readAutomation(store)).toEqual(automation());
    await store.saveSeoSetting({ section: "automation", value: automation({ titles: false, neverPaths: ["/docs/b"] }), previous: null, updatedAt: NOW, updatedBy: ADMIN });
    const summary = "Connect your store to your app so products, prices and stock stay the same in both, without copying anything by hand.";
    const facts = [seoPage({ path: "/docs/a", title: LONG, description: "", summary }), seoPage({ path: "/docs/b", title: LONG.replace("Shopify", "Ikas"), description: "", summary })];
    const step = await stepSeoBot(botDeps(store, facts), { trigger: "manual", actor: ADMIN, budgetMs: 60_000 });
    expect(step.run?.status).toBe("done");
    const changes = (await store.listSeoChanges({ offset: 0, limit: 50 })).items;
    expect(changes.length).toBeGreaterThan(0);
    expect(changes.every((c) => c.path === "/docs/a" && c.field === "description" && c.createdBy === BOT_ACTOR)).toBe(true);
    // The same pages with the defaults: both titles and descriptions.
    const free = new MemoryStore();
    await stepSeoBot(botDeps(free, facts), { trigger: "manual", actor: ADMIN, budgetMs: 60_000 });
    expect(new Set((await free.listSeoChanges({ offset: 0, limit: 50 })).items.map((c) => `${c.path} ${c.field}`))).toEqual(new Set(["/docs/a title", "/docs/a description", "/docs/b title", "/docs/b description"]));
  });
});

describe("280 Settings in the store", () => {
  it("saves a row a section, replacing it", async () => {
    const store = new MemoryStore();
    expect(await store.listSeoSettings()).toEqual([]);
    await store.saveSeoSetting({ section: "social", value: { twitterHandle: "a" }, previous: null, updatedAt: NOW, updatedBy: ADMIN });
    await store.saveSeoSetting({ section: "social", value: { twitterHandle: "b" }, previous: { twitterHandle: "a" }, updatedAt: NOW, updatedBy: ADMIN });
    expect(await store.listSeoSettings()).toEqual([{ section: "social", value: { twitterHandle: "b" }, previous: { twitterHandle: "a" }, updatedAt: NOW, updatedBy: ADMIN }]);
  });
});
