import { newId } from "../../crypto/tokens";
import type { StaffStore } from "../store";
import type { MailAddress, MailAttachmentInfo, Mailbox, MailMessage, MailPending, MailThread } from "../types";
import { openMailbox, sendFrom, type MailDeps } from "./boxes";
import { brandedMail, isYallappAddress, type TeamMailLook } from "./branded";
import { MailServerError, type MailConnection } from "./server";
import { rawMail, type OutgoingFile } from "./smtp";
import { doPending, refreshThread } from "./sync";
import { escapeHtml, isRtl, messageHash, oneLine } from "./text";

/** 301 What the team does with a conversation: read, archive, delete, answer. Done here at once, and on the mail server right after. */

/** Files of one email, together: what one request to the site can carry. */
export const FILES_MAX = 4_000_000;
/** An attachment opened from the phone: what one answer of the site can carry. */
export const PART_MAX = 4_400_000;
export const RECIPIENTS_MAX = 50;

/** Marks for the server on a conversation's messages, then the list's line. */
async function mark(staff: StaffStore, mailbox: Mailbox, threadId: string, change: (m: Pick<MailMessage, "id" | "direction" | "seen">) => MailPending | null): Promise<void> {
  for (const m of await staff.listMessageHeads(threadId)) {
    const wanted = change(m);
    if (!wanted) continue;
    const { tries: _tries, ...before } = m.pending ?? {};
    // A message whose number on the server isn't known can only change here.
    const pending = m.uid === null ? null : { ...before, ...wanted };
    const to = wanted.move === "inbox" ? "INBOX" : wanted.move ? (mailbox.folders?.[wanted.move] ?? null) : null;
    await staff.updateMessage(m.id, { ...(wanted.seen !== undefined ? { seen: wanted.seen } : {}), ...(m.uid === null && to ? { path: to } : {}), pending });
  }
  await refreshThread(staff, threadId, mailbox.folders);
}

export async function markSeen(staff: StaffStore, mailbox: Mailbox, threadId: string, seen: boolean): Promise<void> {
  // "Unread" is about the last one that came, as mail programs do.
  const last = (await staff.listMessageHeads(threadId)).findLast((m) => m.direction === "in");
  await mark(staff, mailbox, threadId, (m) => (m.direction === "in" && m.seen !== seen && (seen || m.id === last?.id) ? { seen } : null));
}

/** False when the mailbox has no such folder on its server. */
export async function moveThread(staff: StaffStore, mailbox: Mailbox, threadId: string, to: "inbox" | "archive" | "trash"): Promise<boolean> {
  if (to !== "inbox" && !mailbox.folders?.[to]) return false;
  // What we sent stays in Sent, and goes with a conversation that is deleted.
  await mark(staff, mailbox, threadId, (m) => (m.direction === "out" && to !== "trash" ? null : { move: to }));
  return true;
}

/** Does the waiting marks on the server now; what fails waits for the minute's check. */
export async function settleOnServer(deps: MailDeps, mailboxId: string): Promise<void> {
  const now = deps.now();
  if (!(await deps.staff.claimMailbox(mailboxId, now, new Date(now.getTime() + 30_000)))) return;
  let connection: MailConnection | null = null;
  try {
    const mailbox = await deps.staff.getMailbox(mailboxId);
    if (!mailbox || mailbox.error?.stopped) return;
    connection = await openMailbox(deps, mailbox);
    const changed = new Set<string>();
    await doPending(deps.staff, mailbox, connection, changed);
    for (const id of changed) await refreshThread(deps.staff, id, mailbox.folders);
  } catch (error) {
    if (!(error instanceof MailServerError)) console.error("[mailboxes] marks", error instanceof Error ? error.message : String(error));
  } finally {
    await connection?.close().catch(() => undefined);
    await deps.staff.updateMailbox(mailboxId, { busyUntil: null });
  }
}

export async function readAttachment(deps: MailDeps, mailbox: Mailbox, message: MailMessage, part: string): Promise<{ info: MailAttachmentInfo; content: Buffer } | "gone" | "too-big"> {
  const info = message.attachments.find((a) => a.part === part);
  if (!info || !message.path || message.uid === null) return "gone";
  const connection = await openMailbox(deps, mailbox);
  try {
    if ((await connection.open(message.path)).uidValidity !== message.uidValidity) return "gone";
    const content = await connection.part(message.uid, part, PART_MAX + 1);
    if (!content) return "gone";
    return content.length > PART_MAX ? "too-big" : { info, content };
  } finally {
    await connection.close();
  }
}

