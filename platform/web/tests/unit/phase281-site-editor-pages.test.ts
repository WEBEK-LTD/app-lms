import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import type { ReactNode } from "react";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryStore } from "@/lib/data/memory";
import { FEATURE_GROUPS, INTEGRATION_GROUPS } from "@/lib/marketing";
import { PLAN_INFO, planSettingOf } from "@/lib/plans";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { builtInDocument, checkSiteDocument, fieldProblem, newSection } from "@/lib/site-editor/document";
import { FEATURE_GROUP_WIDGETS, HOME_REUSABLE, INTEGRATION_GROUP_WIDGETS, MARKETING_PAGES, MARKETING_WIDGETS, PAGE_SECTIONS, type MarketingPage } from "@/lib/site-editor/marketing";
import { editablePage, SITE_EDITOR_PAGES } from "@/lib/site-editor/pages";
import type { SiteDocument, SiteSection } from "@/lib/site-editor/types";
import { widgetInfo, widgetsFor } from "@/lib/site-editor/widgets";

/**
 * 281 The site editor, part 3: the pricing, features, how it works,
 * integrations, contact and FAQ pages. Each is exactly as it was with
 * nothing published (its HTML in English, Arabic and Turkish, compared with
 * the page before this part), its sections are widgets whose texts start as
 * today's, and once a document is published the page is drawn from it,
 * its data (plans, lists, contact details, the FAQ) still the admin's.
 */

const store = new MemoryStore();
vi.mock("@/lib/data", () => ({ getStore: async () => store }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: () => undefined, delete: () => undefined, has: () => false, getAll: () => [] }),
  headers: async () => new Headers({ "x-country": "TR" }),
}));
vi.mock("next/navigation", async (original) => ({ ...(await original<object>()), useRouter: () => ({ refresh: () => undefined }), usePathname: () => "/", useParams: () => ({}) }));

const { PricingPage } = await import("@/site/pricing");
const { FeaturesPage, HowItWorksPage, IntegrationsPage } = await import("@/site/features");
const { ContactPage, FaqPage } = await import("@/site/contact");
const { SiteSections } = await import("@/site/editor/render");
const { sectionWords, siteSectionComponent } = await import("@/site/page-sections");
const { clearPublishedSitePages } = await import("@/lib/site-editor/published");
const { renderToReadableStream } = await import("react-dom/server");

async function html(node: ReactNode): Promise<string> {
  let failure: unknown = null;
  const stream = await renderToReadableStream(node, { onError: (e) => void (failure ??= e) });
  await stream.allReady;
  const text = await new Response(stream).text();
  if (failure) throw failure;
  return text;
}

const sha = (text: string) => createHash("sha256").update(text).digest("hex");
const LANGS = ["en", "ar", "tr"] as const;
type L = (typeof LANGS)[number];

const PAGES: Record<MarketingPage, (lang: L) => Promise<ReactNode>> = {
  pricing: (lang) => PricingPage({ lang }),
  features: (lang) => FeaturesPage({ lang }),
  "how-it-works": (lang) => HowItWorksPage({ lang }),
  integrations: (lang) => IntegrationsPage({ lang }),
  contact: (lang) => ContactPage({ lang }),
  faq: (lang) => FaqPage({ lang }),
};

/**
 * Each page's HTML with nothing published, as it was before this part (the same mocks and day: the plans as
 * Yallapp ships them; then with every period and lifetime, below). A later change to a page's own content
 * changes these on purpose: print the new ones then.
 * 292 Taken again on 24 December 2026: the company under the footer is their only change; 292.12 on the contact page,
 * where the team is too.
 */
