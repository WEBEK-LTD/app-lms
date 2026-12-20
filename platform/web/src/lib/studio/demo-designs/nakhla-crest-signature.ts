import type { Action, StudioHeader, StudioNode, StudioPage } from "../../pages/types";
import type { SectionContext, SectionWord } from "../sections";
import { sigTexts } from "./food-signature-parts";
import { idOf, pad, photo } from "./parts";
import { nakhlaScreens, nakhlaTabs } from "./nakhla-signature";
import type { SignatureDesign } from "./signature";

/**
 * 267 Nakhla School's look C, "The crest" (the owner, 14 December 2026:
 * the school app wasn't premium; a new look beside A and B, which stay as
 * they are, and the demo stays look A): a private school's own identity in
 * palm green and brass on ivory, its titles in a serif (Playfair Display)
 * over a quiet sans (Manrope). The home is the parent's morning: the
 * school's building growing slowly under a green shade with the greeting
 * and the children to switch between, the chosen child's day, the school
 * bus as a live card, the family's shortcuts, the school's own news and the
 * forms to sign, each part rising into place as it comes into view. Every
 * page after it takes the large title, and the school's own pages a photo
 * header (the classroom, the homework, the library, the news); the system
 * screens the photo look over the building. Only Studio's elements: the
 * owner changes every part.
 */

/** C · The crest: ivory paper and palm-green ink by day, a deep green night; brass on both. */
export const NAKHLA_C_INK = {
  page: "#F6F2EA",
  darkPage: "#0A1411",
  surface: "#FFFFFF",
  darkSurface: "#121E19",
  ink: "#14251E",
  darkInk: "#EEF2ED",
  muted: "#5C6A62",
  darkMuted: "#A3B2A9",
  line: "#E6DFD1",
  darkLine: "#22322A",
  /** Brass for words on the paper (4.5:1 on it), lighter by night. */
  accent: "#83652A",
  darkAccent: "#D9B878",
  /** The shortcuts' tiles. */
  tile: "#EFE8DA",
  darkTile: "#1B2A23",
} as const;
const K = NAKHLA_C_INK;

/** The look's main colour: palm green. */
export const NAKHLA_C_GREEN = "#173B2F";
/** Its second colour: brass. */
export const NAKHLA_C_BRASS = "#C6A15B";
/** The shade over its photos: the green's deepest, never black. */
const SHADE = "#0B1E17";
/** Brass on the green and over the photos. */
const BRASS_LIGHT = "#E3C88E";
const PLAYFAIR = "Playfair Display";

/** The school's own photos (public/, each with its licence beside it: CC0 or public domain). */
const BUILDING = "/demo-screens/nakhla-school.jpg";
const CLASSROOM = "/stories/school/school-teacher.jpg";
const GRADUATION = "/stories/school/school-graduation-1.jpg";
const LIBRARY = "/demo-screens/rawaq-library.jpg";
const CRAYONS = "/toys-photos/crayons-pastel.jpg";

const SCHOOL: Action = { type: "screen", screen: "school" };
/** One of the school's own pages; the School tab for a home made alone, without them (`ownPages` false). */
const page = (ctx: SectionContext, slug: string): Action => (ctx.ownPages === false ? SCHOOL : { type: "page", page_slug: slug });

/** Each part rises into place as it first comes into view, one after the other on the first screen. */
const rise = (delay = 0): Pick<StudioNode, "motion"> => ({ motion: { enter: "slide_up", duration_ms: 560, delay_ms: delay } });

function text(ctx: SectionContext, word: SectionWord, extra: Partial<StudioNode>): StudioNode {
  return { id: idOf(ctx)(), type: "text", text: ctx.w(word), ...extra };
}

/** A small kicker in capitals, letter-spaced. */
function kicker(ctx: SectionContext, word: SectionWord, color: string, dark?: string): StudioNode {
  return text(ctx, word, { color, ...(dark ? { dark_color: dark } : {}), font: { size: 11, weight: 800, letter_spacing: 2.2, uppercase: true } });
}

/** A short brass rule. */
function rule(ctx: SectionContext, color = NAKHLA_C_BRASS, width = 36): StudioNode {
  return { id: idOf(ctx)(), type: "row", width, height: 1.5, background: color, children: [] };
}

