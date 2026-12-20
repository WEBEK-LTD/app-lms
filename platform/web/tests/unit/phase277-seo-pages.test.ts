import { describe, expect, it } from "vitest";
import type { Metadata } from "next";
import { MemoryStore } from "@/lib/data/memory";
import { BOT_ACTOR, stepSeoBot, undoSeoChange, type SeoBotDeps } from "@/lib/seo-bot/bot";
import { drawsOwnShareImage, emptyOverride, fieldValue, hasOwnText, isEmptyOverride } from "@/lib/seo-bot/fields";
import { cleanImage, pageTextProblem, releasePageTexts, setPageLock, setPageSwitch, setPageTexts } from "@/lib/seo-bot/manual";
import { applySeoOverride, HIDDEN_ROBOTS, hiddenFromSitemap } from "@/lib/seo-bot/overrides";
import { planChanges } from "@/lib/seo-bot/plan";
import { breadcrumbOf, estimateWidth, fitWidth, SERP_LIMITS } from "@/lib/seo-bot/serp";
import type { SeoOverride, SeoPageFacts } from "@/lib/seo-bot/types";
import { NOW } from "./helpers";
import { seoPage } from "./seo-bot-helpers";

const BASE = "https://yallapp.com.tr";
const LONG = "Connect your Shopify store · Integrations · Documentation · Yallapp";
const ADMIN = "owner@yallapp.test";
const who = (path: string, lang: "en" | "ar" | "tr" = "en") => ({ path, lang, by: ADMIN, now: NOW });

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

describe("277 SEO pages: the lock", () => {
  it("the planner never changes a locked page, even one with the bot's own text", () => {
    const facts = [seoPage({ path: "/a", title: LONG }), seoPage({ path: "/b", title: LONG.replace("Shopify", "Ikas") })];
    const locked: SeoOverride = { ...emptyOverride("/a", "en", ADMIN, NOW), locked: true };
    const changes = planChanges({ facts, overrides: new Map([["en:/a", locked]]), keywords: null, blocked: new Set(), maxChanges: 30 });
    expect(changes.map((c) => c.path)).toEqual(["/b"]);
  });

  it("a run of the bot leaves a locked page as it is and fixes the others", async () => {
    const store = new MemoryStore();
    const facts = [seoPage({ path: "/docs/a", title: LONG }), seoPage({ path: "/docs/b", title: LONG.replace("Shopify", "Ikas") })];
    expect(await setPageLock(store, who("/docs/a"), true)).toBe(true);
    expect(await setPageLock(store, who("/docs/a"), true)).toBe(false);
    const step = await stepSeoBot(botDeps(store, facts), { trigger: "manual", actor: ADMIN, budgetMs: 60_000 });
    expect(step.run?.status).toBe("done");
    const changes = (await store.listSeoChanges({ offset: 0, limit: 50 })).items;
    expect(changes.map((c) => c.path)).toEqual(["/docs/b"]);
    expect(await store.getSeoOverride("/docs/a", "en")).toMatchObject({ locked: true, title: null });
    expect(await store.getSeoOverride("/docs/b", "en")).toMatchObject({ source: "bot", updatedBy: BOT_ACTOR });
    // Unlocked, the bot may fix it on its next run.
    await setPageLock(store, who("/docs/a"), false);
    expect(await store.getSeoOverride("/docs/a", "en")).toBeNull();
  });
});

