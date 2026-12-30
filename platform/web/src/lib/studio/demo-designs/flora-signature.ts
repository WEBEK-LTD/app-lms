import type { CheckoutLook } from "../checkout-look";
import type { Action, LayoutTab, StudioCorners, StudioFont, StudioNode, StudioPage, StudioSides } from "../../pages/types";
import type { SectionContext, SectionWord } from "../sections";
import { idOf, screen } from "./parts";
import { signatureScreens, type SignatureDesign } from "./signature";
import { inked, sides, sigEntry, sigImage, sigPhoto, signatureBar, signatureHeader, type SignatureInk } from "./food-signature-parts";
import { BUILD_BOUQUET, leqaaTabs } from "./leqaa-signature";
import { mixedProductPage, type ProductPageItem } from "./product-page-mix";
import { productPart, type ProductPagePart } from "../product-page";

/**
 * 313 The flower shop's looks C to F (the owner, 30 December 2026): the four
 * templates of their florist's website, each as a whole app, beside Leqaa's
 * A and B, which stay as they are (A the demo itself: ./index.ts
 * KEPT_MAIN_LOOKS). Every part is one of Studio's elements, so the owner's
 * to change; the lists, prices, sales, card messages, cities and delivery
 * days are the shop's own.
 *
 * C · Ruban: a gift being tied. The customer completes a sentence on satin
 *   ribbons (`gift_sentence`), the answers go with them in a bar over the
 *   tabs and fill in the checkout; the best seller tied with a bow in a leaf,
 *   the card that writes itself, the collections as tags on a ribbon. Lilac
 *   mist and aubergine, in Aref Ruqaa.
 * D · Majorelle: a lit stage. One bouquet at a time under a big word with
 *   petals drifting (`items` `showcase` `stage`), a bento, the most sent by
 *   their numbers. Pearl and rose, in Readex Pro.
 * E · Herbier: a sunlit greenhouse. A flower to turn, every petal a bouquet
 *   in its photo's own colour (`showcase` `bloom`), glass rooms, an index.
 *   Pale sky, leaf and poppy, in Alexandria.
 * F · Atelier: a quiet magazine. A photo in an arch with a wax seal, small
 *   arches, the shop's story, three steps. Ivory and wine, in Amiri.
 *
 * A photo on plain white stands without it (`cutout`, taken away on the
 * phone); any other fills its frame. Each look has its own night.
 */

export const RUBAN_INK: SignatureInk = {
  page: "#F6F2FA",
  darkPage: "#1C1122",
  surface: "#FFFFFF",
  darkSurface: "#2A1B32",
  ink: "#2B1633",
  darkInk: "#F5ECF8",
  muted: "#6B5776",
  darkMuted: "#C3B0CC",
  line: "#E4DAEC",
  darkLine: "#43304D",
  accent: "#B8401F",
  darkAccent: "#FFA37D",
  fill: "#C9472A",
  darkFill: "#FF9466",
  onFill: "#FFFFFF",
  darkOnFill: "#2B1633",
};
export const MAJORELLE_INK: SignatureInk = {
  page: "#FCF3F2",
  darkPage: "#1D0F17",
  surface: "#FFFFFF",
  darkSurface: "#2C1923",
  ink: "#32202A",
  darkInk: "#FBEDF1",
  muted: "#7C6670",
  darkMuted: "#CDB3BE",
  line: "#F1DEDF",
  darkLine: "#472E3A",
  accent: "#C5174B",
  darkAccent: "#FF8FAE",
  fill: "#D11A50",
  darkFill: "#FF8FAE",
  onFill: "#FFFFFF",
  darkOnFill: "#32202A",
};
export const HERBIER_INK: SignatureInk = {
  page: "#EDF3F2",
  darkPage: "#0F1A15",
  surface: "#FFFFFF",
  darkSurface: "#1A2922",
  ink: "#1B3527",
  darkInk: "#EAF3EC",
  muted: "#566B5F",
  darkMuted: "#A8BDB0",
  line: "#D6E1DC",
  darkLine: "#2C4036",
  accent: "#C5391D",
  darkAccent: "#FF9177",
  fill: "#24503A",
  darkFill: "#A9D3B9",
  onFill: "#FFFFFF",
  darkOnFill: "#0F1A15",
};
export const ATELIER_INK: SignatureInk = {
  page: "#FAF6F0",
  darkPage: "#1B0D13",
  surface: "#FFFFFF",
  darkSurface: "#2A1720",
  ink: "#33252A",
  darkInk: "#F7EFE6",
  muted: "#6E605B",
  darkMuted: "#C9B7AE",
  line: "#E6DCD0",
  darkLine: "#452F38",
  accent: "#8E2C48",
  darkAccent: "#F0A6B8",
  fill: "#8E2C48",
  darkFill: "#F0A6B8",
  onFill: "#FFFFFF",
  darkOnFill: "#33252A",
};

/** What a look is drawn with. */
interface Flora {
  k: SignatureInk;
  /** Its face, for the titles. */
  family: string;
  weight: StudioFont["weight"];
  /** The quiet fill behind a photo, by day and by night. */
  tint: { day: string; night: string };
  /** The corners of a product's frame, by its width. */
  frame: (width: number) => StudioCorners;
  radius: number;
}

const even = (r: number): StudioCorners => ({ top_start: r, top_end: r, bottom_end: r, bottom_start: r });
const C: Flora = { k: RUBAN_INK, family: "Aref Ruqaa", weight: 700, tint: { day: "#F3E3EE", night: "#3A2643" }, frame: (w) => ({ top_start: w * 0.52, top_end: 22, bottom_end: w * 0.52, bottom_start: 22 }), radius: 24 };
const D: Flora = { k: MAJORELLE_INK, family: "Readex Pro", weight: 700, tint: { day: "#F9E2E6", night: "#3B222E" }, frame: () => even(26), radius: 26 };
const E: Flora = { k: HERBIER_INK, family: "Alexandria", weight: 700, tint: { day: "#E0EAE4", night: "#22362C" }, frame: () => even(22), radius: 24 };
const F: Flora = { k: ATELIER_INK, family: "Amiri", weight: 400, tint: { day: "#F2DFD7", night: "#3B222B" }, frame: (w) => ({ top_start: w / 2, top_end: w / 2, bottom_end: 6, bottom_start: 6 }), radius: 8 };

const P = (name: string) => `/flower-photos/${name}.jpg`;
/** The satin bow of Ruban (public/flower-photos/looks/satin-bow.png), drawn for the shop owner's own website theme. */
const BOW = "/flower-photos/looks/satin-bow.png";
const SEAL = "/flower-photos/looks/wax-seal.png";
/** The shop owner's own bouquets without their backdrop (public/flower-photos/looks). */
const CUT = (name: string) => `/flower-photos/looks/${name}.webp`;

const shop: Action = screen("search");
const toCart: Action = screen("cart");
/** The look's own page of the shop's story; where the home is made alone, the shop. */
const STORY_PAGE = "story";
const story = (ctx: SectionContext): Action => (ctx.ownPages === false ? shop : { type: "page", page_slug: STORY_PAGE });

const OCCASIONS: readonly { photo: string; word: SectionWord }[] = [
  { photo: P("blush-bouquet"), word: "lqLove" },
  { photo: P("tulips"), word: "lqBirthday" },
  { photo: P("sunshine"), word: "lqNewBaby" },
  { photo: P("white-lilies"), word: "lqSympathy" },
  { photo: P("ranunculus"), word: "lqCongrats" },
];
const COLLECTIONS: readonly { photo: string; word: SectionWord }[] = [
  { photo: P("red-rose"), word: "lqRoses" },
  { photo: P("blush-bouquet"), word: "lqSignature" },
  { photo: P("ranunculus"), word: "lqSeasonal" },
  { photo: P("garden-jug"), word: "lqGiftSets" },
  { photo: P("orchid"), word: "lqPlants" },
];

