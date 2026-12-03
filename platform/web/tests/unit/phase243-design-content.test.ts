import { describe, expect, it } from "vitest";
import { KINDS } from "@/lib/app/kinds";
import { newApp } from "@/lib/app/setup";
import { BUILT_IN_APP_DEFAULTS, defaultLayout } from "@/lib/pages/defaults";
import { itemSourcesFor } from "@/lib/pages/sources";
import type { StudioNode, StudioPage } from "@/lib/pages/types";
import { APP_WORDS, appWords } from "@/lib/studio/app-words";
import { designPages } from "@/lib/studio/design-file";
import { applyWholeDesign, designsFor, makeDesign, PREMIUM_HOME, type WholeDesign } from "@/lib/studio/designs";
import { DESIGNED_PACKS, isDesignedKind, PREMIUM_DESIGN_IDS, PREMIUM_DESIGN_PHOTOS, packOf } from "@/lib/studio/premium-designs";
import type { SectionContext } from "@/lib/studio/sections";
import { allNodes } from "@/lib/studio/tree";
import { DESIGN_VOICES, VOICE_FIELDS } from "@/lib/studio/words/design-voices";

/**
 * 243 The Studio audit's #4 and #5: a kind's seven whole designs each have
 * their own photos and words (#4), and their pages after the home are the
 * kind's own screens in each design's look, not the kind's templates
 * recoloured (#5).
 */

const NOW = new Date("2026-12-03T10:00:00Z");
const LANGS = { default: "en" as const, available: ["en" as const, "ar" as const, "tr" as const] };
const words = { home: "Home", template: (id: string) => id, theme: (id: string) => id };
const designed = KINDS.filter((k) => isDesignedKind({ type: k.engine, vertical: k.vertical }));

function context(kind: (typeof KINDS)[number], lang: "en" | "ar" | "tr" = "en"): SectionContext {
  const app = { ...newApp("c1", null, NOW, kind.engine, kind.vertical), appName: "Nour", backend: "hosted" as const };
  let n = 0;
  return { brand: "#1F4E5F", source: itemSourcesFor(app)[0] ?? null, w: appWords(lang, "Nour") as SectionContext["w"], app: "Nour", lang, picture: (f) => `https://yallapp.test/design-pictures/${f}`, newId: () => `n${++n}` };
}
const premium = (kind: (typeof KINDS)[number]): WholeDesign[] => designsFor({ type: kind.engine, vertical: kind.vertical }).filter((d) => !d.demo);
const photos = (page: StudioPage) => [...JSON.stringify(page).matchAll(/"(?:image_url|cover_url)":"([^"]+)"/g)].map((x) => x[1]!);
const texts = (page: StudioPage) => allNodes(page).flatMap((n) => (n.text ? [n.text] : []));

/** A page with its colours, fonts, corners, ids, words and photos left out: what is left is how it's built. */
function shape(page: StudioPage): unknown {
  const strip = (n: StudioNode): unknown => ({ type: n.type, children: (n.children ?? []).map(strip) });
  return { screen: page.screen ?? null, body: strip(page.body) };
}