/** A section's title in the serif and its link in brass. */
function heading(ctx: SectionContext, title: SectionWord, link: SectionWord | null, action: Action | null): StudioNode {
  return {
    id: idOf(ctx)(),
    type: "row",
    name: ctx.w(title),
    cross: "end",
    padding: { top: 26, end: 20, bottom: 12, start: 20 },
    children: [
      text(ctx, title, { width: "fill", color: K.ink, dark_color: K.darkInk, font: { family: PLAYFAIR, size: 23, weight: 600, letter_spacing: -0.2 } }),
      ...(link ? [text(ctx, link, { color: K.accent, dark_color: K.darkAccent, font: { size: 13, weight: 700 }, ...(action ? { action } : {}) })] : []),
    ],
  };
}

/** The building under its green shade, growing slowly: the wordmark, the greeting and the children. */
function cover(ctx: SectionContext): StudioNode {
  const id = idOf(ctx);
  return {
    id: id(),
    type: "photo_hero",
    name: ctx.w("ncWordmark"),
    image_url: photo(ctx, BUILDING),
    ken_burns: true,
    height: 452,
    background: SHADE,
    scrim: { color: SHADE, from: 0.6, middle: 0.12, at: 36, to: 0.96 },
    corners: { bottom_start: 32, bottom_end: 32 },
    align: "between",
    padding: { top: 92, end: 22, bottom: 28, start: 22 },
    children: [
      // The header's own row above: the school's name and its bell.
      { id: id(), type: "row", height: 1, children: [] },
      {
        id: id(),
        type: "column",
        gap: 16,
        children: [
          // Good morning (or evening), with the parent's first name; signed out, the greeting alone.
          { id: id(), type: "greeting", color: "#FFFFFF", font: { family: PLAYFAIR, size: 31, weight: 600, line_height: 1.1, letter_spacing: -0.3 }, ...rise(80) },
          // The children to switch between (signed in, with children).
          { id: id(), type: "school", school: { section: "children" }, visibility: "signed_in", self_align: "start", color: "#FFFFFF", ...rise(200) },
        ],
      },
    ],
  };
}

/** The chosen child's day: in at the gate, the class now and next, the bus home. */
function today(ctx: SectionContext): StudioNode {
  return {
    id: idOf(ctx)(),
    type: "school",
    school: { section: "today" },
    visibility: "signed_in",
    radius: 24,
    background: K.surface,
    dark_background: K.darkSurface,
    border_color: K.line,
    dark_border_color: K.darkLine,
    border_width: 1,
    shadow: "light",
    color: K.ink,
    dark_color: K.darkInk,
    margin: { top: 0, end: 16, bottom: 0, start: 16 },
    ...rise(120),
  };
}

/** The school bus as a live card on the green: its brass tile, the kicker, its title and line, an arrow. */
function busCard(ctx: SectionContext): StudioNode {
  const id = idOf(ctx);
  return {
    id: id(),
    type: "row",
    name: ctx.w("nbBus"),
    cross: "center",
    gap: 14,
    radius: 24,
    padding: { top: 18, end: 18, bottom: 18, start: 18 },
    margin: { top: 14, end: 16, bottom: 0, start: 16 },
    background: NAKHLA_C_GREEN,
    dark_background: "#18302A",
    action: page(ctx, "school-bus"),
    motion: { enter: "slide_up", duration_ms: 560, delay_ms: 180, press: "shrink" },
    children: [
      {
        id: id(),
        type: "row",
        width: 52,
        height: 52,
        radius: 16,
        align: "center",
        cross: "center",
        self_align: "center",
        background: NAKHLA_C_BRASS,
        children: [{ id: id(), type: "icon", icon: "directions_bus", icon_size: 26, color: SHADE }],
      },
      {
        id: id(),
        type: "column",
        width: "fill",
        gap: 4,
        children: [
          {
            id: id(),
            type: "row",
            cross: "center",
            gap: 6,
            children: [{ id: id(), type: "row", width: 6, height: 6, radius: 3, background: "#7FD3A8", self_align: "center", motion: { loop: "pulse" }, children: [] }, kicker(ctx, "ncLive", "#B9D9C6")],
          },
          text(ctx, "nbBus", { color: "#FFFFFF", font: { family: PLAYFAIR, size: 20, weight: 600 } }),
          text(ctx, "nbBusText", { color: "#D3DED7", max_lines: 2, font: { size: 13, line_height: 1.4 } }),
        ],
      },
      { id: id(), type: "icon", icon: "arrow_forward", icon_size: 22, color: BRASS_LIGHT, self_align: "center" },
    ],
  };
}

