import type { Action, LayoutTab, StudioHeader, StudioNode, StudioPage, StudioSides } from "../pages/types";
import type { TemplateProject } from "./academy";
import { translating } from "./demo-templates";
import { newNodeId } from "./elements";
import { yallappPhoto } from "./photo-food";
import type { StudioScreens } from "./screens";
import type { SectionContext, SectionWord, TemplateInfo } from "./sections";

/**
 * 260 The car showroom's three templates, as the design board approved them
 * (Phase 260 B): Diwan the gazette (editorial luxury on white, an ink rule
 * over each part, square corners, the claret plinth), Mizan the telemetry
 * (graphite and one signal red, every figure in its own line, 4px cells)
 * and Layan the salon (warm sand, espresso and slate blue, soft pills and a
 * floating bar). Each is the whole project: its home (the new, used and
 * for-rent cars, the search, the week's featured car, the makes, the cars
 * just arrived, selling your car, renting by the day and the test drive),
 * its bar, tabs, colours and fonts, its sign-in and launch screens. Every
 * list is the showroom's own cars (`showroom_cars`), so the home shows the
 * owner's cars as soon as they are added (the samples till then); the
 * photos are the platform's (public/showroom-photos, CC0 1.0, credited).
 * Material Symbols Rounded only; flat colours, no gradients.
 */

type Lang = "en" | "ar" | "tr";
type Texts = Record<Lang, string>;

/** A template's colours by day and by night. */
export interface ShowroomInk {
  page: string;
  darkPage: string;
  /** A second ground (Diwan's paper, the cells' surface). */
  surface: string;
  darkSurface: string;
  line: string;
  darkLine: string;
  ink: string;
  darkInk: string;
  muted: string;
  darkMuted: string;
  /** The one action colour. */
  accent: string;
  darkAccent: string;
  /** Words on the accent. */
  onAccent: string;
}

export const DIWAN_INK: ShowroomInk = {
  page: "#FFFFFF",
  darkPage: "#12100E",
  surface: "#F5F3EF",
  darkSurface: "#1B1815",
  line: "#E7E3DD",
  darkLine: "#2E2A25",
  ink: "#16130F",
  darkInk: "#F3EFE8",
  muted: "#6E675E",
  darkMuted: "#A39B8F",
  accent: "#7B1E2C",
  darkAccent: "#D0687A",
  onAccent: "#FFFFFF",
};

export const MIZAN_INK: ShowroomInk = {
  page: "#F2F3F4",
  darkPage: "#0C0D0F",
  surface: "#FFFFFF",
  darkSurface: "#15171A",
  line: "#D5D8DC",
  darkLine: "#2B2F34",
  ink: "#0C0D0F",
  darkInk: "#F2F3F4",
  muted: "#5B6168",
  darkMuted: "#8B9096",
  accent: "#E1251B",
  darkAccent: "#E1251B",
  onAccent: "#FFFFFF",
};

export const LAYAN_INK: ShowroomInk = {
  page: "#F1ECE5",
  darkPage: "#1A1715",
  surface: "#FFFFFF",
  darkSurface: "#24201D",
  line: "#E8E0D5",
  darkLine: "#3A3430",
  ink: "#2B2622",
  darkInk: "#F1ECE5",
  muted: "#7A6F66",
  darkMuted: "#B3A89D",
  accent: "#3B5563",
  darkAccent: "#8FAFC0",
  onAccent: "#FFFFFF",
};

/** Diwan's titles and prices: Amiri (Arabic and Latin); its labels the app's IBM Plex. */
const AMIRI = "Amiri";
/** Mizan's index numbers. */
const MONO = "IBM Plex Mono";

export const SHOWROOM_TEMPLATE_IDS = ["showroom_diwan", "showroom_mizan", "showroom_layan"] as const;
export type ShowroomTemplateId = (typeof SHOWROOM_TEMPLATE_IDS)[number];

/** The photos the templates and the sample cars use (public/showroom-photos). */
export const SHOWROOM_PHOTOS = [
  "audi-allroad",
  "bmw-m4",
  "camaro",
  "defender",
  "gullwing",
  "interior-day",
  "mercedes-e",
  "mercedes-interior",
  "mercedes-silhouette",
  "mercedes-w108",
  "porsche-964",
  "porsche-rain",
  "porsche-yellow",
  "showroom-hall",
] as const;
export type ShowroomPhoto = (typeof SHOWROOM_PHOTOS)[number];

/** The marks drawn for the templates (public/showroom-photos/mark-*.png): their launch screens' until the app has its own icon. */
export const SHOWROOM_MARKS: Record<ShowroomTemplateId, string> = {
  showroom_diwan: "/showroom-photos/mark-diwan.png",
  showroom_mizan: "/showroom-photos/mark-mizan.png",
  showroom_layan: "/showroom-photos/mark-layan.png",
};

/** The makes the templates offer as a way in (names, the same in every language). */
export const MAKES = ["Mercedes-Benz", "Porsche", "Lexus", "Range Rover", "Toyota", "BMW"] as const;

const sides = (top: number, end: number, bottom: number, start: number): StudioSides => ({ top, end, bottom, start });
const pad = (v: number, h: number): StudioSides => sides(v, h, v, h);
const screen = (name: NonNullable<Action["screen"]>): Action => ({ type: "screen", screen: name });
const CARS = screen("showroom_cars");
const RENT = screen("showroom_rent");
const SELL = screen("showroom_sell");

/** One of the platform's showroom photos at its address (null where the context draws no pictures). */
export function showroomPhoto(ctx: SectionContext, name: ShowroomPhoto): string | null {
  return yallappPhoto(ctx, `/showroom-photos/${name}.jpg`);
}

/** The photo's element, or none where there is no photo. */
export function pictured(url: string | null, make: (url: string) => StudioNode): StudioNode[] {
  return url ? [make(url)] : [];
}

