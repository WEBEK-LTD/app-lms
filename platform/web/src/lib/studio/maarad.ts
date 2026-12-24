import type { Action, StudioNode, StudioPage, StudioSides } from "../pages/types";
import type { TemplateProject } from "./academy";
import { translating } from "./demo-templates";
import { clothesTabs } from "./demo-designs/clothes-signature";
import { sigTexts } from "./demo-designs/food-signature-parts";
import { signatureScreens } from "./demo-designs/signature";
import { yallappPhoto } from "./photo-food";
import { productPageOf } from "./product-page";
import type { StudioScreens } from "./screens";
import type { SectionContext, SectionWord, TemplateInfo } from "./sections";
import { kit, pageHeader, pageOn, type ShowroomInk } from "./showroom-templates";

/**
 * 289 Maarad (مَعرض), the clothes marketplace: a store whose pieces come
 * from many boutiques, as one premium template for the whole project,
 * beside Lujain's looks and made only of Studio's elements, so every part
 * is the owner's to change.
 *
 * Light and editorial: near-black ink on warm paper, each part on a white
 * sheet with its number in the one red, its kicker and a hairline, its
 * title in Alexandria (Readex Pro for the rest, both with Arabic). By night
 * the same on charcoal with a brighter red. No gradient, no glow.
 *
 * The home: the codes and promises running by on an ink band, the search,
 * the boutiques' stories, three covers that turn by themselves, then
 * numbered: the categories, the boutiques (the `boutiques` element as a
 * rail), the flash sale with its countdown, the shop's public code, the new
 * arrivals, the evening edit on a photo, more boutiques as logos, the best
 * sellers, every category as rows, little luxuries (the cheapest first),
 * what was seen lately, and the four promises. Every list is the shop's own
 * (its products, its boutiques, its sale and code), the samples till the
 * owner adds theirs (lib/samples/maarad.ts). Its product page, cart and
 * boutiques' pages take its colours. The photos are the platform's
 * (public/clothes-photos, CC0 1.0, credited). Material Symbols Rounded only.
 */

export const MAARAD_IDS = ["clothes_maarad"] as const;
export type MaaradId = (typeof MAARAD_IDS)[number];
export const MAARAD_TEMPLATE_ID: MaaradId = "clothes_maarad";

/** Its launch screen's mark until the app has its own icon (public/maarad/mark-maarad.png). */
export const MAARAD_MARKS: Record<MaaradId, string> = { clothes_maarad: "/maarad/mark-maarad.png" };

/** The marketplace it is shown as on the website (its pictures); a customer's app always shows its own name. */
export const MAARAD_SHOWCASE_NAMES: Record<MaaradId, Record<"en" | "ar" | "tr", string>> = {
  clothes_maarad: { en: "Maarad", ar: "مَعرض", tr: "Maarad" },
};

/** Paper, white sheets and ink with one red by day; charcoal sheets and a brighter red by night. */
export const MAARAD_INK: ShowroomInk = {
  page: "#F7F6F3",
  darkPage: "#0E0E10",
  surface: "#FFFFFF",
  darkSurface: "#18181B",
  line: "#E8E5DF",
  darkLine: "#2A2A2E",
  ink: "#111113",
  darkInk: "#F2F0EC",
  muted: "#6B6862",
  darkMuted: "#A3A19C",
  accent: "#C2311A",
  darkAccent: "#FF5A3C",
  onAccent: "#FFFFFF",
};

/** The second ground: behind the photos while they load, the delivery card. */
export const MAARAD_TINT = { day: "#EFEDE8", night: "#222226" } as const;

/** The display face (titles, the covers' headlines); the app's own is Readex Pro. */
const DISPLAY = "Alexandria";
const BODY = "Readex Pro";
/** The shade over the photos: the ink's own, never pure black. */
const SHADE = "#111113";
const WHITE = "#FFFFFF";
/** The shop's public code (the sample coupon, lib/samples/maarad.ts). */
export const MAARAD_COUPON_CODE = "NEW20";

