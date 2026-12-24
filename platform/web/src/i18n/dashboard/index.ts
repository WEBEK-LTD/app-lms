import { brandText, type WordsBrand } from "@/lib/agencies/words";
import type { Lang } from "../config";
import { findTranslation, flattenMessages, formatMessage, lookup, type MessageValues } from "../format";
import { isKnownKey, nestedValue } from "./nested";
import type { Leaves } from "..";
import type { Strings } from "../types";
import type * as Catalogs from "./catalogs";

/**
 * 56 The client dashboard's texts in English (the source), Arabic and
 * Turkish, one file per area (`./common.ts`, `./courses.ts`, …), each with
 * `en` (`as const`), `ar` and `tr` side by side; ar and tr have the type
 * `Strings<typeof en>`, so a missing key fails the type check, and
 * tests/unit/dashboard-i18n.test.ts checks placeholders and marked words.
 *
 * - Server components: `const { t } = await dashboardText()` (lib/dashboard-lang.ts).
 * - Client components: `const t = useDashT()` (components/dashboard-i18n.tsx);
 *   the layout gives them the catalog of the person's language.
 * - `known` parts hold English texts that shared code produces (server
 *   actions' messages, lib labels, notices): `k(english)` on the server and
 *   `FormMessage`/`FieldError` in the browser translate them by their English
 *   text, with `{name}` parts filled from it.
 *
 * Keys are `area.key`, e.g. `t("nav.overview")`. The admin stays in English
 * and doesn't use these, except 290 its Business cards page (`cards`).
 *
 * 92.14 With a `brand` (a client of a white-labelled agency), the same texts
 * say the agency's name where they say Yallapp (lib/agencies/words.ts), and
 * some are in other words or stay ours (./white-label.ts).
 */

// Loaded with import() so the server function keeps one copy of the words (./catalogs.ts).
const { AREAS, OTHER_WORDS, staysOurs } = await import("./catalogs");

type Areas = typeof Catalogs.AREAS;
type English = { [K in keyof Areas]: Areas[K]["en"] };

export type DashboardMessages = Strings<English>;
export type DashKey = Leaves<English>;
export type DashT = (key: DashKey, values?: MessageValues) => string;

function catalog(lang: Lang): DashboardMessages {
  return Object.fromEntries(Object.entries(AREAS).map(([name, area]) => [name, area[lang]])) as DashboardMessages;
}

const CATALOGS: Record<Lang, DashboardMessages> = { en: catalog("en"), ar: catalog("ar"), tr: catalog("tr") };

export { isKnownKey };

/** The `known` texts of a catalog by their dotted keys. */
export function knownMessages(messages: DashboardMessages): Map<string, string> {
  const out = new Map<string, string>();
  for (const [key, text] of flattenMessages(messages)) if (isKnownKey(key)) out.set(key, text);
  return out;
}

const knownCache = new Map<Lang, Map<string, string>>();
function known(lang: Lang): Map<string, string> {
  let map = knownCache.get(lang);
  if (!map) knownCache.set(lang, (map = knownMessages(CATALOGS[lang])));
  return map;
}

// ——— 92.14 A white-labelled agency's words ———

/** A language's texts that a brand changes, before its name is in them: the ones that name us (in other words where they need them), and the ones that ask for a WhatsApp message. */
const changingCache = new Map<Lang, [key: string, text: string][]>();
function changing(lang: Lang): [key: string, text: string][] {
  let texts = changingCache.get(lang);
  if (!texts) {
    // An agency without a WhatsApp number changes them all.
    const anyBrand: WordsBrand = { name: "-", supportWhatsapp: null };
    texts = [];
    for (const [key, text] of flattenMessages(CATALOGS[lang])) {
      if (staysOurs(key)) continue;
      const words = OTHER_WORDS[key as DashKey]?.[lang] ?? text;
      if (words !== text || brandText(lang, words, anyBrand) !== words) texts.push([key, words]);
    }
    changingCache.set(lang, texts);
  }
  return texts;
}

