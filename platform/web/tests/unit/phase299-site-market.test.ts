import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createElement, type ComponentProps } from "react";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { DashboardI18n } from "@/components/dashboard-i18n";
import { formatMessage, messagesFor } from "@/i18n";
import { getDashT } from "@/i18n/dashboard";
import { registerClient } from "@/lib/auth/accounts";
import { getBlobStore } from "@/lib/blobs";
import { MemoryStore } from "@/lib/data/memory";
import { DEMO_SLUGS, STORE_TEMPLATE_DEMOS, STUDIO_DEMO_TYPES, type StudioDemoId } from "@/lib/demo/constants";
import { browserWords } from "@/lib/dashboard-words";
import { DEMO_BRANDS } from "@/lib/demo/content";
import { PLAN_INFO, planSettingOf, plansWith, type PlanFeature, type PlanSetting, type StudioPlan } from "@/lib/plans";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { builtInDocument } from "@/lib/site-editor/document";
import { featuredTemplate, filterCards, marketCatalog, newestTemplates, readMarketQuery, type TemplateCard } from "@/lib/studio-market/catalog";
import { ensureHouseTemplates, houseTemplates } from "@/lib/studio-market/house";
import { publishingPlan } from "@/lib/studio-market/listing";
import { publicTemplate } from "@/lib/studio-market/public";
import { OWNER_ACCESS } from "@/lib/team/permissions";
import { html, publishedTemplate } from "./phase281-template-harness";

/**
 * 299.11 Studio Market, a designer's page and /demo/studio say what is there
 * now, and go on saying it when there is more: the designers, the prices and
 * the "New" mark are counted, a template's page names the plan that publishes
 * it, and the long pages have a list, folds and a way to see everything.
 */

const BLOBS = mkdtempSync(join(tmpdir(), "phase299-market-"));
process.env.YALLAPP_BLOBS_DIR = BLOBS;

const state: { store: MemoryStore; signedIn: unknown } = { store: new MemoryStore(), signedIn: null };
vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
/** Nobody signed in, but for the dashboard's own market. */
vi.mock("@/lib/auth/session", async (original) => ({ ...(await original<object>()), requireClient: async () => state.signedIn, getClientContext: async () => state.signedIn }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: () => undefined, delete: () => undefined, has: () => false, getAll: () => [] }),
  headers: async () => new Headers({ "x-country": "TR" }),
}));
vi.mock("next/navigation", async (original) => ({ ...(await original<object>()), useRouter: () => ({ refresh: () => undefined }), usePathname: () => "/", useParams: () => ({}), useSearchParams: () => new URLSearchParams() }));
/** Every Studio demo ready to download. */
vi.mock("@/lib/demo/apps", async (original) => ({
  ...(await original<object>()),
  listDemoApps: async () => [],
  downloadableDemos: async () => Object.fromEntries(STUDIO_DEMO_TYPES.map((id) => [id, true])),
  downloadableSecondApps: async () => ({}),
}));

const { TemplatesPage, TemplatePublicPage, templatesMetadata } = await import("@/site/templates");
const { templatesText } = await import("@/site/templates-text");
const { marketT } = await import("@/site/templates-words");
const { DesignerPublicPage } = await import("@/site/designers");
const { DemoPage } = await import("@/site/demo");
const { demoStudioWords } = await import("@/site/demo-sections");
const { StudioDemoPage } = await import("@/site/studio");
const { otherLookKeys } = await import("@/site/look-shots");
const { STORIES } = await import("@/site/story/stories");
const { STORY_IDS, storyPath } = await import("@/site/story/types");
const { clearPublishedSitePages } = await import("@/lib/site-editor/published");

const LANGS = ["en", "ar", "tr"] as const;
type L = (typeof LANGS)[number];
const DAY = 86_400_000;
const NOW = new Date("2026-12-25T09:00:00Z");
const ago = (days: number) => new Date(NOW.getTime() - days * DAY);
const prefix = (lang: L) => (lang === "en" ? "" : `/${lang}`);
const count = (text: string, part: string | RegExp) => text.split(part).length - 1;
/** Text as React writes it in HTML. */
const escaped = (text: string) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#x27;");

