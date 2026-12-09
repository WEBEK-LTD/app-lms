import type { Action, LayoutTab, StudioEntry, StudioFont, StudioNode, StudioPage } from "../../pages/types";
import type { SectionContext, SectionWord } from "../sections";
import { idOf, screen } from "./parts";
import { sides, sigEntry, sigTexts, signatureBar, type SignatureInk } from "./food-signature-parts";
import { productPageOf, productPart } from "../product-page";
import { signatureScreens, type SignatureDesign } from "./signature";
import { kitPhoto, say, shop, type KitLook } from "./shop-kit-parts";

/**
 * 225 Sakan's look D, MAZAJ (مزاج), the moodboard: the decor house as a
 * board of pinned photos. Terracotta on cream by day, cocoa by night in a
 * warm coral; Marhey; tilted polaroids, tape and round shapes.
 *
 * - The greeting header (the day's greeting over the shop's name).
 * - A collage hero of overlapping polaroids, each taped and tilted, a
 *   round stamp over them.
 * - Shop by colour: colour circles (terracotta, sage, sand, blush, indigo,
 *   olive), each opening the shop.
 * - The seasons' palette cards: a stripe of their colours over a photo, the
 *   season named like the shop's category so it opens it.
 * - The pieces as tilted polaroids (a white frame, the name handwritten
 *   under the photo), a "make your board" card, and the season's pieces.
 * - The drop bar: the open tab hangs as a coral drop.
 *
 * The owner's words are in [brackets].
 */

export const MAZAJ_INK: SignatureInk = {
  page: "#F7EEE2",
  darkPage: "#1C130F",
  surface: "#FFFBF5",
  darkSurface: "#2A1E18",
  ink: "#3A2418",
  darkInk: "#F7E9DC",
  muted: "#765A4A",
  darkMuted: "#CDB3A1",
  line: "#EBDCCB",
  darkLine: "#3A2A22",
  accent: "#B4532F",
  darkAccent: "#F0976F",
  fill: "#C4623F",
  darkFill: "#E98A63",
  onFill: "#FFFFFF",
  darkOnFill: "#2A140A",
};

const L: KitLook = { k: MAZAJ_INK, tint: { day: "#F0E0CF", night: "#33251E" }, family: "Marhey", look: "d", dir: "decor-photos", radius: 26, heavy: 700 };
const K = MAZAJ_INK;
/** A polaroid's paper: the same by day and by night (a photo print). */
const PAPER = "#FFFDF8";
const PRINT_INK = "#3A2418";
const TAPE = "#E98A63";
const MENU_PAGE = "menu";

const font = (size: number, weight: StudioFont["weight"] = 400, extra: Partial<StudioFont> = {}): StudioFont => ({ family: L.family, size, weight, ...extra });

function head(ctx: SectionContext, title: SectionWord, link?: { word: SectionWord; action: Action }): StudioNode {
  const id = idOf(ctx);
  return {
    id: id(),
    type: "row",
    name: ctx.w(title),
    gap: 12,
    cross: "end",
    padding: sides(28, 16, 12, 16),
    children: [say(ctx, L, title, font(20, 700), { width: "fill", max_lines: 2 }), ...(link ? [{ ...say(ctx, L, link.word, font(13, 500), { accent: true, max_lines: 1 }), name: ctx.w(link.word), action: link.action }] : [])],
  };
}

/** A polaroid: a strip of tape on top, the photo on white paper with a deep foot, its caption handwritten there; tilted. */
function polaroid(ctx: SectionContext, o: { photo: string; caption: SectionWord; width: number; height: number; tilt: number; top?: number }): StudioNode {
  const id = idOf(ctx);
  const url = kitPhoto(ctx, L, o.photo);
  return {
    id: id(),
    type: "column",
    name: ctx.w(o.caption),
    width: o.width + 18,
    gap: 6,
    cross: "center",
    padding: sides(0, 9, 10, 9),
    margin: sides(o.top ?? 0, 0, 0, 0),
    background: PAPER,
    dark_background: PAPER,
    shadow: "medium",
    rotation: o.tilt,
    action: shop,
    children: [
      { id: id(), type: "row", width: 64, height: 16, background: TAPE, dark_background: TAPE, opacity: 0.6, rotation: -o.tilt, children: [] },
      url ? { id: id(), type: "image", image_url: url, width: o.width, height: o.height, fit: "cover" } : { id: id(), type: "row", width: o.width, height: o.height, background: L.tint.day, children: [] },
      { id: id(), type: "text", text: ctx.w(o.caption), max_lines: 1, text_align: "center", color: PRINT_INK, dark_color: PRINT_INK, font: font(13, 500) },
    ],
  };
}

