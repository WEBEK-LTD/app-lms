import type { Action, StudioNode, StudioPage, StudioScrim, StudioSides } from "../pages/types";
import type { TemplateProject } from "./academy";
import { translating } from "./demo-templates";
import type { SectionContext, SectionWord, TemplateInfo } from "./sections";
import { kit, MAKES, pageHeader, pageOn, pictured, showroomPhoto, showroomScreens, showroomTabs, type ShowroomInk, type ShowroomPhoto, type ShowroomTemplateId } from "./showroom-templates";

/**
 * 266 The car showroom, premium: two templates beside Diwan, Mizan and
 * Layan (which stay as they are), each the whole project and each opening
 * on a different car, made only of Studio's elements so every part is the
 * owner's to change.
 *
 * Majd (مجد), the night gallery: it opens at night, near black and bone
 * with one champagne line. A full-bleed cover under the status bar (the
 * 911 in the rain, growing slowly), the app's name over it, the kicker,
 * the headline in Cormorant Garamond and New, Used and For rent hanging
 * over its foot; the collection as tall photo cards (the dearest first),
 * the makes running by in italic, what just arrived on hairlines, the cars
 * by the day, selling your car and the showroom itself on a cover that
 * grows. A floating bar, the open tab in champagne.
 *
 * Raya (راية), the bold day: porcelain and ink with one signal orange,
 * Archivo at its heaviest. The headline large over New, Used and For rent
 * as chips, a card carousel of three covers that turns by itself (the M4,
 * the Defender, the W108, the next one peeking), the test drive, renting
 * and selling as tiles, the cars just arrived, the makes as a grid, renting
 * on an ink band, selling on the orange, a tilted band of words running
 * and the test drive to close. A dark island bar.
 *
 * Motion, tasteful: the sections rise into view once (the premium
 * entrance, `slide_up` over half a second), the covers grow slowly (Ken
 * Burns), Raya's covers turn by themselves and the tickers run; buttons
 * shrink a little when pressed. Every list is the showroom's own cars
 * (`showroom_cars`): the collection by price (the dearest first), what
 * just arrived (the featured first), the cars by the day (cheapest first:
 * the rentals' daily prices). The photos are the platform's
 * (public/showroom-photos, CC0 1.0, credited). Material Symbols Rounded
 * only; flat colours, no gradient.
 */

export const SHOWROOM_PREMIUM_IDS = ["showroom_majd", "showroom_raya"] as const;
export type ShowroomPremiumId = (typeof SHOWROOM_PREMIUM_IDS)[number];

/** Their launch screens' marks until the app has its own icon (public/showroom-photos/mark-*.png). */
export const SHOWROOM_PREMIUM_MARKS: Record<ShowroomPremiumId, string> = {
  showroom_majd: "/showroom-photos/mark-majd.png",
  showroom_raya: "/showroom-photos/mark-raya.png",
};

/**
 * 266 The showroom each template is shown as on the website (its pictures,
 * mobile/test/support/showroom/<template>.json, and the story page), so the
 * five do not all carry one name. Only the pictures use them: a customer's
 * app always shows the customer's own showroom name.
 */
export const SHOWROOM_SHOWCASE_NAMES: Record<ShowroomTemplateId | ShowroomPremiumId, Record<"en" | "ar" | "tr", string>> = {
  showroom_diwan: { en: "Diwan Motors", ar: "ديوان موتورز", tr: "Diwan Motors" },
  showroom_mizan: { en: "Mizan Auto", ar: "ميزان أوتو", tr: "Mizan Oto" },
  showroom_layan: { en: "Layan Cars", ar: "ليان كارز", tr: "Layan Cars" },
  showroom_majd: { en: "Majd Motors", ar: "مجد موتورز", tr: "Majd Motors" },
  showroom_raya: { en: "Raya Auto", ar: "راية أوتو", tr: "Raya Oto" },
};

/** Majd: bone and bronze by day; by night (as it opens) near black, bone and champagne. */
export const MAJD_INK: ShowroomInk = {
  page: "#F4F1EB",
  darkPage: "#0B0A09",
  surface: "#FFFFFF",
  darkSurface: "#161411",
  line: "#E2DCD1",
  darkLine: "#2A2621",
  ink: "#15120F",
  darkInk: "#F1ECE3",
  muted: "#6E675D",
  darkMuted: "#9A9286",
  accent: "#8C6A32",
  darkAccent: "#C8A96A",
  onAccent: "#FFFFFF",
};

/** Raya: porcelain, ink and signal orange; by night graphite with the same orange. */
export const RAYA_INK: ShowroomInk = {
  page: "#F2F2EF",
  darkPage: "#0E0F10",
  surface: "#FFFFFF",
  darkSurface: "#18191B",
  line: "#E0E0DB",
  darkLine: "#2C2D30",
  ink: "#0D0D0D",
  darkInk: "#F2F2EF",
  muted: "#66665F",
  darkMuted: "#9B9B95",
  accent: "#FF5A1F",
  darkAccent: "#FF6B33",
  onAccent: "#0D0D0D",
};

/** Majd's display face (titles, names, the makes) over the app's Manrope. */
const CORMORANT = "Cormorant Garamond";
/** Raya's: Archivo at its heaviest, the app's face too. */
const ARCHIVO = "Archivo";
/** The shade over Majd's photos: the night's own, never pure black. */
const NIGHT = "#070605";
/** The shade over Raya's covers. */
const SOOT = "#0A0A0A";
const WHITE = "#FFFFFF";

const sides = (top: number, end: number, bottom: number, start: number): StudioSides => ({ top, end, bottom, start });
const screen = (name: NonNullable<Action["screen"]>): Action => ({ type: "screen", screen: name });
const CARS = screen("showroom_cars");
const RENT = screen("showroom_rent");
const SELL = screen("showroom_sell");

