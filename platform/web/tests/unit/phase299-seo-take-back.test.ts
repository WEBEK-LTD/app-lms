import { beforeEach, describe, expect, it } from "vitest";
import { MemoryStore } from "@/lib/data/memory";
import { BOT_ACTOR, outdated, stepSeoBot, undoSeoChange, type SeoBotDeps } from "@/lib/seo-bot/bot";
import { emptyOverride } from "@/lib/seo-bot/fields";
import { clearSeoOverrideCache } from "@/lib/seo-bot/overrides";
import { saveSeoBotSetting, seoBotSetting } from "@/lib/seo-bot/settings";
import type { SeoChange, SeoChangeReason, SeoPageFacts } from "@/lib/seo-bot/types";
import { NOW } from "./helpers";
import { seoPage } from "./seo-bot-helpers";

/**
 * 299.1 On 25 December 2026 the live site's titles and descriptions carried
 * phrases the SEO bot had cut out of competitors' pages ("Screen protection –
 * Iphone apps", "Already: Yallapp is a no-code app builder…"), and its older
 * texts hid the better ones written in code since. The bot writes no
 * competitor's phrase any more, and takes both kinds back.
 */

const BASE = "https://yallapp.com.tr";
const DESC = "Keep the screens you choose out of screenshots and screen recordings in your Android and iOS app, page by page.";

async function setup(facts: SeoPageFacts[]) {
  const store = new MemoryStore();
  const revalidated: string[][] = [];
  const deps: SeoBotDeps = {
    store,
    now: () => new Date(NOW.getTime() + 86_400_000),
    base: BASE,
    pages: async () => facts.map((f) => ({ lang: f.lang, path: f.path, url: f.url, priority: f.priority })),
    facts: async (_store, page) => facts.find((f) => f.lang === page.lang && f.path === page.path) ?? null,
    env: {},
    revalidate: (paths) => revalidated.push(paths),
    sleep: async () => undefined,
  };
  await saveSeoBotSetting(store, { ...(await seoBotSetting(store)), competitors: [] }, "owner@yallapp.test", NOW);
  let at = 0;
  /** A text the bot wrote in an earlier run, with its row in the history. */
  const wrote = async (path: string, field: "title" | "description", reason: SeoChangeReason, before: { value: string | null; text: string }, after: string, by = BOT_ACTOR) => {
    const when = new Date(NOW.getTime() - 3_600_000 + (at += 1000));
    const current = await store.getSeoOverride(path, "en");
    await store.saveSeoOverride({ ...(current ?? emptyOverride(path, "en", by, when)), source: "bot", [field]: after });
    return store.addSeoChange({
      runId: "an-earlier-run",
      path,
      lang: "en",
      field,
      beforeValue: before.value,
      afterValue: after,
      beforeText: before.text,
      afterText: after,
      reason,
      keyword: null,
      createdAt: when,
      createdBy: by,
      undoneAt: null,
      undoneBy: null,
    });
  };
  const run = (budgetMs = 60_000, clock?: () => number) => stepSeoBot(clock ? { ...deps, clock } : deps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs });
  return { store, deps, revalidated, wrote, run };
}

beforeEach(() => clearSeoOverrideCache());