/** The collage hero: two polaroids side by side, tilted apart, a third under them beside the week's stamp; none covers another's caption. */
function collage(ctx: SectionContext): StudioNode {
  const id = idOf(ctx);
  return {
    id: id(),
    type: "column",
    name: ctx.w("mjBoard"),
    gap: 16,
    padding: sides(14, 16, 8, 16),
    children: [
      {
        id: id(),
        type: "row",
        gap: 14,
        align: "center",
        cross: "start",
        children: [
          polaroid(ctx, { photo: "pink-vase", caption: "mjPolaroid2", width: 140, height: 160, tilt: -5 }),
          polaroid(ctx, { photo: "hero-autumn", caption: "mjPolaroid1", width: 140, height: 150, tilt: 4, top: 26 }),
        ],
      },
      {
        id: id(),
        type: "row",
        gap: 18,
        align: "center",
        cross: "center",
        children: [
          polaroid(ctx, { photo: "brass-lantern", caption: "mjPolaroid3", width: 120, height: 104, tilt: -3 }),
          {
            id: id(),
            type: "row",
            name: ctx.w("mjStamp"),
            radius: 26,
            padding: sides(12, 18, 12, 18),
            background: K.fill,
            dark_background: K.darkFill,
            shadow: "medium",
            rotation: -4,
            action: shop,
            children: [say(ctx, L, "mjStamp", font(14.5, 700), { color: K.onFill, dark_color: K.darkOnFill, max_lines: 2, text_align: "center" })],
          },
        ],
      },
    ],
  };
}

const COLOURS = [
  ["mjTerracotta", "#C4623F"],
  ["mjSage", "#A3B18A"],
  ["mjSand", "#E6D3B6"],
  ["mjBlush", "#E8B4A6"],
  ["mjIndigo", "#3D4A5C"],
  ["mjOlive", "#7D7A45"],
] as const satisfies readonly [SectionWord, string][];

/** Shop by colour: big paint circles three by two, each colour's name written inside it, each a little tilted, opening the shop. */
function byColour(ctx: SectionContext): StudioNode {
  const id = idOf(ctx);
  const tilts = [-4, 3, -2, 4, -3, 2];
  return {
    id: id(),
    type: "grid",
    name: ctx.w("mjByColour"),
    columns: 3,
    gap: 12,
    padding: sides(0, 16, 0, 16),
    children: COLOURS.map(([word, colour], i) => ({
      id: id(),
      type: "column" as const,
      name: ctx.w(word),
      height: 96,
      radius: 48,
      align: "center" as const,
      cross: "center" as const,
      background: colour,
      dark_background: colour,
      rotation: tilts[i],
      action: shop,
      children: [say(ctx, L, word, font(13, 600), { color: LIGHT_ON.has(word) ? PRINT_INK : "#FFFFFF", dark_color: LIGHT_ON.has(word) ? PRINT_INK : "#FFFFFF", max_lines: 1, text_align: "center" })],
    })),
  };
}

/** The pale colours carry dark words. */
const LIGHT_ON = new Set<SectionWord>(["mjSand", "mjBlush", "mjSage"]);

const PALETTES = [
  { word: "mjSeasonAutumn", line: "mjSeasonAutumnLine", photo: "hero-autumn", colours: ["#C4623F", "#D99A6C", "#EBCFA8", "#6B4A3A"] },
  { word: "dcSeasonRamadan", line: "mjSeasonRamadanLine", photo: "brass-lantern", colours: ["#2F3B57", "#C9A45C", "#F2E6CF", "#7C4B3A"] },
  { word: "mjSeasonSpring", line: "mjSeasonSpringLine", photo: "daisy-vase", colours: ["#A3B18A", "#F3E3C3", "#E8B4A6", "#FFFFFF"] },
] as const satisfies readonly { word: SectionWord; line: SectionWord; photo: string; colours: readonly string[] }[];