/** The plans as the team offers them: Starter and Pro with a limit of pages, Business without one and with a school's app too. */
const offered = (id: StudioPlan, name: string, usdCents: number, studioPages: number | null, features: PlanFeature[] = []): PlanSetting => {
  const before = planSettingOf(PLAN_INFO[id]);
  return { ...before, name, offered: true, onRequest: false, usdCents, features: [...before.features!, ...features], limits: { ...before.limits!, studioPages } };
};
const PLANS = {
  studio_1: offered("studio_1", "Starter", 2900, 4),
  studio_2: offered("studio_2", "Pro", 5900, 20),
  studio_3: offered("studio_3", "Business", 9900, null, ["school", "market"]),
};

/** A market with Yallapp's own templates, all added at once ten days ago (the demo account's, as Admin › Demo apps makes it). */
async function yallappsMarket(): Promise<MemoryStore> {
  const store = new MemoryStore();
  const { client } = await registerClient(store, { name: "Yallapp demos", email: "demos@phase299.test", whatsapp: "+905446731942", siteUrl: "", password: null }, ago(10));
  await store.setPlatformSetting("demo", { clientId: client.id }, "team@yallapp.test", ago(10));
  await store.setPlatformSetting("plans", PLANS as never, "team@yallapp.test", ago(10));
  clearPlatformSettingsCache();
  await ensureHouseTemplates({ store, blobs: getBlobStore(), now: ago(10) });
  return store;
}

let alone: MemoryStore;
/** The same market once somebody else sells there: one paid template, published yesterday. */
let shared: MemoryStore;
const HOUSE = houseTemplates().length;
/** The address of Yallapp's own designer page. */
const YALLAPP = "yallapp";

function serve(store: MemoryStore) {
  state.store = store;
  clearPlatformSettingsCache();
  clearPublishedSitePages();
}

beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"], now: NOW });
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  alone = await yallappsMarket();
  shared = await yallappsMarket();
  serve(shared);
  await publishedTemplate(shared, 1, { title: "Peony House", slug: "peony-house", now: ago(1) });
}, 120_000);
beforeEach(() => serve(alone));
afterAll(() => {
  vi.useRealTimers();
  rmSync(BLOBS, { recursive: true, force: true });
});

const market = async (lang: L, params: Record<string, string> = {}) => html(await TemplatesPage({ lang, params }));
const templatePage = async (lang: L, slug: string) => html(await TemplatePublicPage({ lang, slug }));
const cardsIn = (out: string) => [...out.matchAll(/data-template-card="([a-z0-9-]+)"/g)].map((m) => m[1]!);

describe("299.11 which templates are new", () => {
  const some = (n: number, days: number, name = "t", published = true) => Array.from({ length: n }, (_, i) => ({ id: `${name}${i}`, publishedAt: published ? ago(days) : null, createdAt: ago(days) }));

  it("none of a shelf filled at once, and the handful that came after it", () => {
    const shelf = some(67, 3, "shelf", false);
    expect(newestTemplates(shelf, NOW).size).toBe(0);
    expect([...newestTemplates([...shelf, ...some(5, 1)], NOW)].sort()).toEqual(["t0", "t1", "t2", "t3", "t4"]);
  });

  it("at most six, and only of the last 30 days", () => {
    const daily = Array.from({ length: 12 }, (_, i) => some(1, i, `day${i}-`)[0]!);
    expect([...newestTemplates(daily, NOW)]).toEqual(["day0-0", "day1-0", "day2-0", "day3-0", "day4-0", "day5-0"]);
    expect([...newestTemplates([...some(2, 29, "a"), ...some(2, 31, "b")], NOW)]).toEqual(["a0", "a1"]);
    expect(newestTemplates(some(3, 40), NOW).size).toBe(0);
    expect(newestTemplates([], NOW).size).toBe(0);
  });

  it("on the market: none of Yallapp's own, and the one published since", async () => {
    const fresh = async (store: MemoryStore) => (await marketCatalog(store, "en", NOW)).cards.filter((c) => c.isNew).map((c) => c.slug);
    expect(await fresh(alone)).toEqual([]);
    expect(await fresh(shared)).toEqual(["peony-house"]);
  });
});

