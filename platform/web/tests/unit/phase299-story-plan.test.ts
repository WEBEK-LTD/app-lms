import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { storyCopyFor } from "@/content/stories";
import { LANGS, type Lang } from "@/i18n/config";
import { MemoryStore } from "@/lib/data/memory";
import { startTemplates, templatePages } from "@/lib/demo/start-templates";
import { PLAN_INFO, planSettingOf, plansForNeeds, plansForSale, plansWith, STUDIO_DEFAULT_FEATURES, type PlanFeature, type PlanSetting } from "@/lib/plans";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { storyPages, storyPlan } from "@/site/story/plan";
import { STORIES } from "@/site/story/stories";
import { STORY_IDS, type StoryId } from "@/site/story/types";

/**
 * 299.10 Which Studio plan a story's app needs, over its plan cards: the
 * lowest one on offer with the app's kind, its second app where the story
 * shows one, and room for the pages of the design it shows, read from the
 * plans as the team sells them. The plans and prices here are typed for the
 * tests, the way the team would in Admin › Plans: none of them is Yallapp's.
 */

let store = new MemoryStore();
vi.mock("@/lib/data", () => ({ getStore: async () => store }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: () => undefined, delete: () => undefined, has: () => false }),
  headers: async () => new Headers(),
}));

const { StoryPlans, storyWords } = await import("@/site/story-sections");

const NOW = new Date("2026-12-25T10:00:00Z");
const EVERY_KIND: PlanFeature[] = ["delivery", "food", "market", "rides", "taxi", "instructors", "school", "university", "travel", "car_showroom"];
const BASE = STUDIO_DEFAULT_FEATURES.filter((f) => f !== "courier_app");

type Edit = Partial<Omit<PlanSetting, "limits">> & { pages: number | null; languages: number | null };
const setting = (id: "studio_1" | "studio_2" | "studio_3", { pages, languages, ...edit }: Edit): PlanSetting => ({
  ...planSettingOf(PLAN_INFO[id]),
  offered: true,
  onRequest: false,
  billingMonths: 12,
  ...edit,
  limits: { ...PLAN_INFO[id].limits, studioPages: pages, languages },
});

/** Three plans, each with more than the one before it: only the last has the couriers' and drivers' app. */
const SOLD = {
  studio_1: setting("studio_1", { name: "Small", features: [...BASE, "market"], pages: 4, languages: 1, priceCents: 500_000, usdCents: 10_100 }),
  studio_2: setting("studio_2", { name: "Middle", features: [...BASE, "market", "rides", "taxi", "instructors"], pages: 20, languages: 3, priceCents: 1_000_000, usdCents: 20_200 }),
  studio_3: setting("studio_3", { name: "Large", features: [...BASE, ...EVERY_KIND, "courier_app"], pages: null, languages: null, priceCents: 1_500_000, usdCents: 30_300 }),
};
type Sold = Partial<Record<keyof typeof SOLD, PlanSetting>>;
const onSale = (sold: Sold = SOLD) => plansForNeeds(plansForSale(plansWith(sold), "studio"), []);
const named = (found: ReturnType<typeof storyPlan>) => found && { needs: found.needs.name, any: found.any, plan: found.plan.name, languages: found.languages };

async function sell(sold: Sold) {
  store = new MemoryStore();
  clearPlatformSettingsCache();
  await store.setPlatformSetting("plans", sold as never, "team@yallapp.test", NOW);
}

const plain = (html: string) => html.replace(/<[^>]+>/g, "").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();