// ——— What the four are made of ———

const face = (l: Flora, size: number, extra: Partial<StudioFont> = {}): StudioFont => ({ family: l.family, size, weight: l.weight, line_height: 1.3, ...extra });

const say = (ctx: SectionContext, l: Flora, word: SectionWord, font: StudioFont, extra: Partial<StudioNode> & { muted?: boolean; accent?: boolean } = {}): StudioNode => inked(ctx, l.k, ctx.w(word), font, extra);

/** A section's title in the look's face, a line under it, the way to the shop at its end. */
function headOf(ctx: SectionContext, l: Flora, title: SectionWord, o: { line?: SectionWord; all?: boolean; allWord?: SectionWord; size?: number; accent?: boolean; padding?: StudioSides } = {}): StudioNode {
  const id = idOf(ctx);
  return {
    id: id(),
    type: "row",
    name: ctx.w(title),
    cross: "end",
    gap: 12,
    padding: o.padding ?? sides(34, 18, 14, 18),
    children: [
      {
        id: id(),
        type: "column",
        width: "fill",
        gap: 4,
        children: [say(ctx, l, title, face(l, o.size ?? 27), { max_lines: 3, ...(o.accent ? { accent: true } : {}) }), ...(o.line ? [say(ctx, l, o.line, { size: 13.5, line_height: 1.5 }, { muted: true, max_lines: 3 })] : [])],
      },
      ...(o.all || o.allWord ? [say(ctx, l, o.allWord ?? "lqShopAll", { size: 13, weight: 700 }, { accent: true, action: shop, padding: sides(0, 0, 5, 0) })] : []),
    ],
  };
}

/** A product's photo in the look's frame, on its quiet fill, the share off over it. */
function framed(ctx: SectionContext, l: Flora, width: number, height: number, fill = false): StudioNode {
  const id = idOf(ctx);
  return {
    id: id(),
    type: "stack",
    width: fill ? "fill" : width,
    height,
    children: [
      { id: id(), type: "image", bind: "image", width: fill ? "fill" : width, height, fit: "cover", cutout: true, corners: l.frame(width), background: l.tint.day, dark_background: l.tint.night },
      { id: id(), type: "text", bind: "sale", font: { size: 11.5, weight: 700 }, color: l.k.onFill, dark_color: l.k.darkOnFill, background: l.k.fill, dark_background: l.k.darkFill, radius: 40, padding: sides(4, 10, 4, 10), place: { x: 6, y: 86 } },
    ],
  };
}

const priceRow = (ctx: SectionContext, l: Flora, size = 14, align: StudioNode["align"] = "start"): StudioNode => {
  const id = idOf(ctx);
  return {
    id: id(),
    type: "row",
    gap: 8,
    cross: "center",
    align,
    children: [
      { id: id(), type: "text", bind: "price", max_lines: 1, color: l.k.accent, dark_color: l.k.darkAccent, font: { size, weight: 700 } },
      { id: id(), type: "text", bind: "was_price", max_lines: 1, color: l.k.muted, dark_color: l.k.darkMuted, font: { size: size - 1.5 } },
    ],
  };
};

const nameOf = (ctx: SectionContext, l: Flora, font: StudioFont, extra: Partial<StudioNode> = {}): StudioNode => ({ id: idOf(ctx)(), type: "text", bind: "title", max_lines: 2, color: l.k.ink, dark_color: l.k.darkInk, font, ...extra });

type Query = NonNullable<StudioNode["query"]>;
const query = (limit: number, sort: Query["sort"] = "popular"): Query => ({ limit, category_id: null, featured: false, sort, ids: [] });

/** The shop's products side by side in the look's frames. */
function rail(ctx: SectionContext, l: Flora, name: SectionWord, q: Query, width = 164, height = 190): StudioNode {
  const id = idOf(ctx);
  return {
    id: id(),
    type: "items",
    name: ctx.w(name),
    source: "products",
    layout: "carousel",
    gap: 14,
    padding: sides(0, 18, 0, 18),
    query: q,
    card: { id: id(), type: "column", width, gap: 8, children: [framed(ctx, l, width, height), nameOf(ctx, l, { size: 14.5, weight: 600, line_height: 1.35 }), priceRow(ctx, l)] },
  };
}

/** The shop's products two by two. */
function twoByTwo(ctx: SectionContext, l: Flora, name: SectionWord, q: Query, height = 190): StudioNode {
  const id = idOf(ctx);
  return {
    id: id(),
    type: "items",
    name: ctx.w(name),
    source: "products",
    layout: "grid",
    columns: 2,
    gap: 14,
    padding: sides(0, 16, 0, 16),
    query: q,
    card: { id: id(), type: "column", gap: 8, children: [framed(ctx, l, 170, height, true), nameOf(ctx, l, { size: 14.5, weight: 600, line_height: 1.35 }), priceRow(ctx, l)] },
  };
}

/** The shop's products one under the other: the photo, the name, the price, a hairline between them. */
function index(ctx: SectionContext, l: Flora, name: SectionWord, q: Query): StudioNode {
  const id = idOf(ctx);
  return {
    id: id(),
    type: "items",
    name: ctx.w(name),
    source: "products",
    layout: "list",
    add_button: "compact",
    gap: 0,
    padding: sides(0, 18, 0, 18),
    query: q,
    card: {
      id: id(),
      type: "column",
      children: [
        {
          id: id(),
          type: "row",
          gap: 14,
          cross: "center",
          padding: sides(11, 0, 11, 0),
          children: [
            { id: id(), type: "image", bind: "image", width: 58, height: 58, fit: "cover", cutout: true, radius: Math.min(l.radius, 29), background: l.tint.day, dark_background: l.tint.night },
            nameOf(ctx, l, { size: 15, weight: 600, line_height: 1.35 }, { width: "fill" }),
            { id: id(), type: "text", bind: "price", max_lines: 1, color: l.k.accent, dark_color: l.k.darkAccent, font: { size: 14, weight: 700 } },
          ],
        },
        { id: id(), type: "divider", height: 1, background: l.k.line, dark_background: l.k.darkLine },
      ],
    },
  };
}

function flash(ctx: SectionContext, l: Flora, look: "banner" | "carousel" = "banner"): StudioNode {
  return { id: idOf(ctx)(), type: "flash_sale", name: ctx.w("lqFlashKicker"), text: ctx.w("lqFlashTitle"), flash_sale: { look, limit: 6, countdown: true, stock_bar: true, accent: l.k.fill }, radius: l.radius, margin: sides(30, 16, 0, 16) };
}

/** The first of the shop's codes shown in the app; left out without one. */
const coupon = (ctx: SectionContext, l: Flora, look: "ticket" | "glass" = "ticket"): StudioNode => ({ id: idOf(ctx)(), type: "coupon", name: ctx.w("lqCoupon"), code: "WELCOME", coupon: { look, bind: "public" }, radius: Math.max(12, l.radius - 6), color: l.k.fill, margin: sides(16, 16, 0, 16) });