export function idOf(ctx: SectionContext): () => string {
  return () => (ctx.newId ?? newNodeId)();
}

/** Helpers bound to one template's colours. */
export function kit(ctx: SectionContext, k: ShowroomInk) {
  const id = idOf(ctx);
  const say = (word: SectionWord, font: StudioNode["font"], extra: Partial<StudioNode> = {}, muted = false): StudioNode => ({
    id: id(),
    type: "text",
    text: ctx.w(word),
    color: muted ? k.muted : k.ink,
    dark_color: muted ? k.darkMuted : k.darkInk,
    font,
    ...extra,
  });
  const plain = (text: string, font: StudioNode["font"], extra: Partial<StudioNode> = {}, muted = false): StudioNode => ({
    id: id(),
    type: "text",
    text,
    color: muted ? k.muted : k.ink,
    dark_color: muted ? k.darkMuted : k.darkInk,
    font,
    ...extra,
  });
  const icon = (name: string, size: number, extra: Partial<StudioNode> = {}, muted = false): StudioNode => ({
    id: id(),
    type: "icon",
    icon: name,
    icon_size: size,
    color: muted ? k.muted : k.ink,
    dark_color: muted ? k.darkMuted : k.darkInk,
    ...extra,
  });
  const rule = (height: number, strong: boolean, margin: StudioSides = sides(0, 0, 0, 0)): StudioNode => ({
    id: id(),
    type: "row",
    width: "fill",
    height,
    margin,
    background: strong ? k.ink : k.line,
    dark_background: strong ? k.darkInk : k.darkLine,
    children: [],
  });
  const fill = (): StudioNode => ({ id: id(), type: "row", width: "fill", height: 1, children: [] });
  const items = (word: SectionWord, layout: "carousel" | "list" | "grid", query: { limit: number; featured?: boolean; sort?: "newest" | "price_asc" | "price_desc" }, card: StudioNode, extra: Partial<StudioNode> = {}): StudioNode => ({
    id: id(),
    type: "items",
    name: ctx.w(word),
    source: "showroom_cars",
    layout,
    query: { limit: query.limit, category_id: null, featured: query.featured ?? false, sort: query.sort ?? "newest", ids: [] },
    card,
    ...extra,
  });
  return { id, say, plain, icon, rule, fill, items };
}

/** The search line opening the cars (the cars screen has the filters). */
function searchLine(ctx: SectionContext, k: ShowroomInk, word: SectionWord, look: Partial<StudioNode>, tune: boolean): StudioNode {
  const { id, say, icon } = kit(ctx, k);
  return {
    id: id(),
    type: "row",
    name: ctx.w(word),
    cross: "center",
    gap: 10,
    height: 50,
    padding: pad(0, 14),
    action: CARS,
    ...look,
    children: [icon("search", 20, {}, true), say(word, { size: 14 }, { width: "fill", max_lines: 1 }, true), ...(tune ? [icon("tune", 20)] : [])],
  };
}

// ——— Diwan · the gazette ———

/** Diwan's three ways in, as underlined words: New, Used, For rent. */
function diwanWays(ctx: SectionContext): StudioNode {
  const k = DIWAN_INK;
  const { id, say } = kit(ctx, k);
  const way = (word: SectionWord, action: Action, open: boolean): StudioNode => ({
    id: id(),
    type: "column",
    name: ctx.w(word),
    gap: 6,
    cross: "center",
    action,
    children: [
      say(word, { size: 15, weight: open ? 700 : 500 }, {}, !open),
      { id: id(), type: "row", width: 28, height: 2, background: open ? k.accent : k.page, dark_background: open ? k.darkAccent : k.darkPage, children: [] },
    ],
  });
  return { id: id(), type: "row", gap: 26, align: "center", padding: sides(14, 20, 4, 20), children: [way("srNew", CARS, true), way("srUsed", CARS, false), way("srRent", RENT, false)] };
}

/** A part's head as Diwan sets it: the ink rule over it, the title in Amiri, a link at its end. */
function diwanHead(ctx: SectionContext, word: SectionWord, link: { word: SectionWord; action: Action } | null, top = 26): StudioNode[] {
  const k = DIWAN_INK;
  const { id, say, rule, fill } = kit(ctx, k);
  return [
    rule(1, true, sides(top, 20, 0, 20)),
    {
      id: id(),
      type: "row",
      cross: "center",
      padding: sides(10, 20, 10, 20),
      children: [
        say(word, { family: AMIRI, size: 22, weight: 700, line_height: 1.2 }),
        fill(),
        ...(link ? [say(link.word, { size: 13, weight: 600, underline: true }, { action: link.action }, false)] : []),
      ],
    },
  ];
}

/** The week's car: its photo across the page, the listing in claret capitals, the name and price in Amiri. */
function diwanCover(ctx: SectionContext): StudioNode {
  const k = DIWAN_INK;
  const { id, items } = kit(ctx, k);
  const card: StudioNode = {
    id: id(),
    type: "column",
    width: "fill",
    gap: 0,
    children: [
      { id: id(), type: "image", bind: "image", width: "fill", height: 230, fit: "cover", background: k.surface, dark_background: k.darkSurface },
      {
        id: id(),
        type: "column",
        gap: 4,
        padding: sides(14, 20, 4, 20),
        children: [
          { id: id(), type: "text", bind: "badge", color: k.accent, dark_color: k.darkAccent, font: { size: 11, weight: 700, letter_spacing: 1.6, uppercase: true } },
          { id: id(), type: "text", bind: "title", max_lines: 2, color: k.ink, dark_color: k.darkInk, font: { family: AMIRI, size: 26, weight: 700, line_height: 1.15 } },
          { id: id(), type: "text", bind: "subtitle", max_lines: 1, color: k.muted, dark_color: k.darkMuted, font: { size: 13 } },
          { id: id(), type: "text", bind: "price", max_lines: 1, color: k.ink, dark_color: k.darkInk, font: { family: AMIRI, size: 21, weight: 700 }, margin: sides(4, 0, 0, 0) },
        ],
      },
    ],
  };
  return items("srDwPicks", "list", { limit: 1, featured: true }, card);
}

