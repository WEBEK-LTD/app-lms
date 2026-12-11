import { getCountryCallingCode, type CountryCode } from "libphonenumber-js/max";
import { hmacSha256 } from "../crypto/tokens";
import type { DataStore } from "../data/store";
import type { App, DownloadPageLang } from "../data/types";
import { parseAnyPhone } from "../hosted/phone";
import type { TextSender } from "../hosted/otp-sender";
import { hitRateLimit, RATE_LIMITS, type RateLimitRule } from "../rate-limit";
import { downloadUrls } from "./page";
import { DOWNLOAD_WORDS } from "./words";

/**
 * 262 "Send me the link" on an app's download page, for a visitor on a
 * computer: they type a WhatsApp number or an email, and the page's link
 * goes there once.
 *
 * - WhatsApp: from the app's own WABEK number when its owner connected one
 *   (App sign-in), else from Yallapp's own sender when it can send words
 *   with a link (WABEK; WhatsApp's Cloud API with only an authentication
 *   template can't, so Yallapp's WABEK key steps in when set), at most
 *   YALLAPP_WHATSAPP_PER_APP_PER_DAY a day for each app. Without either,
 *   the page asks for an email only.
 * - Email: through the app's email (its own server, else Yallapp's), in
 *   its look and the visitor's language.
 * - Abuse: limits per visitor's IP, per app, and one message a day to each
 *   number or email per app; a field people don't see (a bot fills it, and
 *   nothing is sent).
 * - Privacy: the number or email is used to send this one message and is
 *   never kept or logged. The limits' keys hold a keyed hash of it only.
 */

/** Messages a day from Yallapp's own WhatsApp sender for one app's page (an app's own number has no such cap). */
export const YALLAPP_WHATSAPP_PER_APP_PER_DAY = 50;

const YALLAPP_WHATSAPP_RULE: RateLimitRule = { name: "download-link:yallapp-whatsapp", limit: YALLAPP_WHATSAPP_PER_APP_PER_DAY, windowSeconds: 24 * 60 * 60 };

/** The form's field people don't see; a bot fills it in. */
export const HONEYPOT_FIELD = "website";

export const EMAIL_MAX = 191;
const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;

export type SendError = "invalid" | "invalid_email" | "unavailable" | "rate_limited" | "already_sent" | "failed";
export type SendResult = { ok: true; channel: "whatsapp" | "email" | null } | { ok: false; error: SendError; retryAfter?: number };

export interface SendDeps {
  store: DataStore;
  now: Date;
  /** The app's own WABEK number, as a sender of text; null when it has none. */
  ownWhatsapp: TextSender | null;
  /** Yallapp's sender of text with a link; null when Yallapp's can only send codes. */
  yallappWhatsapp: TextSender | null;
  /** Whether an email to the app's users goes out (its own server, or Yallapp's). */
  mailAvailable: boolean;
  /** Sends the email with the link (lib/email/app-user-mail.ts sendAppDownloadEmail). */
  mail: (app: App, input: { to: string; url: string; lang: DownloadPageLang }) => Promise<void>;
  /** The secret the limits' keys are hashed with. */
  secret: string;
  /** Yallapp's own address, for the link. */
  baseUrl: string;
}

/** Which ways the form offers: WhatsApp only with a sender that can carry a link. */
export function linkChannels(deps: Pick<SendDeps, "ownWhatsapp" | "yallappWhatsapp" | "mailAvailable">): { whatsapp: boolean; email: boolean } {
  return { whatsapp: Boolean(deps.ownWhatsapp ?? deps.yallappWhatsapp), email: deps.mailAvailable };
}

/** The calling code for a number typed without "+": the visitor's country's, else Türkiye's. */
export function defaultCallingCode(country: string | null | undefined): string {
  try {
    return country ? getCountryCallingCode(country.toUpperCase() as CountryCode) : "90";
  } catch {
    return "90";
  }
}

/** What was typed: an email address (lower case), a WhatsApp number (+E.164), or nothing usable. */
export function readRecipient(value: string, country: string | null | undefined): { channel: "email"; to: string } | { channel: "whatsapp"; to: string } | null {
  const raw = value.trim();
  if (!raw || raw.length > EMAIL_MAX) return null;
  if (raw.includes("@")) return EMAIL.test(raw) ? { channel: "email", to: raw.toLowerCase() } : null;
  if (/[a-z]/i.test(raw)) return null;
  const phone = parseAnyPhone(raw, defaultCallingCode(country));
  return phone ? { channel: "whatsapp", to: phone.e164 } : null;
}