/** A button in the look's fill, its arrow at its end. */
function button(ctx: SectionContext, l: Flora, word: SectionWord, action: Action, extra: Partial<StudioNode> = {}): StudioNode {
  return {
    id: idOf(ctx)(),
    type: "button",
    name: ctx.w(word),
    text: ctx.w(word),
    icon: "arrow_forward",
    icon_position: "end",
    width: "hug",
    height: 48,
    radius: 24,
    padding: sides(0, 22, 0, 22),
    self_align: "start",
    background: l.k.fill,
    dark_background: l.k.darkFill,
    color: l.k.onFill,
    dark_color: l.k.darkOnFill,
    font: { size: 15, weight: 700 },
    motion: { press: "shrink" },
    action,
    ...extra,
  };
}

/** Build your bouquet: three steps in the look, opening the builder (the shop until it is set up). */
function builder(ctx: SectionContext, l: Flora): StudioNode {
  const id = idOf(ctx);
  const step = (icon: string, word: SectionWord): StudioNode => ({
    id: id(),
    type: "column",
    width: "fill",
    gap: 7,
    cross: "center",
    children: [
      { id: id(), type: "icon", icon, icon_size: 22, color: l.k.accent, dark_color: l.k.darkAccent, background: l.k.surface, dark_background: l.k.darkPage, radius: 40, padding: sides(13, 13, 13, 13) },
      say(ctx, l, word, { size: 12.5, weight: 600 }, { text_align: "center" }),
    ],
  });
  return {
    id: id(),
    type: "column",
    name: ctx.w("lqBuildTitle"),
    gap: 14,
    radius: l.radius,
    padding: sides(22, 20, 22, 20),
    margin: sides(34, 16, 0, 16),
    background: l.tint.day,
    dark_background: l.k.darkSurface,
    action: BUILD_BOUQUET,
    children: [
      { id: id(), type: "column", gap: 4, children: [say(ctx, l, "lqBuildTitle", face(l, 27)), say(ctx, l, "lqBuildLine", { size: 13.5, line_height: 1.5 }, { muted: true })] },
      { id: id(), type: "row", gap: 8, children: [step("local_florist", "lqStepFlowers"), step("redeem", "lqStepWrap"), step("edit_note", "lqStepCard")] },
      button(ctx, l, "lqBuildStart", BUILD_BOUQUET),
    ],
  };
}

/** The customers' own words, in [brackets] until the owner writes them. */
function kindWords(ctx: SectionContext, l: Flora, style: "carousel" | "stacked" = "carousel"): StudioNode {
  return {
    id: idOf(ctx)(),
    type: "testimonials",
    name: ctx.w("lqKindWords"),
    testimonials: { style },
    gap: 12,
    radius: l.radius,
    color: l.k.ink,
    dark_color: l.k.darkInk,
    padding: sides(0, 18, 0, 18),
    entries: [sigEntry(ctx, { text: "reviewText", title: "reviewName", subtitle: "lqQuoteRole" }, { value: null }), sigEntry(ctx, { text: "lqQuoteTwo", title: "reviewName", subtitle: "lqQuoteRole" }, { value: null })],
  };
}

const page = (l: Flora, ctx: SectionContext, header: StudioPage["header"] | undefined, children: StudioNode[], foot = 40): StudioPage => ({
  ...(header ? { header } : {}),
  background: l.k.page,
  dark_background: l.k.darkPage,
  body: { id: idOf(ctx)(), type: "column", padding: sides(0, 0, foot, 0), children },
});

/** A round or bare button of the look's own top bar. */
function topIcon(ctx: SectionContext, l: Flora, icon: string, action: Action, look: Partial<StudioNode> = {}, count = false): StudioNode {
  const id = idOf(ctx);
  return { id: id(), type: "row", name: icon === "menu" ? ctx.w("flMenu") : undefined, width: 44, height: 44, align: "center", cross: "center", action, children: [{ id: id(), type: "icon", icon, icon_size: 24, color: l.k.ink, dark_color: l.k.darkInk, ...(count ? { cart_count: true } : {}) }], ...look };
}

const account: Action = screen("account");

/** Until when today's orders are taken, counted down. */
const clock = (ctx: SectionContext, l: Flora, look: Partial<StudioNode>): StudioNode => ({ id: idOf(ctx)(), type: "gift_sentence", name: ctx.w("lqSendToday"), gift_sentence: { part: "clock" }, font: { size: 13 }, color: l.k.muted, dark_color: l.k.darkMuted, border_color: l.k.accent, dark_border_color: l.k.darkAccent, border_width: 1, ...look });

// ——— C · Ruban ———

const sentence = (ctx: SectionContext, l: Flora, part: "sentence" | "card" | "bar" | "note", look: Partial<StudioNode>): StudioNode => ({ id: idOf(ctx)(), type: "gift_sentence", name: ctx.w(part === "card" ? "flCardTitle" : "lqAsk"), gift_sentence: { part }, ...look });

/** The shop's name beside its bow, the search, the bag and the menu. */
function rubanTop(ctx: SectionContext): StudioNode {
  const id = idOf(ctx);
  const l = C;
  const bow = sigPhoto(ctx, BOW);
  return {
    id: id(),
    type: "row",
    name: ctx.w("lqWordmark"),
    height: 52,
    cross: "center",
    gap: 2,
    padding: sides(2, 10, 0, 20),
    children: [
      say(ctx, l, "lqWordmark", face(l, 27), { accent: true, max_lines: 1 }),
      ...(bow ? [{ id: id(), type: "image", image_url: bow, fit: "contain", width: 38, height: 35 } satisfies StudioNode] : []),
      { id: id(), type: "row", width: "fill", height: 1, children: [] },
      topIcon(ctx, l, "search", shop),
      topIcon(ctx, l, "shopping_bag", toCart, {}, true),
      topIcon(ctx, l, "menu", account),
    ],
  };
}

/** The best seller in its leaf, tied with the satin bow, its name and price on a label, the card tucked at its side. */
function tiedGift(ctx: SectionContext): StudioNode {
  const id = idOf(ctx);
  const l = C;
  const bow = sigPhoto(ctx, BOW);
  return {
    id: id(),
    type: "stack",
    name: ctx.w("lqLoved"),
    height: 372,
    margin: sides(20, 0, 0, 0),
    children: [
      {
        id: id(),
        type: "items",
        name: ctx.w("lqLoved"),
        source: "products",
        layout: "list",
        add_button: "none",
        width: "fill",
        query: query(1),
        card: {
          id: id(),
          type: "stack",
          height: 372,
          children: [
            { id: id(), type: "image", bind: "image", width: "fill", height: 324, fit: "cover", cutout: true, margin: sides(0, 45, 0, 45), corners: { top_start: 170, top_end: 26, bottom_end: 170, bottom_start: 26 }, background: "#F7DDE6", dark_background: "#45283B" },
            ...(bow ? [{ id: id(), type: "image", image_url: bow, fit: "contain", width: 166, height: 153, place: { x: 50, y: 88 } } satisfies StudioNode] : []),
            {
              id: id(),
              type: "column",
              gap: 1,
              radius: 16,
              background: l.k.surface,
              dark_background: l.k.darkSurface,
              shadow: "soft",
              padding: sides(10, 14, 10, 14),
              margin: sides(0, 14, 0, 0),
              place: { x: 100, y: 92 },
              width: 136,
              children: [nameOf(ctx, l, { size: 14, weight: 700, line_height: 1.4 }, { max_lines: 1 }), priceRow(ctx, l, 12.5)],
            },
          ],
        },
      },
      // The card's own: it says the name the customer gave.
      sentence(ctx, l, "note", { font: face(l, 18, { weight: 400 }), color: l.k.ink, dark_color: l.k.darkInk, background: "#FFFEFB", dark_background: l.k.darkSurface, width: 146, rotation: 4, margin: sides(0, 0, 0, 14), place: { x: 0, y: 86 } }),
    ],
  };
}