/** The makes as underlined words on one line that scrolls. */
function diwanMakes(ctx: SectionContext): StudioNode {
  const k = DIWAN_INK;
  const { id, plain } = kit(ctx, k);
  return {
    id: id(),
    type: "row",
    name: ctx.w("srMakes"),
    gap: 22,
    scroll: true,
    padding: sides(0, 20, 4, 20),
    children: MAKES.map((make) => plain(make, { size: 14, weight: 500, underline: true }, { action: CARS, max_lines: 1 })),
  };
}

/** The cars just arrived: a small photo beside the name, the line and the price, ruled. */
function diwanArrivals(ctx: SectionContext): StudioNode {
  const k = DIWAN_INK;
  const { id, items } = kit(ctx, k);
  const card: StudioNode = {
    id: id(),
    type: "row",
    width: "fill",
    gap: 14,
    cross: "center",
    padding: pad(12, 0),
    background: k.page,
    dark_background: k.darkPage,
    children: [
      { id: id(), type: "image", bind: "image", width: 118, height: 82, fit: "cover", background: k.surface, dark_background: k.darkSurface },
      {
        id: id(),
        type: "column",
        width: "fill",
        gap: 3,
        children: [
          { id: id(), type: "text", bind: "title", max_lines: 2, color: k.ink, dark_color: k.darkInk, font: { family: AMIRI, size: 17, weight: 700, line_height: 1.2 } },
          { id: id(), type: "text", bind: "subtitle", max_lines: 1, color: k.muted, dark_color: k.darkMuted, font: { size: 12 } },
          { id: id(), type: "text", bind: "price", max_lines: 1, color: k.ink, dark_color: k.darkInk, font: { family: AMIRI, size: 16, weight: 700 } },
        ],
      },
    ],
  };
  return items("srArrivals", "list", { limit: 3 }, card, { gap: 1, margin: sides(0, 20, 0, 20), background: k.line, dark_background: k.darkLine });
}

/** Selling your car, renting by the day and the test drive, each under the ink rule. */
function diwanServices(ctx: SectionContext): StudioNode[] {
  const k = DIWAN_INK;
  const { id, say } = kit(ctx, k);
  const button = (word: SectionWord, action: Action, filled: boolean): StudioNode => ({
    id: id(),
    type: "button",
    text: ctx.w(word),
    width: "fill",
    height: 50,
    radius: 0,
    background: filled ? k.ink : k.page,
    dark_background: filled ? k.darkInk : k.darkPage,
    color: filled ? "#FFFFFF" : k.ink,
    dark_color: filled ? k.darkPage : k.darkInk,
    ...(filled ? {} : { border_color: k.ink, dark_border_color: k.darkInk, border_width: 1 }),
    font: { size: 15, weight: 600 },
    margin: sides(14, 0, 0, 0),
    action,
    motion: { press: "shrink" },
  });
  return [
    ...diwanHead(ctx, "srSell", null, 30),
    {
      id: id(),
      type: "column",
      name: ctx.w("srSellTitle"),
      gap: 6,
      padding: sides(0, 20, 0, 20),
      children: [say("srSellTitle", { family: AMIRI, size: 20, weight: 700, line_height: 1.25 }), say("srSellLine", { size: 14, line_height: 1.5 }, {}, true), button("srSellButton", SELL, true)],
    },
    ...diwanHead(ctx, "srRentTitle", null, 30),
    // The photo where the context draws the platform's pictures (none in a test's).
    ...pictured(showroomPhoto(ctx, "audi-allroad"), (url) => ({ id: id(), type: "image", name: ctx.w("srRentTitle"), image_url: url, width: "fill", height: 190, fit: "cover", action: RENT, background: k.surface, dark_background: k.darkSurface })),
    { id: id(), type: "column", gap: 0, padding: sides(12, 20, 0, 20), children: [say("srRentLine", { size: 14, line_height: 1.5 }, {}, true), button("srRentButton", RENT, false)] },
    ...diwanHead(ctx, "srDrive", { word: "srAllCars", action: CARS }, 30),
    { id: id(), type: "column", padding: sides(0, 20, 8, 20), children: [say("srDriveLine", { size: 14, line_height: 1.5 }, {}, true)] },
  ];
}

/** Diwan's home, as the board: the ways in, the week's car, the search, the makes, the arrivals, then the showroom's services. */
export function diwanHome(ctx: SectionContext): StudioPage {
  const k = DIWAN_INK;
  const { id } = kit(ctx, k);
  return {
    header: { type: "logo_center", buttons: ["menu", "notifications"], background: k.page, color: k.ink, dark_background: k.darkPage, dark_color: k.darkInk },
    background: k.page,
    dark_background: k.darkPage,
    body: {
      id: id(),
      type: "column",
      gap: 0,
      padding: sides(0, 0, 28, 0),
      children: [
        diwanWays(ctx),
        ...diwanHead(ctx, "srDwPicks", null, 14),
        diwanCover(ctx),
        searchLine(ctx, k, "srSearch", { margin: sides(22, 20, 0, 20), background: k.surface, dark_background: k.darkSurface, radius: 0 }, true),
        ...diwanHead(ctx, "srMakes", null),
        diwanMakes(ctx),
        ...diwanHead(ctx, "srArrivals", { word: "srSeeAll", action: CARS }),
        diwanArrivals(ctx),
        ...diwanServices(ctx),
      ],
    },
  };
}

// ——— Mizan · the telemetry ———

