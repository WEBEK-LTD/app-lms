import { describe, expect, it } from "vitest";
import { MemoryStore } from "@/lib/data/memory";
import { stepSeoBot, type SeoBotDeps } from "@/lib/seo-bot/bot";
import { closestPage, hrefsOf, pathSimilarity, siteAddress } from "@/lib/seo-bot/links";
import { saveSeoBotSetting, seoBotSetting } from "@/lib/seo-bot/settings";
import { linkCheckable } from "@/lib/seo-bot/stages";
import type { SeoPageFacts } from "@/lib/seo-bot/types";
import { NOW } from "./helpers";
import { seoPage } from "./seo-bot-helpers";

const BASE = "https://yallapp.com.tr";
const html = (...hrefs: string[]) => `<html><body>${hrefs.map((h) => `<a class="x" href="${h}">link</a>`).join("\n")}</body></html>`;

function site(extra = 0) {
  const facts: SeoPageFacts[] = [
    seoPage({ path: "/", title: "Mobile app builder · Yallapp", priority: 1, url: BASE }),
    seoPage({ path: "/pricing", title: "Pricing for the mobile app builder · Yallapp", description: "Plans for your Shopify or WooCommerce store app, monthly or yearly, with a free trial for every plan." }),
    seoPage({ path: "/docs/woocommerce", title: "Connect your WooCommerce store · Yallapp" }),
    seoPage({ path: "/docs/shopify-store", title: "Connect your Shopify store · Yallapp", primaryKeyword: "shopify" }),
    ...Array.from({ length: extra }, (_, i) => seoPage({ path: `/docs/page-${i + 1}`, priority: 0.1 })),
  ];
  const pages: Record<string, { status: number; body?: string }> = {
    [BASE]: { status: 200, body: html("/pricing", "/docs/woocommerce", "/docs/shopify-stor", "/logo.png", "https://elsewhere.test/a", "mailto:hi@yallapp.test", "#top", "/pricing?x=1") },
    [`${BASE}/pricing`]: { status: 200, body: html("/", "https://www.yallapp.com.tr/docs/woocommerce/", "/broken-page", "/api/health") },
    [`${BASE}/docs/woocommerce`]: { status: 200, body: html("/pricing", "/") },
    [`${BASE}/docs/shopify-store`]: { status: 200, body: html("/") },
    [`${BASE}/docs/shopify-stor`]: { status: 404 },
    [`${BASE}/broken-page`]: { status: 500 },
    ...Object.fromEntries(Array.from({ length: extra }, (_, i) => [`${BASE}/docs/page-${i + 1}`, { status: 200, body: html("/") }])),
  };
  const asked: string[] = [];
  const store = new MemoryStore();
  const deps: SeoBotDeps = {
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
    siteFetch: async (url, init) => {
      asked.push(url);
      expect(init?.redirect).toBe("manual");
      const page = pages[url] ?? { status: 404 };
      return new Response(page.body ?? "", { status: page.status, headers: { "content-type": "text/html; charset=utf-8" } });
    },
  };
  return { store, deps, asked };
}

