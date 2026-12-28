import { randomUUID } from "node:crypto";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { MemoryStore } from "@/lib/data/memory";
import { createPool, MysqlStore } from "@/lib/data/mysql";
import type { DataStore } from "@/lib/data/store";
import { arrivalOf, deviceOf, isBot, languageOf } from "@/lib/site-analytics/classify";
import { clickOf } from "@/lib/site-analytics/clicks";
import { areaOf, isPagePath, pageName, splitLang } from "@/lib/site-analytics/paths";
import { pruneSiteVisits } from "@/lib/site-analytics/prune";
import { namesTheVisitor } from "@/lib/http";
import { beaconSchema, forgetSalt, markSignUp, OWN_HOSTS, recordBeacon, screenOf, visitorOf, type SiteBeacon, type VisitorFacts } from "@/lib/site-analytics/record";
import { byDay, byHour, percentile75, speedOf } from "@/lib/site-analytics/report";
import type { VisitFilter } from "@/lib/site-analytics/types";

/**
 * 300 The website's own statistics: what is counted and under what name, a
 * visit from its first page to its account, the reports' sums in both stores
 * (MySQL's with YALLAPP_TEST_DATABASE_URL), and that no address is kept.
 */
const url = process.env.YALLAPP_TEST_DATABASE_URL;
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1";
const ANDROID = "Mozilla/5.0 (Linux; Android 16; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36";
const WINDOWS = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0";
const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Safari/605.1.15";
const INSTAGRAM = `${IPHONE.replace("Safari/604.1", "")}Instagram 400.0.0`;

const facts = (over: Partial<VisitorFacts> = {}): VisitorFacts => ({ ip: "203.0.113.7", userAgent: IPHONE, acceptLanguage: "ar-EG,ar;q=0.9,en;q=0.8", country: null, region: null, city: null, community: false, agency: false, signedIn: false, ...over });
const view = (path: string, more: Record<string, unknown> = {}) => ({ t: "view" as const, id: randomUUID(), path, ...more });
const beacon = (...events: object[]): SiteBeacon => beaconSchema.parse({ events, zone: "Africa/Cairo", width: 393, touch: true });
/** 09:30 in Cairo (UTC+2 in winter), a Monday. */
const at = (minutes = 0) => new Date(Date.parse("2026-12-28T07:30:00Z") + minutes * 60_000);
const DAY = { from: "2026-12-28", to: "2026-12-28" };
const WEBSITE: VisitFilter = { area: "website" };