describe("299.11 the featured template and why it is there", () => {
  const card = (id: string, recent: number, applies: number, days: number) => ({ id, recent, applies, since: ago(days).toISOString() }) as TemplateCard;
  const pick = (...cards: TemplateCard[]) => {
    const found = featuredTemplate(cards);
    return found && [found.card.id, found.why];
  };

  it("is the one applied most in the last 30 days, else the one on the most apps, else one of the newest", () => {
    expect(pick(card("old", 0, 90, 200), card("rising", 3, 3, 20), card("new", 0, 0, 1))).toEqual(["rising", "recent"]);
    expect(pick(card("old", 0, 90, 200), card("new", 0, 0, 1))).toEqual(["old", "applies"]);
    expect(pick(card("older", 0, 0, 9), card("new", 0, 0, 1))).toEqual(["new", "newest"]);
    expect(featuredTemplate([])).toBeNull();
  });

  it("says so in each language: nobody has applied any here yet", async () => {
    for (const lang of LANGS) {
      const out = await market(lang);
      expect(out, lang).toContain(`data-featured-why="newest">${escaped(templatesText(lang).featuredNew)}<`);
      expect(out, lang).not.toContain(escaped(templatesText(lang).featuredHint));
    }
  }, 60_000);
});

describe("299.11 /templates counts what it has", () => {
  const priceFilter = (lang: L) => `<nav aria-label="${escaped(templatesText(lang).priceLabel)}"`;
  const designers = (lang: L, n: number) => escaped(formatMessage(lang, templatesText(lang).statsDesigners, { count: n }));
  /** The cards that wear the "New" mark. */
  const marked = (lang: L, out: string) => [...new Set([...out.matchAll(/<article class="mk-card"[\s\S]*?<\/article>/g)].filter((m) => m[0].includes(`>${marketT(lang)("studioMarket.newTag")}<`)).flatMap((m) => cardsIn(m[0])))];

  it("with Yallapp alone: no designers counted or listed, no price to filter by, no New mark", async () => {
    for (const lang of LANGS) {
      const out = await market(lang);
      expect(out, lang).toContain(escaped(formatMessage(lang, templatesText(lang).statsTemplates, { count: HOUSE })));
      expect(out, lang).not.toContain(designers(lang, 1));
      expect(out, lang).not.toContain("data-top-designers");
      expect(out, lang).not.toContain(priceFilter(lang));
      expect(cardsIn(out).length, lang).toBeGreaterThanOrEqual(HOUSE);
      expect(marked(lang, out), lang).toEqual([]);
    }
    // A choice in the address can be taken off again.
    expect(await market("en", { price: "paid" })).toContain(priceFilter("en"));
  }, 60_000);

  it("they come back by themselves: with a second designer and a paid template", async () => {
    serve(shared);
    for (const lang of LANGS) {
      const out = await market(lang);
      expect(out, lang).toContain(designers(lang, 2));
      expect(out, lang).toContain("data-top-designers");
      expect(out, lang).toContain(priceFilter(lang));
      expect(marked(lang, out), lang).toEqual(["peony-house"]);
    }
  }, 60_000);

  it("so does the market inside the dashboard: the designers and the prices once there are several", async () => {
    const { default: StudioMarketPage } = await import("@/app/studio/(account)/market/page");
    const t = getDashT("en");
    /** The page as an owner without an app sees it. */
    const inside = async (store: MemoryStore, params: Record<string, string> = {}) => {
      serve(store);
      const { client, user } = await registerClient(new MemoryStore(), { name: "Cairo Café", email: "cafe@phase299.test", whatsapp: "+201001234567", siteUrl: "", password: null }, NOW);
      state.signedIn = { user, client, app: null, apps: [], access: OWNER_ACCESS };
      const page = await StudioMarketPage({ params: Promise.resolve({}), searchParams: Promise.resolve(params) } as never);
      return html(createElement(DashboardI18n, browserWords({ lang: "en", brand: null }) as ComponentProps<typeof DashboardI18n>, page));
    };
    const prices = `<nav aria-label="${t("studioMarket.priceLabel")}"`;
    const designers = (n: number) => `<span>${t("studioMarket.statsDesigners", { count: n })}</span>`;
    try {
      const ours = await inside(alone);
      expect(ours).toContain(`<span>${t("studioMarket.statsTemplates", { count: HOUSE })}</span>`);
      expect(ours).not.toContain(designers(1));
      expect(ours).not.toContain(prices);
      expect(ours).not.toContain(t("studioMarket.topDesigner"));
      expect(await inside(alone, { price: "paid" })).toContain(prices);
      const several = await inside(shared);
      for (const part of [designers(2), prices, t("studioMarket.topDesigner"), t("studioMarket.moreDesigners")]) expect(several).toContain(part);
    } finally {
      state.signedIn = null;
    }
  }, 60_000);

  it("opens the row of every template as a list, from a phone", async () => {
    for (const lang of LANGS) {
      const out = await market(lang);
      const link = out.match(/<a [^>]*data-see-all=""[^>]*>/)![0];
      expect(link, lang).toContain(`href="${prefix(lang)}/templates?sort=popular"`);
      expect(link, lang).toContain("md:hidden");
      expect(out, lang).toContain(escaped(formatMessage(lang, templatesText(lang).seeAll, { count: HOUSE })));
    }
    const list = await market("en", { sort: "popular" });
    expect(list).toContain(`data-results="${HOUSE}"`);
    expect(new Set(cardsIn(list)).size).toBe(HOUSE);
  }, 60_000);

  it("never says that independent designers made them all, on the website or in the dashboard", async () => {
    const theirs = /independent designers|مصممين مستقلين|مصممون مستقلون|bağımsız tasarımcı/i;
    for (const lang of LANGS) {
      const words = [...Object.values(templatesText(lang)), (await templatesMetadata(lang)).description, ...(["homeIntro", "heroLead", "statsReviewed"] as const).map((key) => getDashT(lang)(`studioMarket.${key}`))];
      for (const word of words) if (typeof word === "string") expect(word, lang).not.toMatch(theirs);
      // The design is free; what publishes it is a plan.
      const house = messagesFor(lang).marketHouse;
      for (const short of [house.shortA, house.shortB, house.shortOwn]) expect(short, lang).toMatch(/whole design, free|التصميم كاملًا ومجانًا|tasarımın tamamı, ücretsiz/);
    }
  });
});