describe("277 SEO pages: the team's texts", () => {
  it("logs each changed field like the bot's, makes the texts the team's and undoes them one by one", async () => {
    const store = new MemoryStore();
    const shown = { title: "Built in · Yallapp", description: "Built-in description.", image: null };
    const changes = await setPageTexts(store, who("/pricing", "ar"), { title: "  أسعار   Yallapp ", description: "", image: "/images/share/pricing.png" }, shown);
    expect(changes.map((c) => [c.field, c.reason, c.runId, c.createdBy])).toEqual([
      ["title", "manual", null, ADMIN],
      ["image", "manual", null, ADMIN],
    ]);
    expect(changes[0]).toMatchObject({ beforeValue: null, afterValue: "أسعار Yallapp", beforeText: "Built in · Yallapp", afterText: "أسعار Yallapp" });
    expect(await store.getSeoOverride("/pricing", "ar")).toMatchObject({ title: "أسعار Yallapp", description: null, ogImage: "/images/share/pricing.png", source: "team", updatedBy: ADMIN });
    // The same again changes nothing.
    expect(await setPageTexts(store, who("/pricing", "ar"), { title: "أسعار Yallapp", description: "", image: "/images/share/pricing.png" }, shown)).toEqual([]);

    const undone = await undoSeoChange(store, changes[1]!.id, ADMIN, NOW);
    expect(undone.ok).toBe(true);
    expect(await store.getSeoOverride("/pricing", "ar")).toMatchObject({ title: "أسعار Yallapp", ogImage: null });
    await undoSeoChange(store, changes[0]!.id, ADMIN, NOW);
    expect(await store.getSeoOverride("/pricing", "ar")).toBeNull();
  });

  it("a team's text keeps the bot away from the page's texts until it's given back", async () => {
    const store = new MemoryStore();
    const facts = [seoPage({ path: "/docs/a", title: LONG, description: "Short." })];
    await setPageTexts(store, who("/docs/a"), { title: "Connect Shopify · Yallapp", description: "", image: "" }, { title: LONG, description: "Short.", image: null });
    await stepSeoBot(botDeps(store, facts), { trigger: "manual", actor: ADMIN, budgetMs: 60_000 });
    const bot = (await store.listSeoChanges({ offset: 0, limit: 50 })).items.filter((c) => c.runId !== null);
    expect(bot).toEqual([]);
    expect(await releasePageTexts(store, who("/docs/a"))).toBe(true);
    expect(await store.getSeoOverride("/docs/a", "en")).toMatchObject({ source: "bot", title: "Connect Shopify · Yallapp" });
    expect(await releasePageTexts(store, who("/docs/a"))).toBe(false);
  });

  it("refuses texts that are too long, name registration details or a share image that isn't https or a site path", () => {
    expect(pageTextProblem({ title: "x".repeat(256), description: "", image: "" })).toBe("too_long");
    expect(pageTextProblem({ title: "Webek Ltd · MERSIS 0123456789012345", description: "", image: "" })).toBe("registration");
    expect(pageTextProblem({ title: "Fine", description: "Fine.", image: "http://example.test/a.png" })).toBe("image");
    expect(pageTextProblem({ title: "Fine", description: "Fine.", image: "https://cdn.example.test/a.png" })).toBeNull();
    expect(cleanImage("//evil.test/a.png")).toBe("invalid");
    expect(cleanImage("https://user:pass@cdn.test/a.png")).toBe("invalid");
    expect(cleanImage("/images/a.png")).toBe("/images/a.png");
    expect(cleanImage("  ")).toBeNull();
  });
});

