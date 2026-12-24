import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryStore } from "@/lib/data/memory";
import { stepSeoBot, type SeoBotDeps } from "@/lib/seo-bot/bot";
import { ownReadBase, ownSiteFetch } from "@/lib/seo-bot/own-fetch";
import { seoBotDeps } from "@/lib/seo-bot/run";
import { LINK_MAX_STALLS, noAnswerWhy } from "@/lib/seo-bot/stages";
import type { SeoPageFacts } from "@/lib/seo-bot/types";
import { NOW } from "./helpers";
import { seoPage } from "./seo-bot-helpers";

const BASE = "https://yallapp.com.tr";
const OWN = "https://6a1b2c--yallapp.netlify.app";
/** Netlify's `URL`, the site's main address: the only one of its addresses it sets where the site runs. */
const MAIN = "https://yallapp.netlify.app";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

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

describe("282 SEO links: our pages read from Netlify, not through the server in front of it", () => {
  it("takes DEPLOY_URL, else DEPLOY_PRIME_URL, else URL, and nothing that isn't a plain https address of Netlify's", () => {
    const prime = "https://main--yallapp.netlify.app";
    expect(ownReadBase({ DEPLOY_URL: `${OWN}/`, DEPLOY_PRIME_URL: prime, URL: MAIN })).toBe(OWN);
    expect(ownReadBase({ DEPLOY_PRIME_URL: prime, URL: MAIN })).toBe(prime);
    expect(ownReadBase({ DEPLOY_URL: "", DEPLOY_PRIME_URL: "http://localhost:8888", URL: `${MAIN}/` })).toBe(MAIN);
    expect(ownReadBase({ DEPLOY_URL: "http://x.netlify.app" })).toBeNull();
    expect(ownReadBase({ DEPLOY_URL: "https://x.netlify.app/path" })).toBeNull();
    expect(ownReadBase({ APP_URL: BASE })).toBeNull();
    expect(ownReadBase({})).toBeNull();
  });

  it("doesn't take URL when it is the public address: that one goes through the server in front", () => {
    for (const url of [BASE, `${BASE}/`, "https://www.yallapp.com.tr"]) expect(ownReadBase({ URL: url })).toBeNull();
  });

  it("is how the app's own bot reads them, with the variables the live site has: APP_URL and URL, no DEPLOY_URL", async () => {
    vi.stubEnv("APP_URL", BASE);
    vi.stubEnv("URL", MAIN);
    vi.stubEnv("DEPLOY_URL", undefined);
    vi.stubEnv("DEPLOY_PRIME_URL", undefined);
    const asked: string[] = [];
    vi.stubGlobal("fetch", async (url: string) => (asked.push(url), new Response("")));
    const deps = seoBotDeps(new MemoryStore());
    expect(deps.base).toBe(BASE);
    await deps.siteFetch!(BASE);
    await deps.siteFetch!(`${BASE}/ar/pricing`);
    expect(asked).toEqual([MAIN, `${MAIN}/ar/pricing`]);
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

/** The schedule's calls, one after the other, until the run is done (or `max` calls). */
async function calls(deps: SeoBotDeps, max = 10) {
  let step = await stepSeoBot(deps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
  for (let n = 1; n < max && step.more; n += 1) step = await stepSeoBot(deps, { trigger: "schedule", actor: "SEO bot", budgetMs: 60_000 });
  return step;
}

const page = (body = `<a href="/">home</a>`) => new Response(body, { status: 200, headers: { "content-type": "text/html" } });

describe("282 SEO links: a check that couldn't read the site", () => {
  it("tries again on the next calls, then reports nothing, with a note, when none of our pages could be read", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { store, deps } = site(() => Promise.reject(new TypeError("fetch failed", { cause: { code: "ECONNRESET" } })));
    const first = await stepSeoBot(deps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    // The first call that can't reach the site counts nothing and waits for the next.
    expect(first.more).toBe(true);
    const halfway = (await store.getSeoRun(first.run!.id))!;
    expect(halfway.stage).toBe("links");
    expect(halfway.progress?.links?.done).toBe(0);
    expect(halfway.progress?.links?.failed).toEqual([]);
    expect(halfway.progress?.links?.stalls).toBe(1);
    const step = await calls(deps);
    expect(step.run?.status).toBe("done");
    const run = (await store.getSeoRun(step.run!.id))!;
    expect(run.links).toBeNull();
    expect(run.summary.brokenLinks ?? 0).toBe(0);
    expect(run.summary.notes).toContainEqual(expect.stringContaining("couldn't read any of our pages (no answer, ECONNRESET)"));
    // Each call that didn't reach the site says why in the function's log.
    expect(logged.mock.calls.filter(([line]) => String(line).startsWith("[seo] links:"))).toHaveLength(LINK_MAX_STALLS);
    logged.mockRestore();
  });

  it("names the answer when every page was refused alike", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { store, deps } = site(() => new Response("", { status: 403 }));
    const step = await calls(deps);
    const run = (await store.getSeoRun(step.run!.id))!;
    expect(run.links).toBeNull();
    expect(run.summary.notes).toContainEqual(expect.stringContaining("(HTTP 403)"));
    logged.mockRestore();
  });

  it("reads every page from Netlify's address on the live site, where the public one refuses the bot", async () => {
    const { store, deps } = site(() => page());
    const asked: string[] = [];
    const live = async (url: string) => (asked.push(url), url.startsWith(BASE) ? new Response("", { status: 403 }) : page());
    deps.siteFetch = ownSiteFetch(BASE, ownReadBase({ APP_URL: BASE, URL: MAIN }), live);
    const step = await calls(deps);
    const run = (await store.getSeoRun(step.run!.id))!;
    expect(asked).toHaveLength(8);
    expect(asked.every((url) => url.startsWith(MAIN))).toBe(true);
    expect(run.links?.pagesRead).toBe(8);
    expect(run.links?.pagesFailed).toEqual([]);
    expect(run.summary.notes.some((n) => n.includes("link check"))).toBe(false);
  });

  it("gives up with a note when Netlify's URL is the public address itself and it refuses the bot", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { store, deps } = site(() => page());
    const asked: string[] = [];
    deps.siteFetch = ownSiteFetch(BASE, ownReadBase({ APP_URL: BASE, URL: BASE }), async (url) => (asked.push(url), new Response("", { status: 403 })));
    const step = await calls(deps);
    const run = (await store.getSeoRun(step.run!.id))!;
    // The first batch of 6 pages, once a call.
    expect(asked).toHaveLength(6 * LINK_MAX_STALLS);
    expect(asked.every((url) => url.startsWith(BASE))).toBe(true);
    expect(run.links).toBeNull();
    expect(run.summary.notes).toContainEqual(expect.stringContaining("(HTTP 403)"));
    logged.mockRestore();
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

  it("counts nothing from a call that couldn't reach the site, and reads every page on the next (the live run of 20 December)", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    let reachable = false;
    const { store, deps } = site(() => (reachable ? page() : Promise.reject(new TypeError("fetch failed"))));
    const first = await stepSeoBot(deps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    expect(first.more).toBe(true);
    reachable = true;
    const step = await calls(deps);
    const run = (await store.getSeoRun(step.run!.id))!;
    expect(run.links?.pagesFailed).toEqual([]);
    expect(run.links?.broken).toEqual([]);
    expect(run.links?.pagesRead).toBe(8);
    expect(run.summary.notes.some((n) => n.includes("link check"))).toBe(false);
    logged.mockRestore();
  });
});

describe("282 SEO links: a page that gives no answer isn't a page with an error", () => {
  it("reads a page again at once when its connection failed without waiting", async () => {
    const tries = new Map<string, number>();
    const { store, deps } = site((url) => {
      const n = (tries.get(url) ?? 0) + 1;
      tries.set(url, n);
      return url.endsWith("/docs/page-2") && n === 1 ? Promise.reject(new TypeError("fetch failed", { cause: { code: "UND_ERR_SOCKET" } })) : page();
    });
    const step = await stepSeoBot(deps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    const run = (await store.getSeoRun(step.run!.id))!;
    expect(tries.get(`${BASE}/docs/page-2`)).toBe(2);
    expect(run.links?.pagesFailed).toEqual([]);
    expect(run.links?.pagesRead).toBe(8);
  });

  it("leaves out a page that ran out of time twice, says so, and doesn't call pages unlinked from a partial read", async () => {
    const tries = new Map<string, number>();
    const { store, deps } = site((url) => {
      tries.set(url, (tries.get(url) ?? 0) + 1);
      if (url.endsWith("/docs/page-4")) return Promise.reject(new DOMException("The operation was aborted due to timeout", "TimeoutError"));
      return page(`<a href="/">home</a><a href="/docs/page-4">four</a>`);
    });
    const step = await stepSeoBot(deps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    const run = (await store.getSeoRun(step.run!.id))!;
    // Once in the pass, once at its end; a timeout isn't tried again at once.
    expect(tries.get(`${BASE}/docs/page-4`)).toBe(2);
    expect(run.links?.pagesFailed).toEqual([]);
    expect(run.links?.broken).toEqual([]);
    expect(run.links?.pagesRead).toBe(7);
    expect(run.links?.orphans).toEqual([]);
    expect(run.summary.notes).toContainEqual("1 page didn't answer the link check in time (tried twice) and wasn't counted.");
  });

  it("doesn't wait for the next call when pages only ran out of time: slow isn't unreached", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { store, deps } = site(() => Promise.reject(new DOMException("The operation was aborted due to timeout", "TimeoutError")));
    const step = await stepSeoBot(deps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    expect(step.run?.status).toBe("done");
    const run = (await store.getSeoRun(step.run!.id))!;
    expect(run.links).toBeNull();
    expect(run.summary.notes).toContainEqual(expect.stringContaining("couldn't read any of our pages (no answer)"));
    expect(logged).not.toHaveBeenCalled();
    logged.mockRestore();
  });

  it("doesn't call an address outside the sitemap broken when it gave no answer", async () => {
    const { store, deps } = site((url) => {
      if (url.endsWith("/old-page")) return Promise.reject(new TypeError("fetch failed"));
      if (url.endsWith("/gone")) return new Response("", { status: 404 });
      return page(`<a href="/old-page">old</a><a href="/gone">gone</a>`);
    });
    const step = await stepSeoBot(deps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    const run = (await store.getSeoRun(step.run!.id))!;
    expect(run.links?.broken.map((b) => b.target)).toEqual(["/gone"]);
  });

  it("puts why in a few words", () => {
    expect(noAnswerWhy(new DOMException("x", "TimeoutError"))).toBe("no answer in time");
    expect(noAnswerWhy(new TypeError("fetch failed", { cause: { code: "ENOTFOUND" } }))).toBe("no answer, ENOTFOUND");
    expect(noAnswerWhy(new TypeError("fetch failed"))).toBe("no answer, fetch failed");
    expect(noAnswerWhy("x")).toBe("no answer");
  });
});