describe("299.1 the SEO bot takes its own bad texts back", () => {
  it("a competitor's phrase goes, and the page's own words show again; the team sees why in the history and the audit log", async () => {
    const own = "Screen protection: block screenshots in your app · Yallapp";
    const { store, wrote, run, revalidated } = await setup([seoPage({ path: "/docs/protection", title: own, description: DESC })]);
    const title = await wrote("/docs/protection", "title", "keyword_gap", { value: null, text: "Screen protection · Yallapp" }, "Screen protection – Iphone apps · Yallapp");
    const step = await run();
    expect(await store.getSeoOverride("/docs/protection", "en")).toBeNull();
    expect(await store.getSeoChange(title.id)).toMatchObject({ undoneBy: BOT_ACTOR });
    expect(revalidated.flat()).toContain("/docs/protection");
    expect((await store.getSeoRun(step.run!.id))!.summary.notes).toContain("Took back 1 of its own older texts: those pages show their own words again.");
    const audit = (await store.listAuditEntries({ action: "seo.bot_change", offset: 0, limit: 10 })).items;
    expect(audit.map((e) => e.summary)).toEqual([expect.stringContaining("Took back a competitor's words")]);
  });

  it("a phrase added on top of an older text of its own: both go, down to the page's words of today", async () => {
    const { store, wrote, run } = await setup([seoPage({ path: "/solutions/rides", title: "Ride and taxi apps with live driver tracking · Yallapp" })]);
    await wrote("/solutions/rides", "title", "title_short", { value: null, text: "Ride and taxi apps" }, "Ride and taxi apps – Taxi · Yallapp");
    await wrote("/solutions/rides", "title", "keyword_gap", { value: "Ride and taxi apps – Taxi · Yallapp", text: "Ride and taxi apps – Taxi · Yallapp" }, "Ride and taxi apps – Create taxi · Yallapp");
    await run();
    expect(await store.getSeoOverride("/solutions/rides", "en")).toBeNull();
  });

  it("a text made from words the page no longer has goes, and the page's new ones are looked at afresh in the same run", async () => {
    const tooLong = "New Year at Yallapp: the offer has ended, see every plan at its usual price · Yallapp";
    const { store, wrote, run } = await setup([seoPage({ path: "/new-year", title: tooLong })]);
    await wrote("/new-year", "title", "title_long", { value: null, text: "New Year 2027: Yallapp Studio Studio App Business for a year or for life · Yallapp" }, "New Year 2027: Yallapp Studio Studio App Business · Yallapp");
    await run();
    const now = await store.getSeoOverride("/new-year", "en");
    expect(now?.title).toBe("New Year at Yallapp: the offer has ended · Yallapp");
    expect(now?.updatedBy).toBe(BOT_ACTOR);
  });

  it("what still stands stays: a cut of today's words, a searched phrase, the team's own text, a locked page, a text changed since", async () => {
    const long = "Connect your Shopify store · Integrations · Documentation · Yallapp";
    const facts = ["/docs/shopify", "/solutions/restaurant", "/faq", "/pricing", "/compare"].map((path) => seoPage({ path, title: path === "/docs/shopify" ? long : `A good title for ${path} on the site · Yallapp` }));
    const { store, wrote, run } = await setup(facts);
    const cut = "Connect your Shopify store · Integrations · Yallapp";
    await wrote("/docs/shopify", "title", "title_long", { value: null, text: long }, cut);
    const searched = "A good title for restaurants – Food app · Yallapp";
    await wrote("/solutions/restaurant", "title", "keyword_gsc", { value: null, text: facts[1]!.builtInTitle }, searched);
    await wrote("/faq", "title", "keyword_gap", { value: null, text: "FAQ" }, "FAQ – Start building · Yallapp");
    await store.saveSeoOverride({ ...(await store.getSeoOverride("/faq", "en"))!, title: "The team's own title for the questions · Yallapp", source: "team" });
    await wrote("/pricing", "title", "keyword_gap", { value: null, text: "Pricing" }, "Pricing – Grow plans of the month · Yallapp");
    await store.saveSeoOverride({ ...(await store.getSeoOverride("/pricing", "en"))!, locked: true });
    await wrote("/compare", "title", "keyword_gap", { value: null, text: "Compare" }, "Compare – Delivery app builder · Yallapp");
    await store.saveSeoOverride({ ...(await store.getSeoOverride("/compare", "en"))!, title: "Another title that came after it · Yallapp" });
    await run();
    const title = async (path: string) => (await store.getSeoOverride(path, "en"))?.title;
    expect(await title("/docs/shopify")).toBe(cut);
    expect(await title("/solutions/restaurant")).toBe(searched);
    expect(await title("/faq")).toBe("The team's own title for the questions · Yallapp");
    expect(await title("/pricing")).toBe("Pricing – Grow plans of the month · Yallapp");
    expect(await title("/compare")).toBe("Another title that came after it · Yallapp");
  });

  it("a field it took back itself is still its to look after; one the team undid isn't", async () => {
    const long = "Connect your Ticimax store · Integrations · Documentation · Yallapp";
    const { store, wrote, run } = await setup([seoPage({ path: "/docs/ticimax", title: long }), seoPage({ path: "/docs/ikas", title: long.replace("Ticimax", "ikas") })]);
    await wrote("/docs/ticimax", "title", "keyword_gap", { value: null, text: "Ticimax" }, "Ticimax – Need to build an app store · Yallapp");
    const undone = await wrote("/docs/ikas", "title", "keyword_gap", { value: null, text: "ikas" }, "ikas – Need to build an app store · Yallapp");
    expect((await undoSeoChange(store, undone.id, "owner@yallapp.test", NOW)).ok).toBe(true);
    await run();
    expect((await store.getSeoOverride("/docs/ticimax", "en"))?.title).toBe("Connect your Ticimax store · Integrations · Yallapp");
    expect(await store.getSeoOverride("/docs/ikas", "en")).toBeNull();
  });

  it("short of time, it goes on with the rest at the next call", async () => {
    const facts = Array.from({ length: 6 }, (_, i) => seoPage({ path: `/docs/page-${i}`, title: `A page's own title, number ${i}, in full · Yallapp` }));
    const { store, wrote, run } = await setup(facts);
    for (const f of facts) await wrote(f.path, "title", "keyword_gap", { value: null, text: "Page" }, `Page – Text prompt ${f.path} · Yallapp`);
    let tick = 0;
    let step = await run(4000, () => (tick += 700));
    for (let i = 0; i < 40 && step.more; i++) step = await run(4000, () => (tick += 700));
    expect(step.more).toBe(false);
    expect(await store.listSeoOverrides()).toEqual([]);
  });

  it("says why, and nothing for a text whose page it doesn't know", () => {
    const change = (patch: Partial<SeoChange>) => ({ reason: "title_long", field: "title", beforeValue: null, beforeText: "Old", ...patch }) as SeoChange;
    const page = { builtInTitle: "New", builtInDescription: DESC };
    expect(outdated(change({ reason: "keyword_gap" }), undefined)).toBe("a competitor's words");
    expect(outdated(change({}), page)).toBe("made from the page's older text");
    expect(outdated(change({ beforeText: "  New " }), page)).toBeNull();
    expect(outdated(change({ beforeValue: "An override" }), page)).toBeNull();
    expect(outdated(change({}), undefined)).toBeNull();
    expect(outdated(change({ field: "focus" }), page)).toBeNull();
  });
});
