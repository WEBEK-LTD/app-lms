import { describe, expect, it } from "vitest";
import { MemoryStore } from "@/lib/data/memory";
import { stepSeoBot, type SeoBotDeps } from "@/lib/seo-bot/bot";
import { setPageTexts } from "@/lib/seo-bot/manual";
import { buildWeeklyReport, reportScoreLine, reportText, weekOf } from "@/lib/seo-bot/report";
import { saveSeoBotSetting, seoBotSetting } from "@/lib/seo-bot/settings";
import type { SeoPageFacts } from "@/lib/seo-bot/types";
import { NOW } from "./helpers";
import { seoPage } from "./seo-bot-helpers";

const BASE = "https://yallapp.com.tr";
const LONG = "Connect your Shopify store · Integrations · Documentation · Yallapp";

function setup(facts: SeoPageFacts[]) {
  const store = new MemoryStore();
  let now = NOW;
  const sent: { to: string; values: Record<string, string> }[] = [];
  const deps: SeoBotDeps = {
    store,
    now: () => now,
    base: BASE,
    adminUrl: "https://app.yallapp.test/",
    pages: async () => facts.map((f) => ({ lang: f.lang, path: f.path, url: f.url, priority: f.priority })),
    facts: async (_store, page) => facts.find((f) => f.lang === page.lang && f.path === page.path) ?? null,
    env: {},
    fetcher: async () => new Response("", { status: 404 }),
    googleFetch: async () => new Response("", { status: 404 }),
    revalidate: () => undefined,
    sleep: async () => undefined,
    recipients: async () => ["Owner@yallapp.test", "seo@yallapp.test", "quiet@yallapp.test"],
    sendReport: async (to, values) => {
      sent.push({ to, values });
    },
  };
  return { store, deps, sent, later: (days: number) => (now = new Date(now.getTime() + days * 86_400_000)), at: () => now };
}

describe("277 SEO weekly report", () => {
  it("knows the week's Monday", () => {
    expect(weekOf(new Date("2031-03-12T10:00:00Z"))).toBe("2031-03-10");
    expect(weekOf(new Date("2031-03-10T00:00:00Z"))).toBe("2031-03-10");
    expect(weekOf(new Date("2031-03-16T23:59:00Z"))).toBe("2031-03-10");
  });

  it("is written once a week by the bot and emailed once to each team member who didn't switch it off", async () => {
    const { store, deps, sent, later, at } = setup([seoPage({ path: "/docs/a", title: LONG }), seoPage({ path: "/contact" })]);
    await saveSeoBotSetting(store, { ...(await seoBotSetting(store)), pageBudget: 0, reportOptOut: ["quiet@yallapp.test"] }, "owner@yallapp.test", NOW);
    await stepSeoBot(deps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    const report = await store.getSeoReport(weekOf(at()));
    expect(report).toMatchObject({ emailDone: true, emailedTo: ["owner@yallapp.test", "seo@yallapp.test"] });
    expect(report!.data.changes.bot).toBe(1);
    expect(sent.map((s) => s.to)).toEqual(["owner@yallapp.test", "seo@yallapp.test"]);
    expect(sent[0]!.values).toMatchObject({ report_url: "https://app.yallapp.test/admin/seo", week_to: report!.data.to });
    expect(sent[0]!.values.summary).toContain("Changes: 1 by the bot, 0 by the team.");

    // The next day's run: the week's report is there, nobody is emailed again.
    later(1);
    await stepSeoBot({ ...deps, now: at }, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    expect(sent).toHaveLength(2);

    // Next week: a new report, and with the weekly email off, no email.
    later(7);
    await saveSeoBotSetting(store, { ...(await seoBotSetting(store)), weeklyEmail: false }, "owner@yallapp.test", at());
    await stepSeoBot({ ...deps, now: at }, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    expect((await store.listSeoReports(5)).map((r) => r.week)).toEqual([weekOf(at()), weekOf(NOW)]);
    expect(sent).toHaveLength(2);
  });

  it("sums the week: changes by the bot and the team, the score before and after, new and fixed issues", async () => {
    const { store, deps, later, at } = setup([seoPage({ path: "/docs/a", title: LONG }), seoPage({ path: "/contact", description: "Short." })]);
    await saveSeoBotSetting(store, { ...(await seoBotSetting(store)), pageBudget: 0, maxChanges: 0 }, "owner@yallapp.test", NOW);
    await stepSeoBot(deps, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    later(8);
    await saveSeoBotSetting(store, { ...(await seoBotSetting(store)), maxChanges: 30 }, "owner@yallapp.test", at());
    await setPageTexts(store, { path: "/contact", lang: "en", by: "owner@yallapp.test", now: at() }, { title: "", description: "Write to the Yallapp team about your app, a partnership or an invoice; we answer within a day.", image: "" }, { title: "", description: "Short.", image: null });
    await stepSeoBot({ ...deps, now: at }, { trigger: "manual", actor: "owner@yallapp.test", budgetMs: 60_000 });
    const data = await buildWeeklyReport(store, at());
    expect(data.changes).toMatchObject({ bot: 1, team: 1, undone: 0 });
    expect(data.score.before).not.toBeNull();
    expect(data.score.after!).toBeGreaterThan(data.score.before!);
    expect(data.issues.before).toBeGreaterThan(data.issues.now);
    expect(data.issues.fixed).toBeGreaterThan(0);
    expect(data.keywords.connected).toBe(false);
    const text = reportText(data);
    expect(text).toContain(`Health score: ${data.score.before} → ${data.score.after}/100`);
    expect(text).toContain("Search Console isn't connected");
    expect(reportScoreLine(data)).toBe(`${data.score.before} → ${data.score.after}`);
  });
});