/** The premium entrance: rising into view once, a little later for what follows. */
const rise = (delay = 0): StudioNode["motion"] => ({ enter: "slide_up", duration_ms: 520, ...(delay ? { delay_ms: delay } : {}) });
const fade = (delay = 0): StudioNode["motion"] => ({ enter: "fade", duration_ms: 700, ...(delay ? { delay_ms: delay } : {}) });
const press: StudioNode["motion"] = { press: "shrink" };

/** A cover's photo, or none where the context draws no pictures. */
const photoOf = (ctx: SectionContext, name: ShowroomPhoto): string | null => showroomPhoto(ctx, name);

// ——— Majd · the night gallery ———

/** A section's head: a short champagne line and the kicker in spaced capitals, the title in Cormorant under it, a quiet link at its end. */
function majdHead(ctx: SectionContext, kicker: SectionWord, title: SectionWord, link: { word: SectionWord; action: Action } | null, top = 40): StudioNode {
  const k = MAJD_INK;
  const { id, say, fill } = kit(ctx, k);
  return {
    id: id(),
    type: "column",
    name: ctx.w(title),
    gap: 8,
    padding: sides(top, 20, 16, 20),
    motion: rise(),
    children: [
      {
        id: id(),
        type: "row",
        gap: 10,
        cross: "center",
        children: [
          { id: id(), type: "row", width: 18, height: 1, background: k.accent, dark_background: k.darkAccent, children: [] },
          say(kicker, { size: 11, weight: 700, letter_spacing: 2.4, uppercase: true }, { color: k.accent, dark_color: k.darkAccent, max_lines: 1 }),
          fill(),
          ...(link ? [say(link.word, { size: 12.5, weight: 600, letter_spacing: 0.4 }, { action: link.action, max_lines: 1 }, true)] : []),
        ],
      },
      say(title, { family: CORMORANT, size: 34, weight: 600, line_height: 1.02, letter_spacing: -0.4 }, { max_lines: 2 }),
    ],
  };
}

/** New, Used and For rent: a dark capsule, the open one in champagne. */
function majdWays(ctx: SectionContext): StudioNode {
  const k = MAJD_INK;
  const { id, say } = kit(ctx, k);
  const way = (word: SectionWord, action: Action, open: boolean): StudioNode => ({
    id: id(),
    type: "row",
    name: ctx.w(word),
    width: "fill",
    height: 46,
    radius: 23,
    align: "center",
    cross: "center",
    action,
    ...(open ? { background: k.ink, dark_background: k.darkAccent } : {}),
    children: [say(word, { size: 14, weight: 700, letter_spacing: 0.3 }, open ? { color: WHITE, dark_color: NIGHT, max_lines: 1 } : { max_lines: 1 }, !open)],
  });
  return {
    id: id(),
    type: "row",
    name: ctx.w("srNew"),
    gap: 4,
    padding: sides(5, 5, 5, 5),
    margin: sides(0, 16, 0, 16),
    radius: 28,
    background: k.surface,
    dark_background: k.darkSurface,
    border_color: k.line,
    dark_border_color: k.darkLine,
    border_width: 1,
    shadow: "medium",
    motion: rise(380),
    children: [way("srNew", CARS, true), way("srUsed", CARS, false), way("srRent", RENT, false)],
  };
}

/** The cover: the 911 in the rain full bleed under the night's shade (growing slowly), the kicker, the headline, the line, Explore, and the ways in hanging over its foot. */
function majdCover(ctx: SectionContext): StudioNode {
  const k = MAJD_INK;
  const { id, say } = kit(ctx, k);
  const scrim: StudioScrim = { color: NIGHT, from: 0.5, middle: 0.3, at: 36, to: 0.95 };
  return {
    id: id(),
    type: "photo_hero",
    name: ctx.w("srMjHeadline"),
    image_url: photoOf(ctx, "porsche-rain"),
    height: 620,
    background: NIGHT,
    dark_background: NIGHT,
    scrim,
    ken_burns: true,
    align: "end",
    padding: sides(0, 22, 58, 22),
    overlap: 28,
    action: CARS,
    children: [
      {
        id: id(),
        type: "row",
        gap: 10,
        cross: "center",
        motion: fade(),
        children: [
          { id: id(), type: "row", width: 22, height: 1, background: MAJD_INK.darkAccent, dark_background: MAJD_INK.darkAccent, children: [] },
          say("srMjKicker", { size: 11, weight: 700, letter_spacing: 2.6, uppercase: true }, { color: MAJD_INK.darkAccent, dark_color: MAJD_INK.darkAccent, max_lines: 1 }),
        ],
      },
      say("srMjHeadline", { family: CORMORANT, size: 50, weight: 600, line_height: 0.98, letter_spacing: -0.8 }, { color: WHITE, dark_color: WHITE, max_lines: 3, margin: sides(14, 0, 0, 0), motion: rise(120) }),
      say("srMjLine", { size: 14.5, line_height: 1.45 }, { color: WHITE, dark_color: WHITE, opacity: 0.8, max_lines: 3, margin: sides(12, 0, 0, 0), motion: rise(220) }),
      {
        id: id(),
        type: "button",
        name: ctx.w("srMjCta"),
        text: ctx.w("srMjCta"),
        icon: "arrow_forward",
        icon_position: "end",
        width: "hug",
        height: 48,
        radius: 24,
        padding: sides(0, 22, 0, 22),
        self_align: "start",
        background: MAJD_INK.darkAccent,
        dark_background: MAJD_INK.darkAccent,
        color: NIGHT,
        dark_color: NIGHT,
        font: { size: 14.5, weight: 700, letter_spacing: 0.2 },
        margin: sides(20, 0, 0, 0),
        action: CARS,
        motion: { ...rise(300), ...press },
      },
      majdWays(ctx),
    ],
  };
}