const BEFORE: Record<string, Record<L, string>> = {
  pricing: { en: "77b2e3103ef1e3e86e9992674c45e514f510e4184e0a3884840bd030588852d9", ar: "d272c79cd0ba6042c7e86745d7ab907b486f2b1b625e656823859c139e851944", tr: "5b52b3968266c0a37132e7c11e4d04b5eaac717d2765dcf7213fbe7810339215" },
  features: { en: "b700f5018354baf0cdce82ad5e495f552fdcd9228de7fdeb239e9422bc927473", ar: "41f2ddfd1613b49ee4ed8d2e3e0d8c63eeb821226b844aa9b3a5f11788937089", tr: "5495486fa8610074a52cc3bf278d5a47b6ab8bb0f533f986cbdba37df2e2c0a9" },
  "how-it-works": { en: "97b58e755b3b24d9d235f9590ae4f6d6e23a9b7b373488c19fca6a3addf8acdc", ar: "5caa39128c7619d2fb0824ddb41f64d8b9aaf538bf457fb03e5112caf0145da9", tr: "2816e133bb7d8386bbbbb253393c8fce55786fdf6cb0bae0fd552d918eaac58f" },
  integrations: { en: "c12c41410c28b261af5c460ce123242c317c6df6d3cbd399c1f65a0fe0bbdc17", ar: "b16f4e4ff3ee024ce32f92e3d8147da25e0c6f1967f0c08c0a1a2746c5b7d039", tr: "967b3f2067990118a30e4fbfb914af14e561a605dd540d37c7323572ecdfac7a" },
  contact: { en: "d5f4f1b0e2feb0e98b003587e4b9c928f9cf08b4f3546b5e817b1dda3bef1d46", ar: "0c64bed8008db9c0d655c5a63293fe185c01e8e4487c4f3167ce9e8d3920df6b", tr: "7bbeb90691d5263639cd67623328652261d8dfef7a890ecb747108452efccb4c" },
  faq: { en: "361f2602dd4c44881560727ae7535120ba8248cefccf736bcbdb14529d42825d", ar: "13e399a2b01db766435efa7319e7cb9e0c95598a448ed28e01ab0201555b03c3", tr: "582f6cd1b3aacf959001538298cb1eec79406bad185d228f8d202080d3b228a8" },
  // The pricing page with every period and lifetime on sale (`?period=` none, 12 and lifetime).
  // 293 Taken again on 24 December 2026: the Studio plan's card says its app users, languages and support, and its missing choice as it is ("Pages saved as your own templates"), are their only changes.
  "periods-": { en: "5c563e4307890efb773ae150b1c7d43a3123611fd6ca9fe8d4afbd40773e3fed", ar: "638a86e50676a68ea378fb85e48d731ac4faec564fc88daf68171b4d51fb61dc", tr: "f94360be7049a9b336aafd2dbe76e5f1b4fbda3ee22a830015bcc23394c5754b" },
  "periods-12": { en: "91f4f6fbe5c6c49b2f8e22bbec762be2769543a2e7d8d2d2e051bad081e09883", ar: "26ea005916727addd47d964eca2b84447e1ab60577e64dd2d40113891cbe6fb1", tr: "fc63992f4517a0e18c94e5fb1d97033ddb5ee41e1bcd1e1993da8a2da5808547" },
  "periods-lifetime": { en: "3c6d2cc838f5f75ed895c0264844254bf2993f5a36dfec4b646c6c19aa235868", ar: "081866eb40d7d8ab2eb58ce5572deb21dd465556f24f9bb381a21cb9106ce4d0", tr: "b8020074dbf78eb45dde50719fd2e247e7ea08bbca4220fb9c8a72e7d5703a18" },
};

/** Plans with every period and lifetime, typed as the team would in Admin › Plans (none of them Yallapp's prices). */
async function sellEveryPeriod(on: boolean) {
  await store.setPlatformSetting(
    "plans",
    on
      ? ({
          studio_2: { ...planSettingOf(PLAN_INFO.studio_2), offered: true, priceCents: 60000, usdCents: null, onRequest: false, billingMonths: 1, periods: { "12": { on: true, egpCents: 600000, usdCents: null }, lifetime: { on: true, egpCents: 1800000, usdCents: null } } },
          pro: { ...planSettingOf(PLAN_INFO.pro), priceCents: 480000, usdCents: null, onRequest: false, billingMonths: 12, periods: { lifetime: { on: true, egpCents: 2400000, usdCents: null } } },
        } as never)
      : null,
    "test",
    new Date(),
  );
  clearPlatformSettingsCache();
}