/** A Mizan cell: the surface, a 1px graphite line round it, 4px corners. */
function cell(k: ShowroomInk): Partial<StudioNode> {
  return { radius: 4, background: k.surface, dark_background: k.darkSurface, border_color: k.line, dark_border_color: k.darkLine, border_width: 1 };
}

/** Mizan's index: a small mono number and a label in condensed capitals. */
function mizanLabel(ctx: SectionContext, n: string, word: SectionWord, link: { word: SectionWord; action: Action } | null = null, top = 24): StudioNode {
  const k = MIZAN_INK;
  const { id, say, plain, fill } = kit(ctx, k);
  return {
    id: id(),
    type: "row",
    cross: "center",
    gap: 10,
    padding: sides(top, 16, 10, 16),
    children: [
      plain(n, { family: MONO, size: 12, weight: 500 }, { color: k.accent, dark_color: k.darkAccent }),
      say(word, { size: 13, weight: 700, letter_spacing: 1.4, uppercase: true }),
      fill(),
      ...(link ? [say(link.word, { size: 12, weight: 600, letter_spacing: 0.8, uppercase: true }, { action: link.action }, true)] : []),
    ],
  };
}

/** New, used and for rent as three cells, each with its icon. */
function mizanWays(ctx: SectionContext): StudioNode {
  const k = MIZAN_INK;
  const { id, say, icon } = kit(ctx, k);
  const way = (word: SectionWord, glyph: string, action: Action): StudioNode => ({
    id: id(),
    type: "column",
    name: ctx.w(word),
    width: "fill",
    gap: 10,
    padding: pad(14, 12),
    action,
    ...cell(k),
    children: [icon(glyph, 22, { color: k.accent, dark_color: k.darkAccent }), say(word, { size: 13, weight: 700, letter_spacing: 0.6, uppercase: true }, { max_lines: 1 })],
  });
  return { id: id(), type: "row", gap: 8, padding: sides(4, 16, 0, 16), children: [way("srNew", "new_releases", CARS), way("srUsed", "verified", CARS), way("srRent", "key", RENT)] };
}

/** The featured car: its photo in a cell, the make as a tag, the name, the specs on their own line, the price. */
function mizanFeatured(ctx: SectionContext): StudioNode {
  const k = MIZAN_INK;
  const { id, items } = kit(ctx, k);
  const card: StudioNode = {
    id: id(),
    type: "column",
    width: "fill",
    gap: 0,
    ...cell(k),
    children: [
      { id: id(), type: "image", bind: "image", width: "fill", height: 200, fit: "cover", corners: { top_start: 4, top_end: 4 }, background: k.line, dark_background: k.darkLine },
      {
        id: id(),
        type: "column",
        gap: 6,
        padding: pad(14, 14),
        children: [
          {
            id: id(),
            type: "row",
            gap: 8,
            cross: "center",
            children: [
              { id: id(), type: "text", bind: "tag", max_lines: 1, color: k.muted, dark_color: k.darkMuted, font: { size: 11, weight: 700, letter_spacing: 1.4, uppercase: true } },
              { id: id(), type: "text", bind: "badge", max_lines: 1, color: k.onAccent, dark_color: k.onAccent, background: k.accent, dark_background: k.darkAccent, radius: 2, padding: sides(2, 6, 2, 6), font: { size: 10.5, weight: 700, letter_spacing: 0.8, uppercase: true } },
            ],
          },
          { id: id(), type: "text", bind: "title", max_lines: 2, color: k.ink, dark_color: k.darkInk, font: { size: 22, weight: 700, line_height: 1.15 } },
          { id: id(), type: "text", bind: "subtitle", max_lines: 1, color: k.muted, dark_color: k.darkMuted, font: { size: 13 } },
          { id: id(), type: "row", width: "fill", height: 1, background: k.line, dark_background: k.darkLine, margin: sides(6, 0, 6, 0), children: [] },
          { id: id(), type: "text", bind: "line", max_lines: 1, color: k.ink, dark_color: k.darkInk, font: { size: 13, weight: 600, letter_spacing: 0.4 } },
          { id: id(), type: "text", bind: "price", max_lines: 1, color: k.ink, dark_color: k.darkInk, font: { size: 20, weight: 700 }, margin: sides(4, 0, 0, 0) },
        ],
      },
    ],
  };
  return items("srMzFeatured", "list", { limit: 1, featured: true }, card, { margin: sides(0, 16, 0, 16) });
}

/** The makes as a grid of cells, three across. */
function mizanMakes(ctx: SectionContext): StudioNode {
  const k = MIZAN_INK;
  const { id, plain, icon } = kit(ctx, k);
  return {
    id: id(),
    type: "grid",
    name: ctx.w("srMakes"),
    columns: 3,
    gap: 8,
    padding: sides(0, 16, 0, 16),
    children: MAKES.map((make) => ({
      id: id(),
      type: "row",
      cross: "center",
      gap: 4,
      height: 46,
      padding: pad(0, 10),
      action: CARS,
      ...cell(k),
      children: [plain(make, { size: 12.5, weight: 600 }, { width: "fill", max_lines: 1 }), icon("chevron_right", 16, { mirror: true }, true)],
    })),
  };
}

/** The cars just arrived: rows in cells, the price on its own line. */
function mizanArrivals(ctx: SectionContext): StudioNode {
  const k = MIZAN_INK;
  const { id, items } = kit(ctx, k);
  const card: StudioNode = {
    id: id(),
    type: "row",
    width: "fill",
    gap: 12,
    cross: "center",
    padding: pad(10, 10),
    ...cell(k),
    children: [
      { id: id(), type: "image", bind: "image", width: 104, height: 72, radius: 2, fit: "cover", background: k.line, dark_background: k.darkLine },
      {
        id: id(),
        type: "column",
        width: "fill",
        gap: 3,
        children: [
          { id: id(), type: "text", bind: "title", max_lines: 1, color: k.ink, dark_color: k.darkInk, font: { size: 15, weight: 700 } },
          { id: id(), type: "text", bind: "subtitle", max_lines: 1, color: k.muted, dark_color: k.darkMuted, font: { size: 12 } },
          { id: id(), type: "text", bind: "price", max_lines: 1, color: k.ink, dark_color: k.darkInk, font: { size: 15, weight: 700 } },
        ],
      },
    ],
  };
  return items("srArrivals", "list", { limit: 3 }, card, { gap: 8, margin: sides(0, 16, 0, 16) });
}

