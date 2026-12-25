import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { ICON_NAMES } from "@/components/icon-names";
import { storyCopyFor } from "@/content/stories";
import { formatMessage } from "@/i18n";
import { LANGS } from "@/i18n/config";
import { isLocalizedPath, localePath } from "@/i18n/paths";
import { MemoryStore } from "@/lib/data/memory";
import { APP_SCREENS, screenSrc } from "@/lib/marketing";
import { ALL_SOLUTIONS } from "@/lib/marketing";
import { screenAltFor } from "@/lib/marketing-lang";
import { AGENCY, competitorsOf, YALLAPP } from "@/site/story/competitors";
import { photosOf } from "@/site/story/photos";
import { photoSlots, STORIES, storyScreens } from "@/site/story/stories";
import { STORY_IDS, storyPath } from "@/site/story/types";

/**
 * The Studio story pages (/yallapp-studio/<story>): their words in every
 * language match their shape item by item, every screen and photo they
 * show is there, the comparison names its sources, and each page renders
 * in English, Arabic and Turkish.
 */

const PUBLIC = path.join(__dirname, "../../public");
const store = new MemoryStore();

vi.mock("@/lib/data", () => ({ getStore: async () => store }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: () => undefined, delete: () => undefined, has: () => false }),
  headers: async () => new Headers(),
}));

const { StoryPage } = await import("@/site/story/page");
const { renderToReadableStream } = await import("react-dom/server");

async function render(lang: (typeof LANGS)[number], id: string): Promise<string> {
  const element = await StoryPage({ lang, id });
  let failure: unknown = null;
  const stream = await renderToReadableStream(element, { onError: (error) => void (failure ??= error) });
  await stream.allReady;
  const html = await new Response(stream).text();
  if (failure) throw failure;
  return html;
}

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");

