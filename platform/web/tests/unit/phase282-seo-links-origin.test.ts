import { describe, expect, it } from "vitest";
import { MemoryStore } from "@/lib/data/memory";
import { stepSeoBot, type SeoBotDeps } from "@/lib/seo-bot/bot";
import { ownReadBase, ownSiteFetch } from "@/lib/seo-bot/own-fetch";
import type { SeoPageFacts } from "@/lib/seo-bot/types";
import { NOW } from "./helpers";
import { seoPage } from "./seo-bot-helpers";

const BASE = "https://yallapp.com.tr";
const OWN = "https://6a1b2c--yallapp.netlify.app";

function site(answer: (url: string) => Response | Promise<Response>) {
  const facts: SeoPageFacts[] = [
    seoPage({ path: "/", priority: 1, url: BASE }),
    ...Array.from({ length: 7 }, (_, i) => seoPage({ path: `/docs/page-${i + 1}`, priority: 0.5 })),
  ];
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
    siteFetch: async (url) => answer(url),
  };
  return { store, deps };
}

describe("282 SEO links: our pages read from this deploy's own address", () => {
  it("takes DEPLOY_URL, else DEPLOY_PRIME_URL, and nothing that isn't a plain https address", () => {
    expect(ownReadBase({ DEPLOY_URL: `${OWN}/`, DEPLOY_PRIME_URL: "https://main--yallapp.netlify.app" })).toBe(OWN);
    expect(ownReadBase({ DEPLOY_PRIME_URL: "https://main--yallapp.netlify.app" })).toBe("https://main--yallapp.netlify.app");
    expect(ownReadBase({ DEPLOY_URL: "http://x.test" })).toBeNull();
    expect(ownReadBase({ DEPLOY_URL: "https://x.test/path" })).toBeNull();
    expect(ownReadBase({})).toBeNull();
  });

  it("reads an address of ours from it, and any other address as given", async () => {
    const asked: string[] = [];
    const fetcher = ownSiteFetch(`${BASE}/`, OWN, async (url) => {
      asked.push(url);
      return new Response("");
    });
    await fetcher(BASE);
    await fetcher(`${BASE}/ar/pricing`);
    await fetcher(`${BASE}?x=1`);
    await fetcher(`${BASE}.evil.test/a`);
    await fetcher("https://elsewhere.test/a");
    expect(asked).toEqual([OWN, `${OWN}/ar/pricing`, `${OWN}?x=1`, `${BASE}.evil.test/a`, "https://elsewhere.test/a"]);
    // Without its own address (local runs, tests), the public one.
    const plain: string[] = [];
    await ownSiteFetch(BASE, null, async (url) => (plain.push(url), new Response("")))(`${BASE}/pricing`);
    expect(plain).toEqual([`${BASE}/pricing`]);
  });
});

describe("282 SEO links: a check that couldn't read the site", () => {
  it("reports nothing, with a note, when none of our pages could be read", async () => {
    const { store, deps } = site(() => Promise.reject(new TypeError("fetch failed")));
    const step = await stepSeoBot(deps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    expect(step.run?.status).toBe("done");
    const run = (await store.getSeoRun(step.run!.id))!;
    expect(run.links).toBeNull();
    expect(run.summary.brokenLinks ?? 0).toBe(0);
    expect(run.summary.notes).toContainEqual(expect.stringContaining("couldn't read any of our pages (no answer)"));
  });

  it("names the answer when every page was refused alike", async () => {
    const { store, deps } = site(() => new Response("", { status: 403 }));
    const step = await stepSeoBot(deps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    const run = (await store.getSeoRun(step.run!.id))!;
    expect(run.links).toBeNull();
    expect(run.summary.notes).toContainEqual(expect.stringContaining("(HTTP 403)"));
  });

  it("still reports the pages that answered an error when the others were read", async () => {
    const { store, deps } = site((url) =>
      url.endsWith("/docs/page-3") ? new Response("", { status: 500 }) : new Response(`<a href="/">home</a><a href="/docs/page-3">three</a>`, { status: 200, headers: { "content-type": "text/html" } }),
    );
    const step = await stepSeoBot(deps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    const run = (await store.getSeoRun(step.run!.id))!;
    expect(run.links?.broken).toEqual([expect.objectContaining({ target: "/docs/page-3", status: 500 })]);
    expect(run.summary.notes.some((n) => n.includes("couldn't read"))).toBe(false);
  });
});
