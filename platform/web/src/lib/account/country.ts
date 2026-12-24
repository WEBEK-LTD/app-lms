import { getCountries, parsePhoneNumberFromString } from "libphonenumber-js";
import type { Lang } from "@/i18n/config";
import type { Client } from "../data/types";

/**
 * 73 The account's country (52.9): `clients.country`, saved from the
 * request at sign-up since Phase 52 (294.8 from the WhatsApp number's own
 * country code when the request doesn't say). Clients who signed up before
 * have none, and nobody could change it: the owner now sets it on Dashboard ›
 * Your account, and our team on the client's page. It decides the WhatsApp number
 * shown (72, lib/contact.ts) and, without an app's own time zone, the time
 * zone of the receipts (71); not Yallapp's prices, in dollars for every
 * country since 291.2 (lib/billing/display.ts). Countries are ISO 3166-1
 * alpha-2 codes, named in the page's language by the browser's and Node's own
 * data (Intl.DisplayNames).
 */

const CODES: readonly string[] = getCountries()
  .map((c) => String(c))
  .filter((c) => /^[A-Z]{2}$/.test(c));

/** A country code we know, upper case, or null. */
export function parseCountry(value: unknown): string | null {
  const code = typeof value === "string" ? value.trim().toUpperCase() : "";
  return CODES.includes(code) ? code : null;
}

/**
 * 294.8 The country of a phone number written with its country code
 * ("+20 104 256 0010"), by the countries' numbering plans; null for any
 * other. Without the "+" only from 12 digits on ("201042560010"): a shorter
 * one may be written as at home, and Türkiye's 535 123 45 67 would read as
 * Cuba's +53 5123 4567.
 */
export function countryOfNumber(phone: string | null | undefined): string | null {
  const typed = (phone ?? "").trim();
  const digits = typed.replace(/\D+/g, "");
  if (!typed.startsWith("+") && digits.length < 12) return null;
  const number = parsePhoneNumberFromString(`+${digits}`);
  return number?.isValid() ? parseCountry(number.country) : null;
}

/** 294.10 Which country's number of ours is this account's own: its country's, else its WhatsApp number's; null when neither says. */
export function accountCountry(client: Pick<Client, "country" | "whatsapp"> | null | undefined): string | null {
  return client?.country || countryOfNumber(client?.whatsapp);
}

/** The country's name in `lang` ("Egypt", "مصر", "Mısır"); the code itself when unknown. */
export function countryName(code: string, lang: Lang): string {
  try {
    return new Intl.DisplayNames([lang], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

/** Every country, sorted by its name in `lang`. */
export function countryOptions(lang: Lang): { code: string; name: string }[] {
  const collator = new Intl.Collator(lang);
  return CODES.map((code) => ({ code, name: countryName(code, lang) })).sort((a, b) => collator.compare(a.name, b.name));
}

export const COUNTRY_MESSAGES = {
  saved: "Your country was saved.",
  invalid: "Choose a country from the list.",
  owner: "Only the owner of this business can change its country.",
} as const;