/** The collection: tall photo cards, the dearest first, the make in champagne capitals, the name in Cormorant and the price over the photo's foot. */
function majdCollection(ctx: SectionContext): StudioNode {
  const k = MAJD_INK;
  const { id, items } = kit(ctx, k);
  const card: StudioNode = {
    id: id(),
    type: "stack",
    width: 264,
    height: 356,
    children: [
      { id: id(), type: "image", bind: "image", width: 264, height: 356, radius: 20, fit: "cover", background: k.darkSurface, dark_background: k.darkSurface, scrim: { color: NIGHT, from: 0.12, middle: 0.4, at: 40, to: 0.96 } },
      {
        id: id(),
        type: "column",
        width: "fill",
        gap: 4,
        padding: sides(0, 18, 18, 18),
        place: { x: 50, y: 100 },
        children: [
          { id: id(), type: "text", bind: "tag", max_lines: 1, color: k.darkAccent, dark_color: k.darkAccent, font: { size: 11, weight: 800, letter_spacing: 2, uppercase: true } },
          { id: id(), type: "text", bind: "title", max_lines: 2, color: WHITE, dark_color: WHITE, font: { family: CORMORANT, size: 26, weight: 600, line_height: 1.02 } },
          { id: id(), type: "text", bind: "subtitle", max_lines: 1, color: WHITE, dark_color: WHITE, opacity: 0.72, font: { size: 12.5 } },
          {
            id: id(),
            type: "row",
            cross: "center",
            margin: sides(8, 0, 0, 0),
            children: [
              { id: id(), type: "text", bind: "price", width: "fill", max_lines: 1, color: WHITE, dark_color: WHITE, font: { size: 15.5, weight: 700, letter_spacing: 0.2 } },
              {
                id: id(),
                type: "row",
                width: 34,
                height: 34,
                radius: 17,
                align: "center",
                cross: "center",
                border_color: k.darkAccent,
                dark_border_color: k.darkAccent,
                border_width: 1,
                children: [{ id: id(), type: "icon", icon: "arrow_outward", mirror: true, icon_size: 17, color: k.darkAccent, dark_color: k.darkAccent }],
              },
            ],
          },
        ],
      },
    ],
  };
  return items("srMjCollection", "carousel", { limit: 6, sort: "price_desc" }, card, { gap: 14, padding: sides(0, 20, 4, 20), motion: rise(80) });
}

/** The makes running by in Cormorant italic between hairlines, a small diamond between them. */
function majdMakes(ctx: SectionContext): StudioNode[] {
  const k = MAJD_INK;
  const { id, rule } = kit(ctx, k);
  return [
    rule(1, false, sides(40, 0, 0, 0)),
    {
      id: id(),
      type: "marquee",
      name: ctx.w("srMakes"),
      text: MAKES.join("\n"),
      icon: "diamond",
      icon_size: 13,
      gap: 22,
      marquee: { speed: 26, direction: "start" },
      font: { family: CORMORANT, size: 30, weight: 500, italic: true },
      color: k.ink,
      dark_color: k.darkInk,
      padding: sides(16, 0, 16, 0),
      action: CARS,
    },
    rule(1, false),
  ];
}

/** What just arrived: the photo beside the make, the name in Cormorant and the price, on hairlines. */
function majdArrivals(ctx: SectionContext): StudioNode {
  const k = MAJD_INK;
  const { id, items } = kit(ctx, k);
  const card: StudioNode = {
    id: id(),
    type: "row",
    width: "fill",
    gap: 16,
    cross: "center",
    padding: sides(14, 0, 14, 0),
    background: k.page,
    dark_background: k.darkPage,
    children: [
      { id: id(), type: "image", bind: "image", width: 124, height: 88, radius: 12, fit: "cover", background: k.surface, dark_background: k.darkSurface },
      {
        id: id(),
        type: "column",
        width: "fill",
        gap: 3,
        children: [
          { id: id(), type: "text", bind: "tag", max_lines: 1, color: k.accent, dark_color: k.darkAccent, font: { size: 10, weight: 700, letter_spacing: 1.8, uppercase: true } },
          { id: id(), type: "text", bind: "title", max_lines: 2, color: k.ink, dark_color: k.darkInk, font: { family: CORMORANT, size: 20, weight: 600, line_height: 1.05 } },
          { id: id(), type: "text", bind: "subtitle", max_lines: 1, color: k.muted, dark_color: k.darkMuted, font: { size: 12 } },
          { id: id(), type: "text", bind: "price", max_lines: 1, color: k.ink, dark_color: k.darkInk, font: { size: 14.5, weight: 700 }, margin: sides(3, 0, 0, 0) },
        ],
      },
      { id: id(), type: "icon", icon: "arrow_outward", mirror: true, icon_size: 18, color: k.muted, dark_color: k.darkMuted },
    ],
  };
  return items("srArrivals", "list", { limit: 3 }, card, { gap: 1, margin: sides(0, 20, 0, 20), background: k.line, dark_background: k.darkLine, motion: rise(80) });
}

