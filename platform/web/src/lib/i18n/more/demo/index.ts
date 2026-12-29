import type { MoreLang } from "../languages";
import { readMore } from "../read";

/**
 * 307 The demo shops' products (by SKU), choices, facts and category names
 * (by their English) in the languages of ../languages.ts, as
 * lib/demo/french.ts has them in French. Read only while a demo is made.
 */
export interface MoreDemoWords {
  products: Record<string, { name: string; description: string }>;
  choices: Record<string, string>;
  facts: Record<string, string>;
  categories: Record<string, string>;
}

const read = new Map<MoreLang, MoreDemoWords>();

export function moreDemoWords(lang: MoreLang): MoreDemoWords {
  let words = read.get(lang);
  if (!words) read.set(lang, (words = readMore<MoreDemoWords>("demo", lang)));
  return words;
}