/** Renting and selling side by side, then the test drive across. */
function mizanServices(ctx: SectionContext): StudioNode[] {
  const k = MIZAN_INK;
  const { id, say, icon, fill } = kit(ctx, k);
  const tile = (word: SectionWord, line: SectionWord, glyph: string, action: Action): StudioNode => ({
    id: id(),
    type: "column",
    name: ctx.w(word),
    width: "fill",
    gap: 8,
    padding: pad(14, 14),
    action,
    ...cell(k),
    children: [
      { id: id(), type: "row", cross: "center", children: [icon(glyph, 22, { color: k.accent, dark_color: k.darkAccent }), fill(), icon("arrow_outward", 18, { mirror: true }, true)] },
      say(word, { size: 14, weight: 700, letter_spacing: 0.4, uppercase: true }, { max_lines: 2 }),
      say(line, { size: 12, line_height: 1.45 }, { max_lines: 4 }, true),
    ],
  });
  return [
    mizanLabel(ctx, "04", "srRentButton"),
    { id: id(), type: "row", gap: 8, padding: sides(0, 16, 0, 16), children: [tile("srMzRentShort", "srRentLine", "event_available", RENT), tile("srMzSellShort", "srSellTitle", "sell", SELL)] },
    {
      id: id(),
      type: "button",
      text: ctx.w("srDrive"),
      width: "fill",
      height: 48,
      radius: 4,
      background: k.accent,
      dark_background: k.darkAccent,
      color: k.onAccent,
      dark_color: k.onAccent,
      icon: "event_available",
      font: { size: 14, weight: 700, letter_spacing: 0.6, uppercase: true },
      margin: sides(16, 16, 0, 16),
      action: CARS,
      motion: { press: "shrink" },
    },
    say("srDriveLine", { size: 12, line_height: 1.45 }, { margin: sides(8, 16, 0, 16), text_align: "center" }, true),
  ];
}

/** Mizan's home, as the board: the ways in, the search, the featured car and its specs, the makes, the arrivals, renting, selling and the test drive. */
export function mizanHome(ctx: SectionContext): StudioPage {
  const k = MIZAN_INK;
  const { id } = kit(ctx, k);
  return {
    header: { type: "logo_actions", buttons: ["menu", "notifications", "account"], background: k.page, color: k.ink, dark_background: k.darkPage, dark_color: k.darkInk },
    background: k.page,
    dark_background: k.darkPage,
    body: {
      id: id(),
      type: "column",
      gap: 0,
      padding: sides(0, 0, 28, 0),
      children: [
        mizanLabel(ctx, "00", "srMzStock", null, 8),
        mizanWays(ctx),
        searchLine(ctx, k, "srMzSearch", { margin: sides(12, 16, 0, 16), ...cell(k) }, true),
        mizanLabel(ctx, "01", "srMzFeatured", { word: "srSeeAll", action: CARS }),
        mizanFeatured(ctx),
        mizanLabel(ctx, "02", "srMakes"),
        mizanMakes(ctx),
        mizanLabel(ctx, "03", "srArrivals", { word: "srSeeAll", action: CARS }),
        mizanArrivals(ctx),
        ...mizanServices(ctx),
      ],
    },
  };
}

// ——— Layan · the salon ———

/** The salon's soft card: white on the sand, round corners, the faintest shadow. */
function soft(k: ShowroomInk, radius = 24): Partial<StudioNode> {
  return { radius, background: k.surface, dark_background: k.darkSurface, shadow: "soft" };
}

/** New, used and for rent as a segmented pill. */
function layanWays(ctx: SectionContext): StudioNode {
  const k = LAYAN_INK;
  const { id, say } = kit(ctx, k);
  const seg = (word: SectionWord, action: Action, open: boolean): StudioNode => ({
    id: id(),
    type: "row",
    name: ctx.w(word),
    width: "fill",
    height: 40,
    radius: 20,
    align: "center",
    cross: "center",
    action,
    ...(open ? { background: k.ink, dark_background: k.darkInk } : {}),
    children: [say(word, { size: 14, weight: 600 }, open ? { color: "#FFFFFF", dark_color: k.darkPage, max_lines: 1 } : { max_lines: 1 }, !open)],
  });
  return { id: id(), type: "row", gap: 4, padding: pad(4, 4), margin: sides(6, 18, 0, 18), ...soft(k, 24), children: [seg("srNew", CARS, true), seg("srUsed", CARS, false), seg("srRent", RENT, false)] };
}

/** A heading on the sand, a quiet link at its end. */
function layanHead(ctx: SectionContext, word: SectionWord, link: { word: SectionWord; action: Action } | null): StudioNode {
  const k = LAYAN_INK;
  const { id, say, fill } = kit(ctx, k);
  return {
    id: id(),
    type: "row",
    cross: "center",
    padding: sides(26, 20, 12, 20),
    children: [say(word, { size: 20, weight: 600, letter_spacing: -0.3 }), fill(), ...(link ? [say(link.word, { size: 13, weight: 600 }, { action: link.action, color: k.accent, dark_color: k.darkAccent })] : [])],
  };
}