describe("300 what is counted, and under what name", () => {
  it("counts the website, the community and the dashboard apart, and nothing else", () => {
    expect(areaOf("/", false)).toBe("website");
    expect(areaOf("/ar/pricing", false)).toBe("website");
    expect(areaOf("/tr", false)).toBe("website");
    expect(areaOf("/sign-up", false)).toBe("website");
    expect(areaOf("/dashboard/apps", false)).toBe("dashboard");
    expect(areaOf("/start", false)).toBe("dashboard");
    expect(areaOf("/questions/1", true)).toBe("community");
    for (const path of ["/admin", "/admin/analytics", "/agency", "/reset-password/abc", "/api/visit"]) expect(areaOf(path, false), path).toBeNull();
  });

  it("names a page once for its three languages, and no one's own id or name", () => {
    expect(splitLang("/ar/pricing/")).toEqual({ lang: "ar", path: "/pricing" });
    expect(splitLang("/tr")).toEqual({ lang: "tr", path: "/" });
    expect(splitLang("/trending")).toEqual({ lang: "en", path: "/trending" });
    expect(pageName(`/dashboard/orders/${randomUUID()}`, "dashboard")).toBe("/dashboard/orders/:id");
    expect(pageName("/u/ahmed/posts", "community")).toBe("/u/:member/posts");
    expect(pageName("/docs/first-app", "website")).toBe("/docs/first-app");
  });

  it("takes only a path of ours", () => {
    expect(isPagePath("/ar/docs/%D8%A8")).toBe(true);
    for (const bad of ["", "pricing", "//evil.example/x", "/a?b=1", "/a#b", "/a b", '/"><script>', "https://yallapp.com.tr/"]) expect(isPagePath(bad), bad).toBe(false);
  });

  it("leaves out programs, not people", () => {
    for (const ua of ["", "curl/8.5.0", "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)", "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/143.0.0.0 Safari/537.36", "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)", "Mozilla/5.0 (compatible; YallappSEO/1.0; +https://yallapp.com.tr)"]) expect(isBot(ua), ua).toBe(true);
    for (const ua of [IPHONE, ANDROID, WINDOWS, MAC, INSTAGRAM]) expect(isBot(ua), ua).toBe(false);
  });

  it("reads the device, the system and the browser, the one inside an app too", () => {
    expect(deviceOf(IPHONE, true)).toEqual({ device: "phone", os: "iOS", browser: "Safari" });
    expect(deviceOf(ANDROID, true)).toEqual({ device: "phone", os: "Android", browser: "Chrome" });
    expect(deviceOf(WINDOWS, false)).toEqual({ device: "computer", os: "Windows", browser: "Edge" });
    expect(deviceOf(MAC, false)).toMatchObject({ device: "computer", os: "macOS" });
    // An iPad says it is a Mac.
    expect(deviceOf(MAC, true)).toMatchObject({ device: "tablet", os: "iPadOS" });
    expect(deviceOf(ANDROID.replace(" Mobile", ""), true).device).toBe("tablet");
    expect(deviceOf(INSTAGRAM, true).browser).toBe("Inside Instagram");
    expect(screenOf(393)).toBe("390–429 px");
    expect(screenOf(320)).toBe("Under 360 px");
    expect(screenOf(2560)).toBe("1920 px and up");
    expect(screenOf(null)).toBeNull();
    expect(languageOf("ar-EG,ar;q=0.9")).toBe("ar");
    expect(languageOf("*")).toBeNull();
  });

  it("says where a visit came from: a campaign's words, the website, the ad, the app", () => {
    const nothing = { referrer: null, source: null, medium: null, campaign: null, content: null, term: null, click: null, from: null };
    const from = (over: Partial<Record<keyof typeof nothing, string>>, browser = "Chrome") => arrivalOf({ ...nothing, ...over } as Parameters<typeof arrivalOf>[0], OWN_HOSTS, browser);
    expect(from({})).toEqual({ channel: "direct", source: "Direct", referrer: null });
    expect(from({ referrer: "https://www.google.com.eg/" })).toMatchObject({ channel: "search", source: "Google", referrer: "google.com.eg" });
    expect(from({ referrer: "https://l.facebook.com/" })).toMatchObject({ channel: "social", source: "Facebook" });
    expect(from({ referrer: "android-app://com.google.android.gm/" })).toMatchObject({ channel: "email", source: "Gmail" });
    expect(from({ referrer: "https://chatgpt.com/" })).toMatchObject({ channel: "assistant", source: "ChatGPT" });
    expect(from({ referrer: "https://blog.example.com/a" })).toMatchObject({ channel: "referral", source: "blog.example.com" });
    // Our own pages, and the ones people pass through, sent nobody.
    expect(from({ referrer: "https://community.yallapp.com.tr/" }).channel).toBe("direct");
    expect(from({ referrer: "https://accounts.google.com/" }).channel).toBe("direct");
    expect(from({ source: "fb", medium: "paid_social", campaign: "new-year" })).toMatchObject({ channel: "ads", source: "Facebook" });
    expect(from({ click: "google" })).toMatchObject({ channel: "ads", source: "Google" });
    // Meta puts its mark on every link opened from it, an ad or not.
    expect(from({ click: "meta" })).toMatchObject({ channel: "social", source: "Facebook" });
    expect(from({ source: "newsletter", medium: "email" })).toMatchObject({ channel: "email" });
    expect(from({}, "Inside Instagram")).toMatchObject({ channel: "social", source: "Instagram" });
  });

  it("names the clicks that matter, and keeps no number or address", () => {
    const here = { host: "yallapp.com.tr" };
    expect(clickOf("https://wa.me/16238875265?text=Hi", here)).toEqual({ name: "whatsapp", target: null });
    expect(clickOf("https://api.whatsapp.com/send?phone=16238875265", here)).toEqual({ name: "whatsapp", target: null });
    expect(clickOf("https://notwhatsapp.com/", here)).toEqual({ name: "outbound", target: "notwhatsapp.com" });
    expect(clickOf("mailto:someone@example.com", here)).toEqual({ name: "email", target: null });
    expect(clickOf("tel:+16238875265", here)).toEqual({ name: "phone", target: null });
    expect(clickOf("/ar/sign-up?plan=pro", here)).toEqual({ name: "sign-up", target: null });
    expect(clickOf("https://play.google.com/store/apps/details?id=tr.com.yallapp.business", here)).toEqual({ name: "google-play", target: "tr.com.yallapp.business" });
    expect(clickOf("https://apps.apple.com/app/yallapp/id123456789", here)).toEqual({ name: "app-store", target: "id123456789" });
    expect(clickOf("https://example.com/a?token=1", here)).toEqual({ name: "outbound", target: "example.com" });
    expect(clickOf("/pricing", here)).toBeNull();
    expect(clickOf("javascript:void(0)", here)).toBeNull();
  });
});

