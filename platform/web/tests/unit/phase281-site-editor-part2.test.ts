import { createHash } from "node:crypto";
import { readdirSync, statSync } from "node:fs";
import path from "node:path";
import type { ReactNode } from "react";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryStore } from "@/lib/data/memory";
import { LANGS } from "@/i18n/config";
import { messagesFor } from "@/i18n";
import { companyNotice } from "@/lib/company";
import { siteNavFor } from "@/lib/site-nav";
import { checkSiteDocument, newSection } from "@/lib/site-editor/document";
import { addressProblem, customPagePath, newPageDocument, PAGE_LAYOUTS, pageH1, RESERVED_SLUGS, slugify } from "@/lib/site-editor/custom-pages";
import { isCustomPageKey, isPartKey } from "@/lib/site-editor/pages";
import { builtInFooter, builtInHeader, headerButtonsFromDoc, navFromDoc, partHref } from "@/lib/site-editor/parts";
import type { SiteDocument, SiteSection } from "@/lib/site-editor/types";
import { usableOn, widgetInfo, widgetsFor, WIDGETS } from "@/lib/site-editor/widgets";

/**
 * 281 The site editor, part 2: the header and footer as documents shared by
 * every page (exactly as before with nothing published, and exactly as
 * before when they're published unchanged), and pages made from scratch:
 * their addresses (rules, the site's own, redirects, other pages), their
 * layouts, the public page at their address (404 unless published), and
 * the sitemap and Admin › SEO's pages that list them.
 */

const store = new MemoryStore();
vi.mock("@/lib/data", () => ({ getStore: async () => store }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: () => undefined, delete: () => undefined, has: () => false, getAll: () => [] }),
  headers: async () => new Headers({ "x-country": "TR" }),
}));
vi.mock("next/navigation", async (original) => ({ ...(await original<object>()), useRouter: () => ({ refresh: () => undefined }), usePathname: () => "/", useParams: () => ({}) }));
// Outside a request: a page is read at each request (connection) there.
vi.mock("next/server", async (original) => ({ ...(await original<object>()), connection: async () => undefined, after: () => undefined }));

const { HomePage } = await import("@/site/home");
const { FeaturesPage } = await import("@/site/features");
const { FaqPage } = await import("@/site/contact");
const NotFound = (await import("@/app/not-found")).default;
const { clearPublishedSitePages } = await import("@/lib/site-editor/published");
const { customPageMetadataAt, customPageOrNotFound } = await import("@/site/custom-page");
const { buildSitemap } = await import("@/lib/seo-bot/site-sitemap");
const { pageFacts, sitemapPages } = await import("@/lib/seo-bot/pages");
const { clearSeoRedirectCache } = await import("@/lib/seo-bot/redirects");
const { readSeoSiteSettings } = await import("@/lib/seo-bot/site-cache");
const { renderToReadableStream } = await import("react-dom/server");

async function html(node: ReactNode): Promise<string> {
  let failure: unknown = null;
  const stream = await renderToReadableStream(node, { onError: (e) => void (failure ??= e) });
  await stream.allReady;
  const text = await new Response(stream).text();
  if (failure) throw failure;
  return text;
}
const hash = (text: string) => createHash("sha256").update(text).digest("hex");
const error = (doc: unknown, page: string) => {
  const check = checkSiteDocument(doc, page);
  return check.ok ? null : check.error;
};
const doc = (...sections: SiteSection[]): SiteDocument => ({ version: 1, sections });
const KEY = "page-abc123def";

const rev: Record<string, number> = {};
async function publish(key: string, document: SiteDocument | null) {
  const saved = await store.publishSitePage({ key, document, rev: rev[key] ?? 0, by: "team@yallapp.test", note: "test", now: new Date() });
  expect(saved.ok, key).toBe(true);
  if (saved.ok) rev[key] = saved.page.rev;
  clearPublishedSitePages();
}

