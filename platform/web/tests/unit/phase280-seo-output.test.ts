import { afterEach, describe, expect, it } from "vitest";
import type { MetadataRoute } from "next";
import { whatsappLines } from "@/lib/contact-lines";
import { getStore } from "@/lib/data";
import { MemoryStore } from "@/lib/data/memory";
import { DEFAULT_DESCRIPTION, faqLd, organizationLd, siteMetadata, siteUrl, softwareLd, websiteLd, breadcrumbLd, type JsonLd } from "@/lib/seo";
import { seoPageMetadata } from "@/lib/seo-bot/overrides";
import { applySchema, applySiteMetadata, applySitemap, automationAllows, keepsProtectedWords, robotsText, runEveryMs, siteRobots } from "@/lib/seo-bot/site-apply";
import { clearSeoSiteSettingsCache, seoSiteSettings } from "@/lib/seo-bot/site-cache";
import { defaultSeoSiteSettings, type SeoSiteSettings } from "@/lib/seo-bot/site-settings";
import { robotsRules, siteSitemap } from "@/lib/sitemap";
import { plansWith } from "@/lib/plans";
import robots from "@/app/robots";
import { NOW } from "./helpers";

const BASE = "https://yallapp.com.tr";
const PAGES = [
  { lang: "en", page: { description: DEFAULT_DESCRIPTION, path: "/" } },
  { lang: "ar", page: { description: "وصف", path: "/" } },
  { lang: "en", page: { title: "Pricing", description: "Plans and prices for every business.", path: "/pricing", image: "/pricing/opengraph-image" } },
  { lang: "tr", page: { title: "Akademi uygulaması", description: "Akademiler için uygulamalar.", path: "/solutions/academy" } },
  { lang: "ar", page: { title: "النشر على Google Play", description: "", path: "/docs/publish" } },
  { lang: "en", page: { title: "Terms", description: "The terms.", path: "/terms" } },
] as const;

const contact = { email: "hello@yallapp.com.tr", lines: whatsappLines({ whatsapp: "+1 623 000 0000", whatsappEgypt: "+20 100 000 0000", whatsappTurkiye: "+90 555 000 00 00" }) };
const homeLd = (): JsonLd[] => [organizationLd(BASE, contact), websiteLd(BASE, "ar"), softwareLd(BASE, Object.values(plansWith(null)), undefined, "ar")];

function settingsWith(patch: (s: SeoSiteSettings) => void): SeoSiteSettings {
  const s = defaultSeoSiteSettings();
  patch(s);
  return s;
}

afterEach(() => clearSeoSiteSettingsCache());

describe("280 SEO settings: with nothing set, the public site is as it was", () => {
  it("every page's metadata is exactly lib/seo.ts's (no settings, no overrides)", async () => {
    clearSeoSiteSettingsCache();
    for (const { lang, page } of PAGES) {
      const meta = siteMetadata(lang, page);
      expect(applySiteMetadata(meta, lang, page, defaultSeoSiteSettings())).toBe(meta);
      expect(await seoPageMetadata(lang, page)).toEqual(siteMetadata(lang, page));
    }
  });

  it("applySiteMetadata gives back the same object when nothing applies", () => {
    const meta = siteMetadata("en", PAGES[2].page);
    expect(applySiteMetadata(meta, "en", PAGES[2].page, defaultSeoSiteSettings())).toBe(meta);
  });

  it("structured data, robots.txt and the sitemap are as they were", async () => {
    const data = homeLd();
    expect(applySchema(data, defaultSeoSiteSettings(), BASE)).toBe(data);
    const faq = faqLd([{ question: "Q", answer: "A" }]);
    expect(applySchema(faq, defaultSeoSiteSettings(), BASE)).toBe(faq);
    expect(siteRobots(BASE, defaultSeoSiteSettings().robots)).toEqual(robotsRules(BASE));
    expect(await robots()).toEqual(robotsRules(siteUrl()));
    const entries = siteSitemap(BASE);
    expect(applySitemap(entries, BASE, defaultSeoSiteSettings())).toBe(entries);
  });

  it("robots.txt's text is what Next.js writes", async () => {
    const { resolveRobots } = (await import("next/dist/build/webpack/loaders/metadata/resolve-route-data.js" as string)) as { resolveRobots: (r: MetadataRoute.Robots) => string };
    const blocked = siteRobots(BASE, { allow: ["/docs/"], disallow: ["/old"], blockCrawlers: ["GPTBot", "CCBot"], blockAll: false });
    for (const r of [robotsRules(BASE), blocked]) expect(robotsText(r)).toBe(resolveRobots(r));
  });

  it("a slow or failing database never holds a page: the defaults, or the last copy", async () => {
    expect(await seoSiteSettings({ store: () => new Promise(() => undefined), waitMs: 10, now: 1 })).toEqual(defaultSeoSiteSettings());
    clearSeoSiteSettingsCache();
    expect(await seoSiteSettings({ store: async () => Promise.reject(new Error("down")), now: 2 })).toEqual(defaultSeoSiteSettings());
    clearSeoSiteSettingsCache();
    const store = new MemoryStore();
    await store.saveSeoSetting({ section: "verification", value: { google: "abc123" }, previous: null, updatedAt: NOW, updatedBy: "owner@yallapp.test" });
    expect((await seoSiteSettings({ store: async () => store, now: 1_000 })).verification.google).toBe("abc123");
    // Within the minute: the cached copy, without a read.
    expect((await seoSiteSettings({ store: async () => Promise.reject(new Error("down")), now: 30_000 })).verification.google).toBe("abc123");
    // After it, a failed read keeps the last copy.
    expect((await seoSiteSettings({ store: async () => Promise.reject(new Error("down")), now: 120_000 })).verification.google).toBe("abc123");
  });
});

