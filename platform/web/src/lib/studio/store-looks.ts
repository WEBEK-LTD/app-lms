import type { LookScene, StoreLook, StudioHeader, StudioNode, StudioPage, StudioSides, TabBarStyle } from "../pages/types";
import type { TemplateProject } from "./academy";
import { clothesTabs } from "./demo-designs/clothes-signature";
import { sigTexts } from "./demo-designs/food-signature-parts";
import { signatureScreens } from "./demo-designs/signature";
import { translating } from "./demo-templates";
import { productPageOf } from "./product-page";
import type { StudioScreens } from "./screens";
import type { SectionContext, SectionWord, TemplateInfo } from "./sections";
import { kit, type ShowroomInk } from "./showroom-templates";

/**
 * 311 The seven store looks (the owner, 30 December 2026), each a whole
 * template of the clothes shop beside Lujain's looks and Maarad: صبغة the
 * dye bath, الأصلي the studio wall, البيت the house in the sun, دولاب the
 * wardrobe, كشك the kiosk, ملعب the pitch and ترزي the tailor's table.
 *
 * What makes each one is a living scene the app draws itself (the
 * `look_scene` element, mobile/lib/modules/shared/pages/looks): the home's
 * first screen, the shop's and the bag's top, the product page's stage, its
 * list of products and its categories, all from the shop's own products,
 * colours and photos. Between them, and on every other page, only Studio's
 * own elements in the look's colours and faces, so every part is the
 * owner's to change.
 */

export const STORE_LOOK_IDS = ["clothes_sabgha", "clothes_asli", "clothes_bayt", "clothes_dolab", "clothes_koshk", "clothes_malaab", "clothes_tarzi"] as const;
export type StoreLookId = (typeof STORE_LOOK_IDS)[number];

export const lookOfTemplate = (id: StoreLookId): StoreLook => id.slice("clothes_".length) as StoreLook;

interface LookSpec {
  ink: ShowroomInk;
  /** The buttons' colour and the words on it, by day and by night. */
  fill: string;
  onFill: string;
  darkFill: string;
  darkOnFill: string;
  /** What is written on the scene at a page's top (the header lies over it). */
  over: string;
  /** The display face and the face of everything else (both with Arabic, Google Fonts). */
  face: string;
  text: string;
  /** Corners of buttons and boxes. */
  radius: number;
  /** The figures' own face (the pitch's lamps); missing, `text`. */
  digits?: string;
  hero: SectionWord;
  fresh: SectionWord;
  bar: TabBarStyle;
  variants: "chips" | "swatches" | "grid";
  /** The home's header stands over its scene instead of lying on it, on this colour (the wardrobe's board, the kiosk's awning). */
  board?: { day: string; night: string; ink: string; nightInk: string };
  /** Dark walls by day too: the app is always in its dark mode, so its own words read on them. */
  night?: true;
}

