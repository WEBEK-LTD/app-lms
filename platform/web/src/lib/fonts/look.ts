import type { AppFont } from "../build-config/types";
import type { Appearance, LayoutContent } from "../pages/types";
import type { OwnFont } from "../data/types";
import { DEFAULT_ARABIC_FONT, fontFiles, freeFont, isBundledFont, type FontFile, type FreeFont } from "./catalog";

/**
 * 97.1 A free font in the app's look (`Appearance`): `font` stays one of the
 * fonts bundled with the app (older apps and plugins read only that, and the
 * app shows it until the chosen font is on the phone); `font_family` names
 * the chosen font when it isn't bundled.
 */

/** The bundled font closest to a free one, shown until it's downloaded. */
function nearestBundled(font: FreeFont): AppFont {
  return font.category === "sans" || font.category === "mono" ? "DM Sans" : "Bricolage Grotesque";
}

/** The look's fields for a chosen font: null when it's neither a free font nor one of `own` (97.2 the app's own fonts' names). */
export function lookFont(family: string | null | undefined, own: readonly string[] = []): { font: AppFont; font_family?: string } | null {
  const mine = ownName(family, own);
  if (mine) return { font: "DM Sans", font_family: mine };
  const font = freeFont(family);
  if (!font) return null;
  if (isBundledFont(font.family) && font.family !== DEFAULT_ARABIC_FONT) return { font: font.family as AppFont };
  return { font: nearestBundled(font), font_family: font.family };
}

/** The look's field for a chosen Arabic font: {} for the bundled default, null when it isn't a free font drawing Arabic or one of `own`. */
export function lookArabicFont(family: string | null | undefined, own: readonly string[] = []): { arabic_font?: string } | null {
  if (!family || family === DEFAULT_ARABIC_FONT) return {};
  const mine = ownName(family, own);
  if (mine) return { arabic_font: mine };
  const font = freeFont(family);
  return font?.arabic ? { arabic_font: font.family } : null;
}

/** 97.2 The files the app downloads for an own font: its assets, on Yallapp (`base`, like https://yallapp.com.tr). */
export function ownFontFiles(base: string, font: Pick<OwnFont, "files">): FontFile[] {
  return font.files.map((f) => ({ url: `${base}/api/v1/assets/${f.assetId}`, weight: f.weight }));
}

/** 97.2 The app's own font by its name, any case. */
function ownName(family: string | null | undefined, own: readonly string[]): string | null {
  const wanted = family?.trim().toLowerCase();
  return (wanted && own.find((name) => name.toLowerCase() === wanted)) || null;
}

/** The font a look shows: its free font, else its bundled one. */
export function lookFontName(look: Pick<Appearance, "font" | "font_family">): string {
  return look.font_family ?? look.font;
}

/**
 * The look as served to the app: with the files of its free fonts and (97.2)
 * of the app's own fonts (`own`), on Yallapp (`base`, like https://yallapp.com.tr).
 */
export function servedAppearance(look: Appearance, base: string, own: readonly Pick<OwnFont, "family" | "files">[] = [], pageFamilies: readonly string[] = []): Appearance {
  const { font_files: _files, arabic_font_files: _arabic, page_fonts: _pages, ...stored } = look;
  void _files;
  void _arabic;
  void _pages;
  const filesOf = (family: string | undefined): FontFile[] => {
    const mine = family ? own.find((f) => f.family === family) : undefined;
    return mine ? ownFontFiles(base, mine) : fontFiles(base, family);
  };
  const files = filesOf(look.font_family);
  const arabic = filesOf(look.arabic_font);
  // 224.10 The pages' own faces, besides the look's two, each that has files.
  const pages = pageFamilies
    .filter((family) => family !== look.font_family && family !== look.arabic_font)
    .map((family) => ({ family, files: filesOf(family) }))
    .filter((f) => f.files.length)
    .slice(0, PAGE_FONTS_MAX);
  return { ...stored, ...(files.length ? { font_files: files } : {}), ...(arabic.length ? { arabic_font_files: arabic } : {}), ...(pages.length ? { page_fonts: pages } : {}) };
}