describe("the Studio story pages", () => {
  it("have one address per story in every language", () => {
    for (const id of STORY_IDS) {
      expect(isLocalizedPath(storyPath(id))).toBe(true);
      expect(localePath("ar", storyPath(id))).toBe(`/ar/yallapp-studio/${id}`);
      expect(localePath("tr", storyPath(id))).toBe(`/tr/yallapp-studio/${id}`);
    }
  });

  for (const lang of LANGS) {
    it(`${lang}: the words follow each story's shape item by item`, () => {
      const copy = storyCopyFor(lang);
      for (const id of STORY_IDS) {
        const shape = STORIES[id];
        const t = copy.stories[id];
        expect(t.chapters, id).toHaveLength(shape.chapters.length);
        expect(t.stats, id).toHaveLength(shape.stats.length);
        expect(t.systems, id).toHaveLength(shape.systems.length);
        shape.systems.forEach((s, i) => expect(t.systems[i]!.features, `${id} ${i}`).toHaveLength(s.features.length));
        expect(t.bundleNodes, id).toHaveLength(shape.bundle.length);
        for (const slot of photoSlots(shape)) expect(t.photos[slot], `${id} ${slot}`).toBeTruthy();
        expect(t.metaDescription.length, id).toBeLessThanOrEqual(170);
        // Public pages say "multi-vendor", never "marketplace" (phase 72).
        expect(JSON.stringify(t), id).not.toMatch(/marketplace/i);
      }
      expect(JSON.stringify(copy.ui)).not.toMatch(/marketplace/i);
    });

    it(`${lang}: no assistant or model words, and no hosts but ours`, () => {
      const text = JSON.stringify(storyCopyFor(lang));
      expect(text).not.toMatch(/\bAI\b|artificial intelligence|machine learning|ذكاء اصطناعي|yapay zek|GPT|Claude|seamless|cutting-edge|revolutioni[sz]e/i);
      expect(text).not.toMatch(/https?:\/\//);
    });
  }

  it("show only real screens and icons that exist", () => {
    for (const id of STORY_IDS) {
      const shape = STORIES[id];
      for (const lang of LANGS) {
        for (const screen of storyScreens(shape, lang)) {
          expect(APP_SCREENS, screen).toContain(screen);
          expect(screenAltFor(lang)[screen], `${lang} ${screen}`).toBeTruthy();
          // 266 A PNG, or a small WebP (the car showroom's, WEBP_SCREENS).
          expect(existsSync(path.join(PUBLIC, screenSrc(screen))), screen).toBe(true);
        }
      }
      const icons = [shape.icon, ...shape.chapters.map((c) => c.icon), ...shape.systems.flatMap((s) => [s.icon, ...s.features]), ...shape.bundle];
      for (const icon of icons) expect(ICON_NAMES, `${id} ${icon}`).toContain(icon);
    }
  });

  it("show a photo only with its file and its credit", () => {
    for (const id of STORY_IDS) {
      const slots = photoSlots(STORIES[id]);
      for (const photo of photosOf(id)) {
        expect(existsSync(path.join(PUBLIC, photo.src)), photo.src).toBe(true);
        expect(photo.src).toBe(`/stories/${id}/${photo.slot}.jpg`);
        expect(photo.credit.creator, photo.slot).toBeTruthy();
        expect(photo.credit.license, photo.slot).toBeTruthy();
        expect(photo.credit.source, photo.slot).toMatch(/^https:\/\//);
        expect(slots.length).toBeGreaterThan(0);
      }
    }
  });

  it("compare with companies that make such apps, each with its own pages as sources, in every language", () => {
    for (const id of STORY_IDS) {
      const columns = competitorsOf(id);
      expect(columns.length).toBeGreaterThanOrEqual(3);
      for (const column of [...columns, { ...AGENCY, name: "agency", sources: [] }, { ...YALLAPP[id], name: "yallapp", sources: [], published: AGENCY.published }]) {
        for (const row of ["kind", "apps", "ownName", "pricing", "published", "arabic"] as const) {
          for (const lang of LANGS) expect(column[row][lang], `${id} ${column.name} ${row} ${lang}`).toBeTruthy();
        }
      }
      for (const c of columns) {
        expect(c.sources.length, c.name).toBeGreaterThan(0);
        for (const url of c.sources) expect(url, c.name).toMatch(/^https:\/\//);
        // No prices quoted: several vendors give different ones on their own pages.
        expect(JSON.stringify(c).replace(/https:[^"]+/g, ""), c.name).not.toMatch(/[$€£]\s?\d|\d\s?(USD|EGP)/);
      }
    }
  });

  it("are linked from every solution page they tell (Studio's, and the academy's)", () => {
    const ids = new Set(ALL_SOLUTIONS.map((s) => s.id));
    for (const id of STORY_IDS) for (const s of STORIES[id].solutions) expect(ids.has(s), s).toBe(true);
  });

  for (const lang of LANGS) {
    it(`${lang}: each page renders with its title, its scenes, its screens, the plans and the demo`, async () => {
      const copy = storyCopyFor(lang);
      for (const id of STORY_IDS) {
        const html = await render(lang, id);
        const t = copy.stories[id];
        expect(html, id).toContain(escape(t.title));
        for (const chapter of t.chapters) expect(html, `${id} ${chapter.time}`).toContain(escape(chapter.title));
        for (const screen of storyScreens(STORIES[id], lang)) expect(html, `${id} ${screen}`).toContain(`data-screen="${screen}"`);
        expect(html).toContain('id="plans"');
        // 266 Its demo to try on the phone; 299.10 the boutiques' opens in the browser instead (tests/unit/phase299-story-templates.test.ts).
        if (STORIES[id].demos.length) expect(html).toContain(`${localePath(lang, "/demo/studio")}#`);
        else expect(html, id).not.toContain(`${localePath(lang, "/demo/studio")}#`);
        expect(html).toContain(escape(copy.ui.creditsTitle));
        // The words on the page (not the sources' addresses) say "multi-vendor", never "marketplace".
        const words = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
        expect(words, id).not.toMatch(/marketplace/i);
      }
    });
  }
});

describe("299.10 what the pictures and the numbers say", () => {
  for (const lang of LANGS) {
    it(`${lang}: a phone that shows another product than the text's says which one, in its caption and its description`, async () => {
      const { stories, ui } = storyCopyFor(lang);
      const told = STORY_IDS.filter((id) => stories[id].chapters.some((chapter) => chapter.shown));
      expect(told.length).toBeGreaterThan(5);
      for (const id of told) {
        const html = await render(lang, id);
        const captions = stories[id].chapters.flatMap((chapter) => (chapter.shown ? [escape(formatMessage(lang, ui.onScreen, { what: chapter.shown }))] : []));
        expect(html.match(/data-on-screen=""/g), id).toHaveLength(captions.length);
        for (const caption of captions) {
          expect(html, id).toContain(`</span>${caption}</p>`);
          expect(html, id).toContain(`alt="${caption}"`);
        }
      }
    });

    it(`${lang}: a number's unit is a word of the page's language, and its percent sign stands where the language puts it`, async () => {
      const { ui } = storyCopyFor(lang);
      for (const id of STORY_IDS) {
        const units = STORIES[id].stats.flatMap((stat) => (stat.unit ? [`>${stat.value}</span><span class="ms-2 text-[28px] tracking-normal">${formatMessage(lang, ui.units[stat.unit], { count: stat.value })}</span>`] : []));
        const html = units.length ? await render(lang, id) : "";
        for (const unit of units) expect(html, id).toContain(unit);
      }
      expect(await render(lang, "rides")).toContain(lang === "tr" ? '>%<span data-count="0">0</span></span>' : '><span data-count="0">0</span>%</span>');
    });

    it(`${lang}: no template's letter, nothing "premium" about a free one, and others' names in their own letters`, () => {
      const text = JSON.stringify(storyCopyFor(lang));
      expect(text).not.toMatch(/Template [A-D]\b|Looks? [A-D]\b|premium template|قالب [A-D]\b|[A-D] şablonu|premium şablon/i);
      expect(text).not.toMatch(/أندرويد|آيفون|ووردبريس|سوق إلكتروني|ماركت بليس|pazar ?yeri/i);
    });
  }
});

describe("131.40 the flower shop's story", () => {
  it("is Leqaa's: its demo, its screens, the store's solution page and its own comparison", async () => {
    const { storyOfSolution } = await import("@/site/story/links");
    const shape = STORIES.flowers;
    expect(shape.demos).toEqual(["flowers"]);
    expect(storyOfSolution("store")).toBe("flowers");
    for (const lang of LANGS) expect(storyScreens(shape, lang).every((s) => s.startsWith("leqaa-") || s.startsWith("flowers-sig-"))).toBe(true);
    expect(competitorsOf("flowers").map((c) => c.name)).toEqual(["Tapcart", "AppMySite", "MobiLoud", "Deonde"]);
  });

  for (const lang of LANGS) {
    it(`${lang}: draws the day and slot, the flash sale, the card and the fee, and opens Leqaa's demo`, async () => {
      const html = await render(lang, "flowers");
      const art = storyCopyFor(lang).ui.art;
      expect(html).toContain('data-countdown="');
      expect(html).toContain("LEQAA10");
      expect(html).toContain("13:00–16:00");
      for (const words of [art.cardMessage, art.cardTo, art.todayClosed, art.onlyLeft]) expect(html).toContain(escape(words));
      expect(html).toContain(`${localePath(lang, "/demo/studio")}#flowers`);
    });
  }
});

describe("266 the car showroom's story", () => {
  it("is Majd's and Raya's: their real screens, the five templates newest first, its own photos and (278) Majd Motors, its demo", async () => {
    const { storyOfSolution } = await import("@/site/story/links");
    const shape = STORIES["car-showroom"];
    expect(shape.demos).toEqual(["car_showroom"]);
    expect(shape.appScreens).toBe(true);
    expect(storyOfSolution("car-showroom")).toBe("car-showroom");
    expect(shape.hero.screens).toEqual(["showroom-majd-home", "showroom-raya-home"]);
    for (const lang of LANGS) expect(storyScreens(shape, lang).every((s) => s.startsWith("showroom-"))).toBe(true);
    const gallery = shape.systems.find((s) => s.gallery)!.gallery!;
    expect(gallery).toEqual(["showroom-majd-home", "showroom-raya-home", "showroom-diwan-home", "showroom-mizan-home", "showroom-layan-home"]);
    // Its Arabic pictures are there too.
    for (const screen of Object.values(shape.arabic ?? {})) {
      expect(APP_SCREENS).toContain(screen);
      expect(existsSync(path.join(PUBLIC, screenSrc(screen!))), screen).toBe(true);
    }
    // Its photos are CC0, each a different one.
    const photos = photosOf("car-showroom");
    expect(photos.map((p) => p.slot).sort()).toEqual(photoSlots(shape).sort());
    for (const p of photos) expect(p.credit.license, p.slot).toBe("CC0 1.0");
    expect(new Set(photos.map((p) => p.credit.source)).size).toBe(photos.length);
  });

  for (const lang of LANGS) {
    it(`${lang}: draws the test drive, the deposit, the car offered and the answer, opens Majd Motors' demo, and shows Arabic screens in Arabic`, async () => {
      const html = await render(lang, "car-showroom");
      const copy = storyCopyFor(lang);
      const art = copy.ui.art;
      // 278 Its "Try the demo" opens Majd Motors on /demo/studio, as the other stories open theirs; its hero's screens are still the app's own (Majd's and Raya's).
      for (const words of [art.driveTitle, art.rentHeld, art.sellPhotos, art.askReply, copy.ui.demoTitle, copy.ui.tryDemo, copy.ui.realScreenApp]) expect(html).toContain(escape(words));
      expect(html).not.toContain(escape(copy.ui.startTitle));
      expect(html).toContain(`${localePath(lang, "/demo/studio")}#car-showroom`);
      expect(html).toContain("$548.80");
      expect(html).toContain("$62,000");
      expect(html).toContain('data-gallery=""');
      expect(html).toContain(`href="${localePath(lang, "/sign-up")}"`);
      for (const screen of ["showroom-majd-home-ar", "showroom-raya-home-ar"]) {
        if (lang === "ar") expect(html).toContain(`data-screen="${screen}"`);
        else expect(html).not.toContain(`data-screen="${screen}"`);
      }
    });
  }
});