/** The seasons' palette cards: a stripe of the season's colours, its photo, its name (named like the season's category) and a line. */
function palettes(ctx: SectionContext): StudioNode {
  const id = idOf(ctx);
  return {
    id: id(),
    type: "row",
    name: ctx.w("mjPalettes"),
    gap: 12,
    scroll: true,
    padding: sides(0, 16, 4, 16),
    children: PALETTES.map((p) => {
      const url = kitPhoto(ctx, L, p.photo);
      return {
        id: id(),
        type: "column" as const,
        name: ctx.w(p.word),
        width: 226,
        gap: 10,
        radius: 26,
        padding: sides(10, 10, 12, 10),
        background: K.surface,
        dark_background: K.darkSurface,
        action: shop,
        children: [
          { id: id(), type: "row" as const, height: 62, radius: 18, gap: 0, children: p.colours.map((c, i) => ({ id: id(), type: "row" as const, width: "fill" as const, background: c, dark_background: c, ...(i === 0 ? { corners: { top_start: 18, bottom_start: 18 } } : i === p.colours.length - 1 ? { corners: { top_end: 18, bottom_end: 18 } } : {}), children: [] })) },
          {
            id: id(),
            type: "row" as const,
            gap: 10,
            cross: "center" as const,
            children: [
              url ? { id: id(), type: "image" as const, image_url: url, width: 52, height: 52, radius: 14, fit: "cover" as const } : { id: id(), type: "row" as const, width: 52, height: 52, radius: 14, background: L.tint.day, children: [] },
              { id: id(), type: "column" as const, width: "fill" as const, gap: 1, children: [say(ctx, L, p.word, font(15, 700), { max_lines: 1 }), say(ctx, L, p.line, font(11.5), { muted: true, max_lines: 1 })] },
            ],
          },
        ],
      };
    }),
  };
}

/** The pieces as polaroids: the photo on white paper, the name and price handwritten under it, every other one tilted the other way. */
function polaroidCards(ctx: SectionContext, word: SectionWord, sort: "newest" | "price_asc", featured: boolean, tilt: number): StudioNode {
  const id = idOf(ctx);
  return {
    id: id(),
    type: "items",
    name: ctx.w(word),
    source: "products",
    layout: "carousel",
    gap: 14,
    padding: sides(8, 16, 12, 16),
    query: { limit: 8, category_id: null, featured, sort, ids: [] },
    card: {
      id: id(),
      type: "column",
      width: 156,
      gap: 3,
      padding: sides(8, 8, 10, 8),
      background: PAPER,
      dark_background: PAPER,
      shadow: "light",
      rotation: tilt,
      children: [
        {
          id: id(),
          type: "stack",
          width: 140,
          height: 150,
          children: [
            { id: id(), type: "image", bind: "image", width: 140, height: 150, fit: "cover", background: L.tint.day, dark_background: L.tint.day },
            { id: id(), type: "text", bind: "sale", font: font(11, 700), color: "#FFFFFF", background: K.fill, dark_color: "#FFFFFF", dark_background: K.fill, radius: 10, padding: sides(2, 7, 2, 7), place: { x: 5, y: 5 } },
          ],
        },
        { id: id(), type: "text", bind: "title", max_lines: 1, color: PRINT_INK, dark_color: PRINT_INK, font: font(13, 500), margin: sides(6, 0, 0, 0) },
        { id: id(), type: "row", gap: 6, cross: "center", children: [{ id: id(), type: "text", bind: "price", max_lines: 1, color: K.fill, dark_color: K.fill, font: font(13, 700) }, { id: id(), type: "text", bind: "was_price", max_lines: 1, color: "#8C7364", dark_color: "#8C7364", font: font(11) }] },
      ],
    },
  };
}

/** Make your board: the coral card, its words, a round palette button; opens the shop. */
function makeBoard(ctx: SectionContext): StudioNode {
  const id = idOf(ctx);
  return {
    id: id(),
    type: "row",
    name: ctx.w("mjMakeTitle"),
    gap: 14,
    cross: "center",
    radius: 30,
    padding: sides(18, 18, 18, 18),
    margin: sides(20, 16, 0, 16),
    background: K.fill,
    dark_background: K.darkFill,
    action: shop,
    children: [
      { id: id(), type: "column", width: "fill", gap: 3, children: [say(ctx, L, "mjMakeTitle", font(18, 700), { color: K.onFill, dark_color: K.darkOnFill, max_lines: 2 }), say(ctx, L, "mjMakeLine", font(12.5), { color: K.onFill, dark_color: K.darkOnFill, opacity: 0.9, max_lines: 2 })] },
      { id: id(), type: "row", width: 48, height: 48, radius: 24, align: "center", cross: "center", self_align: "center", background: K.onFill, dark_background: K.darkOnFill, children: [{ id: id(), type: "icon", icon: "auto_awesome", icon_size: 24, color: K.fill, dark_color: K.darkFill }] },
    ],
  };
}