describe("277 SEO pages: hidden from search and out of the sitemap", () => {
  it("logs both switches, undoes them, and drops an override that sets nothing", async () => {
    const store = new MemoryStore();
    const hide = await setPageSwitch(store, who("/contact", "tr"), "noindex", true);
    expect(hide).toMatchObject({ field: "noindex", beforeValue: null, afterValue: "1", reason: "manual", afterText: "Hidden from search engines (noindex)" });
    expect(await setPageSwitch(store, who("/contact", "tr"), "noindex", true)).toBeNull();
    const out = await setPageSwitch(store, who("/contact", "tr"), "sitemap", true);
    const saved = await store.getSeoOverride("/contact", "tr");
    expect(saved).toMatchObject({ noindex: true, noSitemap: true });
    expect(fieldValue(saved, "sitemap")).toBe("1");
    expect(hasOwnText(saved)).toBe(false);

    await undoSeoChange(store, hide!.id, ADMIN, NOW);
    expect(await store.getSeoOverride("/contact", "tr")).toMatchObject({ noindex: false, noSitemap: true });
    await undoSeoChange(store, out!.id, ADMIN, NOW);
    expect(await store.getSeoOverride("/contact", "tr")).toBeNull();
    expect(isEmptyOverride(emptyOverride("/x", "en", ADMIN, NOW))).toBe(true);
  });

  it("tells search engines not to list a hidden page and shows the team's share image", () => {
    const meta: Metadata = { title: "Pricing", description: "Built in.", openGraph: { title: "Pricing", images: ["/og.png"] }, twitter: { card: "summary_large_image" }, robots: { index: true } };
    const hidden = applySeoOverride(meta, { title: null, description: null, ogTitle: null, ogDescription: null, ogImage: null, noindex: true });
    expect(hidden.robots).toEqual(HIDDEN_ROBOTS);
    expect(hidden.title).toBe("Pricing");
    const image = applySeoOverride(meta, { title: "Plans · Yallapp", description: null, ogTitle: null, ogDescription: null, ogImage: "https://cdn.test/plans.png", noindex: false });
    expect(image.openGraph?.images).toEqual([{ url: "https://cdn.test/plans.png", alt: "Plans · Yallapp" }]);
    expect(image.twitter).toMatchObject({ card: "summary_large_image", images: [{ url: "https://cdn.test/plans.png", alt: "Plans · Yallapp" }] });
    expect(image.robots).toEqual({ index: true });
  });

  it("leaves hidden and unlisted pages out of the sitemap, in their language only", () => {
    const overrides = new Map<string, Pick<SeoOverride, "noindex" | "noSitemap">>([
      ["ar:/pricing", { noindex: true, noSitemap: false }],
      ["en:/", { noindex: false, noSitemap: true }],
      ["tr:/contact", { noindex: false, noSitemap: false }],
    ]);
    expect(hiddenFromSitemap(overrides, `${BASE}/ar/pricing`, BASE)).toBe(true);
    expect(hiddenFromSitemap(overrides, `${BASE}/pricing`, BASE)).toBe(false);
    expect(hiddenFromSitemap(overrides, BASE, BASE)).toBe(true);
    expect(hiddenFromSitemap(overrides, `${BASE}/tr`, BASE)).toBe(false);
    expect(hiddenFromSitemap(overrides, `${BASE}/tr/contact`, BASE)).toBe(false);
    expect(hiddenFromSitemap(null, `${BASE}/ar/pricing`, BASE)).toBe(false);
  });
});

describe("277 SEO pages: Google's result preview", () => {
  it("cuts by width at a whole word with an ellipsis, and keeps a text that fits", () => {
    const { titleFont, titlePx } = SERP_LIMITS.desktop;
    expect(fitWidth("Pricing · Yallapp", titleFont, titlePx)).toMatchObject({ text: "Pricing · Yallapp", cut: false });
    const long = fitWidth("Build a mobile app for your restaurant, café, shop or academy without code and publish it today · Yallapp", titleFont, titlePx);
    expect(long.cut).toBe(true);
    expect(long.text.endsWith(" …")).toBe(true);
    expect(estimateWidth(long.text, titleFont)).toBeLessThanOrEqual(titlePx);
    expect(fitWidth("x".repeat(200), titleFont, 100).text.length).toBeLessThan(200);
  });

  it("shows the address as Google does and knows which pages draw their own share image", () => {
    expect(breadcrumbOf("https://www.yallapp.com.tr/ar/docs/shopify")).toEqual({ site: "yallapp.com.tr", trail: ["ar", "docs", "shopify"] });
    expect(drawsOwnShareImage("/")).toBe(true);
    expect(drawsOwnShareImage("/docs/shopify")).toBe(true);
    expect(drawsOwnShareImage("/contact")).toBe(false);
    expect(drawsOwnShareImage("/docs")).toBe(false);
  });
});