const K = MAARAD_INK;
const sides = (top: number, end: number, bottom: number, start: number): StudioSides => ({ top, end, bottom, start });
const SHOP: Action = { type: "screen", screen: "search" };
const press: StudioNode["motion"] = { press: "shrink" };
const rise = (delay = 0): StudioNode["motion"] => ({ enter: "slide_up", duration_ms: 480, ...(delay ? { delay_ms: delay } : {}) });

/** One of the platform's clothes photos at its address (null where the context draws no pictures). */
export function maaradPhoto(ctx: SectionContext, name: string): string | null {
  return yallappPhoto(ctx, `/clothes-photos/${name}.jpg`);
}

/** A white sheet on the paper: a part of the home, its corners round, its children at their own sides. */
function sheet(ctx: SectionContext, name: SectionWord, children: StudioNode[], extra: Partial<StudioNode> = {}): StudioNode {
  const { id } = kit(ctx, K);
  return {
    id: id(),
    type: "column",
    name: ctx.w(name),
    gap: 12,
    radius: 28,
    padding: sides(18, 0, 18, 0),
    margin: sides(12, 12, 0, 12),
    background: K.surface,
    dark_background: K.darkSurface,
    motion: rise(),
    ...extra,
    children,
  };
}

/** A part's label: its number in red, its kicker and a hairline to the end, a quiet "See all" after it. */
function label(ctx: SectionContext, n: string, kicker: SectionWord, link: Action | null): StudioNode {
  const { id, say, plain } = kit(ctx, K);
  return {
    id: id(),
    type: "row",
    name: ctx.w(kicker),
    gap: 8,
    cross: "center",
    padding: sides(0, 16, 0, 16),
    children: [
      plain(n, { family: BODY, size: 12, weight: 700, letter_spacing: 0.6 }, { color: K.accent, dark_color: K.darkAccent, max_lines: 1 }),
      say(kicker, { size: 12, weight: 500, letter_spacing: 0.2 }, { max_lines: 1 }, true),
      { id: id(), type: "divider", width: "fill", color: K.line, dark_color: K.darkLine },
      ...(link
        ? [
            {
              id: id(),
              type: "row" as const,
              name: ctx.w("mrdSeeAll"),
              height: 30,
              radius: 15,
              padding: sides(0, 12, 0, 12),
              align: "center" as const,
              cross: "center" as const,
              border_color: K.line,
              dark_border_color: K.darkLine,
              border_width: 1,
              action: link,
              motion: press,
              children: [say("mrdSeeAll", { size: 12, weight: 600 }, { max_lines: 1 })],
            },
          ]
        : []),
    ],
  };
}

/** A part's title in Alexandria, tight. */
function title(ctx: SectionContext, word: SectionWord, size = 24): StudioNode {
  const { say } = kit(ctx, K);
  return say(word, { family: DISPLAY, size, weight: 700, line_height: 1.1, letter_spacing: -0.4 }, { max_lines: 2, padding: sides(0, 16, 0, 16) });
}