function home(ctx: SectionContext): StudioPage {
  const id = idOf(ctx);
  const t = sigTexts(ctx, { title: "dcWordmark" });
  return {
    header: { type: "greeting", ...t, buttons: ["menu", "search", "cart"], ...(ctx.ownPages === false ? {} : { menu_page: MENU_PAGE }), background: K.page, dark_background: K.darkPage, color: K.ink, dark_color: K.darkInk },
    background: K.page,
    dark_background: K.darkPage,
    body: {
      id: id(),
      type: "column",
      padding: sides(0, 0, 110, 0),
      children: [
        collage(ctx),
        say(ctx, L, "mjTitle", font(30, 700, { line_height: 1.25 }), { max_lines: 2, padding: sides(4, 16, 0, 16) }),
        head(ctx, "mjByColour", { word: "mjAllColours", action: shop }),
        byColour(ctx),
        head(ctx, "mjPalettes", { word: "skSeeAll", action: shop }),
        palettes(ctx),
        head(ctx, "mjOnBoard", { word: "skSeeAll", action: shop }),
        polaroidCards(ctx, "mjOnBoard", "newest", false, -2),
        makeBoard(ctx),
        head(ctx, "mjLoved", { word: "skSeeAll", action: shop }),
        polaroidCards(ctx, "mjLoved", "price_asc", true, 2),
      ],
    },
  };
}

// ——— The pages after the home ———

function over(screenName: string, ctx: SectionContext): StudioNode[] | null {
  const id = idOf(ctx);
  switch (screenName) {
    case "search":
      return [
        {
          id: id(),
          type: "row",
          name: ctx.w("mjByColour"),
          gap: 8,
          scroll: true,
          padding: sides(8, 16, 10, 16),
          children: COLOURS.map(([word, colour]) => ({
            id: id(),
            type: "row" as const,
            name: ctx.w(word),
            radius: 20,
            padding: sides(8, 16, 8, 16),
            background: colour,
            dark_background: colour,
            action: shop,
            children: [say(ctx, L, word, font(12.5, 600), { color: LIGHT_ON.has(word) ? PRINT_INK : "#FFFFFF", dark_color: LIGHT_ON.has(word) ? PRINT_INK : "#FFFFFF", max_lines: 1 })],
          })),
        },
      ];
    case "cart":
      return [
        { id: id(), type: "coupon", name: ctx.w("skCoupon"), code: DECOR_D_CODE, coupon: { look: "ticket", bind: "public" }, radius: 24, color: K.fill, margin: sides(10, 16, 4, 16) },
        {
          id: id(),
          type: "row",
          name: ctx.w("mjCartNote"),
          gap: 12,
          cross: "center",
          radius: 24,
          padding: sides(12, 14, 12, 14),
          margin: sides(8, 16, 4, 16),
          background: L.tint.day,
          dark_background: L.tint.night,
          rotation: -1,
          children: [{ id: id(), type: "icon", icon: "redeem", icon_size: 22, color: K.accent, dark_color: K.darkAccent }, say(ctx, L, "mjCartNote", font(13, 500, { line_height: 1.4 }), { width: "fill", max_lines: 3 })],
        },
      ];
    case "orders":
      return [
        head(ctx, "skTrack"),
        {
          id: id(),
          type: "timeline",
          name: ctx.w("skTrack"),
          timeline: { style: "horizontal", source: "latest_order" },
          color: K.ink,
          dark_color: K.darkInk,
          background: K.surface,
          dark_background: K.darkSurface,
          radius: 26,
          padding: sides(16, 14, 16, 14),
          margin: sides(0, 16, 6, 16),
          entries: (["dcTrack1", "dcTrack2", "dcTrack3", "dcTrack4"] as const).map((w, i): StudioEntry => sigEntry(ctx, { title: w, text: `${w}Text` as SectionWord }, i === 0 ? { highlight: true } : {})),
        },
      ];
    default:
      return null;
  }
}

const DECOR_D_CODE = "SAKAN10";

