import { newId } from "../../crypto/tokens";
import type { StaffStore } from "../store";
import type { MailFolder, Mailbox, MailMessageHead, MailThread } from "../types";
import { errorOf, openMailbox, type MailDeps } from "./boxes";
import type { IncomingMail, MailConnection } from "./server";
import { messageHash, snippetOf } from "./text";

/**
 * 301 Bringing a mailbox's new email in. A check opens the mailbox, does
 * there what is still to be done (read, archived, deleted), reads what came
 * since the last message it saw, and follows what was read or removed
 * elsewhere (webmail, another program). A mailbox that fails waits longer
 * each time; one whose password is refused three times stops, so its host
 * doesn't lock the address, until the password is changed or "Try again".
 */

/** The first check brings the last days' email, at most so many. */
const FIRST_DAYS = 30;
const FIRST_MOST = 100;
/** Read in one check; more waits for the next, a minute later. */
const BATCH = 15;
const FEW = 5;
/** How far back the server's read marks and removals are followed. */
const FOLLOW = 150;
const EVERY_MS = 50_000;
const BUSY_MS = 60_000;
/** A check is cut after this long, whatever the server does. */
const CHECK_MS = 8_000;
const WAIT_MIN = [1, 2, 5, 10, 30];
export const AUTH_TRIES = 3;
const NEVER = new Date("9999-01-01T00:00:00Z");
/** Our own copy is kept this long; the mail server's stays. */
export const KEEP_DAYS = 90;

export interface NewMail {
  mailbox: Mailbox;
  thread: MailThread;
  message: { id: string; from: { name: string; address: string }; subject: string; snippet: string };
}

export interface CheckReport {
  ok: boolean;
  /** New unread messages, to push; none on the first check. */
  fresh: NewMail[];
  /** More waits on the server. */
  more: boolean;
}

/** Checks one mailbox; null when another check has it. Never throws for the server's sake. */
export async function checkMailbox(deps: MailDeps, id: string): Promise<CheckReport | null> {
  const { staff } = deps;
  if (!(await staff.claimMailbox(id, deps.now(), new Date(deps.now().getTime() + BUSY_MS)))) return null;
  const mailbox = await staff.getMailbox(id);
  if (!mailbox) return null;
  let connection: MailConnection | null = null;
  let cut: NodeJS.Timeout | undefined;
  try {
    connection = await openMailbox(deps, mailbox);
    cut = setTimeout(() => void connection?.close().catch(() => undefined), CHECK_MS);
    const report = await bringIn(deps, mailbox, connection);
    const now = deps.now();
    if (await changedSince(staff, mailbox)) {
      // Another server or account was saved meanwhile: this check's place on the old one means nothing there.
      await staff.updateMailbox(id, { folders: null, uidValidity: null, lastUid: 0, busyUntil: null, nextCheckAt: now });
      return report;
    }
    await staff.updateMailbox(id, { failures: 0, error: null, lastCheckedAt: now, lastOkAt: now, busyUntil: null, nextCheckAt: new Date(now.getTime() + (report.more ? 0 : EVERY_MS)) });
    return report;
  } catch (error) {
    const now = deps.now();
    if (!(error instanceof Error && error.name === "MailServerError")) console.error("[mailboxes]", id, error instanceof Error ? error.message : String(error));
    const said = errorOf(error, now);
    // Changed while it was being checked: the new settings are tried, not blamed.
    if (await changedSince(staff, mailbox)) {
      await staff.updateMailbox(id, { busyUntil: null });
      return { ok: false, fresh: [], more: false };
    }
    const failures = mailbox.failures + 1;
    const stopped = said.kind === "auth" && failures >= AUTH_TRIES;
    const wait = WAIT_MIN[Math.min(failures, WAIT_MIN.length) - 1]!;
    await staff.updateMailbox(id, { failures, error: { ...said, ...(stopped ? { stopped } : {}) }, lastCheckedAt: now, busyUntil: null, nextCheckAt: stopped ? NEVER : new Date(now.getTime() + wait * 60_000) });
    return { ok: false, fresh: [], more: false };
  } finally {
    clearTimeout(cut);
    await connection?.close().catch(() => undefined);
  }
}

async function changedSince(staff: StaffStore, mailbox: Mailbox): Promise<boolean> {
  const latest = await staff.getMailbox(mailbox.id);
  return latest !== null && latest.updatedAt.getTime() !== mailbox.updatedAt.getTime();
}