/** A product card: its photo on the second ground with the share off on a red tag, its name, its price and the one before. */
function productCard(ctx: SectionContext, width: number | "fill", height: number): StudioNode {
  const { id } = kit(ctx, K);
  return {
    id: id(),
    type: "column",
    width,
    gap: 4,
    children: [
      {
        id: id(),
        type: "stack",
        width,
        height,
        children: [
          { id: id(), type: "image", bind: "image", width, height, radius: 16, fit: "cover", background: MAARAD_TINT.day, dark_background: MAARAD_TINT.night },
          { id: id(), type: "text", bind: "sale", font: { size: 11, weight: 700 }, color: WHITE, dark_color: WHITE, background: K.accent, dark_background: K.darkAccent, radius: 6, padding: sides(3, 7, 3, 7), place: { x: 6, y: 5 } },
          // 289.14 Its "Buy X, get Y" offer on an ink pill at the picture's foot; nothing without one.
          { id: id(), type: "text", bind: "offer", max_lines: 1, font: { size: 10.5, weight: 700 }, color: K.page, dark_color: K.ink, background: K.ink, dark_background: K.darkInk, radius: 99, padding: sides(4, 9, 4, 9), place: { x: 6, y: 95 }, motion: { enter: "fade", duration_ms: 360 } },
          // 289.16 Its group price on a light pill at the picture's top end; nothing without a group deal.
          { id: id(), type: "text", bind: "group_price", max_lines: 1, font: { size: 10.5, weight: 700 }, color: K.ink, dark_color: K.darkInk, background: K.surface, dark_background: K.darkSurface, radius: 99, padding: sides(4, 9, 4, 9), place: { x: 94, y: 5 }, motion: { enter: "fade", duration_ms: 360 } },
        ],
      },
      { id: id(), type: "text", bind: "title", max_lines: 1, color: K.ink, dark_color: K.darkInk, font: { size: 13, weight: 500 }, margin: sides(6, 2, 0, 2) },
      {
        id: id(),
        type: "row",
        gap: 6,
        cross: "center",
        margin: sides(0, 2, 0, 2),
        children: [
          { id: id(), type: "text", bind: "price", max_lines: 1, color: K.ink, dark_color: K.darkInk, font: { size: 14, weight: 700 } },
          { id: id(), type: "text", bind: "was_price", max_lines: 1, color: K.muted, dark_color: K.darkMuted, font: { size: 12 } },
        ],
      },
    ],
  };
}

/** The shop's products as a row of cards or a grid of two. */
function products(ctx: SectionContext, word: SectionWord, layout: "carousel" | "grid", query: { limit: number; sort: "newest" | "popular" | "price_asc" }, extra: Partial<StudioNode> = {}): StudioNode {
  const { id } = kit(ctx, K);
  return {
    id: id(),
    type: "items",
    name: ctx.w(word),
    source: "products",
    layout,
    gap: 12,
    padding: sides(0, 16, 0, 16),
    ...(layout === "grid" ? { columns: 2 } : {}),
    query: { limit: query.limit, category_id: null, featured: false, sort: query.sort, ids: [] },
    card: layout === "grid" ? productCard(ctx, "fill", 212) : productCard(ctx, 148, 192),
    ...extra,
  };
}

// ——— The top: the band, the search, the stories and the covers ———

/** The codes and promises running by on an ink band (ivory by night). */
function ticker(ctx: SectionContext): StudioNode {
  const { id } = kit(ctx, K);
  return {
    id: id(),
    type: "marquee",
    name: ctx.w("mrdTicker").split("\n")[0],
    text: ctx.w("mrdTicker"),
    icon: "diamond",
    icon_size: 10,
    gap: 18,
    marquee: { speed: 28, direction: "start" },
    font: { size: 12.5, weight: 600, letter_spacing: 0.2 },
    background: K.ink,
    dark_background: K.darkInk,
    color: K.page,
    dark_color: K.ink,
    padding: sides(10, 0, 10, 0),
    action: SHOP,
  };
}

/** The shop's search: a white pill under a hairline, a piece, a boutique or a colour. */
function search(ctx: SectionContext): StudioNode {
  const { id } = kit(ctx, K);
  return {
    id: id(),
    type: "search",
    name: ctx.w("mrdSearch"),
    text: ctx.w("mrdSearch"),
    source: "products",
    radius: 26,
    height: 50,
    background: K.surface,
    dark_background: K.darkSurface,
    color: K.muted,
    dark_color: K.darkMuted,
    border_color: K.line,
    dark_border_color: K.darkLine,
    border_width: 1,
    margin: sides(14, 16, 4, 16),
  };
}

