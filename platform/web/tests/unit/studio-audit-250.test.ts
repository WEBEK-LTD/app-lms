import { describe, expect, it } from "vitest";
import { KINDS } from "@/lib/app/kinds";
import { newApp } from "@/lib/app/setup";
import type { App } from "@/lib/data/types";
import { PREMIUM_ACADEMY_DEMO, PREMIUM_ACADEMY_TEMPLATE } from "@/lib/demo/constants";
import { demoDesign } from "@/lib/demo/look";
import { appUrl } from "@/lib/env";
import { BUILT_IN_APP_DEFAULTS, defaultLayout } from "@/lib/pages/defaults";
import { designLayout } from "@/lib/pages/layout";
import { itemSourcesFor } from "@/lib/pages/sources";
import type { LayoutContent, StudioNode, StudioPage } from "@/lib/pages/types";
import { parseLayoutContent } from "@/lib/pages/validate";
import { ACADEMY_PROJECT } from "@/lib/studio/academy";
import { appWords } from "@/lib/studio/app-words";
import { designPages, picturesIn, type DesignFile } from "@/lib/studio/design-file";
import { applyWholeDesign, designName, designPageCount, designsFor, makeDesign, projectDemoOf, type WholeDesign } from "@/lib/studio/designs";
import { TEMPLATES, type ProjectKind, type SectionContext } from "@/lib/studio/sections";
import { startLayout } from "@/lib/studio/start";
import { allNodes } from "@/lib/studio/tree";
import { DESIGN_SAMPLES } from "@/lib/studio/words/design-voices";

/**
 * 250 The Studio audit's designs findings: the Whole designs' previews (and
 * the designs applied) say sample words, never the owner's [brackets] (#16);
 * every design lists its pages in the same order (#17) and has one brand
 * page (#42); a project started as the premium academy finds its own design
 * and Ufuq Academy's looks among them (#46).
 */

const NOW = new Date("2026-12-04T10:00:00Z");
const LANGS = { default: "en" as const, available: ["en" as const, "ar" as const, "tr" as const] };
const words = { home: "Home", template: (id: string) => `tpl:${id}`, theme: (id: string) => id, demo: (name: string) => `demo:${name}` };
/** An owner's [placeholder] in a text, in any of the three languages. */
const BRACKETED = /\[[^\]\n]*\p{L}[^\]\n]*\]/u;

type Kind = (typeof KINDS)[number] | null;
const kindOf = (kind: Kind): ProjectKind | null => (kind ? { type: kind.engine, vertical: kind.vertical } : null);
const yallapp = (kind: Kind): WholeDesign[] => designsFor(kindOf(kind)).filter((d) => d.id.startsWith("yallapp-"));

function projectApp(kind: (typeof KINDS)[number], design: string | null = null): App {
  return { ...newApp("client", null, NOW, kind.engine, kind.vertical), section: "studio", backend: "hosted", appName: "Nour", design };
}

function context(kind: Kind, lang: "en" | "ar" | "tr" = "en"): SectionContext {
  let n = 0;
  const source = kind ? (itemSourcesFor({ ...newApp("c1", null, NOW, kind.engine, kind.vertical), backend: "hosted" })[0] ?? null) : null;
  return { brand: "#1F4E5F", source, app: "Nour", lang, w: appWords(lang, "Nour") as SectionContext["w"], picture: (f) => `${appUrl()}/design-pictures/${f}`, newId: () => `n${++n}` };
}

/** Element ids for the pages a design puts on the project, each its own. */
const fresh = () => {
  let n = 0;
  return () => `d${++n}`;
};

/** The design's pictures as the editor hands them over: each at its own address. */
const picturesOf = (file: DesignFile) => new Map(file.pages.flatMap((p) => picturesIn(p.studio)).map((url) => [url, url] as const));

/** Every word a page shows or translates. */
function wordsOn(page: StudioPage): string[] {
  const out: string[] = [];
  const add = (v: unknown) => {
    if (typeof v === "string") out.push(v);
    else if (v && typeof v === "object") for (const x of Object.values(v)) add(x);
  };
  for (const n of allNodes(page)) {
    add([n.text, n.title, n.translations]);
    for (const e of n.entries ?? []) add([e.title, e.text, e.subtitle, e.translations]);
  }
  add([page.header?.title, page.header?.translations]);
  return out;
}

