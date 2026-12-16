import type { Lang } from "@/i18n/config";

/**
 * 281 The site editor (Admin › Site editor): a public page of
 * yallapp.com.tr as a document of sections, each a widget with its texts
 * in English, Arabic and Turkish, its style and its advanced settings.
 * Safe in server and client code: the editor, the canvas and the public
 * page read the same shapes (lib/site-editor/document.ts checks them).
 */

export const DEVICES = ["desktop", "tablet", "phone"] as const;
export type Device = (typeof DEVICES)[number];

export const DEVICE_LABELS: Record<Device, string> = { desktop: "Desktop", tablet: "Tablet", phone: "Phone" };

/** The site's own colours only (globals.css tokens), so every page stays on brand. "default" keeps the section's own. */
export const BACKGROUNDS = ["default", "white", "ivory", "sand", "peach", "midnight"] as const;
export type Background = (typeof BACKGROUNDS)[number];

export const BACKGROUND_LABELS: Record<Background, string> = {
  default: "The section's own",
  white: "White",
  ivory: "Ivory",
  sand: "Sand",
  peach: "Peach",
  midnight: "Midnight",
};

/** As the site's tokens show them in the light theme, for the editor's swatches. */
export const BACKGROUND_SWATCHES: Record<Exclude<Background, "default">, string> = {
  white: "#ffffff",
  ivory: "#f4efe6",
  sand: "#faf7f1",
  peach: "#ffede4",
  midnight: "#0e0d24",
};

export const MOTIONS = ["none", "rise", "fade", "grow"] as const;
export type Motion = (typeof MOTIONS)[number];
export const MOTION_LABELS: Record<Motion, string> = { none: "None", rise: "Rise", fade: "Fade", grow: "Grow" };

export const ALIGNS = ["start", "center"] as const;
export type Align = (typeof ALIGNS)[number];

export const WIDTHS = ["narrow", "normal", "full"] as const;
export type Width = (typeof WIDTHS)[number];

export const LEVELS = ["h1", "h2", "h3"] as const;
export type Level = (typeof LEVELS)[number];

export type PerDevice = Record<Device, number>;

/** A text per field, per language; a missing or empty one shows the English (or, for the site's own sections, the built-in text). */
export type LangText = Partial<Record<Lang, Record<string, string>>>;

export interface SectionStyle {
  background: Background;
  /** Pixels; for the site's own sections, space added to their own. */
  paddingTop: PerDevice;
  paddingBottom: PerDevice;
  align: Align;
  width: Width;
  /** A heading's level. */
  level: Level;
  /** A spacer's height. */
  height: PerDevice;
}

export interface SectionAdvanced {
  show: Record<Device, boolean>;
  motion: Motion;
  /** The section's id, for links like /#plans: empty for none. */
  anchor: string;
  /** Show only from this day (YYYY-MM-DD, Istanbul time); empty for always. */
  from: string;
  /** Show only until this day, included. */
  to: string;
  /** Extra class names, space separated. */
  className: string;
}

export interface SectionItem {
  id: string;
  /** A Material Symbols name (components/icon-names.ts), for columns and icon lists. */
  icon?: string;
  content: LangText;
}

export interface SiteSection {
  id: string;
  type: string;
  content: LangText;
  items: SectionItem[];
  style: SectionStyle;
  advanced: SectionAdvanced;
}

export interface SiteDocument {
  version: 1;
  sections: SiteSection[];
  /** 281 A page made from scratch in the editor: its address, title, description and share image. The site's own pages have none. */
  meta?: PageMeta;
}

/** 281 A page made from scratch (lib/site-editor/custom-pages.ts): where it is and what search engines and shared links show. */
export interface PageMeta {
  /** Its address under the site's root: "summer-offer" is /summer-offer, /ar/summer-offer and /tr/summer-offer. */
  slug: string;
  /** "title" and "description" per language; a language without its own shows the English one. */
  text: LangText;
  /** The picture a shared link shows: uploaded or https; empty for the site's own. */
  image: string;
}

/** A page's record: its draft and what visitors see, with `rev` counting every save, publish and restore. */
export interface SitePageRecord {
  key: string;
  /** The draft, or null when there is none (the editor opens the published page, else the built-in one). */
  draft: SiteDocument | null;
  draftAt: Date | null;
  draftBy: string | null;
  /** What visitors see; null: the page as the site's code makes it. */
  published: SiteDocument | null;
  /** The last version published (0 before the first publish). */
  version: number;
  publishedAt: Date | null;
  publishedBy: string | null;
  /** Goes up on every save of the draft, publish and restore: a save names the one it started from. */
  rev: number;
  updatedAt: Date;
}

/** A published version, kept for Versions (with "Restore"). A null document: back to the built-in page. */
export interface SitePageVersion {
  key: string;
  version: number;
  document: SiteDocument | null;
  note: string;
  publishedAt: Date;
  publishedBy: string;
}

/** A save or publish refused: someone else saved or published since this one started. */
export type SitePageWrite = { ok: true; page: SitePageRecord } | { ok: false; page: SitePageRecord | null };
