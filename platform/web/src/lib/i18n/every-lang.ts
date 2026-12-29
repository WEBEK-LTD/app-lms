import { moreWords } from "#more-words";
import { isMoreLang, MORE_LANGS, type MoreLang } from "./more/languages";
import { arabicLines, keepSum } from "./sums";

/**
 * 307 Words written in the code in four languages, given in every language
 * of the apps' customers: `everyLang({ en, ar, tr, fr })` has `.de`, `.ja`…
 * too, made from the English with the dictionary of ./more. A text is its
 * own key; a function's (`(name) => `Hello ${name}``) is called with "{0}",
 * "{1}" (and "{name}" for a field of an object) in place of its texts, so
 * its key is "Hello {0}", and the values are put in afterwards (`asKeys`).
 * A number stays itself while the English is written ("1 item", "3 items"),
 * then becomes its "{0}". A text without its translation stays English.
 *
 * The words a language has not been given are not enumerable: a loop over
 * the four written ones stays a loop over four.
 */
export type WrittenLang = "en" | "ar" | "tr" | "fr";
export type EveryLang = WrittenLang | MoreLang;

/** Every set of words given to `everyLang`, for the script and the test that list the texts to translate. */
export const WRITTEN: Record<WrittenLang, unknown>[] = [];

export function everyLang<V>(words: Record<WrittenLang, V>): Record<EveryLang, V> {
  WRITTEN.push(words);
  const out = { ...words } as Record<EveryLang, V>;
  for (const lang of MORE_LANGS) {
    Object.defineProperty(out, lang, {
      configurable: true,
      enumerable: false,
      get() {
        const value = derived(words.en, lang) as V;
        Object.defineProperty(out, lang, { value, configurable: true, enumerable: false });
        return value;
      },
    });
  }
  return out;
}

/** The same for each of a list of words by name (`{ accepted: { en, ar, tr, fr }, … }`). */
export function everyLangIn<K extends string, V>(sets: Record<K, Record<WrittenLang, V>>): Record<K, Record<EveryLang, V>>;
export function everyLangIn<K extends string, V>(sets: Partial<Record<K, Record<WrittenLang, V>>>): Partial<Record<K, Record<EveryLang, V>>>;
export function everyLangIn(sets: Record<string, Record<WrittenLang, unknown> | undefined>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(sets).map(([key, words]) => [key, words && everyLang(words)]));
}

/** One of the code's English texts in `lang`; null when it has no translation. */
export function moreText(english: string, lang: string | null | undefined): string | null {
  const dictionary = english && isMoreLang(lang) ? moreWords(lang) : null;
  if (!dictionary) return null;
  for (const texts of [dictionary.words, dictionary.pages, dictionary.messages]) if (Object.hasOwn(texts, english)) return texts[english]!;
  return null;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value) && !(value instanceof Date);
}

/** `value` with every text in it changed. */
export function mapTexts(value: unknown, change: (text: string) => string): unknown {
  if (typeof value === "string") return change(value);
  if (Array.isArray(value)) return value.map((item) => mapTexts(item, change));
  if (isObject(value)) return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, mapTexts(item, change)]));
  return value;
}

/** The English's own values, by their names in its key: "0" for the first argument, a field's name for an object's. */
type Values = Record<string, string | number>;

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const plainly = (text: string, values: Values) => text.replace(/\{(\w+)\}/g, (all, name: string) => (name in values ? String(values[name]) : all));

/**
 * What the English function says with these arguments, as keys: each text it
 * was given in its place ("{0}"), and each number too. A text the function
 * only looks at (`status === "shipped"`) must stay itself: what it says with
 * places is right when, filled in, it is what it says with the arguments,
 * and those that change it are left as they are.
 */