/** The cars by the day, side by side (the rentals' daily prices are the cheapest), and the cars for rent. */
function majdRent(ctx: SectionContext): StudioNode[] {
  const k = MAJD_INK;
  const { id, say, items } = kit(ctx, k);
  const card: StudioNode = {
    id: id(),
    type: "column",
    width: "fill",
    gap: 4,
    children: [
      { id: id(), type: "image", bind: "image", width: "fill", height: 128, radius: 16, fit: "cover", background: k.surface, dark_background: k.darkSurface },
      { id: id(), type: "text", bind: "title", max_lines: 2, color: k.ink, dark_color: k.darkInk, font: { family: CORMORANT, size: 19, weight: 600, line_height: 1.05 }, margin: sides(8, 2, 0, 2) },
      { id: id(), type: "text", bind: "price", max_lines: 1, color: k.accent, dark_color: k.darkAccent, font: { size: 13.5, weight: 700 }, margin: sides(0, 2, 0, 2) },
    ],
  };
  return [
    majdHead(ctx, "srMjRentKicker", "srMjRentTitle", null),
    say("srRentLine", { size: 14, line_height: 1.5 }, { padding: sides(0, 20, 16, 20), max_lines: 3 }, true),
    items("srMjRentTitle", "grid", { limit: 2, sort: "price_asc" }, card, { columns: 2, gap: 12, padding: sides(0, 20, 0, 20), motion: rise(80) }),
    {
      id: id(),
      type: "button",
      text: ctx.w("srRentButton"),
      width: "fill",
      height: 50,
      radius: 25,
      background: k.page,
      dark_background: k.darkPage,
      color: k.ink,
      dark_color: k.darkAccent,
      border_color: k.ink,
      dark_border_color: k.darkAccent,
      border_width: 1,
      icon: "key",
      font: { size: 14.5, weight: 700, letter_spacing: 0.2 },
      margin: sides(18, 20, 0, 20),
      action: RENT,
      motion: press,
    },
  ];
}

/** Selling your car: a card with a champagne hairline, the offer in Cormorant, Get an offer. */
function majdSell(ctx: SectionContext): StudioNode {
  const k = MAJD_INK;
  const { id, say, icon } = kit(ctx, k);
  return {
    id: id(),
    type: "column",
    name: ctx.w("srSell"),
    gap: 10,
    radius: 24,
    padding: sides(24, 22, 24, 22),
    margin: sides(40, 16, 0, 16),
    background: k.surface,
    dark_background: k.darkSurface,
    border_color: k.line,
    dark_border_color: "#3A3226",
    border_width: 1,
    motion: rise(),
    children: [
      {
        id: id(),
        type: "row",
        gap: 10,
        cross: "center",
        children: [
          {
            id: id(),
            type: "row",
            width: 40,
            height: 40,
            radius: 20,
            align: "center",
            cross: "center",
            border_color: k.accent,
            dark_border_color: k.darkAccent,
            border_width: 1,
            children: [icon("sell", 19, { color: k.accent, dark_color: k.darkAccent })],
          },
          say("srSell", { size: 11, weight: 700, letter_spacing: 2.4, uppercase: true }, { color: k.accent, dark_color: k.darkAccent, max_lines: 1 }),
        ],
      },
      say("srSellTitle", { family: CORMORANT, size: 28, weight: 600, line_height: 1.05 }, { max_lines: 3, margin: sides(4, 0, 0, 0) }),
      say("srSellLine", { size: 13.5, line_height: 1.5 }, { max_lines: 4 }, true),
      {
        id: id(),
        type: "button",
        text: ctx.w("srSellButton"),
        width: "hug",
        height: 46,
        radius: 23,
        padding: sides(0, 22, 0, 22),
        self_align: "start",
        background: k.ink,
        dark_background: k.darkAccent,
        color: WHITE,
        dark_color: NIGHT,
        icon: "arrow_forward",
        icon_position: "end",
        font: { size: 14, weight: 700 },
        margin: sides(8, 0, 0, 0),
        action: SELL,
        motion: press,
      },
    ],
  };
}

/** The showroom itself on a cover that grows: by appointment, the test drive, Book a test drive. */
function majdVisit(ctx: SectionContext): StudioNode[] {
  const { id, say } = kit(ctx, MAJD_INK);
  return pictured(photoOf(ctx, "showroom-hall"), (url) => ({
    id: id(),
    type: "photo_hero",
    name: ctx.w("srMjVisitTitle"),
    image_url: url,
    height: 360,
    radius: 26,
    background: NIGHT,
    dark_background: NIGHT,
    scrim: { color: NIGHT, from: 0.3, middle: 0.62, at: 42, to: 0.96 },
    ken_burns: true,
    align: "end",
    padding: sides(22, 22, 24, 22),
    margin: sides(14, 16, 0, 16),
    action: CARS,
    motion: rise(),
    children: [
      say("srMjVisitKicker", { size: 11, weight: 700, letter_spacing: 2.4, uppercase: true }, { color: MAJD_INK.darkAccent, dark_color: MAJD_INK.darkAccent, max_lines: 1 }),
      say("srMjVisitTitle", { family: CORMORANT, size: 36, weight: 600, line_height: 1.0 }, { color: WHITE, dark_color: WHITE, max_lines: 2, margin: sides(8, 0, 0, 0) }),
      say("srDriveLine", { size: 13.5, line_height: 1.45 }, { color: WHITE, dark_color: WHITE, opacity: 0.82, max_lines: 3, margin: sides(8, 0, 0, 0) }),
      {
        id: id(),
        type: "button",
        text: ctx.w("srDrive"),
        width: "hug",
        height: 46,
        radius: 23,
        padding: sides(0, 20, 0, 20),
        self_align: "start",
        background: WHITE,
        dark_background: WHITE,
        color: NIGHT,
        dark_color: NIGHT,
        icon: "event_available",
        font: { size: 14, weight: 700 },
        margin: sides(16, 0, 0, 0),
        action: CARS,
        motion: press,
      },
    ],
  }));
}

/** Majd's home: the cover with the ways in, the collection, the makes running by, what just arrived, the cars by the day, selling your car and the showroom. */
export function majdHome(ctx: SectionContext): StudioPage {
  const k = MAJD_INK;
  const { id } = kit(ctx, k);
  return {
    // Over the cover: the app's name and its buttons in white, the page's ground behind them once it scrolls under.
    header: { type: "transparent", buttons: ["notifications", "account"], color: WHITE, dark_color: WHITE },
    background: k.page,
    dark_background: k.darkPage,
    body: {
      id: id(),
      type: "column",
      gap: 0,
      padding: sides(0, 0, 100, 0),
      children: [
        majdCover(ctx),
        majdHead(ctx, "srMjCollectionKicker", "srMjCollection", { word: "srSeeAll", action: CARS }, 36),
        majdCollection(ctx),
        ...majdMakes(ctx),
        majdHead(ctx, "srMjNewInKicker", "srArrivals", { word: "srSeeAll", action: CARS }),
        majdArrivals(ctx),
        ...majdRent(ctx),
        majdSell(ctx),
        ...majdVisit(ctx),
      ],
    },
  };
}