/** What to say, one occasion under the other in the big hand, each opening its flowers. */
function moments(ctx: SectionContext): StudioNode {
  const id = idOf(ctx);
  const l = C;
  return {
    id: id(),
    type: "column",
    name: ctx.w("lqOccasions"),
    padding: sides(0, 18, 0, 18),
    children: OCCASIONS.flatMap((o): StudioNode[] => [
      {
        id: id(),
        type: "row",
        name: ctx.w(o.word),
        cross: "center",
        gap: 12,
        padding: sides(10, 0, 10, 0),
        action: shop,
        children: [say(ctx, l, o.word, face(l, 27), { width: "fill" }), { id: id(), type: "icon", icon: "arrow_forward", icon_size: 21, color: l.k.accent, dark_color: l.k.darkAccent, mirror: true }],
      },
      { id: id(), type: "divider", height: 1, background: l.k.line, dark_background: l.k.darkLine },
    ]),
  };
}

/** The collections as paper tags hung on a ribbon, each a little lower than the one before. */
function hangingTags(ctx: SectionContext): StudioNode {
  const id = idOf(ctx);
  const l = C;
  return {
    id: id(),
    type: "column",
    name: ctx.w("lqCollections"),
    children: [
      { id: id(), type: "row", height: 13, width: "fill", background: l.k.fill, dark_background: l.k.darkFill, children: [] },
      {
        id: id(),
        type: "row",
        scroll: true,
        gap: 14,
        cross: "start",
        padding: sides(0, 18, 12, 18),
        children: COLLECTIONS.map((c, i) => ({
          id: id(),
          type: "column",
          name: ctx.w(c.word),
          width: 132,
          cross: "center",
          action: shop,
          children: [
            { id: id(), type: "row", width: 2, height: [18, 34, 24, 40, 20][i], background: l.k.fill, dark_background: l.k.darkFill, children: [] },
            {
              id: id(),
              type: "column",
              width: 132,
              gap: 9,
              cross: "center",
              background: "#FFFEFB",
              dark_background: l.k.darkSurface,
              corners: { top_start: 26, top_end: 26, bottom_end: 9, bottom_start: 9 },
              shadow: "soft",
              padding: sides(10, 9, 14, 9),
              rotation: [-1.5, 1, -0.5, 1.5, -1][i],
              children: [
                { id: id(), type: "row", width: 11, height: 11, radius: 6, background: l.k.page, dark_background: l.k.darkPage, border_color: l.k.line, dark_border_color: l.k.darkLine, border_width: 1, children: [] },
                sigImage(ctx, l.k, c.photo, { width: 114, height: 112, radius: 10 }),
                say(ctx, l, c.word, face(l, 18), { text_align: "center", max_lines: 2 }),
              ],
            },
          ],
        })),
      },
    ],
  };
}

export function rubanHome(ctx: SectionContext): StudioPage {
  const l = C;
  return { ...page(l, ctx, undefined, [
    rubanTop(ctx),
    clock(ctx, l, { margin: sides(2, 20, 0, 20) }),
    sentence(ctx, l, "sentence", { font: face(l, 36), color: l.k.ink, dark_color: l.k.darkInk, border_color: "#D9552F", dark_border_color: l.k.darkFill, border_width: 1, margin: sides(10, 20, 0, 20) }),
    tiedGift(ctx),
    headOf(ctx, l, "flCanSend", { all: true }),
    rail(ctx, l, "flCanSend", query(10, "newest")),
    headOf(ctx, l, "flOrSay", { size: 24 }),
    moments(ctx),
    headOf(ctx, l, "flCardTitle", { line: "flCardLine", accent: true }),
    sentence(ctx, l, "card", { font: face(l, 25, { weight: 400 }), color: l.k.ink, dark_color: l.k.darkInk, border_color: l.k.fill, dark_border_color: l.k.darkFill, border_width: 1, background: "#FFFEFB", dark_background: l.k.darkSurface, margin: sides(0, 18, 0, 18) }),
    headOf(ctx, l, "flByGift"),
    hangingTags(ctx),
    flash(ctx, l),
    coupon(ctx, l),
    headOf(ctx, l, "flMostSent", { all: true, accent: true }),
    index(ctx, l, "flMostSent", query(5)),
    builder(ctx, l),
    headOf(ctx, l, "flAllFlowers", { all: true }),
    twoByTwo(ctx, l, "flAllFlowers", query(6, "newest")),
    headOf(ctx, l, "lqKindWords"),
    kindWords(ctx, l, "stacked"),
    sentence(ctx, l, "bar", { pin: "bottom", background: "#3B2145", dark_background: "#4A2F55", border_color: "#E5673D", dark_border_color: "#FF9466", border_width: 1, margin: sides(4, 16, 10, 16) }),
  ]), show_tabs: false };
}

// ——— D · Majorelle ———

/** The most sent, one at a time, its big number behind it. */
function numbered(ctx: SectionContext): StudioNode {
  const l = D;
  return { ...rail(ctx, l, "flMostSent", query(10), 214, 236), gap: 16 };
}

/** A white capsule: the menu, the shop's name, the bag as its count. */
function majorelleTop(ctx: SectionContext): StudioNode {
  const id = idOf(ctx);
  const l = D;
  return {
    id: id(),
    type: "row",
    name: ctx.w("lqWordmark"),
    height: 54,
    cross: "center",
    radius: 27,
    background: l.k.surface,
    dark_background: l.k.darkSurface,
    shadow: "soft",
    padding: sides(0, 7, 0, 7),
    margin: sides(4, 16, 0, 16),
    children: [
      topIcon(ctx, l, "menu", account),
      say(ctx, l, "lqWordmark", face(l, 21), { width: "fill", text_align: "center", max_lines: 1 }),
      topIcon(ctx, l, "shopping_bag", toCart, { width: 40, height: 40, radius: 20, background: "#E3245C", dark_background: "#E3245C", children: [{ id: id(), type: "icon", icon: "shopping_bag", icon_size: 21, color: "#FFFFFF", dark_color: "#FFFFFF", cart_count: true }] }),
    ],
  };
}

function stageHero(ctx: SectionContext): StudioNode {
  const id = idOf(ctx);
  const l = D;
  return {
    id: id(),
    type: "items",
    name: ctx.w("lqLoved"),
    title: ctx.w("flStageWord"),
    source: "products",
    layout: "carousel",
    showcase: { style: "stage", height: 376, button: "cart", facts: true, accent: "#D94A72", dark_accent: "#FF8FAE" },
    autoplay: true,
    interval_ms: 6000,
    font: face(l, 40),
    color: l.k.ink,
    dark_color: l.k.darkInk,
    query: query(5),
    margin: sides(0, 16, 0, 16),
    card: {
      id: id(),
      type: "column",
      gap: 10,
      radius: l.radius,
      background: l.k.surface,
      dark_background: l.k.darkSurface,
      padding: sides(3, 20, 20, 20),
      children: [nameOf(ctx, l, face(l, 19), { max_lines: 1 }), priceRow(ctx, l, 16.5)],
    },
  };
}

/** The collections as a bento: a wide tile, then two and two. */
function bento(ctx: SectionContext, l: Flora): StudioNode {
  const sizes = ["wide", "small", "small", "small", "small"] as const;
  return {
    id: idOf(ctx)(),
    type: "bento",
    name: ctx.w("lqCollections"),
    columns: 2,
    gap: 10,
    radius: l.radius,
    bento: { caption: "glass", row: 138 },
    margin: sides(0, 16, 0, 16),
    entries: COLLECTIONS.map((c, i) => sigEntry(ctx, { title: c.word }, { size: sizes[i]!, image_url: sigPhoto(ctx, c.photo), action: shop, icon: "local_florist" })),
  };
}

