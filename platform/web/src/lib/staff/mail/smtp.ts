import type { ConnectionOptions } from "node:tls";
import type { MailAddress } from "../types";
import { MailServerError, type MailTarget } from "./server";
import { oneLine } from "./text";

/** 301 Sending from a mailbox through its own SMTP server, always encrypted. */

export interface OutgoingFile {
  name: string;
  type: string;
  content: Buffer;
}

export interface OutgoingMail {
  from: MailAddress;
  to: MailAddress[];
  cc: MailAddress[];
  bcc: MailAddress[];
  subject: string;
  text: string;
  html: string;
  messageId: string;
  inReplyTo: string | null;
  references: string[];
  files: OutgoingFile[];
  at: Date;
}

/** Sends it; the addresses the server refused while it took the email for the others. */
export type SendRaw = (target: MailTarget, envelope: { from: string; to: string[] }, raw: Buffer) => Promise<string[]>;
export type CheckSmtp = (target: MailTarget) => Promise<void>;

/** The whole message as it goes out, and as it's kept in Sent. The hidden recipients aren't written in it. */
export async function rawMail(mail: OutgoingMail): Promise<Buffer> {
  const { default: MailComposer } = await import("nodemailer/lib/mail-composer");
  return new MailComposer({
    from: mail.from,
    to: mail.to,
    cc: mail.cc,
    subject: mail.subject,
    text: mail.text,
    html: mail.html,
    messageId: mail.messageId,
    inReplyTo: mail.inReplyTo ?? undefined,
    references: mail.references.length ? mail.references : undefined,
    date: mail.at,
    attachments: mail.files.map((f) => ({ filename: f.name, contentType: f.type, content: f.content })),
    // Only what is given here: nothing in a message can name a file or an address to read.
    disableFileAccess: true,
    disableUrlAccess: true,
  })
    .compile()
    .build();
}

async function transportTo(target: MailTarget, tls?: ConnectionOptions) {
  const nodemailer = await import("nodemailer");
  return nodemailer.createTransport({
    host: target.address,
    port: target.port,
    secure: target.port === 465,
    requireTLS: target.port !== 465,
    auth: { user: target.username, pass: target.password },
    connectionTimeout: 6_000,
    greetingTimeout: 6_000,
    socketTimeout: 15_000,
    dnsTimeout: 5_000,
    tls: { servername: target.host, minVersion: "TLSv1.2", ...tls },
  });
}

export function smtpSender(tls?: ConnectionOptions): SendRaw {
  return async (target, envelope, raw) => {
    const transport = await transportTo(target, tls);
    try {
      const { rejected } = await transport.sendMail({ envelope, raw });
      if (rejected?.length) console.error("[mailboxes] sent, but not to everyone:", rejected.length, "refused");
      return rejected ?? [];
    } catch (error) {
      const said = explainSmtp(error, target);
      const e = error as SmtpFailure;
      // What the server answered, for us; never who it was for.
      console.error("[mailboxes] not sent:", said.kind, e.command ?? "", withoutAddresses(replyOf(e)));
      throw said;
    } finally {
      transport.close();
    }
  };
}

export function smtpChecker(tls?: ConnectionOptions): CheckSmtp {
  return async (target) => {
    const transport = await transportTo(target, tls);
    try {
      await transport.verify();
    } catch (error) {
      throw explainSmtp(error, target);
    } finally {
      transport.close();
    }
  };
}

interface SmtpFailure {
  code?: string;
  command?: string;
  message?: string;
  response?: string;
  responseCode?: number;
  rejected?: string[];
  rejectedErrors?: SmtpFailure[];
}

/** The server's own short answer, "550 5.1.1 No such user". */
const replyOf = (e: SmtpFailure) => oneLine(e.rejectedErrors?.at(-1)?.response ?? e.response ?? "", 200);
const withoutAddresses = (text: string) => text.replace(/[^\s<>:;,()]+@[^\s<>:;,()]+/g, "…");

export function explainSmtp(error: unknown, target: MailTarget): MailServerError {
  const e = (typeof error === "object" && error !== null ? error : {}) as SmtpFailure;
  const code = e.code ?? "";
  const status = e.responseCode ?? 0;
  const raw = `${code} ${e.message ?? ""}`;
  const at = `${target.host} on port ${target.port}`;
  if (code === "EAUTH" || code === "ENOAUTH" || [530, 534, 535].includes(status)) return new MailServerError("auth", "smtp", "The sending server refused the username or password. Gmail, Yandex and Zoho need an app password here.");
  if (/EDNS|ENOTFOUND|EAI_AGAIN/.test(raw)) return new MailServerError("dns", "smtp", `We couldn't find the sending server ${target.host}. Check its name.`);
  const reply = replyOf(e);
  if (e.rejected?.length && reply) return new MailServerError("sender", "smtp", `The sending server refused ${e.rejected.slice(0, 3).join(", ")}. Check the address. The server said: ${reply}`);
  if ((code === "EENVELOPE" || code === "EMESSAGE" || status >= 400) && reply) return new MailServerError("sender", "smtp", `The sending server didn't accept this email. The server said: ${reply}`);
  if (code === "EENVELOPE" || [550, 551, 552, 553, 554].includes(status)) return new MailServerError("sender", "smtp", "The sending server didn't accept this email: an address may be wrong, or the mailbox may not send now.");
  if (/ECONNREFUSED/.test(raw)) return new MailServerError("refused", "smtp", `The sending server ${at} refused the connection. Check the port.`);
  if (/CERT|SSL|TLS|self[- ]signed|certificate|altname|EPROTO|wrong version/i.test(raw)) return new MailServerError("tls", "smtp", `The secure connection to ${at} failed: its certificate isn't for this name, or it isn't trusted. Use the server name your host gives for email.`);
  if (/TIMEDOUT|timed? ?out|Greeting never/i.test(raw)) return new MailServerError("timeout", "smtp", `The sending server ${at} didn't answer in time.`);
  return new MailServerError("other", "smtp", `The connection to the sending server ${at} broke.`);
}