describe("277 SEO links: reading a page's links", () => {
  it("keeps our own pages' addresses, as English addresses with their language, and skips files, other sites and the API", () => {
    const page = `${BASE}/ar/docs`;
    expect(siteAddress("/ar/pricing/", page, BASE)).toEqual({ lang: "ar", path: "/pricing", linked: "/ar/pricing" });
    expect(siteAddress("shopify", `${BASE}/docs/`, BASE)).toEqual({ lang: "en", path: "/docs/shopify", linked: "/docs/shopify" });
    expect(siteAddress("https://www.yallapp.com.tr/tr", page, BASE)).toEqual({ lang: "tr", path: "/", linked: "/tr" });
    expect(siteAddress("/brand/logo.svg", page, BASE)).toBeNull();
    expect(siteAddress("/_next/static/x", page, BASE)).toBeNull();
    expect(siteAddress("https://elsewhere.test/pricing", page, BASE)).toBeNull();
    expect(siteAddress("javascript:void(0)", page, BASE)).toBeNull();
    expect(hrefsOf(`<a href='/a'>A</a><A HREF="/b" class="c">B</A><link href="/style.css"><a name="x">`)).toEqual(["/a", "/b"]);
    expect(linkCheckable("/dashboard/apps")).toBe(false);
    expect(linkCheckable("/docs/shopify")).toBe(true);
  });

  it("finds the page an old address most likely means", () => {
    expect(pathSimilarity("/docs/shopify-stor", "/docs/shopify-store")).toBeGreaterThan(0.8);
    expect(closestPage("/docs/shopify-stor", ["/", "/pricing", "/docs/shopify-store", "/docs/woocommerce"])?.path).toBe("/docs/shopify-store");
    expect(closestPage("/x", ["/"])).toBeNull();
  });
});

describe("277 SEO links: the bot's link check", () => {
  it("reads every page, reports broken links, pages few others link to and a redirect for an old address", async () => {
    const { store, deps, asked } = site();
    const step = await stepSeoBot(deps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    expect(step.run?.status).toBe("done");
    const run = (await store.getSeoRun(step.run!.id))!;
    const links = run.links!;
    expect(links.pagesRead).toBe(4);
    expect(links.broken).toEqual([
      { target: "/broken-page", status: 500, from: [`${BASE}/pricing`], pages: 1 },
      { target: "/docs/shopify-stor", status: 404, from: [BASE], pages: 1 },
    ]);
    expect(links.inbound["en:/pricing"]).toBe(2);
    expect(links.inbound["en:/docs/shopify-store"]).toBeUndefined();
    const orphan = links.orphans.find((o) => o.path === "/docs/shopify-store")!;
    expect(orphan.inbound).toBe(0);
    expect(orphan.suggestions.map((s) => s.path)).toContain("/pricing");
    expect(links.orphans.some((o) => o.path === "/")).toBe(false);
    expect(links.redirects).toEqual([expect.objectContaining({ fromPath: "/docs/shopify-stor", lang: "en", toPath: "/docs/shopify-store" })]);
    expect(run.summary).toMatchObject({ brokenLinks: 2, progress: null });
    // Never the API, files or other sites.
    expect(asked.some((u) => u.includes("/api/") || u.includes("logo.png") || u.includes("elsewhere"))).toBe(false);
  });

  it("goes on in the next call when its time runs out, and is off with no pages to read", async () => {
    const { store, deps } = site(6);
    let clock = NOW.getTime();
    const slowDeps: SeoBotDeps = {
      ...deps,
      now: () => new Date(clock),
      clock: () => clock,
      siteFetch: async (url, init) => {
        clock += 4000;
        return deps.siteFetch!(url, init);
      },
    };
    const setting = await seoBotSetting(store);
    await saveSeoBotSetting(store, { ...setting, linkPages: 10, pageBudget: 0 }, "owner@yallapp.test", NOW);
    let step = await stepSeoBot(slowDeps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 9000 });
    let calls = 1;
    const seen: unknown[] = [];
    while (step.more && calls < 20) {
      seen.push(step.run?.summary.progress);
      step = await stepSeoBot(slowDeps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 9000 });
      calls++;
    }
    // While it reads, the run shows how far it got.
    expect(seen).toContainEqual({ stage: "links", done: 6, total: 10 });
    expect(step.run?.status).toBe("done");
    expect((await store.getSeoRun(step.run!.id))!.links).toMatchObject({ pagesRead: 10, inbound: { "en:/": 9 } });

    const off = site();
    await saveSeoBotSetting(off.store, { ...(await seoBotSetting(off.store)), linkPages: 0 }, "owner@yallapp.test", NOW);
    const quiet = await stepSeoBot(off.deps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    expect((await off.store.getSeoRun(quiet.run!.id))!.links).toBeNull();
    expect(off.asked).toEqual([]);
  });
});
