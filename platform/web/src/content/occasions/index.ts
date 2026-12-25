import type { Lang } from "@/i18n/config";
import type { OccasionText } from "@/site/occasions/types";
import { BLACK_FRIDAY_AR } from "./ar";
import { BLACK_FRIDAY_EN } from "./en";
import { BLACK_FRIDAY_TR } from "./tr";
import type { ByChoices, NewYearText, ShownChoices } from "@/site/occasions/new-year-types";
import { newYearAr } from "./new-year-ar";
import { newYearEn } from "./new-year-en";
import { newYearTr } from "./new-year-tr";

/** 124 Black Friday's page in each language (src/site/occasions). */
const COPY: Record<Lang, OccasionText> = { en: BLACK_FRIDAY_EN, ar: BLACK_FRIDAY_AR, tr: BLACK_FRIDAY_TR };

export function blackFridayCopyFor(lang: Lang): OccasionText {
  return COPY[lang];
}

/** 253 New Year's page in each language (src/site/occasions/new-year.tsx). */
const NEW_YEAR_COPY: Record<Lang, (by: ByChoices) => NewYearText> = { en: newYearEn, ar: newYearAr, tr: newYearTr };

/** 299.8 `shown`: the choices the words speak of; the page passes what it shows. */
export function newYearCopyFor(lang: Lang, shown: ShownChoices = "both"): NewYearText {
  return NEW_YEAR_COPY[lang]((both, year, lifetime = year) => (shown === "both" ? both : shown === "12" ? year : lifetime));
}
