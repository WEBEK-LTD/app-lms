import type { MoreLang } from "./languages";
import * as de from "./words/de";
import * as es from "./words/es";
import * as hi from "./words/hi";
import * as ja from "./words/ja";
import * as ko from "./words/ko";
import * as ru from "./words/ru";
import * as uk from "./words/uk";
import * as ur from "./words/ur";
import * as zh from "./words/zh";

/**
 * 307 Yallapp's words in the languages of ./languages.ts, by their English:
 * - `pages`: the texts of an app's pages and Studio's templates;
 * - `messages`: what the hosted API answers;
 * - `words`: what the code writes to customers (pushes, emails, receipts,
 *   labels), as `everyLang` (../every-lang.ts) asks for them.
 *
 * Each file gives its words from a function, so a language is read only
 * once an app that offers it asks. For the server: the browser gets
 * ./none.ts instead (package.json `imports`, "#more-words").
 */
export interface MoreWords {
  pages: Record<string, string>;
  messages: Record<string, string>;
  words: Record<string, string>;
}

const FILES: Readonly<Record<MoreLang, { VERSION: string; words: () => MoreWords }>> = { de, es, hi, ur, ru, uk, zh, ko, ja };
const read = new Map<MoreLang, MoreWords>();

export function moreWords(lang: MoreLang): MoreWords | null {
  let words = read.get(lang);
  if (!words) read.set(lang, (words = FILES[lang].words()));
  return words;
}

/** Changes whenever one of these languages' words do; known without reading them. */
export const MORE_VERSION = Object.values(FILES)
  .map((f) => f.VERSION)
  .join("");
