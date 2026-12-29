/**
 * 307 The languages Yallapp translates its apps into after French: German,
 * Spanish, Hindi, Urdu, Russian, Ukrainian, Chinese (simplified), Korean
 * and Japanese. Their words are kept by their English (./words, ./app,
 * ./demo), one file a language, instead of beside each text in the code.
 * Nothing heavy here: the browser may load it.
 */
export const MORE_LANGS = ["de", "es", "hi", "ur", "ru", "uk", "zh", "ko", "ja"] as const;
export type MoreLang = (typeof MORE_LANGS)[number];

export function isMoreLang(lang: string | null | undefined): lang is MoreLang {
  return (MORE_LANGS as readonly string[]).includes(lang ?? "");
}

/** How numbers, sums and dates are written to an app's customers, with Latin digits in every language. */
const INTL: Readonly<Record<string, string>> = {
  ar: "ar-EG-u-nu-latn",
  tr: "tr-TR",
  fr: "fr-FR",
  de: "de-DE",
  es: "es-ES",
  hi: "hi-IN-u-nu-latn",
  ur: "ur-PK-u-nu-latn",
  ru: "ru-RU",
  uk: "uk-UA",
  zh: "zh-CN",
  ko: "ko-KR",
  ja: "ja-JP",
};

/** The `Intl` locale of a language Yallapp writes to customers in; `english` (American by default) for English and any other. */
export function customerLocale(lang: string | null | undefined, english = "en-US"): string {
  return INTL[lang ?? ""] ?? english;
}

/** Written with Arabic letters: a sum in a sentence needs its own order kept (lib/i18n/sums.ts). */
export function isArabicScript(lang: string | null | undefined): boolean {
  return lang === "ar" || lang === "ur";
}