describe("280 SEO settings: titles and descriptions", () => {
  it("a language's separator, brand and template make the whole title, in the cards too", () => {
    const site = settingsWith((s) => {
      s.titles.langs.en.separator = "|";
      s.titles.langs.tr.template = "%title% %sep% %kind% %sep% %brand%";
    });
    const en = applySiteMetadata(siteMetadata("en", PAGES[2].page), "en", PAGES[2].page, site);
    expect(en.title).toEqual({ absolute: "Pricing | Yallapp" });
    expect(en.openGraph?.title).toBe("Pricing | Yallapp");
    expect((en.twitter as { title?: string }).title).toBe("Pricing | Yallapp");
    const tr = applySiteMetadata(siteMetadata("tr", PAGES[3].page), "tr", PAGES[3].page, site);
    expect(tr.title).toEqual({ absolute: "Akademi uygulaması · Çözüm · Yallapp" });
    // Arabic has nothing set: as before.
    const ar = siteMetadata("ar", PAGES[4].page);
    expect(applySiteMetadata(ar, "ar", PAGES[4].page, site)).toBe(ar);
  });

  it("a kind's templates win over the language's; a page's own title from Pages still wins", async () => {
    const site = settingsWith((s) => {
      s.titles.langs.en.template = "%title% %sep% %brand% app builder";
      s.titles.kinds.legal = { title: "%title% %sep% Legal %sep% %brand%", description: "%description% %brand%, Cairo." };
    });
    const meta = applySiteMetadata(siteMetadata("en", PAGES[5].page), "en", PAGES[5].page, site);
    expect(meta.title).toEqual({ absolute: "Terms · Legal · Yallapp" });
    expect(meta.description).toBe("The terms. Yallapp, Cairo.");
  });

  it("the home page's own title and description, and the default description for a page without one", () => {
    const site = settingsWith((s) => {
      s.titles.langs.ar.homeTitle = "يلا اب: تطبيق لعملك";
      s.titles.langs.ar.homeDescription = "تطبيقات بعلامتك التجارية.";
      s.titles.langs.ar.defaultDescription = "يلا اب يصنع تطبيقات للمتاجر والمدارس.";
    });
    const home = applySiteMetadata(siteMetadata("ar", PAGES[1].page), "ar", PAGES[1].page, site);
    expect(home.title).toEqual({ absolute: "يلا اب: تطبيق لعملك" });
    expect(home.description).toBe("تطبيقات بعلامتك التجارية.");
    const doc = applySiteMetadata(siteMetadata("ar", PAGES[4].page), "ar", PAGES[4].page, site);
    expect(doc.description).toBe("يلا اب يصنع تطبيقات للمتاجر والمدارس.");
    expect(doc.title).toBe("النشر على Google Play");
  });

  it("saved in the store, every public page reads them through seoPageMetadata", async () => {
    const store = await getStore();
    await store.saveSeoSetting({ section: "titles", value: { langs: { en: { separator: "–" } } }, previous: null, updatedAt: NOW, updatedBy: "owner@yallapp.test" });
    try {
      clearSeoSiteSettingsCache();
      expect((await seoPageMetadata("en", PAGES[2].page)).title).toEqual({ absolute: "Pricing – Yallapp" });
    } finally {
      await store.saveSeoSetting({ section: "titles", value: defaultSeoSiteSettings().titles, previous: null, updatedAt: NOW, updatedBy: "owner@yallapp.test" });
      clearSeoSiteSettingsCache();
    }
    expect(await seoPageMetadata("en", PAGES[2].page)).toEqual(siteMetadata("en", PAGES[2].page));
  });
});

