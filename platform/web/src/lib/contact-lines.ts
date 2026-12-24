import type { ContactSetting } from "./data/types";

/**
 * 72 Yallapp's WhatsApp support numbers, 294 three of them (the owner's, 24
 * December 2026): one for customers in Egypt, one for customers in Türkiye
 * and one for all other countries. Shared by the server and the browser (no
 * secrets here): the public pages pick in the browser (`WhatsAppLink`), the
 * signed-in ones on the server, by the account (lib/contact.ts
 * `getVisitorContact`).
 */

export type WhatsAppRegion = "egypt" | "turkiye" | "international";

export interface WhatsAppLine {
  region: WhatsAppRegion;
  /** The wa.me link. */
  url: string;
  /** As shown, like +20 104 256 0010. */
  display: string;
}

export type WhatsAppLines = Record<WhatsAppRegion, WhatsAppLine>;

/** The numbers until the team changes them in Admin › Settings › Contact details. */
export const DEFAULT_WHATSAPP = "+1 623 887 5265";
export const DEFAULT_WHATSAPP_EGYPT = "+20 104 256 0010";
export const DEFAULT_WHATSAPP_TURKIYE = "+90 541 847 79 76";

/** The number for everywhere outside Egypt before Türkiye had its own (294): none of Yallapp's contact numbers since. */
const BEFORE_TURKIYE = "905446731942";

const digits = (number: string) => number.replace(/\D/g, "");

/** 294 Whether this is the number that the three replaced. */
export function isReplacedNumber(number: string | null | undefined): boolean {
  return digits(number ?? "") === BEFORE_TURKIYE;
}

export function whatsappUrl(number: string): string {
  return `https://wa.me/${digits(number)}`;
}

/**
 * The three numbers from the setting. One saved before a number was there
 * gets its default: Egypt's before Phase 72, Türkiye's before Phase 294. One
 * from before 294 with the old number for everywhere outside Egypt gets the
 * new international one too; saved again in the admin, it is what the team wrote.
 */
export function whatsappLines(setting: Pick<ContactSetting, "whatsapp" | "whatsappEgypt" | "whatsappTurkiye">): WhatsAppLines {
  const turkiye = setting.whatsappTurkiye?.trim();
  const numbers: Record<WhatsAppRegion, string> = {
    egypt: setting.whatsappEgypt?.trim() || DEFAULT_WHATSAPP_EGYPT,
    turkiye: turkiye || DEFAULT_WHATSAPP_TURKIYE,
    international: !turkiye && isReplacedNumber(setting.whatsapp) ? DEFAULT_WHATSAPP : setting.whatsapp,
  };
  const line = (region: WhatsAppRegion): WhatsAppLine => ({ region, url: whatsappUrl(numbers[region]), display: numbers[region] });
  return { egypt: line("egypt"), turkiye: line("turkiye"), international: line("international") };
}

/** Where each number is for, in a language (the dictionaries' `common`). */
export type WhatsAppLabels = { inEgypt: string; inTurkiye: string; international: string };

const LABEL = { egypt: "inEgypt", turkiye: "inTurkiye", international: "international" } as const satisfies Record<WhatsAppRegion, keyof WhatsAppLabels>;

/** The page's language's own country first; English readers come from everywhere. */
const ORDER: Record<string, readonly WhatsAppRegion[]> = {
  ar: ["egypt", "turkiye", "international"],
  tr: ["turkiye", "egypt", "international"],
};
const EVERYWHERE_FIRST: readonly WhatsAppRegion[] = ["international", "turkiye", "egypt"];

/** The order the three are listed in: 294.10 the reader's own first where their account says where they are (`country`), then the language's. */
export function regionOrder(lang: string, country?: string | null): readonly WhatsAppRegion[] {
  const order = ORDER[lang] ?? EVERYWHERE_FIRST;
  if (!country) return order;
  const own = regionOf(country);
  return [own, ...order.filter((region) => region !== own)];
}

/** The three numbers as a page or an email lists them, each with where it's for. */
export function whatsappList(lines: WhatsAppLines, labels: WhatsAppLabels, lang = "en", country?: string | null): (WhatsAppLine & { label: string })[] {
  return regionOrder(lang, country).map((region) => ({ ...lines[region], label: labels[LABEL[region]] }));
}

/**
 * The numbers on one line, each with where it's for, for emails and other
 * plain text: "+1 623 887 5265 (International) · +90 541 847 79 76 (In Türkiye) · +20 104 256 0010 (In Egypt)".
 */
export function allWhatsApp(lines: WhatsAppLines, labels: WhatsAppLabels, lang = "en", country?: string | null): string {
  return whatsappList(lines, labels, lang, country)
    .map((line) => `${line.display} (${line.label})`)
    .join(" · ");
}

const REGION_OF: Record<string, WhatsAppRegion> = { EG: "egypt", TR: "turkiye" };

/** The region for a country: its own number in Egypt and in Türkiye, the international one elsewhere and when the country isn't known. */
export function regionOf(country: string | null | undefined): WhatsAppRegion {
  return REGION_OF[country?.toUpperCase() ?? ""] ?? "international";
}

/** The one number to show where only one fits. */
export function whatsappFor(lines: WhatsAppLines, country: string | null | undefined): WhatsAppLine {
  return lines[regionOf(country)];
}

/** Cairo's and Istanbul's time zones, by each name a browser may give them. */
const REGION_OF_ZONE: Record<string, WhatsAppRegion> = { "Africa/Cairo": "egypt", Egypt: "egypt", "Europe/Istanbul": "turkiye", "Asia/Istanbul": "turkiye", Turkey: "turkiye" };

/** A time zone named after a place ("Europe/Berlin", "America/Argentina/Ushuaia"); "UTC", "GMT", "Etc/GMT-3" or "+03:00" don't say where. */
const PLACE = /^(?!Etc\/)[A-Za-z_]+\/./;

/**
 * In the browser: where its time zone is, Cairo, Istanbul or 294.9 anywhere
 * else (a Turkish browser in Berlin is in Germany: the international number).
 * Only without one that names a place, the country that its preferred
 * language names (Phase 52's last hint, `ar-EG`, `tr-TR`).
 */
export function browserRegion(timeZone: string | undefined, languages: readonly string[]): WhatsAppRegion {
  const zone = timeZone ?? "";
  const byZone = REGION_OF_ZONE[zone];
  if (byZone) return byZone;
  if (PLACE.test(zone)) return "international";
  for (const tag of languages) {
    const country = tag.split("-").slice(1).find((part) => /^[A-Za-z]{2}$/.test(part));
    if (country) return regionOf(country);
  }
  return "international";
}
