import { teamWith, textsOf, walk, type Team } from "./admin-content-kit";
import { BASE, seedSeo } from "./admin-content-seo-data";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { seoBotSetting } from "@/lib/seo-bot/settings";
import { clearSeoOverrideCache } from "@/lib/seo-bot/overrides";
import type { SeoChange } from "@/lib/seo-bot/types";
import { pageId } from "@/lib/staff/content/collections/seo-kit";
import { searchId } from "@/lib/staff/content/collections/seo-overview";
import { seoArea } from "@/lib/staff/content/collections/seo";

/** 326 Admin › SEO in Yallapp Business. */

/* eslint-disable @typescript-eslint/no-explicit-any */

let team: Team;
let change: SeoChange;
const asked: string[] = [];
const PRICING = pageId("en", "/pricing");

async function open(role: "owner" | "viewer" = "owner") {
  team = await teamWith(role);
  vi.stubEnv("APP_URL", BASE);
  clearSeoOverrideCache();
  asked.length = 0;
  vi.stubGlobal("fetch", async (url: string | URL | Request) => {
    asked.push(String(url));
    return new Response(JSON.stringify({ lighthouseResult: { categories: { performance: { score: 0.77 } }, audits: {} } }), { headers: { "content-type": "application/json" } });
  });
  change = (await seedSeo(team.store, new Date())).change;
}
beforeEach(() => open());

const titled = (page: any, title: string) => page.sections.find((s: any) => s.title === title);
const texts = (page: unknown) => textsOf(page).join("\n");
const acts = (page: any): string[] => [...page.actions, ...page.sections.flatMap((s: any) => s.actions ?? [])].map((a: any) => a.id);

describe("326 SEO overview from the phone", () => {
  it("shows the bot, the figures, the week, the trend, the issues, the pages to look at and the runs", async () => {
    const page = await team.item("seo");
    expect(page.status).toEqual({ label: "Working: fixes by itself", tone: "good" });
    const tiles = page.sections.find((s: any) => s.tiles?.length === 6).tiles;
    expect(tiles.map((t: any) => t.label)).toEqual(["Health score", "Pages", "Issues", "Broken links", "Speed on phones", "Changes"]);
    expect(tiles[3]).toMatchObject({ value: "1", tone: "bad", to: { collection: "seo-links" } });
    expect(tiles[4].value).toBe("67");
    expect(titled(page, "This week").tiles[0]).toMatchObject({ value: "88", change: "↑ 8", tone: "good" });
    expect(titled(page, "This week").tiles[2]).toMatchObject({ change: "↓ 3", tone: "good" });
    expect(titled(page, "Keywords that moved").lines[0]).toMatchObject({ title: "app builder", amount: "8.0 → 4.0", status: { label: "Up" }, to: { collection: "seo-search" } });
    expect(titled(page, "Health score over time").chart).toMatchObject({ kind: "line", series: [{ values: [71, expect.any(Number)] }] });
    expect(titled(page, "Issues by kind").lines.find((l: any) => l.title === "Title too short")).toMatchObject({ amount: "1", to: { collection: "seo-audit", picks: { type: "title_short" } } });
    expect(titled(page, "Pages to look at").lines.at(-1).to).toMatchObject({ collection: "seo-pages", picks: { issues: "any" } });
    expect(titled(page, "Last runs").lines[0].detail).toContain("3 redirects added from the link check.");
    team.speak("ar");
    expect(titled(await team.item("seo"), "آخر مرات التشغيل").lines[0].detail).toContain("أُضيف 3 من التحويلات من فحص الروابط.");
  });

  it("pauses the bot, lets it work again and starts a run", async () => {
    const paused = await team.act("seo", "pause", { id: "page" });
    expect(paused.body.message).toMatch(/^The SEO bot is paused/);
    expect(paused.body.item.status.tone).toBe("warn");
    expect((await seoBotSetting(team.store)).paused).toBe(true);
    expect((await team.act("seo-changes", "resume")).body.message).toBe("The SEO bot works again.");
    expect((await seoBotSetting(team.store)).paused).toBe(false);
  });

  it("says the bot hasn't run on a new site, and runs it", async () => {
    team = await teamWith();
    vi.stubEnv("APP_URL", BASE);
    const page = await team.item("seo");
    expect(texts(page)).toContain("The bot hasn't run yet.");
    for (const kind of ["seo-audit", "seo-links", "seo-speed", "seo-rankings", "seo-keywords"]) expect(texts(await team.item(kind))).toMatch(/No (audit|link check|speed checks|keywords) yet|Rankings need Search Console/);
    const ran = await team.act("seo", "run", { id: "page" });
    expect(ran.status).toBe(200);
    expect(ran.body.message).toMatch(/^The SEO bot (ran|started)/);
    expect((await team.store.listSeoRuns(1))[0]).toMatchObject({ trigger: "manual", startedBy: "boss@yallapp.test" });
  }, 60_000);
});

