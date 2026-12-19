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
 */
const BEFORE: Record<string, Record<L, string>> = {
  pricing: { en: "a5106e9487d995828bd72f596c8864daa54fc093785e651a255f17364ce22517", ar: "0255c5e3953e2b66db16c66c02975088cb9eeb3dd18659dbed7e742f21a7dbf4", tr: "d6f192a7c463951d0702dda9bfcff39b794408a4774945e329418e2d04ba8e28" },
  features: { en: "6dc657b5ee145f03f0ba6a81a2f83f5ca44957bd28aebff0ec173b8b200816bf", ar: "e00911108e52cc0ad8869abb432aab1250c864948796944430e524903eb23194", tr: "8a1ee8540c5eb2bcbf0bdb60f8b0d35e6ae819efe768b4c3543dc5cfadaeda4b" },
  "how-it-works": { en: "57b9f3d4e6db8d0a854576572e6ee1abee8017ea59445d87bf391020f07c580e", ar: "b5b22975c2562faf45a3e89fcb4fa3de500bb8936b808e9e2517faf18c1dc92b", tr: "79944b7fc718f885f9607505e730a729eb6ba18a739be15bb4c0c7bee45c4b1d" },
  integrations: { en: "eb6296fe60761397ed2222c69ccf7774ebd5072bc69a96de13cd11a085d0e47a", ar: "19fd1978b9f9f468af39a877d573fcfe6041ef15b5d282d091dedbfe15111d71", tr: "85f971d7da4de557fedb669fca05b8bd448d811c66df94403fb0bc2e894d6aeb" },
  contact: { en: "9493de783e231163cdd557a2fac6c45134c07ca8f5747e4d9ee4aa7f137bb87f", ar: "8540999d37a3792a71f0616bdfc1944791b8be88daf4aea52a7d0a37b20ea3d8", tr: "df88fed7af7481aa1e6033d996b5298d6441985c40c8238fc3da7fafd058e635" },
  faq: { en: "5d953550c86954ab94260fcc7304c64338197574e2804e9702f49aab3e98e18a", ar: "5944b52ab44fd4a734224f99a584d0cf7db902cec2a9eb5d4e949bff7c44b608", tr: "836807190ddd5d25c48f14b48332e3e153b6d6d04851dcc9f7e447f8cf8c8699" },
  // The pricing page with every period and lifetime on sale (`?period=` none, 12 and lifetime).
  "periods-": { en: "c2097a42d4cce9981b05b56f20737f1f357b01738757d79ce747570a9dab2b8e", ar: "883511bba212907d61dfc518923c85e7c6339b9eda9dafce65fbf4d017782e65", tr: "4f042b64364abef8086d311de7beba93d7924de5cd292c01b7d6668939ffd8cc" },
  "periods-12": { en: "53841581b3c9b3cd8aabcc0201d983b152ec9aa9db4596366710e2fb26955872", ar: "473e9e27c062b433271bc3c882fd7eced4e5d12e33d17da88b8d49635659d4bf", tr: "10fd78129fff3dc2ff705bc0357ca33afa530ba960d79073ea2d2bbfdd75e9dc" },
  "periods-lifetime": { en: "f71034066b2512e038a555b1253f1b8065a4dbaf1981a1a75ff84d54e8a840a2", ar: "d7203d9fe431fc6f57c772e37bd2600cc32eada7ce5519bf2f85f58e3951265c", tr: "dd20b38acb184e1708473a64bbeadefab8800bc8aa33623ab4f18c4b92c5cb05" },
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
