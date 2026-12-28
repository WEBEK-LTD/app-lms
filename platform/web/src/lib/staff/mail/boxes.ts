import type { AdminRole } from "../../admin/permissions";
import { decrypt, encrypt } from "../../crypto/encryption";
import { newId } from "../../crypto/tokens";
import { isPrivateAddress, resolveHost } from "../../net/addresses";
import type { StaffStore } from "../store";
import type { Mailbox, MailAddress, MailboxError } from "../types";
import { imapConnector } from "./imap";
import { IMAP_PORTS, MAILBOX_COLOURS, refusesPasswords, SMTP_PORTS } from "./presets";
import { MailServerError, type ConnectMail, type MailTarget } from "./server";
import { smtpChecker, smtpSender, type CheckSmtp, type SendRaw } from "./smtp";
import { oneLine } from "./text";

/** 301 The connected mailboxes: who sees which, adding and changing one, and how its servers are reached. */

export interface MailDeps {
  staff: StaffStore;
  key: Buffer;
  now: () => Date;
  connect?: ConnectMail;
  send?: SendRaw;
  checkSmtp?: CheckSmtp;
  resolve?: (host: string) => Promise<string[]>;
}

/** What the rekey job seals and opens it with too (lib/jobs/rekey.ts). */
export const mailboxContext = (id: string) => `mailbox:${id}`;

export interface Person {
  id: string;
  role: AdminRole;
}

/** A person's own mailbox is theirs alone; a team one is seen by the team's owners and the people chosen for it. */
export function mayRead(person: Person, mailbox: Pick<Mailbox, "id" | "ownerUserId">, people: readonly { mailboxId: string; userId: string }[]): boolean {
  if (mailbox.ownerUserId) return mailbox.ownerUserId === person.id;
  return person.role === "owner" || people.some((p) => p.mailboxId === mailbox.id && p.userId === person.id);
}

/** The mailboxes someone reads, the team's first. */
export async function mailboxesOf(staff: StaffStore, person: Person): Promise<Mailbox[]> {
  const [all, people] = await Promise.all([staff.listMailboxes(), staff.listMailboxPeople()]);
  return all.filter((m) => mayRead(person, m, people)).sort((a, b) => Number(Boolean(a.ownerUserId)) - Number(Boolean(b.ownerUserId)));
}

async function targetOf(deps: MailDeps, side: "imap" | "smtp", host: string, port: number, username: string, password: string): Promise<MailTarget> {
  if (!(side === "imap" ? IMAP_PORTS : SMTP_PORTS).includes(port)) throw new MailServerError("blocked", side, side === "imap" ? "Use port 993 or 143." : "Use port 465 or 587.");
  let addresses: string[] = [];
  let timer: NodeJS.Timeout | undefined;
  try {
    addresses = await Promise.race([(deps.resolve ?? resolveHost)(host), new Promise<string[]>((_, reject) => (timer = setTimeout(() => reject(new Error("dns")), 4_000)))]);
  } catch {
    // Said below.
  } finally {
    clearTimeout(timer);
  }
  if (!addresses.length) throw new MailServerError("dns", side, `We couldn't find the mail server ${host}. Check its name.`);
  if (addresses.some(isPrivateAddress)) throw new MailServerError("blocked", side, `${host} points to a private address, which Yallapp doesn't connect to.`);
  // The address that was checked is the one connected to; an IPv4 one first, which every host can reach.
  return { host, address: addresses.find((a) => !a.includes(":")) ?? addresses[0]!, port, username, password };
}

const passwordOf = (deps: MailDeps, m: Pick<Mailbox, "id" | "passwordEncrypted">) => decrypt(m.passwordEncrypted, deps.key, mailboxContext(m.id));

export async function openMailbox(deps: MailDeps, m: Mailbox) {
  return (deps.connect ?? imapConnector())(await targetOf(deps, "imap", m.imapHost, m.imapPort, m.username, passwordOf(deps, m)));
}

export async function sendFrom(deps: MailDeps, m: Mailbox, to: string[], raw: Buffer): Promise<string[]> {
  return (deps.send ?? smtpSender())(await targetOf(deps, "smtp", m.smtpHost, m.smtpPort, m.username, passwordOf(deps, m)), { from: m.address, to }, raw);
}

export function errorOf(error: unknown, now: Date): MailboxError {
  if (error instanceof MailServerError) return { kind: error.kind, side: error.side, text: error.message, at: now.toISOString() };
  return { kind: "other", side: "imap", text: "The mailbox couldn't be checked. It's tried again by itself.", at: now.toISOString() };
}

/* ------------------------------------------------------------ adding and changing one */