export function majorelleHome(ctx: SectionContext): StudioPage {
  const l = D;
  return page(l, ctx, undefined, [
    majorelleTop(ctx),
    clock(ctx, l, { margin: sides(12, 20, 0, 20), self_align: "center" }),
    stageHero(ctx),
    headOf(ctx, l, "flEveryGift", { size: 26 }),
    bento(ctx, l),
    flash(ctx, l),
    headOf(ctx, l, "flMostSent", { all: true }),
    numbered(ctx),
    coupon(ctx, l),
    builder(ctx, l),
    headOf(ctx, l, "lqAsk"),
    arches(ctx, l, 96, 96, even(48)),
    headOf(ctx, l, "flAllFlowers", { all: true }),
    twoByTwo(ctx, l, "flAllFlowers", query(8, "newest")),
    headOf(ctx, l, "lqKindWords"),
    kindWords(ctx, l),
  ]);
}

// ——— E · Herbier ———

function bloomHero(ctx: SectionContext): StudioNode {
  const id = idOf(ctx);
  const l = E;
  return {
    id: id(),
    type: "items",
    name: ctx.w("flTurn"),
    source: "products",
    layout: "carousel",
    showcase: { style: "bloom", height: 392, button: "open", facts: true, accent: "#DE4327", dark_accent: "#FF9177" },
    color: l.k.ink,
    dark_color: l.k.darkInk,
    query: query(20),
    margin: sides(12, 16, 0, 16),
    card: {
      id: id(),
      type: "column",
      gap: 2,
      radius: l.radius,
      background: l.k.surface,
      dark_background: l.k.darkSurface,
      padding: sides(2, 78, 15, 20),
      children: [nameOf(ctx, l, face(l, 17, { line_height: 1.4 })), priceRow(ctx, l, 15.5)],
    },
  };
}

/** The collections as the greenhouse's rooms: tall panes that peek, the name on glass at each foot. */
function rooms(ctx: SectionContext): StudioNode {
  const id = idOf(ctx);
  const l = E;
  return {
    id: id(),
    type: "slider",
    name: ctx.w("flWalk"),
    height: 380,
    per_view: 1.25,
    gap: 12,
    dots: false,
    padding: sides(0, 0, 0, 18),
    children: COLLECTIONS.map((c) => ({
      id: id(),
      type: "photo_hero",
      name: ctx.w(c.word),
      image_url: sigPhoto(ctx, c.photo),
      height: "fill",
      radius: l.radius,
      background: "#24503A",
      align: "end",
      padding: sides(12, 12, 12, 12),
      action: shop,
      children: [
        {
          id: id(),
          type: "row",
          cross: "center",
          gap: 10,
          width: "fill",
          radius: 16,
          background: "#FFFFFF",
          dark_background: "#FFFFFF",
          padding: sides(12, 14, 12, 16),
          children: [
            { id: id(), type: "text", text: ctx.w(c.word), width: "fill", max_lines: 1, color: l.k.ink, dark_color: l.k.ink, font: face(l, 17) },
            { id: id(), type: "icon", icon: "arrow_forward", icon_size: 20, color: l.k.accent, dark_color: l.k.accent, mirror: true },
          ],
        },
      ],
    })),
  };
}

export function herbierHome(ctx: SectionContext): StudioPage {
  const id = idOf(ctx);
  const l = E;
  return page(l, ctx, undefined, [
    {
      id: id(),
      type: "stack",
      name: ctx.w("flEveryFlower"),
      children: [
        // The sun over the greenhouse, half out of the page.
        { id: id(), type: "row", width: 76, height: 128, corners: { top_start: 64, top_end: 0, bottom_end: 0, bottom_start: 64 }, background: "#FBE7B9", dark_background: "#4B4326", place: { x: 100, y: 26 }, children: [] },
        {
          id: id(),
          type: "column",
          width: "fill",
          children: [
            {
              id: id(),
              type: "row",
              name: ctx.w("lqWordmark"),
              height: 52,
              cross: "center",
              padding: sides(2, 18, 0, 22),
              children: [say(ctx, l, "lqWordmark", face(l, 22), { width: "fill", max_lines: 1 }), topIcon(ctx, l, "shopping_bag", toCart, { radius: 22, background: l.k.surface, dark_background: l.k.darkSurface }, true)],
            },
            clock(ctx, l, { margin: sides(4, 22, 0, 22) }),
            { id: id(), type: "row", gap: 7, cross: "center", padding: sides(4, 22, 0, 22), children: [say(ctx, l, "flEveryFlower", face(l, 26)), say(ctx, l, "flOneFlower", face(l, 26), { accent: true })] },
            say(ctx, l, "flTurn", { size: 13.5, line_height: 1.5 }, { muted: true, margin: sides(4, 22, 0, 22) }),
          ],
        },
      ],
    },
    bloomHero(ctx),
    headOf(ctx, l, "flWalk", { all: true }),
    rooms(ctx),
    flash(ctx, l, "carousel"),
    coupon(ctx, l, "glass"),
    headOf(ctx, l, "flByName", { all: true }),
    index(ctx, l, "flByName", query(8, "newest")),
    builder(ctx, l),
    headOf(ctx, l, "lqAsk"),
    arches(ctx, l, 124, 92, even(18)),
    headOf(ctx, l, "lqKindWords"),
    kindWords(ctx, l, "stacked"),
  ]);
}

// ——— F · Atelier ———

/** The occasions as small photos in the look's shape, their names under them. */
function arches(ctx: SectionContext, l: Flora, width: number, height: number, corners: StudioCorners): StudioNode {
  const id = idOf(ctx);
  return {
    id: id(),
    type: "row",
    name: ctx.w("lqOccasions"),
    scroll: true,
    gap: 14,
    cross: "start",
    padding: sides(0, 18, 0, 18),
    children: OCCASIONS.map((o) => ({
      id: id(),
      type: "column",
      name: ctx.w(o.word),
      width,
      gap: 8,
      cross: "center",
      action: shop,
      children: [sigImage(ctx, l.k, o.photo, { width, height, corners }), say(ctx, l, o.word, { size: 13.5, weight: 600 }, { text_align: "center", max_lines: 1 })],
    })),
  };
}

/** The menu, the shop's name in the magazine's hand, the bag, a hairline under them. */
function atelierTop(ctx: SectionContext): StudioNode[] {
  const id = idOf(ctx);
  const l = F;
  return [
    {
      id: id(),
      type: "row",
      name: ctx.w("lqWordmark"),
      height: 52,
      cross: "center",
      padding: sides(2, 12, 0, 12),
      children: [topIcon(ctx, l, "menu", shop), say(ctx, l, "lqWordmark", face(l, 28, { weight: 700, line_height: 1.2 }), { width: "fill", text_align: "center", accent: true, max_lines: 1 }), topIcon(ctx, l, "shopping_bag", toCart, {}, true)],
    },
    { id: id(), type: "divider", height: 1, background: l.k.line, dark_background: l.k.darkLine },
  ];
}

