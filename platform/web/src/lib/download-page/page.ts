import type { IconName } from "@/components/icon-names";
import { listingScreenshotIds } from "../app/auto-screenshots";
import { readableOn } from "../app/setup";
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
  /** The hero's headline: short, so it never runs more than two or three lines. */
  headline: string;
  /** The line under it ("" for none). */
  words: string;
  /** 262.7 Three to six points from the full description the hero doesn't say (none: no section). */
  highlights: string[];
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

/** 262.7 A short description up to this long is the headline; a longer one goes under the app's name. */
export const SHORT_HEADLINE_MAX = 48;
/** The line under the headline, from the full description: about three lines. */
export const SUBLINE_MAX = 150;

/**
 * The page's texts in a language, from the owner's own headline and words
 * when they wrote them for it, else the store listing in that language (its
 * translation, else the listing's own). 262.7 The headline is the owner's;
 * else the short description when it is short (`SHORT_HEADLINE_MAX`); else
 * the app's name, with the short description under it. The line under it is
 * the owner's words, else the full description's opening.
 */
export function pageTexts(
  app: Pick<App, "appName" | "storeTitle" | "shortDescription" | "fullDescription" | "listingLanguage" | "listingTranslations" | "downloadPage">,
  lang: DownloadPageLang,
): PageTexts {
  const translation = sameLang(app.listingLanguage, lang) ? null : (app.listingTranslations ?? []).find((t) => sameLang(t.language, lang));
  const listing = translation ?? { storeTitle: app.storeTitle ?? "", shortDescription: app.shortDescription ?? "", fullDescription: app.fullDescription ?? "" };
  const name = app.appName?.trim() || listing.storeTitle.trim() || app.storeTitle?.trim() || "App";
  const own = app.downloadPage?.texts?.[lang];
  const ownHeadline = own?.headline.trim() ?? "";
  const ownWords = own?.words.trim() ?? "";
  const short = listing.shortDescription.replace(/\s+/g, " ").trim();
  const full = listing.fullDescription.trim();
  const opening = lead(full, SUBLINE_MAX);
  let headline: string;
  let words: string;
  if (ownHeadline) {
    headline = ownHeadline;
    words = ownWords || (short && short !== ownHeadline ? short : opening);
  } else if (short && short.length <= SHORT_HEADLINE_MAX) {
    headline = short;
    words = ownWords || opening;
  } else {
    headline = name;
    words = ownWords || short || opening;
  }
  if (words === headline) words = "";
  return { name, headline, words, highlights: highlightsOf(full, [headline, words]) };
}

/**
 * 262.7 The headline's size by its length, so it stays within two or
 * three lines on a phone and on a computer (Tailwind classes).
 */
export function headlineSize(headline: string): string {
  const length = [...headline].length;
  if (length <= 14) return "text-[60px] leading-[0.95] tracking-[-0.045em] sm:text-[84px] lg:text-[112px]";
  if (length <= 28) return "text-[44px] leading-[1] tracking-[-0.04em] sm:text-[62px] lg:text-[78px]";
  if (length <= SHORT_HEADLINE_MAX) return "text-[36px] leading-[1.04] tracking-[-0.03em] sm:text-[50px] lg:text-[60px]";
  return "text-[31px] leading-[1.1] tracking-[-0.025em] sm:text-[40px] lg:text-[48px]";
}

// The app's colours ----------------------------------------------------------

const luminance = (hex: string) => {
  const n = Number.parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};

/** The contrast of two colours (#RRGGBB), 1 to 21. */
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
}

/** The app's colour toward white (t 0..1), for the page's soft surfaces. */
function tint(hex: string, t: number): string {
  const n = Number.parseInt(hex.slice(1), 16);
  const mix = (shift: number) => Math.round(((n >> shift) & 255) * (1 - t) + 255 * t);
  return `rgb(${mix(16)} ${mix(8)} ${mix(0)})`;
}

/**
 * 262.7 The page's colours from the app's: the band in its colour, the
 * words on it in the colour the app's own pages use there (readableOn, the
 * pay pages' textOn), unless that reads poorly (under 4.5:1) where the
 * other reads better; the app's colour for words and icons on white when
 * it reads there, else the ink; its soft tint for the icons' tiles.
 */