// ——— Raya · the bold day ———

/** A section's head in Archivo at its heaviest, the link in orange. */
function rayaHead(ctx: SectionContext, word: SectionWord, link: { word: SectionWord; action: Action } | null, top = 34): StudioNode {
  const k = RAYA_INK;
  const { id, say, fill } = kit(ctx, k);
  return {
    id: id(),
    type: "row",
    name: ctx.w(word),
    cross: "end",
    gap: 12,
    padding: sides(top, 20, 14, 20),
    motion: rise(),
    children: [
      say(word, { family: ARCHIVO, size: 28, weight: 800, line_height: 1.0, letter_spacing: -1 }, { max_lines: 2 }),
      fill(),
      ...(link ? [say(link.word, { size: 13.5, weight: 700 }, { color: k.accent, dark_color: k.darkAccent, action: link.action, max_lines: 1, padding: sides(0, 0, 3, 0) })] : []),
    ],
  };
}

/** The headline, large and tight, and its line. */
function rayaTop(ctx: SectionContext): StudioNode {
  const k = RAYA_INK;
  const { id, say } = kit(ctx, k);
  return {
    id: id(),
    type: "column",
    name: ctx.w("srRyHeadline"),
    gap: 0,
    padding: sides(6, 20, 0, 20),
    children: [
      { id: id(), type: "row", width: 34, height: 6, radius: 3, background: k.accent, dark_background: k.darkAccent, margin: sides(0, 0, 14, 0), motion: fade(), children: [] },
      say("srRyHeadline", { family: ARCHIVO, size: 50, weight: 800, line_height: 0.94, letter_spacing: -2.2 }, { max_lines: 4, motion: rise(60) }),
      say("srRyLine", { size: 15, line_height: 1.4 }, { max_lines: 2, margin: sides(12, 0, 0, 0), motion: rise(160) }, true),
    ],
  };
}

/** New, Used and For rent as chips, the open one in ink. */
function rayaWays(ctx: SectionContext): StudioNode {
  const k = RAYA_INK;
  const { id, say, icon } = kit(ctx, k);
  const way = (word: SectionWord, glyph: string, action: Action, open: boolean): StudioNode => ({
    id: id(),
    type: "row",
    name: ctx.w(word),
    width: "fill",
    height: 46,
    radius: 23,
    gap: 6,
    align: "center",
    cross: "center",
    action,
    ...(open ? { background: k.ink, dark_background: k.darkInk } : { background: k.surface, dark_background: k.darkSurface, border_color: k.line, dark_border_color: k.darkLine, border_width: 1 }),
    children: [
      icon(glyph, 17, open ? { color: k.accent, dark_color: k.accent } : {}),
      say(word, { size: 13.5, weight: 700 }, open ? { color: WHITE, dark_color: k.darkPage, max_lines: 1 } : { max_lines: 1 }),
    ],
  });
  return { id: id(), type: "row", name: ctx.w("srNew"), gap: 8, padding: sides(18, 20, 0, 20), motion: rise(240), children: [way("srNew", "new_releases", CARS, true), way("srUsed", "verified", CARS, false), way("srRent", "key", RENT, false)] };
}

/** One of the covers: its photo under a soft shade from its top, the kicker on an orange tag and the title in white over it (the car clear under them), the round arrow at its foot. */
function rayaSlide(ctx: SectionContext, photo: ShowroomPhoto, kicker: SectionWord, title: SectionWord, action: Action): StudioNode {
  const { id, say, fill } = kit(ctx, RAYA_INK);
  return {
    id: id(),
    type: "photo_hero",
    name: ctx.w(title),
    image_url: photoOf(ctx, photo),
    height: 290,
    radius: 26,
    background: SOOT,
    dark_background: SOOT,
    scrim: { color: SOOT, from: 0.78, middle: 0.2, at: 50, to: 0.12 },
    align: "between",
    padding: sides(18, 18, 18, 18),
    action,
    children: [
      {
        id: id(),
        type: "column",
        gap: 10,
        children: [
          say(kicker, { size: 10.5, weight: 800, letter_spacing: 1.4, uppercase: true }, { color: RAYA_INK.ink, dark_color: RAYA_INK.ink, background: RAYA_INK.accent, dark_background: RAYA_INK.accent, radius: 4, padding: sides(4, 8, 4, 8), self_align: "start", max_lines: 1 }),
          say(title, { family: ARCHIVO, size: 27, weight: 800, line_height: 1.0, letter_spacing: -0.9 }, { color: WHITE, dark_color: WHITE, max_lines: 2 }),
        ],
      },
      {
        id: id(),
        type: "row",
        cross: "center",
        children: [
          fill(),
          {
            id: id(),
            type: "row",
            width: 46,
            height: 46,
            radius: 23,
            align: "center",
            cross: "center",
            background: WHITE,
            dark_background: WHITE,
            children: [{ id: id(), type: "icon", icon: "arrow_outward", mirror: true, icon_size: 21, color: RAYA_INK.ink, dark_color: RAYA_INK.ink }],
          },
        ],
      },
    ],
  };
}

/** The covers as a card carousel that turns by itself, the next one peeking, the open one growing slowly. */
function rayaCovers(ctx: SectionContext): StudioNode {
  const { id } = kit(ctx, RAYA_INK);
  return {
    id: id(),
    type: "slider",
    name: ctx.w("srRyS1Title"),
    height: 290,
    per_view: 1.1,
    gap: 12,
    autoplay: true,
    interval_ms: 5200,
    indicator: "pill",
    ken_burns: true,
    padding: sides(0, 0, 0, 20),
    margin: sides(18, 0, 0, 0),
    motion: rise(320),
    children: [
      rayaSlide(ctx, "bmw-m4", "srRyS1Kicker", "srRyS1Title", CARS),
      rayaSlide(ctx, "defender", "srRyS2Kicker", "srRyS2Title", CARS),
      rayaSlide(ctx, "mercedes-w108", "srRyS3Kicker", "srRyS3Title", CARS),
    ],
  };
}