describe("281 the header and footer as documents", () => {
  it("are the header and footer in code, in every language, and pass the checks", () => {
    for (const [key, built] of [
      ["header", builtInHeader()],
      ["footer", builtInFooter()],
    ] as const) {
      expect(isPartKey(key)).toBe(true);
      expect(error(built, key), key).toBeNull();
      for (const section of built.sections) for (const lang of LANGS) expect(Object.keys(section.content[lang] ?? {}).length, `${key} ${section.id} ${lang}`).toBeGreaterThan(0);
    }
    for (const lang of LANGS) {
      // The menu from the document is the menu in code, link for link (only the editor's marks apart).
      expect(navFromDoc(builtInHeader(), lang)).toEqual(siteNavFor(lang, messagesFor(lang).nav));
      const buttons = headerButtonsFromDoc(builtInHeader(), lang)!;
      expect(buttons).toMatchObject({ signIn: messagesFor(lang).nav.signIn, getStarted: messagesFor(lang).nav.getStarted, signInHref: lang === "en" ? "/sign-in" : `/${lang}/sign-in` });
    }
    expect(navFromDoc(builtInHeader(), "en", true).every((entry) => entry.seId)).toBe(true);
  });

  it("take only their own parts, and the parts only there", () => {
    const link = newSection("navLink");
    const column = newSection("footerColumn");
    expect(error(doc(link), "header")).toBeNull();
    expect(error(doc(column), "footer")).toBeNull();
    expect(error(doc(column), "header")).toMatch(/can't be used on this page/);
    expect(error(doc(link), "home")).toMatch(/can't be used on this page/);
    expect(error(doc(newSection("heading")), "header")).toMatch(/can't be used on this page/);
    expect(widgetsFor("header").map((w) => w.type)).toEqual(["navLink", "navGroup", "headerButtons"]);
    expect(widgetsFor("footer").every((w) => w.group === "part")).toBe(true);
    // A choice is one of its options; a link a page of the site or https.
    expect(error(doc({ ...link, content: { en: { label: "Shop", link: "/shop", bar: "sometimes" } } }), "header")).toMatch(/choose one of the list/);
    expect(error(doc({ ...link, content: { en: { label: "Shop", link: "javascript:alert(1)" } } }), "header")).toMatch(/a page of the site/);
    expect(error(doc({ ...link, content: { en: { label: "<b>Shop</b>", link: "/" } } }), "header")).toMatch(/text only/);
    expect(error(doc(newSection("headerButtons"), newSection("headerButtons")), "header")).toMatch(/only be on the page once/);
  });

  it("make a menu: links of the site in the visitor's language, https as it is, a list with its links, the page marked", () => {
    const shop: SiteSection = { ...newSection("navLink"), id: "shoplink", content: { en: { label: "Shop", link: "https://shop.example.com", bar: "wide" }, ar: { label: "المتجر" } } };
    const pricing: SiteSection = { ...newSection("navLink"), content: { en: { label: "Prices", link: "/pricing", badge: "New" } } };
    const group: SiteSection = { ...newSection("navGroup"), id: "morelist", content: { en: { label: "More" } }, items: [{ id: "faqi", icon: "help", content: { en: { label: "FAQ", link: "/faq", description: "Questions" } } }] };
    const nav = navFromDoc(doc(shop, pricing, group), "ar");
    expect(nav).toEqual([
      { kind: "link", id: "x-shoplink", href: "https://shop.example.com", label: "المتجر", wideOnly: true },
      { kind: "link", id: "pricing", href: "/ar/pricing", label: "Prices", badge: "New" },
      { kind: "group", id: "morelist", label: "More", items: [{ id: "faq", href: "/ar/faq", label: "FAQ", description: "Questions", icon: "help" }] },
    ]);
    expect(headerButtonsFromDoc(doc(shop), "en")).toBeNull();
  });
});

describe("281 the pages with the header and footer", () => {
  // Each page's HTML with nothing published, as it was before part 2 (the same mocks and day); the home page's are part 1's.
  // 292 Taken again on 24 December 2026: the company under the footer is their only change; 294 and twice more that day, for the three contact numbers and (294.8) the single WhatsApp links, now picked in the browser.
  // 320 The home and FAQ pages again on 30 December 2026: React's ids after the free trial's place under the plans, and the refund's 3 days counted from the first charge; the FAQ's then for how plans are paid, with PayPal not named while it's off.
  const BEFORE: Record<string, string> = {
    "home-en": "4681fe3fead1b69c1cb3193633dffe942b801c48b5d1f6965b7c0f490b29e0a6",
    "home-ar": "21f0a11b46d5b8480ceae128e5573708d51b235a0090a2698fc1988521f1175d",
    "home-tr": "007704e91f5e6e5a83bb52b629dfee5b6b41cb6f71122eaed0fb45c361ceec24",
    "features-en": "a382652ad5b8b5835d0e610a395761e801f7451493ed0039ff09611513c28aa8",
    "features-ar": "a87f6e62abb00bd03bc90d7da02ef2f3457ad18b023182b7a0e71938e168c725",
    "features-tr": "004a3197e023abc588dcbab5b099e020d1b2ac96d202456a153c0f65528ae554",
    "faq-en": "d21f02245861568dba452be7dd55eaccb7d407f04116d06137266ab33ba8f52f",
    "faq-ar": "ed6d2b8ced7edf1d403717233691b2e8cdd9cae2c60510d144a4ac8d061873c3",
    "faq-tr": "738e6bce4d6b5ef67b3d728adae55e8bb817d5ef639cb7fb630bdfbc80248f0f",
    // The root's "page not found": the short footer.
    notFound: "119e4f27907cbc52775fc303f5b806abe60da97683bbc03f5d4665a73d54d54d",
  };
  const pages = async () => {
    const out: Record<string, string> = {};
    for (const lang of LANGS) {
      out[`home-${lang}`] = hash(await html(await HomePage({ lang })));
      out[`features-${lang}`] = hash(await html(await FeaturesPage({ lang })));
      out[`faq-${lang}`] = hash(await html(await FaqPage({ lang })));
    }
    out.notFound = hash(await html(NotFound()));
    return out;
  };
  beforeAll(() => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-16T09:00:00Z") });
  });
  afterAll(() => {
    vi.useRealTimers();
  });
  beforeEach(() => clearPublishedSitePages());

  it("are exactly as they were with nothing published, in English, Arabic and Turkish", async () => {
    expect(await pages()).toEqual(BEFORE);
  }, 180_000);

  it("are exactly as they were with the header and footer as they are in code published", async () => {
    await publish("header", builtInHeader());
    await publish("footer", builtInFooter());
    expect(await pages()).toEqual(BEFORE);
  }, 180_000);

  it("show the published header and footer on every page, and the ones in code again once they're taken back", async () => {
    const header = builtInHeader();
    const footer = builtInFooter();
    const pricing = header.sections.find((s) => s.id === "pricing")!;
    await publish("header", {
      ...header,
      sections: [
        { ...pricing, content: { ...pricing.content, en: { ...pricing.content.en, label: "Plans and prices" } } },
        ...header.sections.filter((s) => s.id !== "pricing" && s.id !== "demo"),
      ],
    });
    await publish("footer", {
      ...footer,
      sections: [
        ...footer.sections.filter((s) => s.id !== "legal"),
        { ...newSection("footerSocial"), content: { en: { heading: "Follow us" } }, items: [{ id: "insta1", content: { en: { network: "instagram", link: "https://www.instagram.com/yallapp" } } }] },
        { ...newSection("footerLine"), content: { en: { text: "Made in Cairo and Istanbul" } } },
      ],
    });
    for (const page of [await html(await FeaturesPage({ lang: "en" })), await html(await HomePage({ lang: "en" }))]) {
      const top = page.slice(page.indexOf("<header"), page.indexOf("</header>"));
      expect(top).toContain("Plans and prices");
      expect(top.indexOf("Plans and prices")).toBeLessThan(top.indexOf(">Home<"));
      expect(top).not.toContain('href="/demo"');
      const bottom = page.slice(page.indexOf("<footer"));
      expect(bottom).toContain('href="https://www.instagram.com/yallapp"');
      expect(bottom).toContain("Instagram");
      expect(bottom).toContain("Made in Cairo and Istanbul");
      expect(bottom).not.toContain('href="/terms"');
      // Data-driven parts stay: the WhatsApp number, the company line, the languages.
      expect(bottom).toContain("data-whatsapp=");
      expect(bottom.replace(/<!-- -->|<\/?span[^>]*>/g, "")).toContain(companyNotice("en"));
      expect(page).not.toContain("data-se-id");
    }
    // Arabic has the label in code (no Arabic of its own given), the links in Arabic.
    const ar = await html(await FeaturesPage({ lang: "ar" }));
    expect(ar).toContain('href="/ar/pricing"');
    expect(ar).not.toContain("Plans and prices");

    await publish("header", null);
    await publish("footer", null);
    expect(hash(await html(await FeaturesPage({ lang: "en" })))).toBe(BEFORE["features-en"]);
  }, 180_000);
});

describe("281 a new page's address", () => {
  const none = { pages: [], redirects: [] };
  it("is small letters, digits and dashes, 2 to 60 characters", () => {
    expect(slugify("Summer Offer 2027!")).toBe("summer-offer-2027");
    expect(slugify("  Çok güzel İndirim ")).toBe("cok-guzel-indirim");
    expect(addressProblem("summer-offer", null, none)).toBeNull();
    for (const bad of ["", "a", "Summer", "summer_offer", "summer--offer", "-summer", "summer/offer", "x".repeat(61), "ümit"]) expect(addressProblem(bad, null, none), bad).not.toBeNull();
  });

  it("is never one of the site's own, a redirect's or another page's", () => {
    for (const own of ["pricing", "ar", "tr", "admin", "api", "sign-in", "docs", "yallapp-studio", "site-editor-canvas", "guides"]) expect(addressProblem(own, null, none), own).toMatch(/site's own addresses/);
    expect(addressProblem("old-offer", null, { pages: [], redirects: [{ fromPath: "/old-offer" }] })).toMatch(/redirect in Admin › SEO › Redirects/);
    expect(addressProblem("old-offer", null, { pages: [], redirects: [{ fromPath: "/old-offer/2026" }] })).toMatch(/redirect/);
    const taken = { pages: [{ key: KEY, slugs: ["summer-offer"] }], redirects: [] };
    expect(addressProblem("summer-offer", null, taken)).toMatch(/Another page made in the editor/);
    expect(addressProblem("summer-offer", KEY, taken)).toBeNull();
  });

  it("keeps out every route and folder of the site, so a page never hides one", () => {
    const APP = path.resolve(__dirname, "../../src/app");
    const dirs = (dir: string) => readdirSync(dir).filter((name) => statSync(path.join(dir, name)).isDirectory());
    const routes = [...dirs(APP), ...dirs(path.join(APP, "[lang]")), ...dirs(path.join(APP, "(auth)")), ...dirs(path.join(APP, "[lang]", "(auth)")), ...dirs(path.resolve(__dirname, "../../public"))];
    const named = routes.filter((name) => /^[a-z0-9-]+$/.test(name));
    expect(named.length).toBeGreaterThan(60);
    for (const name of named) expect(RESERVED_SLUGS.has(name), `${name}: add it to RESERVED_SLUGS (lib/site-editor/custom-pages.ts)`).toBe(true);
  });
});

describe("281 a page made from scratch", () => {
  it("starts from a layout of basic widgets and the site's sections, with its address and title, and passes the checks", () => {
    for (const layout of PAGE_LAYOUTS) {
      const made = newPageDocument(layout.id, "summer-offer", "Summer offer");
      expect(error(made, KEY), layout.id).toBeNull();
      expect(made.meta).toEqual({ slug: "summer-offer", text: { en: { title: "Summer offer" } }, image: "" });
      for (const section of made.sections) expect(["basic", "section"]).toContain(widgetInfo(section.type)!.group);
    }
    expect(pageH1(newPageDocument("landing", "a-b", "Summer offer"), "ar")).toBe("Summer offer");
    expect(newPageDocument("text", "a-b", "News").sections[0]!.style.level).toBe("h1");
  });

  it("uses the basic widgets and the shared sections only, and has its address and title; the site's own pages have none", () => {
    expect(isCustomPageKey(KEY)).toBe(true);
    expect(isCustomPageKey("home")).toBe(false);
    const sections = WIDGETS.filter((w) => w.group === "section");
    expect(sections.map((w) => w.type)).toEqual(["sectionHero", "sectionFeatures", "sectionNumbers", "sectionFaq", "sectionCta", "sectionContact"]);
    for (const w of sections) {
      expect(usableOn(w, KEY)).toBe(true);
      expect(usableOn(w, "home")).toBe(false);
    }
    const page = newPageDocument("empty", "summer-offer", "Summer offer");
    expect(error({ ...page, sections: [newSection("homeHero")] }, KEY)).toMatch(/can't be used on this page/);
    expect(error({ ...page, sections: [newSection("sectionFaq")] }, "home")).toMatch(/can't be used on this page/);
    expect(error({ version: 1, sections: [] }, KEY)).toMatch(/no address/);
    expect(error({ ...page, meta: { ...page.meta!, slug: "Summer Offer" } }, KEY)).toMatch(/The address/);
    expect(error({ ...page, meta: { ...page.meta!, text: { ar: { title: "عرض" } } } }, KEY)).toMatch(/title in English/);
    expect(error({ ...page, meta: { ...page.meta!, text: { en: { title: "<script>x</script>" } } } }, KEY)).toMatch(/text only/);
    expect(error({ ...page, meta: { ...page.meta!, image: "http://example.com/a.png" } }, KEY)).toMatch(/share image/);
    expect(error({ version: 1, sections: [], meta: page.meta }, "home")).toMatch(/site's own/);
  });
});

describe("281 a page made from scratch on the site", () => {
  const page = (slug = "summer-offer"): SiteDocument => {
    const made = newPageDocument("landing", slug, "Summer offer");
    return { ...made, meta: { ...made.meta!, text: { en: { title: "Summer offer", description: "Our summer prices, for a month." }, ar: { title: "عرض الصيف" } } } };
  };
  beforeEach(() => {
    clearPublishedSitePages();
    clearSeoRedirectCache();
  });

  it("answers 404 until it's published, at its address in every language", async () => {
    await store.saveSitePageDraft({ key: KEY, document: page(), rev: 0, by: "team@yallapp.test", now: new Date() });
    rev[KEY] = 1;
    await expect(customPageOrNotFound("en", "/summer-offer")).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404/);
    await expect(customPageOrNotFound("ar", "/summer-offer")).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404/);
    expect(await customPageMetadataAt("en", "/summer-offer")).toBeNull();
  });

  it("is there once published, with its sections, its title and description, and the site's header and footer", async () => {
    await publish(KEY, page());
    const en = await html(await customPageOrNotFound("en", "/summer-offer"));
    expect(en).toContain("Summer offer");
    expect(en).toContain("Questions, answered");
    expect(en).toContain("<header");
    expect(en).toContain("<footer");
    expect(en).not.toContain("data-se-id");
    const ar = await html(await customPageOrNotFound("ar", "/summer-offer"));
    expect(ar).toContain("أسئلة وأجوبة");
    const meta = await customPageMetadataAt("en", "/summer-offer");
    expect(meta).toMatchObject({ title: "Summer offer", description: "Our summer prices, for a month.", alternates: { canonical: "/summer-offer" } });
    const metaAr = await customPageMetadataAt("ar", "/summer-offer");
    expect(metaAr).toMatchObject({ title: "عرض الصيف", alternates: { canonical: "/ar/summer-offer" } });
    // Another address is still "not found".
    await expect(customPageOrNotFound("en", "/winter-offer")).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404/);
  });

  it("shows its share image unless Admin › SEO gave the page one", async () => {
    const withImage = page();
    withImage.meta!.image = "https://cdn.example.com/summer.png";
    await publish(KEY, withImage);
    const meta = await customPageMetadataAt("tr", "/summer-offer");
    expect(meta?.openGraph?.images).toEqual([{ url: "https://cdn.example.com/summer.png", alt: "Summer offer" }]);
  });

  it("is in the sitemap and in Admin › SEO's pages while it's on the site, and not after", async () => {
    await publish(KEY, page());
    const base = "https://yallapp.com.tr";
    const listed = async () => (await buildSitemap(store, base, null, await readSeoSiteSettings(store), new Date())).map((e) => e.url);
    const urls = await listed();
    expect(urls).toEqual(expect.arrayContaining([`${base}/summer-offer`, `${base}/ar/summer-offer`, `${base}/tr/summer-offer`]));
    const seo = await sitemapPages(store, base, new Date());
    expect(seo.filter((p) => p.path === "/summer-offer").map((p) => p.lang)).toEqual(["en", "ar", "tr"]);
    const facts = await pageFacts(store, { lang: "en", path: "/summer-offer", url: `${base}/summer-offer`, priority: 0.6 }, new Date());
    expect(facts).toMatchObject({ title: "Summer offer · Yallapp", description: "Our summer prices, for a month.", h1: "Summer offer", kind: "page" });

    await publish(KEY, null);
    expect(await listed()).not.toContain(`${base}/summer-offer`);
    expect((await sitemapPages(store, base, new Date())).some((p) => p.path === "/summer-offer")).toBe(false);
    await expect(customPageOrNotFound("en", "/summer-offer")).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404/);
    expect(customPagePath("summer-offer", "tr")).toBe("/tr/summer-offer");
  });
});

describe("281 a header or footer link as it is drawn", () => {
  it("a page of the site in the visitor's language, an https address as it is, anything else goes home", () => {
    expect(partHref("ar", "/pricing")).toBe("/ar/pricing");
    expect(partHref("en", "https://www.instagram.com/yallapp")).toBe("https://www.instagram.com/yallapp");
    for (const bad of ["javascript:alert(1)", "JAVASCRIPT:alert(1)", "data:text/html,x", "//evil.example", "http://evil.example", "https://user:pw@evil.example", ""]) {
      expect(partHref("en", bad)).toBe("/");
      expect(partHref("tr", bad)).toBe("/tr");
    }
  });
});
