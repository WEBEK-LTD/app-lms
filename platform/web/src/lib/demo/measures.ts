import type { CustomerLang } from "../i18n/customer-lang";
import { customerLocale } from "../i18n/more/languages";

/** Units of size and weight as the demos write them in Arabic; a computer's or a phone's (GB, Hz, W, mAh, nm) stay as they are. */
const ARABIC_UNITS: Readonly<Record<string, string>> = { cm: "سم", mm: "مم", m: "م", g: "جم", kg: "كجم", ml: "مل", L: "لتر" };

/** 307 Russian's and Ukrainian's. */
const CYRILLIC_UNITS: Readonly<Record<string, string>> = { cm: "см", mm: "мм", m: "м", g: "г", kg: "кг", ml: "мл", L: "л" };

/** Numbers, by "×" or "–", and one unit after them. */
const MEASURE = /^(\d[\d.,]*(?: ?[×–] ?\d[\d.,]*)*) ?([A-Za-z]+)$/;

/**
 * 295.10 A demo product's detail or choice that is a measure alone, in the
 * app's language: "80 × 80 cm" → "80 × 80 سم", "2.3 kg" → "2.3 كجم" and
 * "2,3 kg" in Turkish and French ("5 000 mAh" there); anything else, or one written the same there, null.
 */
export function measureIn(text: string, lang: Exclude<CustomerLang, "en">): string | null {
  const [, numbers, unit] = MEASURE.exec(text) ?? [];
  if (!numbers || !unit) return null;
  if (lang === "ar") return ARABIC_UNITS[unit] ? `${numbers} ${ARABIC_UNITS[unit]}` : null;
  // The language's own signs; Hindi, Urdu, Chinese, Korean and Japanese write them as English does.
  const parts = new Intl.NumberFormat(customerLocale(lang), { useGrouping: "always" }).formatToParts(12345.5);
  const sign = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const written = numbers.replace(/[.,]/g, (c) => sign(c === "." ? "decimal" : "group"));
  const own = CYRILLIC_UNITS[unit] && (lang === "ru" || lang === "uk") ? CYRILLIC_UNITS[unit] : unit;
  return written === numbers && own === unit ? null : `${written} ${own}`;
}