async function bringIn(deps: MailDeps, mailbox: Mailbox, connection: MailConnection): Promise<CheckReport> {
  const { staff } = deps;
  const folders = mailbox.folders ?? (await connection.folders());
  const changed = new Set<string>();
  await doPending(staff, { ...mailbox, folders }, connection, changed);

  const box = await connection.open("INBOX");
  const first = mailbox.uidValidity !== box.uidValidity;
  let lastUid = mailbox.lastUid;
  if (first) {
    // The server numbered its messages anew: what we have is matched again by its Message-ID.
    const recent = box.exists ? await connection.since(new Date(deps.now().getTime() - FIRST_DAYS * 86_400_000)) : [];
    const from = recent.slice(-FIRST_MOST)[0];
    const newest = box.exists ? ((await connection.after(0)).at(-1) ?? 0) : 0;
    lastUid = from ? from - 1 : newest;
  }
  await staff.updateMailbox(mailbox.id, { folders, uidValidity: box.uidValidity, lastUid });

  if (box.exists && !first) await follow(staff, mailbox.id, box.uidValidity, connection, changed);

  for (const id of changed) await refreshThread(staff, id, folders);

  const waiting = box.exists ? await connection.after(lastUid) : [];
  const batch = waiting.slice(0, BATCH);
  const fresh: NewMail[] = [];
  // A few at a time, each few kept before the next: a slow server still gets further with every check.
  for (let i = 0; i < batch.length; i += FEW) {
    const few = batch.slice(i, i + FEW);
    for (const mail of await connection.read(few)) {
      const kept = await keep(deps, mailbox, box.uidValidity, mail);
      await refreshThread(staff, kept.threadId, folders);
      // What came before the mailbox was added is its past, not news.
      if (!kept.id || mail.seen || mail.at < mailbox.createdAt || mail.from.address.toLowerCase() === mailbox.address) continue;
      const thread = await staff.getThread(kept.threadId);
      if (thread) fresh.push({ mailbox, thread, message: { id: kept.id, from: mail.from, subject: mail.subject, snippet: snippetOf(mail.text) } });
    }
    await staff.updateMailbox(mailbox.id, { lastUid: few.at(-1)! });
  }
  return { ok: true, fresh, more: waiting.length > batch.length };
}

/** Read marks and removals made elsewhere, on the newest messages we have of the inbox. */
async function follow(staff: StaffStore, mailboxId: string, uidValidity: string, connection: MailConnection, changed: Set<string>): Promise<void> {
  const known = (await staff.listOnServer(mailboxId, "INBOX", FOLLOW)).filter((m) => m.uidValidity === uidValidity);
  if (!known.length) return;
  const there = new Map((await connection.flags(Math.min(...known.map((m) => m.uid!)))).map((f) => [f.uid, f.seen]));
  const gone: string[] = [];
  for (const m of known) {
    if (m.pending) continue;
    const seen = there.get(m.uid!);
    if (seen === undefined) gone.push(m.id);
    else if (seen !== m.seen) await staff.updateMessage(m.id, { seen });
    else continue;
    changed.add(m.threadId);
  }
  await staff.deleteMessages(gone);
}

/** Keeps a message once; its conversation is the one of the messages it answers. */
async function keep(deps: MailDeps, mailbox: Mailbox, uidValidity: string, mail: IncomingMail): Promise<{ id: string | null; threadId: string }> {
  const { staff } = deps;
  // Without a Message-ID, its place on the server names it.
  const hash = messageHash(mail.messageId ?? `${mailbox.id}:${uidValidity}:${mail.uid}`);
  const known = await staff.findThread(mailbox.id, [hash]);
  if (known) {
    const mine = (await staff.listMessageHeads(known)).find((m) => m.messageHash === hash);
    // A copy of what we sent ourselves stays the sent one; one we had is where it is now.
    if (mine?.direction === "in") await staff.updateMessage(mine.id, { path: "INBOX", uidValidity, uid: mail.uid, ...(mine.pending ? {} : { seen: mail.seen }) });
    return { id: null, threadId: known };
  }
  let threadId = await staff.findThread(mailbox.id, mail.references.map(messageHash));
  if (!threadId) {
    threadId = newId();
    await staff.createThread({
      id: threadId,
      mailboxId: mailbox.id,
      subject: mail.subject,
      withName: mail.from.name.slice(0, 200),
      withAddress: mail.from.address,
      snippet: snippetOf(mail.text),
      folder: "inbox",
      unread: 0,
      messages: 0,
      attachments: false,
      lastAt: mail.at,
      assignedTo: null,
      answeredBy: null,
      answeredAt: null,
    });
  }
  const id = newId();
  const { uid, seen, messageId, references, ...rest } = mail;
  const created = await staff.createMessage({
    ...rest,
    id,
    mailboxId: mailbox.id,
    threadId,
    direction: "in",
    path: "INBOX",
    uidValidity,
    uid,
    seen,
    messageHash: hash,
    messageId,
    references: references.length ? references : null,
    replyTo: mail.replyTo.length ? mail.replyTo : null,
    pending: null,
    sentBy: null,
    sendKey: null,
    sendState: null,
    createdAt: deps.now(),
  });
  return { id: created ? id : null, threadId };
}

