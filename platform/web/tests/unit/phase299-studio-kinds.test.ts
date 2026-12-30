import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { storyCopyFor } from "@/content/stories";
import { messagesFor } from "@/i18n";
import { LANGS, type Lang } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import { PUBLIC_KINDS } from "@/lib/app/kinds";
import { MemoryStore } from "@/lib/data/memory";
import { DEMO_SLUGS, demoKind, STUDIO_DEMO_TYPES } from "@/lib/demo/constants";
import { APP_SCREENS } from "@/lib/marketing";
import { siteNavFor } from "@/lib/site-nav";
import { STUDIO_ONLY_KINDS } from "@/lib/studio/section";
import { DEFAULT_OFF_SWITCHES, switchKey } from "@/lib/switches";
import { STORIES } from "@/site/story/stories";
import { STORY_IDS, storyPath } from "@/site/story/types";
import { studioKindCards } from "@/site/studio-kinds";

/**
 * 299.10 Yallapp Studio's page: its first buttons in the title band, a card
 * for every kind of app only Studio makes (from the registry), each leading
 * on, the stories counted, the way to how regular apps and Studio compare,
 * and the menu calling each story by the story's own name.
 */

vi.mock("@/lib/data", () => ({ getStore: async () => new MemoryStore() }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: () => undefined, delete: () => undefined, has: () => false }),
  headers: async () => new Headers(),
}));

const { STUDIO_SECTION_COMPONENTS, studioWords } = await import("@/site/studio-sections");

/** A section of the page with its built-in words, as the page in code draws it. */
async function section(lang: Lang, type: string): Promise<string> {
  const words = (await studioWords(lang))[type]!;
  const props = { lang, w: (field: string) => words[field]!, v: (field: string) => words[field]! } as Parameters<(typeof STUDIO_SECTION_COMPONENTS)[string]>[0];
  return renderToStaticMarkup(createElement(Fragment, null, await STUDIO_SECTION_COMPONENTS[type]!(props)));
}

const links = (html: string) => [...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]!);
const plain = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ");

describe("299.10 the kinds only Studio makes", () => {
  it("each have a card, in the registry's order: the live taxi map is told with rides, and the community waits for its switch", () => {
    const kinds = PUBLIC_KINDS.map((kind) => kind.id).filter((id) => STUDIO_ONLY_KINDS.has(id));
    expect(kinds).toEqual(expect.arrayContaining(["taxi", "community"]));
    expect(DEFAULT_OFF_SWITCHES.has(switchKey("app_type", "community"))).toBe(true);
    for (const lang of LANGS) {
      const cards = studioKindCards(lang);
      expect(cards.map((card) => card.id).filter((id) => id !== "university"), lang).toEqual(kinds.filter((id) => id !== "taxi" && id !== "community"));
      expect(cards.find((card) => card.id === "university"), lang).toMatchObject({ title: messagesFor(lang).studio.universityTitle, href: localePath(lang, storyPath("school")) });
      for (const card of cards) {
        expect(card.title.length, `${lang} ${card.id}`).toBeGreaterThan(3);
        expect(card.text.length, `${lang} ${card.id}`).toBeGreaterThan(80);
        expect(APP_SCREENS, card.screen).toContain(card.screen);
      }
    }
  });

  it("each lead to the story that tells of them (food delivery's is the multi-vendor one), and to their demo while there is none", () => {
    for (const lang of LANGS) {
      for (const card of studioKindCards(lang)) {
        const story = STORY_IDS.find((id) => STORIES[id].demos.some((demo) => demoKind(demo).id === card.id) || (STORIES[id].solutions as readonly string[]).includes(card.id));
        const demo = STUDIO_DEMO_TYPES.find((id) => demoKind(id).id === card.id)!;
        expect({ way: card.way, href: card.href }, `${lang} ${card.id}`).toEqual(story ? { way: "story", href: localePath(lang, storyPath(story)) } : { way: "demo", href: `${localePath(lang, "/demo/studio")}#${DEMO_SLUGS[demo]}` });
      }
    }
  });

  for (const lang of LANGS) {
    it(`${lang}: stand on the page with their links`, async () => {
      const html = await section(lang, "studioKinds");
      const { ui } = storyCopyFor(lang);
      const parts = html.split('data-studio-only="').slice(1);
      const cards = studioKindCards(lang);
      expect(parts).toHaveLength(cards.length);
      parts.forEach((part, i) => {
        const card = cards[i]!;
        expect(part.startsWith(`${card.id}"`), card.id).toBe(true);
        expect(links(part)[0], card.id).toBe(card.href);
        for (const words of [card.title, card.text, card.way === "story" ? ui.readStory : ui.tryDemo]) expect(plain(part), card.id).toContain(words);
        expect(part, card.id).toContain(`data-screen="${card.screen}"`);
      });
    });
  }
});

describe("299.10 the way on from Yallapp Studio's page", () => {
  for (const lang of LANGS) {
    it(`${lang}: the first buttons are in the title band, before the film, with when a plan is chosen under them`, async () => {
      const band = await section(lang, "studioTitle");
      const m = messagesFor(lang).studio;
      const { ui } = storyCopyFor(lang);
      expect(band).toContain("<video");
      const beforeFilm = band.slice(0, band.indexOf("<video"));
      expect(links(beforeFilm)).toEqual([localePath(lang, "/sign-up"), localePath(lang, "/demo/studio")]);
      const at = [m.title, m.intro, m.start, m.seeDemo, ui.designFirst].map((words) => plain(beforeFilm).indexOf(words));
      expect(at).not.toContain(-1);
      expect(at).toEqual([...at].sort((a, b) => a - b));
      expect(links(await section(lang, "studioEditor"))).toEqual([]);
      expect(plain(await section(lang, "studioPlans"))).toContain(ui.designFirst);
    });

    it(`${lang}: the stories are counted, and the table leads to the comparison`, async () => {
      const stories = await section(lang, "studioStories");
      expect(plain(stories.match(/<h2[\s\S]*?<\/h2>/)![0])).toMatch(new RegExp(`(^|\\D)${STORY_IDS.length}(\\D|$)`));
      expect(stories.match(/data-story-link="/g)).toHaveLength(STORY_IDS.length);
      expect(links(await section(lang, "studioDifferences"))).toContain(localePath(lang, "/compare/regular-vs-studio"));
    });

    it(`${lang}: the menu calls each story by its own name`, () => {
      const studio = siteNavFor(lang, messagesFor(lang).nav).find((entry) => entry.id === "studio");
      const items = studio?.kind === "group" ? studio.items : [];
      for (const id of STORY_IDS) expect(items.find((item) => item.id === `story-${id}`)?.label, id).toBe(storyCopyFor(lang).stories[id].navName);
    });
  }
});
