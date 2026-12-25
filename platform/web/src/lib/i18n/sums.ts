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
const RTL_MARK = "\u200f";
const ARABIC = /[\u0600-\u06ff]/;
/** "$40", "−$12", "+₺350", "-15", "+20 104 256 0010": what begins with a sign and goes on with a digit. */
const SIGNED = /^(?:[−+-]\s?)?[$€£₺¥₹]\s?\d|^[−+-]\s?\d/;
/** A line whose first letter or mark is a sum's own mark; tags, digits and signs before it don't count. */
const SUM_FIRST = /^(?:<[^>]*>|[^\p{L}<\u200e\u200f])*\u200e/u;

/** A value of an Arabic sentence: a sum in its own order, anything else as it is. */
export function keepSum(value: string): string {
  return SIGNED.test(value) ? LTR_MARK + value : value;
}

/**
 * An Arabic text, filled in. `<bdi>`, `dir="auto"` and mail apps read a line
 * from the side of its first letter or mark: one that opens with a sum
 * ("$103 / شهر") gets Arabic's own mark first, so it still reads from the right.
 */
export function arabicLines(text: string): string {
  if (!text.includes(LTR_MARK)) return text;
  return text
    .split("\n")
    .map((line) => (ARABIC.test(line) && SUM_FIRST.test(line) ? RTL_MARK + line : line))
    .join("\n");
}

/** `{name}` in a sentence of any language filled with what `valueOf` gives (`all` is the placeholder itself); in Arabic a sum keeps its own order. */
export function fillIn(text: string, valueOf: (name: string, all: string) => string): string {
  const arabic = ARABIC.test(text);
  const out = text.replace(/\{(\w+)\}/g, (all, name: string) => (arabic ? keepSum(valueOf(name, all)) : valueOf(name, all)));
  return arabic ? arabicLines(out) : out;
}

/** A sum that stands alone on a page, or that code puts after a word ("−$12", "+5"): only where the page reads right to left. */
export function sumFor(lang: string, value: string): string {
  return lang === "ar" ? arabicLines(keepSum(value)) : value;
}