describe("299.11 the plan that publishes a template's app, under its price", () => {
  const plans = plansWith(PLANS);
  const named = (kinds: string[], pages: number, from = plans) => publishingPlan(from, { kinds }, pages)?.name ?? null;

  it("is the lowest Studio plan on offer whose page limit holds its pages", () => {
    expect([1, 4, 5, 20, 21, 400].map((pages) => named(["store"], pages))).toEqual(["Starter", "Starter", "Pro", "Pro", "Business", "Business"]);
  });

  it("and that has its kind of app", () => {
    expect(named(["school"], 3)).toBe("Business");
    expect(named(["marketplace"], 3)).toBe("Business");
    expect(named(["car_showroom"], 3)).toBeNull();
  });

  it("is none when no plan on offer holds them", () => {
    const { studio_1, studio_2 } = PLANS;
    expect(named(["store"], 21, plansWith({ studio_1, studio_2 }))).toBeNull();
    expect(named(["store"], 1, plansWith({}))).toBeNull();
  });

  it("is said on a free template's page and on a paid one's, in each language, with the pages counted", async () => {
    serve(shared);
    for (const [slug, words] of [["maarad-many-boutiques-one-shop", "publishFree"], ["peony-house", "publishPaid"]] as const) {
      const { version, template } = (await publicTemplate(shared, slug))!;
      const plan = publishingPlan(plans, template, version.pages)!;
      expect(plan.name, slug).toBe(version.pages > 4 ? "Pro" : "Starter");
      for (const lang of LANGS) {
        const line = escaped(templatesText(lang)[words].replace("{count}", String(version.pages)).replace("{plan}", plan.name));
        expect(line, lang).toContain(`(${version.pages})`);
        expect(await templatePage(lang, slug), `${slug} ${lang}`).toMatch(new RegExp(`data-publishing-plan="${plan.id}">${line.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</p>`));
      }
    }
  }, 60_000);

  it("isn't said while no Studio plan is on offer", async () => {
    await alone.setPlatformSetting("plans", {} as never, "team@yallapp.test", NOW);
    clearPlatformSettingsCache();
    try {
      expect(await templatePage("en", "maarad-many-boutiques-one-shop")).not.toContain("data-publishing-plan");
    } finally {
      await alone.setPlatformSetting("plans", PLANS as never, "team@yallapp.test", NOW);
    }
  }, 60_000);
});