describe("326 SEO pages from the phone", () => {
  it("lists them, filters them by every choice and searches their texts", async () => {
    const all = await team.list("seo-pages");
    expect(all.total).toBe(5);
    expect(all.picks.map((p: any) => p.name)).toEqual(["lang", "kind", "issues", "state"]);
    expect(all.items.find((i: any) => i.id === PRICING)).toMatchObject({ title: "/pricing", subtitle: "App builder pricing and plans · Yallapp", meta: expect.arrayContaining(["English", "Bot's texts", "Phones 41"]) });
    const count = async (picks: Record<string, string>) => (await team.list("seo-pages", Object.fromEntries(Object.entries(picks).map(([k, v]) => [`pick.${k}`, v])))).total;
    expect(await count({ lang: "ar" })).toBe(1);
    expect(await count({ kind: "solution" })).toBe(2);
    expect(await count({ state: "edited" })).toBe(1);
    expect(await count({ issues: "team" })).toBe(1);
    expect((await count({ issues: "any" })) + (await count({ issues: "none" }))).toBe(5);
    expect((await team.list("seo-pages", { "pick.lang": "ar" })).head[0].text).toBe("1 of 5 pages");
    expect((await team.list("seo-pages", { q: "ar/pricing" })).total).toBe(1);
  });

  it("shows a page in full: preview with lengths, issues, speed, links, searches and history", async () => {
    const page = await team.item("seo-pages", PRICING);
    expect(page.link).toBe(`${BASE}/pricing`);
    const google = titled(page, "In Google's results");
    expect(google.lines[0]).toMatchObject({ title: "App builder pricing and plans · Yallapp", status: { label: "Computer" } });
    expect(google.lines[0].detail).toContain("https://example.com › pricing");
    expect(google.facts[0].value).toMatch(/^39 characters, best 30 to 60 · about \d+ of 600 px$/);
    expect(titled(page, "When shared").facts[0].value).toBe("The page's own share image");
    expect(titled(page, "Phone").tiles.map((t: any) => t.value)).toEqual(["41", "4.8 s", "0.28", "240 ms"]);
    expect(titled(page, "Computer").text).toBe("PageSpeed Insights gave no score");
    expect(titled(page, "Broken links on this page").lines[0].title).toBe("/old-pricing");
    expect(titled(page, "What people search to find it").table.rows[0].cells).toEqual(["app builder", "12", "300", "6.3"]);
    expect(titled(page, "History").lines[0].to).toMatchObject({ collection: "seo-changes", item: String(change.id) });
    expect(page.children.map((x: any) => x.collection)).toEqual(["seo-page-texts", "seo-pages", "seo-pages"]);
    expect(page.children[0].to).toMatchObject({ as: "single", parent: PRICING });
    expect(titled(await team.item("seo-pages", pageId("en", "/solutions/academy")), "Pages that could link here").lines[0].to.item).toBe(PRICING);
    expect((await team.call("GET", "content/seo-pages/items/en.L2FkbWlu")).status).toBe(404);
  });

  it("previews the texts as typed without saving, then saves them as the team's", async () => {
    const up = { parent: PRICING };
    const form = await team.form("seo-page-texts", up);
    expect(form.values.title).toBe("App builder pricing and plans · Yallapp");
    expect(form.fields.map((f: any) => f.name)).toEqual(["title", "description", "image", "focus"]);
    const long = "A title that goes on and on about the prices of apps for shops, schools and restaurants";
    const seen = await team.act("seo-page-texts", "preview", { parent: PRICING, values: { ...form.values, title: long, focus: "prices" } });
    expect(seen.body.shows[0].lines[0].title).toMatch(/…$/);
    expect(seen.body.shows[0].facts[0]).toMatchObject({ tone: "bad", value: expect.stringContaining("Google cuts it") });
    expect(titled({ sections: seen.body.shows }, "Focus keyword checks").lines[0]).toMatchObject({ title: "In the title", status: { label: "Yes" } });
    expect((await team.store.getSeoOverride("/pricing", "en"))?.title).toBe("App builder pricing and plans · Yallapp");

    const saved = await team.save("seo-page-texts", { title: "Plans and prices of your own app", image: "/images/prices.png", focus: "app prices" }, { single: true, ...up });
    expect(saved.body.message).toMatch(/^Saved\./);
    expect(await team.store.getSeoOverride("/pricing", "en")).toMatchObject({ source: "team", title: "Plans and prices of your own app", ogImage: "/images/prices.png", focusKeyword: "app prices" });
    expect((await team.save("seo-page-texts", {}, { single: true, ...up })).body.message).toBe("Nothing changed.");

    team.speak("ar");
    const bad = await team.save("seo-page-texts", { image: "javascript:alert(1)" }, { single: true, ...up });
    expect(bad).toMatchObject({ status: 400, body: { errors: { image: expect.stringContaining("صورة المشاركة") } } });
    expect((await team.save("seo-page-texts", { title: "Tax number 1234567890" }, { single: true, ...up })).status).toBe(409);
  });

  it("locks, hides, takes out of the sitemap, gives back and checks the speed", async () => {
    const press = (action: string, id = PRICING, values?: Record<string, unknown>) => team.act("seo-pages", action, { id, values });
    expect((await press("lock")).body.item.subtitle).toContain("Locked");
    expect((await press("unlock")).body.message).toMatch(/^Unlocked/);
    const out = await press("unlist");
    expect(out.body.message).toMatch(/^Taken out of the sitemap/);
    expect(acts(out.body.item)).toContain("list");
    await press("list");
    const hidden = await press("hide");
    expect(hidden.body.item.status).toEqual({ label: "Hidden from search", tone: "bad" });
    expect(acts(hidden.body.item)).not.toContain("list");
    await press("show");
    expect(await team.store.getSeoOverride("/pricing", "en")).toMatchObject({ noindex: false, noSitemap: false, locked: false });

    await team.save("seo-page-texts", { title: "Plans and prices of your own app" }, { single: true, parent: PRICING });
    expect((await press("release")).body.item.subtitle).toContain("Bot's texts");

    // The home page only with a ticked yes.
    const home = pageId("en", "/");
    expect(await press("hide", home)).toMatchObject({ status: 400, body: { errors: { confirm: expect.any(String) } } });
    expect((await press("hide", home, { confirm: "on" })).status).toBe(200);
    expect((await team.store.getSeoOverride("/", "en"))?.noindex).toBe(true);

    expect((await press("speed")).body.message).toMatch(/^Speed check started/);
    await team.settle();
    expect(asked.filter((u) => u.includes("pagespeedonline"))).toHaveLength(2);
    expect((await team.store.listSeoSpeed()).find((s) => s.path === "/pricing" && s.strategy === "desktop")?.score).toBe(77);
  });
});

