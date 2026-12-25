/**
 * 295.15 A sum inside an Arabic sentence. After Arabic letters a browser, an
 * email and a phone's notification put a currency's sign, and a plus or a
 * minus, on the other side of the number: "$40" shows as "40$". A
 * left-to-right mark before the sum, which nobody sees, keeps the order it is
 * written in. A sum that begins with letters ("EGP 1,500", "E£350") keeps it
 * by itself. The app does the same with isolates
 * (mobile/lib/core/format/bidi.dart). No imports: the canvas uses it too.
 */
const LTR_MARK = "\u200e";
const ARABIC = /[\u0600-\u06ff]/;
/** "$40", "−$12", "+₺350", "-15", "+20 104 256 0010": what begins with a sign and goes on with a digit. */
const SIGNED = /^(?:[−+-]\s?)?[$€£₺¥₹]\s?\d|^[−+-]\s?\d/;

/** A value of an Arabic sentence: a sum in its own order, anything else as it is. */
export function keepSum(value: string): string {
  return SIGNED.test(value) ? LTR_MARK + value : value;
}

/** The same for a sum that stands alone on a page ("−$12", "+5"): only where the page reads right to left. */
export function sumFor(lang: string, value: string): string {
  return lang === "ar" ? keepSum(value) : value;
}

/** The same for a sentence that may be in any language. */
export function sumIn(sentence: string, value: string): string {
  return ARABIC.test(sentence) ? keepSum(value) : value;
}