/** The boutiques' stories: round photos with a red ring, each opening the shop (Dashboard › Stories has them once saved). */
function stories(ctx: SectionContext): StudioNode {
  const { id } = kit(ctx, K);
  const list: readonly [string, SectionWord][] = [
    ["street-walk", "mrdStoryNew"],
    ["red-dress", "mrdStoryEvening"],
    ["abaya-sil", "mrdStoryAbayas"],
    ["fence-jeans", "mrdStoryDenim"],
    ["red-pumps", "mrdStoryShoes"],
    ["floral-bag", "mrdStoryBags"],
  ];
  return {
    id: id(),
    type: "stories",
    name: ctx.w("mrdStories"),
    stories_source: "dashboard",
    interval_ms: 5000,
    stories: { size: 66 },
    color: K.ink,
    dark_color: K.darkInk,
    padding: sides(10, 16, 6, 16),
    slides: list.map(([photo, word]) => ({ image_url: maaradPhoto(ctx, photo), heading: ctx.w(word), subheading: null, action: SHOP, ring: "highlight" as const, ring_color: K.accent })),
  };
}

/** One cover: the photo under a shade from its foot, the kicker on a white tag, the headline in Alexandria and Shop now. */
function cover(ctx: SectionContext, photo: string, kicker: SectionWord, headline: SectionWord): StudioNode {
  const { id, say } = kit(ctx, K);
  return {
    id: id(),
    type: "photo_hero",
    name: ctx.w(headline),
    image_url: maaradPhoto(ctx, photo),
    height: 300,
    radius: 26,
    background: SHADE,
    dark_background: SHADE,
    scrim: { color: SHADE, from: 0.05, middle: 0.2, at: 45, to: 0.82 },
    align: "end",
    padding: sides(18, 18, 18, 18),
    action: SHOP,
    children: [
      say(kicker, { size: 11, weight: 700, letter_spacing: 0.4 }, { color: K.ink, dark_color: K.ink, background: WHITE, dark_background: WHITE, radius: 6, padding: sides(4, 8, 4, 8), self_align: "start", max_lines: 1 }),
      say(headline, { family: DISPLAY, size: 28, weight: 700, line_height: 1.08, letter_spacing: -0.6 }, { color: WHITE, dark_color: WHITE, max_lines: 3, margin: sides(10, 0, 0, 0) }),
      {
        id: id(),
        type: "button",
        name: ctx.w("mrdShopNow"),
        text: ctx.w("mrdShopNow"),
        icon: "arrow_forward",
        icon_position: "end",
        width: "hug",
        height: 40,
        radius: 20,
        padding: sides(0, 16, 0, 16),
        self_align: "start",
        background: WHITE,
        dark_background: WHITE,
        color: K.ink,
        dark_color: K.ink,
        font: { size: 13.5, weight: 700 },
        margin: sides(14, 0, 0, 0),
        action: SHOP,
        motion: press,
      },
    ],
  };
}

/** The three covers, turning by themselves, the next one peeking. */
function covers(ctx: SectionContext): StudioNode {
  const { id } = kit(ctx, K);
  return {
    id: id(),
    type: "slider",
    name: ctx.w("mrdHero1Title"),
    height: 300,
    per_view: 1.08,
    gap: 10,
    autoplay: true,
    interval_ms: 5200,
    indicator: "dots",
    dots: true,
    padding: sides(0, 16, 0, 16),
    margin: sides(8, 0, 0, 0),
    children: [cover(ctx, "hero-trench", "mrdHero1Kicker", "mrdHero1Title"), cover(ctx, "camel-jacket", "mrdHero2Kicker", "mrdHero2Title"), cover(ctx, "rust-2", "mrdHero3Kicker", "mrdHero3Title")],
  };
}

// ——— The numbered parts ———