/** 224.10 How many of the pages' own faces the app is sent, besides the look's two. */
export const PAGE_FONTS_MAX = 4;

/** A Studio element as far as its face goes: its font, its children and its list's card. */
interface Faced {
  font?: { family?: string | null } | null;
  children?: readonly Faced[] | null;
  card?: Faced | null;
}

/**
 * 224.10 The free fonts the project's Studio pages name on their elements,
 * in the order they first come, besides the look's own two (`font_family`,
 * `arabic_font`) and the fonts bundled with the app: the ones the app has to
 * download for a heading to show in its face. A name that is neither a free
 * font nor one of `own` (the app's own fonts) is left out.
 */
export function pageFontFamilies(pages: readonly { studio?: { body?: Faced | null; header?: Pick<Faced, "font"> | null } | null }[], look: Pick<Appearance, "font_family" | "arabic_font">, own: readonly string[] = []): string[] {
  const out: string[] = [];
  const add = (family: string | null | undefined) => {
    if (!family || out.length >= PAGE_FONTS_MAX) return;
    const name = ownName(family, own) ?? freeFont(family)?.family;
    if (!name || name === look.font_family || name === look.arabic_font || isBundledFont(name) || out.includes(name)) return;
    out.push(name);
  };
  const walk = (node: Faced | null | undefined) => {
    if (!node) return;
    add(node.font?.family);
    for (const child of node.children ?? []) walk(child);
    walk(node.card);
  };
  for (const page of pages) {
    // 267 A premium header's own title face too.
    add(page.studio?.header?.font?.family);
    walk(page.studio?.body);
  }
  return out;
}

/**
 * 131.29 A template's look over `base`: as [withLook], the night colours of
 * the template the app had before never staying (a template sets its own,
 * or none: the app's own dark ones).
 */
export function withProjectLook<T extends Pick<Appearance, "font" | "font_family" | "dark_background" | "dark_surface" | "light_background" | "light_surface" | "light_link">>(base: T, look: Partial<Appearance>): T {
  // 258 B And its day colours.
  const { dark_background: _night, dark_surface: _surface, light_background: _day, light_surface: _daySurface, light_link: _dayLink, ...rest } = base;
  void _night;
  void _surface;
  void _day;
  void _daySurface;
  void _dayLink;
  return withLook(rest as T, look);
}

/** `look` over `base`: a new `font` without a `font_family` replaces the base's free font too. */
export function withLook<T extends Pick<Appearance, "font" | "font_family">>(base: T, look: Partial<Appearance>): T {
  const { font_family: _drop, ...rest } = base;
  void _drop;
  return { ...(look.font && !look.font_family ? (rest as T) : base), ...look };
}

/**
 * 97.3 The look the app shows: the standard one, or (in the Figma mode) the
 * Figma look over it: its colors, fonts, corners and logo, nothing of the
 * standard look's; the template, the opening mode and the cards stay.
 * `assetUrl` makes the logo's address; `own`: the app's own fonts' names.
 */
export function shownAppearance(
  layout: Pick<LayoutContent, "appearance" | "look_mode" | "figma_look">,
  assetUrl: (assetId: string) => string,
  own: readonly string[] = [],
): Appearance {
  const figma = layout.figma_look;
  if (layout.look_mode !== "figma" || !figma) return layout.appearance;
  const { font_family: _font, arabic_font: _arabic, ...base } = layout.appearance;
  void _font;
  void _arabic;
  return {
    ...base,
    ...(lookFont(figma.font_family, own) ?? {}),
    ...(figma.arabic_font ? { arabic_font: figma.arabic_font } : {}),
    secondary_color: figma.secondary_color,
    corners: figma.corners,
    primary_color: figma.primary_color,
    ...(figma.logo_asset_id ? { logo_url: assetUrl(figma.logo_asset_id) } : {}),
  };
}
