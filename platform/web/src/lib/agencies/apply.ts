import { countryName, parseCountry } from "../account/country";
import { newId } from "../crypto/tokens";
import type { DataStore } from "../data/store";
import type { AgencyApplication, AgencyApplicationStatus, AgencyClientCount } from "../data/types";
import { isHttpUrl } from "../license/site-url";
import { hitRateLimit, RATE_LIMITS } from "../rate-limit";

/**
 * 92.11 Applying to resell Yallapp, from the resellers page (/resellers, in
 * English, Arabic and Turkish): the form's fields read and checked, a field
 * people don't see (a bot fills it in, and nothing is kept), limits per
 * visitor and per email, the application kept for our team (Admin ›
 * Agencies › Applications) and our team told by email. The page words each
 * error in its own language: here they are codes.
 */

/** Roughly how many clients the agency has, in the form's order. */
export const AGENCY_CLIENT_COUNTS: readonly AgencyClientCount[] = ["0", "1-5", "6-20", "21-50", "51+"];

/** The counts as our team reads them (the admin and the email are in English). */
export const CLIENT_COUNT_LABEL: Record<AgencyClientCount, string> = { "0": "None yet", "1-5": "1 to 5", "6-20": "6 to 20", "21-50": "21 to 50", "51+": "More than 50" };

export const APPLICATION_STATUSES: readonly AgencyApplicationStatus[] = ["new", "contacted", "accepted", "declined"];

export const APPLICATION_STATUS_LABEL: Record<AgencyApplicationStatus, string> = { new: "New", contacted: "Contacted", accepted: "Accepted", declined: "Declined" };

/** The form's field people don't see; a bot fills it in. Not "website": that is a real field here. */
export const APPLY_HONEYPOT = "fax";

export const APPLY_MAX = { name: 120, agencyName: 120, email: 191, phone: 32, website: 255, message: 2000 } as const;

export type ApplyField = "name" | "agencyName" | "email" | "phone" | "country" | "website" | "clients" | "message";
export const APPLY_FIELDS: readonly ApplyField[] = ["name", "agencyName", "email", "phone", "country", "website", "clients", "message"];

/** What is wrong with a field: empty, not usable, or too long. */
export type ApplyFieldError = "required" | "invalid" | "long";
/** What stopped the whole form: too many tries, or it couldn't be kept. */
export type ApplyFormError = "rate_limited" | "failed";

/** The form's state after a send (the page's server action returns it). */
export interface ApplyState {
  ok?: boolean;
  errors?: Partial<Record<ApplyField, ApplyFieldError>>;
  error?: ApplyFormError;
  /** What was typed, so the fields keep it after an error. */
  values?: Partial<Record<ApplyField, string>>;
  /** How many answers the form has had: the page draws the form again from `values` at each (its lists keep their choice). */
  round?: number;
}

export type ApplyInput = Omit<AgencyApplication, "id" | "status" | "statusBy" | "statusAt" | "createdAt">;
export type ApplyRead = { ok: true; input: ApplyInput } | { ok: false; errors: Partial<Record<ApplyField, ApplyFieldError>> };

const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;
const PHONE = /^\+[1-9]\d{7,14}$/;

/** Arabic-Indic and Persian digits as Latin ones (a number typed on an Arabic keyboard). */
function latinDigits(value: string): string {
  return value.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (d) => String((d.charCodeAt(0) & 0xf) % 10));
}

const raw = (form: Record<string, unknown>, name: string) => (typeof form[name] === "string" ? (form[name] as string) : "");
/** One line: spaces and line breaks as one space. */
const line = (value: string) => value.replace(/\s+/g, " ").trim();

/** 299.8 A typed number's digits and its "+", if it has one: Latin digits, nothing between them, "00" as "+" (the account's number too, lib/validation.ts). */
export function phoneDigits(value: string): string {
  return latinDigits(value).replace(/[\s().\-\u200e\u200f]/g, "").replace(/^00/, "+");
}

/** A phone or WhatsApp number as "+" and digits; null when it isn't one. */
export function readPhone(value: string): string | null {
  const typed = phoneDigits(value);
  const digits = typed.startsWith("+") ? typed : `+${typed}`;
  return PHONE.test(digits) ? digits : null;
}

/** A website typed with or without https://; null when it isn't an address with a domain. */
export function readWebsite(value: string): string | null {
  const text = value.trim();
  const url = /^https?:\/\//i.test(text) ? text : `https://${text}`;
  if (!isHttpUrl(url)) return null;
  const host = new URL(url).hostname;
  return host.includes(".") && !host.endsWith(".") ? url : null;
}

