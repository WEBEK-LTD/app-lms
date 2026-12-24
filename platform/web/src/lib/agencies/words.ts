import type { Lang } from "@/i18n/config";
import { askByEmail } from "./ask-words";

/**
 * 92.14 White label in the words: where a text of ours says "Yallapp", a
 * client of a white-labelled agency reads the agency's name. The name joins
 * the sentence as its language joins words to a name: English "'s" and
 * "a"/"an", the Turkish suffixes by the name's last sounds, the Arabic
 * prefixes. The names of our own products stay (KEPT). Pure, without a
 * catalog, so the browser uses it too; which texts it is for, and the ones
 * that need other words, are in src/i18n/dashboard/white-label.ts.
 */

/** What the texts need of a white-labelled agency (`ClientBrand` is one): its name, and whether its clients message it on WhatsApp; without a number they write to its email. */
export interface WordsBrand {
  name: string;
  supportWhatsapp: string | null;
}

/** The same for the browser, with what its frame draws the agency by: the logo, or the name in its colour. */
export interface DashBrand extends WordsBrand {
  logoUrl: string | null;
  colour: string;
}

/** A text of ours as that agency's clients read it: how to ask for help, then the agency's name in place of ours. */
export function brandText(lang: Lang, text: string, brand: WordsBrand): string {
  return brandWords(lang, brand.supportWhatsapp ? text : askByEmail(lang, text), brand.name);
}

/**
 * What keeps our name inside a sentence, as people find it outside the
 * dashboard: our apps in the stores, the API our developer docs describe,
 * the plugin and its places in WordPress, and our app in Salla and Zid.
 */
const KEPT: Record<Lang, string> = {
  en: "Yallapp (?:Business|Courier|plugin|API)\\b|the Yallapp (?:box|app)\\b|› Yallapp",
  ar: "Yallapp (?:Business|Courier|API)|(?:إضافة|بلاجين|صندوق|API بتاع|›) Yallapp|تطبيق Yallapp من لوحة",
  tr: "Yallapp (?:Business|Courier|API|eklentisi|kutusu|uygulaması)|› Yallapp",
};

/** Those names, else ours with what the language joins to it: "a"/"an" and "'s", an Arabic prefix, a Turkish suffix. */
const NAMED: Record<Lang, RegExp> = {
  en: new RegExp(`(${KEPT.en})|(?:\\b([Aa])n? )?\\bYallapp\\b(?! (?:Business|Courier|plugin|API)\\b)(['’]s\\b)?`, "g"),
  ar: new RegExp(`(${KEPT.ar})|(?:(^|[\\s(«"“])([وفبكل]ـ? ?))?Yallapp`, "g"),
  tr: new RegExp(`(${KEPT.tr})|Yallapp(?:(['’])(\\p{L}+))?`, "gu"),
};

/** The brand's name as it can stand in a message: without the signs that mean something there (`{name}` parts, `<b>` words). */
export function nameInWords(brandName: string): string {
  return brandName.replace(/[<>{}]/g, "").replace(/\s+/g, " ").trim();
}

/** A text of ours with the brand's name in place of "Yallapp". */
export function brandWords(lang: Lang, text: string, brandName: string): string {
  if (!text.includes("Yallapp")) return text;
  const name = nameInWords(brandName);
  if (!name) return text;
  return text.replace(NAMED[lang], (all: string, kept: string | undefined, a?: string, b?: string) => {
    if (kept) return all;
    if (lang === "en") return `${a ? `${a}${startsWithVowelSound(name) ? "n" : ""} ` : ""}${name}${b ? possessive(name, b) : ""}`;
    if (lang === "ar") return `${a ?? ""}${b ? arabicJoined(b, name) : name}`;
    return a && b ? `${name}${a}${turkishSuffix(name, b)}` : name;
  });
}

// ——— English ———

/** "an Acme plan", "a Nile Apps plan", "a Unity plan", "an SMS plan", "a UAE plan". */
function startsWithVowelSound(name: string): boolean {
  const word = name.match(/[\p{L}\p{N}]+/u)?.[0] ?? "";
  if (/^\d/.test(word)) return /^(?:8|1[18](?!\d))/.test(word);
  // Said letter by letter: "an SMS", "a B2B", "a UK".
  if (/^U[A-Z]{1,2}$/.test(word)) return false;
  if (/^[A-Z0-9]+$/.test(word) && (word.length === 1 || !/[AEIOUY]/.test(word))) return /^[AEFHILMNORSX]/.test(word);
  if (/^(?:uni|us[aeiu]|ut[eio]|eu|ewe|one|once)/i.test(word)) return false;
  return /^(?:[aeiouàáâäãåèéêëìíîïòóôöõùúûü]|hour|honest|honou?r|heir)/i.test(word);
}