describe("326 what the SEO bot's checks found, from the phone", () => {
  it("the audit by type and page by page, for a language or a type", async () => {
    const byType = await team.item("seo-audit");
    expect(byType.picks.find((p: any) => p.name === "type").options.map((o: any) => o.label)).toContain("Title too short (1)");
    expect(titled(byType, "Title too short (1)")).toMatchObject({ text: "Bot fixes", lines: [{ title: "/pricing", detail: "English · 17 characters (at least 30)", to: { item: PRICING } }] });
    expect(titled(byType, "Canonical address missing (1)").text).toBe("For the team");
    const pages = await team.item("seo-audit", "page", { "pick.view": "pages", "pick.lang": "en" });
    const line = pages.sections.at(-1).lines.find((l: any) => l.title === "/pricing");
    expect(line.detail).toContain("Text set by the bot");
    expect(pages.sections.at(-1).lines).toHaveLength(3);
    expect(texts(await team.item("seo-audit", "page", { "pick.lang": "tr", "pick.type": "title_short" }))).toContain("No issues here");
  });

  it("broken links with their redirect, pages few link to, and pages with errors", async () => {
    const page = await team.item("seo-links");
    expect(titled(page, "Broken links").lines[0]).toMatchObject({ title: "/old-pricing", status: { label: "404" }, to: { collection: "seo-redirect-suggestions" } });
    expect(titled(page, "Broken links").lines[0].detail).toBe("On 2 pages: /pricing\nRedirect to /pricing");
    expect(titled(page, "Pages few others link to").lines[0].detail).toContain("/pricing could link here · shares academy, app");
    expect(titled(page, "Sitemap pages that answered an error").lines[0].status.label).toBe("500");
    expect(titled(await team.item("seo-links", "page", { "pick.lang": "tr" }), "Broken links").text).toBe("No broken links.");
  });

  it("the pages' speed, the slowest first, and a check of the next ones", async () => {
    const page = await team.item("seo-speed");
    const lines = titled(page, "Pages, the slowest first").lines;
    expect(lines.map((l: any) => [l.title, l.amount])).toEqual([["/pricing", "41"], ["/", "92"]]);
    expect(lines[0].detail).toContain("LCP 4.8 s ⚠ · CLS 0.28 ⚠ · INP 240 ms ⚠");
    expect(titled(page, "Scores").chart).toMatchObject({ kind: "share", series: [{ values: [1, 0, 1] }] });
    expect(titled(await team.item("seo-speed", "page", { "pick.on": "desktop" }), "Pages, the slowest first").lines[0].detail).toContain("PageSpeed Insights gave no score");
    expect((await team.act("seo-speed", "check", { id: "page" })).body.message).toMatch(/^Speed check started/);
    await team.settle();
    expect(asked.length).toBeGreaterThan(2);
    vi.stubEnv("APP_URL", "https://yallapp.test");
    expect(acts(await team.item("seo-speed"))).toEqual([]);
  }, 60_000);

  it("the rankings, a search of its own, and the keywords beside the competitors", async () => {
    const page = await team.item("seo-rankings");
    const tiles = page.sections[0].tiles;
    expect(tiles.map((t: any) => t.label)).toEqual(["Clicks", "Impressions", "Average position", "Searches"]);
    expect(tiles[0].value).toBe("315");
    const position = titled(page, "Average position (higher on the chart is better)").chart.series[0];
    expect([position.values[0], position.texts[0]]).toEqual([-9.5, "9.5"]);
    expect(page.sections.find((s: any) => s.title?.startsWith("Up this week")).lines[0]).toMatchObject({ title: "app builder", amount: "8.0 → 4.0", status: { label: "↑ 4.0", tone: "good" } });
    expect(titled(page, "Down this week").lines[0].title).toBe("متجر");
    const table = page.sections.at(-1).table;
    expect(table.rows[0].cells[1]).toBe("/pricing\nalso /");
    const search = await team.item("seo-search", table.rows[0].to.item, { "pick.range": "90" });
    expect(search.title).toBe("app builder");
    expect(titled(search, "The pages that show for it").lines).toHaveLength(2);

    const words = await team.item("seo-keywords");
    expect(words.picks[0].options).toHaveLength(2);
    expect(titled(words, "Competitors that say it").facts[0]).toMatchObject({ value: "https://rival.example/features", kind: "link" });
    expect(titled(words, "Competitor pages skipped (1)").lines[0].detail).toBe("robots.txt doesn't allow it");
    expect(titled(words, "The gap: competitors' words none of our pages targets").table.rows[0]).toMatchObject({ cells: ["no code app", "English", "/pricing"], to: { item: PRICING } });
    const other = await team.item("seo-keywords", "page", { "pick.k": searchId("en", "no code app") });
    expect(titled(other, "Us and competitors, by keyword").text).toContain("Keyword: no code app");
  });
});