describe("250 #16 the Yallapp designs say sample words, never the owner's [brackets]", () => {
  it("has no [bracket], no quote and no rating on any page of any design, for every kind and language", () => {
    for (const kind of [...KINDS, null]) {
      for (const lang of ["en", "ar", "tr"] as const) {
        for (const design of yallapp(kind)) {
          const file = makeDesign(design, context(kind, lang), words, LANGS);
          for (const page of file.pages) {
            const where = `${kind?.id ?? "none"} › ${design.id} › ${lang} › ${page.slug}`;
            expect(wordsOn(page.studio).filter((t) => BRACKETED.test(t)), where).toEqual([]);
            // Nothing made up in their place: no customer's quote, no stars.
            const types = allNodes(page.studio).map((n) => n.type);
            expect(types, where).not.toContain("testimonials");
            expect(types, where).not.toContain("ratings");
          }
        }
      }
    }
  });

  it("keeps why to choose the place on the about page: the kind's three lines, in the three languages", () => {
    for (const kind of [...KINDS, null]) {
      for (const design of yallapp(kind)) {
        const about = makeDesign(design, context(kind, "ar"), words, LANGS).pages.find((p) => p.slug === "brand")!;
        const why = allNodes(about.studio).find((n) => n.type === "bento" && n.entries?.some((e) => e.icon === "workspace_premium"));
        const where = `${kind?.id ?? "none"} › ${design.id}`;
        expect(why?.entries, where).toHaveLength(3);
        for (const e of why!.entries!) {
          expect(e.title, where).toMatch(/[؀-ۿ]/);
          expect(e.translations?.en?.title, where).toMatch(/\p{L}/u);
          expect(e.translations?.tr?.title, where).toMatch(/\p{L}/u);
          expect(e.text ?? null).toBeNull();
        }
        expect(new Set(why!.entries!.map((e) => e.title)).size, where).toBe(3);
      }
    }
  });

  it("writes a kind still waiting for its photos (a clinic) with the sample words, its contact form kept", () => {
    const clinic = KINDS.find((k) => k.id === "clinic")!;
    for (const lang of ["en", "ar", "tr"] as const) {
      const file = makeDesign(yallapp(clinic)[0]!, context(clinic, lang), words, LANGS);
      const shown = file.pages.flatMap((p) => wordsOn(p.studio));
      expect(shown).toContain(DESIGN_SAMPLES.featureFastText![lang]);
      expect(shown).toContain(DESIGN_SAMPLES.contactText![lang]);
      const contact = file.pages.find((p) => p.slug === "contact")!;
      expect(allNodes(contact.studio).some((n) => n.type === "form")).toBe(true);
    }
  });

  it("says each sample in English, Modern Standard Arabic and Turkish, with no number, price or bracket", () => {
    const samples = Object.entries(DESIGN_SAMPLES);
    expect(samples.length).toBeGreaterThan(0);
    for (const [word, said] of samples) {
      for (const lang of ["en", "ar", "tr"] as const) {
        expect(said![lang].trim(), `${word} ${lang}`).not.toBe("");
        expect(said![lang], `${word} ${lang}`).not.toMatch(/\d|\[|\]/);
      }
      expect(said!.ar, word).toMatch(/[؀-ۿ]/);
      // A ticker's lines are the three promises.
      expect(said!.en.split("\n").length, word).toBe(said!.ar.split("\n").length);
      expect(said!.en.split("\n").length, word).toBe(said!.tr.split("\n").length);
    }
  });

  it("applied to a project, puts no [bracket] in the draft and the page checker takes it", () => {
    for (const id of ["clinic", "fitness", "academy", "food", "community"]) {
      const kind = KINDS.find((k) => k.id === id)!;
      const app = projectApp(kind);
      const ready = defaultLayout(app, BUILT_IN_APP_DEFAULTS, NOW);
      const current = { ...ready, languages: LANGS, pages: ready.pages.map((p) => ({ ...p, blocks: [], studio: { body: { id: "b", type: "column" as const, children: [] } } })) };
      for (const design of yallapp(kind)) {
        const file = makeDesign(design, context(kind), words, LANGS);
        const fitted = designPages(file, { sources: itemSourcesFor(app), categorySources: [], screens: [], newId: fresh(), pages: current.pages, languages: LANGS, pictures: picturesOf(file), now: NOW.toISOString() });
        const next = applyWholeDesign(current, fitted, file.look, { mode: "project", openSlug: "home", pageIndex: 0, keep: false, now: NOW.toISOString(), designSlugs: file.pages.map((p) => p.slug) });
        for (const page of next.pages) if (page.studio) expect(wordsOn(page.studio).filter((t) => BRACKETED.test(t)), `${id} › ${design.id} › ${page.slug}`).toEqual([]);
        const parsed = parseLayoutContent(next, { app, now: NOW });
        expect(parsed.ok ? [] : parsed.errors, `${id} › ${design.id}`).toEqual([]);
      }
    }
  });
});