const HOST = /^(?=.{4,253}$)[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/;
const ADDRESS = /^[^\s@<>(),;:"[\]\\]{1,64}@(?=.{4,190}$)[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/i;

export function readAddress(value: unknown): MailAddress | null {
  const raw = typeof value === "string" ? { address: value, name: "" } : ((value ?? {}) as { address?: unknown; name?: unknown });
  const address = typeof raw.address === "string" ? raw.address.trim() : "";
  return ADDRESS.test(address) ? { address, name: oneLine(typeof raw.name === "string" ? raw.name : "", 200) } : null;
}

export interface MailboxInput {
  name: string;
  address: string;
  colour: string;
  signature: string | null;
  imapHost: string;
  imapPort: number;
  smtpHost: string;
  smtpPort: number;
  username: string;
  /** Null: the saved one stays. */
  password: string | null;
}

export type ReadMailbox = { ok: true; value: MailboxInput } | { ok: false; errors: Record<string, string> };

/** The form of a mailbox, from the admin or the app. `before`: the mailbox it changes. */
export function readMailbox(input: Record<string, unknown>, before: Mailbox | null): ReadMailbox {
  const errors: Record<string, string> = {};
  const text = (key: string) => (typeof input[key] === "string" ? (input[key] as string).trim() : "");
  const address = text("address").toLowerCase();
  if (!readAddress(address)) errors.address = "Enter the mailbox's address, like info@example.com.";
  const imapHost = text("imap_host").toLowerCase();
  const smtpHost = text("smtp_host").toLowerCase() || imapHost;
  if (!HOST.test(imapHost)) errors.imap_host = "Enter the incoming server's name, like mail.example.com.";
  else if (refusesPasswords(imapHost)) errors.imap_host = "Microsoft 365 and Outlook.com don't take a password here any more, so this mailbox can't be connected.";
  if (!HOST.test(smtpHost) && (text("smtp_host") || !errors.imap_host)) errors.smtp_host = "Enter the outgoing server's name, like mail.example.com.";
  const imapPort = Number(input.imap_port ?? 993);
  const smtpPort = Number(input.smtp_port ?? 465);
  if (!IMAP_PORTS.includes(imapPort)) errors.imap_port = "Use port 993 or 143.";
  if (!SMTP_PORTS.includes(smtpPort)) errors.smtp_port = "Use port 465 or 587.";
  const username = text("username") || address;
  if (username.length > 254 || /[\p{Cc}]/u.test(username)) errors.username = "Enter the username, usually the whole address.";
  const password = typeof input.password === "string" ? input.password : "";
  const moved = before !== null && (before.imapHost !== imapHost || before.smtpHost !== smtpHost || before.imapPort !== imapPort || before.smtpPort !== smtpPort || before.username !== username);
  if (password.length > 500 || /[\r\n\0]/.test(password)) errors.password = "Enter the mailbox's password.";
  // A saved password is never sent to another server than the one it was typed for.
  else if (!password && (!before || moved)) errors.password = before ? "The server or username changed: type the password again." : "Enter the mailbox's password.";
  const signature = typeof input.signature === "string" ? input.signature.replace(/\r\n/g, "\n").trim() : "";
  if (signature.length > 2_000) errors.signature = "Keep the signature under 2,000 characters.";
  const name = oneLine(text("name"), 80) || address;
  const colour = text("colour").toUpperCase();
  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    value: {
      name,
      address,
      colour: (MAILBOX_COLOURS as readonly string[]).includes(colour) ? colour : (before?.colour ?? MAILBOX_COLOURS[0]),
      signature: signature || null,
      imapHost,
      imapPort,
      smtpHost,
      smtpPort,
      username,
      password: password || null,
    },
  };
}

export interface MailboxTest {
  imap: { ok: boolean; text: string | null; kind: string | null };
  smtp: { ok: boolean; text: string | null; kind: string | null };
}

/** "Test connection": signs in to both servers with what was typed (the saved password when none was), and changes nothing. */
export async function testMailbox(deps: MailDeps, value: MailboxInput, before: Mailbox | null): Promise<MailboxTest> {
  const password = value.password ?? (before ? passwordOf(deps, before) : "");
  const said = async (run: () => Promise<void>) => {
    try {
      await run();
      return { ok: true, text: null, kind: null };
    } catch (error) {
      const e = errorOf(error, deps.now());
      return { ok: false, text: e.text, kind: e.kind };
    }
  };
  const [imap, smtp] = await Promise.all([
    said(async () => {
      const connection = await (deps.connect ?? imapConnector())(await targetOf(deps, "imap", value.imapHost, value.imapPort, value.username, password));
      try {
        await connection.open("INBOX");
      } finally {
        await connection.close();
      }
    }),
    said(async () => (deps.checkSmtp ?? smtpChecker())(await targetOf(deps, "smtp", value.smtpHost, value.smtpPort, value.username, password))),
  ]);
  return { imap, smtp };
}

export async function addMailbox(deps: MailDeps, value: MailboxInput, by: { userId: string; email: string; personal: boolean }): Promise<Mailbox> {
  const now = deps.now();
  const id = newId();
  const { password, ...rest } = value;
  const mailbox: Mailbox = {
    ...rest,
    id,
    ownerUserId: by.personal ? by.userId : null,
    passwordEncrypted: encrypt(password!, deps.key, mailboxContext(id)),
    enabled: true,
    folders: null,
    uidValidity: null,
    lastUid: 0,
    busyUntil: null,
    nextCheckAt: now,
    lastCheckedAt: null,
    lastOkAt: null,
    failures: 0,
    error: null,
    createdBy: by.email,
    createdAt: now,
    updatedAt: now,
  };
  await deps.staff.createMailbox(mailbox);
  return mailbox;
}

export async function changeMailbox(deps: MailDeps, before: Mailbox, value: MailboxInput): Promise<Mailbox> {
  const now = deps.now();
  const { password, ...rest } = value;
  // Another server or account: its folders and message numbers are other ones.
  const other = before.imapHost !== value.imapHost || before.username !== value.username;
  const patch = {
    ...rest,
    ...(password ? { passwordEncrypted: encrypt(password, deps.key, mailboxContext(before.id)) } : {}),
    ...(other ? { folders: null, uidValidity: null, lastUid: 0 } : {}),
    // Tried again at once with what changed.
    failures: 0,
    error: null,
    nextCheckAt: now,
    updatedAt: now,
  };
  await deps.staff.updateMailbox(before.id, patch);
  return { ...before, ...patch };
}