/** 01 The shop's main categories as round photos. */
function categories(ctx: SectionContext): StudioNode {
  const { id } = kit(ctx, K);
  return sheet(ctx, "mrdCatTitle", [
    label(ctx, "01", "mrdCatKicker", SHOP),
    title(ctx, "mrdCatTitle"),
    { id: id(), type: "categories", name: ctx.w("mrdCatTitle"), source: "products", style: "circles", color: K.ink, dark_color: K.darkInk, padding: sides(0, 8, 0, 8) },
  ]);
}

/** A `boutiques` element: the shop's boutiques as a rail of cards or a row of logos, its own title and "See all" (their list) under the label. */
function boutiques(ctx: SectionContext, n: string, kicker: SectionWord, word: SectionWord, style: "rail" | "logos"): StudioNode {
  const { id } = kit(ctx, K);
  return sheet(ctx, word, [
    label(ctx, n, kicker, null),
    { id: id(), type: "boutiques", name: ctx.w(word), text: ctx.w(word), boutiques: { style, count: 8 }, color: K.ink, dark_color: K.darkInk, padding: sides(0, 16, 0, 16) },
  ]);
}

/** 03 The shop's flash sale (the one ending soonest, its live countdown and the stock left; left out while none is on). */
function flash(ctx: SectionContext): StudioNode {
  const { id } = kit(ctx, K);
  return sheet(ctx, "mrdFlashKicker", [
    label(ctx, "03", "mrdFlashTitle", null),
    { id: id(), type: "flash_sale", name: ctx.w("mrdFlashKicker"), text: ctx.w("mrdFlashTitle"), flash_sale: { look: "carousel", limit: 6, countdown: true, stock_bar: true, accent: K.accent }, radius: 22, margin: sides(0, 12, 0, 12) },
  ]);
}

/** 04 The shop's public code as a ticket (left out while it has none). */
function codes(ctx: SectionContext): StudioNode {
  const { id } = kit(ctx, K);
  return sheet(ctx, "mrdCodesTitle", [
    label(ctx, "04", "mrdCodesKicker", null),
    title(ctx, "mrdCodesTitle"),
    { id: id(), type: "coupon", name: ctx.w("mrdCodesTitle"), code: MAARAD_COUPON_CODE, coupon: { look: "ticket", bind: "public" }, radius: 18, color: K.accent, margin: sides(0, 16, 0, 16) },
  ]);
}

/** A numbered part of the shop's products: its label, its title and the list. */
function rail(ctx: SectionContext, n: string, kicker: SectionWord, word: SectionWord, layout: "carousel" | "grid", query: { limit: number; sort: "newest" | "popular" | "price_asc" }, extra: Partial<StudioNode> = {}): StudioNode {
  return sheet(ctx, word, [label(ctx, n, kicker, SHOP), title(ctx, word), products(ctx, word, layout, query, extra)]);
}