/** The category menu: the search, the colours, every main category a row of its sub-categories' cards, then the ways in as round bubbles. */
function menuPage(ctx: SectionContext): StudioPage {
  const id = idOf(ctx);
  const t = sigTexts(ctx, { title: "dcWordmark" });
  const bubble = (word: SectionWord, icon: string, action: Action): StudioNode => ({
    id: id(),
    type: "column",
    name: ctx.w(word),
    width: "fill",
    gap: 6,
    cross: "center",
    action,
    children: [
      { id: id(), type: "row", width: 52, height: 52, radius: 26, align: "center", cross: "center", background: K.surface, dark_background: K.darkSurface, children: [{ id: id(), type: "icon", icon, icon_size: 22, color: K.accent, dark_color: K.darkAccent }] },
      say(ctx, L, word, font(11.5, 500), { max_lines: 1, text_align: "center" }),
    ],
  });
  return {
    header: { type: "title", title: t.title, translations: t.translations, buttons: ["cart"], background: K.page, dark_background: K.darkPage, color: K.ink, dark_color: K.darkInk, style: "large" },
    background: K.page,
    dark_background: K.darkPage,
    body: {
      id: id(),
      type: "column",
      padding: sides(0, 0, 32, 0),
      children: [
        { id: id(), type: "search", name: ctx.w("mjMenuSearch"), text: ctx.w("mjMenuSearch"), source: "products", radius: 26, height: 50, background: K.surface, dark_background: K.darkSurface, color: K.muted, dark_color: K.darkMuted, margin: sides(4, 16, 6, 16) },
        head(ctx, "mjByColour"),
        byColour(ctx),
        { id: id(), type: "categories", name: ctx.w("skCategoryMenu"), source: "products", style: "rows", category_menu: { look: "lead", radius: 24 }, color: K.ink, dark_color: K.darkInk, padding: sides(14, 0, 6, 0) },
        {
          id: id(),
          type: "row",
          name: ctx.w("skMenuAccount"),
          gap: 4,
          radius: 28,
          padding: sides(14, 8, 12, 8),
          margin: sides(14, 16, 0, 16),
          background: L.tint.day,
          dark_background: L.tint.night,
          children: [bubble("skAccount", "person", screen("account")), bubble("skOrders", "package_2", screen("orders")), bubble("mjWishlist", "favorite", screen("favorites")), bubble("skLanguage", "language", screen("settings")), bubble("skContact", "chat", screen("account"))],
        },
      ],
    },
  };
}

/** Five tabs: Home, the colours (the shop), Cart, Orders, Account. */
export function mazajTabs(tabs: readonly LayoutTab[]): LayoutTab[] {
  const out = structuredClone([...tabs]).map((t) => {
    const target = t.target.type === "screen" ? t.target.screen : null;
    if (t.id === "home") return { ...t, icon: "home" };
    if (target === "search") return { ...t, label: "Shop", icon: "auto_awesome" };
    if (target === "cart") return { ...t, label: "Cart", icon: "shopping_bag" };
    if (target === "account") return { ...t, icon: "person" };
    return t;
  });
  const account = out.findIndex((t) => t.target.type === "screen" && t.target.screen === "account");
  const orders: LayoutTab = { id: "orders", label: "Orders", icon: "redeem", target: { type: "screen", screen: "orders" } };
  if (!out.some((t) => t.target.type === "screen" && t.target.screen === "orders")) out.splice(account < 0 ? out.length : account, 0, orders);
  return out;
}

const MAZAJ_SCREENS = signatureScreens({
  style: "photo",
  photo: "/decor-photos/hero-autumn.jpg",
  title: { en: "A home in your mood", ar: "بيت على مزاجك", tr: "Ruh halinize göre bir ev" },
  subtitle: { en: "Sign in to save your boards and follow your orders.", ar: "سجّل الدخول لتحفظ لوحاتك وتتابع طلباتك.", tr: "Panolarınızı saklamak ve siparişlerinizi takip etmek için giriş yapın." },
  menu: "tiles",
  first: ["orders", "notifications", "settings", "help", "privacy", "terms"],
});

/** The drop bar: cream paper, the open tab hanging as a coral drop. */
const MAZAJ_BAR = signatureBar(K, { design: "drop", background: K.surface, dark_background: K.darkSurface, active: K.fill, dark_active: K.darkFill, inactive: "#9C8273", dark_inactive: "#A88F80", labels: "active", radius: 28 });