/** The family's shortcuts: four tiles with their icons in green on brass paper. */
function shortcuts(ctx: SectionContext): StudioNode {
  const id = idOf(ctx);
  const tile = (word: SectionWord, icon: string, slug: string, i: number): StudioNode => ({
    id: id(),
    type: "column",
    name: ctx.w(word),
    width: "fill",
    cross: "center",
    gap: 8,
    action: page(ctx, slug),
    motion: { enter: "slide_up", duration_ms: 520, delay_ms: 60 * i, press: "shrink" },
    children: [
      {
        id: id(),
        type: "row",
        width: 60,
        height: 60,
        radius: 20,
        align: "center",
        cross: "center",
        background: K.tile,
        dark_background: K.darkTile,
        border_color: K.line,
        dark_border_color: K.darkLine,
        border_width: 1,
        children: [{ id: id(), type: "icon", icon, icon_size: 26, color: NAKHLA_C_GREEN, dark_color: K.darkAccent }],
      },
      text(ctx, word, { color: K.ink, dark_color: K.darkInk, text_align: "center", max_lines: 1, font: { size: 12.5, weight: 700 } }),
    ],
  });
  return {
    id: id(),
    type: "row",
    gap: 6,
    padding: { top: 22, end: 14, bottom: 0, start: 14 },
    children: [tile("ncHomework", "edit_note", "school-homework", 0), tile("ncFees", "payments", "school-fees", 1), tile("ncPickup", "waving_hand", "parent-pickup", 2), tile("ncLibrary", "menu_book", "school-library", 3)],
  };
}

/** The school's news as it publishes it: each one a card under a brass rule, its title in the serif and a line of it. */
function news(ctx: SectionContext): StudioNode {
  const id = idOf(ctx);
  return {
    id: id(),
    type: "items",
    name: ctx.w("ncNews"),
    source: "school_news",
    layout: "list",
    gap: 10,
    padding: { top: 0, end: 16, bottom: 0, start: 16 },
    query: { limit: 2, category_id: null, featured: false, sort: "newest", ids: [] },
    ...rise(0),
    card: {
      id: id(),
      type: "column",
      gap: 6,
      padding: { top: 16, end: 18, bottom: 16, start: 18 },
      radius: 22,
      background: K.surface,
      dark_background: K.darkSurface,
      border_color: K.line,
      dark_border_color: K.darkLine,
      border_width: 1,
      children: [
        { ...rule(ctx, NAKHLA_C_BRASS, 24), margin: { top: 0, end: 0, bottom: 4, start: 0 } },
        { id: id(), type: "text", bind: "title", max_lines: 2, color: K.ink, dark_color: K.darkInk, font: { family: PLAYFAIR, size: 18, weight: 600, line_height: 1.25 } },
        { id: id(), type: "text", bind: "subtitle", max_lines: 2, color: K.muted, dark_color: K.darkMuted, font: { size: 13, line_height: 1.45 } },
      ],
    },
  };
}

/** The forms to sign: a quiet card, its icon on a brass tile, opening the School tab. */
function signCard(ctx: SectionContext): StudioNode {
  return {
    id: idOf(ctx)(),
    type: "cta_bar",
    name: ctx.w("nkSignLines"),
    title: ctx.w("nkSignLines"),
    text: ctx.w("nkSign"),
    cta: { style: "card", lead: "signature" },
    visibility: "signed_in",
    background: K.surface,
    dark_background: K.darkSurface,
    color: K.ink,
    dark_color: K.darkInk,
    margin: { top: 14, end: 16, bottom: 0, start: 16 },
    action: SCHOOL,
    ...rise(0),
  };
}

