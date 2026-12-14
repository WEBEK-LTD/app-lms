import type { Lang } from "@/i18n/config";
import { COMPETITORS } from "../compare";

/**
 * 269 The SEO bot's writing rules. Rule-based only: a title or description is
 * shortened at a word (or a sentence) without cutting a word or a brand name
 * and without leaving a comma or an "and" hanging at the end; a short title
 * gets the page's keyword; a duplicated one gets what tells the page apart.
 * Lengths are counted in characters (code points), Arabic too.
 */

export const TITLE_MIN = 30;
export const TITLE_MAX = 60;
export const DESC_MIN = 70;
export const DESC_MAX = 160;

/** The brand at the end of the website's titles (the root layout's "%s · Yallapp"). */
export const BRAND = "Yallapp";
export const SEPARATOR = " · ";
/** Between a title and what the bot adds to it. */
const JOIN = " – ";

/** Names that are never cut in two, nor left with half of them. */
export const PROTECTED_TERMS: readonly string[] = [
  "Yallapp Studio",
  "Yallapp Community",
  "Yallapp Courier",
  "Yallapp Business",
  "Studio Market",
  "Google Play",
  "App Store",
  "Galaxy Store",
  "Search Console",
  "Tutor LMS",
  "Black Friday",
  "New Year",
  "Yalla LMS",
  "يلا اب",
  ...COMPETITORS.map((c) => c.name).filter((name) => name.includes(" ")),
];

/** Characters, as people count them (Arabic letters and marks each one). */
export function textLength(text: string): number {
  return Array.from(text).length;
}