/** 06 The evening edit: a tall photo, its number and kicker, the title in Alexandria, its line and Discover. */
function edit(ctx: SectionContext): StudioNode {
  const { id, say, plain } = kit(ctx, K);
  return {
    id: id(),
    type: "photo_hero",
    name: ctx.w("mrdEditTitle"),
    image_url: maaradPhoto(ctx, "editor-hat"),
    height: 420,
    radius: 28,
    background: SHADE,
    dark_background: SHADE,
    scrim: { color: SHADE, from: 0.1, middle: 0.25, at: 50, to: 0.88 },
    align: "end",
    padding: sides(22, 20, 22, 20),
    margin: sides(12, 12, 0, 12),
    action: SHOP,
    motion: rise(),
    children: [
      {
        id: id(),
        type: "row",
        gap: 8,
        cross: "center",
        children: [
          plain("06", { family: BODY, size: 12, weight: 700, letter_spacing: 0.6 }, { color: K.darkAccent, dark_color: K.darkAccent, max_lines: 1 }),
          say("mrdEditKicker", { size: 12, weight: 500 }, { color: WHITE, dark_color: WHITE, opacity: 0.85, max_lines: 1 }),
          { id: id(), type: "divider", width: "fill", color: WHITE, dark_color: WHITE, opacity: 0.3 },
        ],
      },
      say("mrdEditTitle", { family: DISPLAY, size: 34, weight: 700, line_height: 1.05, letter_spacing: -0.8 }, { color: WHITE, dark_color: WHITE, max_lines: 2, margin: sides(12, 0, 0, 0) }),
      say("mrdEditLine", { size: 14, line_height: 1.5 }, { color: WHITE, dark_color: WHITE, opacity: 0.82, max_lines: 3, margin: sides(8, 0, 0, 0) }),
      {
        id: id(),
        type: "button",
        name: ctx.w("mrdEditButton"),
        text: ctx.w("mrdEditButton"),
        icon: "arrow_forward",
        icon_position: "end",
        width: "hug",
        height: 44,
        radius: 22,
        padding: sides(0, 20, 0, 20),
        self_align: "start",
        background: WHITE,
        dark_background: WHITE,
        color: K.ink,
        dark_color: K.ink,
        font: { size: 14, weight: 700 },
        margin: sides(16, 0, 0, 0),
        action: SHOP,
        motion: press,
      },
    ],
  };
}

/** 09 Every category: each main category a row of its sub-categories' photos. */
function menu(ctx: SectionContext): StudioNode {
  const { id } = kit(ctx, K);
  return sheet(ctx, "mrdMenuTitle", [
    label(ctx, "09", "mrdMenuKicker", SHOP),
    title(ctx, "mrdMenuTitle"),
    { id: id(), type: "categories", name: ctx.w("mrdMenuTitle"), source: "products", style: "rows", category_menu: { look: "label", radius: 16, numbers: false }, color: K.ink, dark_color: K.darkInk, padding: sides(0, 0, 0, 0) },
  ]);
}

/** 11 What the shopper saw lately (left out until they have seen anything). */
function recent(ctx: SectionContext): StudioNode {
  const { id } = kit(ctx, K);
  return sheet(ctx, "mrdRecentTitle", [
    label(ctx, "11", "mrdRecentKicker", null),
    title(ctx, "mrdRecentTitle", 20),
    {
      id: id(),
      type: "items",
      name: ctx.w("mrdRecentTitle"),
      source: "products",
      layout: "carousel",
      recent: true,
      gap: 10,
      padding: sides(0, 16, 0, 16),
      query: { limit: 10, category_id: null, featured: false, sort: "newest", ids: [] },
      card: productCard(ctx, 112, 140),
    },
  ]);
}

/** The four promises, two by two on hairlines: returns, payment, cash on delivery, verified boutiques. */
function promises(ctx: SectionContext): StudioNode {
  const { id, say, icon } = kit(ctx, K);
  const promise = (glyph: string, word: SectionWord): StudioNode => ({
    id: id(),
    type: "row",
    name: ctx.w(word),
    gap: 10,
    cross: "center",
    padding: sides(14, 14, 14, 14),
    background: K.page,
    dark_background: K.darkPage,
    children: [icon(glyph, 20, { color: K.accent, dark_color: K.darkAccent }), say(word, { size: 12.5, weight: 600, line_height: 1.25 }, { max_lines: 2, width: "fill" })],
  });
  return {
    id: id(),
    type: "grid",
    name: ctx.w("mrdPromiseReturns"),
    columns: 2,
    gap: 1,
    radius: 20,
    margin: sides(20, 12, 0, 12),
    background: K.line,
    dark_background: K.darkLine,
    border_color: K.line,
    dark_border_color: K.darkLine,
    border_width: 1,
    children: [promise("undo", "mrdPromiseReturns"), promise("lock", "mrdPromisePay"), promise("payments", "mrdPromiseCash"), promise("verified", "mrdPromiseVerified")],
  };
}