/** The form's fields, read and checked; the errors by field. */
export function readAgencyApplication(form: Record<string, unknown>, lang: string): ApplyRead {
  const errors: Partial<Record<ApplyField, ApplyFieldError>> = {};
  const name = line(raw(form, "name"));
  if (!name) errors.name = "required";
  else if (name.length < 2) errors.name = "invalid";
  else if (name.length > APPLY_MAX.name) errors.name = "long";

  const agencyName = line(raw(form, "agencyName"));
  if (!agencyName) errors.agencyName = "required";
  else if (agencyName.length < 2) errors.agencyName = "invalid";
  else if (agencyName.length > APPLY_MAX.agencyName) errors.agencyName = "long";

  const email = raw(form, "email").trim().toLowerCase();
  if (!email) errors.email = "required";
  else if (email.length > APPLY_MAX.email) errors.email = "long";
  else if (!EMAIL.test(email)) errors.email = "invalid";

  const phoneText = raw(form, "phone");
  const phone = readPhone(phoneText);
  if (!phoneText.trim()) errors.phone = "required";
  else if (!phone) errors.phone = "invalid";

  const countryText = raw(form, "country");
  const country = parseCountry(countryText);
  if (!country) errors.country = countryText.trim() ? "invalid" : "required";

  const websiteText = raw(form, "website").trim();
  const website = websiteText ? readWebsite(websiteText) : null;
  if (websiteText.length > APPLY_MAX.website) errors.website = "long";
  else if (websiteText && !website) errors.website = "invalid";

  const clients = AGENCY_CLIENT_COUNTS.find((c) => c === raw(form, "clients"));
  if (!clients) errors.clients = "required";

  const message = raw(form, "message").replace(/\r\n?/g, "\n").trim();
  if (!message) errors.message = "required";
  else if (message.length > APPLY_MAX.message) errors.message = "long";

  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    input: { name, agencyName, email, phone: phone!, country: country!, website, clients: clients!, message, lang: lang === "ar" || lang === "tr" ? lang : "en" },
  };
}

/** What was typed, to put back in the fields after an error (never more than each field takes). */
export function typedValues(form: Record<string, unknown>): Partial<Record<ApplyField, string>> {
  const values: Partial<Record<ApplyField, string>> = {};
  for (const field of APPLY_FIELDS) values[field] = raw(form, field).slice(0, field === "message" ? APPLY_MAX.message : 255);
  return values;
}

export interface ApplyDeps {
  store: DataStore;
  now: Date;
  /** The visitor's IP, for the limit. */
  ip: string;
  /** Tells our team (an email to Yallapp's contact address). Best effort: the application is kept either way. */
  notify: (application: AgencyApplication) => Promise<void>;
}

export type ApplyResult = { ok: true; application: AgencyApplication | null } | { ok: false; errors?: Partial<Record<ApplyField, ApplyFieldError>>; error?: ApplyFormError };

/**
 * Keeps an application from the resellers page. In this order: the field
 * people don't see (filled: it "worked", and nothing is kept), the fields,
 * the limits (the visitor's IP, then the email), then the application and
 * the email to our team. `application` is null when nothing was kept.
 */
export async function submitAgencyApplication(deps: ApplyDeps, form: Record<string, unknown>, lang: string): Promise<ApplyResult> {
  if (raw(form, APPLY_HONEYPOT).trim()) return { ok: true, application: null };
  const read = readAgencyApplication(form, lang);
  if (!read.ok) return { ok: false, errors: read.errors };

  const { store, now } = deps;
  for (const [rule, subject] of [
    [RATE_LIMITS.agencyApplyIp, deps.ip],
    [RATE_LIMITS.agencyApplyEmail, read.input.email],
  ] as const) {
    if (!(await hitRateLimit(store, rule, subject, now)).allowed) return { ok: false, error: "rate_limited" };
  }

  const application: AgencyApplication = { ...read.input, id: newId(), status: "new", statusBy: null, statusAt: null, createdAt: now };
  try {
    await store.createAgencyApplication(application);
  } catch (error) {
    console.error("[agencies] an application wasn't kept:", error instanceof Error ? error.message.slice(0, 200) : "unknown error");
    return { ok: false, error: "failed" };
  }
  try {
    await deps.notify(application);
  } catch (error) {
    console.error("[agencies] the team wasn't emailed about an application:", error instanceof Error ? error.message.slice(0, 200) : "unknown error");
  }
  return { ok: true, application };
}

const LANG_NAME: Record<string, string> = { en: "English", ar: "Arabic", tr: "Turkish" };

/** The values of the team's email about an application (templates.ts `agency_application`). */
export function applicationMailValues(application: AgencyApplication, baseUrl: string): Record<string, string> {
  return {
    name: application.name,
    agency: application.agencyName,
    email: application.email,
    phone: application.phone,
    country: `${countryName(application.country, "en")} (${application.country})`,
    website: application.website ?? "None given",
    clients: CLIENT_COUNT_LABEL[application.clients],
    lang: LANG_NAME[application.lang] ?? application.lang,
    message: application.message,
    admin_url: `${baseUrl}/admin/agencies/applications`,
  };
}

/** Where "Make it an agency" goes for an application: the agencies' form, filled in, that marks the application accepted once made. */
export function makeAgencyHref(application: Pick<AgencyApplication, "id" | "email" | "agencyName">): string {
  return `/admin/agencies?${new URLSearchParams({ email: application.email, name: application.agencyName, from: application.id }).toString()}#make`;
}