export function pageColors(color: string | null | undefined): { brand: string; onBrand: string; brandInk: string; tint: string; tintLine: string } {
  const brand = color && /^#[0-9a-f]{6}$/i.test(color) ? color.toUpperCase() : "#0E0D24";
  const usual = readableOn(brand);
  const other = usual === "#FFFFFF" ? "#14121F" : "#FFFFFF";
  const onBrand = contrast(brand, usual) >= 4.5 || contrast(brand, usual) >= contrast(brand, other) ? usual : other;
  return { brand, onBrand, brandInk: contrast(brand, "#FFFFFF") >= 4.5 ? brand : "#14121F", tint: tint(brand, 0.9), tintLine: tint(brand, 0.8) };
}

// Highlights -----------------------------------------------------------------

/** A list line's mark: a bullet, a dash, a tick or a number. */
const BULLET = /^\s*(?:[•·▪▫◦●○■□✓✔✅☑★☆➤►▶→⁃\-–—*+]|\d{1,2}[.)])\s*/u;

const plain = (text: string) => text.replace(/…$/, "").replace(/\s+/g, " ").trim().toLowerCase();

/** Titles and short forms a sentence doesn't end at ("Dr. Adam Bedo", "e.g. this"), or a single initial. */
const NOT_AN_END = /(?:\b(?:Dr|Mr|Mrs|Ms|Prof|St|Jr|Sr|vs|etc|No|Dt|Doç|Av|Op|Uzm)|\be\.g|\bi\.e|(?:^|\s)\p{Lu})\.$/iu;

/** 262.8 The text's sentences, not broken after a title or a short form. */
export function sentencesOf(full: string): string[] {
  const out: string[] = [];
  for (const piece of full.replace(/\s+/g, " ").trim().split(/(?<=[.!?؟۔])\s+/u)) {
    const last = out.at(-1);
    if (last !== undefined && NOT_AN_END.test(last)) out[out.length - 1] = `${last} ${piece}`;
    else if (piece) out.push(piece);
  }
  return out;
}

/**
 * 262.7 The highlights: the full description's list lines (three or more),
 * else its sentences, without what the hero already says; three to six of
 * them, else none (the page leaves the section out).
 */
export function highlightsOf(full: string, shown: string[]): string[] {
  const seen = shown.map(plain).filter(Boolean);
  const lines = full.split(/\n/).map((line) => line.trim()).filter(Boolean);
  const listed = lines.filter((line) => BULLET.test(line) && line.replace(BULLET, "").trim().length > 0).map((line) => line.replace(BULLET, ""));
  const sentences = sentencesOf(full).filter((sentence) => !BULLET.test(sentence));
  const fromList = listed.length >= 3;
  const out: string[] = [];
  for (const item of fromList ? listed : sentences) {
    const text = item.replace(/\s+/g, " ").trim().replace(/[.;,،]$/u, "");
    const key = plain(text);
    if (text.length < 8 || text.length > (fromList ? 200 : 160)) continue;
    // 262.8 In prose, a line of a few words is a slogan ("Your Success. Achieve excellence."), not a highlight.
    if (!fromList && text.split(" ").length < 5) continue;
    // What the hero says, or a line that repeats it; not every line that names the app (a headline that is only its name).
    if (seen.some((s) => s.includes(key) || (s.length >= 24 && key.includes(s))) || out.some((o) => plain(o) === key)) continue;
    out.push(text);
  }
  return out.length >= 3 ? out.slice(0, 6) : [];
}

/** A highlight as a title and a line, when it has one ("Live classes: from anywhere"); else the title alone. */
export function splitHighlight(text: string): { title: string; text: string } {
  const at = /\s?[:：]\s|\s[–—-]\s/u.exec(text);
  if (at && at.index >= 3 && at.index <= 60 && text.length - at.index - at[0].length >= 3) return { title: text.slice(0, at.index).trim(), text: text.slice(at.index + at[0].length).trim() };
  return { title: text, text: "" };
}

