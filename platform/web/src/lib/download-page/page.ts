import { listingScreenshotIds } from "../app/auto-screenshots";
import { assetUrl } from "../assets";
import type { DataStore } from "../data/store";
import type { App, Build, DownloadPageLang, DownloadPageSettings } from "../data/types";
import { storeLinks } from "../links/fallback";
import { publishedLayout } from "../pages/layout";
import { pickLanguage } from "../pages/translate";
import { SLUG_PATTERN } from "./slug";
import { DOWNLOAD_LANGS } from "./words";

/**
 * 262 Each app's download page, `/get/<slug>`: there only while the app is
 * live on Google Play or the App Store (lib/links/fallback.ts storeLinks:
 * a store button only where the app really is), on every plan. Never for a
 * demo app, nor for the record an app left behind when it moved.
 */

export interface StoreLinksView {
  googlePlay: string | null;
  appStore: string | null;
}

export interface DownloadPageData {
  app: App;
  slug: string;
  links: StoreLinksView;
}

/** The page's address, its QR code's (the smart link) and its badge's, on Yallapp's domain. */
export function downloadUrls(baseUrl: string, slug: string): { page: string; preview: string; open: string; badge: string; qrSvg: string; qrPng: string } {
  const page = `${baseUrl.replace(/\/+$/, "")}/get/${slug}`;
  return { page, preview: `${page}?view=page`, open: `${page}/open`, badge: `${page}/badge.svg`, qrSvg: `${page}/qr.svg`, qrPng: `${page}/qr.png` };
}

/** Whether the app shows a download page: a slug, not a demo or a moved app's record, and live on a store. */
export function pageOpen(app: Pick<App, "demo" | "movedAt">, links: StoreLinksView): boolean {
  return !app.demo && !app.movedAt && Boolean(links.googlePlay || links.appStore);
}

/** The page of this address, or null (no such app, or not live on a store yet: the address 404s). */
export async function loadDownloadPage(store: DataStore, slug: string): Promise<DownloadPageData | null> {
  if (!SLUG_PATTERN.test(slug)) return null;
  const app = await store.getAppByDownloadSlug(slug);
  if (!app) return null;
  const links = storeLinks(app, await store.getPublishingRequest(app.id));
  return pageOpen(app, links) ? { app, slug, links } : null;
}

// The visitor ----------------------------------------------------------------

export type Device = "ios" | "android" | "other";

/** Link previews and search engines see the page, whatever phone they say they are. */
const BOT = /bot\b|bot\/|crawler|spider|slurp|facebookexternalhit|facebot|whatsapp|telegram|slack|discord|linkedin|skype|embedly|preview|lighthouse|headless/i;

/** The visitor's phone, from its User-Agent: an iPhone or iPad, an Android phone, or anything else. */
export function deviceOf(userAgent: string | null | undefined): Device {
  const ua = userAgent ?? "";
  if (!ua || BOT.test(ua)) return "other";
  if (/iPhone|iPad|iPod/.test(ua)) return "ios";
  if (/Android/.test(ua)) return "android";
  return "other";
}

/** The store page a phone goes straight to: its own store, when the app is live there; null: the page. */
export function storeFor(device: Device, links: StoreLinksView): string | null {
  if (device === "ios") return links.appStore;
  if (device === "android") return links.googlePlay;
  return null;
}

/** `/get/<slug>?view=page`: the page itself, even on a phone (the owner's preview). */
export function wantsPage(view: string | string[] | null | undefined): boolean {
  return (Array.isArray(view) ? view[0] : view) === "page";
}

/**
 * The page's language: the one asked for (`?lang=`) or the browser's, when
 * the app is in it; else the app's main language; English when that isn't
 * English, Arabic or Turkish (the app's receipts choose the same way).
 */
export async function pageLang(store: DataStore, app: App, asked: string | null | undefined, acceptLanguage: string | null | undefined): Promise<DownloadPageLang> {
  const languages = (await publishedLayout(store, app.id))?.languages ?? null;
  const isPageLang = (code: string | null | undefined): code is DownloadPageLang => (DOWNLOAD_LANGS as readonly (string | null | undefined)[]).includes(code);
  const wanted = asked?.trim().toLowerCase();
  if (isPageLang(wanted) && (!languages || languages.available.includes(wanted))) return wanted;
  const header = isPageLang(wanted) ? wanted : acceptLanguage;
  const chosen = languages ? pickLanguage(header, languages) : (header ?? "").trim().toLowerCase().split(/[-_,;]/)[0];
  return isPageLang(chosen) ? chosen : "en";
}

/** The languages the page offers in its switcher: the app's, among English, Arabic and Turkish. */
export async function pageLangs(store: DataStore, app: App): Promise<DownloadPageLang[]> {
  const available = (await publishedLayout(store, app.id))?.languages?.available ?? null;
  const own = available ? DOWNLOAD_LANGS.filter((l) => available.includes(l)) : [];
  return own.length ? own : [...DOWNLOAD_LANGS];
}

