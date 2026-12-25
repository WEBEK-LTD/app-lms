import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { storyCopyFor } from "@/content/stories";
import { LANGS, type Lang } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import { registerClient } from "@/lib/auth/accounts";
import type { BlobStore } from "@/lib/blobs";
import { MemoryStore } from "@/lib/data/memory";
import { DEMO_BRANDS } from "@/lib/demo/content";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { filterCards, marketCatalog, readMarketQuery, type TemplateCard } from "@/lib/studio-market/catalog";
import { ensureHouseTemplates, houseAppName, houseTemplateId, houseTemplates, houseVersions } from "@/lib/studio-market/house";
import { STORIES } from "@/site/story/stories";
import { alsoRegular, demoAppName, storyDemoHref, storyTemplates } from "@/site/story/templates";
import { STORY_IDS, storyPath } from "@/site/story/types";

/**
 * 299.10 The way on from a story: to its own designs on Studio Market (each
 * link's search or kind, run by the market's own code over the templates
 * it lists, in every language, gives them and nothing else), to the three
 * nearest stories first with the others behind one button, to all of them,
 * to how it works, and from a kind a regular app makes too to how the two
 * differ.
 */

vi.mock("@/lib/data", () => ({ getStore: async () => new MemoryStore() }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: () => undefined, delete: () => undefined, has: () => false }),
  headers: async () => new Headers(),
}));

const { DemoBand, Finale, Hero } = await import("@/site/story/page");

const NOW = new Date("2026-12-25T10:00:00Z");

class MemoryBlobs implements BlobStore {
  files = new Map<string, { data: Buffer; contentType: string }>();
  async put(key: string, data: Buffer, contentType: string) {
    this.files.set(key, { data, contentType });
  }
  async get(key: string) {
    return this.files.get(key) ?? null;
  }
  async delete(key: string) {
    this.files.delete(key);
  }
}

/** The market's cards in each language, as /templates has them: every template of Yallapp's own. */
const market = {} as Record<Lang, TemplateCard[]>;

beforeAll(async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  const store = new MemoryStore();
  const blobs = new MemoryBlobs();
  const { client } = await registerClient(store, { name: "Yallapp demos", email: "demos@house.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
  await store.setPlatformSetting("demo", { clientId: client.id }, "team@yallapp.test", NOW);
  clearPlatformSettingsCache();
  await ensureHouseTemplates({ store, blobs, now: NOW });
  for (const lang of LANGS) market[lang] = (await marketCatalog(store, lang, NOW, blobs)).cards;
});

/** What a link to the market shows: a template's own page, or the cards its search leaves. */
function found(lang: Lang, href: string): TemplateCard[] {
  const url = new URL(href, "https://yallapp.test");
  const home = localePath(lang, "/templates");
  if (url.pathname !== home) return market[lang].filter((card) => `${home}/${card.slug}` === url.pathname);
  return filterCards(market[lang], readMarketQuery(Object.fromEntries(url.searchParams)));
}

const ids = (cards: { id: string }[]) => cards.map((card) => card.id).sort();
const links = (html: string) => [...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]!.replace(/&amp;/g, "&"));