describe("250 #17 and #42 every design's pages in the same order, one brand page", () => {
  it("lists the pages of every Yallapp design of a kind in the same order, for every kind", () => {
    for (const kind of [...KINDS, null]) {
      const orders = yallapp(kind).map((d) => makeDesign(d, context(kind), words, LANGS).pages.map((p) => p.slug).join(","));
      expect(new Set(orders).size, kind?.id ?? "none").toBe(1);
    }
  });

  it("has one brand page in every design, never the kind's brand template beside the design's (a food, ride, school or teachers' brand)", () => {
    const brands = TEMPLATES.filter((t) => t.id.endsWith("_brand")).map((t) => t.id);
    expect(brands).toEqual(expect.arrayContaining(["food_brand", "ride_brand", "teachers_brand", "school_brand"]));
    for (const kind of [...KINDS, null]) {
      for (const design of yallapp(kind)) {
        const slugs = makeDesign(design, context(kind), words, LANGS).pages.map((p) => p.slug);
        expect(slugs.filter((s) => s === "brand" || /[_-]brand$/.test(s)), `${kind?.id ?? "none"} › ${design.id}`).toEqual(["brand"]);
        expect(design.templates.filter((t) => brands.includes(t))).toEqual([]);
      }
    }
  });
});

describe("250 #46 a project started as the premium academy finds its own design among the whole designs", () => {
  const academy = KINDS.find((k) => k.id === "academy")!;
  const lms = kindOf(academy)!;

  it("knows the project's template: the premium academy or one of Ufuq Academy's looks, nothing for another start", () => {
    expect(projectDemoOf(projectApp(academy, PREMIUM_ACADEMY_TEMPLATE))).toBe(PREMIUM_ACADEMY_DEMO);
    expect(projectDemoOf(projectApp(academy, "premium_academy_signature_a"))).toBe(PREMIUM_ACADEMY_DEMO);
    expect(projectDemoOf(projectApp(academy, "premium_academy_signature_b"))).toBe(PREMIUM_ACADEMY_DEMO);
    expect(projectDemoOf(projectApp(academy, null))).toBeNull();
    expect(projectDemoOf(projectApp(academy, "courses"))).toBeNull();
    expect(projectDemoOf(projectApp(KINDS.find((k) => k.id === "store")!, PREMIUM_ACADEMY_TEMPLATE))).toBeNull();
  });

  it("offers the premium academy's design first, then Ufuq Academy's two looks, then the seven; a plain academy keeps the seven", () => {
    const ids = designsFor(lms, PREMIUM_ACADEMY_DEMO).map((d) => d.id);
    expect(ids.slice(0, 3)).toEqual([`project-${PREMIUM_ACADEMY_TEMPLATE}`, `demo-${PREMIUM_ACADEMY_DEMO}`, `demo-${PREMIUM_ACADEMY_DEMO}-b`]);
    expect(ids.slice(3)).toEqual(designsFor(lms).map((d) => d.id));
    expect(designsFor(lms).every((d) => d.id.startsWith("yallapp-"))).toBe(true);
    const own = designsFor(lms, PREMIUM_ACADEMY_DEMO)[0]!;
    expect(designName(own, words)).toBe(`tpl:${PREMIUM_ACADEMY_TEMPLATE}`);
  });

  it("makes the premium academy's design as a new project from its template has it: its home, pages, tabs, bar, font and screens", () => {
    const app = projectApp(academy, PREMIUM_ACADEMY_TEMPLATE);
    const own = designsFor(lms, PREMIUM_ACADEMY_DEMO)[0]!;
    const file: DesignFile = makeDesign(own, context(academy), words, LANGS);
    const template = TEMPLATES.find((t) => t.id === PREMIUM_ACADEMY_TEMPLATE)!;
    const started = startLayout(app, template, defaultLayout(app, BUILT_IN_APP_DEFAULTS, NOW), NOW, context(academy));
    // Its pages are the template's, around the same screens; its count is what the window says.
    expect(file.pages.length).toBe(designPageCount(own));
    expect(file.pages[0]!.slug).toBe("home");
    expect(JSON.stringify(file.pages[0]!.studio.body.children?.map((n: StudioNode) => n.type))).toBe(JSON.stringify(started.pages.find((p) => p.slug === "home")!.studio!.body.children?.map((n) => n.type)));
    const screens = (pages: { studio?: StudioPage }[]) => pages.map((p) => p.studio?.screen).filter(Boolean).sort();
    expect(screens(file.pages)).toEqual(screens(started.pages));
    // Its tabs (Explore, Your courses), bar, font and second colour, and its sign-in and account menu.
    expect(file.look?.tabs).toEqual(started.tabs);
    expect(file.look?.tab_bar).toEqual(ACADEMY_PROJECT.tab_bar);
    expect(file.look?.font).toBe(ACADEMY_PROJECT.appearance.font);
    expect(file.look?.arabic_font).toBe(ACADEMY_PROJECT.appearance.arabic_font);
    expect(file.look?.secondary_color).toBe(ACADEMY_PROJECT.appearance.secondary_color);
    expect(file.look?.screens).toEqual(ACADEMY_PROJECT.screens(appUrl()));
    expect(file.demo).toBeUndefined();
  });

  it("applied to the project after another design, brings the premium academy's pages and tabs back, as the page checker takes them", () => {
    const app = projectApp(academy, PREMIUM_ACADEMY_TEMPLATE);
    const ready: LayoutContent = { ...defaultLayout(app, BUILT_IN_APP_DEFAULTS, NOW), languages: LANGS };
    const apply = (current: LayoutContent, design: WholeDesign) => {
      const file = makeDesign(design, context(academy), words, LANGS);
      const fitted = designPages(file, { sources: itemSourcesFor(app), categorySources: [], screens: [], newId: fresh(), pages: current.pages, languages: LANGS, pictures: picturesOf(file), now: NOW.toISOString() });
      return applyWholeDesign(current, fitted, file.look, { mode: "project", openSlug: "home", pageIndex: 0, keep: false, now: NOW.toISOString(), designSlugs: file.pages.map((p) => p.slug) });
    };
    const designs = designsFor(lms, projectDemoOf(app));
    const tried = apply(ready, designs.find((d) => d.id === "yallapp-mono")!);
    const back = apply(tried, designs[0]!);
    const started = startLayout(app, TEMPLATES.find((t) => t.id === PREMIUM_ACADEMY_TEMPLATE)!, defaultLayout(app, BUILT_IN_APP_DEFAULTS, NOW), NOW, context(academy));
    expect(back.tabs.map((t) => [t.label, t.icon])).toEqual(started.tabs.map((t) => [t.label, t.icon]));
    expect(back.tabs.map((t) => t.label)).toContain("Explore");
    expect(back.tab_bar).toEqual(ACADEMY_PROJECT.tab_bar);
    for (const tab of back.tabs) if (tab.target.type === "page") expect(back.pages.some((p) => p.slug === tab.target.page_slug), tab.id).toBe(true);
    const parsed = parseLayoutContent(back, { app, now: NOW });
    expect(parsed.ok ? [] : parsed.errors).toEqual([]);
  });

  it("makes Ufuq Academy's looks with the demo's own pages and tabs", () => {
    const app = projectApp(academy, PREMIUM_ACADEMY_TEMPLATE);
    const tabs = designLayout(app, demoDesign(PREMIUM_ACADEMY_DEMO), defaultLayout(app, BUILT_IN_APP_DEFAULTS, NOW), NOW).tabs;
    for (const design of designsFor(lms, PREMIUM_ACADEMY_DEMO).filter((d) => d.demo)) {
      const file = makeDesign(design, context(academy), words, LANGS, tabs);
      expect(file.demo, design.id).toBe(PREMIUM_ACADEMY_DEMO);
      expect(file.pages.length, design.id).toBe(designPageCount(design, tabs));
      expect(file.pages.length, design.id).toBeGreaterThan(3);
    }
  });
});
