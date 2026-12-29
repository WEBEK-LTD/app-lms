import type { MoreLang } from "../languages";
import { readMore } from "../read";

/**
 * 307 The app's own strings (mobile/lib/l10n/app_*.arb) in the languages of
 * ../languages.ts, written by scripts/app-strings.mjs: a file a language,
 * read once an app that offers it asks.
 */
const read = new Map<MoreLang, Record<string, string>>();

export function moreAppStrings(lang: MoreLang): Record<string, string> {
  let strings = read.get(lang);
  if (!strings) read.set(lang, (strings = readMore<Record<string, string>>("app", lang)));
  return strings;
}