// The app's texts ------------------------------------------------------------

export interface PageTexts {
  name: string;
  headline: string;
  words: string;
  /** The listing's full description, when it says more than the words. */
  about: string | null;
}

const sameLang = (code: string | null | undefined, lang: string) => (code ?? "en").toLowerCase().split(/[-_]/)[0] === lang;

/** A short text from a long one: its first paragraph, cut after a sentence near `max` characters. */
export function lead(text: string, max = 280): string {
  const first = text.trim().split(/\n\s*\n/)[0]?.replace(/\s+/g, " ").trim() ?? "";
  if (first.length <= max) return first;
  const cut = first.slice(0, max);
  const sentence = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "), cut.lastIndexOf("۔ "), cut.lastIndexOf("؟ "));
  if (sentence > max * 0.4) return cut.slice(0, sentence + 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 0 ? cut.lastIndexOf(" ") : max).trim()}…`;
}

/**
 * The page's texts in a language: the owner's own headline and words when
 * they wrote them for it; else the store listing in that language (its
 * translation, else the listing's own): the short description as the
 * headline, the full description's first paragraph as the words.
 */
export function pageTexts(
  app: Pick<App, "appName" | "storeTitle" | "shortDescription" | "fullDescription" | "listingLanguage" | "listingTranslations" | "downloadPage">,
  lang: DownloadPageLang,
): PageTexts {
  const translation = sameLang(app.listingLanguage, lang) ? null : (app.listingTranslations ?? []).find((t) => sameLang(t.language, lang));
  const listing = translation ?? { storeTitle: app.storeTitle ?? "", shortDescription: app.shortDescription ?? "", fullDescription: app.fullDescription ?? "" };
  const name = app.appName?.trim() || listing.storeTitle.trim() || app.storeTitle?.trim() || "App";
  const own = app.downloadPage?.texts?.[lang];
  const full = listing.fullDescription.trim();
  const headline = own?.headline.trim() || listing.shortDescription.trim() || name;
  const words = own?.words.trim() || lead(full);
  const about = full && full.replace(/\s+/g, " ") !== words.replace(/…$/, "").replace(/\s+/g, " ") ? full : null;
  return { name, headline, words: words === headline ? "" : words, about };
}

// Screenshots ----------------------------------------------------------------

/** At most this many screenshots on the page. */
export const SCREENSHOTS_MAX = 8;

/**
 * Real screens of the app: the latest ready build's store screenshots (in
 * the page's language when that build made them in it), the iPhone's for
 * an iPhone and Google Play's phone ones for an Android phone, the other
 * set when the one wanted is empty; without a build that has any, the store
 * listing's own.
 */
export function screenshotsFor(app: App, builds: Build[], lang: DownloadPageLang, device: Device): string[] {
  const order = (phone: string[], iphone: string[]) => (device === "android" ? [phone, iphone] : [iphone, phone]).find((set) => set.length > 0) ?? [];
  for (const build of builds) {
    if (build.status !== "ready" || (build.variant ?? "app") !== "app") continue;
    const listing = build.storeListing;
    const translation = listing.translations?.find((t) => sameLang(t.language, lang)) ?? null;
    const inLang = translation ? order(translation.phoneScreenshots ?? [], translation.iphoneScreenshots ?? []) : [];
    const shots = inLang.length ? inLang : order(listing.phoneScreenshots ?? [], listing.iphoneScreenshots ?? []);
    if (shots.length) return shots.slice(0, SCREENSHOTS_MAX);
  }
  const own = listingScreenshotIds(app);
  return order(own.phone, own.iphone).slice(0, SCREENSHOTS_MAX).map(assetUrl);
}

// The owner's own texts --------------------------------------------------------

/** The longest headline and words the owner can write for the page. */
export const HEADLINE_MAX = 90;
export const WORDS_MAX = 400;

/**
 * The dashboard's headline and words for each language (`headline_<lang>`,
 * `words_<lang>`), trimmed: an empty pair leaves that language on the store
 * listing. Errors by field, in English for the dashboard to translate.
 */
export function parseDownloadTexts(values: Record<string, string | undefined>): { ok: true; value: DownloadPageSettings } | { ok: false; errors: Record<string, string> } {
  const texts: DownloadPageSettings["texts"] = {};
  const errors: Record<string, string> = {};
  for (const lang of DOWNLOAD_LANGS) {
    const headline = (values[`headline_${lang}`] ?? "").replace(/\s+/g, " ").trim();
    const words = (values[`words_${lang}`] ?? "").replace(/\r\n/g, "\n").trim();
    if (headline.length > HEADLINE_MAX) errors[`headline_${lang}`] = "A headline can be up to 90 characters.";
    if (words.length > WORDS_MAX) errors[`words_${lang}`] = "The words can be up to 400 characters.";
    if (headline || words) texts[lang] = { headline, words };
  }
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value: { texts } };
}
