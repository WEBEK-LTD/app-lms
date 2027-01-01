/**
 * 321 The WordPress templates: each a theme for one kind of business, with
 * its own plugin inside its zip and one licence for both. A new one takes a
 * row here, its words in i18n/dashboard/yalla.ts and its place on the shelf
 * (shelf.ts). `usdCents` is its price a year for one site until the team
 * sets another (Admin › Yalla LMS & theme); it's sold once it has a release.
 */
export const YALLA_TEMPLATES = [
  { product: "yalla_agency", slug: "yalla-agency", name: "Yalla Agency", usdCents: 14900 },
  { product: "yalla_photo", slug: "yalla-photo", name: "Yalla Photo", usdCents: 7900 },
  { product: "yalla_home", slug: "yalla-home", name: "Yalla Home", usdCents: 12900 },
  { product: "yalla_boards", slug: "yalla-boards", name: "Yalla Boards", usdCents: 9900 },
  { product: "yalla_fashion", slug: "yalla-fashion", name: "Yalla Fashion", usdCents: 14900 },
  { product: "yalla_flora", slug: "yalla-flora", name: "Yalla Flora", usdCents: 7900 },
  // Yalla Store and Yalla Editor are inside it, so it isn't cheaper than the store.
  { product: "yalla_menswear", slug: "yalla-menswear", name: "Yalla Menswear", usdCents: 19900 },
  // 328 Yalla Menswear as a website of its own (`website`): Next.js and Supabase, no WordPress.
  { product: "yalla_mens_next", slug: "yalla-menswear-next", name: "Yalla Menswear Next", usdCents: 24900, website: true },
  // 329 The owner's price.
  { product: "leng", slug: "leng", name: "LENG", usdCents: 24900 },
] as const;

export type YallaTemplate = (typeof YALLA_TEMPLATES)[number]["product"];
export const TEMPLATE_PRODUCTS: readonly YallaTemplate[] = YALLA_TEMPLATES.map((t) => t.product);

/** 328 A template that is a whole website, not a WordPress theme: its zip, its steps and what it runs on are its own. */
export function isWebsite(product: unknown): boolean {
  return YALLA_TEMPLATES.some((t) => t.product === product && "website" in t);
}

/** The templates that are WordPress themes: our WordPress plugins come with these only. */
export const THEME_TEMPLATES: readonly YallaTemplate[] = TEMPLATE_PRODUCTS.filter((p) => !isWebsite(p));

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