/** The photo in the arch, the wax seal on its edge and the newest bouquet on its tag. */
function archHero(ctx: SectionContext): StudioNode {
  const id = idOf(ctx);
  const l = F;
  const seal = sigPhoto(ctx, SEAL);
  return {
    id: id(),
    type: "stack",
    name: ctx.w("lqAtelier"),
    height: 362,
    margin: sides(18, 0, 0, 0),
    children: [
      { ...sigImage(ctx, l.k, "/flower-photos/looks/workbench.jpg", { width: "fill", height: 330, corners: { top_start: 160, top_end: 160, bottom_end: 6, bottom_start: 6 } }), margin: sides(0, 52, 0, 52), action: shop },
      {
        id: id(),
        type: "stack",
        width: 94,
        height: 94,
        margin: sides(0, 20, 0, 0),
        place: { x: 100, y: 70 },
        action: shop,
        children: [
          ...(seal ? [{ id: id(), type: "image", image_url: seal, fit: "contain", width: 94, height: 94 } satisfies StudioNode] : [{ id: id(), type: "row", width: 94, height: 94, radius: 47, background: "#7A2440", dark_background: "#7A2440", children: [] } satisfies StudioNode]),
          { id: id(), type: "text", text: ctx.w("flArrivesToday"), color: "#F7EFE6", dark_color: "#F7EFE6", text_align: "center", max_lines: 2, width: 66, font: face(l, 16, { line_height: 1.35 }), place: { x: 50, y: 50 } },
        ],
      },
      {
        id: id(),
        type: "items",
        name: ctx.w("lqLoved"),
        source: "products",
        layout: "list",
        add_button: "none",
        width: 176,
        margin: sides(0, 0, 0, 20),
        place: { x: 0, y: 100 },
        query: query(1),
        card: {
          id: id(),
          type: "row",
          gap: 10,
          cross: "center",
          radius: 6,
          background: l.k.surface,
          dark_background: l.k.darkSurface,
          shadow: "soft",
          padding: sides(9, 14, 9, 14),
          children: [
            { id: id(), type: "row", width: 11, height: 11, radius: 6, border_color: "#C08A4A", dark_border_color: "#C08A4A", border_width: 2, children: [] },
            { id: id(), type: "column", width: "fill", children: [nameOf(ctx, l, face(l, 18, { weight: 700 }), { max_lines: 1 }), priceRow(ctx, l, 12.5)] },
          ],
        },
      },
    ],
  };
}

/** Four occasions across the page, a bouquet of each standing in its arch. */
function fourArches(ctx: SectionContext): StudioNode {
  const id = idOf(ctx);
  const l = F;
  const four: readonly [string, SectionWord][] = [
    [CUT("red-in-fuchsia"), "lqLove"],
    [CUT("mixed-meadow"), "lqBirthday"],
    [CUT("white-in-pink"), "lqNewBaby"],
    [CUT("white-lily-vase"), "flGetWell"],
  ];
  return {
    id: id(),
    type: "row",
    name: ctx.w("lqOccasions"),
    gap: 16,
    padding: sides(0, 20, 0, 20),
    children: four.map(([photo, word]) => ({
      id: id(),
      type: "column",
      name: ctx.w(word),
      width: "fill",
      gap: 4,
      cross: "center",
      action: shop,
      children: [sigImage(ctx, l.k, photo, { width: "fill", height: 78, fit: "contain", cutout: true, corners: { top_start: 40, top_end: 40, bottom_end: 5, bottom_start: 5 }, background: l.tint.day, dark_background: l.tint.night }), say(ctx, l, word, { size: 12.5 }, { text_align: "center", max_lines: 1 })],
    })),
  };
}

/** The shop's story: a photo from the workshop, the owner's words, the way to the page. */
function storyBlock(ctx: SectionContext): StudioNode {
  const id = idOf(ctx);
  const l = F;
  return {
    id: id(),
    type: "column",
    name: ctx.w("flStory"),
    gap: 14,
    margin: sides(36, 0, 0, 0),
    padding: sides(28, 20, 30, 20),
    background: "#F3ECE2",
    dark_background: l.k.darkSurface,
    children: [
      sigImage(ctx, l.k, P("atelier"), { width: "fill", height: 230, radius: 6 }),
      say(ctx, l, "flStory", face(l, 32)),
      say(ctx, l, "flStoryText", { size: 15, line_height: 1.7 }, { muted: true }),
      say(ctx, l, "flSeeStory", { size: 14, weight: 700, underline: true }, { accent: true, action: story(ctx) }),
    ],
  };
}

export function atelierHome(ctx: SectionContext): StudioPage {
  const id = idOf(ctx);
  const l = F;
  return page(l, ctx, undefined, [
    ...atelierTop(ctx),
    {
      id: id(),
      type: "column",
      name: ctx.w("flHandTied"),
      gap: 2,
      padding: sides(12, 24, 0, 24),
      children: [
        { id: id(), type: "row", gap: 10, cross: "center", margin: sides(0, 0, 4, 0), children: [{ id: id(), type: "row", width: 30, height: 1, background: "#4C6553", dark_background: "#A9C3B0", children: [] }, { id: id(), type: "text", text: ctx.w("flHandTied"), font: { size: 13 }, color: "#4C6553", dark_color: "#A9C3B0" }] },
        say(ctx, l, "flThisMorning", face(l, 34, { line_height: 1.35 })),
        say(ctx, l, "flByEvening", face(l, 34, { line_height: 1.35 }), { accent: true }),
      ],
    },
    archHero(ctx),
    headOf(ctx, l, "flForWhom", { size: 21, allWord: "lqOccasions", padding: sides(14, 20, 8, 20) }),
    fourArches(ctx),
    headOf(ctx, l, "lqLoved", { all: true, size: 30 }),
    rail(ctx, l, "lqLoved", query(8), 172, 226),
    flash(ctx, l),
    storyBlock(ctx),
    headOf(ctx, l, "lqCollections", { all: true, size: 30 }),
    bento(ctx, l),
    coupon(ctx, l),
    builder(ctx, l),
    headOf(ctx, l, "lqEdit", { size: 30 }),
    index(ctx, l, "lqEdit", query(5, "newest")),
    headOf(ctx, l, "lqKindWords", { size: 30 }),
    kindWords(ctx, l),
  ]);
}

// ——— The pages after the home ———

/** Over the app's own shop, cart and orders, in the look. */
function floraOver(l: Flora, photo: string) {
  return (name: string, ctx: SectionContext): StudioNode[] | null => {
    const id = idOf(ctx);
    switch (name) {
      case "cart":
        return [
          {
            id: id(),
            type: "row",
            name: ctx.w("lqCartNote"),
            gap: 12,
            cross: "center",
            radius: l.radius,
            padding: sides(14, 16, 14, 14),
            margin: sides(10, 16, 4, 16),
            background: l.tint.day,
            dark_background: l.k.darkSurface,
            children: [
              { id: id(), type: "icon", icon: "redeem", icon_size: 22, color: l.k.onFill, dark_color: l.k.darkOnFill, background: l.k.fill, dark_background: l.k.darkFill, radius: 40, padding: sides(10, 10, 10, 10) },
              say(ctx, l, "lqCartNote", { size: 13.5, weight: 600, line_height: 1.45 }, { width: "fill", max_lines: 3 }),
            ],
          },
          coupon(ctx, l),
        ];
      case "orders": {
        const step = (title: SectionWord, text: SectionWord, highlight = false) => sigEntry(ctx, { title, text }, highlight ? { highlight: true } : {});
        return [
          { ...sigImage(ctx, l.k, photo, { width: "fill", height: 150, radius: l.radius }), margin: sides(8, 16, 0, 16) },
          headOf(ctx, l, "lqTrackTitle", { padding: sides(18, 18, 8, 18) }),
          {
            id: id(),
            type: "timeline",
            name: ctx.w("lqTrackTitle"),
            timeline: { style: "vertical", source: "latest_order" },
            color: l.k.ink,
            dark_color: l.k.darkInk,
            background: l.k.surface,
            dark_background: l.k.darkSurface,
            radius: l.radius,
            padding: sides(16, 14, 16, 14),
            margin: sides(0, 16, 6, 16),
            entries: [step("lqTrack1", "lqTrack1Text", true), step("lqTrack2", "lqTrack2Text"), step("lqTrack3", "lqTrack3Text"), step("lqTrack4", "lqTrack4Text")],
          },
        ];
      }
      default:
        return null;
    }
  };
}