/** Words that suggest a highlight's icon, in English, Turkish and Arabic: the first that fits wins. */
const HIGHLIGHT_ICONS: [RegExp, IconName][] = [
  [/\boffline|çevrimdışı|internetsiz|دون اتصال|بدون إنترنت/iu, "download_for_offline"],
  [/\blive\b|\bcanlı|مباشر/iu, "live_tv"],
  [/\bvideo|\bwatch|\bizle|فيديو|شاهد/iu, "play_circle"],
  [/\bquestion|\bquiz|\bexam|\btest\b|\bmock|\bsoru|\bsınav|اختبار|امتحان|سؤال|أسئلة/iu, "quiz"],
  [/\btimed\b|\btimer|\bsüreli|وقت/iu, "timer"],
  [/\bcertificate|\bsertifika|شهادة/iu, "workspace_premium"],
  [/\blesson|\bcourse|\bclass|\blearn|\bstudy|\bders|\bkurs|öğren|درس|دروس|دورة|تعل|ادرس/iu, "school"],
  [/\bprogress|\btrack|\bstats?\b|\bresults?\b|\bilerleme|\btakip|تقدم|تابع/iu, "trending_up"],
  [/\bremind|\bnotif|\balert|\bhatırlat|\bbildirim|تذكير|إشعار/iu, "notifications"],
  [/\bappointment|\bbooking|\bbook (?:a|an|your)\b|\bschedule|\bcalendar|\breserv|\brandevu|\brezervasyon|موعد|حجز/iu, "calendar_month"],
  [/\bdeliver|\bshipping|\bcourier|\bparcel|\bteslimat|\bkargo|\bkurye|توصيل|شحن/iu, "local_shipping"],
  [/\border|\bcart\b|\bshop|\bbuy\b|\bsipariş|\bsepet|\bsatın|طلب|سلة|تسوق|اشتر/iu, "shopping_bag"],
  [/\bprices?\b|\bfiyat|سعر|أسعار/iu, "sell"],
  [/\bpay|\bcard\b|\bcash\b|\bwallet|\bprice|ödeme|\bkart\b|\bfiyat|دفع|بطاقة|سعر|أسعار/iu, "payments"],
  [/\bchat|\bmessag|\bsupport|\bsohbet|\bmesaj|\bdestek|محادثة|رسال|دعم/iu, "chat"],
  [/\brate\b|\brating|\breview|\bstars?\b|\bdeğerlendir|تقييم/iu, "star"],
  [/\bmap\b|\blocation|\bnearby|\bride|\bdriver|\bharita|\bkonum|\bsürücü|خريطة|موقع|سائق|رحل/iu, "location_on"],
  [/\bshare|\bfamily|\bfriend|\bpaylaş|\baile|شارك|عائل|أصدقاء/iu, "share"],
  [/\bpoints?\b|\breward|\bloyal|\bgift|\bpuan|ödül|\bhediye|نقاط|مكافأ|هدي/iu, "redeem"],
  [/\bsecur|\bsafe|\bprivacy|\bgüven|آمن|أمان|خصوصية/iu, "verified_user"],
  [/\blanguage|\barabic|\benglish|\bturkish|\bdil\b|لغة|العربية/iu, "translate"],
  [/\bcommunity|\bgroup|\btopluluk|مجتمع|مجموع/iu, "groups"],
  [/\bbook|\bread\b|\blibrary|\bkitap|كتاب|مكتبة/iu, "menu_book"],
  [/\bfast|\bquick|\bseconds?\b|\bminutes?\b|\bhızlı|سريع|ثوان|دقائق/iu, "bolt"],
  [/\bfood|\bmenu|\bmeal|\bbread|\bfresh|\byemek|طعام|وجب|قائمة/iu, "restaurant"],
];

/** The highlights' icons: each the first that fits it and isn't taken yet, else the first that fits, else a tick. */
export function highlightIcons(items: string[]): IconName[] {
  const used = new Set<IconName>();
  return items.map((item) => {
    const fits = HIGHLIGHT_ICONS.filter(([pattern]) => pattern.test(item)).map(([, icon]) => icon);
    const icon = fits.find((i) => !used.has(i)) ?? fits[0] ?? "check_circle";
    used.add(icon);
    return icon;
  });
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
