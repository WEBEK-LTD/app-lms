import "server-only";
import { getStore } from "./data";
import type { DataStore } from "./data/store";
import { appUrl, encryptionKey, isProduction, mailCaptureDir } from "./env";
import { dressMail, yallappBrand } from "./email/premium-mail";
import { brandForRecipient, mailBrandOf, rebrandMail, type ClientBrand } from "./agencies/brand";
import { DEFAULT_CONTACT } from "./contact";
import { allWhatsApp, whatsappLines } from "./contact-lines";
import { writeCaptureFile } from "./capture-file";
import { fromWithName, sendThroughServer, type MailAttachment } from "./email/app-mail";
import { agencyMailTarget } from "./agencies/messaging";
import { platformSetting, resolvedSmtpConfig } from "./settings/platform";

export interface Mail {
  to: string;
  subject: string;
  text: string;
  /** The same message as HTML (templates from the admin, lib/email/send.ts). */
  html?: string;
  /** 71 Files sent with it (a receipt's PDF). */
  attachments?: MailAttachment[];
  /** 114 More headers (a campaign's List-Unsubscribe). */
  headers?: Record<string, string>;
  /** 114 Where replies go. */
  replyTo?: string;
}

/**
 * Sends service email through SMTP. Without SMTP settings the message is
 * printed to the server log in development only; in production it's dropped
 * with a warning that doesn't include the content (it may hold a reset link).
 * Emails from the admin's templates go through `sendTemplate` (lib/email/send.ts),
 * which has already looked for the recipient's agency (`brand`).
 */
export async function sendMail(input: Mail, options: { fromName?: string; brand?: ClientBrand | null } = {}): Promise<void> {
  const store = await getStore();
  const contact = (await platformSetting(store, "contact"))?.value ?? DEFAULT_CONTACT;
  // 92.8 An email to a client of a white-labelled agency (one from Yallapp, not from an app): in the agency's name, logo and colour, its own help.
  const brand = options.fromName ? null : options.brand !== undefined ? options.brand : await brandForRecipient(store, input.to).catch(() => null);
  // 72, 294 The numbers, each with where it's for.
  const numbers = brand ? [brand.supportWhatsapp ? `+${brand.supportWhatsapp}` : null, brand.supportEmail].filter(Boolean).join(" · ") : allWhatsApp(whatsappLines(contact), { inEgypt: "In Egypt", inTurkiye: "In Türkiye", international: "International" });
  // 200 Every email premium: one not dressed yet (Yallapp's own) in Yallapp's logo and colour.
  const filled = {
    ...input,
    text: input.text.replaceAll(WHATSAPP_PLACEHOLDER, numbers),
    html: input.html?.replaceAll(WHATSAPP_PLACEHOLDER, numbers),
  };
  // 297.4 The agency's words and links first: the line an inbox shows under the subject is the text's start, and half a link of ours in it could not be moved any more.
  const mail = brand ? dressMail(rebrandMail(filled, brand, appUrl()), mailBrandOf(brand)) : dressMail(filled, yallappBrand(appUrl()));
  // Its name on the sender, and the answers to its own address.
  const fromName = brand ? brand.name : options.fromName;
  if (brand?.supportEmail && !mail.replyTo) mail.replyTo = brand.supportEmail;
  // 92.10 The agency's own email server first, when it set one; Yallapp's below when it fails.
  if (brand) {
    const agency = await store.getAgency(brand.agencyId);
    const target = agency ? agencyMailTarget(agency, encryptionKey()) : null;
    if (target) {
      try {
        await sendThroughServer({ ...target, replyTo: target.replyTo ?? mail.replyTo ?? null }, { to: mail.to, subject: mail.subject, text: mail.text, html: mail.html, attachments: mail.attachments });
        return;
      } catch (e) {
        console.error(`[mail] the agency's email server didn't send an email: ${(e instanceof Error ? e.message : String(e)).slice(0, 400)} Sending it from Yallapp's server.`);
      }
    }
  }
  const config = await resolvedSmtpConfig(store, encryptionKey());
  if (!config) {
    if (!isProduction() || process.env.YALLAPP_DATA === "memory") {
      const files = mail.attachments?.length ? `[mail] Attached: ${mail.attachments.map((a) => a.filename).join(", ")}\n` : "";
      console.info(`[mail] To: ${mail.to}\n[mail] Subject: ${mail.subject}\n${files}${mail.text}\n`);
      await captureMail(mail);
    } else {
      console.warn(`[mail] SMTP is not configured; an email to ${mail.to} was not sent.`);
      await captureMail(mail);
    }
    return;
  }
  const nodemailer = await import("nodemailer");
  const transport = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: config.user ? { user: config.user, pass: config.pass ?? "" } : undefined,
    requireTLS: !config.secure,
  });
  // 24 Emails to an app's users go out from Yallapp's address with the app's name.
  const from = fromName ? fromWithName(config.from, fromName) : config.from;
  await transport.sendMail({ from, to: mail.to, subject: mail.subject, text: mail.text, html: mail.html, attachments: mail.attachments, headers: mail.headers, replyTo: mail.replyTo });
}

