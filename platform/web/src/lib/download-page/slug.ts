import { randomInt } from "node:crypto";
import type { DataStore } from "../data/store";
import type { App } from "../data/types";

/**
 * 262 The address of an app's download page, `/get/<slug>`: made from the
 * app's name in Latin letters (Turkish letters as their plain ones, an
 * Arabic name written in Latin letters when the app has no Latin name),
 * lower case with hyphens. Unique: the next free one gets "-2", "-3"…
 * Given once and never changed, so printed QR codes and shared links keep
 * working when the app is renamed. Demo apps never get one.
 *
 * Never four digits or more in a row: WhatsApp gateways (WABEK) read them
 * as a sign-in code in a message with the link.
 */

export const SLUG_MAX = 40;
export const SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/;
/** A slug shorter than this is made from the next name, or the package. */
const SLUG_MIN = 3;
/** Tries of "-2", "-3"… before a random ending. */
const NUMBERED_TRIES = 30;

const LATIN: Record<string, string> = { ç: "c", ğ: "g", ı: "i", ş: "s", ß: "ss", æ: "ae", ø: "o", œ: "oe", đ: "d", ł: "l", "&": " and " };

/** Arabic letters as Latin ones (a plain transliteration, for an address only). */
const ARABIC: Record<string, string> = {
  ا: "a", أ: "a", إ: "i", آ: "a", ٱ: "a", ء: "", ؤ: "u", ئ: "i", ب: "b", ت: "t", ث: "th", ج: "j", ح: "h", خ: "kh", د: "d", ذ: "dh", ر: "r", ز: "z",
  س: "s", ش: "sh", ص: "s", ض: "d", ط: "t", ظ: "z", ع: "a", غ: "gh", ف: "f", ق: "q", ك: "k", ل: "l", م: "m", ن: "n", ه: "h", ة: "a", ى: "a",
  پ: "p", چ: "ch", گ: "g", ک: "k", ی: "y", ـ: "",
  "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
};

/** Waw and ya: consonants at the start of a word, vowels after a letter. */
function arabicToLatin(text: string): string {
  let out = "";
  let previous = " ";
  for (const char of text) {
    const startOfWord = !/[ء-ي]/.test(previous);
    if (char === "و") out += startOfWord ? "w" : "o";
    else if (char === "ي") out += startOfWord ? "y" : "i";
    else out += ARABIC[char] ?? char;
    previous = char;
  }
  return out;
}

/** Hyphens between words, nothing else; long numbers out; at most SLUG_MAX, cut at a hyphen. */
function tidy(text: string): string {
  let slug = text
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/\d{4,}/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  if (slug.length > SLUG_MAX) {
    const cut = slug.slice(0, SLUG_MAX + 1);
    const hyphen = cut.lastIndexOf("-");
    slug = (hyphen >= SLUG_MIN ? cut.slice(0, hyphen) : cut.slice(0, SLUG_MAX)).replace(/-$/, "");
  }
  return slug;
}

/** A name in Latin letters only: letters of other scripts are left out. */
export function latinSlug(name: string): string {
  const folded = name
    .toLowerCase()
    .replace(/[çğışßæøœđł&]/g, (c) => LATIN[c] ?? c)
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "");
  return tidy(folded);
}

/** A name in any script, Arabic written in Latin letters. */
export function slugify(name: string): string {
  const latin = arabicToLatin(name.replace(/[ً-ٰٟ]/g, ""));
  return latinSlug(latin);
}

/**
 * What the address is made from: the first of the app's names (its name,
 * its store title, its listing's titles in other languages) that has
 * enough Latin letters; else its name in Latin letters; else the last part
 * of its Android package; else "app".
 */
export function slugBase(app: Pick<App, "appName" | "storeTitle" | "shortName" | "listingTranslations" | "androidPackage">): string {
  const names = [app.appName, app.storeTitle, ...(app.listingTranslations ?? []).map((t) => t.storeTitle), app.shortName].filter((n): n is string => Boolean(n?.trim()));
  for (const name of names) {
    const slug = latinSlug(name);
    if (slug.replace(/[^a-z]/g, "").length >= SLUG_MIN) return slug;
  }
  for (const name of names) {
    const slug = slugify(name);
    if (slug.length >= SLUG_MIN) return slug;
  }
  const last = app.androidPackage?.split(".").pop() ?? "";
  const fromPackage = latinSlug(last);
  return fromPackage.length >= SLUG_MIN ? fromPackage : "app";
}

/** The base with "-n" (n from 2), within SLUG_MAX. */
export function numbered(base: string, n: number): string {
  if (n <= 1) return base;
  const end = `-${n}`;
  return `${base.slice(0, SLUG_MAX - end.length).replace(/-$/, "")}${end}`;
}

function randomEnding(): string {
  const letters = "abcdefghjkmnpqrstuvwxyz";
  return Array.from({ length: 5 }, () => letters[randomInt(letters.length)]).join("");
}

/**
 * The app's download page address: the one it has, else a new one given
 * now (atomically: two requests at once give it one address). Null for a
 * demo app, and for the record an app left behind when it moved.
 */
export async function ensureDownloadSlug(store: Pick<DataStore, "claimDownloadSlug" | "getAppById">, app: App, now: Date): Promise<string | null> {
  if (app.downloadSlug) return app.downloadSlug;
  if (app.demo || app.movedAt) return null;
  const base = slugBase(app);
  const tries = [...Array.from({ length: NUMBERED_TRIES }, (_, i) => numbered(base, i + 1)), `${base.slice(0, SLUG_MAX - 6).replace(/-$/, "")}-${randomEnding()}`];
  for (const slug of tries) {
    const result = await store.claimDownloadSlug(app.id, slug, now);
    if (result === "claimed") return slug;
    if (result === "has") return (await store.getAppById(app.id))?.downloadSlug ?? null;
  }
  return null;
}