describe("299.10 from a story to its own templates", () => {
  it("names each demo app as the app itself does", () => {
    for (const id of STORY_IDS) for (const demo of STORIES[id].demos) if (demo !== "car_showroom") expect(demoAppName(demo), demo).toBe(DEMO_BRANDS[demo].appName);
  });

  for (const lang of LANGS) {
    it(`${lang}: each link gives the story's own designs, all of them free, and no other app's`, () => {
      const { ui } = storyCopyFor(lang);
      expect(market[lang]).toHaveLength(houseTemplates().length);
      const seen: string[] = [];
      for (const id of STORY_IDS) {
        const shape = STORIES[id];
        const to = storyTemplates(lang, shape, ui);
        expect(to, id).toHaveLength(shape.template ? 1 : shape.demos.length);
        to.forEach((link, i) => {
          // The clothes shop's place on /start has Maarad too: that one is the boutiques' story's.
          const own = houseTemplates().filter((t) => (shape.template ? t.id === shape.template.id : t.demo === shape.demos[i] && (t.demo === "car_showroom" || houseAppName(t) === demoAppName(t.demo))));
          const cards = found(lang, link.href);
          expect(own.length, id).toBeGreaterThan(0);
          expect(ids(cards), `${id}: ${link.href}`).toEqual(own.map((t) => houseTemplateId(t)).sort());
          expect(cards.every((card) => card.free), id).toBe(true);
          if (!shape.template && shape.demos[i] !== "car_showroom") expect(link.label, id).toContain(demoAppName(shape.demos[i]!));
          seen.push(...ids(cards));
        });
      }
      // No template belongs to two stories.
      expect(new Set(seen).size).toBe(seen.length);
    });

    it(`${lang}: they stand beside the demo, whose button opens it (Maarad's in the browser)`, () => {
      const { stories, ui } = storyCopyFor(lang);
      for (const id of STORY_IDS) {
        const shape = STORIES[id];
        const band = links(renderToStaticMarkup(createElement(DemoBand, { shape, ui, lang })));
        for (const { href } of storyTemplates(lang, shape, ui)) expect(band, id).toContain(href);
        const demo = storyDemoHref(lang, shape)!;
        expect(band, id).toContain(demo);
        expect(links(renderToStaticMarkup(createElement(Hero, { shape, t: stories[id], ui, lang, demoHref: demo })))[0], id).toBe(demo);
      }
      expect(storyDemoHref(lang, STORIES["fashion-boutiques"])).toBe(`${localePath(lang, "/templates/maarad-many-boutiques-one-shop")}?demo=1`);
      expect(houseVersions().find((v) => v.id === "clothes_maarad")!.slug).toBe(STORIES["fashion-boutiques"].template!.slug);
    });
  }
});

describe("299.10 from a story to the others", () => {
  it("has the three nearest to it, never itself", () => {
    for (const id of STORY_IDS) {
      const { related } = STORIES[id];
      expect(new Set(related).size, id).toBe(3);
      expect(related, id).not.toContain(id);
      for (const other of related) expect(STORY_IDS).toContain(other);
    }
  });

  for (const lang of LANGS) {
    it(`${lang}: shows them first and keeps every other story behind one button that counts them, then all stories and how it works`, () => {
      const { stories, ui } = storyCopyFor(lang);
      for (const id of STORY_IDS) {
        const html = renderToStaticMarkup(createElement(Finale, { shape: STORIES[id], t: stories[id], ui, lang }));
        const [first, rest] = [html.slice(0, html.indexOf("<details")), html.slice(html.indexOf("<details"), html.indexOf("</details>"))];
        const story = (part: string) => links(part).filter((href) => href.includes("/yallapp-studio/"));
        const address = (other: (typeof STORY_IDS)[number]) => localePath(lang, storyPath(other));
        expect(story(first), id).toEqual(STORIES[id].related.map(address));
        expect(story(rest).sort(), id).toEqual(STORY_IDS.filter((other) => other !== id && !STORIES[id].related.includes(other)).map(address).sort());
        expect(rest.match(/<summary[\s\S]*?<\/summary>/)![0], id).toContain(String(STORY_IDS.length - 4));
        const after = links(html.slice(html.indexOf("</details>")));
        expect(after, id).toEqual(expect.arrayContaining([`${localePath(lang, "/yallapp-studio")}#stories`, localePath(lang, "/how-it-works")]));
        for (const solution of STORIES[id].solutions) expect(after, id).toContain(localePath(lang, `/solutions/${solution}`));
      }
    });
  }
});

describe("299.10 regular app or Studio", () => {
  it("is asked where a regular app makes the kind too: the shops and the academy", () => {
    expect(STORY_IDS.filter((id) => alsoRegular(STORIES[id])).sort()).toEqual(["academy", "beauty", "clothes", "computers", "crochet", "decor", "electronics", "flowers", "furniture", "kids", "mobiles", "toys"]);
  });

  for (const lang of LANGS) {
    it(`${lang}: over their plans, and on no other story`, async () => {
      const { StoryPlans, storyWords } = await import("@/site/story-sections");
      const words = (await storyWords(lang)).storyPlans!;
      for (const id of STORY_IDS) {
        const props = { lang, item: id, w: (field: string) => words[field]!, v: (field: string) => words[field]! } as Parameters<typeof StoryPlans>[0];
        const has = links(renderToStaticMarkup((await StoryPlans(props))!)).includes(localePath(lang, "/compare/regular-vs-studio"));
        expect(has, id).toBe(alsoRegular(STORIES[id]));
      }
    });
  }
});