/** "'s" after a name, or the sign alone after one that ends in s ("Nile Apps' website"). */
function possessive(name: string, suffix: string): string {
  if (/['’]s$/i.test(name)) return "";
  return /s$/i.test(name) ? suffix[0]! : suffix;
}

// ——— Arabic ———

/** A prefix and the name: as the text writes them before a name in Latin letters ("لـ Acme", "وAcme"), joined to one in Arabic ("لنايل", "للنيل"). */
function arabicJoined(prefix: string, name: string): string {
  if (!/^[؀-ۿݐ-ݿ]/.test(name)) return `${prefix}${name}`;
  const letter = prefix[0]!;
  if (letter === "ل" && name.startsWith("ال")) return `ل${name.startsWith("الل") ? "" : "ل"}${name.slice(2)}`;
  return `${letter}${name}`;
}

// ——— Turkish ———

/** The end of a name as it is said: its last vowel, whether it ends in one, and whether its last consonant is voiceless (f s t k ç ş h p). */
interface Sound {
  vowel: string;
  open: boolean;
  hard: boolean;
}

const ONES = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"];
const TENS = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"];

/** Last words of names that aren't said as they are written, the way they sound. */
const SAID: Record<string, string> = {
  store: "stor",
  code: "kod",
  mobile: "mobayl",
  online: "onlayn",
  line: "layn",
  software: "sofver",
  home: "hom",
  house: "haus",
  space: "speys",
  office: "ofis",
  service: "servis",
  creative: "kreatif",
  interactive: "interaktif",
  active: "aktif",
  live: "layv",
  life: "layf",
  base: "beys",
  cube: "küp",
  play: "pley",
  pay: "pey",
  way: "vey",
  day: "dey",
  time: "taym",
  game: "geym",
  wave: "veyv",
  place: "pleys",
  design: "dizayn",
  style: "stayl",
  drive: "drayv",
  site: "sayt",
  zone: "zon",
  one: "van",
  team: "tim",
  source: "sors",
  commerce: "komers",
  x: "iks",
};
/** Words whose last l is soft, so their suffixes are front ones: "dijitalin", not "dijitalın". */
const SOFT_L = /^(?:di[gj]ital|global|so[sc][iy]al|[kc]apital|total|festival|[ıi]deal|royal|lo[ck]al|metal|hayal|or[iı]?jinal|original|normal|portal|kristal|crystal|final|general)$/;

function numberSound(digits: string): string {
  const end = digits.replace(/^0+(?=\d)/, "");
  if (end === "0") return "sıfır";
  const zeros = end.length - end.replace(/0+$/, "").length;
  const last = Number(end[end.length - 1 - zeros]);
  if (zeros === 0) return ONES[last]!;
  if (zeros === 1) return TENS[last]!;
  return zeros === 2 ? "yüz" : zeros < 6 ? "bin" : zeros < 9 ? "milyon" : "milyar";
}

/** A word in lower case as Turkish reads it: accents off, and an all-capitals "I" as "ı" where the word's other vowels are back ones ("YAZILIM"). */
function lowered(word: string): string {
  const capitals = word === word.toUpperCase();
  const dotless = capitals && (/[ĞŞ]/.test(word) || (/[AOU]/.test(word) && !/[EİÖÜ]/.test(word)));
  const lower = word.replace(/İ/g, "i").replace(/I/g, dotless ? "ı" : "i").toLowerCase();
  return [...lower].map((c) => ("çğıöşü".includes(c) ? c : c.normalize("NFD").replace(/\p{M}/gu, ""))).join("");
}

function soundOf(name: string): Sound {
  const last = name.replace(/['’]/g, "").match(/(\p{L}+|\p{N}+)[^\p{L}\p{N}]*$/u)?.[1] ?? "";
  if (/^\d+$/.test(last)) return written(numberSound(last));
  // A name in Arabic letters, or in another script: 'in, 'e, 'de.
  if (!/^\p{Script=Latin}+$/u.test(last)) return { vowel: "e", open: false, hard: false };
  const word = lowered(last);
  if (SAID[word]) return written(SAID[word]);
  if (SOFT_L.test(word)) return { vowel: "e", open: false, hard: false };
  // Said letter by letter: "IBM'nin", "TRT'nin"; the names of the consonants end in e.
  if (!/[aeıioöuüy]/.test(word) || last.length === 1 || (last.length <= 3 && last === last.toUpperCase())) {
    const end = word.at(-1)!;
    return { vowel: "aeıioöuü".includes(end) ? end : "e", open: true, hard: false };
  }
  // "Google'ın", "Apple'a": the e isn't said, and a short ı is.
  if (/[bcdfgkpstxz]le$/.test(word)) return { vowel: "ı", open: false, hard: false };
  // "Agency'nin", but "Shopify'ın" and "Sky'ın".
  if (/[^aeıioöuü]y$/.test(word)) return word.endsWith("fy") || !/[aeıioöuü]/.test(word) ? { vowel: "a", open: false, hard: false } : { vowel: "i", open: true, hard: false };
  return written(word);
}

/** The sound of a word said as it is written. */
function written(word: string): Sound {
  const vowels = [...word].filter((c) => "aeıioöuü".includes(c));
  return { vowel: vowels.at(-1) ?? "e", open: "aeıioöuü".includes(word.at(-1)!), hard: "fstkçşhpcqx".includes(word.at(-1)!) };
}

/** A suffix our texts put after "Yallapp" ('ın, 'ten, 'i, 'e, 'teki…), as the brand's name takes it. */
function turkishSuffix(name: string, suffix: string): string {
  const { vowel, open, hard } = soundOf(name);
  const back = "aıou".includes(vowel);
  const wide = back ? "a" : "e";
  const narrow = "ou".includes(vowel) ? "u" : "öü".includes(vowel) ? "ü" : back ? "ı" : "i";
  const hardD = !open && hard ? "t" : "d";
  // …ki stays as it is: "Yallapp'teki", "Yallapp'inkini".
  const of = suffix.match(/^[ıiuü]n(ki\p{L}*)?$/u);
  if (of) return `${open ? "n" : ""}${narrow}n${of[1] ?? ""}`;
  if (/^[ıiuü]$/.test(suffix)) return `${open ? "y" : ""}${narrow}`;
  if (/^[ae]$/.test(suffix)) return `${open ? "y" : ""}${wide}`;
  if (/^[dt][ae]n$/.test(suffix)) return `${hardD}${wide}n`;
  const at = suffix.match(/^[dt][ae](ki\p{L}*)?$/u);
  if (at) return `${hardD}${wide}${at[1] ?? ""}`;
  if (/^l[ae]$/.test(suffix)) return `${open ? "y" : ""}l${wide}`;
  return suffix;
}
