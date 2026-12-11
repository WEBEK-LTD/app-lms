import { parsePhoneNumberFromString } from "libphonenumber-js/max";

/** A mobile number split into its country code and national part. */
export interface Phone {
  /** "+90". */
  countryCode: string;
  /** "5321234567". */
  number: string;
  /** "+905321234567". */
  e164: string;
}

/** Whether +<cc><number> is a real, valid number for its country (numbering plans, not just length). */
function valid(cc: string, digits: string): boolean {
  return parsePhoneNumberFromString(`+${cc}${digits}`)?.isValid() ?? false;
}

/**
 * Parses what a customer typed, the same way as the plugin (Phone::parse):
 * a number typed with its country code again ("+90 532…", "0090…") keeps only
 * the national part; leading zeros go. The result must be a valid number in
 * that country's numbering plan, so "+95 446731942" (a typo for +90 544…)
 * is refused instead of being sent to a number that doesn't exist.
 */
export function parsePhone(countryCode: unknown, number: unknown): Phone | null {
  const cc = String(countryCode ?? "").replace(/\D+/g, "");
  const raw = String(number ?? "").trim();
  const international = raw.startsWith("+") || raw.startsWith("00");
  let digits = raw.replace(/\D+/g, "").replace(/^0+/, "");
  if (cc === "" || cc.length > 3 || digits === "") return null;
  if (digits.startsWith(cc) && (international || (cc + digits).length > 13)) {
    digits = digits.slice(cc.length).replace(/^0+/, "");
  } else if (cc === "1" && digits.length === 11 && digits.startsWith("1")) {
    digits = digits.slice(1);
  }
  const total = (cc + digits).length;
  if (total < 8 || total > 15 || !valid(cc, digits)) return null;
  return { countryCode: `+${cc}`, number: digits, e164: `+${cc}${digits}` };
}

/**
 * Parses a full number ("+90 532 123 45 67", also "+90 0532…" with the
 * national 0 typed after the country code) or a national one with a default
 * country code.
 */
export function parseAnyPhone(value: string, defaultCountryCode: string): Phone | null {
  const raw = value.trim();
  if (raw.startsWith("+") || raw.startsWith("00")) {
    const digits = raw.replace(/\D+/g, "").replace(/^00/, "");
    for (const length of [1, 2, 3]) {
      const cc = digits.slice(0, length);
      const phone = parsePhone(cc, digits.slice(length));
      if (phone && phone.countryCode === `+${cc}`) return phone;
    }
    return null;
  }
  return parsePhone(defaultCountryCode, raw);
}

/**
 * 261 The store review number: no message is ever sent to it, so it need
 * not be a real number. A number that parses as a real one is kept as that;
 * otherwise a "+" (or "00") number of 8 to 15 digits whose country calling
 * code exists is taken as typed ("+1 555 000 0000", "+44 7700 900000").
 * Without "+", it is read with [defaultCountryCode] like any number.
 */
export function parseReviewPhone(value: string, defaultCountryCode: string): Phone | null {
  const real = parseAnyPhone(value, defaultCountryCode);
  if (real) return real;
  const raw = value.trim();
  if (!raw.startsWith("+") && !raw.startsWith("00")) return null;
  const digits = raw.replace(/\D+/g, "").replace(/^00/, "");
  if (digits.length < 8 || digits.length > 15) return null;
  const parsed = parsePhoneNumberFromString(`+${digits}`);
  if (!parsed?.countryCallingCode) return null;
  const cc = parsed.countryCallingCode;
  const number = digits.slice(cc.length).replace(/^0+/, "");
  if (number === "") return null;
  return { countryCode: `+${cc}`, number, e164: `+${cc}${number}` };
}

/**
 * 261 A number typed at sign-in: a real one, or the app's store review
 * number when it isn't a real number ([reviewE164], saved with its country
 * code).
 */
export function parseSignInPhone(countryCode: unknown, number: unknown, reviewE164: string | null | undefined): Phone | null {
  const real = parsePhone(countryCode, number);
  if (real || !reviewE164) return real;
  const cc = String(countryCode ?? "").replace(/\D+/g, "");
  const raw = String(number ?? "").trim();
  const typed = raw.startsWith("+") || raw.startsWith("00") ? raw : `+${cc}${raw.replace(/\D+/g, "").replace(/^0+/, "")}`;
  const review = parseReviewPhone(typed, `+${cc}`);
  return review && review.e164 === reviewE164 ? review : null;
}
