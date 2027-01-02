/**
 * 281 The addresses of pages made from scratch in the site editor: one word
 * group under the site's root (/summer-offer), never one of the site's own.
 * No imports: the site's links in every language (i18n/paths.ts) read it
 * in the browser too.
 */

/** Small letters, digits and single dashes between them. */
export const PAGE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const PAGE_SLUG_MAX = 60;

/**
 * Addresses that are the site's own, or kept for it: every first part of a
 * route (src/app and src/app/[lang]), the languages, the files and folders
 * served at the root (public/), and words kept for later. A test checks the
 * routes and folders are all here.
 */
export const RESERVED_SLUGS: ReadonlySet<string> = new Set([
  // The languages.
  "en",
  "ar",
  "tr",
  // src/app (and src/app/(auth)).
  "a",
  "actions",
  "admin",
  "agency",
  "api",
  "app-builder",
  "black-friday",
  // 322 The blog.
  "blog",
  // 203.5 Yallapp Business on the phone's own store.
  "business",
  // 290 The business cards an NFC card opens.
  "card",
  "community",
  "compare",
  "confirm-email",
  "connect",
  "contact",
  "contracts",
  "dashboard",
  "delete-account",
  "demo",
  "designer",
  "designers",
  "developers",
  "docs",
  "faq",
  "features",
  "fee-receipts",
  "fonts",
  "forgot-password",
  "get",
  "give",
  "how-it-works",
  "integrations",
  "join",
  "lifetime-app-builder",
  "link-community",
  "llms-txt",
  "m",
  "media",
  "new-year",
  "oauth",
  "opengraph-image",
  "partner",
  "pay",
  "pending",
  "pricing",
  "privacy",
  "r",
  "receipts",
  "refund",
  "reset-password",
  "resellers",
  "robots",
  "shop",
  "sign-in",
  "sign-up",
  "site-editor-canvas",
  "sitemap",
  "solutions",
  "start",
  "studio",
  "team",
  "templates",
  "terms",
  "unsubscribe",
  "yallapp-community",
  "yallapp-courier",
  "yallapp-studio",
  // Redirects and rewrites in next.config.ts, and the site's own folders (public/).
  "guides",
  "oidc",
  "well-known",
  "beauty-photos",
  "brand",
  "clinic-photos",
  "clothes-photos",
  "computers-photos",
  "crochet-photos",
  "custom-apps",
  "decor-photos",
  "demo-photos",
  "demo-screens",
  "design-pictures",
  "electronics-photos",
  "email",
  "fitness-photos",
  "flower-photos",
  "gift-cards",
  "furniture-photos",
  "home-services-photos",
  "kids-photos",
  "looks-photos",
  "looks-scenes",
  "loops",
  // 289 Maarad's boutique marks.
  "maarad",
  "mobiles-photos",
  "preview-app",
  "rides-photos",
  "screens",
  "realty-photos",
  "showroom-photos",
  "stories",
  "toys-photos",
  "school-3d",
  "travel-photos",
  "videos",
  "yalla-lms-files",
  "favicon",
  "manifest",
  "site-webmanifest",
  // Kept for the site: its home and pages it may have later.
  "home",
  "index",
  "blog",
  "news",
  "help",
  "support",
  "about",
  "careers",
  "login",
  "logout",
  "signin",
  "signup",
  "register",
  "account",
  "settings",
  "search",
  "static",
  "assets",
  "public",
  "next",
  "www",
]);

/**
 * Whether an English path can be a page made in the site editor
 * (/summer-offer): one part, an address's words, not one of the site's own.
 * Such a page is in every language (/ar/summer-offer); an address with no
 * page there is "not found" in every language too.
 */
export function isEditorPagePath(pathname: string): boolean {
  const slug = pathname.slice(1);
  return pathname.startsWith("/") && slug.length >= 2 && slug.length <= PAGE_SLUG_MAX && PAGE_SLUG.test(slug) && !RESERVED_SLUGS.has(slug);
}