describe("280 SEO settings: sharing, verification and indexing in the metadata", () => {
  it("the default share image for pages without their own, the X card and handle, Facebook's app ID", () => {
    const site = settingsWith((s) => {
      s.social = { ...s.social, image: "https://cdn.yallapp.com.tr/og.png", twitterHandle: "@yallapp", twitterCard: "summary", facebookAppId: "123456789" };
    });
    const terms = applySiteMetadata(siteMetadata("en", PAGES[5].page), "en", PAGES[5].page, site);
    // 285 /terms says more in search results than its heading (src/lib/search-titles.ts).
    expect(terms.openGraph?.images).toEqual([{ url: "https://cdn.yallapp.com.tr/og.png", alt: "Terms of service for the site, plugin and apps · Yallapp" }]);
    expect(terms.twitter).toMatchObject({ card: "summary", site: "@yallapp", creator: "@yallapp", images: [{ url: "https://cdn.yallapp.com.tr/og.png", alt: "Terms of service for the site, plugin and apps · Yallapp" }] });
    expect(terms.facebook).toEqual({ appId: "123456789" });
    // Pricing names its own image: kept.
    const pricing = applySiteMetadata(siteMetadata("en", PAGES[2].page), "en", PAGES[2].page, site);
    expect(pricing.openGraph?.images).toEqual(siteMetadata("en", PAGES[2].page).openGraph?.images);
  });

  it("verification codes as the meta tags each engine reads", () => {
    const site = settingsWith((s) => {
      s.verification = { google: "g-code", bing: "B1NG", yandex: "y-code", baidu: "code-bd", pinterest: "p1n" };
    });
    const meta = applySiteMetadata(siteMetadata("en", PAGES[0].page), "en", PAGES[0].page, site);
    expect(meta.verification).toEqual({ google: "g-code", yandex: "y-code", other: { "msvalidate.01": "B1NG", "baidu-site-verification": "code-bd", "p:domain_verify": "p1n" } });
  });

  it("a kind hidden from search engines: noindex, its links followed", () => {
    const site = settingsWith((s) => {
      s.indexing.noindexKinds = ["legal"];
    });
    expect(applySiteMetadata(siteMetadata("en", PAGES[5].page), "en", PAGES[5].page, site).robots).toEqual({ index: false, follow: true });
    const pricing = siteMetadata("en", PAGES[2].page);
    expect(applySiteMetadata(pricing, "en", PAGES[2].page, site)).toBe(pricing);
  });
});

describe("280 SEO settings: structured data", () => {
  it("the Organization's name, logo, contact and profiles; the search box; offers, breadcrumbs and FAQ off", () => {
    const site = settingsWith((s) => {
      s.schema = { name: "Yallapp Apps", logo: "/brand/logo.png", email: "team@yallapp.com.tr", phone: "+90 555 111 22 33", searchAction: true, offers: false, breadcrumbs: false, faq: false };
      s.social.profiles = ["https://www.instagram.com/ya.ll.app/"];
      s.social.facebookPage = "https://www.facebook.com/yallapp";
    });
    const out = applySchema([...homeLd(), breadcrumbLd(BASE, [{ name: "Pricing", path: "/pricing" }]), faqLd([{ question: "Q", answer: "A" }])], site, BASE) as JsonLd[];
    expect(out.map((d) => d["@type"])).toEqual(["Organization", "WebSite", "SoftwareApplication"]);
    const [org, web, app] = out;
    expect(org).toMatchObject({ name: "Yallapp Apps", logo: `${BASE}/brand/logo.png`, sameAs: ["https://www.instagram.com/ya.ll.app/", "https://www.facebook.com/yallapp"] });
    expect(org!.contactPoint).toEqual([expect.objectContaining({ email: "team@yallapp.com.tr", telephone: "+90 555 111 22 33" })]);
    expect(JSON.stringify(org)).not.toMatch(/taxID|vatID|leiCode|registration/i);
    expect(web!.potentialAction).toEqual({
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${BASE}/ar/docs/search?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    });
    expect(app!.offers).toBeUndefined();
    expect(app!.sameAs).toEqual(org!.sameAs);
    expect(applySchema(faqLd([{ question: "Q", answer: "A" }]), site, BASE)).toBeNull();
  });

  it("an email alone replaces the email of every support line and keeps their numbers", () => {
    const site = settingsWith((s) => {
      s.schema.email = "team@yallapp.com.tr";
    });
    const [org] = applySchema(homeLd(), site, BASE) as JsonLd[];
    expect((org!.contactPoint as JsonLd[]).map((c) => [c.email, c.telephone])).toEqual([
      ["team@yallapp.com.tr", "+20 100 000 0000"],
      ["team@yallapp.com.tr", "+90 555 000 00 00"],
      ["team@yallapp.com.tr", "+1 623 000 0000"],
    ]);
  });
});

