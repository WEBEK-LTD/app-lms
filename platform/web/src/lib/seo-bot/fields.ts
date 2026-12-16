import type { Lang } from "@/i18n/config";
import type { SeoField, SeoOverride } from "./types";

/**
 * 277 An override's fields as Changes logs them: the texts and the share
 * image as they are, and the two switches (hidden from search, out of the
 * sitemap) as "1" when on and null when off, so each is undone the same way.
 */

export const FIELD_LABEL: Record<SeoField, string> = {
  title: "Title",
  description: "Description",
  image: "Share image",
  noindex: "Search engines",
  sitemap: "Sitemap",
  focus: "Focus keyword",
};

/** An override that changes nothing, for a page that has none yet. */
export function emptyOverride(path: string, lang: Lang, by: string, now: Date): SeoOverride {
  return { path, lang, title: null, description: null, ogTitle: null, ogDescription: null, source: "bot", updatedAt: now, updatedBy: by, ogImage: null, locked: false, noindex: false, noSitemap: false, focusKeyword: null };
}

/** A field's value as logged: text, or "1" for a switch that is on. */
export function fieldValue(override: SeoOverride | null | undefined, field: SeoField): string | null {
  if (!override) return null;
  switch (field) {
    case "title":
      return override.title;
    case "description":
      return override.description;
    case "image":
      return override.ogImage;
    case "noindex":
      return override.noindex ? "1" : null;
    case "sitemap":
      return override.noSitemap ? "1" : null;
    case "focus":
      return override.focusKeyword ?? null;
  }
}

/** The override with one field set to a logged value. */
export function withFieldValue(override: SeoOverride, field: SeoField, value: string | null): SeoOverride {
  switch (field) {
    case "title":
      return { ...override, title: value };
    case "description":
      return { ...override, description: value };
    case "image":
      return { ...override, ogImage: value };
    case "noindex":
      return { ...override, noindex: value === "1" };
    case "sitemap":
      return { ...override, noSitemap: value === "1" };
    case "focus":
      return { ...override, focusKeyword: value };
  }
}

/** Nothing left to keep: no text, no image, no switch on. */
export function isEmptyOverride(override: SeoOverride): boolean {
  return !override.title && !override.description && !override.ogTitle && !override.ogDescription && !override.ogImage && !override.locked && !override.noindex && !override.noSitemap && !override.focusKeyword;
}

/** Whether the override changes the page's texts (title, description, share card or image). */
export function hasOwnText(override: SeoOverride | null | undefined): boolean {
  return Boolean(override && (override.title || override.description || override.ogTitle || override.ogDescription || override.ogImage));
}

/** What a switch's value means, for people (Changes' before and after). */
export function switchText(field: "noindex" | "sitemap", on: boolean): string {
  if (field === "noindex") return on ? "Hidden from search engines (noindex)" : "Shown in search engines";
  return on ? "Left out of the sitemap" : "In the sitemap";
}

/**
 * Pages that draw their own share image (an `opengraph-image` beside the
 * page): Next.js puts that image first, so a share image set here doesn't
 * show on them. Their titles and descriptions still do.
 */
const OWN_SHARE_IMAGE = [/^\/$/, /^\/(features|pricing|faq|templates|yallapp-studio|black-friday|new-year)$/, /^\/(templates|docs|solutions|yallapp-studio)\/[^/]+$/];

export function drawsOwnShareImage(path: string): boolean {
  return OWN_SHARE_IMAGE.some((re) => re.test(path));
}