/** The car chosen for you: a tall photo card, the name and price on a white sheet over its foot. */
function layanChosen(ctx: SectionContext): StudioNode {
  const k = LAYAN_INK;
  const { id, items } = kit(ctx, k);
  const card: StudioNode = {
    id: id(),
    type: "column",
    width: "fill",
    gap: 0,
    ...soft(k, 28),
    children: [
      { id: id(), type: "image", bind: "image", width: "fill", height: 220, fit: "cover", corners: { top_start: 28, top_end: 28 }, background: k.line, dark_background: k.darkLine },
      {
        id: id(),
        type: "row",
        cross: "center",
        gap: 12,
        padding: pad(16, 18),
        children: [
          {
            id: id(),
            type: "column",
            width: "fill",
            gap: 3,
            children: [
              { id: id(), type: "text", bind: "title", max_lines: 1, color: k.ink, dark_color: k.darkInk, font: { size: 18, weight: 600 } },
              { id: id(), type: "text", bind: "subtitle", max_lines: 1, color: k.muted, dark_color: k.darkMuted, font: { size: 13 } },
              { id: id(), type: "text", bind: "price", max_lines: 1, color: k.ink, dark_color: k.darkInk, font: { size: 16, weight: 700 }, margin: sides(4, 0, 0, 0) },
            ],
          },
          { id: id(), type: "row", width: 44, height: 44, radius: 22, align: "center", cross: "center", self_align: "center", background: k.accent, dark_background: k.darkAccent, children: [{ id: id(), type: "icon", icon: "arrow_forward", mirror: true, icon_size: 20, color: "#FFFFFF", dark_color: "#12181C" }] },
        ],
      },
    ],
  };
  return items("srLyForYou", "list", { limit: 1, featured: true }, card, { margin: sides(0, 18, 0, 18) });
}

/** The makes as soft pills that scroll. */
function layanMakes(ctx: SectionContext): StudioNode {
  const k = LAYAN_INK;
  const { id, plain } = kit(ctx, k);
  return {
    id: id(),
    type: "row",
    name: ctx.w("srMakes"),
    gap: 8,
    scroll: true,
    padding: sides(0, 18, 4, 18),
    children: MAKES.map((make) => ({ id: id(), type: "row" as const, height: 38, radius: 19, cross: "center" as const, padding: pad(0, 16), action: CARS, background: k.surface, dark_background: k.darkSurface, children: [plain(make, { size: 13, weight: 500 }, { max_lines: 1 })] })),
  };
}

/** The cars just arrived, across: rounded photo cards. */
function layanArrivals(ctx: SectionContext): StudioNode {
  const k = LAYAN_INK;
  const { id, items } = kit(ctx, k);
  const card: StudioNode = {
    id: id(),
    type: "column",
    width: 200,
    gap: 0,
    ...soft(k, 22),
    children: [
      { id: id(), type: "image", bind: "image", width: 200, height: 130, fit: "cover", corners: { top_start: 22, top_end: 22 }, background: k.line, dark_background: k.darkLine },
      {
        id: id(),
        type: "column",
        gap: 2,
        padding: sides(10, 14, 14, 14),
        children: [
          { id: id(), type: "text", bind: "title", max_lines: 1, color: k.ink, dark_color: k.darkInk, font: { size: 15, weight: 600 } },
          { id: id(), type: "text", bind: "subtitle", max_lines: 1, color: k.muted, dark_color: k.darkMuted, font: { size: 12 } },
          { id: id(), type: "text", bind: "price", max_lines: 1, color: k.accent, dark_color: k.darkAccent, font: { size: 14, weight: 700 }, margin: sides(4, 0, 0, 0) },
        ],
      },
    ],
  };
  return items("srArrivals", "carousel", { limit: 6 }, card, { gap: 12, padding: sides(0, 18, 4, 18) });
}

/** Selling, renting and the test drive as soft cards. */
function layanServices(ctx: SectionContext): StudioNode[] {
  const k = LAYAN_INK;
  const { id, say, icon } = kit(ctx, k);
  const pill = (word: SectionWord, action: Action, filled: boolean): StudioNode => ({
    id: id(),
    type: "button",
    text: ctx.w(word),
    width: "hug",
    height: 44,
    radius: 22,
    padding: pad(0, 20),
    background: filled ? k.ink : k.surface,
    dark_background: filled ? k.darkInk : k.darkSurface,
    color: filled ? "#FFFFFF" : k.ink,
    dark_color: filled ? k.darkPage : k.darkInk,
    ...(filled ? {} : { border_color: k.line, dark_border_color: k.darkLine, border_width: 1 }),
    font: { size: 14, weight: 600 },
    margin: sides(10, 0, 0, 0),
    action,
    motion: { press: "shrink" },
  });
  return [
    {
      id: id(),
      type: "column",
      name: ctx.w("srLySellTitle"),
      gap: 6,
      padding: pad(20, 20),
      margin: sides(26, 18, 0, 18),
      ...soft(k, 28),
      children: [icon("sell", 24, { color: k.accent, dark_color: k.darkAccent }), say("srLySellTitle", { size: 18, weight: 600, line_height: 1.3 }), say("srSellLine", { size: 13, line_height: 1.5 }, {}, true), pill("srSellButton", SELL, true)],
    },
    {
      id: id(),
      type: "column",
      name: ctx.w("srLyRentTitle"),
      gap: 0,
      margin: sides(12, 18, 0, 18),
      ...soft(k, 28),
      children: [
        ...pictured(showroomPhoto(ctx, "interior-day"), (url) => ({ id: id(), type: "image", image_url: url, width: "fill", height: 150, fit: "cover", corners: { top_start: 28, top_end: 28 }, background: k.line, dark_background: k.darkLine })),
        { id: id(), type: "column", gap: 6, padding: sides(16, 20, 20, 20), children: [say("srLyRentTitle", { size: 18, weight: 600 }), say("srRentLine", { size: 13, line_height: 1.5 }, {}, true), pill("srRentButton", RENT, false)] },
      ],
    },
    {
      id: id(),
      type: "row",
      name: ctx.w("srDrive"),
      cross: "center",
      gap: 14,
      padding: pad(16, 18),
      margin: sides(12, 18, 0, 18),
      action: CARS,
      ...soft(k, 24),
      children: [
        { id: id(), type: "row", width: 44, height: 44, radius: 22, align: "center", cross: "center", self_align: "center", background: k.page, dark_background: k.darkPage, children: [icon("directions_car", 22, { color: k.accent, dark_color: k.darkAccent })] },
        { id: id(), type: "column", width: "fill", gap: 2, children: [say("srDrive", { size: 15, weight: 600 }), say("srDriveLine", { size: 12, line_height: 1.45 }, { max_lines: 3 }, true)] },
      ],
    },
  ];
}