describe("326 SEO changes, redirects and competitors from the phone", () => {
  it("undoes a change, and says when a newer one stands", async () => {
    const list = await team.list("seo-changes");
    expect(list.head[0].title).toBe("The bot is working");
    expect(list.items[0]).toMatchObject({ title: "/pricing", subtitle: "Title: App builder pricing and plans · Yallapp", meta: expect.arrayContaining(["Title too short", "app builder"]) });
    const undone = await team.act("seo-changes", "undo", { id: String(change.id) });
    expect(undone.body).toMatchObject({ message: expect.stringMatching(/^Undone\./), item: { status: { label: "Undone" }, actions: [] } });
    expect(await team.store.getSeoOverride("/pricing", "en")).toBeNull();

    await team.save("seo-page-texts", { title: "The first title of this page" }, { single: true, parent: PRICING });
    const first = (await team.store.listSeoChanges({ offset: 0, limit: 1 })).items[0]!;
    await team.save("seo-page-texts", { title: "The second title of this page" }, { single: true, parent: PRICING });
    team.speak("tr");
    expect(await team.act("seo-changes", "undo", { id: String(first.id) })).toMatchObject({ status: 409, body: { message: expect.stringContaining("Önce daha yeni değişikliği") } });
  });

  it("adds, changes, straightens and removes redirects, and takes a suggestion", async () => {
    const list = await team.list("seo-redirects");
    expect(list.items[0]).toMatchObject({ title: "/first → /second", status: { label: "A chain", tone: "warn" } });
    const chain = list.items[0].id;
    expect((await team.act("seo-redirects", "straighten", { id: chain })).body.message).toMatch(/straight to the end/);
    expect((await team.store.getSeoRedirect(Number(chain)))?.toPath).toBe("/pricing");

    const made = await team.save("seo-redirects", { from: "/ar/old-help", to: "/docs", code: "302", note: "Help moved" });
    expect(made.body).toMatchObject({ id: expect.any(String), message: "Redirect added. It works within a minute." });
    expect(await team.store.getSeoRedirect(Number(made.body.id))).toMatchObject({ fromPath: "/old-help", lang: "ar", toPath: "/docs", code: 302, note: "Help moved" });
    await team.save("seo-redirects", { to: "/pricing" }, { item: made.body.id });
    expect((await team.store.getSeoRedirect(Number(made.body.id)))?.toPath).toBe("/pricing");

    expect(await team.save("seo-redirects", { from: "/pricing", to: "/docs" })).toMatchObject({ status: 400, body: { errors: { from: expect.stringContaining("live page") } } });
    expect(await team.save("seo-redirects", { from: "/x", to: "/x" })).toMatchObject({ status: 400, body: { errors: { to: expect.any(String) } } });
    expect((await team.remove("seo-redirects", made.body.id)).status).toBe(204);
    expect(await team.store.getSeoRedirect(Number(made.body.id))).toBeNull();

    const line = list.head.find((s: any) => s.title === "Suggested").lines[0];
    expect(line.to.collection).toBe("seo-redirect-suggestions");
    expect((await team.item("seo-redirect-suggestions", line.to.item)).subtitle).toBe("Linked from 2 pages, and it answers 404");
    const added = await team.act("seo-redirect-suggestions", "add", { id: line.to.item });
    expect(added.body).toMatchObject({ message: expect.stringMatching(/^Redirect added/), item: null });
    expect((await team.store.listSeoRedirects()).find((r) => r.fromPath === "/old-pricing")).toMatchObject({ lang: "en", toPath: "/pricing", code: 301, note: "Suggested by the link check" });
  }, 60_000);

  it("adds and removes competitors and their pages, and starts again", async () => {
    const before = (await team.list("seo-competitors")).total;
    const made = await team.save("seo-competitors", { name: "Rival / One", url: "https://rival.example/" });
    expect(made.body.message).toBe("Competitor page added.");
    const more = await team.act("seo-competitors", "add-page", { id: made.body.id, values: { url: "rival.example/features" } });
    expect(more.body.item.sections[0].facts.map((f: any) => f.value)).toEqual(["https://rival.example/", "https://rival.example/features"]);
    expect(await team.act("seo-competitors", "add-page", { id: made.body.id, values: { url: "https://rival.example/" } })).toMatchObject({ status: 400, body: { errors: { url: expect.stringContaining("in the list already") } } });
    const less = await team.act("seo-competitors", "remove-page", { id: made.body.id, values: { url: "https://rival.example/" } });
    expect(less.body.item.sections[0].facts).toHaveLength(1);
    expect(await team.save("seo-competitors", { name: "Bad", url: "nowhere" })).toMatchObject({ status: 400 });
    expect((await team.remove("seo-competitors", made.body.id)).status).toBe(204);
    expect((await seoBotSetting(team.store)).competitors).toHaveLength(before);
    await team.remove("seo-competitors", (await team.list("seo-competitors")).items[0].id);
    expect((await team.act("seo-competitors", "reset")).body.message).toMatch(/compare pages name again/);
    expect((await seoBotSetting(team.store)).competitors).toHaveLength(before);
  });

  it("is read by every role and changed by who may", async () => {
    await open("viewer");
    const menu = (await team.menu()).items;
    for (const kind of ["seo", "seo-pages", "seo-changes", "seo-competitors", "seo-redirects", "seo-speed"]) expect(menu.find((i) => i.id === kind), kind).toMatchObject({ group: "seo", read_only: true });
    expect(acts(await team.item("seo"))).toEqual([]);
    expect(acts(await team.item("seo-pages", PRICING))).toEqual([]);
    expect((await team.act("seo", "pause", { id: "page" })).status).toBe(403);
    expect((await team.save("seo-page-texts", { title: "Mine" }, { single: true, parent: PRICING })).status).toBe(403);
    expect((await team.save("seo-redirects", { from: "/a", to: "/pricing" })).status).toBe(403);
  });

  it("opens in three languages", async () => {
    await team.act("seo-pages", "hide", { id: PRICING });
    await walk(
      team,
      seoArea.collections.map((x) => x.id).filter((id) => id !== "seo-page-texts"),
      {
        items: { "seo-pages": [PRICING, pageId("ar", "/pricing"), pageId("en", "/solutions/academy"), pageId("en", "/")], "seo-search": [searchId("en", "app builder")] },
        names: [/^(LCP|CLS|INP)$/, /^https?:/, /^Rival: /, "SEO"],
      },
    );
    for (const lang of ["en", "ar", "tr"] as const) {
      team.speak(lang);
      const form = await team.form("seo-page-texts", { parent: PRICING });
      if (lang === "ar") for (const f of form.fields) expect(f.label, f.name).toMatch(/[\u0600-\u06ff]/);
    }
  }, 60_000);
});
