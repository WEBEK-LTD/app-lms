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

/**
 * 295.16 A Latin name with only spaces and signs between it and a sum
 * ("safar: $103 / شهر"): read from the left as one piece, "/ شهر" stood
 * beside the name. Tags and what a mail escapes ("&amp;") are left alone.
 */
const NAME_FIRST = /([A-Za-z\u00c0-\u024f][^\p{L}<>&;\u200e\u200f]*?)([^\p{L}\p{N}<>&;\u200e\u200f]*[^\p{L}\p{N}\p{Sc}.<>&;\u200e\u200f])\u200e/gu;
/** A currency's sign with Latin letters in it, at the end of a sum or alone: "E£", "US$", "$LR", "Cg.". */
const LETTERED_SIGN = /([A-Za-z]+[\p{Sc}.]|\p{Sc}[A-Za-z]+)$/u;

/** A value of an Arabic sentence: a sum in its own order, anything else as it is. */
export function keepSum(value: string): string {
  return SIGNED.test(value) ? LTR_MARK + value : value;
}

/**
 * An Arabic text, filled in. `<bdi>`, `dir="auto"` and mail apps read a line
 * from the side of its first letter or mark: one that opens with a sum
 * ("$103 / شهر") gets Arabic's own mark first, so it still reads from the right.
 * So does what stands between a Latin name and the sum after it.
 */
export function arabicLines(text: string): string {
  if (!text.includes(LTR_MARK)) return text;
  return text
    .split("\n")
    .map((line) => (ARABIC.test(line) ? (SUM_FIRST.test(line) ? RTL_MARK : "") + line.replace(NAME_FIRST, `$1${RTL_MARK}$2${LTR_MARK}`) : line))
    .join("\n");
}

/** `{name}` in a sentence of any language filled with what `valueOf` gives (`all` is the placeholder itself); in Arabic a sum keeps its own order. */
export function fillIn(text: string, valueOf: (name: string, all: string) => string): string {
  const arabic = ARABIC.test(text);
  const out = text.replace(/\{(\w+)\}/g, (all, name: string) => (arabic ? keepSum(valueOf(name, all)) : valueOf(name, all)));
  return arabic ? arabicLines(out) : out;
}

/**
 * 295.16 The pieces of one line with a dot between them ("أحمد · +20 104 256
 * 0010 · 3 طلبات"), the empty ones left out: a phone or a sum among them keeps
 * its own order in Arabic, where a phone's "+" went to its other end. On an
 * English page an Arabic name is kept to itself, or it takes the phone after
 * it to its other side.
 */
export function dots(lang: string, pieces: readonly (string | null | undefined | false)[]): string {
  const said = pieces.filter((piece): piece is string => Boolean(piece));
  if (lang === "ar") return arabicLines(said.map(keepSum).join(" · "));
  return said.map((piece) => (ARABIC.test(piece) ? `\u2068${piece}\u2069` : piece)).join(" · ");
}

/**
 * 295.16 A sum as Arabic writes it, its currency last ("24,150 E£", "40 US$"),
 * or the sign alone: the sign's own two halves changed places ("£E", "$US").
 * It keeps the order it is written in, and what comes after it stays after it.
 */
export function signLast(text: string): string {
  return text.replace(LETTERED_SIGN, `${LTR_MARK}$1${LTR_MARK}${RTL_MARK}`);
}

/** A sum that stands alone on a page, or that code puts after a word ("−$12", "+5"): only where the page reads right to left. */
export function sumFor(lang: string, value: string): string {
  return lang === "ar" || lang === "ur" ? arabicLines(keepSum(value)) : value;
}