/** Layan's home, as the board: the evening's greeting and line, the ways in, the search, the car chosen for you, the makes, the arrivals, then the showroom's services. */
export function layanHome(ctx: SectionContext): StudioPage {
  const k = LAYAN_INK;
  const { id } = kit(ctx, k);
  return {
    header: { type: "greeting", title: ctx.w("srLyLine"), buttons: ["notifications", "account"], background: k.page, color: k.ink, dark_background: k.darkPage, dark_color: k.darkInk },
    background: k.page,
    dark_background: k.darkPage,
    body: {
      id: id(),
      type: "column",
      gap: 0,
      padding: sides(0, 0, 32, 0),
      children: [
        layanWays(ctx),
        searchLine(ctx, k, "srLySearch", { margin: sides(12, 18, 0, 18), ...soft(k, 25) }, true),
        layanHead(ctx, "srLyForYou", null),
        layanChosen(ctx),
        layanHead(ctx, "srMakes", null),
        layanMakes(ctx),
        layanHead(ctx, "srArrivals", { word: "srSeeAll", action: CARS }),
        layanArrivals(ctx),
        ...layanServices(ctx),
      ],
    },
  };
}

// ——— The whole project ———

/** The pages after the home on the template's ground, their header in its colours. */
export function pageOn(k: ShowroomInk): (slug: string, page: StudioPage) => StudioPage {
  return (_slug, page) => ({ ...page, background: k.page, dark_background: k.darkPage });
}

export function pageHeader(k: ShowroomInk): Pick<StudioHeader, "background" | "color" | "dark_background" | "dark_color"> {
  return { background: k.page, color: k.ink, dark_background: k.darkPage, dark_color: k.darkInk };
}

/** The kind's tabs (Home, Cars, Saved, Bookings, Account) with the template's icons. */
export function showroomTabs(icons: Partial<Record<string, string>>): (tabs: readonly LayoutTab[]) => LayoutTab[] {
  return (tabs) => structuredClone([...tabs]).map((t) => (icons[t.id] ? { ...t, icon: icons[t.id]! } : t));
}

/** The sign-in and launch screens: the template's photo and words, its mark while the app has no icon of its own. */
export function showroomScreens(options: {
  /** The template's mark (public/showroom-photos/mark-*.png), its launch screen's until the app has its own icon. */
  mark: string;
  k: ShowroomInk;
  photo: ShowroomPhoto;
  style: "photo" | "card" | "minimal" | "premium";
  title: Texts;
  subtitle: Texts;
  launch: { look: "editorial" | "monogram" | "signature"; background: string; text: string; dark: string | null };
  system: "large" | "glass" | "brand";
}): (platform: string) => StudioScreens {
  return (platform) => {
    const base = platform.replace(/\/+$/, "");
    return {
      sign_in: { style: options.style, image_url: `${base}/showroom-photos/${options.photo}.jpg`, title: { ...options.title }, subtitle: { ...options.subtitle }, show_logo: true },
      launch: {
        look: options.launch.look,
        background: { type: "color", color: options.launch.background, from: null, to: null, direction: "vertical", image_url: null, overlay: null, text_color: options.launch.text },
        background_dark: options.launch.dark ? { type: "color", color: options.launch.dark, from: null, to: null, direction: "vertical", image_url: null, overlay: null, text_color: options.k.darkInk } : null,
        // The app's icon; until it has one, the template's mark.
        logo: "icon",
        logo_url: `${base}${options.mark}`,
        logo_size: "l",
        logo_shape: "rounded",
        title: {},
        subtitle: { ...options.subtitle },
        loader: "bar",
        theme: "system",
        main_color: options.k.ink,
        second_color: options.k.accent,
      },
      system: { look: options.system },
    };
  };
}

export const DIWAN_PROJECT: TemplateProject = {
  primary: DIWAN_INK.ink,
  // The ledger: flat on white, a hairline over it, the short claret line over the open tab.
  tab_bar: { design: "ledger", radius: 0, margin: 0, labels: "always", background: DIWAN_INK.page, dark_background: DIWAN_INK.darkPage, active: DIWAN_INK.ink, dark_active: DIWAN_INK.darkInk, inactive: DIWAN_INK.muted, dark_inactive: DIWAN_INK.darkMuted, indicator: DIWAN_INK.accent, dark_indicator: DIWAN_INK.darkAccent },
  page_header: pageHeader(DIWAN_INK),
  bare_tab_pages: false,
  appearance: { template: "minimal", secondary_color: DIWAN_INK.accent, font: "DM Sans", font_family: "IBM Plex Sans", arabic_font: "IBM Plex Sans Arabic", corners: "sharp", cards: "outlined", dark_background: DIWAN_INK.darkPage, dark_surface: DIWAN_INK.darkSurface, light_background: DIWAN_INK.page, light_surface: DIWAN_INK.surface, light_link: DIWAN_INK.accent },
  tabs: showroomTabs({ cars: "directions_car", saved: "bookmark", bookings: "event_available" }),
  tab_page: pageOn(DIWAN_INK),
  screens: showroomScreens({
    mark: SHOWROOM_MARKS.showroom_diwan,
    k: DIWAN_INK,
    photo: "showroom-hall",
    style: "card",
    title: { en: "Welcome to the showroom.", ar: "أهلاً بك في المعرض.", tr: "Galeriye hoş geldin." },
    subtitle: { en: "New, used and for rent, chosen with care.", ar: "جديدة ومستعملة وللإيجار، مختارة بعناية.", tr: "Sıfır, ikinci el ve kiralık; özenle seçildi." },
    launch: { look: "editorial", background: DIWAN_INK.page, text: DIWAN_INK.ink, dark: DIWAN_INK.darkPage },
    system: "large",
  }),
};