/** Signed out: the school's year in a photo, to its news. */
function signedOutYear(ctx: SectionContext): StudioNode {
  const id = idOf(ctx);
  return {
    id: id(),
    type: "photo_hero",
    name: ctx.w("sdWeek"),
    visibility: "signed_out",
    image_url: photo(ctx, GRADUATION),
    height: 200,
    radius: 26,
    background: SHADE,
    scrim: { color: SHADE, from: 0.05, middle: 0.2, at: 40, to: 0.9 },
    align: "end",
    gap: 8,
    padding: pad(20, 20),
    margin: { top: 18, end: 16, bottom: 0, start: 16 },
    action: SCHOOL,
    ...rise(0),
    children: [kicker(ctx, "nbNewsKicker", BRASS_LIGHT), text(ctx, "sdWeek", { color: "#FFFFFF", font: { family: PLAYFAIR, size: 22, weight: 600 } })],
  };
}

/** 267 C · The crest: the parent's morning at the school. */
export function nakhlaCrestHome(ctx: SectionContext): StudioPage {
  const id = idOf(ctx);
  return {
    header: { type: "transparent", buttons: ["notifications"] },
    background: K.page,
    dark_background: K.darkPage,
    body: {
      id: id(),
      type: "column",
      padding: { bottom: 28 },
      children: [
        cover(ctx),
        heading(ctx, "nkToday", "nkTimetable", SCHOOL),
        today(ctx),
        busCard(ctx),
        signedOutYear(ctx),
        shortcuts(ctx),
        heading(ctx, "ncNews", "ncAllNews", page(ctx, "school-news")),
        news(ctx),
        signCard(ctx),
      ],
    },
  };
}

/** The school's own pages under a photo header: its classroom over the School tab, the crayons over the homework, its library, its graduation over the news. */
const PAGE_PHOTOS: Partial<Record<string, string>> = {
  school: CLASSROOM,
  school_homework: CRAYONS,
  school_library: LIBRARY,
  school_news: GRADUATION,
};

/** 267 Nothing over the screens: the header is their top (a photo on the school's own pages). */
function nakhlaCrestPage(): StudioNode[] | null {
  return [];
}

/** The pages' header: the look's colours and its serif. */
const PAGE_HEADER = { background: K.page, color: K.ink, dark_background: K.darkPage, dark_color: K.darkInk, font: { family: PLAYFAIR, weight: 600 as const } };

/**
 * The header of the page around `screen`: the photo style over the
 * school's photo, where it has one; the Parent tab's large title in the
 * serif (the tab has no header of its own).
 */
function nakhlaCrestHeader(screen: string, ctx: SectionContext): Partial<StudioHeader> | null {
  if (screen === "parent") return { type: "title", ...sigTexts(ctx, { title: "tabParent" }), ...PAGE_HEADER, style: "large" };
  const path = PAGE_PHOTOS[screen];
  return path ? { style: "photo", image_url: photo(ctx, path) } : null;
}

export const NAKHLA_C: SignatureDesign = {
  demo: "school",
  variant: "c",
  template: { id: "school_signature_c", icon: "shield", fits: { types: ["school"] } },
  home: nakhlaCrestHome,
  over: nakhlaCrestPage,
  header: nakhlaCrestHeader,
  // Every page's title in the serif (267 `StudioHeader.font`).
  look: { header: PAGE_HEADER, background: K.page, dark_background: K.darkPage, headed: true },
  // A floating green pill, the open tab's name beside its icon on brass.
  bar: { design: "float", radius: 30, margin: 16, labels: "active", background: NAKHLA_C_GREEN, dark_background: K.darkSurface, active: NAKHLA_C_BRASS, dark_active: NAKHLA_C_BRASS, inactive: "#B9C9BF", dark_inactive: K.darkMuted },
  tabs: (tabs) => nakhlaTabs(tabs),
  isNew: true,
  project: {
    primary: NAKHLA_C_GREEN,
    appearance: { secondary_color: NAKHLA_C_BRASS, font: "Manrope", corners: "round", cards: "elevated", light_background: K.page, light_surface: K.surface, dark_background: K.darkPage, dark_surface: K.darkSurface },
    screens: nakhlaScreens("cover", NAKHLA_C_BRASS),
  },
  chrome: { header: "large", system: "large" },
};