/** The test drive, renting and selling as three tiles. */
function rayaTiles(ctx: SectionContext): StudioNode {
  const k = RAYA_INK;
  const { id, say, icon } = kit(ctx, k);
  const tile = (word: SectionWord, glyph: string, action: Action): StudioNode => ({
    id: id(),
    type: "column",
    name: ctx.w(word),
    width: "fill",
    gap: 18,
    padding: sides(16, 14, 16, 14),
    radius: 22,
    background: k.surface,
    dark_background: k.darkSurface,
    action,
    motion: press,
    children: [
      {
        id: id(),
        type: "row",
        cross: "center",
        children: [
          { id: id(), type: "row", width: 38, height: 38, radius: 19, align: "center", cross: "center", background: k.page, dark_background: k.darkPage, children: [icon(glyph, 20, { color: k.accent, dark_color: k.darkAccent })] },
        ],
      },
      say(word, { family: ARCHIVO, size: 14.5, weight: 800, line_height: 1.1, letter_spacing: -0.3 }, { max_lines: 2 }),
    ],
  });
  return {
    id: id(),
    type: "row",
    name: ctx.w("srRyDriveShort"),
    gap: 8,
    padding: sides(14, 20, 0, 20),
    motion: rise(80),
    children: [tile("srRyDriveShort", "event_available", CARS), tile("srMzRentShort", "key", RENT), tile("srMzSellShort", "sell", SELL)],
  };
}

/** What just arrived (the featured first): wide photo cards, the listing on a tag over the photo, the name, the specs and the price. */
function rayaArrivals(ctx: SectionContext): StudioNode {
  const k = RAYA_INK;
  const { id, items } = kit(ctx, k);
  const card: StudioNode = {
    id: id(),
    type: "column",
    width: 262,
    gap: 3,
    children: [
      {
        id: id(),
        type: "stack",
        width: 262,
        height: 184,
        children: [
          { id: id(), type: "image", bind: "image", width: 262, height: 184, radius: 22, fit: "cover", background: k.line, dark_background: k.darkLine },
          {
            id: id(),
            type: "row",
            padding: sides(12, 12, 12, 12),
            place: { x: 0, y: 0 },
            children: [{ id: id(), type: "text", bind: "badge", max_lines: 1, color: k.ink, dark_color: k.ink, background: WHITE, dark_background: WHITE, radius: 99, padding: sides(4, 10, 4, 10), font: { size: 11, weight: 800, letter_spacing: 0.4 } }],
          },
        ],
      },
      { id: id(), type: "text", bind: "title", max_lines: 1, color: k.ink, dark_color: k.darkInk, font: { family: ARCHIVO, size: 17, weight: 800, letter_spacing: -0.4 }, margin: sides(10, 2, 0, 2) },
      { id: id(), type: "text", bind: "line", max_lines: 1, color: k.muted, dark_color: k.darkMuted, font: { size: 12.5 }, margin: sides(0, 2, 0, 2) },
      { id: id(), type: "text", bind: "price", max_lines: 1, color: k.ink, dark_color: k.darkInk, font: { family: ARCHIVO, size: 18, weight: 800, letter_spacing: -0.3 }, margin: sides(4, 2, 0, 2) },
    ],
  };
  return items("srArrivals", "carousel", { limit: 6 }, card, { gap: 14, padding: sides(0, 20, 4, 20), motion: rise(80) });
}

/** The makes as a grid of white tiles, three across. */
function rayaMakes(ctx: SectionContext): StudioNode {
  const k = RAYA_INK;
  const { id, plain, icon } = kit(ctx, k);
  return {
    id: id(),
    type: "grid",
    name: ctx.w("srMakes"),
    columns: 3,
    gap: 8,
    padding: sides(0, 20, 0, 20),
    motion: rise(80),
    children: MAKES.map((make) => ({
      id: id(),
      type: "column",
      gap: 14,
      padding: sides(14, 12, 14, 12),
      radius: 18,
      action: CARS,
      background: k.surface,
      dark_background: k.darkSurface,
      children: [
        icon("arrow_outward", 16, { mirror: true, self_align: "end", color: k.accent, dark_color: k.darkAccent }),
        plain(make, { family: ARCHIVO, size: 13.5, weight: 800, line_height: 1.1, letter_spacing: -0.2 }, { max_lines: 2 }),
      ],
    })),
  };
}