export function asKeys(english: (...args: unknown[]) => unknown, args: readonly unknown[]): { keys: unknown; values: Values } {
  const real = english(...args);
  // Every text and number in the arguments, by name.
  const leaves: { name: string; value: string | number }[] = [];
  const names = new Set<string>();
  const seen = (value: unknown, name: string): void => {
    if (typeof value === "number" || (typeof value === "string" && value)) {
      while (names.has(name)) name += "_";
      names.add(name);
      leaves.push({ name, value: value as string | number });
    } else if (Array.isArray(value)) value.forEach((item, i) => seen(item, `${name}_${i}`));
    else if (isObject(value)) Object.entries(value).forEach(([key, item]) => seen(item, key));
  };
  args.forEach((arg, i) => seen(arg, String(i)));
  const texts = leaves.flatMap((leaf, i) => (typeof leaf.value === "string" ? [i] : []));
  const numbers = Object.fromEntries(leaves.filter((l) => typeof l.value === "number").map((l) => [l.name, l.value]));

  const ask = (kept: readonly number[], merged: boolean) => {
    const values: Values = { ...numbers };
    const first = new Map<string, string>();
    let at = 0;
    const placed = (value: unknown): unknown => {
      if (typeof value === "number" || (typeof value === "string" && value)) {
        const i = at++;
        if (typeof value === "number" || kept.includes(i)) return value;
        const name = (merged ? first.get(value as string) : undefined) ?? leaves[i]!.name;
        first.set(value as string, name);
        values[name] = value as string;
        return `{${name}}`;
      }
      if (Array.isArray(value)) return value.map(placed);
      if (isObject(value)) return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, placed(item)]));
      return value;
    };
    const said = english(...args.map(placed));
    return same(mapTexts(said, (text) => plainly(text, values)), real) ? { keys: mapTexts(said, (text) => numbersAsPlaces(text, values)), values } : null;
  };

  const kept: number[][] = [[], ...texts.map((i) => [i]), ...texts.flatMap((i, n) => texts.slice(n + 1).map((j) => [i, j]))];
  for (const keep of kept) {
    // The same text twice may be compared ("from === to"): then it is one place.
    for (const merged of [false, true]) {
      const answer = ask(keep, merged);
      if (answer) return answer;
    }
  }
  return { keys: real, values: {} };
}

/** A text the English wrote, with each number it was given as its place: "3 items" → "{0} items". */
export function numbersAsPlaces(text: string, values: Values): string {
  let out = text;
  for (const [name, value] of Object.entries(values)) {
    if (typeof value !== "number") continue;
    out = out.replace(new RegExp(`(?<![\\d.,{])${String(value).replace(/[.\\-]/g, "\\$&")}(?![\\d}]|[.,]\\d)`), `{${name}}`);
  }
  return out;
}

const PLURAL = /\{(\w+), plural, ((?:\s*(?:=\d+|zero|one|two|few|many|other)\{(?:[^{}]|\{\w+\})*\})+)\s*\}/g;

/** A translation with its values: `{0}`, and `{0, plural, one{…} few{…} other{…}}` by the language's own plurals. */
export function filledIn(text: string, values: Values, lang: MoreLang): string {
  const chosen = text.replace(PLURAL, (_, name: string, choices: string) => {
    const n = Number(values[name] ?? 0);
    const options = new Map([...choices.matchAll(/(=\d+|\w+)\{((?:[^{}]|\{\w+\})*)\}/g)].map((m) => [m[1]!, m[2]!]));
    return options.get(`=${n}`) ?? options.get(new Intl.PluralRules(lang).select(n)) ?? options.get("other") ?? "";
  });
  const out = chosen.replace(/\{(\w+)\}/g, (all, name: string) => (name in values ? (lang === "ur" ? keepSum(String(values[name])) : String(values[name])) : all));
  return lang === "ur" ? arabicLines(out) : out;
}

/** The English words in `lang`. */
function derived(english: unknown, lang: MoreLang): unknown {
  if (typeof english === "string") return moreText(english, lang) ?? english;
  if (Array.isArray(english)) return english.map((item) => derived(item, lang));
  if (typeof english === "function") {
    return (...args: unknown[]) => {
      const { keys, values } = asKeys(english as (...a: unknown[]) => unknown, args);
      return mapTexts(keys, (key) => filledIn(moreText(key, lang) ?? key, values, lang));
    };
  }
  if (isObject(english)) return Object.fromEntries(Object.entries(english).map(([key, item]) => [key, derived(item, lang)]));
  return english;
}
