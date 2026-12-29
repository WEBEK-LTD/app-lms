/** Units of size and weight as the demos write them in Arabic; a computer's or a phone's (GB, Hz, W, mAh, nm) stay as they are. */
const ARABIC_UNITS: Readonly<Record<string, string>> = { cm: "سم", mm: "مم", m: "م", g: "جم", kg: "كجم", ml: "مل", L: "لتر" };

/** Numbers, by "×" or "–", and one unit after them. */
const MEASURE = /^(\d[\d.,]*(?: ?[×–] ?\d[\d.,]*)*) ?([A-Za-z]+)$/;

/**
 * 295.10 A demo product's detail or choice that is a measure alone, in the
 * app's language: "80 × 80 cm" → "80 × 80 سم", "2.3 kg" → "2.3 كجم" and
 * "2,3 kg" in Turkish and French ("5 000 mAh" there); anything else, or one written the same there, null.
 */
export function measureIn(text: string, lang: "ar" | "tr" | "fr"): string | null {
  const [, numbers, unit] = MEASURE.exec(text) ?? [];
  if (!numbers || !unit) return null;
  if (lang === "ar") return ARABIC_UNITS[unit] ? `${numbers} ${ARABIC_UNITS[unit]}` : null;
  const thousands = lang === "fr" ? "\u202f" : ".";
  const written = numbers.replace(/[.,]/g, (c) => (c === "." ? "," : thousands));
  return written === numbers ? null : `${written} ${unit}`;
}
