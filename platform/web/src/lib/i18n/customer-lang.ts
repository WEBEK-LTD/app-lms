import { isLang, type Lang } from "@/i18n/config";
import { MORE_LANGS } from "./more/languages";

/**
 * 304 The languages Yallapp writes to an app's customers in: its pushes,
 * emails, payment page and labels. Yallapp's own pages and the dashboard
 * have three (i18n/config.ts `LANGS`); the apps also have French, and 307
 * the languages of ./more. The code writes its words in four and
 * `everyLang` (./every-lang.ts) gives them in all of them.
 */

export const CUSTOMER_LANGS = ["en", "ar", "tr", "fr", ...MORE_LANGS] as const;
export type CustomerLang = (typeof CUSTOMER_LANGS)[number];

/** A language tag ("fr", "fr-MA", "FR_ma") as one Yallapp writes in, or null. */
export function customerLangOrNull(tag: string | null | undefined): CustomerLang | null {
  const code = (tag ?? "").trim().toLowerCase().split(/[-_]/)[0] ?? "";
  return (CUSTOMER_LANGS as readonly string[]).includes(code) ? (code as CustomerLang) : null;
}

/** A language tag as one Yallapp writes in; English for any other. */
export function customerLang(tag: string | null | undefined): CustomerLang {
  return customerLangOrNull(tag) ?? "en";
}

/** The nearest of the dashboard's languages: where a text has no French yet. */
export function dashboardLang(lang: string | null | undefined): Lang {
  return isLang(lang) ? lang : "en";
}

/** Words by language, the French where they have it. */
export type CustomerWords<T> = Record<Lang, T> & { fr?: T };

export function wordsFor<T>(words: CustomerWords<T>, lang: string | null | undefined): T {
  return (lang === "fr" ? words.fr : undefined) ?? words[dashboardLang(lang)];
}
