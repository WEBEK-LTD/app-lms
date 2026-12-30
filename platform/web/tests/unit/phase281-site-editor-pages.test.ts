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
 * 292 Taken again on 24 December 2026: the company under the footer is their only change; 294 and twice more that day, for the three contact numbers and (294.8) the single WhatsApp links, now picked in the browser.
 */
const BEFORE: Record<string, Record<L, string>> = {
  pricing: { en: "94195a4c2fe4150be15db8ce685c600fcd213be9e77a3da53ff1d0477d64c880", ar: "2b80c93c70b51bf8d09a1ff4bc860f6f9d52d4698331f1eaf75217d2174ac9a3", tr: "55d937c721edf6ace445bc572c3024e22703ce4a5409224402ab9ce457a7b8c2" },
  features: { en: "6b61917b041e1dc019cc065de53fb4321e18db0f07f4579401905b6c57e8aeef", ar: "0258e4fdaa2bc7005c817c4bcca98f19898729d8b2ca240809423bde8624cc5a", tr: "20c561089dbb9262169e51f638b6034f837a7fda66a0bf2e420ab3e892a6a968" },
  "how-it-works": { en: "1f4742e2612e18d877279991d26f34b24a5a79ecdb5f49bde912b63fef3d4561", ar: "f29a400f2c29dccdf1da4313534b4d644269100e87ce194835b9663708e063c1", tr: "c8fd1e87e1657e5076f0881569be9a9331b4ab61d290afccf0d0f2236eaa87f9" },
  integrations: { en: "244e84250513de77dcb2337ffc5689486d24f55022c05151119abf8b85b19ad2", ar: "0937a1df15b28ca489d1e9374d205b70bcd323c6f88262ada7ec16a264abf562", tr: "f8ef95a3a960c34be87d9ac6552200ac5b0f6f62d93590d05711fb9b570b9145" },
  contact: { en: "7ff6b9639025cdefbb7ab01328e3af8459c6a82562c33fb683855cb08f9df1fa", ar: "3cfa095b630c56c7696ff1807bae25b6aad34c5a35a8a07211911200a5e5ae3c", tr: "cde3a2bbfdda4e4d5f40587b8bc205b00d82f1fb67f9503271e2a0a073fb45e8" },
  faq: { en: "9ab55edef93cbc222909393b90ad0c558dc8922a57c266214ac1c245a9717242", ar: "ea2bbd63cbcb9c5a9b81af3866d5af4bf77ce40629c5492abbf715b894aa54ab", tr: "fd5f9a11476123028c6a79d5a38b7d8aea73322ca59fed7171bcbc65028ab169" },
  // The pricing page with every period and lifetime on sale (`?period=` none, 12 and lifetime).
  // 293 Taken again on 24 December 2026: the Studio plan's card says its app users, languages and support, and its missing choice as it is ("Pages saved as your own templates"), are their only changes.
  "periods-": { en: "7c3f68693fc7f23016ee1c7d8fb2127ad944bbaadebd95b7b43b82e626548828", ar: "1abec41333b5cf3565d6dce483574e201157bee1b34fe44a4fdc3ce3434322ac", tr: "9854e72fe8a92ffb2986a1a7ec3a909157cdedd01d46f5d1e71a612307fe04ad" },
  "periods-12": { en: "997016e3b51edfd38da32fef10840d2ce37ca80c170edacc68dbd95041ddfa09", ar: "1712c1fe651eb8548cb0e544def3978999598bc4ca48494e216486e1c298fbd2", tr: "967ba93ccbc19db27a75ce0a6e1a6663c9f579ae8958bc159b1e6ccef9bb1c3c" },
  "periods-lifetime": { en: "484780086d7885db41be15002e00e44494e06e315a426ff8c9675afbec50a2c6", ar: "be936148c423e8bfde623c3e7d33fa49c2e923bfcc367da1dc8af10d0917f32f", tr: "e0c23688096355c6433bd5dc1b36f6b43dbb8b9dc65744a37b7f15827aba11bb" },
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
    expect(page).toContain('data-whatsapp="turkiye"');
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