/** A story's plans band as its page draws it: the sentence and the lines over the cards, the cards in their order with the marked one, and what their badges say. */
async function band(lang: Lang, id: StoryId) {
  const words = (await storyWords(lang)).storyPlans!;
  const props = { lang, item: id, w: (field: string) => words[field]!, v: (field: string) => words[field]! } as Parameters<typeof StoryPlans>[0];
  const html = renderToStaticMarkup(createElement(Fragment, null, await StoryPlans(props)));
  const notes = html.match(/<div class="pr-band-notes">([\s\S]*?)<\/div>/)?.[1] ?? "";
  const cards = [...html.matchAll(/<li id="plan-(\w+)" data-plan="\1" class="([^"]*)"/g)].map((m) => ({ id: m[1]!, marked: m[2]!.includes("is-marked"), quiet: m[2]!.includes("is-quiet") }));
  const badges = [...html.matchAll(/<span class="pr-plan-badge"><span[^>]*>[^<]*<\/span>([^<]*)<\/span>/g)].map((m) => m[1]!);
  return { sentence: plain((notes.match(/<p class="is-strong">[\s\S]*?<\/p>/)?.[0] ?? "").replace(/<span[^>]*material-symbols[^>]*>[^<]*<\/span>/g, "")), notes: plain(notes), cards, badges };
}

beforeEach(() => sell(SOLD));