/** Maarad's home. */
export function maaradHome(ctx: SectionContext): StudioPage {
  const { id } = kit(ctx, K);
  return {
    header: { type: "logo_actions", buttons: ["notifications", "cart"], background: K.page, color: K.ink, dark_background: K.darkPage, dark_color: K.darkInk },
    background: K.page,
    dark_background: K.darkPage,
    body: {
      id: id(),
      type: "column",
      gap: 0,
      padding: sides(0, 0, 110, 0),
      children: [
        ticker(ctx),
        search(ctx),
        stories(ctx),
        covers(ctx),
        categories(ctx),
        boutiques(ctx, "02", "mrdBoutiquesKicker", "mrdBoutiquesTitle", "rail"),
        flash(ctx),
        codes(ctx),
        rail(ctx, "05", "mrdNewKicker", "mrdNewTitle", "carousel", { limit: 8, sort: "newest" }),
        edit(ctx),
        boutiques(ctx, "07", "mrdMoreKicker", "mrdMoreTitle", "logos"),
        rail(ctx, "08", "mrdBestKicker", "mrdBestTitle", "grid", { limit: 4, sort: "popular" }),
        menu(ctx),
        rail(ctx, "10", "mrdBudgetKicker", "mrdBudgetTitle", "carousel", { limit: 8, sort: "price_asc" }),
        recent(ctx),
        promises(ctx),
      ],
    },
  };
}

// ——— Its product page, screens and the whole project ———

/**
 * The product page in its colours: the photos as a tall pager, the name in
 * Alexandria with its stars, the sale price in red, the sizes as a grid, the
 * quantity, delivery on the second ground, the description, the details,
 * the reviews, Complete the look and You may also like, and Add to cart
 * beside Buy now in ink at the foot.
 */
function maaradProductPage(ctx: SectionContext) {
  const ink = { color: K.ink, dark_color: K.darkInk } as const;
  const button = { accent: K.ink, dark_accent: K.darkInk } as const;
  const gap = (top: number, bottom = 4) => sides(top, 20, bottom, 20);
  return productPageOf(ctx, {
    background: K.page,
    dark_background: K.darkPage,
    parts: [
      { type: "product_gallery", look: "pager", node: { aspect_ratio: 4 / 5 } },
      { type: "product_title", look: "rating", accent: K.accent, dark_accent: K.darkAccent, node: { ...ink, font: { family: DISPLAY, size: 23, weight: 600, line_height: 1.25 }, margin: gap(20) } },
      { type: "product_price", look: "sale", accent: K.accent, dark_accent: K.darkAccent, node: { ...ink, font: { size: 20, weight: 700 }, margin: gap(6) } },
      { type: "product_variants", look: "grid", ...button, node: { ...ink, margin: gap(20) } },
      { type: "product_quantity", look: "pill", node: { ...ink, margin: gap(14) } },
      { type: "product_delivery", look: "card", accent: K.accent, dark_accent: K.darkAccent, node: { ...ink, margin: gap(18), padding: sides(16, 16, 16, 16), radius: 18, background: MAARAD_TINT.day, dark_background: MAARAD_TINT.night } },
      { type: "product_description", look: "accordion", node: { ...ink, margin: gap(18), border_color: K.line, dark_border_color: K.darkLine } },
      { type: "product_specs", look: "table", node: { ...ink, margin: gap(18) } },
      { type: "product_reviews", look: "bars", accent: K.accent, dark_accent: K.darkAccent, node: { ...ink, margin: gap(24) } },
      { type: "product_related", look: "carousel", related: "complete_look", rows: 6, node: { ...ink, margin: sides(28, 0, 4, 0) } },
      { type: "product_related", look: "carousel", rows: 8, node: { ...ink, margin: sides(24, 0, 16, 0) } },
      {
        type: "product_buy",
        look: "buy_now",
        ...button,
        node: { pin: "bottom", radius: 14, padding: sides(10, 16, 10, 16), background: K.surface, dark_background: K.darkSurface, border_color: K.line, dark_border_color: K.darkLine, border_width: 1, ...ink },
      },
    ],
  });
}

