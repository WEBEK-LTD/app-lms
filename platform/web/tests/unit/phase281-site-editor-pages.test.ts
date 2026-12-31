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
 * 320 The pricing and FAQ pages again on 30 December 2026: the refund's 3 days count from the first charge (no trial here: tests/unit/site-trial.test.ts); then how plans are paid, with PayPal not named while it's off (as here: tests/unit/site-paypal.test.ts).
 */
const BEFORE: Record<string, Record<L, string>> = {
  pricing: { en: "a24d8f9e9baf2cbfb71ea8fb1ac97d8b1846431c0fcc48f943e50ed8598b5c2b", ar: "df35000688bd2746cf71cc7f31046cce09dd372a3791255327954d5fc4f284f9", tr: "adb9f805c5f04f12c8daae209f0a78261ead7cac3420f84d7f143617f29f5b78" },
  features: { en: "a382652ad5b8b5835d0e610a395761e801f7451493ed0039ff09611513c28aa8", ar: "a87f6e62abb00bd03bc90d7da02ef2f3457ad18b023182b7a0e71938e168c725", tr: "004a3197e023abc588dcbab5b099e020d1b2ac96d202456a153c0f65528ae554" },
  "how-it-works": { en: "4cdf5ced69284441caa9637528db65b2910322728bf46d24c55e3c384de3f736", ar: "6d36622bfdd9268db20f28023c015676427df7eb6d753c4d17b5a250e621441f", tr: "5323637e284bfa3634d89c711db367b67d6ddc856ea908b971f815cae3ea30ce" },
  integrations: { en: "d467c53dbd56182ce14e8ddcc0dc8643da9bf5dde1602e64c94f832e84ddada1", ar: "e229f45ac04e5b8e6e4993312dc28b3f572581d6f007169a2277903107272f3f", tr: "ebf77d241d73e1ea809967f618024440ee1b57f53e5d2083c01fc82ec76ee18f" },
  contact: { en: "0bf89ad095aa01f173239ff943f358551163c642ffc9e0e920392e249f2d4bf1", ar: "da3aa3a9a4f6598c95351e17ace4f4e82a76289b7567b9d1bcd4ffb4211d2bad", tr: "e467292f73dca33281d7b4bc579c77a0e7f1762e3e61c40008b798a0edc27621" },
  faq: { en: "a9699cd21a4061e3939f8fe1911d94e106a016e3739d5e4b93338559c095043d", ar: "2ad687cd098b708790aa5419e9ac69cfb7206fbe7240ced77d5be35fbdf37699", tr: "49a2ab5a51312dd2d434cdb31e46588dde115fe310ca50f0f50ab6de2b562541" },
  // The pricing page with every period and lifetime on sale (`?period=` none, 12 and lifetime).
  // 293 Taken again on 24 December 2026: the Studio plan's card says its app users, languages and support, and its missing choice as it is ("Pages saved as your own templates"), are their only changes.
  "periods-": { en: "903c4606a445d2da8e9f8fe0f09a4029e8bf1ceef5b5fd85aee40ecdbbdaf7f8", ar: "b4072de5204fb1ff3374bb98b19842b81b4bf9d73a22ecb19702b11f81a4e8f0", tr: "45d0608fa935743175e0150247f7896c453952fb37f337c561eae1cf0136c021" },
  "periods-12": { en: "b83dd7a63deb4ba2b86d93e7268a873c0661ea706ad0662c8ec6a28c9f2986ca", ar: "bf43fd35e82fb270fed6f981385e3fada6d5c6f29cde325b331f581a65b1b1c2", tr: "49df3e30124f5cd6744ff40426fd0f7b749df55a4d805e40196b63f7cd784b6b" },
  "periods-lifetime": { en: "12c6559d034f38ce7e079903fcd2b912468c3b3eedded8f3a9959681686a985b", ar: "66f41196b2b75f4d10cba31eb1def718774c82f056b1bd26fcf21ce9d440564d", tr: "03c5c391da0fbe228639732a0d5b6d0130851540a415b70253b1febb2a3c238b" },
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