/** The look's page of a product: its photo in the look's frame, its name with its last word in the look's colour, its price, what goes with it, one capsule to buy it. */
function productPage(ctx: SectionContext, l: Flora, o: { frame: "petal" | "orbit" | "glass" | "arch" }) {
  const ink = { color: l.k.ink, dark_color: l.k.darkInk } as const;
  const lit = { accent: l.k.fill, dark_accent: l.k.darkFill } as const;
  const tone = { accent: l.k.accent, dark_accent: l.k.darkAccent } as const;
  const gap = (top: number) => sides(top, 20, 0, 20);
  const centred = l === F;
  // Under the round Back over the page's top.
  const photo: ProductPagePart = { type: "product_gallery", look: o.frame, ...tone, node: { aspect_ratio: l === F ? 0.98 : l === D ? 1 : 1.04, margin: sides(l === D ? 0 : 60, 0, l === C || l === F ? 14 : 0, 0) } };
  // Ruban's satin bow at the petal's foot, Atelier's wax seal on the arch.
  const sign = l === C ? sigPhoto(ctx, BOW) : l === F ? sigPhoto(ctx, SEAL) : null;
  const gallery: ProductPageItem = sign
    ? { id: idOf(ctx)(), type: "stack", children: [productPart(ctx, photo), { id: idOf(ctx)(), type: "image", image_url: sign, fit: "contain", ...(l === C ? { width: 168, height: 92, place: { x: 50, y: 100 } } : { width: 84, height: 84, margin: sides(0, 14, 0, 0), place: { x: 100, y: 78 } }) }] }
    : photo;
  const name: ProductPageItem = { type: "product_title", look: "accent", ...tone, node: { ...ink, font: face(l, centred ? 34 : 29), margin: l === D ? sides(62, 20, 0, 20) : gap(18), ...(centred ? { text_align: "center" } : {}) } };
  const price: ProductPageItem = { type: "product_price", look: "sale", node: { ...ink, font: { size: 21, weight: 700 }, margin: gap(6), ...(centred ? { text_align: "center" as const } : {}) } };
  const sizes: ProductPageItem = { type: "product_variants", look: "chips", ...lit, node: { ...ink, margin: gap(20) } };
  const more: ProductPageItem = { type: "product_related", related: "addons", look: "grid", node: { ...ink, margin: gap(22) } };
  const when: ProductPageItem = { type: "product_delivery", look: "card", ...tone, node: { ...ink, background: l.tint.day, dark_background: l.k.darkSurface, radius: l.radius, margin: sides(22, 16, 0, 16), padding: sides(14, 16, 14, 16) }, title: "lqDeliveryLine" };
  const about: ProductPageItem = { type: "product_description", look: l === D ? "accordion" : "plain", text: "flAbout", node: { ...ink, margin: gap(26) } };
  const said: ProductPageItem = { type: "product_reviews", look: l === F ? "bars" : "summary", ...lit, node: { ...ink, margin: gap(26) } };
  const goes: ProductPageItem = { type: "product_related", look: l === E ? "grid" : "carousel", rows: l === E ? 4 : 8, text: "flGoesWell", node: { ...ink, margin: sides(30, 20, 28, 20) } };
  const card = sentence(ctx, l, "card", { font: face(l, 25, { weight: 400 }), color: l.k.ink, dark_color: l.k.darkInk, border_color: l.k.fill, dark_border_color: l.k.darkFill, border_width: 1, background: "#FFFEFB", dark_background: l.k.darkSurface, margin: sides(24, 18, 0, 18) });
  const buy: ProductPageItem = { type: "product_buy", look: "bar", ...lit, node: { pin: "bottom", padding: sides(8, 14, 8, 14), ...ink } };
  const order: Record<typeof o.frame, ProductPageItem[]> = {
    // Ruban ties the gift: what goes with it and the card before the words.
    petal: [gallery, name, price, sizes, card, more, when, about, said, goes, buy],
    orbit: [name, price, gallery, sizes, when, more, about, said, goes, buy],
    glass: [gallery, name, price, about, sizes, when, more, goes, said, buy],
    arch: [gallery, name, price, about, sizes, more, card, when, said, goes, buy],
  };
  return mixedProductPage(ctx, { background: l.k.page, dark_background: l.k.darkPage }, order[o.frame]);
}

/** Atelier's page of the shop's story, in the owner's words. */
function storyPage(ctx: SectionContext): StudioPage {
  const l = F;
  return page(l, ctx, { type: "title", buttons: ["cart"], ...signatureHeader(l.k, "brand") }, [
    sigImage(ctx, l.k, P("atelier"), { width: "fill", height: 320, corners: { top_start: 170, top_end: 170, bottom_end: 6, bottom_start: 6 }, margin: sides(16, 34, 0, 34) }),
    { ...say(ctx, l, "flStory", face(l, 37)), padding: sides(26, 24, 0, 24) },
    { ...say(ctx, l, "flStoryText", { size: 16, line_height: 1.8 }), padding: sides(10, 24, 0, 24) },
    button(ctx, l, "lqShopAll", shop, { margin: sides(22, 24, 0, 24) }),
  ]);
}

/** A look's tabs, by the approved picture: each its words, icon and where it goes. */
const tab = (id: string, label: string, icon: string, target: LayoutTab["target"]): LayoutTab => ({ id, label, icon, target });
const to = (name: NonNullable<Action["screen"]>): LayoutTab["target"] => ({ type: "screen", screen: name });
const HOME: LayoutTab["target"] = { type: "page", page_slug: "home" };
const FIND_PAGE = "find";
const majorelleTabs = (): LayoutTab[] => [tab("home", "Home", "home", HOME), tab("shop", "Shop", "grid_view", to("search")), tab(FIND_PAGE, "Search", "search", { type: "page", page_slug: FIND_PAGE }), tab("wishlist", "Saved", "favorite", to("favorites")), tab("cart", "Cart", "shopping_bag", to("cart"))];
const herbierTabs = (): LayoutTab[] => [tab("home", "Greenhouse", "home", HOME), tab("shop", "Index", "grid_view", to("search")), tab("cart", "Send a gift", "redeem", to("cart")), tab("account", "Account", "person", to("account"))];
const atelierTabs = (): LayoutTab[] => [tab("home", "Home", "home", HOME), tab("shop", "Shop", "grid_view", to("search")), tab("cart", "Send a gift", "redeem", to("cart")), tab("wishlist", "Favorites", "favorite", to("favorites")), tab("account", "Account", "person", to("account"))];

/** Majorelle's Search: the field, who the flowers are for and the collections. */
function findPage(ctx: SectionContext): StudioPage {
  const l = D;
  return page(l, ctx, { type: "title", buttons: ["cart"], ...signatureHeader(l.k, "glass") }, [
    { id: idOf(ctx)(), type: "search", source: "products", text: ctx.w("lqShopHead"), height: 52, radius: 26, background: l.k.surface, dark_background: l.k.darkSurface, color: l.k.muted, dark_color: l.k.darkMuted, margin: sides(12, 16, 0, 16) },
    headOf(ctx, l, "lqAsk"),
    arches(ctx, l, 96, 96, even(48)),
    headOf(ctx, l, "flEveryGift", { size: 26 }),
    bento(ctx, l),
  ]);
}