/* ------------------------------------------------------------ writing */

export interface SendInput {
  sendKey: string;
  to: MailAddress[];
  cc: MailAddress[];
  bcc: MailAddress[];
  subject: string;
  text: string;
  files: OutgoingFile[];
  /** The conversation it answers, with the message it quotes. */
  answers: { thread: MailThread; message: MailMessage } | null;
  /** The message it forwards, with its attachments. */
  forwards: { message: MailMessage; mailbox: Mailbox; attachments: boolean } | null;
  /** 301.12 Yallapp's look, for a mailbox at Yallapp's own address; without it the email is plain. */
  brand?: TeamMailLook | null;
}

export type SendResult = { ok: true; message: MailMessage; raw: Buffer | null; refused: string[] } | { ok: false; reason: "busy" | "files" | "attachment"; text: string } | { ok: false; reason: "server"; error: MailServerError };

const paragraphs = (text: string) => escapeHtml(text).replace(/\n/g, "<br>");

const when = (at: Date) => `${at.toISOString().slice(0, 16).replace("T", " ")} UTC`;
const nameOf = (a: MailAddress) => (a.name ? `${a.name} <${a.address}>` : a.address);

/** The body as it goes out: what was written, the signature, and the message it answers or forwards. */
export function composeBody(input: Pick<SendInput, "text"> & { signature: string | null; quote: MailMessage | null; forward: MailMessage | null; look?: { from: string; subject: string; brand: TeamMailLook } | null }): { own: string; text: string; html: string } {
  const own = [input.text.replace(/\r\n/g, "\n").trimEnd(), ...(input.signature ? [`-- \n${input.signature}`] : [])].join("\n\n");
  const dir = isRtl(input.text || input.signature || "") ? "rtl" : "ltr";
  const about = input.quote ?? input.forward;
  let tail = "";
  let tailHtml = "";
  if (about) {
    const old = about.text.slice(0, 60_000);
    const head = input.forward
      ? ["---------- Forwarded message ----------", `From: ${nameOf(about.from)}`, `Date: ${when(about.at)}`, `Subject: ${about.subject}`, `To: ${about.to.map(nameOf).join(", ")}`]
      : [`On ${when(about.at)}, ${nameOf(about.from)} wrote:`];
    tail = `\n\n${head.join("\n")}\n${input.forward ? `\n${old}` : old.split("\n").map((l) => `> ${l}`).join("\n")}`;
    const oldDir = isRtl(old) ? "rtl" : "ltr";
    tailHtml = `<br><div dir="ltr">${head.map(escapeHtml).join("<br>")}</div><blockquote dir="${oldDir}" style="margin:8px 0 0;padding:0 12px;border-left:3px solid #d9d6e4">${paragraphs(old)}</blockquote>`;
  }
  // 301.12 Yallapp's own mailboxes write in Yallapp's look.
  const html = input.look
    ? brandedMail(input.look.brand, { subject: input.look.subject, text: input.text.replace(/\r\n/g, "\n"), signature: input.signature, address: input.look.from, quoted: tailHtml.replace(/^<br>/, ""), heading: !about })
    : `<div dir="${dir}">${paragraphs(own)}</div>${tailHtml}`;
  return { own, text: own + tail, html };
}

