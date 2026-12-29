import type { MoreLang } from "../languages";
import { strings as de } from "./de";
import { strings as es } from "./es";
import { strings as hi } from "./hi";
import { strings as ja } from "./ja";
import { strings as ko } from "./ko";
import { strings as ru } from "./ru";
import { strings as uk } from "./uk";
import { strings as ur } from "./ur";
import { strings as zh } from "./zh";

/**
 * 307 The app's own strings (mobile/lib/l10n/app_*.arb) in the languages of
 * ../languages.ts, written by scripts/app-strings.mjs: a function a language,
 * read once an app that offers it asks.
 */
const FILES: Readonly<Record<MoreLang, () => Record<string, string>>> = { de, es, hi, ur, ru, uk, zh, ko, ja };
const read = new Map<MoreLang, Record<string, string>>();

export function moreAppStrings(lang: MoreLang): Record<string, string> {
  let strings = read.get(lang);
  if (!strings) read.set(lang, (strings = FILES[lang]()));
  return strings;
}
