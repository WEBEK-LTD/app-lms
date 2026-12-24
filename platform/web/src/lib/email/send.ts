import "server-only";
import { accountCountry } from "../account/country";
import { DEFAULT_CONTACT } from "../contact";
import { allWhatsApp, whatsappLines } from "../contact-lines";
import { messagesFor } from "@/i18n";
import { getStore } from "../data";
import type { DataStore } from "../data/store";
import type { App, ContactSetting } from "../data/types";
import { appUrl, encryptionKey } from "../env";
import { mailDelivered, sendMail } from "../mail";
import { platformSetting } from "../settings/platform";
import { appMailTarget, mailerWithFallback, recordOwnMailFailure, sendThroughServer, type MailAttachment, type MailMessage } from "./app-mail";
import { appLogoUrl } from "../assets";
import { agencyMailWords, brandForRecipient, clientOfRecipient, type ClientBrand } from "../agencies/brand";
import { agencyMailTarget, agencyThenPlatformMailer, messagingAgency } from "../agencies/messaging";
import { dressMail } from "./premium-mail";
import { emailTemplate, renderTemplate, type EmailTemplateKey, type RenderedEmail, type TemplateText, type TemplateValue } from "./templates";
import { localizedDefault } from "./templates-lang";
import { langOf, type Lang } from "@/i18n/config";
import { relocalizeDate } from "@/i18n/format";

/** 56 The language of Yallapp's emails to this person: the one they chose for the dashboard, else English. */
export function emailLangOf(user: { language?: string | null }): Lang {
  return langOf(user.language);
}

/**
 * The template as the team saved it in the admin, or its default. Read from the database each time, so a save applies at once.
 * 56 Unedited emails to clients have Arabic and Turkish defaults (templates-lang.ts); an edit is one English text for every language.
 */
export async function templateText(store: DataStore, key: EmailTemplateKey, lang: Lang = "en"): Promise<TemplateText & { edited: boolean; lang: Lang }> {
  const definition = emailTemplate(key)!;
  const saved = await store.getEmailTemplate(key);
  if (saved) return { subject: saved.subject, body: saved.body, edited: true, lang: "en" };
  const localized = localizedDefault(key, lang);
  return localized ? { ...localized, edited: false, lang } : { subject: definition.subject, body: definition.body, edited: false, lang: "en" };
}

/**
 * Renders the template with these values (and Yallapp's contact details) without sending it.
 * 56 In Arabic or Turkish, a date written the English way ("31 Mar 2027") is written in that language.
 * 292.9 With `brand` (a white-labelled agency's client), the agency's signature and contact details in place of ours.
 * 294.10 With the recipient's `country`, its own number of ours before the others.
 */
export async function renderEmail(
  store: DataStore,
  key: EmailTemplateKey,
  values: Record<string, TemplateValue>,
  text?: TemplateText,
  lang: Lang = "en",
  brand: ClientBrand | null = null,
  country: string | null = null,
): Promise<RenderedEmail> {
  const contact = (await platformSetting(store, "contact"))?.value ?? DEFAULT_CONTACT;
  const chosen = text ? { ...text, lang } : await templateText(store, key, lang);
  const local = Object.fromEntries(Object.entries(values).map(([name, value]) => [name, typeof value === "string" ? relocalizeDate(chosen.lang, value) : value]));
  const agency = brand ? agencyMailWords(chosen.body, brand, chosen.lang) : null;
  return renderTemplate({ ...chosen, ...(agency ? { body: agency.body } : {}) }, { ...contactValues(contact, chosen.lang, country), ...agency?.values, ...local }, chosen.lang);
}

/** 72, 294 Yallapp's contact details for an email in this language: the WhatsApp numbers, each with where it's for, 294.10 the one of the recipient's country first. */
export function contactValues(contact: ContactSetting, lang: Lang, country: string | null = null): Record<string, string> {
  const lines = whatsappLines(contact);
  return {
    yallapp_whatsapp: allWhatsApp(lines, messagesFor(lang).common, lang, country),
    yallapp_whatsapp_egypt: lines.egypt.display,
    yallapp_whatsapp_turkiye: lines.turkiye.display,
    yallapp_whatsapp_international: lines.international.display,
    yallapp_email: contact.email,
  };
}

/**
 * Sends one of the platform's emails with its stored template. 24 With `app`,
 * the email goes to one of that app's users: through the app's own email
 * server when its owner set one (Yallapp's server steps in once when it
 * fails), else from Yallapp's address with the app's name. Emails to owners
 * and the team leave `app` out. 297.4 `brand` is for one about someone else's
 * account (an invitation to a client's team): that account's agency.
 */
export async function sendTemplate(
  key: EmailTemplateKey,
  to: string,
  values: Record<string, TemplateValue>,
  options: { app?: App; lang?: Lang; attachments?: MailAttachment[]; brand?: ClientBrand | null } = {},
): Promise<RenderedEmail> {
  const store = await getStore();
  const client = options.app ? null : await clientOfRecipient(store, to).catch(() => null);
  // 292.9 A white-labelled agency's client: the agency's signature and help here; its name, logo and colour in sendMail.
  const brand = options.app ? null : (options.brand ?? (await brandForRecipient(store, to, client).catch(() => null)));
  const email = await renderEmail(store, key, values, undefined, options.lang, brand, accountCountry(client));
  // 71 A receipt's PDF goes with the payment emails.
  const attachments = options.attachments?.length ? { attachments: options.attachments } : {};
  if (options.app) await sendAppMail(store, options.app, { to, ...email, ...attachments });
  else await sendMail({ to, ...email, ...attachments }, { brand });
  return email;
}

/** 24 Whether an email to this app's users can go out: through its own server, or Yallapp's (lib/mail.ts mailDelivered). */
export async function appMailDelivered(store: DataStore, app: Pick<App, "id" | "hostedSettings">): Promise<boolean> {
  return appMailTarget(app, encryptionKey()) !== null || (await mailDelivered(store));
}

/** 24 An email to one of the app's users (see sendTemplate). */
export async function sendAppMail(store: DataStore, app: App, input: MailMessage): Promise<void> {
  // 200 Every email premium: a template's plain words in the app's logo and colour.
  const message = dressMail(input, { name: app.appName?.trim() || "—", logoUrl: appLogoUrl(app), colour: app.primaryColor });
  const target = appMailTarget(app, encryptionKey());
  // Without the app's own server, Yallapp's sends (or, outside production, logs) it as before.
  const yallapp = !target || (await mailDelivered(store)) ? (m: MailMessage) => sendMail(m, { fromName: app.appName?.trim() || undefined }) : null;
  // 92.10 After the app's own server: its agency's (white label on), then Yallapp's.
  const agency = await messagingAgency(store, app.clientId);
  const agencyTarget = agency ? agencyMailTarget(agency, encryptionKey()) : null;
  // From the agency's address, in the app's name: the app's users know the app, not the agency.
  const viaAgency = agencyTarget ? { ...agencyTarget, from: { name: app.appName?.trim() || agencyTarget.from.name, address: agencyTarget.from.address } } : null;
  const platform = agencyThenPlatformMailer(viaAgency ? (m) => sendThroughServer(viaAgency, m) : null, yallapp);
  const now = new Date();
  const mailer = mailerWithFallback(target ? (m) => sendThroughServer(target, m) : null, platform, (reason) =>
    recordOwnMailFailure({ store, now, baseUrl: appUrl(), mail: (key, to, values, options) => sendTemplate(key, to, values, options) }, app.id, reason),
  );
  await mailer!(message);
}