/** Where a message is, what is still to be done on the server included. */
function placeOf(m: MailMessageHead, trash: string | null | undefined): MailFolder {
  if (m.pending?.move) return m.direction === "out" && m.pending.move !== "trash" ? "sent" : m.pending.move;
  if (m.path && m.path === trash) return "trash";
  if (m.direction === "out") return "sent";
  return m.path === "INBOX" ? "inbox" : "archive";
}

/** A conversation's line in the list, from its messages; one left without any is deleted. */
export async function refreshThread(staff: StaffStore, id: string, folders: Mailbox["folders"]): Promise<void> {
  const heads = (await staff.listMessageHeads(id)).filter((m) => m.sendState !== "failed");
  const last = heads.at(-1);
  if (!last) {
    if (!(await staff.listMessageHeads(id)).length) await staff.deleteThread(id);
    return;
  }
  const places = heads.map((m) => placeOf(m, folders?.trash));
  const folder = (["inbox", "archive", "sent", "trash"] as const).find((f) => places.includes(f))!;
  const other = heads.findLast((m) => m.direction === "in");
  const who = other?.from ?? heads[0]!.to[0] ?? { name: "", address: "" };
  await staff.updateThread(id, {
    folder,
    subject: heads[0]!.subject,
    withName: who.name.slice(0, 200),
    withAddress: who.address,
    snippet: snippetOf(last.snippet),
    unread: heads.filter((m) => m.direction === "in" && !m.seen).length,
    messages: heads.length,
    attachments: heads.some((m) => m.attachments.length > 0),
    lastAt: last.at,
  });
}

/** Does on the server what was done here: read marks, then moves. Tried five times, then left as the server has it. */
export async function doPending(staff: StaffStore, mailbox: Pick<Mailbox, "id" | "folders">, connection: MailConnection, changed: Set<string>): Promise<void> {
  const waiting = await staff.listPending(mailbox.id, 50);
  const groups = new Map<string, typeof waiting>();
  for (const m of waiting) {
    if (!m.path || m.uid === null) {
      await staff.updateMessage(m.id, { pending: null });
      changed.add(m.threadId);
      continue;
    }
    const key = JSON.stringify([m.path, m.uidValidity, m.pending!.seen ?? null, m.pending!.move ?? null]);
    groups.set(key, [...(groups.get(key) ?? []), m]);
  }
  let open: { path: string; uidValidity: string } = { path: "", uidValidity: "" };
  for (const group of groups.values()) {
    const { path, uidValidity, pending } = group[0]!;
    try {
      if (open.path !== path) open = { path: path!, uidValidity: (await connection.open(path!)).uidValidity };
      const uids = group.map((m) => m.uid!);
      const same = open.uidValidity === uidValidity;
      if (same && pending!.seen !== undefined) await connection.setSeen(uids, pending!.seen);
      const to = pending!.move === "inbox" ? "INBOX" : pending!.move ? (mailbox.folders?.[pending!.move] ?? null) : null;
      const moved = same && to && to !== path ? await connection.move(uids, to) : null;
      for (const m of group) {
        const went = moved?.uids.get(m.uid!);
        await staff.updateMessage(m.id, {
          pending: null,
          // The server didn't say where it is now: it's in that folder, without a number to act on.
          ...(same && to && to !== path ? { path: to, uidValidity: went ? moved!.uidValidity : null, uid: went ?? null } : {}),
        });
        changed.add(m.threadId);
      }
    } catch (error) {
      for (const m of group) {
        const tries = (m.pending!.tries ?? 0) + 1;
        await staff.updateMessage(m.id, { pending: tries >= 5 ? null : { ...m.pending!, tries } });
        changed.add(m.threadId);
      }
      throw error;
    }
  }
}

/** Checks the mailboxes due, a few at a time, each on its own, within `budgetMs`; what doesn't fit is first the next time. */
export async function runMailboxes(deps: MailDeps, options: { budgetMs: number; atOnce?: number; push?: (fresh: NewMail[]) => Promise<unknown> }): Promise<{ checked: number; failed: number; fresh: number; more: boolean }> {
  const started = Date.now();
  const due = await deps.staff.listDueMailboxes(deps.now(), 200);
  const report = { checked: 0, failed: 0, fresh: 0, more: false };
  const worker = async () => {
    for (let next = due.shift(); next; next = due.shift()) {
      // A check that isn't done in its time is cut by its connection's own limits.
      if (Date.now() - started > options.budgetMs - 3_000 && report.checked > 0) {
        report.more = true;
        return;
      }
      const done = await checkMailbox(deps, next.id);
      if (!done) continue;
      report.checked += 1;
      if (!done.ok) report.failed += 1;
      report.fresh += done.fresh.length;
      report.more ||= done.more;
      if (done.fresh.length) await options.push?.(done.fresh);
    }
  };
  await Promise.all(Array.from({ length: options.atOnce ?? 4 }, worker));
  return report;
}