export const STORE_LOOKS_SPEC: Record<StoreLook, LookSpec> = {
  sabgha: {
    ink: { page: "#F4F1EC", darkPage: "#0F1218", surface: "#FFFFFF", darkSurface: "#1A1E27", line: "#D6CFC3", darkLine: "#2C313D", ink: "#0F172A", darkInk: "#F4F1EC", muted: "#575E6D", darkMuted: "#A9AFBB", accent: "#6E1F2C", darkAccent: "#E09AA6", onAccent: "#F4F1EC" },
    fill: "#6E1F2C", onFill: "#F4F1EC", darkFill: "#F4F1EC", darkOnFill: "#0F172A", over: "#F4F1EC",
    face: "Reem Kufi", text: "IBM Plex Sans Arabic", radius: 28, hero: "lkSabghaHero", fresh: "lkSabghaNew", variants: "chips",
    bar: { design: "float", radius: 32, margin: 12, labels: "always", background: "#5B1622", dark_background: "#3A0D16", active: "#FFFFFF", dark_active: "#FFFFFF", inactive: "#E3C9CD", dark_inactive: "#D9BFC3" },
  },
  asli: {
    ink: { page: "#FFFFFF", darkPage: "#111318", surface: "#F4F1EB", darkSurface: "#1B1E25", line: "#E4DFD5", darkLine: "#2D313A", ink: "#0F172A", darkInk: "#F4F1EB", muted: "#666159", darkMuted: "#ABA69D", accent: "#7A1E2C", darkAccent: "#E3A0AA", onAccent: "#FFFFFF" },
    fill: "#0F172A", onFill: "#FFFFFF", darkFill: "#F4F1EB", darkOnFill: "#0F172A", over: "#0F172A",
    face: "Reem Kufi", text: "IBM Plex Sans Arabic", radius: 0, hero: "lkAsliHero", fresh: "lkNew", variants: "chips",
    bar: { design: "line", radius: 0, margin: 0, labels: "always", background: "#FFFFFF", dark_background: "#111318", active: "#0F172A", dark_active: "#F4F1EB", inactive: "#666159", dark_inactive: "#ABA69D" },
  },
  bayt: {
    ink: { page: "#5A150A", darkPage: "#5A150A", surface: "#4A1008", darkSurface: "#4A1008", line: "#8A3B25", darkLine: "#8A3B25", ink: "#FFE3CF", darkInk: "#FFE3CF", muted: "#EAB394", darkMuted: "#EAB394", accent: "#E58A5D", darkAccent: "#E58A5D", onAccent: "#3A0B04" },
    fill: "#E58A5D", onFill: "#3A0B04", darkFill: "#E58A5D", darkOnFill: "#3A0B04", over: "#FFE3CF",
    face: "Fustat", text: "IBM Plex Sans Arabic", radius: 2, night: true, hero: "lkBaytHero", fresh: "lkNew", variants: "chips",
    bar: { design: "classic", radius: 0, margin: 0, labels: "always", background: "#3A0B05", dark_background: "#3A0B05", active: "#FFC9A5", dark_active: "#FFC9A5", inactive: "#D79C7E", dark_inactive: "#C98F72" },
  },
  dolab: {
    ink: { page: "#E9E0D1", darkPage: "#1E1915", surface: "#FAF5EA", darkSurface: "#2A241F", line: "#C9B99F", darkLine: "#4A4036", ink: "#2A2420", darkInk: "#F3EADB", muted: "#66594B", darkMuted: "#B9AB98", accent: "#A03324", darkAccent: "#E79A8C", onAccent: "#F7F0E3" },
    fill: "#2A2420", onFill: "#F7F0E3", darkFill: "#F3EADB", darkOnFill: "#2A2420", over: "#2A2420",
    face: "Zain", text: "Zain", radius: 2, board: { day: "#E9E0D1", night: "#2A241F", ink: "#2A2420", nightInk: "#F3EADB" }, hero: "lkDolabHero", fresh: "lkNew", variants: "grid",
    bar: { design: "classic", radius: 0, margin: 0, labels: "always", background: "#FAF5EA", dark_background: "#2A241F", active: "#2A2420", dark_active: "#F3EADB", inactive: "#66594B", dark_inactive: "#B9AB98" },
  },
  koshk: {
    ink: { page: "#F6EFDF", darkPage: "#14110F", surface: "#FFFAF0", darkSurface: "#221D19", line: "#14110F", darkLine: "#5B5347", ink: "#14110F", darkInk: "#F6EFDF", muted: "#5B5347", darkMuted: "#BFB5A3", accent: "#2A3CFF", darkAccent: "#8C97FF", onAccent: "#FFFAF0" },
    fill: "#14110F", onFill: "#FFFAF0", darkFill: "#FFC400", darkOnFill: "#14110F", over: "#FFFAF0",
    face: "Lalezar", text: "Baloo Bhaijaan 2", radius: 0, board: { day: "#FFC400", night: "#FFC400", ink: "#14110F", nightInk: "#14110F" }, hero: "lkKoshkHero", fresh: "lkNew", variants: "chips",
    bar: { design: "pill", radius: 0, margin: 0, labels: "active", background: "#FFC400", dark_background: "#221D19", active: "#14110F", dark_active: "#FFC400", inactive: "#4A3A00", dark_inactive: "#BFB5A3" },
  },
  malaab: {
    ink: { page: "#060B0C", darkPage: "#060B0C", surface: "#0E1617", darkSurface: "#0E1617", line: "#2B3736", darkLine: "#2B3736", ink: "#F4F1E4", darkInk: "#F4F1E4", muted: "#A3AEA6", darkMuted: "#A3AEA6", accent: "#D9FF3F", darkAccent: "#D9FF3F", onAccent: "#0B1206" },
    fill: "#D9FF3F", onFill: "#0B1206", darkFill: "#D9FF3F", darkOnFill: "#0B1206", over: "#F4F1E4",
    face: "Kufam", text: "Readex Pro", digits: "Handjet", radius: 0, night: true, board: { day: "#0B1213", night: "#0B1213", ink: "#F4F1E4", nightInk: "#F4F1E4" }, hero: "lkMalaabHero", fresh: "lkMalaabNew", variants: "grid",
    bar: { design: "dot", radius: 0, margin: 0, labels: "always", background: "#0B1213", dark_background: "#0B1213", active: "#D9FF3F", dark_active: "#D9FF3F", inactive: "#A3AEA6", dark_inactive: "#A3AEA6" },
  },
  tarzi: {
    ink: { page: "#ECE3D0", darkPage: "#17181C", surface: "#FFFFFF", darkSurface: "#23252B", line: "#B8AD97", darkLine: "#454852", ink: "#1B1C20", darkInk: "#ECE3D0", muted: "#5A554A", darkMuted: "#B5AE9F", accent: "#2449C8", darkAccent: "#93A9FF", onAccent: "#FFFFFF" },
    fill: "#D2352C", onFill: "#FFFFFF", darkFill: "#E4574E", darkOnFill: "#1B1C20", over: "#1B1C20",
    face: "Alexandria", text: "Alexandria", radius: 0, hero: "lkTarziHero", fresh: "lkNew", variants: "grid",
    bar: { design: "ledger", radius: 0, margin: 0, labels: "always", background: "#FFFFFF", dark_background: "#1D1F24", active: "#2449C8", dark_active: "#93A9FF", inactive: "#5A554A", dark_inactive: "#B5AE9F", indicator: "#D2352C", dark_indicator: "#E4574E" },
  },
};

