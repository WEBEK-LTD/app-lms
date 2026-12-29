import type { MoreLang } from "./languages";
import { readMore } from "./read";
import versions from "./versions.json";

/**
 * 307 Yallapp's words in the languages of ./languages.ts, by their English:
 * - `pages`: the texts of an app's pages and Studio's templates;
 * - `messages`: what the hosted API answers;
 * - `words`: what the code writes to customers (pushes, emails, receipts,
 *   labels), as `everyLang` (../every-lang.ts) asks for them.
 *
 * A language is a file (./words/de.json) read only once an app that
 * offers it asks (./read.ts). For the server: the browser gets
 * ./none.ts instead (package.json `imports`, "#more-words").
 */
export interface MoreWords {
  pages: Record<string, string>;
  messages: Record<string, string>;
  words: Record<string, string>;
}

const read = new Map<MoreLang, MoreWords>();

export function moreWords(lang: MoreLang): MoreWords | null {
  let words = read.get(lang);
  if (!words) read.set(lang, (words = readMore<MoreWords>("words", lang)));
  return words;
}

/** Changes whenever one of these languages' words do; known without reading them. */
export const MORE_VERSION = Object.values(versions).join("");