describe("280 SEO settings: robots.txt", () => {
  it("the team's lines for every crawler, the private areas kept closed, and training crawlers kept out", () => {
    const r = siteRobots(BASE, { allow: ["/docs/"], disallow: ["/old/*"], blockCrawlers: ["GPTBot", "CCBot"], blockAll: false });
    const text = robotsText(r);
    expect(text).toContain("User-Agent: *\nAllow: /\nAllow: /docs/\nDisallow: /dashboard\n");
    expect(text).toContain("Disallow: /old/*\n");
    expect(text).toContain("User-Agent: GPTBot\nUser-Agent: CCBot\nDisallow: /\n");
    expect(text).toContain(`Sitemap: ${BASE}/sitemap.xml\n`);
  });

  it("the whole site closed only when the switch is on", () => {
    const text = robotsText(siteRobots(BASE, { allow: [], disallow: [], blockCrawlers: [], blockAll: true }));
    expect(text.startsWith("User-Agent: *\nDisallow: /\n\n")).toBe(true);
    expect(text).not.toContain("Allow:");
  });
});

describe("280 SEO settings: the sitemap", () => {
  it("kinds left out or hidden, paths left out, a kind's priority and change frequency", () => {
    const entries = siteSitemap(BASE);
    const site = settingsWith((s) => {
      s.sitemap.kinds = { legal: { include: false, priority: null, changeFrequency: null }, doc: { include: true, priority: 0.4, changeFrequency: "weekly" } };
      s.sitemap.exclude = ["/demo/*"];
      s.indexing.noindexKinds = ["compare"];
    });
    const out = applySitemap(entries, BASE, site);
    const urls = out.map((e) => e.url);
    expect(urls).not.toContain(`${BASE}/terms`);
    expect(urls).not.toContain(`${BASE}/ar/terms`);
    expect(urls.some((u) => u.includes("/demo"))).toBe(false);
    expect(urls.some((u) => u.includes("/compare/"))).toBe(false);
    const doc = out.find((e) => e.url.startsWith(`${BASE}/tr/docs/`))!;
    expect(doc).toMatchObject({ priority: 0.4, changeFrequency: "weekly" });
    expect(out.find((e) => e.url === `${BASE}/pricing`)).toEqual(entries.find((e) => e.url === `${BASE}/pricing`));
    expect(out.length).toBeLessThan(entries.length);
  });
});

describe("280 SEO settings: the bot's automation", () => {
  const automation = () => defaultSeoSiteSettings().automation;
  const change = { path: "/pricing", lang: "en" as const, field: "title" as const, before: "Yallapp Studio pricing · Yallapp", value: "Pricing · Yallapp" };

  it("lets every change through by default", () => {
    expect(automationAllows(change, automation())).toBe(true);
    expect(runEveryMs(automation())).toBe(20 * 3_600_000);
  });

  it("keeps to the fields, languages and pages it may change, and never loses a protected word", () => {
    expect(automationAllows(change, { ...automation(), titles: false })).toBe(false);
    expect(automationAllows({ ...change, field: "description" }, { ...automation(), titles: false })).toBe(true);
    expect(automationAllows(change, { ...automation(), langs: ["ar", "tr"] })).toBe(false);
    expect(automationAllows(change, { ...automation(), neverPaths: ["/pricing"] })).toBe(false);
    expect(automationAllows({ ...change, path: "/docs/a" }, { ...automation(), neverPaths: ["/docs/*"] })).toBe(false);
    expect(automationAllows(change, { ...automation(), protectedWords: ["yallapp studio"] })).toBe(false);
    expect(keepsProtectedWords("Bloom for Shopify", "Bloom for Shopify stores", ["Shopify"], "en")).toBe(true);
    expect(runEveryMs({ runEvery: "week" })).toBe(164 * 3_600_000);
  });
});