const sides = (top: number, end: number, bottom: number, start: number): StudioSides => ({ top, end, bottom, start });

/** One of the look's living scenes; `word` what stands in it. */
function scene(ctx: SectionContext, look: StoreLook, which: LookScene, word: SectionWord | null = null): StudioNode {
  const s = STORE_LOOKS_SPEC[look];
  const { id } = kit(ctx, s.ink);
  return {
    id: id(),
    type: "look_scene",
    name: ctx.w(word ?? (which === "categories" ? "lkCategories" : s.fresh)),
    look_scene: { look, scene: which },
    font: { family: s.face },
    background: s.ink.page,
    dark_background: s.ink.darkPage,
    ...(word ? { text: ctx.w(word) } : {}),
    // The kiosk's round sticker says how the wrap opens.
    ...(look === "koshk" && which === "hero" ? { title: ctx.w("lkKoshkPull") } : {}),
  };
}

function heading(ctx: SectionContext, look: StoreLook, word: SectionWord): StudioNode {
  const s = STORE_LOOKS_SPEC[look];
  const { id } = kit(ctx, s.ink);
  return { id: id(), type: "text", text: ctx.w(word), color: s.ink.ink, dark_color: s.ink.darkInk, font: { family: s.face, size: 30, weight: 700, line_height: 1.35 }, max_lines: 2, padding: sides(36, 16, 18, 16) };
}