/** Renting on an ink band: the kicker in orange, the title, the line, the cars by the day and the cars for rent. */
function rayaRent(ctx: SectionContext): StudioNode {
  const k = RAYA_INK;
  const { id, say, items } = kit(ctx, k);
  const card: StudioNode = {
    id: id(),
    type: "row",
    width: "fill",
    gap: 14,
    cross: "center",
    padding: sides(10, 14, 10, 10),
    radius: 20,
    background: "#1E1E1E",
    dark_background: "#232427",
    children: [
      { id: id(), type: "image", bind: "image", width: 98, height: 72, radius: 14, fit: "cover", background: "#2A2A2A", dark_background: "#2A2A2A" },
      {
        id: id(),
        type: "column",
        width: "fill",
        gap: 3,
        children: [
          { id: id(), type: "text", bind: "title", max_lines: 1, color: WHITE, dark_color: WHITE, font: { family: ARCHIVO, size: 15, weight: 800, letter_spacing: -0.2 } },
          { id: id(), type: "text", bind: "price", max_lines: 1, color: k.accent, dark_color: k.darkAccent, font: { family: ARCHIVO, size: 15, weight: 800 } },
        ],
      },
      { id: id(), type: "icon", icon: "arrow_outward", mirror: true, icon_size: 18, color: WHITE, dark_color: WHITE, opacity: 0.7 },
    ],
  };
  return {
    id: id(),
    type: "column",
    name: ctx.w("srRentTitle"),
    gap: 10,
    radius: 30,
    padding: sides(24, 18, 20, 18),
    margin: sides(36, 16, 0, 16),
    background: k.ink,
    dark_background: "#18191B",
    motion: rise(),
    children: [
      say("srRent", { size: 11, weight: 800, letter_spacing: 2, uppercase: true }, { color: k.accent, dark_color: k.darkAccent, max_lines: 1, padding: sides(0, 4, 0, 4) }),
      say("srRentTitle", { family: ARCHIVO, size: 36, weight: 800, line_height: 0.98, letter_spacing: -1.4 }, { color: WHITE, dark_color: WHITE, max_lines: 2, padding: sides(0, 4, 0, 4) }),
      say("srRentLine", { size: 14, line_height: 1.45 }, { color: WHITE, dark_color: WHITE, opacity: 0.72, max_lines: 3, padding: sides(0, 4, 6, 4) }),
      items("srRentButton", "list", { limit: 2, sort: "price_asc" }, card, { gap: 8 }),
      {
        id: id(),
        type: "button",
        text: ctx.w("srRentButton"),
        width: "fill",
        height: 52,
        radius: 26,
        background: k.accent,
        dark_background: k.darkAccent,
        color: k.ink,
        dark_color: k.ink,
        icon: "key",
        font: { size: 15, weight: 800 },
        margin: sides(8, 0, 0, 0),
        action: RENT,
        motion: press,
      },
    ],
  };
}

/** Selling on the orange: the offer in ink, Get an offer. */
function rayaSell(ctx: SectionContext): StudioNode {
  const k = RAYA_INK;
  const { id, say } = kit(ctx, k);
  return {
    id: id(),
    type: "column",
    name: ctx.w("srSell"),
    gap: 10,
    radius: 30,
    padding: sides(24, 22, 24, 22),
    margin: sides(12, 16, 0, 16),
    background: k.accent,
    dark_background: k.darkAccent,
    motion: rise(),
    children: [
      say("srSell", { size: 11, weight: 800, letter_spacing: 2, uppercase: true }, { color: k.ink, dark_color: k.ink, max_lines: 1 }),
      say("srSellTitle", { family: ARCHIVO, size: 30, weight: 800, line_height: 1.0, letter_spacing: -1.1 }, { color: k.ink, dark_color: k.ink, max_lines: 3 }),
      say("srSellLine", { size: 13.5, line_height: 1.45 }, { color: k.ink, dark_color: k.ink, opacity: 0.8, max_lines: 4 }),
      {
        id: id(),
        type: "button",
        text: ctx.w("srSellButton"),
        width: "hug",
        height: 48,
        radius: 24,
        padding: sides(0, 22, 0, 22),
        self_align: "start",
        background: k.ink,
        dark_background: k.ink,
        color: WHITE,
        dark_color: WHITE,
        icon: "arrow_forward",
        icon_position: "end",
        font: { size: 14.5, weight: 800 },
        margin: sides(8, 0, 0, 0),
        action: SELL,
        motion: press,
      },
    ],
  };
}

/** A band of words running, turned a little: new, used, for rent, test drives. */
function rayaTicker(ctx: SectionContext): StudioNode {
  const k = RAYA_INK;
  const { id } = kit(ctx, k);
  return {
    id: id(),
    type: "marquee",
    name: ctx.w("srRyTicker"),
    text: ctx.w("srRyTicker"),
    icon: "arrow_outward",
    icon_size: 20,
    gap: 18,
    marquee: { speed: 40, direction: "start", tilt: -3 },
    font: { family: ARCHIVO, size: 24, weight: 800, letter_spacing: -0.6, uppercase: true },
    background: k.ink,
    dark_background: k.darkInk,
    color: k.page,
    dark_color: k.ink,
    padding: sides(14, 0, 14, 0),
    margin: sides(44, 0, 8, 0),
    action: CARS,
  };
}

/** The test drive to close: its line beside a round orange calendar, opening the cars. */
function rayaDrive(ctx: SectionContext): StudioNode {
  const k = RAYA_INK;
  const { id, say, icon } = kit(ctx, k);
  return {
    id: id(),
    type: "row",
    name: ctx.w("srDrive"),
    gap: 14,
    cross: "center",
    radius: 24,
    padding: sides(16, 18, 16, 16),
    margin: sides(22, 16, 0, 16),
    background: k.surface,
    dark_background: k.darkSurface,
    action: CARS,
    motion: { ...rise(), ...press },
    children: [
      { id: id(), type: "row", width: 48, height: 48, radius: 24, align: "center", cross: "center", self_align: "center", background: k.accent, dark_background: k.darkAccent, children: [icon("event_available", 22, { color: k.ink, dark_color: k.ink })] },
      {
        id: id(),
        type: "column",
        width: "fill",
        gap: 3,
        children: [say("srDrive", { family: ARCHIVO, size: 17, weight: 800, letter_spacing: -0.3 }, { max_lines: 1 }), say("srDriveLine", { size: 12.5, line_height: 1.4 }, { max_lines: 3 }, true)],
      },
      icon("arrow_outward", 20, { mirror: true }),
    ],
  };
}