/** Spaces made single and the ends trimmed. */
export function squash(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/** Words that may not end a title or description (left hanging when a text is cut). */
const DANGLING: Record<Lang, readonly string[]> = {
  en: [
    "and", "or", "but", "so", "for", "with", "without", "to", "the", "a", "an", "of", "in", "on", "at", "by", "from", "through", "via", "about", "into", "over", "like", "than", "as",
    "is", "are", "your", "our", "its", "their", "his", "her", "my", "this", "that", "these", "those", "who", "which", "when", "where", "while", "not", "no", "each", "every",
    "&", "+", "vs", "vs.",
  ],
  tr: ["ve", "ile", "için", "veya", "ya", "da", "de", "bir", "en", "çok", "ki", "gibi", "kadar", "olan", "her", "bu", "şu", "ama", "fakat", "hem", "göre"],
  ar: [
    "و", "في", "من", "على", "مع", "أو", "او", "إلى", "الى", "عن", "ل", "ب", "ثم", "التي", "الذي", "عبر", "حسب", "بين", "قبل", "بعد", "ما", "كل", "لكل", "أي", "دون", "بدون", "حتى",
    "لدى", "عند", "هذا", "هذه", "ذلك", "تلك", "أن", "إن", "لا", "لم", "لن", "قد",
  ],
};

const TRAILING_MARKS = /[\s,،;؛:·\-–—|/&+(«"'“‘]+$/u;

/** A cut text's end made clean: no separator, comma, opening bracket or connecting word left at the end. */
export function cleanEnd(text: string, lang: Lang): string {
  let out = text;
  for (let i = 0; i < 6; i++) {
    const before = out;
    out = out.replace(TRAILING_MARKS, "");
    // An opening bracket without its closing one: cut before it.
    const open = out.lastIndexOf("(");
    if (open >= 0 && out.indexOf(")", open) < 0) out = out.slice(0, open);
    const words = out.split(" ");
    const last = words[words.length - 1]?.toLocaleLowerCase(lang) ?? "";
    if (words.length > 1 && (DANGLING[lang].includes(last) || DANGLING.en.includes(last))) out = words.slice(0, -1).join(" ");
    out = out.trimEnd();
    if (out === before) break;
  }
  return out;
}

/** Where protected names sit in the text, as [start, end) offsets in UTF-16 units. */
function protectedSpans(text: string, protect: readonly string[]): [number, number][] {
  const spans: [number, number][] = [];
  const lower = text.toLowerCase();
  for (const term of protect) {
    const t = term.toLowerCase();
    for (let at = lower.indexOf(t); at >= 0; at = lower.indexOf(t, at + 1)) spans.push([at, at + t.length]);
  }
  return spans;
}

/**
 * The text cut at the last whole word that fits in `max` characters (with
 * the ellipsis, when asked), never inside a protected name and with a clean
 * end. Null when no clean cut fits (one long word, or a name longer than max).
 */
export function cutAtWord(text: string, max: number, lang: Lang, options: { ellipsis?: boolean; protect?: readonly string[] } = {}): string | null {
  const value = squash(text);
  if (textLength(value) <= max) return value;
  const spans = protectedSpans(value, options.protect ?? PROTECTED_TERMS);
  const extra = options.ellipsis ? 1 : 0;
  // Ends of words: before each space.
  const ends: number[] = [];
  for (let i = 0; i < value.length; i++) if (value[i] === " ") ends.push(i);
  for (let k = ends.length - 1; k >= 0; k--) {
    const end = ends[k]!;
    if (spans.some(([s, e]) => end > s && end < e)) continue;
    const cut = cleanEnd(value.slice(0, end), lang);
    if (!cut) continue;
    if (textLength(cut) + extra > max) continue;
    // Cleaning may have cut into a protected name's middle: check again.
    if (spans.some(([s, e]) => cut.length > s && cut.length < e)) continue;
    return options.ellipsis ? `${cut}…` : cut;
  }
  return null;
}

const SENTENCE_END = /[.!?؟。]["'”’)]*(?=\s|$)/gu;

/** A description cut to `max`: at the end of a sentence when one ends after `min`, else at a word with an ellipsis. */
export function fitDescription(text: string, lang: Lang, min = DESC_MIN, max = DESC_MAX): string | null {
  const value = squash(text);
  if (textLength(value) <= max) return value;
  let best: string | null = null;
  for (const match of value.matchAll(SENTENCE_END)) {
    const end = match.index! + match[0].length;
    const sentence = value.slice(0, end);
    const n = textLength(sentence);
    if (n > max) break;
    if (n >= min) best = sentence;
  }
  return best ?? cutAtWord(value, max, lang, { ellipsis: true });
}

/** The longest start of a text that ends at a clause break (a comma, colon, semicolon or dash) and fits in `max`; null when none is `min` long. */
export function cutAtClause(text: string, max: number, lang: Lang, min: number): string | null {
  const value = squash(text);
  let best: string | null = null;
  for (const match of value.matchAll(/\s*[,،;؛:–—]\s/gu)) {
    const cut = cleanEnd(value.slice(0, match.index), lang);
    if (textLength(cut) > max) break;
    if (textLength(cut) >= min) best = cut;
  }
  return best;
}

/** A title's parts: "Docs · Connect Shopify · Yallapp" is ["Docs", "Connect Shopify"] with the brand. */
export function splitTitle(title: string): { parts: string[]; brand: boolean } {
  const parts = squash(title)
    .split(/\s[·|]\s/)
    .map((p) => p.trim())
    .filter(Boolean);
  const brand = parts.length > 1 && parts[parts.length - 1]!.toLowerCase() === BRAND.toLowerCase();
  return { parts: brand ? parts.slice(0, -1) : parts, brand };
}

export function joinTitle(parts: readonly string[], brand: boolean): string {
  return [...parts, ...(brand ? [BRAND] : [])].join(SEPARATOR);
}

/**
 * A title cut to `max`: the middle parts go first (from the right), then the
 * first part is cut at a clause break or else a word; the brand goes last, only when keeping it
 * would leave too little of the page's own name.
 */
export function fitTitle(title: string, lang: Lang, max = TITLE_MAX): string | null {
  const value = squash(title);
  if (textLength(value) <= max) return value;
  const { parts, brand } = splitTitle(value);
  if (!parts.length) return null;
  for (const withBrand of brand ? [true, false] : [false]) {
    const kept = [...parts];
    while (kept.length > 1 && textLength(joinTitle(kept, withBrand)) > max) kept.splice(kept.length - 1, 1);
    if (textLength(joinTitle(kept, withBrand)) <= max) return joinTitle(kept, withBrand);
    const room = max - textLength(joinTitle(kept.slice(1), withBrand)) - (kept.length > 1 || withBrand ? SEPARATOR.length : 0);
    // At a clause break first ("A car showroom app: cars for sale"), when that keeps most of the room and a title long enough; else at a word.
    const first = cutAtClause(kept[0]!, room, lang, Math.max(15, Math.ceil(room * 0.6), TITLE_MIN - (max - room))) ?? cutAtWord(kept[0]!, room, lang);
    // Keeping the brand isn't worth cutting the page's name to almost nothing.
    if (first && (textLength(first) >= 15 || !withBrand)) return joinTitle([first, ...kept.slice(1)], withBrand);
  }
  return null;
}

/** "mobile app builder" as "Mobile app builder" (Turkish i to İ); Arabic as it is. */
export function capitalise(text: string, lang: Lang): string {
  if (lang === "ar" || !text) return text;
  const [first, ...rest] = Array.from(text);
  return first!.toLocaleUpperCase(lang) + rest.join("");
}

/**
 * The title with a phrase added after the page's name ("Contact – Mobile app
 * builder · Yallapp"), when the page doesn't say it yet and the result fits
 * in `max` (a section name may go, the brand stays); null otherwise.
 */
export function titleWith(title: string, phrase: string, lang: Lang, max = TITLE_MAX): string | null {
  const add = squash(phrase);
  if (!add || containsPhrase(title, add, lang)) return null;
  const { parts, brand } = splitTitle(title);
  if (!parts.length) return null;
  const next = joinTitle([`${parts[0]}${JOIN}${capitalise(add, lang)}`, ...parts.slice(1)], brand);
  if (textLength(next) <= max) return next;
  // Without the middle parts (a section name); the brand stays (a keyword isn't worth losing it).
  const shorter = joinTitle([`${parts[0]}${JOIN}${capitalise(add, lang)}`], brand);
  return textLength(shorter) <= max ? shorter : null;
}

/**
 * A duplicated title made the page's own: what tells it apart is added after
 * its name, and the name is cut at a word to make room when needed.
 */
export function uniqueTitle(title: string, part: string, lang: Lang, max = TITLE_MAX): string | null {
  const add = squash(part);
  if (!add || containsPhrase(title, add, lang)) return null;
  const { parts, brand } = splitTitle(title);
  if (!parts.length) return null;
  const tail = `${JOIN}${add}`;
  const rest = parts.slice(1);
  for (const withBrand of brand ? [true, false] : [false]) {
    // The section names go before any of the page's own name is cut.
    for (const kept of [rest, []]) {
      const whole = joinTitle([`${parts[0]}${tail}`, ...kept], withBrand);
      if (textLength(whole) <= max) return whole;
    }
    for (const kept of [rest, []]) {
      const room = max - textLength(tail) - textLength(joinTitle(kept, withBrand)) - (kept.length || withBrand ? SEPARATOR.length : 0);
      const first = room > 0 ? cutAtWord(parts[0]!, room, lang) : null;
      if (first && textLength(first) >= 12) return joinTitle([`${first}${tail}`, ...kept], withBrand);
    }
  }
  return null;
}

/** A short title made longer with the page's keyword, within the maximum; null when the keyword is there already or doesn't fit. */
export function lengthenTitle(title: string, keyword: string | null, lang: Lang, max = TITLE_MAX): string | null {
  if (!keyword) return null;
  const next = titleWith(title, keyword, lang, max);
  return next && textLength(next) > textLength(title) ? next : null;
}

/** Plain text from a summary that may hold Markdown (links, emphasis, headings). */
export function plainText(text: string): string {
  return squash(
    text
      .replace(/!\[[^\]]*]\([^)]*\)/g, "")
      .replace(/\[([^\]]+)]\([^)]*\)/g, "$1")
      .replace(/[*_`#>]+/g, "")
      .replace(/<[^>]+>/g, " "),
  );
}

/** A description for a page without one: from its own first paragraph or summary. */
export function descriptionFrom(summary: string | null, lang: Lang, min = DESC_MIN, max = DESC_MAX): string | null {
  if (!summary) return null;
  const text = fitDescription(plainText(summary), lang, min, max);
  return text && textLength(text) >= min ? text : null;
}

/** A short description made long enough with the page's own summary; null when that isn't enough. */
export function extendDescription(description: string, summary: string | null, lang: Lang, min = DESC_MIN, max = DESC_MAX): string | null {
  if (!summary) return null;
  const extra = plainText(summary);
  const base = squash(description);
  if (!extra || containsPhrase(base, extra, lang) || containsPhrase(extra, base, lang)) return descriptionFrom(extra, lang, min, max);
  const joined = `${/[.!?؟…]$/u.test(base) ? base : `${base}.`} ${extra}`;
  const text = fitDescription(joined, lang, min, max);
  return text && textLength(text) >= min && textLength(text) > textLength(base) ? text : null;
}

/** A description that leads with a phrase ("Mobile app builder: …"), cut to fit; null when the phrase is there already or it can't fit. */
export function descriptionWith(description: string, phrase: string, lang: Lang, min = DESC_MIN, max = DESC_MAX): string | null {
  const add = squash(phrase);
  if (!add || containsPhrase(description, add, lang)) return null;
  const text = fitDescription(`${capitalise(add, lang)}: ${squash(description)}`, lang, min, max);
  return text && textLength(text) >= min && containsPhrase(text, add, lang) ? text : null;
}

/** Arabic letters in one form: no marks or tatweel, every alif alike, ى as ي, ة as ه. */
function foldArabic(text: string): string {
  return text
    .replace(/[ً-ٰٟـ]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه");
}

/** For comparing words: lower case in the language, Arabic folded, Latin accents and Turkish letters plain, punctuation as spaces. */
export function normalize(text: string, lang: Lang): string {
  return foldArabic(text.toLocaleLowerCase(lang === "tr" ? "tr" : "en"))
    .replace(/ı/g, "i")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** Whether the text says the phrase, as whole words, whatever the case or accents. */
export function containsPhrase(text: string, phrase: string, lang: Lang): boolean {
  const p = normalize(phrase, lang);
  if (!p) return false;
  return ` ${normalize(text, lang)} `.includes(` ${p} `);
}

/** Text that looks like a company's registration or tax details: never written by the bot. */
export function mentionsRegistration(text: string): boolean {
  return /\d{6,}/.test(text.replace(/[\s-]/g, "")) || /(mersis|vergi\s*(no|numaras)|vkn|tax\s*(id|no|number)|registration\s*(no|number)|company\s*(no|number)|ticaret\s*sicil|سجل\s*تجاري|رقم\s*ضريبي|بطاقة\s*ضريبية)/i.test(text);
}

/** The title as the browser shows it: a page's own title with the layout's brand, or a whole title as it is. */
export function shownTitle(title: unknown): string {
  if (typeof title === "string") return title ? `${title}${SEPARATOR}${BRAND}` : "";
  if (title && typeof title === "object") {
    const t = title as { absolute?: unknown; default?: unknown };
    if (typeof t.absolute === "string") return t.absolute;
    if (typeof t.default === "string") return t.default;
  }
  return "";
}