const pool = url ? createPool({ url, ssl: "disabled" }) : null;
const stores: [string, () => DataStore][] = [["the memory store", () => new MemoryStore()], ...(pool ? ([["MySQL", () => new MysqlStore(pool)]] as [string, () => DataStore][]) : [])];
afterAll(async () => {
  await pool?.end();
});

describe.each(stores)("300 visits in %s", (_name, make) => {
  let store: DataStore;
  beforeEach(async () => {
    store = make();
    forgetSalt();
    await store.deleteSiteVisitsBefore("9999-12-31", 1_000_000);
    await store.deleteSiteSaltsBefore("9999-12-31");
  });

  it("follows a visit from its first page to its account", async () => {
    const first = view("/ar", { ref: "https://www.google.com/", missing: false });
    expect(await recordBeacon(store, beacon(first), facts(), at())).toBe("counted");
    const pricing = view("/ar/pricing");
    await recordBeacon(store, beacon({ t: "end", id: first.id, seconds: 40, scroll: 70, lcp: 1800, inp: 90, cls: 0.02, ttfb: 300 }, pricing), facts(), at(1));
    await recordBeacon(store, beacon({ t: "click", id: randomUUID(), path: "/ar/pricing", name: "sign-up" }), facts(), at(2));
    await recordBeacon(store, beacon({ t: "end", id: pricing.id, seconds: 80, scroll: 100 }), facts(), at(3));
    await markSignUp(store, facts(), at(5));

    const visits = await store.listSiteVisits({ days: DAY, filter: WEBSITE, limit: 10 });
    expect(visits).toHaveLength(1);
    expect(visits[0]).toMatchObject({ area: "website", day: "2026-12-28", hour: 9, country: "EG", channel: "search", source: "Google", referrer: "google.com", device: "phone", os: "iOS", browser: "Safari", language: "ar", screen: "390–429 px", entryPath: "/", exitPath: "/pricing", views: 2, clicks: 1, seconds: 120, signedUp: true, signedIn: false });
    const hits = await store.listSiteHits([visits[0]!.id]);
    expect(hits.map((h) => [h.kind, h.path, h.lang, h.seconds, h.scroll])).toEqual([["view", "/", "ar", 40, 70], ["view", "/pricing", "ar", 80, 100], ["click", "/pricing", "ar", 0, 0]]);
    expect(hits[0]).toMatchObject({ lcp: 1800, inp: 90, cls: 20, ttfb: 300 });
    expect(await store.siteTotals(DAY, WEBSITE)).toEqual({ visitors: 1, visits: 1, views: 2, bounces: 0, seconds: 120, signUps: 1, clicks: 1 });
  });

  it("adds what a page says again when it is left later, once", async () => {
    const page = view("/");
    await recordBeacon(store, beacon(page), facts(), at());
    await recordBeacon(store, beacon({ t: "end", id: page.id, seconds: 10, scroll: 30 }), facts(), at(1));
    await recordBeacon(store, beacon({ t: "end", id: page.id, seconds: 25, scroll: 60 }), facts(), at(2));
    // An end that isn't ours changes nothing.
    await recordBeacon(store, beacon({ t: "end", id: randomUUID(), seconds: 500, scroll: 60 }), facts(), at(2));
    const [visit] = await store.listSiteVisits({ days: DAY, filter: WEBSITE, limit: 1 });
    expect(visit).toMatchObject({ seconds: 25, views: 1 });
    expect((await store.siteTotals(DAY, WEBSITE)).bounces).toBe(1);
    // The same page sent twice (a browser that tried again) counts once.
    await recordBeacon(store, beacon(page), facts(), at(3));
    expect((await store.siteTotals(DAY, WEBSITE)).views).toBe(1);
  });

  it("starts another visit after half an hour, and another visitor for another person, day or area", async () => {
    await recordBeacon(store, beacon(view("/")), facts(), at());
    await recordBeacon(store, beacon(view("/pricing")), facts(), at(29));
    await recordBeacon(store, beacon(view("/docs")), facts(), at(60));
    await recordBeacon(store, beacon(view("/")), facts({ ip: "203.0.113.8", userAgent: ANDROID }), at(61));
    await recordBeacon(store, beacon(view("/dashboard")), facts({ signedIn: true }), at(62));
    expect(await store.siteTotals(DAY, WEBSITE)).toMatchObject({ visitors: 2, visits: 3, views: 4 });
    expect(await store.siteTotals(DAY, { area: "dashboard" })).toMatchObject({ visitors: 1, visits: 1 });
    await recordBeacon(store, beacon(view("/")), facts(), at(24 * 60));
    expect(await store.siteTotals({ from: "2026-12-28", to: "2026-12-29" }, WEBSITE)).toMatchObject({ visitors: 3, visits: 4 });
  });

  it("adds up by country, source, page, hour and day, and narrows to any of them", async () => {
    await recordBeacon(store, beacon(view("/", { ref: "https://www.google.com/" })), facts({ country: "EG", region: "Cairo", city: "Cairo" }), at());
    await recordBeacon(store, beacon(view("/pricing", { utm: { source: "facebook", medium: "cpc", campaign: "new-year", content: "video-1" } })), facts({ ip: "198.51.100.1", userAgent: ANDROID, country: "SA", region: "Riyadh", city: "Riyadh", acceptLanguage: "ar" }), at(60));
    await recordBeacon(store, beacon(view("/pricing")), facts({ ip: "198.51.100.1", userAgent: ANDROID, country: "SA" }), at(61));
    await recordBeacon(store, beacon(view("/nope", { missing: true })), facts({ ip: "198.51.100.2", userAgent: WINDOWS, acceptLanguage: "tr-TR", country: "TR" }), at(120));
    const groups = async (key: Parameters<DataStore["siteGroups"]>[1], filter = WEBSITE) => (await store.siteGroups(DAY, key, filter)).map((g) => [g.key, g.key2, g.visitors, g.views]);
    expect((await groups(["country"])).sort()).toEqual([["EG", null, 1, 1], ["SA", null, 1, 2], ["TR", null, 1, 1]]);
    expect((await groups(["city", "country"])).sort()).toEqual([["Cairo", "EG", 1, 1], ["Riyadh", "SA", 1, 2], [null, "TR", 1, 1]].sort());
    expect(await groups(["campaign"], { ...WEBSITE, campaign: "new-year" })).toEqual([["new-year", null, 1, 2]]);
    expect(await groups(["channel"], { ...WEBSITE, country: "SA" })).toEqual([["ads", null, 1, 2]]);
    expect(await groups(["device"], { ...WEBSITE, city: "-" })).toEqual([["computer", null, 1, 1]]);
    expect(await groups(["source"], { ...WEBSITE, path: "/pricing" })).toEqual([["Facebook", null, 1, 2]]);
    expect(await groups(["hour"], { ...WEBSITE, country: "TR" })).toEqual([["11", null, 1, 1]]);
    expect(await groups(["signedIn"])).toEqual([["0", null, 3, 4]]);
    const pages = await store.siteTopPages(DAY, WEBSITE, 10);
    expect(pages[0]).toMatchObject({ path: "/pricing", views: 2, visitors: 1, missing: 0 });
    expect(pages.find((p) => p.path === "/nope")).toMatchObject({ views: 1, missing: 1 });
    expect((await store.siteTopPages(DAY, { ...WEBSITE, country: "EG" }, 10)).map((p) => p.path)).toEqual(["/"]);
    const { hours, weekdays } = await byHour(store, { ...DAY, before: DAY, days: 1, key: "custom", label: "", against: "", today: DAY.to } as unknown as Parameters<typeof byHour>[1], WEBSITE);
    expect([hours[9], hours[10], hours[11]]).toEqual([1, 1, 1]);
    expect(weekdays[0]).toBe(3);
    expect((await byDay(store, { from: "2026-12-27", to: "2026-12-29" }, WEBSITE)).map((d) => [d.day, d.visitors])).toEqual([["2026-12-27", 0], ["2026-12-28", 3], ["2026-12-29", 0]]);
    expect(await store.firstSiteDay()).toBe("2026-12-28");
  });

  it("counts clicks by where they led and by page, and measures the speed", async () => {
    const page = view("/pricing");
    await recordBeacon(store, beacon(page, { t: "click", id: randomUUID(), path: "/pricing", name: "whatsapp" }, { t: "click", id: randomUUID(), path: "/pricing", name: "outbound", target: "example.com" }), facts(), at());
    await recordBeacon(store, beacon({ t: "end", id: page.id, seconds: 5, scroll: 20, lcp: 2100, ttfb: 200 }), facts(), at(1));
    expect((await store.siteClicks(DAY, WEBSITE, "target")).map((c) => [c.name, c.target, c.clicks]).sort()).toEqual([["outbound", "example.com", 1], ["whatsapp", null, 1]]);
    expect((await store.siteClicks(DAY, WEBSITE, "path")).map((c) => [c.name, c.path, c.visitors]).sort()).toEqual([["outbound", "/pricing", 1], ["whatsapp", "/pricing", 1]]);
    const speed = await store.siteSpeed(DAY, WEBSITE, 100);
    expect(speed).toEqual([{ path: "/pricing", device: "phone", lcp: 2100, inp: null, cls: null, ttfb: 200 }]);
    expect(speedOf(speed)).toMatchObject({ views: 1, lcp: 2100, cls: null });
  });

  it("says who is on the site now", async () => {
    await recordBeacon(store, beacon(view("/")), facts(), at(-20));
    await recordBeacon(store, beacon(view("/docs")), facts({ ip: "198.51.100.9" }), at(-2));
    expect((await store.listSiteVisits({ since: at(-5), filter: WEBSITE, limit: 10 })).map((v) => v.exitPath)).toEqual(["/docs"]);
  });

  it("counts no program, no client's page, and an agency's visitors only in the dashboard", async () => {
    expect(await recordBeacon(store, beacon(view("/")), facts({ userAgent: "Mozilla/5.0 (compatible; bingbot/2.0)" }), at())).toBe("bot");
    expect(await recordBeacon(store, beacon(view("/admin/clients")), facts(), at())).toBe("ignored");
    expect(await recordBeacon(store, beacon(view("/sign-in")), facts({ agency: true }), at())).toBe("ignored");
    expect(await recordBeacon(store, beacon(view("/dashboard")), facts({ agency: true, signedIn: true }), at())).toBe("counted");
    expect(await store.siteTotals(DAY, WEBSITE)).toMatchObject({ visits: 0 });
  });

  it("tells people apart by their languages too when our proxy names nobody", async () => {
    const SECRET = "s".repeat(32);
    const through = (over: Record<string, string> = {}) => new Headers({ "x-yallapp-proxy-secret": SECRET, "x-nf-client-connection-ip": "192.0.2.1", ...over });
    expect(namesTheVisitor(through({ "x-yallapp-client-ip": "203.0.113.7" }), SECRET)).toBe(true);
    for (const none of [{}, { "x-yallapp-client-ip": "" }, { "x-yallapp-client-ip": "(null)" }] as Record<string, string>[]) expect(namesTheVisitor(through(none), SECRET)).toBe(false);
    // Straight to Netlify, or a secret that isn't ours: the address is the one the request came from.
    expect(namesTheVisitor(new Headers({ "x-nf-client-connection-ip": "203.0.113.7" }), SECRET)).toBe(true);
    expect(namesTheVisitor(through({ "x-yallapp-proxy-secret": "t".repeat(32) }), SECRET)).toBe(true);
    const arabic = facts({ ip: "192.0.2.1", sharedIp: true });
    const turkish = facts({ ip: "192.0.2.1", sharedIp: true, acceptLanguage: "tr-TR" });
    expect(await visitorOf(store, arabic, at())).not.toBe(await visitorOf(store, turkish, at()));
    expect(await visitorOf(store, arabic, at())).toBe(await visitorOf(store, arabic, at(5)));
    // An address of one's own is enough: the same browser in another language is the same person.
    expect(await visitorOf(store, facts(), at())).toBe(await visitorOf(store, facts({ acceptLanguage: "en" }), at()));
  });

  it("keeps no address, and forgets how a day's visitors were made two days later", async () => {
    await recordBeacon(store, beacon(view("/sign-up", { ref: "https://example.com/private?email=someone@example.com" })), facts(), at());
    const [visit] = await store.listSiteVisits({ days: DAY, filter: WEBSITE, limit: 1 });
    const kept = JSON.stringify([visit, await store.listSiteHits([visit!.id])]);
    expect(kept).not.toContain("203.0.113.7");
    expect(kept).not.toContain("someone@example.com");
    expect(kept).not.toContain("private");
    expect(kept).not.toContain("Mozilla");
    const today = await visitorOf(store, facts(), at());
    expect(visit!.visitor).toBe(today);
    forgetSalt();
    expect(await visitorOf(store, facts(), at())).toBe(today);
    // Two days later the salt is gone: the same person can't be found again.
    await pruneSiteVisits(store, at(2 * 24 * 60));
    forgetSalt();
    expect(await visitorOf(store, facts(), at())).not.toBe(today);
    expect((await store.siteTotals(DAY, WEBSITE)).visits).toBe(1);
    // Twenty-five months later the visit goes too, its pages with it.
    await pruneSiteVisits(store, new Date("2029-02-01T03:00:00Z"));
    expect((await store.siteTotals(DAY, WEBSITE)).visits).toBe(0);
    expect(await store.listSiteHits([visit!.id])).toEqual([]);
  });

  it("stops a script that opens pages without end", async () => {
    for (let i = 0; i < 25; i++) await recordBeacon(store, beacon(...Array.from({ length: 20 }, () => view("/"))), facts(), at());
    expect((await store.siteTotals(DAY, WEBSITE)).views).toBeLessThanOrEqual(420);
  });
});

describe("300 the messages a page sends", () => {
  it("refuses what isn't one", () => {
    for (const bad of [{}, { events: [] }, { events: [{ t: "view", id: "x", path: "/" }] }, { events: [{ t: "click", id: randomUUID(), path: "/", name: "anything" }] }, { events: [{ t: "end", id: randomUUID(), seconds: -1, scroll: 0 }] }]) expect(beaconSchema.safeParse(bad).success).toBe(false);
  });

  it("takes the speed three visits in four are under", () => {
    expect(percentile75([100, 200, 300, 400])).toBe(300);
    expect(percentile75([null, 900])).toBe(900);
    expect(percentile75([null])).toBeNull();
  });
});
