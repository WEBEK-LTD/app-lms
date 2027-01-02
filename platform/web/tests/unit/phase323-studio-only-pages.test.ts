import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DOCS } from "@/content/docs";
import { LANGS, type Lang } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import { COMPETITORS } from "@/lib/compare";
import { dashboardTextFor } from "@/lib/dashboard-words";
import { MemoryStore } from "@/lib/data/memory";
import { DEMO_BRANDS } from "@/lib/demo/content";
import { ALL_SOLUTIONS } from "@/lib/marketing";
import { newOccasion } from "@/lib/occasions";
import { PLAN_INFO, planSettingOf, REGULAR_PLANS, STUDIO_PLANS } from "@/lib/plans";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { builtInDocument } from "@/lib/site-editor/document";
import { builtInPart } from "@/lib/site-editor/parts";
import { clearPublishedSitePages } from "@/lib/site-editor/published";
import { STORY_IDS } from "@/site/story/types";
import { NOW } from "./helpers";

/**
 * 323 The public website while the regular editor is closed to new
 * customers: every page a visitor opens, in the three languages, sells
 * Yallapp Studio alone; no page names the regular editor or its plans, and
 * none leads to the page beside it. While it's open, everything is as it was.
 */

const state = { store: new MemoryStore() };

class Redirected extends Error {
  constructor(readonly url: string) {
    super(`redirect ${url}`);
  }
}

vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn(), unstable_cache: (fn: unknown) => fn, refresh: vi.fn() }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: () => undefined, delete: () => undefined, has: () => false, getAll: () => [] }),
  headers: async () => new Headers({ "x-country": "TR" }),
}));
vi.mock("next/navigation", async (original) => ({
  ...(await original<object>()),
  useRouter: () => ({ refresh: () => undefined }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
  redirect: (url: string) => {
    throw new Redirected(url);
  },
}));
vi.mock("next/server", async (original) => ({ ...(await original<object>()), connection: async () => undefined, after: () => undefined }));

const { HomePage } = await import("@/site/home");
const { PricingPage, pricingMetadata } = await import("@/site/pricing");
const { StudioPage, StudioDemoPage } = await import("@/site/studio");
const { StoryPage } = await import("@/site/story/page");
const { DemoPage } = await import("@/site/demo");
const { FeaturesPage, HowItWorksPage, IntegrationsPage, featuresMetadata } = await import("@/site/features");
const { SolutionsPage, SolutionPage } = await import("@/site/solutions");
const { AppBuilderPage, LifetimePage, appBuilderMetadata, lifetimeMetadata } = await import("@/site/app-builder");
const { BlackFridayPage, blackFridayMetadata } = await import("@/site/occasions/black-friday");
const { NewYearPage } = await import("@/site/occasions/new-year");
const { ComparePage, CompareOnePage, compareMetadata, compareOneMetadata } = await import("@/site/compare");
const { FaqPage, ContactPage } = await import("@/site/contact");
const { DocsIndexPage, DocPage, DevelopersPage } = await import("@/site/docs");
const { ResellersPage } = await import("@/site/resellers");
const { default: sitemap } = await import("@/app/sitemap");
const { GET: llms } = await import("@/app/llms.txt/route");
const { GET: llmsIn } = await import("@/app/[lang]/llms.txt/route");
const { renderToReadableStream } = await import("react-dom/server");

const LIVE = new Date("2026-11-12T10:00:00Z");
const NEW_YEAR = new Date("2026-12-31T10:00:00Z");

async function html(node: ReactNode | Promise<ReactNode>): Promise<string> {
  let failure: unknown = null;
  const stream = await renderToReadableStream(await node, { onError: (e) => void (failure ??= e) });
  await stream.allReady;
  const text = await new Response(stream).text();
  if (failure) throw failure;
  return text;
}

/** What a page says: its text, its pictures' descriptions, its labels and its structured data, a block a line. */
const said = (page: string) =>
  [
    page
      .replace(/<style[\s\S]*?<\/style>/g, "")
      .replace(/<\/?(p|li|h\d|div|td|th|a|button|summary|section|dt|dd|script|label|option|figcaption|title)\b[^>]*>/g, "\n")
      .replace(/<[^>]+>/g, ""),
    ...[...page.matchAll(/ (?:alt|aria-label|content|title)="([^"]*)"/g)].map((m) => m[1]!),
  ]
    .join("\n")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");

/** Not our plans: WABEK's, another app builder's, a plugin's and Teachable's own, a phone called Pro and a shop's starter kit; and the API reference's name for a draft. */
const OTHERS =
  /WABEK|ZENRA|starter kit|starter list|scarf starter|iPhone from its Pro plan|وiPhone بدءًا من باقة Pro|iPhone, Pro paketinden itibaren|Free and Pro:|النسختان المجانية وPro:|Ücretsiz ve Pro:|Paid Memberships Pro|"pro": false|Teachable school on the Growth|Teachable بباقة Growth|Growth veya üzeri pakette bir Teachable|Pages & look draft's strings/i;
/** The regular plans' names as plans, and the regular editor's in each language. */
// Tutor LMS has a Pro of its own, beside its Free.
const NAMES: Record<Lang, RegExp> = {
  en: /\bStarter\b|\bGrowth\b|(?<!Free and )\bPro\b(?! ?(quiz|tools))|regular (app|plan|editor)|page editor with|pages editor|Pages & look|app editor/i,
  ar: /\bStarter\b|\bGrowth\b|(?<!المجانية و)\bPro\b|التطبيقات العادية|تطبيق عادي|المحرر العادي|محرر التطبيقات/,
  tr: /\bStarter\b|\bGrowth\b|(?<!Free ve )\bPro\b|normal uygulama|normal paket|uygulama düzenleyici/i,
};
/** The regular editor's own guide. */
const REGULAR_GUIDES = ["pages-and-look"];
const GUIDE_NOTE: Record<Lang, string> = { en: "This guide is for apps made with the regular editor.", ar: "هذا الدليل للتطبيقات المصنوعة بالمحرر العادي.", tr: "Bu rehber" };

/** With Studio alone there is nothing to set its kinds or its plans apart from. */
const APART: Record<Lang, RegExp> = {
  en: /only Studio (makes|offers)|(only in|in) Studio only|Only in Studio|Studio's own plans|nothing else here/,
  ar: /إلا Studio|إلا في Studio|في Studio فقط|باقات Studio الخاصة/,
  tr: /[Yy]alnızca Studio'(nun (yaptığı|sunduğu)|da)|Studio'nun kendi paket/,
};

const named = (lang: Lang, page: string) => [
  ...new Set(
    said(page)
      .split("\n")
      .filter((line) => (NAMES[lang].test(line.replace(/Studio App \w+|\/me\/home-services\/pro\b/g, "")) && !OTHERS.test(line)) || APART[lang].test(line.replace(/&#x27;/g, "'")))
      .map((line) => line.trim().slice(0, 220)),
  ),
  ...[...page.matchAll(/href="([^"]*regular-vs-studio[^"]*)"/g)].map((m) => m[1]!),
  // The pictures of the dashboard with the regular apps' menu, plan or switch in them.
  ...new Set(page.match(/dashboard-(pages|setup|builds)(-ar|-tr)?\.webp|studio-home(-ar|-tr)?\.webp/g) ?? []),
];

async function setOpen(open: boolean) {
  await state.store.setPlatformSetting("regularEditor", { open }, "x@y.z", NOW);
  clearPlatformSettingsCache();
}

beforeEach(async () => {
  state.store = new MemoryStore();
  const plans = Object.fromEntries(
    [...REGULAR_PLANS, ...STUDIO_PLANS].map((id, i) => [id, { ...planSettingOf(PLAN_INFO[id]), priceCents: 100000 + i * 5000, usdCents: 3300 + i * 700, onRequest: false, offered: true, prices: [{ months: 12, usdCents: 30000 + i, egpCents: null }, { months: null, usdCents: 90000 + i, egpCents: null }] }]),
  );
  await state.store.setPlatformSetting("plans", plans, "x@y.z", NOW);
  clearPublishedSitePages();
  await setOpen(false);
});

const PAGES: Record<string, (lang: Lang) => ReactNode | Promise<ReactNode>> = {
  home: (lang) => HomePage({ lang }),
  pricing: (lang) => PricingPage({ lang }),
  "Studio's": (lang) => StudioPage({ lang }),
  demos: (lang) => DemoPage({ lang }),
  "Studio's demos": (lang) => StudioDemoPage({ lang }),
  features: (lang) => FeaturesPage({ lang }),
  "how it works": (lang) => HowItWorksPage({ lang }),
  integrations: (lang) => IntegrationsPage({ lang }),
  solutions: (lang) => SolutionsPage({ lang }),
  "app builder": (lang) => AppBuilderPage({ lang }),
  lifetime: (lang) => LifetimePage({ lang }),
  "Black Friday": (lang) => BlackFridayPage({ lang, now: LIVE }),
  "New Year": (lang) => NewYearPage({ lang, now: NEW_YEAR }),
  compare: (lang) => ComparePage({ lang }),
  faq: (lang) => FaqPage({ lang }),
  contact: (lang) => ContactPage({ lang }),
  guides: (lang) => DocsIndexPage({ lang }),
  developers: (lang) => DevelopersPage({ lang }),
  resellers: (lang) => ResellersPage({ lang }),
};

describe("323 every public page while the regular editor is closed", () => {
  it.each(Object.keys(PAGES).flatMap((page) => LANGS.map((lang) => [page, lang] as const)))("the %s page names neither it nor its plans (%s)", async (page, lang) => {
    expect(named(lang, await html(PAGES[page]!(lang)))).toEqual([]);
  });

  it.each(LANGS)("nor do the solutions', the stories' and the comparisons' pages (%s)", async (lang) => {
    const pages: [string, () => ReactNode | Promise<ReactNode>][] = [
      ...ALL_SOLUTIONS.map((s) => [s.id, () => SolutionPage({ lang, id: s.id })] as [string, () => Promise<ReactNode>]),
      ...STORY_IDS.map((id) => [id, () => StoryPage({ lang, id })] as [string, () => Promise<ReactNode>]),
      ...COMPETITORS.map((c) => [c.id, () => CompareOnePage({ lang, name: c.id })] as [string, () => Promise<ReactNode>]),
    ];
    const found: string[] = [];
    for (const [name, page] of pages) found.push(...named(lang, await html(page())).map((line) => `${name}: ${line}`));
    expect(found).toEqual([]);
  });

  it.each(LANGS)("nor do the guides, but the regular editor's own, which says whose it is (%s)", async (lang) => {
    const found: string[] = [];
    for (const doc of DOCS.filter((d) => !REGULAR_GUIDES.includes(d.slug))) found.push(...named(lang, await html(DocPage({ lang, slug: doc.slug }))).map((line) => `${doc.slug}: ${line}`));
    expect(found).toEqual([]);
    expect(said(await html(DocPage({ lang, slug: "pages-and-look" })))).toContain(GUIDE_NOTE[lang]);
  });

  it.each(LANGS)("and the guides that connect a site or a store name the page of a Studio project's menu (%s)", async (lang) => {
    const { t } = dashboardTextFor(lang);
    for (const slug of ["wordpress-plugin", "shopify", "ikas", "ticimax", "ideasoft", "wix", "salla", "zid", "teachable", "thinkific", "simplybook", "content-sources", "my-own-api"]) {
      const page = await html(DocPage({ lang, slug }));
      expect(page, slug).toContain(`<b>${t("studio.navSource")}</b>`);
      expect(page, slug).not.toMatch(/App setup › Website|إعداد التطبيق › الموقع|Uygulama kurulumu › Web/);
    }
    expect(await html(DocPage({ lang, slug: "setup-steps" }))).toContain(`<b>${t("studio.navSettings")}</b>`);
  });

  it.each(LANGS)("nor do the pages' titles and descriptions, the ones changed for it kept short (%s)", async (lang) => {
    const all = await Promise.all([pricingMetadata(lang), featuresMetadata(lang), appBuilderMetadata(lang), lifetimeMetadata(lang), blackFridayMetadata(lang, LIVE), compareMetadata(lang), ...COMPETITORS.map((c) => compareOneMetadata(lang, c.id))]);
    for (const { description } of all) {
      expect(NAMES[lang].test(description!), description!).toBe(false);
      expect(description!.length, description!).toBeLessThanOrEqual(160);
    }
  });
});

const ldOf = (page: string) => [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap<Record<string, unknown>>((m) => JSON.parse(m[1]!) as Record<string, unknown> | Record<string, unknown>[]);
const planNames = (ids: readonly (keyof typeof PLAN_INFO)[]) => ids.map((id) => PLAN_INFO[id].name);

describe("323 what a visitor finds instead", () => {
  it("prices: Studio's plans, their periods, lifetime, table and offers", async () => {
    const page = await html(PricingPage({ lang: "en" }));
    for (const part of ['data-product-plans="studio"', "data-period-tabs", 'data-lifetime-from="studio"', "data-pricing-table", 'id="compare"', "data-pricing-faq", 'data-product-detail="studio"']) expect(page, part).toContain(part);
    for (const part of ['data-product-plans="regular"', 'data-product="regular"', "data-pricing-plans", 'data-lifetime-from="regular"', "data-studio-differences", 'href="#regular"']) expect(page, part).not.toContain(part);
    // Every link inside the page leads to a part that is on it.
    const ids = new Set([...page.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]!));
    for (const [, at] of page.matchAll(/href="(?:\/pricing)?#([^"]+)"/g)) expect(ids, at).toContain(at);
    const offers = ldOf(page).flatMap((ld) => (ld.offers as { name?: string }[] | undefined) ?? []);
    expect(offers.map((o) => o.name)).toEqual(expect.arrayContaining(planNames(["studio_1", "studio_2", "studio_3"])));
    expect(offers.filter((o) => planNames(REGULAR_PLANS).includes(o.name!))).toEqual([]);
    // Open again: both, as they were.
    await setOpen(true);
    const open = await html(PricingPage({ lang: "en" }));
    for (const part of ['data-product-plans="studio"', 'data-product-plans="regular"', "data-pricing-plans", "data-studio-differences"]) expect(open, part).toContain(part);
  });

  it("the home page's and the lifetime page's plans are Studio's", async () => {
    const home = await html(HomePage({ lang: "en" }));
    expect(home).toContain("data-studio-plans");
    expect(home).not.toContain("data-pricing-plans");
    const life = await html(LifetimePage({ lang: "en" }));
    expect(life).toContain('data-lifetime-product="studio"');
    expect(life).not.toContain('data-lifetime-product="regular"');
  });

  it("Black Friday's offer on every plan is Studio's; one on the regular plans alone has nothing for a visitor", async () => {
    const saved = { ...newOccasion("black_friday", 2026, "o1", "x@y.z", LIVE), percent: 40, couponCode: "BF2026" };
    await state.store.setPlatformSetting("occasions", { items: [saved] }, "x@y.z", LIVE);
    clearPlatformSettingsCache();
    const all = await html(BlackFridayPage({ lang: "en", now: LIVE }));
    expect(all).toContain('data-plan-family="studio"');
    expect(all).not.toContain('data-plan-family="regular"');
    expect(all).toContain("BF2026");
    expect(ldOf(all).filter((ld) => ld["@type"] === "Offer").map((ld) => String(ld.name).split(":")[0])).toEqual(planNames(STUDIO_PLANS));
    await state.store.setPlatformSetting("occasions", { items: [{ ...saved, plans: "regular" }] }, "x@y.z", LIVE);
    clearPlatformSettingsCache();
    const regular = await html(BlackFridayPage({ lang: "en", now: LIVE }));
    expect(regular).toContain('data-plan-family="studio"');
    expect(regular).not.toContain("BF2026");
    expect(regular).not.toContain("data-offer-price");
    expect(named("en", regular)).toEqual([]);
  });

  it.each(LANGS)("the page of the two side by side leads to Studio's (%s), and is in no menu, map or llms.txt", async (lang) => {
    const to = localePath(lang, "/yallapp-studio");
    for (const go of [() => CompareOnePage({ lang, name: "regular-vs-studio" }), () => compareOneMetadata(lang, "regular-vs-studio")]) {
      expect(((await Promise.resolve().then<unknown>(go).catch((e: unknown) => e)) as Redirected).url).toBe(to);
    }
    const urls = (await sitemap()).map((e) => e.url);
    expect(urls.some((url) => url.includes("regular-vs-studio"))).toBe(false);
    expect(urls.some((url) => url.endsWith("/compare/mobiloud"))).toBe(true);
    if (lang !== "tr") {
      const text = await (lang === "en" ? llms() : llmsIn(new Request("https://yallapp.test/ar/llms.txt"), { params: Promise.resolve({ lang }) })).then((r) => r.text());
      expect(text).toContain("Yallapp Studio");
      expect(text.split("\n").filter((line) => NAMES[lang].test(line))).toEqual([]);
    }
    await setOpen(true);
    expect((await sitemap()).some((e) => e.url.endsWith("/compare/regular-vs-studio"))).toBe(true);
    expect(await html(CompareOnePage({ lang, name: "regular-vs-studio" }))).toContain("data-compare-pick");
  });

  it("a comparison answers with what Studio has, the others' answers as they were", async () => {
    const page = await html(CompareOnePage({ lang: "en", name: "mobiloud" }));
    const row = (id: string) => said(page.slice(page.indexOf(`data-compare-row="${id}"`)).split("</tr>")[0]!).replace(/\n+/g, " ");
    expect(row("cards")).toContain("On every plan");
    expect(row("appstore")).toContain("On the plans that include it");
    expect(row("editor")).toContain("Visual: every element");
    await setOpen(true);
    const open = await html(CompareOnePage({ lang: "en", name: "mobiloud" }));
    expect(open).toContain("From Growth up");
    const others = (html: string) => [...html.matchAll(/data-compare-answer="mobiloud"[\s\S]*?<\/td>/g)].map((m) => said(m[0]));
    expect(others(page)).toEqual(others(open));
  });

  it("the demos of a kind Studio has one of are Studio's, and so is where a solution's page leads", async () => {
    const page = await html(DemoPage({ lang: "en" }));
    for (const id of ["flowers", "premium_academy", "clinic"] as const) expect(page).toContain(`>${DEMO_BRANDS[id].appName}</h2>`);
    for (const id of ["store", "lms"] as const) expect(page).not.toContain(`>${DEMO_BRANDS[id].appName}</h2>`);
    for (const [id, demo] of [["store", "flowers"], ["academy", "premium-academy"], ["clinic", "clinic"]] as const) {
      expect(page, demo).toContain(` id="${demo}"`);
      expect(await html(SolutionPage({ lang: "en", id })), id).toContain(`href="/demo#${demo}"`);
    }
  });

  it("a text the team wrote stays as they wrote it", async () => {
    await state.store.setSiteContent("faq", { intro: "Ask us about Growth." }, "x@y.z", NOW);
    expect(said(await html(FaqPage({ lang: "en" })))).toContain("Ask us about Growth.");
  });

  it("a page, menu and footer the team published show without the regular plans' parts and links", async () => {
    for (const [key, document] of [["home", builtInDocument("home")], ["yallapp-studio", builtInDocument("yallapp-studio")], ["header", builtInPart("header")], ["footer", builtInPart("footer")]] as const) {
      expect((await state.store.publishSitePage({ key, document, rev: 0, by: "x@y.z", note: "", now: NOW })).ok, key).toBe(true);
    }
    clearPublishedSitePages();
    for (const lang of LANGS) for (const page of [HomePage, StudioPage]) {
      const shown = await html(page({ lang }));
      expect(named(lang, shown)).toEqual([]);
      expect(shown).toContain("data-studio-plans");
    }
    await setOpen(true);
    clearPublishedSitePages();
    const open = await html(HomePage({ lang: "en" }));
    expect(open).toContain("data-pricing-plans");
    expect(open).toContain("/compare/regular-vs-studio");
  });
});