/** Majorelle's account, opened from the menu: its bar has no tab for it. Its Sign out as every demo's (lib/studio/demo-pages.ts `accountSignOut`). */
const accountPage = (ctx: SectionContext) => ({
  slug: "account",
  title: "tabAccount" as SectionWord,
  studio: {
    body: {
      id: idOf(ctx)(),
      type: "column",
      children: [
        { id: idOf(ctx)(), type: "button", name: "Sign out", text: ctx.w("signOut"), action: { type: "sign_out" }, visibility: "signed_in", width: "fill", height: 48, radius: 14, border_color: "#B42318", dark_border_color: "#F0907F", border_width: 1.5, color: "#B42318", dark_color: "#F0907F", font: { size: 15, weight: 700 }, text_align: "center", margin: sides(16, 16, 16, 16) },
      ],
    },
    screen: "account",
  } satisfies StudioPage,
});

// ——— The four designs ———

const checkout = (l: Flora, chips: CheckoutLook["chips"], radius: number): CheckoutLook => ({ look: "gift", mode: "gift", style: "steps", chips, surface: "plain", radius, accent: l.k.fill, dark_accent: l.k.darkFill });

const MENU = ["orders", "wishlist", "notifications", "settings", "help", "privacy", "terms"] as const;
const SUBTITLE = {
  en: "Sign in to send flowers, follow your orders and keep your cards.",
  ar: "سجّل الدخول لترسل الزهور وتتابع طلباتك وتحتفظ ببطاقاتك.",
  tr: "Çiçek göndermek, siparişlerinizi izlemek ve kartlarınızı saklamak için giriş yapın.",
} as const;

const RUBAN_SCREENS = signatureScreens({ style: "photo", photo: P("ranunculus"), title: { en: "Who are the flowers for?", ar: "لمن هذه الزهور؟", tr: "Çiçekler kime?" }, subtitle: SUBTITLE, menu: "card", first: MENU });
const MAJORELLE_SCREENS = signatureScreens({ style: "photo", photo: P("blush-bouquet"), title: { en: "Flowers for every moment", ar: "زهور لكل لحظة", tr: "Her an için çiçekler" }, subtitle: SUBTITLE, menu: "cover", first: MENU });
const HERBIER_SCREENS = signatureScreens({ style: "photo", photo: P("stems"), title: { en: "Welcome to the greenhouse", ar: "أهلًا بك في الصوبة", tr: "Seraya hoş geldiniz" }, subtitle: SUBTITLE, menu: "tiles", first: MENU });
const ATELIER_SCREENS = signatureScreens({ style: "photo", photo: P("garden-jug"), title: { en: "Welcome to the atelier", ar: "أهلًا بك في المشغل", tr: "Atölyeye hoş geldiniz" }, subtitle: SUBTITLE, menu: "plain", first: MENU });

const pagesLook = (l: Flora) => ({ header: { background: l.k.page, color: l.k.ink, dark_background: l.k.darkPage, dark_color: l.k.darkInk, font: face(l, 22, { weight: 700 }) }, background: l.k.page, dark_background: l.k.darkPage });
/** The look's own page and cards on every screen, the shop's and the account's too, by day and by night. */
const pageColours = (l: Flora) => ({ light_background: l.k.page, light_surface: l.k.surface, dark_background: l.k.darkPage, dark_surface: l.k.darkSurface });
const FITS = { types: ["store"], plain: true } as const satisfies SignatureDesign["template"]["fits"];

export const RUBAN_C: SignatureDesign = {
  demo: "flowers",
  variant: "c",
  template: { id: "flowers_signature_c", icon: "redeem", fits: FITS },
  home: rubanHome,
  over: floraOver(C, P("ranunculus")),
  tabs: leqaaTabs,
  pages: (ctx) => [productPage(ctx, C, { frame: "petal" })],
  bar: signatureBar(C.k, { design: "minimal", labels: "always", active: C.k.accent, dark_active: C.k.darkAccent }),
  look: pagesLook(C),
  chrome: { header: "large", system: "large" },
  isNew: true,
  project: {
    primary: C.k.fill,
    appearance: { secondary_color: "#3B2145", font: "DM Sans", font_family: "Instrument Sans", arabic_font: "Almarai", ...pageColours(C) },
    screens: (platform) => ({ ...RUBAN_SCREENS(platform), shop: { look: "petal" }, checkout: checkout(C, "pill", 24) }),
  },
};

export const MAJORELLE_D: SignatureDesign = {
  demo: "flowers",
  variant: "d",
  template: { id: "flowers_signature_d", icon: "panorama", fits: FITS },
  home: majorelleHome,
  over: floraOver(D, P("blush-bouquet")),
  tabs: majorelleTabs,
  pages: (ctx) => [{ slug: FIND_PAGE, title: "flFind" as SectionWord, studio: findPage(ctx) }, accountPage(ctx), productPage(ctx, D, { frame: "orbit" })],
  bar: signatureBar(D.k, { design: "minimal", background: D.k.surface, dark_background: D.k.darkSurface, labels: "always", radius: 32, margin: 16 }),
  look: pagesLook(D),
  chrome: { header: "glass", system: "glass" },
  isNew: true,
  project: {
    primary: D.k.fill,
    appearance: { secondary_color: "#4A2438", font: "DM Sans", font_family: "Readex Pro", arabic_font: "Readex Pro", ...pageColours(D) },
    screens: (platform) => ({ ...MAJORELLE_SCREENS(platform), shop: { look: "tint" }, checkout: checkout(D, "pill", 26) }),
  },
};

export const HERBIER_E: SignatureDesign = {
  demo: "flowers",
  variant: "e",
  template: { id: "flowers_signature_e", icon: "yard", fits: FITS },
  home: herbierHome,
  over: floraOver(E, P("stems")),
  tabs: herbierTabs,
  pages: (ctx) => [productPage(ctx, E, { frame: "glass" })],
  bar: signatureBar(E.k, { design: "minimal", background: E.k.surface, dark_background: E.k.darkSurface, labels: "always", radius: 26 }),
  look: pagesLook(E),
  chrome: { header: "brand", system: "brand" },
  isNew: true,
  project: {
    primary: E.k.fill,
    appearance: { secondary_color: "#DE4327", font: "DM Sans", font_family: "Alexandria", arabic_font: "Alexandria", ...pageColours(E) },
    screens: (platform) => ({ ...HERBIER_SCREENS(platform), shop: { look: "glass" }, checkout: checkout(E, "square", 22) }),
  },
};

export const ATELIER_F: SignatureDesign = {
  demo: "flowers",
  variant: "f",
  template: { id: "flowers_signature_f", icon: "menu_book", fits: FITS },
  home: atelierHome,
  over: floraOver(F, P("atelier")),
  tabs: atelierTabs,
  pages: (ctx) => [{ slug: STORY_PAGE, title: "flStory" as SectionWord, studio: storyPage(ctx) }, productPage(ctx, F, { frame: "arch" })],
  bar: signatureBar(F.k, { design: "minimal", labels: "always" }),
  look: pagesLook(F),
  chrome: { header: "brand", system: "brand" },
  isNew: true,
  project: {
    primary: F.k.fill,
    appearance: { secondary_color: "#C08A4A", font: "DM Sans", font_family: "DM Sans", arabic_font: "IBM Plex Sans Arabic", ...pageColours(F) },
    screens: (platform) => ({ ...ATELIER_SCREENS(platform), shop: { look: "arch" }, checkout: checkout(F, "square", 8) }),
  },
};