/** The header over a scene: the logo or the app's name, the search and the bag, in what reads on it. */
function overScene(look: StoreLook, buttons: StudioHeader["buttons"]): StudioHeader {
  const s = STORE_LOOKS_SPEC[look];
  return { type: "transparent", buttons, color: s.over, dark_color: look === "asli" || look === "dolab" || look === "tarzi" ? s.ink.darkInk : s.over };
}

export function storeLookHome(ctx: SectionContext, look: StoreLook): StudioPage {
  const s = STORE_LOOKS_SPEC[look];
  const { id } = kit(ctx, s.ink);
  return {
    header: s.board ? { type: "logo_actions", buttons: ["search", "cart"], background: s.board.day, color: s.board.ink, dark_background: s.board.night, dark_color: s.board.nightInk } : overScene(look, ["search", "cart"]),
    background: s.ink.page,
    dark_background: s.ink.darkPage,
    body: {
      id: id(),
      type: "column",
      gap: 0,
      padding: sides(0, 0, 110, 0),
      children: [scene(ctx, look, "hero", s.hero), heading(ctx, look, s.fresh), scene(ctx, look, "products"), heading(ctx, look, "lkCategories"), scene(ctx, look, "categories")],
    },
  };
}

/** The product page: the look's stage, then the name, price and sizes in its faces, and Add to bag at the foot. */
function productPage(ctx: SectionContext, look: StoreLook) {
  const s = STORE_LOOKS_SPEC[look];
  const k = s.ink;
  const ink = { color: k.ink, dark_color: k.darkInk } as const;
  const button = { accent: s.fill, dark_accent: s.darkFill } as const;
  const gap = (top: number, bottom = 0) => sides(top, 16, bottom, 16);
  const page = productPageOf(ctx, {
    background: k.page,
    dark_background: k.darkPage,
    parts: [
      { type: "product_title", look: "rating", node: { ...ink, font: { family: s.face, size: 27, weight: 700, line_height: 1.35 }, margin: gap(20) } },
      { type: "product_price", look: "from", node: { ...ink, font: { family: s.digits ?? s.text, size: s.digits ? 28 : 21, weight: 700 }, margin: gap(4) } },
      { type: "product_variants", look: s.variants, ...button, node: { ...ink, margin: gap(20) } },
      { type: "product_quantity", look: "pill", node: { ...ink, margin: gap(16) } },
      { type: "product_delivery", look: "card", accent: k.accent, dark_accent: k.darkAccent, node: { ...ink, margin: gap(20), padding: sides(16, 16, 16, 16), radius: Math.min(18, s.radius), background: k.surface, dark_background: k.darkSurface } },
      { type: "product_description", look: "accordion", node: { ...ink, margin: gap(20), border_color: k.line, dark_border_color: k.darkLine } },
      { type: "product_specs", look: "table", node: { ...ink, margin: gap(18) } },
      { type: "product_reviews", look: "bars", accent: k.accent, dark_accent: k.darkAccent, node: { ...ink, margin: gap(24) } },
      { type: "product_related", look: "carousel", related: "complete_look", rows: 6, node: { ...ink, margin: sides(28, 0, 16, 0) } },
      { type: "product_buy", look: "price", ...button, node: { pin: "bottom", radius: s.radius, padding: sides(12, 16, 12, 16), background: k.page, dark_background: k.darkPage, border_color: k.line, dark_border_color: k.darkLine, border_width: 1, ...ink } },
    ],
  });
  page.studio.body.children = [scene(ctx, look, "product"), ...(page.studio.body.children ?? [])];
  return page;
}