/** A number or email as the limits know it: a keyed hash, never the value. */
export function recipientKey(secret: string, appId: string, to: string): string {
  return `${appId}:${hmacSha256(secret, `download-link:${appId}:${to}`).slice(0, 43)}`;
}

/** Four digits or more in a row, which WhatsApp gateways read as a sign-in code. */
const LONG_NUMBER = /\d{4,}/;

/** The WhatsApp message: the app's name and the link (without the name when it has a long number in it). */
export function whatsappText(name: string, url: string, lang: DownloadPageLang): string {
  const words = DOWNLOAD_WORDS[lang];
  return LONG_NUMBER.test(name) ? words.messageNoName(url) : words.message(name, url);
}

/**
 * Sends the page's link to what the visitor typed. The checks run in this
 * order: the hidden field, the address, the way to send it, then the
 * limits (the visitor's IP, the app, the number or email, and Yallapp's
 * sender's daily cap), then the message.
 */
export async function sendDownloadLink(
  deps: SendDeps,
  input: { app: App; slug: string; name: string; value: string; lang: DownloadPageLang; ip: string; country: string | null; honeypot: string },
): Promise<SendResult> {
  // A bot filled in the field people don't see: it's told it worked, and nothing is sent.
  if (input.honeypot.trim()) return { ok: true, channel: null };
  const recipient = readRecipient(input.value, input.country);
  const channels = linkChannels(deps);
  if (!recipient) return { ok: false, error: channels.whatsapp ? "invalid" : "invalid_email" };
  if (!channels[recipient.channel]) return { ok: false, error: recipient.channel === "whatsapp" ? "unavailable" : "failed" };

  const { store, now } = deps;
  for (const [rule, subject] of [
    [RATE_LIMITS.downloadLinkIp, input.ip],
    [RATE_LIMITS.downloadLinkApp, input.app.id],
  ] as const) {
    const limit = await hitRateLimit(store, rule, subject, now);
    if (!limit.allowed) return { ok: false, error: "rate_limited", retryAfter: limit.retryAfter };
  }
  const once = await hitRateLimit(store, RATE_LIMITS.downloadLinkTo, recipientKey(deps.secret, input.app.id, recipient.to), now);
  if (!once.allowed) return { ok: false, error: "already_sent" };

  const url = downloadUrls(deps.baseUrl, input.slug).page;
  if (recipient.channel === "email") {
    try {
      await deps.mail(input.app, { to: recipient.to, url, lang: input.lang });
      return { ok: true, channel: "email" };
    } catch (error) {
      console.error(`[download page] ${input.app.id}: the email with the link wasn't sent: ${error instanceof Error ? error.message.slice(0, 200) : "unknown error"}`);
      return { ok: false, error: "failed" };
    }
  }

  const text = whatsappText(input.name, url, input.lang);
  // The same message tried again within the provider's window isn't sent twice.
  const key = `ylp-dl-${hmacSha256(deps.secret, `${input.app.id}:${recipient.to}:${now.toISOString().slice(0, 10)}`).slice(0, 40)}`;
  if (deps.ownWhatsapp) {
    try {
      await deps.ownWhatsapp.send({ phone: recipient.to, text, key });
      return { ok: true, channel: "whatsapp" };
    } catch (error) {
      console.error(`[download page] ${input.app.id}: the app's own WhatsApp number didn't send the link: ${error instanceof Error ? error.message.slice(0, 200) : "unknown error"}`);
      if (!deps.yallappWhatsapp) return { ok: false, error: "failed" };
    }
  }
  const cap = await hitRateLimit(store, YALLAPP_WHATSAPP_RULE, input.app.id, now);
  if (!cap.allowed) return { ok: false, error: "unavailable" };
  try {
    await deps.yallappWhatsapp!.send({ phone: recipient.to, text, key });
    return { ok: true, channel: "whatsapp" };
  } catch (error) {
    console.error(`[download page] ${input.app.id}: Yallapp's WhatsApp sender didn't send the link: ${error instanceof Error ? error.message.slice(0, 200) : "unknown error"}`);
    return { ok: false, error: "failed" };
  }
}
