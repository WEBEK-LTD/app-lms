import { describe, expect, it } from "vitest";
import { COMPANY } from "@/lib/company";
import { cleanCompetitorUrl } from "@/lib/seo-bot/fetcher";
import { formSection } from "@/lib/seo-bot/site-form";
import {
  cleanHandle,
  cleanPathRule,
  cleanVerification,
  defaultSeoSiteSettings,
  diffSettings,
  exportSettings,
  isDefaultSection,
  kindOfPath,
  opensPrivatePath,
  parseImport,
  parseSection,
  pathMatches,
  SEO_SETTING_SECTIONS,
  settingsFromRows,
} from "@/lib/seo-bot/site-settings";
import { fillTemplate, focusChecks, titleFrom } from "@/lib/seo-bot/site-template";
import { pageKind } from "@/lib/seo-bot/pages";
import { NOW } from "./helpers";

const DEFAULTS = { profiles: COMPANY.profiles };
const LIMITS = { maxChanges: 100, pageBudget: 30, linkPages: 2000, speedPages: 20, competitors: 15, cleanCompetitorUrl };

describe("280 SEO settings: what each section takes", () => {
  it("every section is at its default with nothing set, and an empty form changes nothing", () => {
    const defaults = defaultSeoSiteSettings();
    for (const section of SEO_SETTING_SECTIONS) {
      expect(isDefaultSection(section, defaults[section])).toBe(true);
      const parsed = parseSection(section, {}, DEFAULTS);
      expect(parsed.errors).toEqual([]);
      expect(parsed.value).toEqual(defaults[section]);
    }
    expect(settingsFromRows([])).toEqual(defaults);
  });

  it("titles: a separator from the list, templates with known variables and %title%, and the defaults saved as nothing", () => {
    const ok = parseSection("titles", {
      langs: { en: { separator: "|", template: "%title% %sep% %brand%", brand: "Yallapp", homeTitle: "Yallapp: apps for your business", defaultDescription: " Apps  for shops " } },
      kinds: { doc: { title: "%title% %sep% Docs %sep% %brand%", description: "%description%" } },
    });
    expect(ok.errors).toEqual([]);
    expect(ok.value.langs.en).toEqual({ separator: "|", template: null, brand: null, defaultDescription: "Apps for shops", homeTitle: "Yallapp: apps for your business", homeDescription: null });
    expect(ok.value.kinds).toEqual({ doc: { title: "%title% %sep% Docs %sep% %brand%", description: null } });

    const bad = parseSection("titles", {
      langs: { en: { separator: "~", template: "%brand% %page%" }, ar: { template: "%sep% %brand%" } },
      kinds: { solution: { description: "Same for all" } },
    });
    expect(bad.errors.join(" ")).toMatch(/separator/);
    expect(bad.errors.join(" ")).toMatch(/%page% isn't a variable/);
    expect(bad.errors.join(" ")).toMatch(/AR title template: it needs %title%/);
    expect(bad.errors.join(" ")).toMatch(/needs %description%/);
  });

  it("never company registration or tax details", () => {
    const parsed = parseSection("titles", { langs: { en: { homeDescription: "Yallapp, tax number 1234567890" } } });
    expect(parsed.errors.join(" ")).toMatch(/registration or tax/);
    expect(parsed.value.langs.en.homeDescription).toBeNull();
    expect(parseSection("schema", { name: "Yallapp Mersis 0123456789" }).errors.join(" ")).toMatch(/registration or tax/);
  });

  it("social: an image of the site or https, a handle from an address, digits for the app ID, https profiles; the code's profiles saved as nothing", () => {
    const parsed = parseSection(
      "social",
      { image: "/brand/og.png", twitterHandle: "https://x.com/yallapp", twitterCard: "summary", facebookAppId: "123456789", facebookPage: "https://www.facebook.com/yallapp", profiles: "https://www.instagram.com/x\nhttps://www.instagram.com/x" },
      DEFAULTS,
    );
    expect(parsed.errors).toEqual([]);
    expect(parsed.value).toMatchObject({ image: "/brand/og.png", twitterHandle: "@yallapp", twitterCard: "summary", facebookAppId: "123456789", profiles: ["https://www.instagram.com/x"] });
    expect(parseSection("social", { profiles: COMPANY.profiles.join("\n") }, DEFAULTS).value.profiles).toBeNull();
    expect(parseSection("social", { profiles: "" }, DEFAULTS).value.profiles).toEqual([]);
    const bad = parseSection("social", { image: "javascript:alert(1)", twitterHandle: "@far-too-long-handle-name", facebookAppId: "12ab", facebookPage: "https://example.com/x", profiles: "http://insecure.example" }, DEFAULTS);
    expect(bad.errors).toHaveLength(5);
    expect(cleanHandle("@yall_app")).toBe("@yall_app");
  });

  it("schema: an email, a phone with digits, and the switches on unless switched off", () => {
    expect(parseSection("schema", { email: "Help@Yallapp.com.tr", phone: "+90 (555) 000-00-00", offers: "0", faq: "1" }).value).toMatchObject({
      email: "help@yallapp.com.tr",
      phone: "+90 (555) 000-00-00",
      offers: false,
      breadcrumbs: true,
      faq: true,
      searchAction: false,
    });
    expect(parseSection("schema", { email: "not an email", phone: "call us" }).errors).toHaveLength(2);
  });

  it("verification: the code alone, from a pasted meta tag or a DNS line; anything else refused", () => {
    expect(cleanVerification('<meta name="google-site-verification" content="AbC-123_xyz=" />')).toBe("AbC-123_xyz=");
    expect(cleanVerification("google-site-verification=AbC123xyz")).toBe("AbC123xyz");
    expect(cleanVerification(" 0123456789ABCDEF0123456789ABCDEF ")).toBe("0123456789ABCDEF0123456789ABCDEF");
    expect(cleanVerification('"><script>alert(1)</script>')).toBe("invalid");
    expect(cleanVerification("<meta name=x>")).toBe("invalid");
    expect(cleanVerification("")).toBeNull();
    const parsed = parseSection("verification", { google: '<meta name="google-site-verification" content="abcDEF123" />', bing: "bad code!" });
    expect(parsed.value.google).toBe("abcDEF123");
    expect(parsed.errors.join(" ")).toMatch(/Bing/);
  });

  it("robots: paths from /, never opening a private area, never / alone, only known crawlers", () => {
    const parsed = parseSection("robots", { allow: "/docs/\n/dashboard/x\n/admin", disallow: "/old/*\n/\nnot-a-path", blockCrawlers: ["GPTBot", "Googlebot", "CCBot"] });
    expect(parsed.value.allow).toEqual(["/docs/"]);
    expect(parsed.value.disallow).toEqual(["/old/*"]);
    expect(parsed.value.blockCrawlers).toEqual(["GPTBot", "CCBot"]);
    expect(parsed.errors.join(" ")).toMatch(/private areas/);
    expect(parsed.errors.join(" ")).toMatch(/blocks the whole site/);
    expect(opensPrivatePath("/api/x")).toBe(true);
    expect(opensPrivatePath("/pricing")).toBe(false);
  });

  it("sitemap and automation: path rules, priorities 0 to 1, languages and protected words", () => {
    expect(cleanPathRule("/docs/old/*")).toBe("/docs/old/*");
    expect(cleanPathRule("https://yallapp.com.tr/demo/")).toBe("/demo");
    expect(cleanPathRule("/a b")).toBeNull();
    expect(pathMatches("/docs/*", "/docs/a")).toBe(true);
    expect(pathMatches("/docs/*", "/docs")).toBe(true);
    expect(pathMatches("/docs/*", "/docsx")).toBe(false);
    expect(pathMatches("/demo", "/demo/studio")).toBe(false);
    const sitemap = parseSection("sitemap", { kinds: { legal: { include: "0" }, doc: { include: "1", priority: "0.44", changeFrequency: "weekly" }, page: { priority: "2" } }, exclude: "/demo/studio" });
    expect(sitemap.value.kinds).toEqual({ legal: { include: false, priority: null, changeFrequency: null }, doc: { include: true, priority: 0.4, changeFrequency: "weekly" } });
    expect(sitemap.errors).toEqual(["Page priority: 0 to 1."]);
    const automation = parseSection("automation", { titles: "0", langs: ["ar", "xx"], neverPaths: "/pricing\n/docs/*", protectedWords: "Yallapp Studio\nx", runEvery: "week", redirects: "auto" });
    expect(automation.value).toMatchObject({ titles: false, descriptions: true, langs: ["ar"], neverPaths: ["/pricing", "/docs/*"], protectedWords: ["Yallapp Studio"], runEvery: "week", redirects: "auto" });
    expect(automation.errors.join(" ")).toMatch(/Protected words/);
  });

  it("a stored value that no longer passes is read as its default, never thrown", () => {
    const settings = settingsFromRows([
      { section: "robots", value: { allow: ["/admin"], blockAll: "yes", blockCrawlers: ["GPTBot"] } },
      { section: "unknown", value: { x: 1 } },
      { section: "indexing", value: null },
    ]);
    expect(settings.robots).toEqual({ allow: [], disallow: [], blockCrawlers: ["GPTBot"], blockAll: false });
    expect(settings.indexing).toEqual({ noindexKinds: [] });
  });

  it("a form's fields as a section: nested names, lists ending in [] and a hidden 0 before a checkbox", () => {
    const form = new FormData();
    form.append("section", "schema");
    form.append("s.offers", "0");
    form.append("s.faq", "0");
    form.append("s.faq", "1");
    form.append("s.langs.en.separator", "|");
    form.append("s.blockCrawlers[]", "GPTBot");
    form.append("s.blockCrawlers[]", "CCBot");
    form.append("s.__proto__.x", "1");
    expect(formSection(form)).toEqual({ offers: "0", faq: "1", langs: { en: { separator: "|" } }, blockCrawlers: ["GPTBot", "CCBot"] });
    const lists = new FormData();
    lists.append("s.langs[]", "");
    expect(formSection(lists)).toEqual({ langs: [] });
    expect(parseSection("automation", formSection(lists)).value.langs).toEqual([]);
  });

  it("a page's kind, as the sitemap and the bot know it", () => {
    for (const [path, kind] of [
      ["/", "home"],
      ["/pricing", "page"],
      ["/solutions/academy", "solution"],
      ["/docs/publish", "doc"],
      ["/templates/bloom", "template"],
      ["/designers/nour", "designer"],
      ["/compare/appmysite", "compare"],
      ["/yallapp-studio/delivery", "story"],
      ["/demo/studio", "demo"],
      ["/terms", "legal"],
    ] as const) {
      expect(kindOfPath(path)).toBe(kind);
      expect(pageKind(path)).toBe(kind);
    }
  });
});

describe("280 SEO settings: templates and the focus keyword", () => {
  it("fills a template, folding spaces and leaving no separator at an end", () => {
    expect(fillTemplate("%title% %sep% %brand%", { title: "Pricing", sep: "·", brand: "Yallapp" })).toBe("Pricing · Yallapp");
    expect(fillTemplate("%title%  %sep% %kind% %sep% %brand%", { title: "Academy app", sep: "|", brand: "Yallapp", kind: "Solution" })).toBe("Academy app | Solution | Yallapp");
    expect(fillTemplate("%sep% %title% %sep%", { title: "X", sep: "|" })).toBe("X");
    expect(fillTemplate("%title% %sep% %brand%", { title: "Fiyatlar", sep: "·", brand: "" })).toBe("Fiyatlar");
    expect(titleFrom({ separator: null, template: null, brand: null, kindTemplate: null }, "Pricing", "Page")).toBe("Pricing · Yallapp");
  });

  it("checks where a page says its focus keyword, with word endings", () => {
    const checks = focusChecks("school app", { title: "School apps with bus tracking · Yallapp", description: "Branded apps for schools.", path: "/solutions/school-app", h1: "A school app", summary: null }, "en");
    expect(Object.fromEntries(checks.map((c) => [c.id, c.pass]))).toEqual({ title: true, description: false, address: true, heading: true, intro: null });
    const arabic = focusChecks("تطبيق مدرسة", { title: "تطبيق مدرسة · Yallapp", description: "", path: "/solutions/school" }, "ar");
    expect(arabic.find((c) => c.id === "address")?.pass).toBeNull();
    expect(arabic.find((c) => c.id === "title")?.pass).toBe(true);
    expect(arabic.some((c) => c.id === "heading")).toBe(false);
    expect(focusChecks("  ", { title: "x", description: "y", path: "/" }, "en")).toEqual([]);
  });
});

describe("280 SEO settings: export and import", () => {
  const bot = { maxChanges: 30, pageBudget: 12, linkPages: 1000, speedPages: 6, suggestions: false, weeklyEmail: true, competitors: [{ name: "AppMySite", urls: ["https://www.appmysite.com/"] }] };

  it("an export reads back as it was, and the difference is shown setting by setting", () => {
    const settings = defaultSeoSiteSettings();
    settings.verification.google = "abc123XYZ";
    settings.robots.blockCrawlers = ["GPTBot"];
    const text = JSON.stringify(exportSettings(settings, bot, NOW));
    const parsed = parseImport(text, LIMITS, DEFAULTS);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.settings).toEqual(settings);
    expect(parsed.bot).toEqual(bot);
    const diff = diffSettings(defaultSeoSiteSettings() as unknown as Record<string, unknown>, parsed.settings as Record<string, unknown>);
    expect(diff).toEqual([
      { section: "verification", key: "google", before: "", after: "abc123XYZ" },
      { section: "robots", key: "blockCrawlers", before: "", after: "GPTBot" },
    ]);
  });

  it("refuses what isn't an export, or has anything that doesn't pass, with the reasons", () => {
    expect(parseImport("not json", LIMITS)).toMatchObject({ ok: false });
    expect(parseImport(JSON.stringify({ format: "other" }), LIMITS)).toMatchObject({ ok: false, errors: [expect.stringMatching(/isn't an export/)] });
    const bad = parseImport(
      JSON.stringify({ format: "yallapp-seo-settings", version: 1, settings: { robots: { allow: ["/admin"] }, extra: {} }, bot: { maxChanges: 500, competitors: [{ name: "X", urls: ["http://127.0.0.1/"] }] } }),
      LIMITS,
    );
    expect(bad.ok).toBe(false);
    if (bad.ok) return;
    expect(bad.errors.join(" ")).toMatch(/private areas/);
    expect(bad.errors.join(" ")).toMatch(/"extra" isn't a section/);
    expect(bad.errors.join(" ")).toMatch(/maxChanges is 0 to 100/);
    expect(bad.errors.join(" ")).toMatch(/competitor "X"/);
  });

  it("a section the export doesn't have stays as it is", () => {
    const parsed = parseImport(JSON.stringify({ format: "yallapp-seo-settings", version: 1, settings: { indexnow: { enabled: true, key: "0123456789abcdef0123456789abcdef" } } }), LIMITS);
    expect(parsed).toEqual({ ok: true, settings: { indexnow: { enabled: true, key: "0123456789abcdef0123456789abcdef" } }, bot: null });
  });
});
