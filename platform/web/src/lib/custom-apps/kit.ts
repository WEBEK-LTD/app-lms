import type { StoreListing } from "@/lib/data/types";

/**
 * 255 A custom app's store kit (Admin › Custom apps › Store kit): the listing
 * texts in English and Arabic, the links the stores ask for, the privacy and
 * review drafts, and the images (icons, feature graphic, screenshots of each
 * size and language). The repository's kit (custom-apps/<slug>/store/, copied
 * by scripts/custom-app-kits.mjs) is the default; the team's changes are saved
 * on the custom app (`kit`) on top of it.
 */

export const KIT_LANGS = ["en", "ar"] as const;
export type KitLang = (typeof KIT_LANGS)[number];
export const KIT_TEXT_FIELDS = ["name", "subtitle", "shortDescription", "fullDescription", "keywords", "category", "promoText"] as const;
export type KitTextField = (typeof KIT_TEXT_FIELDS)[number];
export const KIT_URL_FIELDS = ["privacy", "support", "accountDeletion"] as const;
export type KitUrlField = (typeof KIT_URL_FIELDS)[number];
export const KIT_DRAFT_FIELDS = ["dataSafety", "appPrivacy", "ageRating", "reviewNotes"] as const;
export type KitDraftField = (typeof KIT_DRAFT_FIELDS)[number];
export const KIT_SHOT_SIZES = ["iphone-6.9", "iphone-6.5", "android-phone"] as const;
export type KitShotSize = (typeof KIT_SHOT_SIZES)[number];
export const KIT_ART = ["featureGraphic", "iosIcon", "playIcon"] as const;

/**
 * Texts the build never sends to a store (the pipeline's listing has no field
 * for them, `listingWithKit`): the team pastes them in App Store Connect, and
 * the kit marks them so.
 */
export const KIT_MANUAL_FIELDS: readonly KitTextField[] = ["subtitle", "keywords", "promoText"];

/** The stores' limits for each text, where they have one. */
export const KIT_TEXT_LIMITS: Partial<Record<KitTextField, number>> = { name: 30, subtitle: 30, shortDescription: 80, fullDescription: 4000, keywords: 100, promoText: 170 };

export interface CustomAppKit {
  texts: Record<KitLang, Record<KitTextField, string>>;
  urls: Record<KitUrlField, string>;
  drafts: Record<KitDraftField, string>;
  /** Image key ("featureGraphic", "iosIcon", "playIcon", "shot/<size>/<lang>/<name>") → its address (a path on this site, or the kit image route). */
  images: Record<string, string>;
}

/** The team's changes, saved on the custom app; anything missing is the default. */
export interface CustomAppKitChanges {
  texts?: Partial<Record<KitLang, Partial<Record<KitTextField, string>>>>;
  urls?: Partial<Record<KitUrlField, string>>;
  drafts?: Partial<Record<KitDraftField, string>>;
  /** Image key → the replacement's blob name (served by /api/custom-apps/kit/<name>). */
  images?: Record<string, string>;
}

export const EMPTY_KIT: CustomAppKit = {
  texts: { en: blankTexts(), ar: blankTexts() },
  urls: { privacy: "", support: "", accountDeletion: "" },
  drafts: { dataSafety: "", appPrivacy: "", ageRating: "", reviewNotes: "" },
  images: {},
};

function blankTexts(): Record<KitTextField, string> {
  return { name: "", subtitle: "", shortDescription: "", fullDescription: "", keywords: "", category: "", promoText: "" };
}

export const KIT_IMAGE_PREFIX = "custom-app-kit/";
export const KIT_IMAGE_NAME = /^[0-9a-f-]{36}\.(png|jpg)$/;
export const kitImageUrl = (name: string) => `/api/custom-apps/kit/${name}`;

/** An image key the kit may hold. */
export function isKitImageKey(key: string): boolean {
  if ((KIT_ART as readonly string[]).includes(key)) return true;
  const [shot, size, lang, name, ...rest] = key.split("/");
  return shot === "shot" && rest.length === 0 && (KIT_SHOT_SIZES as readonly string[]).includes(size ?? "") && (KIT_LANGS as readonly string[]).includes(lang ?? "") && /^[0-9]{2}-[a-z0-9-]{1,40}$/.test(name ?? "");
}

