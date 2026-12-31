/**
 * 321 The WordPress templates: each a theme for one kind of business, with
 * its own plugin inside its zip and one licence for both. A new one takes a
 * row here, its words in i18n/dashboard/yalla.ts and its place on the shelf
 * (shelf.ts); its price is the team's (Admin › Yalla LMS & theme), and it's
 * sold once it has a price and a release.
 */
export const YALLA_TEMPLATES = [
  { product: "yalla_agency", slug: "yalla-agency", name: "Yalla Agency" },
  { product: "yalla_photo", slug: "yalla-photo", name: "Yalla Photo" },
  { product: "yalla_home", slug: "yalla-home", name: "Yalla Home" },
  { product: "yalla_boards", slug: "yalla-boards", name: "Yalla Boards" },
  { product: "yalla_fashion", slug: "yalla-fashion", name: "Yalla Fashion" },
  { product: "yalla_flora", slug: "yalla-flora", name: "Yalla Flora" },
] as const;

export type YallaTemplate = (typeof YALLA_TEMPLATES)[number]["product"];
export const TEMPLATE_PRODUCTS: readonly YallaTemplate[] = YALLA_TEMPLATES.map((t) => t.product);

/** The same value for every template, for the tables that have a row per product. */
export function perTemplate<T>(value: (template: (typeof YALLA_TEMPLATES)[number]) => T): Record<YallaTemplate, T> {
  return Object.fromEntries(YALLA_TEMPLATES.map((t) => [t.product, value(t)])) as Record<YallaTemplate, T>;
}

/** The template whose folder in WordPress, and address in the update API, is `slug`. */
export function templateOfSlug(slug: string): YallaTemplate | null {
  return YALLA_TEMPLATES.find((t) => t.slug === slug)?.product ?? null;
}

/** A template's row; undefined for every other product. */
export function templateOf(product: unknown): (typeof YALLA_TEMPLATES)[number] | undefined {
  return YALLA_TEMPLATES.find((t) => t.product === product);
}