interface Branded {
  messages: DashboardMessages;
  known: Map<string, string>;
}

const brandedCache = new Map<string, Branded>();
/** The brands and languages kept at once, a few hundred texts each. */
const BRANDED_KEPT = 60;

function branded(lang: Lang, brand: WordsBrand): Branded {
  const id = JSON.stringify([lang, brand.name, Boolean(brand.supportWhatsapp)]);
  let entry = brandedCache.get(id);
  if (!entry) {
    entry = { messages: { ...CATALOGS[lang] }, known: new Map(known(lang)) };
    // Only the parts a changed text is in are copied; the rest is the catalog's own.
    const copies = new Set<unknown>([entry.messages]);
    for (const [key, words] of changing(lang)) {
      const text = brandText(lang, words, brand);
      const path = key.split(".");
      let part = entry.messages as unknown as Record<string, unknown>;
      for (const name of path.slice(0, -1)) {
        const inner = part[name] as object;
        if (!copies.has(inner)) copies.add((part[name] = Array.isArray(inner) ? [...inner] : { ...inner }));
        part = part[name] as Record<string, unknown>;
      }
      part[path.at(-1)!] = text;
      if (entry.known.has(key)) entry.known.set(key, text);
    }
    if (brandedCache.size >= BRANDED_KEPT) brandedCache.delete(brandedCache.keys().next().value!);
    brandedCache.set(id, entry);
  }
  return entry;
}

// ———

/** A language's texts, 92.14 in a white-labelled agency's name with its `brand`. */
export function dashboardMessages(lang: Lang, brand: WordsBrand | null = null): DashboardMessages {
  return brand ? branded(lang, brand).messages : CATALOGS[lang];
}

/** `t(key, values)` for a language. */
export function getDashT(lang: Lang, brand: WordsBrand | null = null): DashT {
  const messages = dashboardMessages(lang, brand);
  return (key, values) => formatMessage(lang, lookup(messages, key), values);
}

/** The English `known` texts, to find a server message's key in the browser (components/dashboard-i18n.tsx). */
export function knownEnglish(): Record<string, string> {
  return Object.fromEntries(known("en"));
}

/** The ones a page in a language needs: all of them in Arabic and Turkish, none in English, where 92.14 a brand needs those it changed. */
export function knownEnglishFor(lang: Lang, brand: WordsBrand | null): Record<string, string> {
  if (lang !== "en") return knownEnglish();
  const english = known("en");
  return brand ? Object.fromEntries(changing("en").flatMap(([key]) => (english.has(key) ? [[key, english.get(key)!]] : []))) : {};
}

/**
 * An English text from shared code in a language, when the catalogs know it; else as it is.
 * 283 A text made of known texts one after the other (a build's message: the Android job's
 * words, then the iOS job's) is translated text by text, when every one of them is known.
 * 92.14 With a `brand`, in English too: a text that names us says the agency's name.
 */
export function knownTranslator(lang: Lang, brand: WordsBrand | null = null): (english: string) => string {
  const inBrand = (english: string) => (brand ? brandText("en", english, brand) : english);
  if (lang === "en" && !brand) return inBrand;
  const source = known("en");
  const target = brand ? branded(lang, brand).known : known(lang);
  const one = (english: string) => findTranslation(lang, source, target, english, nestedValue(lang, source, target));
  const joined = (english: string, depth: number): string | null => {
    if (depth > 4) return null;
    let best: string | null = null;
    for (const [key, message] of source) {
      if (message.length < english.length && english.startsWith(`${message} `) && target.has(key) && (!best || message.length > best.length)) best = message;
    }
    if (!best) return null;
    const rest = english.slice(best.length + 1);
    const tail = one(rest) ?? joined(rest, depth + 1);
    return tail === null ? null : `${one(best)} ${tail}`;
  };
  return (english) => {
    // English for a brand: only a text that names us, or asks for a message, changes.
    if (lang === "en" && inBrand(english) === english) return english;
    return one(english) ?? joined(english, 0) ?? inBrand(english);
  };
}