const SIGN_IN = signatureScreens({
  style: "photo",
  photo: "/clothes-photos/street-walk.jpg",
  title: { en: "Every boutique, one bag", ar: "كل البوتيكات في حقيبة واحدة", tr: "Tüm butikler tek çantada" },
  subtitle: { en: "Sign in to follow your orders, your boutiques and your sizes.", ar: "سجّلي الدخول لتتابعي طلباتكِ وبوتيكاتكِ ومقاساتكِ.", tr: "Siparişlerinizi, butiklerinizi ve bedenlerinizi takip etmek için giriş yapın." },
  menu: "cover",
  first: ["orders", "notifications", "settings", "help", "privacy", "terms"],
});

/** Its sign-in and account menu, its launch screen (its mark until the app has an icon) and the system screens' large titles. */
function maaradScreens(platform: string): StudioScreens {
  const base = platform.replace(/\/+$/, "");
  return {
    ...SIGN_IN(platform),
    launch: {
      look: "editorial",
      background: { type: "color", color: K.page, from: null, to: null, direction: "vertical", image_url: null, overlay: null, text_color: K.ink },
      background_dark: { type: "color", color: K.darkPage, from: null, to: null, direction: "vertical", image_url: null, overlay: null, text_color: K.darkInk },
      logo: "icon",
      logo_url: `${base}${MAARAD_MARKS.clothes_maarad}`,
      logo_size: "l",
      logo_shape: "rounded",
      title: {},
      subtitle: { en: "Every boutique, one bag.", ar: "كل البوتيكات في حقيبة واحدة.", tr: "Tüm butikler tek çantada." },
      loader: "bar",
      theme: "system",
      main_color: K.ink,
      second_color: K.accent,
    },
    system: { look: "large" },
  };
}

export const MAARAD_PROJECT: TemplateProject = {
  // Ink: the buttons of its screens (the cart, checkout), white words on it.
  primary: K.ink,
  // A floating white bar (charcoal by night), the open tab an ink pill with its name.
  tab_bar: { design: "float", radius: 30, margin: 14, labels: "active", background: K.surface, dark_background: "#1F1F23", active: K.ink, dark_active: K.darkInk, inactive: K.muted, dark_inactive: K.darkMuted },
  page_header: pageHeader(K),
  bare_tab_pages: false,
  appearance: { template: "minimal", secondary_color: K.accent, font: "DM Sans", font_family: BODY, arabic_font: BODY, corners: "round", cards: "flat", dark_background: K.darkPage, dark_surface: K.darkSurface, light_background: K.page, light_surface: K.surface, light_link: K.accent },
  // Home, Shop, Cart, Orders and Account, as Lujain's.
  tabs: (tabs) => clothesTabs(tabs),
  tab_page: pageOn(K),
  screens: maaradScreens,
  pages: (ctx) => {
    const page = maaradProductPage(ctx);
    return [{ slug: page.slug, ...sigTexts(ctx, { title: page.title }), studio: page.studio }];
  },
};

/**
 * Maarad as a template of the clothes shop (lib/studio/sections.ts
 * TEMPLATES): a store without a vertical, as Lujain's looks, recommended
 * and new; the whole project, its home in the dashboard's language with
 * Studio's others as translations. lib/studio/shop-types.ts counts a
 * project started from it as a clothes shop.
 */
export function maaradTemplates(): TemplateInfo[] {
  return MAARAD_IDS.map((id) => ({
    id,
    icon: "storefront",
    fits: { types: ["store"], plain: true },
    recommended: true,
    isNew: true,
    project: MAARAD_PROJECT,
    make: (ctx: SectionContext) => {
      const { ctx: words, page } = translating(ctx);
      return page(maaradHome(words));
    },
  }));
}