export async function sendEmail(deps: MailDeps, mailbox: Mailbox, person: { id: string }, input: SendInput): Promise<SendResult> {
  const { staff } = deps;
  // Pressed twice, or sent again by a phone that lost the answer: it goes once.
  const before = await staff.getMessageBySendKey(input.sendKey);
  if (before) {
    if (before.sentBy !== person.id || before.mailboxId !== mailbox.id) return { ok: false, reason: "busy", text: "This email was sent already." };
    if (before.sendState === "sent") return { ok: true, message: before, raw: null, refused: [] };
    if (!(await staff.retrySend(before.id))) return { ok: false, reason: "busy", text: "This email is being sent. Look in Sent before you send it again." };
    await staff.deleteMessages([before.id]);
  }
  const files = [...input.files];
  if (input.forwards?.attachments) {
    for (const info of input.forwards.message.attachments) {
      let got: Awaited<ReturnType<typeof readAttachment>>;
      try {
        got = await readAttachment(deps, input.forwards.mailbox, input.forwards.message, info.part);
      } catch (error) {
        if (error instanceof MailServerError) return { ok: false, reason: "server", error };
        throw error;
      }
      if (typeof got === "string") return { ok: false, reason: "attachment", text: `"${info.name}" couldn't be read from the mail server. Send without the attachments, or attach it yourself.` };
      files.push({ name: info.name, type: info.type, content: got.content });
      if (files.reduce((n, f) => n + f.content.length, 0) > FILES_MAX * 2) return { ok: false, reason: "files", text: "The attachments are too large together. Send without them." };
    }
  }
  const now = deps.now();
  const quoted = input.answers?.message ?? null;
  const messageId = `<${newId()}@${mailbox.address.split("@")[1]}>`;
  const references = quoted ? [...(quoted.references ?? []), ...(quoted.messageId ? [quoted.messageId] : [])].slice(-20) : [];
  const from = { name: mailbox.name === mailbox.address ? "" : mailbox.name, address: mailbox.address };
  const subject = oneLine(input.subject, 500);
  const look = input.brand && isYallappAddress(mailbox.address) ? { from: mailbox.address, subject, brand: input.brand } : null;
  const body = composeBody({ text: input.text, signature: mailbox.signature, quote: quoted, forward: input.forwards?.message ?? null, look });

  let threadId = input.answers?.thread.id;
  if (!threadId) {
    threadId = newId();
    const first = input.to[0]!;
    await staff.createThread({ id: threadId, mailboxId: mailbox.id, subject, withName: first.name, withAddress: first.address, snippet: "", folder: "sent", unread: 0, messages: 0, attachments: false, lastAt: now, assignedTo: null, answeredBy: null, answeredAt: null });
  }
  const message: MailMessage = {
    id: newId(),
    mailboxId: mailbox.id,
    threadId,
    direction: "out",
    path: null,
    uidValidity: null,
    uid: null,
    messageHash: messageHash(messageId),
    messageId,
    references: references.length ? references : null,
    from,
    to: input.to,
    cc: [...input.cc, ...input.bcc.map((a) => ({ ...a, hidden: true as const }))],
    replyTo: null,
    subject,
    text: body.own,
    html: null,
    cut: false,
    attachments: files.map((f, i) => ({ part: `sent-${i + 1}`, name: f.name, type: f.type, size: f.content.length })),
    seen: true,
    pending: null,
    sentBy: person.id,
    sendKey: input.sendKey,
    sendState: "sending",
    at: now,
    createdAt: now,
  };
  if (!(await staff.createMessage(message))) return { ok: false, reason: "busy", text: "This email is being sent. Look in Sent before you send it again." };
  const raw = await rawMail({ from, to: input.to, cc: input.cc, bcc: input.bcc, subject, text: body.text, html: body.html, messageId, inReplyTo: quoted?.messageId ?? null, references, files, at: now });
  let refused: string[];
  try {
    refused = await sendFrom(deps, mailbox, [...new Set([...input.to, ...input.cc, ...input.bcc].map((a) => a.address))], raw);
  } catch (error) {
    await staff.updateMessage(message.id, { sendState: "failed" });
    // A new conversation that never went out isn't kept.
    if (!input.answers) await staff.deleteThread(threadId);
    else await refreshThread(staff, threadId, mailbox.folders);
    if (error instanceof MailServerError) return { ok: false, reason: "server", error };
    throw error;
  }
  await staff.updateMessage(message.id, { sendState: "sent" });
  if (input.answers) {
    await staff.updateThread(threadId, { answeredBy: person.id, answeredAt: now });
    await markSeen(staff, mailbox, threadId, true);
  } else {
    await refreshThread(staff, threadId, mailbox.folders);
  }
  return { ok: true, message: { ...message, sendState: "sent" }, raw, refused };
}

/** Puts a copy in the server's Sent folder, as mail programs do; Gmail keeps its own. */
export async function keepInSent(deps: MailDeps, mailboxId: string, messageId: string, raw: Buffer): Promise<void> {
  const mailbox = await deps.staff.getMailbox(mailboxId);
  if (!mailbox || /(^|\.)(gmail|googlemail)\.com$/i.test(mailbox.smtpHost)) return;
  let connection: MailConnection | null = null;
  try {
    connection = await openMailbox(deps, mailbox);
    const sent = mailbox.folders?.sent ?? (await connection.folders()).sent;
    if (!sent) return;
    const at = await connection.append(sent, raw);
    await deps.staff.updateMessage(messageId, { path: sent, uidValidity: at?.uidValidity ?? null, uid: at?.uid ?? null });
  } catch (error) {
    console.error("[mailboxes] the copy in Sent wasn't kept", error instanceof Error ? error.message : String(error));
  } finally {
    await connection?.close().catch(() => undefined);
  }
}