/** The kit as the team sees and the build uses it: the defaults with the team's changes. */
export function effectiveKit(defaults: CustomAppKit | undefined, changes: CustomAppKitChanges | null | undefined): CustomAppKit {
  const base = defaults ?? EMPTY_KIT;
  const c = changes ?? {};
  return {
    texts: { en: { ...base.texts.en, ...c.texts?.en }, ar: { ...base.texts.ar, ...c.texts?.ar } },
    urls: { ...base.urls, ...c.urls },
    drafts: { ...base.drafts, ...c.drafts },
    images: { ...base.images, ...Object.fromEntries(Object.entries(c.images ?? {}).map(([key, name]) => [key, kitImageUrl(name)])) },
  };
}

/** A file name for an image, for downloads and the zip (store/art/… as in the repository). */
export function kitFileName(key: string, url: string): string {
  const ext = /\.jpe?g($|\?)/i.test(url) ? "jpg" : "png";
  if (key === "featureGraphic") return `google-play-feature-graphic-1024x500.${ext}`;
  if (key === "iosIcon") return `app-store-icon-1024.${ext}`;
  if (key === "playIcon") return `google-play-icon-512.${ext}`;
  return `${key.replace(/^shot\//, "screenshots/")}.${ext}`;
}

/** A size's screenshots in one language, in their order. */
export function kitShots(kit: CustomAppKit, size: KitShotSize, lang: KitLang): { key: string; url: string }[] {
  const prefix = `shot/${size}/${lang}/`;
  return Object.entries(kit.images)
    .filter(([key]) => key.startsWith(prefix))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, url]) => ({ key, url }));
}

/**
 * 255 An assigned app's store listing for its build: the client's own, as
 * today; where the client has no screenshots, the custom app's (each language
 * its own), and an Arabic listing from the kit when the client has none.
 * Addresses are made absolute with `origin`.
 */
export function listingWithKit(listing: StoreListing, kit: CustomAppKit, origin: string): StoreListing {
  const abs = (url: string) => (url.startsWith("/") ? `${origin.replace(/\/+$/, "")}${url}` : url);
  const shots = (size: KitShotSize, lang: KitLang) => kitShots(kit, size, lang).map((s) => abs(s.url));
  const own = (listing.phoneScreenshots?.length ?? 0) + (listing.iphoneScreenshots?.length ?? 0) > 0;
  const next: StoreListing = { ...listing };
  if (!own && (shots("android-phone", "en").length || shots("iphone-6.9", "en").length)) {
    next.phoneScreenshots = shots("android-phone", "en");
    next.iphoneScreenshots = shots("iphone-6.9", "en");
    // The kit's screenshots have their captions already.
    delete next.frame;
  }
  const ar = kit.texts.ar;
  const hasArabic = (listing.language ?? "en") === "ar" || (listing.translations ?? []).some((t) => t.language === "ar");
  if (!hasArabic && ar.name && ar.shortDescription && ar.fullDescription) {
    next.translations = [
      ...(listing.translations ?? []),
      {
        language: "ar",
        storeTitle: ar.name,
        shortDescription: ar.shortDescription,
        fullDescription: ar.fullDescription,
        captions: [],
        ...(shots("android-phone", "ar").length ? { phoneScreenshots: shots("android-phone", "ar") } : {}),
        ...(shots("iphone-6.9", "ar").length ? { iphoneScreenshots: shots("iphone-6.9", "ar") } : {}),
      },
    ];
  } else if (!own) {
    // The client's Arabic listing without screenshots of its own takes the kit's Arabic ones.
    next.translations = (listing.translations ?? []).map((t) =>
      t.language === "ar" && !t.phoneScreenshots?.length && !t.iphoneScreenshots?.length && shots("android-phone", "ar").length ? { ...t, phoneScreenshots: shots("android-phone", "ar"), iphoneScreenshots: shots("iphone-6.9", "ar") } : t,
    );
  }
  return next;
}