/** Raya's home: the headline, the ways in, the covers, the tiles, what just arrived, the makes, renting, selling, the band of words and the test drive. */
export function rayaHome(ctx: SectionContext): StudioPage {
  const k = RAYA_INK;
  const { id } = kit(ctx, k);
  return {
    // A frosted bar the page scrolls under.
    header: { type: "logo_actions", style: "glass", buttons: ["notifications", "account"], background: k.page, color: k.ink, dark_background: k.darkPage, dark_color: k.darkInk },
    background: k.page,
    dark_background: k.darkPage,
    body: {
      id: id(),
      type: "column",
      gap: 0,
      padding: sides(0, 0, 100, 0),
      children: [
        rayaTop(ctx),
        rayaWays(ctx),
        rayaCovers(ctx),
        rayaTiles(ctx),
        rayaHead(ctx, "srArrivals", { word: "srSeeAll", action: CARS }),
        rayaArrivals(ctx),
        rayaHead(ctx, "srRyMakesKicker", null),
        rayaMakes(ctx),
        rayaRent(ctx),
        rayaSell(ctx),
        rayaTicker(ctx),
        rayaDrive(ctx),
      ],
    },
  };
}

// ——— The whole projects ———

export const MAJD_PROJECT: TemplateProject = {
  // Bronze: the buttons of its screens (a car's page, renting), white words on it by night as by day.
  primary: MAJD_INK.accent,
  // A floating capsule, the open tab a champagne pill with its name.
  tab_bar: { design: "float", radius: 30, margin: 14, labels: "active", background: MAJD_INK.ink, dark_background: "#1C1915", active: MAJD_INK.darkAccent, dark_active: MAJD_INK.darkAccent, inactive: "#A39B8E", dark_inactive: "#8F877B" },
  page_header: pageHeader(MAJD_INK),
  bare_tab_pages: false,
  // The night gallery: it opens at night (the owner, or the person, can change it).
  appearance: { template: "minimal", theme_mode: "dark", secondary_color: MAJD_INK.darkAccent, font: "DM Sans", font_family: "Manrope", arabic_font: "IBM Plex Sans Arabic", corners: "soft", cards: "flat", dark_background: MAJD_INK.darkPage, dark_surface: MAJD_INK.darkSurface, light_background: MAJD_INK.page, light_surface: MAJD_INK.surface, light_link: MAJD_INK.accent },
  tabs: showroomTabs({ home: "diamond", cars: "directions_car", saved: "bookmark", bookings: "event_available" }),
  tab_page: pageOn(MAJD_INK),
  screens: showroomScreens({
    mark: SHOWROOM_PREMIUM_MARKS.showroom_majd,
    k: MAJD_INK,
    photo: "gullwing",
    style: "photo",
    title: { en: "Welcome back.", ar: "أهلاً بعودتك.", tr: "Tekrar hoş geldin." },
    subtitle: { en: "Your saved cars, test drives and rentals, by appointment.", ar: "سياراتك المحفوظة وتجارب القيادة والإيجارات، بموعد مسبق.", tr: "Kaydettiğin araçlar, test sürüşleri ve kiralamalar; randevuyla." },
    launch: { look: "monogram", background: MAJD_INK.darkPage, text: MAJD_INK.darkInk, dark: null },
    system: "glass",
  }),
};

export const RAYA_PROJECT: TemplateProject = {
  primary: RAYA_INK.ink,
  // A dark island, the open tab in the signal orange.
  tab_bar: { design: "island", radius: 30, margin: 14, labels: "active", background: RAYA_INK.ink, dark_background: "#202124", active: RAYA_INK.accent, dark_active: RAYA_INK.darkAccent, inactive: "#B5B5AE", dark_inactive: "#9B9B95" },
  page_header: pageHeader(RAYA_INK),
  bare_tab_pages: false,
  appearance: { template: "minimal", secondary_color: RAYA_INK.accent, font: "DM Sans", font_family: ARCHIVO, arabic_font: "Readex Pro", corners: "round", cards: "flat", dark_background: RAYA_INK.darkPage, dark_surface: RAYA_INK.darkSurface, light_background: RAYA_INK.page, light_surface: RAYA_INK.surface, light_link: RAYA_INK.ink },
  tabs: showroomTabs({ home: "speed", cars: "directions_car", saved: "favorite", bookings: "calendar_month" }),
  tab_page: pageOn(RAYA_INK),
  screens: showroomScreens({
    mark: SHOWROOM_PREMIUM_MARKS.showroom_raya,
    k: RAYA_INK,
    photo: "bmw-m4",
    style: "premium",
    title: { en: "Ready when you are.", ar: "جاهزون متى كنت جاهزاً.", tr: "Sen hazırsan biz hazırız." },
    subtitle: { en: "Sign in to save cars, book a test drive and rent by the day.", ar: "سجّل الدخول لتحفظ السيارات وتحجز تجربة قيادة وتستأجر باليوم.", tr: "Araçları kaydetmek, test sürüşü ayırtmak ve günlük kiralamak için giriş yap." },
    launch: { look: "editorial", background: RAYA_INK.page, text: RAYA_INK.ink, dark: RAYA_INK.darkPage },
    system: "large",
  }),
};

const HOMES: Record<ShowroomPremiumId, { icon: string; project: TemplateProject; home: (ctx: SectionContext) => StudioPage }> = {
  showroom_majd: { icon: "diamond", project: MAJD_PROJECT, home: majdHome },
  showroom_raya: { icon: "speed", project: RAYA_PROJECT, home: rayaHome },
};

/**
 * The two as templates of the car showroom (lib/studio/sections.ts
 * TEMPLATES), after Diwan, Mizan and Layan and marked new: each the whole
 * project, its home in the dashboard's language with Studio's others as
 * translations.
 */
export function showroomPremiumTemplates(): TemplateInfo[] {
  return SHOWROOM_PREMIUM_IDS.map((id) => ({
    id,
    icon: HOMES[id].icon,
    fits: { types: ["car_showroom"] },
    recommended: true,
    isNew: true,
    project: HOMES[id].project,
    make: (ctx: SectionContext) => {
      const { ctx: words, page } = translating(ctx);
      return page(HOMES[id].home(words));
    },
  }));
}