/**
 * 228.7 MAZAJ's own product page, pinned to a moodboard: the piece's photos
 * as a big polaroid (tape on top, the print's paper, the name handwritten on
 * its foot) tilted on the board, its price on a terracotta tag pinned beside
 * it the other way, "Goes with" as the board's colour circles (each opening
 * the shop), the choices, the description and the delivery lines on a soft
 * card, more for the board as a row of cards, and Add to cart beside Buy now
 * fixed at the foot, rounded.
 */
function boardPiece(ctx: SectionContext) {
  const id = idOf(ctx);
  const ink = { color: K.ink, dark_color: K.darkInk } as const;
  const accent = { accent: K.fill, dark_accent: K.darkFill } as const;
  return productPageOf(ctx, {
    background: K.page,
    dark_background: K.darkPage,
    parts: [
      { element: { id: id(), type: "spacer", height: 70 } },
      {
        // The polaroid: tape, the photos on the print's paper, the name on its foot.
        element: {
          id: id(),
          type: "column",
          name: ctx.w("mjpTag"),
          gap: 8,
          cross: "center",
          padding: sides(0, 14, 16, 14),
          margin: sides(4, 30, 0, 30),
          background: PAPER,
          dark_background: PAPER,
          shadow: "medium",
          rotation: -3,
          children: [
            { id: id(), type: "row", width: 84, height: 18, background: TAPE, dark_background: TAPE, opacity: 0.6, rotation: 3, children: [] },
            productPart(ctx, { type: "product_gallery", radius: 2, node: { aspect_ratio: 1, margin: undefined } }),
            { ...productPart(ctx, { type: "product_title", node: { color: PRINT_INK, dark_color: PRINT_INK, font: font(18, 500), text_align: "center", margin: undefined } }), self_align: "stretch" },
          ],
        },
      },
      {
        // Its price on a tag pinned the other way.
        element: {
          id: id(),
          type: "row",
          name: ctx.w("mjpTag"),
          width: "hug",
          self_align: "end",
          padding: sides(8, 16, 8, 16),
          margin: sides(0, 34, 0, 34),
          radius: 14,
          background: TAPE,
          dark_background: TAPE,
          rotation: 4,
          children: [productPart(ctx, { type: "product_price", look: "sale", node: { color: "#FFFFFF", dark_color: "#FFFFFF", font: font(17, 700), margin: undefined } })],
        },
      },
      { element: head(ctx, "mjpGoesWith") },
      { element: byColour(ctx) },
      { type: "product_variants", ...accent, node: { ...ink, margin: sides(24, 16, 0, 16) } },
      { type: "product_description", node: { ...ink, margin: sides(22, 16, 0, 16) } },
      { type: "product_delivery", look: "card", accent: K.accent, dark_accent: K.darkAccent, node: { ...ink, margin: sides(18, 16, 0, 16), padding: sides(16, 16, 16, 16), radius: 26, background: L.tint.day, dark_background: L.tint.night } },
      { type: "product_related", look: "carousel", rows: 8, text: "mjpRelated", node: { ...ink, margin: sides(26, 0, 20, 0) } },
      {
        type: "product_buy",
        look: "buy_now",
        ...accent,
        node: { pin: "bottom", radius: 26, padding: sides(10, 16, 10, 16), background: K.surface, dark_background: K.darkSurface, ...ink },
      },
    ],
  });
}

export const DECOR_D: SignatureDesign = {
  demo: "decor",
  variant: "d",
  template: { id: "decor_signature_d", icon: "palette", fits: { types: ["store"], plain: true } },
  home,
  over,
  tabs: mazajTabs,
  // 228.7 And its own product page.
  pages: (ctx) => [{ slug: MENU_PAGE, title: "skCategoryMenu", studio: menuPage(ctx) }, boardPiece(ctx)],
  bar: MAZAJ_BAR,
  look: { header: { background: K.page, color: K.ink, dark_background: K.darkPage, dark_color: K.darkInk }, background: K.page, dark_background: K.darkPage },
  chrome: { header: "photo", system: "photo" },
  isNew: true,
  project: {
    primary: K.fill,
    appearance: { secondary_color: "#3A2418", font: "DM Sans", font_family: "Marhey", arabic_font: "Marhey", dark_background: K.darkPage, dark_surface: K.darkSurface },
    screens: MAZAJ_SCREENS,
  },
};
