import type { MoreLang } from "../languages";
import { demo as de } from "./de";
import { demo as es } from "./es";
import { demo as hi } from "./hi";
import { demo as ja } from "./ja";
import { demo as ko } from "./ko";
import { demo as ru } from "./ru";
import { demo as uk } from "./uk";
import { demo as ur } from "./ur";
import { demo as zh } from "./zh";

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

const FILES: Readonly<Record<MoreLang, () => MoreDemoWords>> = { de, es, hi, ur, ru, uk, zh, ko, ja };
const read = new Map<MoreLang, MoreDemoWords>();

export function moreDemoWords(lang: MoreLang): MoreDemoWords {
  let words = read.get(lang);
  if (!words) read.set(lang, (words = FILES[lang]()));
  return words;
}