describe("299.10 the plan a story's app needs", () => {
  it("is the lowest plan on offer with all it needs and room for its pages", () => {
    // A shop: any plan makes it, and its design's pages (and a second language) need the next one.
    expect(named(storyPlan(onSale(), [], 14))).toEqual({ needs: "Small", any: true, plan: "Middle", languages: true });
    expect(named(storyPlan(onSale(), [], 4))).toEqual({ needs: "Small", any: true, plan: "Small", languages: false });
    expect(named(storyPlan(onSale(), [], 21))).toEqual({ needs: "Small", any: true, plan: "Large", languages: true });
    // Its kind, from the plan that has it; the second app asks for the plan that has that too.
    expect(named(storyPlan(onSale(), ["rides"], 11))).toEqual({ needs: "Middle", any: false, plan: "Middle", languages: false });
    expect(named(storyPlan(onSale(), ["rides", "courier_app"], 11))).toEqual({ needs: "Large", any: false, plan: "Large", languages: false });
    // The kind on one plan and the room on another.
    expect(named(storyPlan(onSale(), ["instructors"], 29))).toEqual({ needs: "Middle", any: false, plan: "Large", languages: false });
  });

  it("is none when no plan on offer has it all: a kind no plan has, too many pages, no plans", () => {
    const { studio_1, studio_2 } = SOLD;
    expect(storyPlan(onSale({ studio_1, studio_2 }), ["school"], 1)).toBeNull();
    expect(storyPlan(onSale({ studio_1, studio_2 }), [], 21)).toBeNull();
    expect(storyPlan([], [], 1)).toBeNull();
    // A plan the team stopped offering doesn't count.
    expect(named(storyPlan(onSale({ ...SOLD, studio_2: { ...studio_2, offered: false } }), [], 14))?.plan).toBe("Large");
  });

  it("counts the pages of the design each story shows: its demo's, or its own template's", async () => {
    for (const id of STORY_IDS) {
      const shape = STORIES[id];
      const pages = await storyPages(shape);
      expect(pages, id).toBeGreaterThan(4);
      if (!shape.template) expect(pages, id).toBe(Math.max(...shape.demos.map((demo) => templatePages(startTemplates(demo)[0]!))));
    }
    // The boutiques' is Maarad, not the clothes shop it is listed with.
    const maarad = startTemplates("clothes").find((t) => t.id === "clothes_maarad")!;
    expect(await storyPages(STORIES["fashion-boutiques"])).toBe(templatePages(maarad));
    // More pages than the academy has here would change the sentence over its plans, not this test.
    expect(await storyPages(STORIES.academy)).toBeGreaterThan(20);
  });

  it("asks for each story's kind, and for the second app where its day shows one", () => {
    const needs = Object.fromEntries(STORY_IDS.map((id) => [id, STORIES[id].needs]).filter(([, n]) => (n as string[]).length));
    expect(needs).toEqual({
      school: ["school"],
      rides: ["rides", "taxi", "courier_app"],
      delivery: ["delivery", "courier_app"],
      // The vendors' app comes with food delivery (lib/app/setup.ts).
      "multi-vendor": ["market", "courier_app", "food"],
      "car-showroom": ["car_showroom"],
      "fashion-boutiques": ["market"],
    });
  });

  const PRICED: Record<Lang, string> = { en: "This app needs Large: $303 a year.", ar: "يحتاج هذا التطبيق إلى باقة Large: $303 في السنة.", tr: "Bu uygulama için Large paketi gerekir: yılda $303." };
  const DESIGN: Record<Lang, [string, string]> = {
    en: ["This app works on any Studio plan. For the whole design shown here, and more than one language, choose Middle.", "This app works on any Studio plan. For the whole design shown here, and more than one language, choose Large."],
    ar: ["يعمل هذا التطبيق على أي باقة من باقات Studio. وللحصول على التصميم المعروض هنا كاملًا وبأكثر من لغة، اختر باقة Middle.", "يعمل هذا التطبيق على أي باقة من باقات Studio. وللحصول على التصميم المعروض هنا كاملًا وبأكثر من لغة، اختر باقة Large."],
    tr: ["Bu uygulama her Studio paketiyle çalışır. Burada gördüğünüz tasarımın tamamı ve birden fazla dil için Middle paketini seçin.", "Bu uygulama her Studio paketiyle çalışır. Burada gördüğünüz tasarımın tamamı ve birden fazla dil için Large paketini seçin."],
  };

  for (const lang of LANGS) {
    it(`${lang}: every story says it over its plans, with the plan's own name and price, and marks that plan's card`, async () => {
      const { planMark, designFirst } = storyCopyFor(lang).ui;
      for (const id of STORY_IDS) {
        const { sentence, notes, cards, badges } = await band(lang, id);
        const large = ["school", "rides", "delivery", "multi-vendor", "car-showroom"].includes(id);
        expect(sentence, id).toBe(large ? PRICED[lang] : DESIGN[lang][id === "academy" ? 1 : 0]);
        const marked = large || id === "academy" ? "studio_3" : "studio_2";
        // The cards keep the plans' order; a phone puts the marked one first (pricing.css).
        expect(cards.map((c) => c.id), id).toEqual(["studio_1", "studio_2", "studio_3"]);
        expect(cards.filter((c) => c.marked).map((c) => c.id), id).toEqual([marked]);
        expect(badges, id).toEqual([planMark]);
        expect(notes, id).toContain(designFirst);
      }
    });
  }

  it("follows the plans as the team changes them, and says nothing when none has it all", async () => {
    // The school's kind on the middle plan too, by the month: that one is named, with its price; the design's 36 pages still need the last.
    await sell({ ...SOLD, studio_2: { ...SOLD.studio_2, features: [...SOLD.studio_2.features!, "school"], billingMonths: 1 } });
    expect((await band("en", "school")).sentence).toBe("This app needs Middle: $202 a month. For the whole design shown here, choose Large.");
    // A plan on request has no price to say.
    await sell({ ...SOLD, studio_3: { ...SOLD.studio_3, onRequest: true, priceCents: null, usdCents: null } });
    expect((await band("en", "school")).sentence).toBe("This app needs Large.");
    // No plan has it: no sentence and no mark, and the rest of the band stays.
    await sell({ studio_1: SOLD.studio_1, studio_2: SOLD.studio_2 });
    const none = await band("en", "school");
    expect(none.sentence).toBe("");
    expect(none.cards.map((c) => c.marked)).toEqual([false, false]);
    expect(none.notes).toContain(storyCopyFor("en").ui.designFirst);
    // No Studio plan on offer yet: nothing about one either.
    await sell({});
    expect((await band("en", "flowers")).sentence).toBe("");
  });

  it("keeps the team's own featured plan beside it, quieter, and joins the two on one card", async () => {
    await sell({ ...SOLD, studio_2: { ...SOLD.studio_2, featured: true, badge: "Best value" } });
    const school = await band("en", "school");
    expect(school.cards).toEqual([
      { id: "studio_1", marked: false, quiet: false },
      { id: "studio_2", marked: false, quiet: true },
      { id: "studio_3", marked: true, quiet: false },
    ]);
    expect(school.badges).toEqual(["Best value", "For this app"]);
    const shop = await band("en", "flowers");
    expect(shop.cards[1]).toEqual({ id: "studio_2", marked: true, quiet: false });
    expect(shop.badges).toEqual(["For this app · Best value"]);
  });
});
