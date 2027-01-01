import { teamWith, textsOf, walk, type Team } from "./admin-content-kit";
import { BASE, seedSeo } from "./admin-content-seo-data";
import { KEY } from "./helpers";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { gscSetting, saveGscSetting, seoBotSetting } from "@/lib/seo-bot/settings";
import { readSeoSiteSettings } from "@/lib/seo-bot/site-cache";
import { encryptSetting } from "@/lib/settings/platform";
import { seoSettingsArea } from "@/lib/staff/content/collections/seo-settings";

/** 326 Admin › SEO › Settings in Yallapp Business. */

/* eslint-disable @typescript-eslint/no-explicit-any */

const SECTIONS = ["seo-titles", "seo-social", "seo-schema", "seo-verification", "seo-robots", "seo-sitemap", "seo-indexing", "seo-indexnow", "seo-automation", "seo-transfer"];
const ARABIC = /[\u0600-\u06ff]/;

let team: Team;
const asked: { url: string; body: string }[] = [];

async function open(role: "owner" | "viewer" = "owner") {
  team = await teamWith(role);
  vi.stubEnv("APP_URL", BASE);
  vi.stubEnv("SEARCH_CONSOLE_CLIENT_ID", "client-id");
  vi.stubEnv("SEARCH_CONSOLE_CLIENT_SECRET", "client-secret");
  asked.length = 0;
  vi.stubGlobal("fetch", async (url: string | URL | Request, init?: RequestInit) => {
    asked.push({ url: String(url), body: String(init?.body ?? "") });
    return new Response("{}", { status: 200 });
  });
}
beforeEach(() => open());

const site = () => readSeoSiteSettings(team.store);
const save = (kind: string, values: Record<string, unknown>) => team.save(kind, values, { single: true });
const buttons = (form: any): string[] => [...(form.tools ?? []), ...(form.head ?? []).flatMap((s: any) => s.actions ?? [])].map((a: any) => a.id);
const facts = (page: any, title: string) => page.sections.find((s: any) => s.title === title);
const texts = (value: unknown) => textsOf(value).join("\n");

async function connected(property: string | null = "sc-domain:example.com") {
  await saveGscSetting(team.store, { refreshTokenEncrypted: encryptSetting("seoGsc", "refresh-token", KEY), property, connectedBy: "boss@yallapp.test", connectedAt: new Date().toISOString(), lastError: property ? null : "The Google account can't read the site's Search Console property." }, "boss@yallapp.test", new Date());
}