describe("243 each whole design has its own photos, words and pages (Studio audit #4, #5)", () => {
  it("covers the first kinds; a clinic and a gym wait for photos the owner licenses", () => {
    expect([...DESIGNED_PACKS].sort()).toEqual(["Ac", "Bo", "Ch", "De", "Es", "Ev", "Fo", "In", "Ma", "Ne", "Re", "Ri", "Sc", "Se", "St", "Ta", "Tr"]);
    expect(designed.map((k) => k.id).sort()).toEqual(expect.arrayContaining(["academy", "instructors", "school", "store", "restaurant", "bookings", "services", "real_estate", "news", "events", "charity", "delivery", "food", "marketplace", "rides", "taxi", "travel"]));
    for (const id of ["clinic", "fitness"]) expect(designed.some((k) => k.id === id), id).toBe(false);
  });

  it("gives each design of a kind its own cover and its own headline, in every language", () => {
    for (const kind of designed) {
      for (const lang of ["en", "ar", "tr"] as const) {
        const homes = premium(kind).map((d) => makeDesign(d, context(kind, lang), words, LANGS).pages[0]!.studio);
        // Each design's photos, in the order its home shows them, its own.
        expect(new Set(homes.map((h) => photos(h).join())).size, `${kind.id} ${lang}`).toBe(PREMIUM_DESIGN_IDS.length);
        // No photo in six of the seven homes, no headline in more than one.
        const seen = new Map<string, number>();
        for (const h of homes) for (const p of new Set(photos(h))) seen.set(p, (seen.get(p) ?? 0) + 1);
        // Rides and taxis have six fitting photos for seven designs: one of them comes back once more.
        const few = ["rides", "taxi"].includes(kind.id);
        for (const [p, count] of seen) {
          // The ride's live card shows the driver on the person's own ride, the same in every design.
          if (p.endsWith("/stories/rides/rides-driver.jpg")) continue;
          expect(count, `${kind.id} › ${p}`).toBeLessThan(few ? 7 : 6);
        }
        const headline = packOf({ type: kind.engine, vertical: kind.vertical }).pack;
        const heads = homes.map((h) => texts(h).find((t) => t.includes("\n")) ?? "");
        expect(new Set(heads).size, `${kind.id} ${lang} ${headline}`).toBe(PREMIUM_DESIGN_IDS.length);
      }
    }
  });

  it("says every design's words in English, Arabic and Turkish, each its own", () => {
    for (const [pack, voices] of Object.entries(DESIGN_VOICES)) {
      for (const [design, voice] of Object.entries(voices!)) {
        for (const lang of ["en", "ar", "tr"] as const) {
          expect(voice[lang].length, `${pack} ${design} ${lang}`).toBe(VOICE_FIELDS.length);
          for (const [i, said] of voice[lang].entries()) {
            expect(said.trim(), `${pack} ${design} ${lang} ${i}`).not.toBe("");
            // Not the kind's own words (Golden hour's), and no number, price or rating made up.
            expect(said, `${pack} ${design} ${lang}`).not.toBe((APP_WORDS[lang] as Record<string, string>)[`pd${pack}${VOICE_FIELDS[i]}`]);
            expect(said).not.toMatch(/\d/);
          }
        }
        expect(voice.ar.join(" ")).toMatch(/[؀-ۿ]/);
      }
    }
  });

  it("makes the pages after the home the kind's own screens, each design's its own, the account's Sign out last", () => {
    for (const kind of designed) {
      const files = premium(kind).map((d) => makeDesign(d, context(kind), words, LANGS));
      const tabs = defaultLayout({ ...newApp("c1", null, NOW, kind.engine, kind.vertical), backend: "hosted" }, BUILT_IN_APP_DEFAULTS, NOW).tabs;
      for (const file of files) {
        // The home, the about page and a page around each of the kind's tabs' screens and its other screens; none of the kind's templates.
        expect(file.pages.map((p) => p.slug), kind.id).toContain("brand");
        expect(file.pages.some((p) => p.slug === "contact"), kind.id).toBe(false);
        for (const tab of tabs.filter((t) => t.target.type === "screen")) expect(file.pages.some((p) => p.studio.screen === tab.target.screen), `${kind.id} › ${tab.id}`).toBe(true);
        expect(file.look?.tabs?.length, kind.id).toBe(tabs.length);
        const account = file.pages.find((p) => p.studio.screen === "account")!;
        const children = account.studio.body.children ?? [];
        expect(children.length, kind.id).toBeGreaterThan(1);
        expect(children.at(-1)?.action, kind.id).toEqual({ type: "sign_out" });
        expect(children.filter((n) => n.action?.type === "sign_out")).toHaveLength(1);
        // The platform's own CC0 photos only, no gradient anywhere on the new pages.
        for (const page of file.pages.slice(1)) {
          if (page.slug === "brand") continue;
          for (const url of photos(page.studio)) expect(PREMIUM_DESIGN_PHOTOS.some((p) => url.endsWith(p)), url).toBe(true);
          expect(allNodes(page.studio).some((n) => n.gradient), `${kind.id} › ${page.slug}`).toBe(false);
        }
      }
      // Each design's list page and account page is built its own way.
      const lists = files.map((f) => f.pages.find((p) => p.studio.screen && p.studio.screen !== "account" && (p.studio.body.children?.length ?? 0) > 0));
      expect(lists.every(Boolean), kind.id).toBe(true);
      const list = lists.map((p) => JSON.stringify(shape(p!.studio)));
      expect(new Set(list).size, kind.id).toBe(PREMIUM_DESIGN_IDS.length);
      const accounts = files.map((f) => JSON.stringify(shape(f.pages.find((p) => p.studio.screen === "account")!.studio)));
      expect(new Set(accounts).size, kind.id).toBe(PREMIUM_DESIGN_IDS.length);
    }
  });

  it("applied to a project, puts each page on the project's page around the same screen and its tabs on them", () => {
    for (const kind of designed) {
      const app = { ...newApp("c1", null, NOW, kind.engine, kind.vertical), backend: "hosted" as const };
      const ready = defaultLayout(app, BUILT_IN_APP_DEFAULTS, NOW);
      const current = { ...ready, pages: ready.pages.map((p) => ({ ...p, studio: { body: { id: "b", type: "column" as const, children: [] } } })) };
      const design = premium(kind)[0]!;
      const file = makeDesign(design, context(kind), words, LANGS);
      const fitted = designPages(file, { sources: [], categorySources: [], screens: [], newId: () => "x", pages: current.pages, languages: LANGS, pictures: new Map(), now: NOW.toISOString() });
      const next = applyWholeDesign(current, fitted, file.look, { mode: "project", openSlug: "home", pageIndex: 0, keep: false, now: NOW.toISOString(), designSlugs: file.pages.map((p) => p.slug) });
      expect(next.pages.find((p) => p.slug === "home")?.studio?.header, kind.id).toBeTruthy();
      expect(design.templates[0]).toBe(PREMIUM_HOME);
      for (const tab of next.tabs) {
        if (tab.target.type !== "page") continue;
        expect(next.pages.some((p) => p.slug === tab.target.page_slug), `${kind.id} › ${tab.id}`).toBe(true);
      }
      const account = next.tabs.find((t) => t.id === "account")!;
      const page = next.pages.find((p) => p.slug === account.target.page_slug);
      expect(page?.studio?.screen, kind.id).toBe("account");
    }
  });
});