const section = (type: string, patch: Partial<SiteSection> = {}): SiteSection => ({ ...newSection(type), ...patch });
const doc = (...sections: SiteSection[]): SiteDocument => ({ version: 1, sections });
const error = (d: unknown, page: string) => {
  const check = checkSiteDocument(d, page);
  return check.ok ? null : check.error;
};

async function publish(page: string, document: SiteDocument | null) {
  const rev = (await store.getSitePage(page))?.rev ?? 0;
  const saved = await store.publishSitePage({ key: page, document, rev, by: "team@yallapp.test", note: "test", now: new Date() });
  expect(saved.ok).toBe(true);
  clearPublishedSitePages();
}

beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-16T09:00:00Z") });
});
afterAll(() => {
  vi.useRealTimers();
});
beforeEach(() => clearPublishedSitePages());

describe("281 part 3: the marketing pages in the editor", () => {
  it("edits the six pages, each starting as it is in code", () => {
    for (const page of MARKETING_PAGES) {
      expect(editablePage(page)?.key, page).toBe(page);
      const built = builtInDocument(page);
      expect(built.sections.map((s) => s.type), page).toEqual(PAGE_SECTIONS[page]);
      expect(error(built, page), page).toBeNull();
    }
    // The rest stay "coming next" for now.
    expect(SITE_EDITOR_PAGES.filter((p) => p.editable).map((p) => p.key)).toEqual(expect.arrayContaining(["home", ...MARKETING_PAGES]));
  });

  it("offers each page its own sections, the basic widgets and the home page's reusable ones, nothing else", () => {
    const faq = widgetsFor("faq").map((w) => w.type);
    expect(faq).toEqual(expect.arrayContaining(["heading", "text", "button", "faqTitle", "faqList", ...HOME_REUSABLE]));
    expect(faq).not.toContain("pricingHero");
    expect(faq).not.toContain("homeHero");
    expect(faq).not.toContain("homePlans");
    expect(widgetsFor("home").map((w) => w.type)).not.toContain("faqList");
    expect(error(doc(section("pricingHero")), "features")).toMatch(/can't be used on this page/);
    expect(error(doc(section("homeHero")), "pricing")).toMatch(/can't be used on this page/);
    expect(error(doc(section("faqList")), "home")).toMatch(/can't be used on this page/);
    expect(error(doc(section("homeReviews"), section("homeFeatures"), section("heading")), "faq")).toBeNull();
    expect(error(doc(section("faqList"), section("faqList")), "faq")).toMatch(/only be on the page once/);
    // The home page's own sections are still the home page's.
    expect(error(builtInDocument("home"), "home")).toBeNull();
  });

  it("has a section for each of the site's feature and integration groups, in their order", () => {
    expect(FEATURE_GROUP_WIDGETS.map((g) => g.id)).toEqual(FEATURE_GROUPS.map((g) => g.id));
    expect(INTEGRATION_GROUP_WIDGETS.map((g) => g.id)).toEqual(INTEGRATION_GROUPS.map((g) => g.id));
    for (const w of [...MARKETING_WIDGETS.map((x) => x.type), ...HOME_REUSABLE]) expect(siteSectionComponent(w), w).toBeDefined();
  });

  it("starts every text as today's, in each language: plain text within its limits, so the team can keep it as it is", async () => {
    for (const page of MARKETING_PAGES)
      for (const lang of LANGS) {
        const words = await sectionWords(page, lang);
        for (const type of PAGE_SECTIONS[page]) {
          const info = widgetInfo(type)!;
          expect(info.data || info.fields.length, type).toBeTruthy();
          for (const field of info.fields) {
            const value = words[type]?.[field.name];
            expect(typeof value, `${page} ${lang} ${type}.${field.name}`).toBe("string");
            expect(fieldProblem(field, value!), `${page} ${lang} ${type}.${field.name}`).toBeNull();
            if (field.name === "title") expect(value, `${page} ${lang} ${type}.title`).not.toBe("");
          }
        }
      }
  }, 60_000);
});

describe("281 part 3: the pages with nothing published", () => {
  it("are exactly as they were, in English, Arabic and Turkish", async () => {
    for (const page of MARKETING_PAGES)
      for (const lang of LANGS) {
        const out = await html(await PAGES[page](lang));
        expect(out, `${page} ${lang}`).not.toContain("se-sec");
        expect(sha(out), `${page} ${lang}`).toBe(BEFORE[page]![lang]);
      }
  }, 120_000);

  it("keeps the pricing page's periods, lifetime and the visitor's choice of period exactly as they were", async () => {
    await sellEveryPeriod(true);
    try {
      for (const period of [null, "12", "lifetime"])
        for (const lang of LANGS) {
          const out = await html(await PricingPage({ lang, period }));
          expect(out).toContain("data-period-bar");
          expect(sha(out), `${period} ${lang}`).toBe(BEFORE[`periods-${period ?? ""}`]![lang]);
        }
    } finally {
      await sellEveryPeriod(false);
    }
  }, 120_000);
});

describe("281 part 3: the pages from a published document", () => {
  /** The page as it is in code with a heading on top, its first section's title of our own, and its last section hidden everywhere. */
  function edited(page: MarketingPage): SiteDocument {
    const built = builtInDocument(page);
    const [first, ...rest] = built.sections;
    const last = rest.pop()!;
    const hidden = { ...last, advanced: { ...last.advanced, show: { desktop: false, tablet: false, phone: false } } };
    return doc(section("heading", { content: { en: { text: `Fresh on the ${page} page` } } }), { ...first!, content: { en: { title: `Our own ${page} title` } } }, ...rest, hidden);
  }

  it("draws each page from its document, in its order, in every language, and the page in code again when it's taken back", async () => {
    for (const page of MARKETING_PAGES) {
      const lastType = PAGE_SECTIONS[page].at(-1)!;
      const bandTitle = (await sectionWords(page, "en"))[lastType]!.title!;
      await publish(page, edited(page));
      const en = await html(await PAGES[page]("en"));
      expect(en, page).toContain(`Fresh on the ${page} page`);
      expect(en, page).toMatch(new RegExp(`<h1[^>]*>Our own ${page} title</h1>`));
      expect(en.indexOf(`Fresh on the ${page} page`), page).toBeLessThan(en.indexOf(`Our own ${page} title`));
      expect(en, page).toContain('class="se-sec');
      expect(en, page).not.toContain("data-se-");
      expect(en, page).not.toContain(bandTitle);
      // 269 Still the page's place for search results.
      expect(en, page).toContain("BreadcrumbList");
      // Arabic has no title of its own: the built-in Arabic one shows, and the heading's English (a basic widget).
      const ar = await html(await PAGES[page]("ar"));
      expect(ar, page).not.toContain(`Our own ${page} title`);
      expect(ar, page).toContain(`Fresh on the ${page} page`);
      await publish(page, null);
      expect(sha(await html(await PAGES[page]("en"))), page).toBe(BEFORE[page]!.en);
    }
  }, 120_000);

  it("keeps the pricing page's plans, prices and offers' structured data the admin's, and its texts the editor's", async () => {
    await sellEveryPeriod(true);
    try {
      const built = builtInDocument("pricing");
      const plans = built.sections.find((s) => s.type === "pricingPlans")!;
      await publish("pricing", doc(...built.sections.map((s) => (s === plans ? { ...s, content: { en: { studioTitle: "Studio, by the month or for life" } } } : s))));
      const out = await html(await PricingPage({ lang: "en", period: "lifetime" }));
      expect(out).toContain("Studio, by the month or for life");
      expect(out).toContain('data-product-plans="studio"');
      expect(out).toContain('data-product-plans="regular"');
      expect(out).toContain('aria-current="true" data-period="lifetime"');
      expect(out).toContain("data-lifetime-note");
      expect(out).toContain('data-faq="lifetime"');
      expect(out).toContain("EGP 18,000".replace(" ", " "));
      expect(out).toContain('"@type":"SoftwareApplication"');
      expect(out).toMatch(/<div class="pr"><div class="se-sec/);
      // The closing band in the night, as before.
      expect(out).toContain('data-contact-band="glow"');
    } finally {
      await publish("pricing", null);
      await sellEveryPeriod(false);
    }
  }, 60_000);

  it("keeps the contact details and their links, the FAQ's questions and their structured data where they come from", async () => {
    const contact = builtInDocument("contact");
    await publish("contact", doc(...contact.sections.map((s) => (s.type === "contactChannels" ? { ...s, content: { en: { whatsappTitle: "Message us" } } } : s))));
    const page = await html(await ContactPage({ lang: "en" }));
    expect(page).toContain("Message us");
    expect(page).toContain('data-whatsapp="egypt"');
    expect(page).toContain('data-whatsapp="international"');
    expect(page).toMatch(/href="mailto:[^"]+"/);
    await publish("contact", null);

    await store.setSiteContent("faq", { entries: "## Getting started\n\n### Is this asked often?\n\nYes, every day." }, "team@yallapp.test", new Date());
    try {
      await publish("faq", doc(...builtInDocument("faq").sections, section("homeFeatures")));
      const faq = await html(await FaqPage({ lang: "en" }));
      expect(faq).toContain("Is this asked often?");
      expect(faq).toMatch(/"@type":"FAQPage"[^<]*Is this asked often\?/);
      // A home page section on the FAQ page, with its built-in texts.
      expect(faq).toContain((await sectionWords("home", "en")).homeFeatures!.title!);
      // Without the questions, no structured data for them.
      await publish("faq", doc(...builtInDocument("faq").sections.filter((s) => s.type !== "faqList")));
      expect(await html(await FaqPage({ lang: "en" }))).not.toContain("FAQPage");
    } finally {
      await publish("faq", null);
      await store.setSiteContent("faq", null, "team@yallapp.test", new Date());
    }
  }, 60_000);

  it("marks the sections and their texts in the editor's canvas", async () => {
    for (const page of MARKETING_PAGES) {
      const out = await html(await SiteSections({ doc: builtInDocument(page), lang: "ar", page, editing: true }));
      for (const type of PAGE_SECTIONS[page]) expect(out, `${page} ${type}`).toContain(`data-se-type="${type}"`);
      expect(out, page).toContain('data-se-field="title"');
    }
    const contact = await html(await SiteSections({ doc: builtInDocument("contact"), lang: "en", page: "contact", editing: true }));
    expect(contact).toContain('data-se-field="whatsappTitle"');
    // The links stay the contact details': nothing in them is typed in the editor.
    expect(contact).not.toMatch(/<a [^>]*href="(?:https:\/\/wa\.me|mailto:)[^"]*"[^>]*>(?:(?!<\/a>).)*data-se-field/);
  }, 60_000);
});

describe("281 part 3: visitors never load the editor", () => {
  const read = (file: string) => readFileSync(new URL(`../../${file}`, import.meta.url), "utf8");
  it("keeps the editor's code out of the public pages", () => {
    for (const file of ["src/site/pricing.tsx", "src/site/pricing-sections.tsx", "src/site/features.tsx", "src/site/features-sections.tsx", "src/site/contact.tsx", "src/site/contact-sections.tsx", "src/site/page-sections.tsx", "src/site/marketing-frame.tsx"]) {
      const code = read(file);
      expect(code, file).not.toMatch(/"use client"/);
      const imports = code.split("\n").filter((line) => /^import |^} from /.test(line)).join("\n");
      expect(imports, file).not.toMatch(/site-editor-canvas|admin\/site-editor|site-editor\/edit|site-editor\/protocol|actions\/site-editor/);
    }
  });
});