describe("326 SEO settings: the bot and Search Console", () => {
  it("shows what the bot does a run, changes it, and says what is wrong", async () => {
    const page = await team.item("seo-settings");
    expect(facts(page, "The bot").facts.map((f: any) => f.value)).toEqual(["30", "12", "1,000", "6", "Off", "On"]);
    expect(page.children.map((x: any) => [x.collection, x.to.as])).toEqual(SECTIONS.map((id) => [id, "single"]));
    const action = facts(page, "The bot").actions[0];
    expect(action.values).toMatchObject({ maxChanges: "30", weeklyEmail: "on", suggestions: "" });
    const saved = await team.act("seo-settings", "bot", { id: "page", values: { ...action.values, maxChanges: "5", suggestions: "on", weeklyEmail: "" } });
    expect(saved.body.message).toBe("Settings saved.");
    expect(await seoBotSetting(team.store)).toMatchObject({ maxChanges: 5, pageBudget: 12, suggestions: true, weeklyEmail: false });
    expect(await team.act("seo-settings", "bot", { id: "page", values: { ...action.values, maxChanges: "900" } })).toMatchObject({ status: 409, body: { message: expect.stringContaining("0 to 100") } });
  });

  it("stops and starts the weekly report for the person", async () => {
    expect((await team.act("seo-settings", "report-off", { id: "page" })).body.message).toMatch(/won't get/);
    expect((await seoBotSetting(team.store)).reportOptOut).toEqual(["boss@yallapp.test"]);
    expect((await team.act("seo-settings", "report-on", { id: "page" })).body.message).toMatch(/You'll get/);
    expect((await seoBotSetting(team.store)).reportOptOut).toEqual([]);
  });

  it("says where Search Console stands and disconnects it, never showing its token", async () => {
    const state = async () => facts(await team.item("seo-settings"), "Google Search Console").facts[0];
    expect(await state()).toMatchObject({ value: "Not connected", tone: "warn" });
    await connected(null);
    expect(await state()).toMatchObject({ value: "Connected, no property", tone: "warn" });
    await connected();
    const page = await team.item("seo-settings");
    expect(facts(page, "Google Search Console").facts.map((f: any) => f.value)).toEqual(expect.arrayContaining(["Connected", "sc-domain:example.com", "boss@yallapp.test"]));
    expect(JSON.stringify(page)).not.toContain((await gscSetting(team.store))!.refreshTokenEncrypted);
    const gone = await team.act("seo-settings", "disconnect", { id: "page" });
    expect(gone.body.message).toMatch(/disconnected/);
    expect(await gscSetting(team.store)).toBeNull();
    expect(asked).toEqual([{ url: "https://oauth2.googleapis.com/revoke", body: "token=refresh-token" }]);
    vi.stubEnv("SEARCH_CONSOLE_CLIENT_SECRET", "");
    expect(await state()).toMatchObject({ value: "Not set up" });
    expect(texts(await team.item("seo-rankings"))).toContain("SEARCH_CONSOLE_CLIENT_ID");
  });
});

describe("326 SEO settings: the website's sections", () => {
  it("titles: saved, previewed as typed, undone, and what is wrong beside its field", async () => {
    const form = await team.form("seo-titles");
    expect(form.fields).toHaveLength(3 * 6 + 9 * 2);
    expect(texts(form.head)).toContain("Not changed yet");
    const typed = { ...form.values, "s.langs.en.separator": "|", "s.langs.en.brand": "Yallapp Apps", "s.kinds.solution.title": "%title% %sep% Solutions" };
    const seen = await team.act("seo-titles", "preview", { values: { ...typed, previewKind: "solution", previewLang: "en" } });
    expect(seen.body.shows[0].lines[0]).toMatchObject({ title: "Academy app | Solutions", status: { label: "Solution · English" } });
    const home = await team.act("seo-titles", "preview", { values: { ...typed, "s.langs.ar.homeTitle": "ابنِ تطبيقك", previewKind: "home", previewLang: "ar" } });
    expect(home.body.shows[0].lines[0].title).toBe("ابنِ تطبيقك");
    expect((await site()).titles.langs.en.brand).toBeNull();

    expect((await save("seo-titles", { "s.langs.en.separator": "|", "s.langs.en.brand": "Yallapp Apps", "s.kinds.solution.title": "%title% %sep% Solutions" })).body.message).toMatch(/^Saved\./);
    expect((await site()).titles).toMatchObject({ langs: { en: { separator: "|", brand: "Yallapp Apps" } }, kinds: { solution: { title: "%title% %sep% Solutions" } } });
    expect((await save("seo-titles", {})).body.message).toBe("Nothing changed.");

    team.speak("ar");
    const bad = await save("seo-titles", { "s.langs.en.template": "%brand% %page%", "s.kinds.doc.description": "Same for all" });
    expect(bad.status).toBe(400);
    expect(bad.body.errors).toEqual({
      "s.langs.en.template": "قالب العنوان (الإنجليزية): %page% ليس متغيرًا معروفًا. استخدم %title%, %sep%, %brand%, %kind%.",
      "s.kinds.doc.description": "قالب وصف (التوثيق): يجب أن يحتوي على %description%، وإلا ظهر النص نفسه في كل الصفحات من هذا النوع.",
    });
    team.speak("en");
    expect(buttons(await team.form("seo-titles"))).toEqual(["preview", "undo"]);
    expect((await team.act("seo-titles", "undo")).body.message).toMatch(/before its last change/);
    expect((await site()).titles.langs.en.brand).toBeNull();
  });

  it("sharing and structured data", async () => {
    await save("seo-social", { "s.image": "/brand/og.png", "s.twitterHandle": "https://x.com/yallapp", "s.twitterCard": "summary", "s.facebookAppId": "123456789", "s.facebookPage": "https://www.facebook.com/yallapp", "s.profiles": "https://www.instagram.com/example\nhttps://www.youtube.com/@example" });
    expect((await site()).social).toEqual({ image: "/brand/og.png", twitterHandle: "@yallapp", twitterCard: "summary", facebookAppId: "123456789", facebookPage: "https://www.facebook.com/yallapp", profiles: ["https://www.instagram.com/example", "https://www.youtube.com/@example"] });
    const bad = await save("seo-social", { "s.facebookAppId": "12ab", "s.profiles": "http://one.example\nhttp://two.example" });
    expect(bad.body.errors).toEqual({ "s.facebookAppId": "Facebook app ID: digits only.", "s.profiles": 'Profiles (https addresses): "http://one.example" isn\'t one.\nProfiles (https addresses): "http://two.example" isn\'t one.' });

    const form = await team.form("seo-schema");
    expect(texts(form.head)).toContain("https://www.instagram.com/example");
    await save("seo-schema", { "s.searchAction": "on", "s.faq": "", "s.email": "Team@Example.com", "s.phone": "+90 555 000 00 00" });
    expect((await site()).schema).toMatchObject({ searchAction: true, offers: true, breadcrumbs: true, faq: false, email: "team@example.com", phone: "+90 555 000 00 00" });
    expect((await save("seo-schema", { "s.email": "nobody" })).body.errors).toEqual({ "s.email": "Contact email: an email address." });
  });

  it("verification, robots.txt with its confirmation, and indexing with its own", async () => {
    await save("seo-verification", { "s.google": '<meta name="google-site-verification" content="abc123_-x">', "s.bing": "0123456789ABCDEF" });
    expect((await site()).verification).toMatchObject({ google: "abc123_-x", bing: "0123456789ABCDEF", yandex: null });
    expect((await team.form("seo-verification")).head.find((s: any) => s.title === "On the site").lines.map((l: any) => l.title)).toEqual(["Google Search Console", "Bing Webmaster Tools"]);
    expect((await save("seo-verification", { "s.yandex": "no!" })).body.errors["s.yandex"]).toMatch(/^Yandex: paste the code/);

    await save("seo-robots", { "s.disallow": "/old/*", "s.blockCrawlers[]": '["GPTBot","CCBot"]' });
    expect((await site()).robots).toEqual({ allow: [], disallow: ["/old/*"], blockCrawlers: ["GPTBot", "CCBot"], blockAll: false });
    expect(texts((await team.form("seo-robots")).head)).toContain("User-Agent: GPTBot");
    expect((await save("seo-robots", { "s.allow": "/dashboard/x", "s.disallow": "/" })).body.errors).toMatchObject({ "s.allow": expect.stringContaining("always stay closed"), "s.disallow": expect.stringContaining("blocks the whole site") });
    expect((await save("seo-robots", { "s.blockAll": "on" })).body.errors).toEqual({ confirm: "Tick the confirmation to keep every crawler out of the whole site." });
    expect((await save("seo-robots", { "s.blockAll": "on", confirm: "on" })).status).toBe(200);
    const closed = await team.form("seo-robots");
    expect(closed.head[0]).toMatchObject({ tone: "bad" });
    expect(closed.fields.some((f: any) => f.name === "confirm")).toBe(false);

    await save("seo-indexing", { "s.noindexKinds[]": '["demo"]' });
    expect((await site()).indexing.noindexKinds).toEqual(["demo"]);
    team.speak("ar");
    expect((await save("seo-indexing", { "s.noindexKinds[]": '["demo","doc","page"]' })).body.errors.confirm).toBe("فعّل التأكيد لإخفاء هذه الأنواع عن محركات البحث: صفحة، التوثيق.");
    expect((await save("seo-indexing", { "s.noindexKinds[]": '["doc"]', confirm: "on" })).status).toBe(200);
    expect((await site()).indexing.noindexKinds).toEqual(["doc"]);
  });

  it("the sitemap's kinds and the bot's automation", async () => {
    const form = await team.form("seo-sitemap");
    expect(form.head[0].tiles[0].value).toMatch(/^\d{2,3}$/);
    expect(form.values["s.kinds.home.include"]).toBe("on");
    await save("seo-sitemap", { "s.kinds.demo.include": "", "s.kinds.doc.priority": "0.4", "s.kinds.doc.changeFrequency": "weekly", "s.exclude": "/demo/studio\n/docs/old/*" });
    expect((await site()).sitemap).toEqual({ kinds: { doc: { include: true, priority: 0.4, changeFrequency: "weekly" }, demo: { include: false, priority: null, changeFrequency: null } }, exclude: ["/demo/studio", "/docs/old/*"] });
    expect((await save("seo-sitemap", { "s.kinds.doc.priority": "7" })).body.errors).toEqual({ "s.kinds.doc.priority": "Documentation priority: 0 to 1." });

    await save("seo-automation", { "s.titles": "", "s.redirects": "auto", "s.langs[]": '["ar"]', "s.neverPaths": "/pricing", "s.protectedWords": "Studio\nCourier", "s.runEvery": "week" });
    expect((await site()).automation).toEqual({ titles: false, descriptions: true, redirects: "auto", langs: ["ar"], neverPaths: ["/pricing"], protectedWords: ["Studio", "Courier"], runEvery: "week" });
    // No language at all is a choice of its own.
    await save("seo-automation", { "s.langs[]": "[]" });
    expect((await site()).automation.langs).toEqual([]);
  }, 60_000);

  it("IndexNow: switched on with its key, a new one, and every page sent", async () => {
    expect(buttons(await team.form("seo-indexnow"))).toEqual([]);
    await save("seo-indexnow", { "s.enabled": "on" });
    const key = (await site()).indexnow.key;
    expect(key).toMatch(/^[a-f0-9]{32}$/);
    const form = await team.form("seo-indexnow");
    expect(form.head.find((s: any) => s.title === "Key file").facts.map((f: any) => f.value)).toEqual(["Served", `${BASE}/${key}.txt`]);
    expect((await team.act("seo-indexnow", "new-key")).body.message).toMatch(/new IndexNow key/);
    expect((await site()).indexnow.key).not.toBe(key);
    expect((await team.act("seo-indexnow", "send-all")).body.message).toMatch(/^Sending the sitemap's pages/);
    await team.settle();
    expect(asked.at(-1)!.url).toBe("https://api.indexnow.org/indexnow");
    expect((await team.form("seo-indexnow")).head.find((s: any) => s.title === "Last submits").lines[0]).toMatchObject({ status: { label: "Taken (200)", tone: "good" } });
  }, 60_000);

  it("exports every setting, and imports one after showing what it changes", async () => {
    await save("seo-automation", { "s.runEvery": "week" });
    const page = await team.form("seo-transfer");
    const name = page.head[0].facts[0];
    expect(name).toMatchObject({ kind: "file", file: "settings" });
    const file = (await team.call("GET", "content/seo-transfer/files/settings")).file!;
    expect(file.name).toMatch(/^yallapp-seo-settings-\d{4}-\d{2}-\d{2}\.json$/);
    const given = JSON.parse(file.content.toString("utf8"));
    expect(given.settings.automation.runEvery).toBe("week");

    const same = await team.act("seo-transfer", "check", { values: { text: JSON.stringify(given) } });
    expect(same.body.shows[0].text).toContain("nothing would change");
    given.settings.automation.runEvery = "day";
    given.bot.maxChanges = 9;
    given.settings.robots.blockAll = true;
    const id = await team.upload("seo.json", JSON.stringify(given));
    const seen = await team.act("seo-transfer", "check", { values: { file: id } });
    expect(seen.body.shows[0]).toMatchObject({ title: "3 settings would change", table: { rows: expect.arrayContaining([{ cells: ["automation.runEvery", "week", "day"] }, { cells: ["bot.maxChanges", "30", "9"] }]) } });
    expect((await site()).automation.runEvery).toBe("week");

    expect((await save("seo-transfer", { file: id })).body.errors).toEqual({ seen: "Check what it changes first, then switch this on." });
    const again = await team.upload("seo.json", JSON.stringify(given));
    expect(await save("seo-transfer", { file: again, seen: "on" })).toMatchObject({ status: 409, body: { message: expect.stringContaining("tick the confirmation to save it") } });
    expect(await save("seo-transfer", { text: JSON.stringify(given), seen: "on", confirm: "on" })).toMatchObject({ status: 200, body: { message: "Imported: 3 settings changed." } });
    expect((await site()).robots.blockAll).toBe(true);
    expect((await seoBotSetting(team.store)).maxChanges).toBe(9);

    team.speak("ar");
    expect((await team.act("seo-transfer", "check", { values: { text: "{" } })).body.message).toContain("هذا ليس ملف JSON");
    given.settings.sitemap.kinds = { doc: { include: true, priority: 9 } };
    expect((await team.act("seo-transfer", "check", { values: { text: JSON.stringify(given) } })).body.message).toContain("خريطة الموقع: أولوية (التوثيق): من 0 إلى 1.");
    expect((await team.act("seo-transfer", "check", { values: {} })).body.errors.file).toMatch(ARABIC);
  });
});

describe("326 SEO settings: who and in which language", () => {
  it("are read by every role and changed by who may", async () => {
    await open("viewer");
    expect((await team.menu()).items.filter((i) => i.id.startsWith("seo-") && i.id === "seo-settings")).toMatchObject([{ read_only: true }]);
    expect((await team.item("seo-settings")).sections.flatMap((s: any) => s.actions ?? [])).toEqual([]);
    for (const kind of SECTIONS) {
      const form = await team.form(kind);
      expect(form.can_save, kind).toBe(false);
      expect(buttons(form), kind).toEqual([]);
    }
    expect((await save("seo-titles", { "s.langs.en.brand": "X" })).status).toBe(403);
    expect((await team.form("seo-transfer")).head[0].facts).toEqual([]);
    expect((await team.call("GET", "content/seo-transfer/files/settings")).status).toBe(404);
  });

  it("open in three languages, each word in Arabic", async () => {
    await seedSeo(team.store, new Date());
    await connected(null);
    await save("seo-robots", { "s.blockAll": "on", confirm: "on" });
    await save("seo-indexnow", { "s.enabled": "on" });
    await save("seo-verification", { "s.google": "abc123_-x" });
    expect(seoSettingsArea.collections.map((x) => x.id)).toEqual(["seo-settings", ...SECTIONS]);
    await walk(team, ["seo-settings"], { names: ["Google Search Console"] });
    const latin = [/^.$/, /^Google Search Console$/, /^Bing Webmaster Tools$/, /^Yandex Webmaster$/, /^Baidu Search Resource Platform$/, /^Pinterest$/, /^[a-z]+\.com$/, /^www\./];
    for (const lang of ["en", "ar", "tr"] as const) {
      team.speak(lang);
      for (const kind of SECTIONS) {
        const form = await team.form(kind);
        if (lang !== "ar") continue;
        const fields = [...form.fields, ...(form.tools ?? []).flatMap((a: any) => a.fields)];
        const words = [form.title, ...fields.flatMap((f: any) => [f.label, f.hint, f.section, ...(f.options ?? []).map((o: any) => o.label)]), ...(form.head ?? []).flatMap((s: any) => [s.title, ...s.facts.map((x: any) => x.label), ...(s.tiles ?? []).map((t: any) => t.label), ...(s.actions ?? []).flatMap((a: any) => [a.label, a.confirm])]), ...(form.tools ?? []).map((a: any) => a.label)].filter(Boolean);
        expect(words.filter((w: string) => !ARABIC.test(w) && /[a-z]{3,}/i.test(w) && !latin.some((l) => l.test(w))), kind).toEqual([]);
      }
    }
  }, 60_000);
});