export const MIZAN_PROJECT: TemplateProject = {
  primary: MIZAN_INK.accent,
  // Flat on the graphite, a line over the open tab in the signal red.
  tab_bar: { design: "line", radius: 0, margin: 0, labels: "always", background: MIZAN_INK.surface, dark_background: MIZAN_INK.darkSurface, active: MIZAN_INK.accent, dark_active: MIZAN_INK.darkAccent, inactive: MIZAN_INK.muted, dark_inactive: MIZAN_INK.darkMuted },
  page_header: pageHeader(MIZAN_INK),
  bare_tab_pages: false,
  // Graphite by design: it opens at night (the owner, or the person, can change it).
  appearance: { template: "minimal", theme_mode: "dark", secondary_color: MIZAN_INK.ink, font: "DM Sans", font_family: "IBM Plex Sans Condensed", arabic_font: "IBM Plex Sans Arabic", corners: "soft", cards: "outlined", dark_background: MIZAN_INK.darkPage, dark_surface: MIZAN_INK.darkSurface, light_background: MIZAN_INK.page, light_surface: MIZAN_INK.surface, light_link: MIZAN_INK.accent },
  tabs: showroomTabs({ home: "dashboard", cars: "directions_car", saved: "bookmark", bookings: "event_available" }),
  tab_page: pageOn(MIZAN_INK),
  screens: showroomScreens({
    mark: SHOWROOM_MARKS.showroom_mizan,
    k: MIZAN_INK,
    photo: "camaro",
    style: "photo",
    title: { en: "Sign in.", ar: "تسجيل الدخول.", tr: "Giriş yap." },
    subtitle: { en: "Your saved cars, test drives and rentals in one place.", ar: "سياراتك المحفوظة وتجارب القيادة والإيجارات في مكان واحد.", tr: "Kaydettiğin araçlar, test sürüşleri ve kiralamalar tek yerde." },
    launch: { look: "monogram", background: MIZAN_INK.darkPage, text: MIZAN_INK.darkInk, dark: null },
    system: "glass",
  }),
};

export const LAYAN_PROJECT: TemplateProject = {
  primary: LAYAN_INK.accent,
  // A floating white bar, the open tab an espresso pill with its name.
  tab_bar: { design: "float", radius: 28, margin: 14, labels: "active", background: LAYAN_INK.surface, dark_background: LAYAN_INK.darkSurface, active: LAYAN_INK.ink, dark_active: LAYAN_INK.darkInk, inactive: LAYAN_INK.muted, dark_inactive: LAYAN_INK.darkMuted },
  page_header: pageHeader(LAYAN_INK),
  bare_tab_pages: false,
  appearance: { template: "minimal", secondary_color: LAYAN_INK.ink, font: "DM Sans", font_family: "Alexandria", arabic_font: "Alexandria", corners: "round", cards: "flat", dark_background: LAYAN_INK.darkPage, dark_surface: LAYAN_INK.darkSurface, light_background: LAYAN_INK.page, light_surface: LAYAN_INK.surface, light_link: LAYAN_INK.accent },
  tabs: showroomTabs({ cars: "directions_car", saved: "favorite", bookings: "calendar_month" }),
  tab_page: pageOn(LAYAN_INK),
  screens: showroomScreens({
    mark: SHOWROOM_MARKS.showroom_layan,
    k: LAYAN_INK,
    photo: "porsche-964",
    style: "premium",
    title: { en: "Good to see you.", ar: "سعداء برؤيتك.", tr: "Seni görmek güzel." },
    subtitle: { en: "Sign in to save cars and book a test drive.", ar: "سجّل الدخول لتحفظ السيارات وتحجز تجربة قيادة.", tr: "Araçları kaydetmek ve test sürüşü ayırtmak için giriş yap." },
    launch: { look: "signature", background: LAYAN_INK.page, text: LAYAN_INK.ink, dark: LAYAN_INK.darkPage },
    system: "brand",
  }),
};

const HOMES: Record<ShowroomTemplateId, { icon: string; project: TemplateProject; home: (ctx: SectionContext) => StudioPage }> = {
  showroom_diwan: { icon: "auto_stories", project: DIWAN_PROJECT, home: diwanHome },
  showroom_mizan: { icon: "event_available", project: MIZAN_PROJECT, home: mizanHome },
  showroom_layan: { icon: "spa", project: LAYAN_PROJECT, home: layanHome },
};

/**
 * The three as templates of the car showroom (lib/studio/sections.ts
 * TEMPLATES), Diwan first: each the whole project, its home in the
 * dashboard's language with Studio's others as translations.
 */
export function showroomTemplates(): TemplateInfo[] {
  return SHOWROOM_TEMPLATE_IDS.map((id) => ({
    id,
    icon: HOMES[id].icon,
    fits: { types: ["car_showroom"] },
    recommended: true,
    project: HOMES[id].project,
    make: (ctx: SectionContext) => {
      const { ctx: words, page } = translating(ctx);
      return page(HOMES[id].home(words));
    },
  }));
}