describe("299.11 a designer's page", () => {
  it("shows the first dozen, and leads to all of them on the market", async () => {
    const first = filterCards((await marketCatalog(alone, "en", NOW)).cards, readMarketQuery({})).slice(0, 12).map((c) => c.slug);
    for (const lang of LANGS) {
      const out = await html(await DesignerPublicPage({ lang, slug: YALLAPP }));
      expect(cardsIn(out), lang).toEqual(first);
      expect(out.match(/<a [^>]*data-see-all=""[^>]*>/)![0], lang).toContain(`href="${prefix(lang)}/templates?designer=${YALLAPP}"`);
      expect(out, lang).toContain(escaped(formatMessage(lang, templatesText(lang).seeDesigner, { count: HOUSE })));
    }
    const all = await market("en", { designer: YALLAPP });
    expect(new Set(cardsIn(all)).size).toBe(HOUSE);
  }, 60_000);

  it("has no such link when they are all there", async () => {
    serve(shared);
    const out = await html(await DesignerPublicPage({ lang: "en", slug: "designer-1" }));
    expect(cardsIn(out)).toEqual(["peony-house"]);
    expect(out).not.toContain("data-see-all");
  }, 60_000);
});

describe("299.11 /demo/studio", () => {
  const page = async (lang: L) => html(await StudioDemoPage({ lang }));
  /** One app's part of the page. */
  const part = (out: string, type: StudioDemoId) => {
    const from = out.indexOf(`<section id="${DEMO_SLUGS[type]}"`);
    expect(from, type).toBeGreaterThan(0);
    return out.slice(from, out.indexOf("</section>", from));
  };

  it("lists its apps at the top by name, each leading to its own part", async () => {
    for (const lang of LANGS) {
      const out = await page(lang);
      const from = out.indexOf('data-demo-list=""');
      const list = out.slice(from, out.indexOf("</ul>", from));
      expect([...list.matchAll(/<a href="#([a-z-]+)"/g)].map((m) => m[1]), lang).toEqual(STUDIO_DEMO_TYPES.map((type) => DEMO_SLUGS[type]));
      expect(from, lang).toBeLessThan(out.indexOf(`<section id="${DEMO_SLUGS[STUDIO_DEMO_TYPES[0]!]}"`));
      for (const type of STUDIO_DEMO_TYPES) {
        expect(list, `${lang} ${type}`).toContain(`>${escaped(DEMO_BRANDS[type].appName)}<`);
        expect(part(out, type), `${lang} ${type}`).toContain(`>${escaped(DEMO_BRANDS[type].appName)}</h2>`);
      }
    }
  }, 60_000);

  it("folds each app's other looks under one button with their number, their pictures loaded once it's opened", async () => {
    for (const lang of LANGS) {
      const out = await page(lang);
      for (const type of STUDIO_DEMO_TYPES) {
        const own = part(out, type);
        const fold = own.match(/<details class="group" data-more-looks="([a-z-]+)">([\s\S]*)<\/details>/);
        // 278 Majd Motors has the one look; 310.8 and Nasma.
        if (type === "car_showroom" || type === "realty") {
          expect(fold, lang).toBeNull();
          continue;
        }
        const looks = otherLookKeys(type).length;
        expect(looks, type).toBeGreaterThan(0);
        expect(fold![1], `${lang} ${type}`).toBe(DEMO_SLUGS[type]);
        expect(fold![2], `${lang} ${type}`).toContain(escaped(messagesFor(lang).studio.demoLooks.replace("{count}", String(looks))));
        expect(count(fold![2]!, "<figcaption"), `${lang} ${type}`).toBe(looks);
        expect(count(fold![2]!, "<img "), `${lang} ${type}`).toBe(count(fold![2]!, 'loading="lazy"'));
        // Nothing of them left outside the fold.
        expect(own.indexOf("data-studio-looks="), `${lang} ${type}`).toBeGreaterThan(own.indexOf("<details"));
      }
    }
  }, 60_000);

  it("shows no code to scan on a phone, and says what an iPhone's owner does", async () => {
    for (const lang of LANGS) {
      const m = messagesFor(lang).demo;
      const out = await page(lang);
      expect(count(out, "<svg role=\"img\""), lang).toBe(STUDIO_DEMO_TYPES.length);
      expect(count(out, '<span class="max-sm:hidden"><svg role="img"'), lang).toBe(STUDIO_DEMO_TYPES.length);
      expect(out, lang).toContain('<section id="iphone"');
      expect(out, lang).toContain(escaped(m.iphoneText));
      for (const type of STUDIO_DEMO_TYPES) {
        const own = part(out, type);
        expect(own, `${lang} ${type}`).toMatch(new RegExp(`max-sm:hidden">${escaped(m.scan).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}<`));
        expect(own, `${lang} ${type}`).toContain(` sm:hidden">${escaped(m.install)}<`);
        expect(own, `${lang} ${type}`).toContain('href="#iphone"');
        expect(own, `${lang} ${type}`).toContain('data-demo-account=""');
      }
      // /demo has the same button and note; the rest is Studio's page's.
      const regular = await html(await DemoPage({ lang }));
      expect(regular, lang).not.toMatch(/data-demo-account|data-more-looks|data-demo-story|data-demo-list/);
    }
  }, 60_000);

  it("leads to the iPhone's part only while the page has it: a page published before has none", async () => {
    const built = builtInDocument("demo-studio");
    const document = { ...built, sections: built.sections.filter((s) => s.type !== "demoIphone" && s.type !== "demoStudioList") };
    const saved = await alone.publishSitePage({ key: "demo-studio", document, rev: 0, by: "team@yallapp.test", note: "test", now: NOW });
    expect(saved.ok).toBe(true);
    clearPublishedSitePages();
    const out = await page("en");
    expect(out).not.toContain('id="iphone"');
    expect(out).not.toContain('href="#iphone"');
    expect(count(out, 'data-demo-account=""')).toBe(STUDIO_DEMO_TYPES.length);
    const taken = await alone.publishSitePage({ key: "demo-studio", document: null, rev: (await alone.getSitePage("demo-studio"))!.rev, by: "team@yallapp.test", note: "test", now: NOW });
    expect(taken.ok).toBe(true);
  }, 60_000);

  it("links each app to its story, when it has one", async () => {
    for (const lang of LANGS) {
      const out = await page(lang);
      for (const type of STUDIO_DEMO_TYPES) {
        const story = STORY_IDS.find((id) => STORIES[id].demos.includes(type));
        const link = part(out, type).match(/<a [^>]*data-demo-story="([a-z-]+)"[^>]*>/);
        expect(link?.[1] ?? null, `${lang} ${type}`).toBe(story ?? null);
        if (story) expect(link![0], `${lang} ${type}`).toContain(`href="${prefix(lang)}${storyPath(story)}"`);
      }
    }
    expect(STORY_IDS.some((id) => STORIES[id].demos.length)).toBe(true);
  }, 60_000);

  it("counts its apps in its words, and doesn't promise two looks of each", async () => {
    const shops = Object.keys(STORE_TEMPLATE_DEMOS).length;
    for (const lang of LANGS) {
      const words = await demoStudioWords(lang);
      const [intro, title] = [words.demoStudioTitle!.intro!, words.demoStudioList!.title!];
      // The numbers themselves, not a place left for them ("# apps").
      expect(intro.match(/\d+/g), lang).toEqual([String(STUDIO_DEMO_TYPES.length), String(shops)]);
      expect(title.match(/\d+/g), lang).toEqual([String(STUDIO_DEMO_TYPES.length)]);
      expect(`${intro} ${title}`, lang).not.toMatch(/[#{}]/);
      expect(intro, lang).not.toMatch(/Each one comes in two|كلٌّ منها|كل تطبيق منها|Her biri/);
      expect(await page(lang), lang).toContain(escaped(title));
    }
  }, 60_000);
});