/** 114 Sends many emails through one SMTP connection (an email campaign's batch). */
export interface Mailer {
  send(mail: Mail, options?: { fromName?: string }): Promise<void>;
  close(): void;
}

/**
 * 114 A mailer for a batch: the SMTP settings are read once and a small
 * pool of connections is kept open for the run (sends go out a few at once). Without SMTP it does what sendMail does (the log
 * and the end-to-end folder outside production), but in production it fails
 * each email, so a campaign never counts as sent what went nowhere.
 */
export async function openMailer(store: DataStore): Promise<Mailer> {
  const config = await resolvedSmtpConfig(store, encryptionKey());
  if (!config) {
    const quiet = isProduction() && process.env.YALLAPP_DATA !== "memory" && !mailCaptureDir();
    return {
      async send(mail) {
        if (quiet) throw new Error("SMTP is not configured.");
        if (!isProduction() || process.env.YALLAPP_DATA === "memory") console.info(`[mail] To: ${mail.to}\n[mail] Subject: ${mail.subject}\n`);
        await captureMail(mail);
      },
      close() {},
    };
  }
  const nodemailer = await import("nodemailer");
  const transport = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: config.user ? { user: config.user, pass: config.pass ?? "" } : undefined,
    requireTLS: !config.secure,
    // 114 One pool for the whole run: a few connections, each reused for many emails.
    pool: true,
    maxConnections: 3,
    maxMessages: 200,
  });
  return {
    async send(input, options = {}) {
      const mail = dressMail(input, yallappBrand(appUrl()));
      const from = options.fromName ? fromWithName(config.from, options.fromName) : config.from;
      await transport.sendMail({ from, to: mail.to, subject: mail.subject, text: mail.text, html: mail.html, headers: mail.headers, replyTo: mail.replyTo });
    },
    close() {
      transport.close();
    },
  };
}

/** 19 Whether SMTP is set up (in the admin's Settings or the server's variables). */
export async function smtpConfigured(store: DataStore): Promise<boolean> {
  return (await resolvedSmtpConfig(store, encryptionKey())) !== null;
}

/**
 * 19 Whether service email reaches anyone: through SMTP, or (outside
 * production) the server log. False in production without SMTP, where
 * sendMail drops messages with only a warning.
 */
export async function mailDelivered(store: DataStore): Promise<boolean> {
  // End-to-end runs keep every email in YALLAPP_MAIL_DIR (never on Netlify), so nothing is lost there.
  if (!isProduction() || process.env.YALLAPP_DATA === "memory" || mailCaptureDir()) return true;
  return smtpConfigured(store);
}

/** Replaced by sendMail with the WhatsApp number set in the admin. */
const WHATSAPP_PLACEHOLDER = "{{yallapp-whatsapp}}";

/** End-to-end tests: keeps the email as a file they can read (YALLAPP_MAIL_DIR, never on Netlify). */
async function captureMail(mail: Mail): Promise<void> {
  const dir = mailCaptureDir();
  if (!dir) return;
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.json`;
  // 71 Attachments as base64, so a test can open the file.
  const attachments = mail.attachments?.map((a) => ({ filename: a.filename, contentType: a.contentType, size: a.content.length, base64: a.content.toString("base64") }));
  await writeCaptureFile(dir, name, JSON.stringify({ ...mail, attachments, sentAt: new Date().toISOString() }));
}
