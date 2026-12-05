import type { Lang } from "@/i18n/config";
import type { OccasionText } from "@/site/occasions/types";
import { BLACK_FRIDAY_AR } from "./ar";
import { BLACK_FRIDAY_EN } from "./en";
import { BLACK_FRIDAY_TR } from "./tr";
import type { NewYearText } from "@/site/occasions/new-year-types";
import { NEW_YEAR_AR } from "./new-year-ar";
import { NEW_YEAR_EN } from "./new-year-en";
import { NEW_YEAR_TR } from "./new-year-tr";

/** 124 Black Friday's page in each language (src/site/occasions). */
const COPY: Record<Lang, OccasionText> = { en: BLACK_FRIDAY_EN, ar: BLACK_FRIDAY_AR, tr: BLACK_FRIDAY_TR };

export function blackFridayCopyFor(lang: Lang): OccasionText {
  return COPY[lang];
}

/** 252 New Year's page in each language (src/site/occasions/new-year.tsx). */
const NEW_YEAR_COPY: Record<Lang, NewYearText> = { en: NEW_YEAR_EN, ar: NEW_YEAR_AR, tr: NEW_YEAR_TR };

export function newYearCopyFor(lang: Lang): NewYearText {
  return NEW_YEAR_COPY[lang];
}