/** The shop's and the bag's screens under the look's scene; the others under a plain header in its colours. */
function tabPage(look: StoreLook) {
  const s = STORE_LOOKS_SPEC[look];
  return (_slug: string, page: StudioPage, ctx: SectionContext): StudioPage => {
    const base: StudioPage = { ...page, background: s.ink.page, dark_background: s.ink.darkPage };
    const which = page.screen === "search" ? (["shop", "lkShop"] as const) : page.screen === "cart" ? (["cart", "lkBag"] as const) : null;
    if (!which) return base;
    const { id } = kit(ctx, s.ink);
    // Its word in the app's other languages too, as the home's.
    const { ctx: words, translate } = translating(ctx);
    return { ...base, header: overScene(look, which[0] === "shop" ? ["search", "cart"] : ["search"]), body: { ...page.body, id: page.body.id || id(), children: [translate(scene(words, look, which[0], which[1]))] } };
  };
}

const SIGN_IN = signatureScreens({
  style: "minimal",
  photo: "/clothes-photos/street-walk.jpg",
  title: { en: "Welcome", ar: "أهلًا بك", tr: "Hoş geldiniz" },
  subtitle: { en: "Sign in to follow your orders and keep your sizes.", ar: "سجّل الدخول لمتابعة طلباتك وحفظ مقاساتك.", tr: "Siparişlerinizi takip etmek ve bedenlerinizi saklamak için giriş yapın." },
  menu: "cover",
  first: ["orders", "wishlist", "notifications", "settings", "help", "privacy", "terms"],
});

function lookScreens(look: StoreLook): (platform: string) => StudioScreens {
  const { ink: k } = STORE_LOOKS_SPEC[look];
  return (platform) => ({
    ...SIGN_IN(platform),
    system: { look: "large" },
    launch: {
      look: "editorial",
      background: { type: "color", color: k.page, from: null, to: null, direction: "vertical", image_url: null, overlay: null, text_color: k.ink },
      background_dark: { type: "color", color: k.darkPage, from: null, to: null, direction: "vertical", image_url: null, overlay: null, text_color: k.darkInk },
      logo: "icon",
      logo_url: null,
      logo_size: "l",
      logo_shape: "rounded",
      title: {},
      subtitle: {},
      loader: "bar",
      theme: "system",
      main_color: k.ink,
      second_color: k.accent,
    },
  });
}

export function storeLookProject(look: StoreLook): TemplateProject {
  const s = STORE_LOOKS_SPEC[look];
  const k = s.ink;
  return {
    primary: s.fill,
    tab_bar: s.bar,
    page_header: { background: k.page, color: k.ink, dark_background: k.darkPage, dark_color: k.darkInk },
    bare_tab_pages: false,
    appearance: { template: "minimal", secondary_color: k.accent, font: "DM Sans", font_family: s.text, arabic_font: s.text, corners: s.radius > 8 ? "round" : "sharp", cards: "flat", ...(s.night ? { theme_mode: "dark" as const, user_can_change_mode: false } : {}), dark_background: k.darkPage, dark_surface: k.darkSurface, light_background: k.page, light_surface: k.surface, light_link: k.accent },
    tabs: (tabs) => clothesTabs(tabs),
    tab_page: tabPage(look),
    screens: lookScreens(look),
    pages: (ctx) => {
      const page = productPage(ctx, look);
      return [{ slug: page.slug, ...sigTexts(ctx, { title: page.title }), studio: page.studio }];
    },
  };
}

/** The word each look's scene has as a template makes it; none: the scene has no word. */
export function lookSceneWord(look: StoreLook, which: LookScene): SectionWord | null {
  return which === "hero" ? STORE_LOOKS_SPEC[look].hero : which === "shop" ? "lkShop" : which === "cart" ? "lkBag" : null;
}

/** The looks as templates of the clothes shop (lib/studio/sections.ts TEMPLATES; lib/studio/shop-types.ts counts their projects as clothes shops). */
export function storeLookTemplates(): TemplateInfo[] {
  return STORE_LOOK_IDS.map((id) => ({
    id,
    icon: "checkroom",
    fits: { types: ["store"], plain: true },
    recommended: true,
    isNew: true,
    project: storeLookProject(lookOfTemplate(id)),
    make: (ctx: SectionContext) => {
      const { ctx: words, page } = translating(ctx);
      return page(storeLookHome(words, lookOfTemplate(id)));
    },
  }));
}
