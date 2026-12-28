import { recordAudit } from "../../admin/audit";
import { listTeam } from "../../admin/team";
import { DEFAULT_WHATSAPP, whatsappLines } from "../../contact-lines";
import { newId } from "../../crypto/tokens";
import { bodyObject, invalid, notFound, OwnerError, pageJson, paging, rateLimited, type OwnerDeps, type OwnerRequest, type OwnerResult } from "../../owner/http";
import { hitRateLimit, RATE_LIMITS, type RateLimitRule } from "../../rate-limit";
import { platformSetting } from "../../settings/platform";
import { addMailbox, changeMailbox, errorOf, mailboxesOf, mayRead, readAddress, readMailbox, testMailbox, type MailboxTest } from "../mail/boxes";
import { FILES_MAX, keepInSent, markSeen, moveThread, readAttachment, RECIPIENTS_MAX, sendEmail, settleOnServer } from "../mail/conversations";
import { meant } from "../mail/misspelt";
import { MAILBOX_COLOURS, MAILBOX_PRESETS } from "../mail/presets";
import type { OutgoingFile } from "../mail/smtp";
import { checkMailbox, KEEP_DAYS } from "../mail/sync";
import { isRtl, mailDocument, oneLine, safeHtml } from "../mail/text";
import type { MailAddress, MailDraft, MailFolder, Mailbox, MailMessage, MailThread } from "../types";
import type { StaffStore } from "../store";
import { createFileToken, readFileToken } from "../tokens";
import { contextOf } from "./session";
import { allows, done, later, ok, personOf, roleRefuses, type StaffContext } from "./http";

/**
 * 301 The team's email from the phone. Every path starts from the mailboxes
 * the person reads (lib/staff/mail/boxes.ts `mailboxesOf`): another one, or a
 * conversation in it, is 404 as one that isn't there. A mailbox's password
 * goes in and never comes out.
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Mailboxes of their own a person may connect. */
export const PERSONAL_MOST = 5;
const TEAM_MOST = 60;

async function limit(ctx: StaffContext, rule: RateLimitRule) {
  const hit = await hitRateLimit(ctx.deps.store, rule, ctx.user.id, ctx.deps.now);
  if (!hit.allowed) throw rateLimited(hit.retryAfter);
}

const manages = (ctx: StaffContext, m: Mailbox) => (m.ownerUserId ? m.ownerUserId === ctx.user.id : allows(ctx, "mailboxes.manage"));
/** A person's own mailbox is theirs to write from, whatever their role. */
const answers = (ctx: StaffContext, m: Mailbox) => m.ownerUserId === ctx.user.id || allows(ctx, "mail.reply");

const errorJson = (ctx: StaffContext, m: Mailbox) => (m.error ? { kind: m.error.kind, side: m.error.side, text: ctx.k(m.error.text), at: m.error.at, stopped: Boolean(m.error.stopped) } : null);

function boxJson(ctx: StaffContext, m: Mailbox, unread = 0) {
  return {
    id: m.id,
    name: m.name,
    address: m.address,
    colour: m.colour,
    personal: Boolean(m.ownerUserId),
    enabled: m.enabled,
    unread,
    error: errorJson(ctx, m),
    last_ok_at: m.lastOkAt?.toISOString() ?? null,
    can_reply: answers(ctx, m),
    can_manage: manages(ctx, m),
    signature: m.signature,
    folders: { archive: Boolean(m.folders?.archive), trash: Boolean(m.folders?.trash) },
  };
}

export async function listMine(ctx: StaffContext): Promise<OwnerResult> {
  const mine = await mailboxesOf(ctx.staff, personOf(ctx));
  const unread = await ctx.staff.countUnread(mine.map((m) => m.id));
  return ok({
    items: mine.map((m) => boxJson(ctx, m, unread[m.id])),
    can_add_team: allows(ctx, "mailboxes.manage"),
    can_add_personal: mine.filter((m) => m.ownerUserId).length < PERSONAL_MOST,
    keep_days: KEEP_DAYS,
    presets: MAILBOX_PRESETS.map((p) => ({ id: p.id, name: p.name, imap_host: p.imapHost, imap_port: p.imapPort, smtp_host: p.smtpHost, smtp_port: p.smtpPort })),
    colours: MAILBOX_COLOURS,
  });
}

/* ------------------------------------------------------------ connecting them */

/** Every team mailbox with who uses it, the people of the team, and that personal ones exist (never what's in them). */
export async function manageMailboxes(ctx: StaffContext): Promise<OwnerResult> {
  const [all, people, team] = await Promise.all([ctx.staff.listMailboxes(), ctx.staff.listMailboxPeople(), listTeam(ctx.deps.store)]);
  const name = new Map(team.map((t) => [t.userId, t.name]));
  return ok({
    items: all.filter((m) => !m.ownerUserId).map((m) => ({ ...boxJson(ctx, m), people: people.filter((p) => p.mailboxId === m.id && name.has(p.userId)).map((p) => p.userId) })),
    personal: all.filter((m) => m.ownerUserId).map((m) => ({ id: m.id, address: m.address, person: name.get(m.ownerUserId) ?? null })),
    team: team.flatMap((t) => (t.userId ? [{ id: t.userId, name: t.name, email: t.email, role: t.role }] : [])),
  });
}

async function managed(ctx: StaffContext, id: string): Promise<Mailbox> {
  const m = UUID.test(id) ? await ctx.staff.getMailbox(id) : null;
  if (!m) throw notFound();
  if (!manages(ctx, m)) throw m.ownerUserId ? notFound() : roleRefuses();
  return m;
}

function settingsJson(ctx: StaffContext, m: Mailbox) {
  return { ...boxJson(ctx, m), imap_host: m.imapHost, imap_port: m.imapPort, smtp_host: m.smtpHost, smtp_port: m.smtpPort, username: m.username };
}

export async function getMailbox(ctx: StaffContext, params: Record<string, string>): Promise<OwnerResult> {
  return ok(settingsJson(ctx, await managed(ctx, params.mailbox_id!)));
}

/** Signs in to the servers with what was typed, before it's saved. */
export async function testOne(ctx: StaffContext): Promise<OwnerResult> {
  const body = bodyObject(ctx.req.body);
  const before = typeof body.id === "string" ? await managed(ctx, body.id) : null;
  const read = readMailbox(body, before);
  if (!read.ok) throw invalid(read.errors);
  await limit(ctx, RATE_LIMITS.mailboxTest);
  return ok(testJson(ctx, await testMailbox(ctx.mail, read.value, before)));
}

const testJson = (ctx: StaffContext, t: MailboxTest) => ({ imap: { ...t.imap, text: t.imap.text && ctx.k(t.imap.text) }, smtp: { ...t.smtp, text: t.smtp.text && ctx.k(t.smtp.text) } });

const settingsForLog = (m: Mailbox) => ({ name: m.name, address: m.address, imapHost: m.imapHost, imapPort: m.imapPort, smtpHost: m.smtpHost, smtpPort: m.smtpPort, username: m.username, enabled: m.enabled });

export async function createOne(ctx: StaffContext): Promise<OwnerResult> {
  const body = bodyObject(ctx.req.body);
  const personal = body.personal === true;
  if (!personal && !allows(ctx, "mailboxes.manage")) throw roleRefuses();
  const read = readMailbox(body, null);
  if (!read.ok) throw invalid(read.errors);
  const all = await ctx.staff.listMailboxes();
  const same = all.filter((m) => (personal ? m.ownerUserId === ctx.user.id : !m.ownerUserId));
  if (same.some((m) => m.address === read.value.address)) throw invalid({ address: "This mailbox is connected already." });
  if (same.length >= (personal ? PERSONAL_MOST : TEAM_MOST)) throw new OwnerError(409, "too_many", personal ? "You can connect 5 mailboxes of your own." : "No more mailboxes can be connected.");
  await limit(ctx, RATE_LIMITS.mailboxTest);
  const test = await testMailbox(ctx.mail, read.value, null);
  if (!test.imap.ok || !test.smtp.ok) return { status: 422, body: { code: "mailbox_refused", message: ctx.k((test.imap.text ?? test.smtp.text)!), test: testJson(ctx, test) } };
  const made = await addMailbox(ctx.mail, read.value, { userId: ctx.user.id, email: ctx.user.email, personal });
  // A personal one is in the log too, by its address only.
  await recordAudit({ actor: ctx.user, action: "mailbox.add", target: { type: "mailbox", id: made.id }, summary: `Connected ${personal ? "a mailbox of their own" : "the team mailbox"} ${made.address}`, ...(personal ? {} : { after: settingsForLog(made) }) }, { store: ctx.deps.store, now: ctx.deps.now });
  if (!personal && Array.isArray(body.people)) await savePeople(ctx, made, body.people);
  await later(ctx, async () => void (await checkMailbox(ctx.mail, made.id)));
  return { status: 201, body: settingsJson(ctx, made) };
}

export async function changeOne(ctx: StaffContext, params: Record<string, string>): Promise<OwnerResult> {
  const before = await managed(ctx, params.mailbox_id!);
  const body = bodyObject(ctx.req.body);
  let after = before;
  if (Object.keys(body).some((k) => k !== "enabled")) {
    const read = readMailbox({ name: before.name, address: before.address, colour: before.colour, signature: before.signature ?? "", imap_host: before.imapHost, imap_port: before.imapPort, smtp_host: before.smtpHost, smtp_port: before.smtpPort, username: before.username, ...body }, before);
    if (!read.ok) throw invalid(read.errors);
    const servers = read.value.password !== null;
    if (servers) {
      await limit(ctx, RATE_LIMITS.mailboxTest);
      const test = await testMailbox(ctx.mail, read.value, before);
      if (!test.imap.ok || !test.smtp.ok) return { status: 422, body: { code: "mailbox_refused", message: ctx.k((test.imap.text ?? test.smtp.text)!), test: testJson(ctx, test) } };
    }
    after = await changeMailbox(ctx.mail, before, read.value);
  }
  if (typeof body.enabled === "boolean" && body.enabled !== before.enabled) {
    const patch = { enabled: body.enabled, ...(body.enabled ? { nextCheckAt: ctx.deps.now, failures: 0, error: null } : {}), updatedAt: ctx.deps.now };
    await ctx.staff.updateMailbox(before.id, patch);
    after = { ...after, ...patch };
  }
  await recordAudit(
    { actor: ctx.user, action: "mailbox.edit", target: { type: "mailbox", id: before.id }, summary: `Changed the mailbox ${after.address}${body.password ? " (a new password)" : ""}`, ...(before.ownerUserId ? {} : { before: settingsForLog(before), after: settingsForLog(after) }) },
    { store: ctx.deps.store, now: ctx.deps.now },
  );
  return ok(settingsJson(ctx, after));
}

async function savePeople(ctx: StaffContext, m: Mailbox, wanted: unknown[]): Promise<void> {
  const team = await listTeam(ctx.deps.store);
  const chosen = team.filter((t) => t.userId && wanted.includes(t.userId));
  const before = (await ctx.staff.listMailboxPeople()).filter((p) => p.mailboxId === m.id).map((p) => team.find((t) => t.userId === p.userId)?.email ?? "someone who left");
  await ctx.staff.setMailboxPeople(m.id, chosen.map((t) => t.userId!));
  await recordAudit({ actor: ctx.user, action: "mailbox.people", target: { type: "mailbox", id: m.id }, summary: `Who uses ${m.address}: ${chosen.map((t) => t.email).join(", ") || "the owners only"}`, before: { people: before }, after: { people: chosen.map((t) => t.email) } }, { store: ctx.deps.store, now: ctx.deps.now });
}

export async function setPeople(ctx: StaffContext, params: Record<string, string>): Promise<OwnerResult> {
  const m = await managed(ctx, params.mailbox_id!);
  const people = bodyObject(ctx.req.body).people;
  if (m.ownerUserId || !Array.isArray(people) || people.length > 200) throw invalid({ people: "The request isn't valid." });
  await savePeople(ctx, m, people);
  return manageMailboxes(ctx);
}

/** The team's owners may remove a personal mailbox too (someone's, connected to the company's app), without reading it. */
export async function removeOne(ctx: StaffContext, params: Record<string, string>): Promise<OwnerResult> {
  const m = UUID.test(params.mailbox_id!) ? await ctx.staff.getMailbox(params.mailbox_id!) : null;
  if (!m || (!manages(ctx, m) && !allows(ctx, "mailboxes.manage"))) throw notFound();
  await ctx.staff.deleteMailbox(m.id);
  await recordAudit({ actor: ctx.user, action: "mailbox.remove", target: { type: "mailbox", id: m.id }, summary: `Removed the mailbox ${m.address}${m.ownerUserId ? " (a personal one)" : ""}; its email stays on its server` }, { store: ctx.deps.store, now: ctx.deps.now });
  return done;
}

/** Refresh: the person's mailboxes, or one, checked now; at most every 15 seconds each. */
export async function checkNow(ctx: StaffContext): Promise<OwnerResult> {
  const only = bodyObject(ctx.req.body).mailbox_id;
  await limit(ctx, RATE_LIMITS.mailboxCheck);
  const mine = (await mailboxesOf(ctx.staff, personOf(ctx))).filter((m) => m.enabled && (!only || m.id === only));
  const due = mine.filter((m) => only || !m.error?.stopped).filter((m) => !m.lastCheckedAt || only || ctx.deps.now.getTime() - m.lastCheckedAt.getTime() > 15_000);
  // "Try again" on one whose tries stopped.
  await Promise.all(due.slice(0, 8).map((m) => checkMailbox(ctx.mail, m.id)));
  return listMine(ctx);
}

/* ------------------------------------------------------------ reading */

const FOLDERS: readonly MailFolder[] = ["inbox", "archive", "sent", "trash"];

async function teamNames(ctx: StaffContext): Promise<(id: string | null) => { id: string; name: string } | null> {
  const names = new Map((await listTeam(ctx.deps.store)).map((t) => [t.userId, t.name]));
  return (id) => (id ? { id, name: names.get(id) ?? "" } : null);
}

type Who = Awaited<ReturnType<typeof teamNames>>;

const threadJson = (t: MailThread, who: Who) => ({
  id: t.id,
  mailbox_id: t.mailboxId,
  subject: t.subject,
  with: { name: t.withName, address: t.withAddress },
  snippet: t.snippet,
  folder: t.folder,
  unread: t.unread,
  messages: t.messages,
  attachments: t.attachments,
  at: t.lastAt.toISOString(),
  assigned_to: who(t.assignedTo),
  answered_by: who(t.answeredBy),
  answered_at: t.answeredAt?.toISOString() ?? null,
});

export async function listThreads(ctx: StaffContext): Promise<OwnerResult> {
  const query = ctx.req.query;
  const page = paging(query);
  const folder = (query.get("folder") ?? "inbox") as MailFolder;
  if (!FOLDERS.includes(folder)) throw invalid({ folder: "The request isn't valid." });
  const only = query.get("mailbox_id");
  const mine = await mailboxesOf(ctx.staff, personOf(ctx));
  const chosen = only ? mine.filter((m) => m.id === only) : mine;
  if (only && !chosen.length) throw notFound();
  const q = (query.get("q") ?? "").trim().slice(0, 100);
  const { items, total } = await ctx.staff.listThreads({ mailboxIds: chosen.map((m) => m.id), folder, unread: query.get("unread") === "1", ...(query.get("mine") === "1" ? { assignedTo: ctx.user.id } : {}), ...(q ? { q } : {}), offset: page.offset, limit: page.perPage });
  const who = await teamNames(ctx);
  return ok({ ...pageJson(page, total), items: items.map((t) => threadJson(t, who)) });
}

async function threadOf(ctx: StaffContext, id: unknown): Promise<{ thread: MailThread; mailbox: Mailbox }> {
  const thread = typeof id === "string" && UUID.test(id) ? await ctx.staff.getThread(id) : null;
  const mailbox = thread ? await ctx.staff.getMailbox(thread.mailboxId) : null;
  if (!thread || !mailbox || !mayRead(personOf(ctx), mailbox, await ctx.staff.listMailboxPeople())) throw notFound();
  return { thread, mailbox };
}

async function messageOf(ctx: StaffContext, id: unknown): Promise<{ message: MailMessage; mailbox: Mailbox }> {
  const message = typeof id === "string" && UUID.test(id) ? await ctx.staff.getMessage(id) : null;
  if (!message) throw notFound();
  return { message, mailbox: (await threadOf(ctx, message.threadId)).mailbox };
}

const plain = ({ name, address }: MailAddress) => ({ name, address });
/** The copies everyone saw, and the hidden ones apart: an answer to all takes only the first. */
const copiesJson = (cc: MailAddress[]) => ({ cc: cc.filter((a) => !a.hidden).map(plain), bcc: cc.filter((a) => a.hidden).map(plain) });

const draftJson = (d: MailDraft) => ({ id: d.id, mailbox_id: d.mailboxId, thread_id: d.threadId, to: d.to, ...copiesJson(d.cc), subject: d.subject, text: d.text, updated_at: d.updatedAt.toISOString() });

/** Someone counts as writing while their draft changed in the last minutes. */
const WRITING_MS = 10 * 60_000;

async function conversation(ctx: StaffContext, threadId: string): Promise<OwnerResult> {
  const { thread, mailbox } = await threadOf(ctx, threadId);
  const [messages, drafts, who] = await Promise.all([ctx.staff.listMessages(thread.id), ctx.staff.listThreadDrafts(thread.id), teamNames(ctx)]);
  const mine = drafts.find((d) => d.userId === ctx.user.id);
  return ok({
    ...threadJson(thread, who),
    mailbox: boxJson(ctx, mailbox),
    writing: drafts.filter((d) => d.userId !== ctx.user.id && ctx.deps.now.getTime() - d.updatedAt.getTime() < WRITING_MS).map((d) => who(d.userId)),
    draft: mine ? draftJson(mine) : null,
    items: messages.map((m) => ({
      id: m.id,
      direction: m.direction,
      from: m.from,
      to: m.to,
      ...copiesJson(m.cc),
      reply_to: m.replyTo ?? [],
      subject: m.subject,
      text: m.text,
      rtl: isRtl(m.text),
      html: m.html !== null,
      cut: m.cut,
      attachments: m.attachments.map((a) => ({ ...a, available: m.path !== null && m.uid !== null && !a.part.startsWith("sent-") })),
      seen: m.seen,
      sent_by: who(m.sentBy),
      state: m.sendState,
      at: m.at.toISOString(),
    })),
  });
}

export const getThread = (ctx: StaffContext, params: Record<string, string>) => conversation(ctx, params.thread_id!);

export async function readThread(ctx: StaffContext, params: Record<string, string>): Promise<OwnerResult> {
  const { thread, mailbox } = await threadOf(ctx, params.thread_id);
  const seen = bodyObject(ctx.req.body).seen !== false;
  // A viewer changes nothing: what they open stays unread for the others.
  if (!answers(ctx, mailbox)) return done;
  await markSeen(ctx.staff, mailbox, thread.id, seen);
  await later(ctx, () => settleOnServer(ctx.mail, mailbox.id));
  return done;
}

export async function moveOne(ctx: StaffContext, params: Record<string, string>): Promise<OwnerResult> {
  const { thread, mailbox } = await threadOf(ctx, params.thread_id);
  if (!answers(ctx, mailbox)) throw roleRefuses();
  const to = bodyObject(ctx.req.body).to;
  if (to !== "inbox" && to !== "archive" && to !== "trash") throw invalid({ to: "The request isn't valid." });
  if (!(await moveThread(ctx.staff, mailbox, thread.id, to))) throw new OwnerError(409, "no_folder", "This mailbox has no such folder on its server.");
  await later(ctx, () => settleOnServer(ctx.mail, mailbox.id));
  return done;
}

export async function assignOne(ctx: StaffContext, params: Record<string, string>): Promise<OwnerResult> {
  const { thread, mailbox } = await threadOf(ctx, params.thread_id);
  if (!answers(ctx, mailbox)) throw roleRefuses();
  const id = bodyObject(ctx.req.body).user_id;
  if (id !== null) {
    const person = (await listTeam(ctx.deps.store)).find((t) => t.userId === id);
    // Only someone who reads the mailbox can take it.
    if (!person?.userId || !mayRead({ id: person.userId, role: person.role }, mailbox, await ctx.staff.listMailboxPeople())) throw invalid({ user_id: "This person doesn't use this mailbox." });
  }
  await ctx.staff.updateThread(thread.id, { assignedTo: id as string | null });
  return conversation(ctx, thread.id);
}

/** Who can take a conversation of this mailbox. */
export async function listReaders(ctx: StaffContext, params: Record<string, string>): Promise<OwnerResult> {
  const { mailbox } = await threadOf(ctx, params.thread_id);
  const people = await ctx.staff.listMailboxPeople();
  return ok({ items: (await listTeam(ctx.deps.store)).flatMap((t) => (t.userId && mayRead({ id: t.userId, role: t.role }, mailbox, people) ? [{ id: t.userId, name: t.name }] : [])) });
}

/** The HTML of a message as a page that runs nothing; `images=1` lets its remote pictures load. */
export async function messageHtml(ctx: StaffContext, params: Record<string, string>): Promise<OwnerResult> {
  const { message } = await messageOf(ctx, params.message_id);
  if (message.html === null) throw notFound();
  const images = ctx.req.query.get("images") === "1";
  const safe = safeHtml(message.html, images);
  return ok({ html: mailDocument(safe.html, { images, rtl: isRtl(message.text) }), blocked_images: safe.blockedImages });
}

export async function getAttachment(ctx: StaffContext, params: Record<string, string>): Promise<OwnerResult> {
  const { message, mailbox } = await messageOf(ctx, params.message_id);
  let file: Awaited<ReturnType<typeof readAttachment>>;
  try {
    file = await readAttachment(ctx.mail, mailbox, message, params.part!);
  } catch (error) {
    throw new OwnerError(502, "mail_server", errorOf(error, ctx.deps.now).text);
  }
  if (file === "gone") throw new OwnerError(404, "attachment_gone", "This attachment isn't on the mail server any more.");
  if (file === "too-big") throw new OwnerError(413, "attachment_too_big", "This attachment is too large to open here. Open it in your mailbox's webmail.");
  return { status: 200, file: { name: file.info.name, type: file.info.type, content: file.content } };
}

/** A link the phone's browser opens the attachment with, for 5 minutes. */
export async function attachmentLink(ctx: StaffContext, params: Record<string, string>): Promise<OwnerResult> {
  const { message } = await messageOf(ctx, params.message_id);
  if (!message.attachments.some((a) => a.part === params.part)) throw notFound();
  return ok({ url: `${ctx.deps.baseUrl}/api/owner/v1/staff/file?t=${createFileToken(ctx.device.id, message.id, params.part!, ctx.deps.signingSecret, ctx.deps.now)}` });
}

export async function openFile(deps: OwnerDeps, staff: StaffStore, req: OwnerRequest): Promise<OwnerResult> {
  const link = readFileToken(req.query.get("t"), deps.signingSecret, deps.now);
  if (!link) throw notFound();
  const ctx = await contextOf(deps, staff, req, link.deviceId);
  return getAttachment(ctx, { message_id: link.messageId, part: link.part });
}

/* ------------------------------------------------------------ writing */

function addresses(value: unknown, field: string, errors: Record<string, string>): MailAddress[] {
  if (value === undefined || value === null) return [];
  const list = Array.isArray(value) ? value.map(readAddress) : [null];
  if (list.includes(null)) errors[field] = "Check the addresses: one isn't right.";
  return list.filter((a): a is MailAddress => a !== null);
}

const textOf = (value: unknown) => (typeof value === "string" ? value : "");
const TEXT_LIMIT = 100_000;

function files(value: unknown, errors: Record<string, string>): OutgoingFile[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value) || value.length > 10) {
    errors.files = "Attach up to 10 files.";
    return [];
  }
  const out = value.map((f: { name?: unknown; type?: unknown; content?: unknown }) => {
    const type = textOf(f?.type);
    return { name: oneLine(textOf(f?.name), 150).replace(/[\\/]/g, "-") || "file", type: /^[\w.+-]+\/[\w.+-]+$/.test(type) ? type : "application/octet-stream", content: Buffer.from(textOf(f?.content), "base64") };
  });
  if (out.reduce((n, f) => n + f.content.length, 0) > FILES_MAX) errors.files = "The attachments are too large: 4 MB together at most.";
  return out;
}

export async function sendOne(ctx: StaffContext): Promise<OwnerResult> {
  const body = bodyObject(ctx.req.body);
  const errors: Record<string, string> = {};
  const mine = await mailboxesOf(ctx.staff, personOf(ctx));
  const answered = typeof body.thread_id === "string" ? await threadOf(ctx, body.thread_id) : null;
  // An answer goes out from the mailbox it came to.
  const mailbox = answered?.mailbox ?? mine.find((m) => m.id === body.mailbox_id);
  if (!mailbox) throw notFound();
  if (!answers(ctx, mailbox)) throw roleRefuses();
  if (!mailbox.enabled) throw new OwnerError(409, "mailbox_off", "This mailbox is turned off.");
  const key = body.send_key;
  if (typeof key !== "string" || !UUID.test(key)) throw invalid({ send_key: "The request isn't valid." });
  const to = addresses(body.to, "to", errors);
  const cc = addresses(body.cc, "cc", errors);
  const bcc = addresses(body.bcc, "bcc", errors);
  if (!to.length && !errors.to) errors.to = "Enter who it goes to.";
  if (to.length + cc.length + bcc.length > RECIPIENTS_MAX) errors.to = "Send to 50 addresses at most.";
  const text = textOf(body.text);
  if (text.length > TEXT_LIMIT) errors.text = "The email is too long.";
  if (!text.trim() && !body.forward_of) errors.text = "Write the email first.";
  const attached = files(body.files, errors);
  if (Object.keys(errors).length) throw invalid(errors);
  for (const { address } of [...to, ...cc, ...bcc]) {
    const right = meant(address);
    if (right) throw new OwnerError(400, "address_misspelt", `${address} looks mistyped. Did you mean ${right}?`);
  }

  const messages = answered ? (await ctx.staff.listMessages(answered.thread.id)).filter((m) => m.sendState !== "failed") : [];
  const quoted = answered ? (messages.find((m) => m.id === body.reply_to) ?? messages.findLast((m) => m.direction === "in") ?? messages.at(-1)) : null;
  // Someone else answered since this person opened it: said once, before a second answer goes.
  if (answered && body.force !== true) {
    const seen = new Set(Array.isArray(body.seen_ids) ? body.seen_ids : messages.map((m) => m.id));
    const other = messages.findLast((m) => m.direction === "out" && m.sentBy !== ctx.user.id && !seen.has(m.id));
    if (other) return { status: 409, body: { code: "answered_meanwhile", message: ctx.k("Someone on the team answered this conversation while you were writing."), by: (await teamNames(ctx))(other.sentBy) } };
  }
  const forwarded = typeof body.forward_of === "string" ? await messageOf(ctx, body.forward_of) : null;
  await limit(ctx, RATE_LIMITS.mailboxSend);
  const result = await sendEmail(ctx.mail, mailbox, ctx.user, {
    sendKey: key.toLowerCase(),
    to,
    cc,
    bcc,
    subject: textOf(body.subject) || (quoted?.subject ?? ""),
    text,
    files: attached,
    answers: answered && quoted ? { thread: answered.thread, message: quoted } : null,
    forwards: forwarded ? { ...forwarded, attachments: body.forward_attachments !== false } : null,
    brand: { base: ctx.deps.baseUrl, lines: whatsappLines((await platformSetting(ctx.deps.store, "contact"))?.value ?? { whatsapp: DEFAULT_WHATSAPP }) },
  });
  if (!result.ok) {
    if (result.reason === "server") throw new OwnerError(502, "mail_server", result.error.message);
    throw new OwnerError(409, result.reason === "busy" ? "already_sending" : "attachments", result.text);
  }
  if (typeof body.draft_id === "string") await ctx.staff.deleteDraft(ctx.user.id, body.draft_id);
  // Who sent from a team mailbox is logged, without what it says; a personal one is theirs.
  if (!mailbox.ownerUserId && result.raw) await recordAudit({ actor: ctx.user, action: "mailbox.send", target: { type: "mailbox", id: mailbox.id }, summary: `Sent an email from ${mailbox.address}` }, { store: ctx.deps.store, now: ctx.deps.now });
  if (result.raw) {
    const { raw, message } = result;
    await later(ctx, async () => {
      await keepInSent(ctx.mail, mailbox.id, message.id, raw);
      await settleOnServer(ctx.mail, mailbox.id);
    });
  }
  return ok({ thread_id: result.message.threadId, message_id: result.message.id, refused: result.refused });
}

export async function listDrafts(ctx: StaffContext): Promise<OwnerResult> {
  const mine = new Set((await mailboxesOf(ctx.staff, personOf(ctx))).map((m) => m.id));
  return ok({ items: (await ctx.staff.listDrafts(ctx.user.id)).filter((d) => mine.has(d.mailboxId)).map(draftJson) });
}

export async function saveDraft(ctx: StaffContext, params: Record<string, string>): Promise<OwnerResult> {
  const id = params.draft_id!.toLowerCase();
  if (!UUID.test(id)) throw notFound();
  const body = bodyObject(ctx.req.body);
  const before = await ctx.staff.getDraft(id);
  if (before && before.userId !== ctx.user.id) throw notFound();
  const answered = typeof body.thread_id === "string" ? await threadOf(ctx, body.thread_id) : null;
  const mailbox = answered?.mailbox ?? (await mailboxesOf(ctx.staff, personOf(ctx))).find((m) => m.id === body.mailbox_id);
  if (!mailbox) throw notFound();
  if (!answers(ctx, mailbox)) throw roleRefuses();
  // An address half typed isn't an error in a draft: it's left out.
  const draft: MailDraft = {
    id,
    mailboxId: mailbox.id,
    userId: ctx.user.id,
    threadId: answered?.thread.id ?? null,
    to: addresses(body.to, "to", {}).slice(0, RECIPIENTS_MAX),
    cc: [...addresses(body.cc, "cc", {}), ...addresses(body.bcc, "bcc", {}).map((a) => ({ ...a, hidden: true as const }))].slice(0, RECIPIENTS_MAX),
    subject: oneLine(textOf(body.subject), 500),
    text: textOf(body.text).slice(0, TEXT_LIMIT),
    updatedAt: ctx.deps.now,
  };
  await ctx.staff.saveDraft(draft);
  return ok(draftJson(draft));
}

export async function removeDraft(ctx: StaffContext, params: Record<string, string>): Promise<OwnerResult> {
  if (!(await ctx.staff.deleteDraft(ctx.user.id, params.draft_id!.toLowerCase()))) throw notFound();
  return done;
}

/* ------------------------------------------------------------ ready answers */

export async function listTemplates(ctx: StaffContext): Promise<OwnerResult> {
  return ok({ items: (await ctx.staff.listTemplates()).map((t) => ({ id: t.id, name: t.name, text: t.text })) });
}

export async function saveTemplate(ctx: StaffContext, params: Record<string, string>): Promise<OwnerResult> {
  const id = params.template_id ?? newId();
  if (!UUID.test(id)) throw notFound();
  const body = bodyObject(ctx.req.body);
  const name = oneLine(textOf(body.name), 80);
  const text = textOf(body.text).replace(/\r\n/g, "\n").trim();
  if (!name || !text || text.length > 10_000) throw invalid({ ...(name ? {} : { name: "Give it a name." }), ...(text && text.length <= 10_000 ? {} : { text: "Write its text, up to 10,000 characters." }) });
  const all = await ctx.staff.listTemplates();
  if (params.template_id && !all.some((t) => t.id === id)) throw notFound();
  if (!params.template_id && all.length >= 100) throw new OwnerError(409, "too_many", "There are 100 ready answers already. Remove one first.");
  await ctx.staff.saveTemplate({ id, name, text, updatedBy: ctx.user.email, updatedAt: ctx.deps.now });
  return listTemplates(ctx);
}

export async function removeTemplate(ctx: StaffContext, params: Record<string, string>): Promise<OwnerResult> {
  if (!(await ctx.staff.deleteTemplate(params.template_id!))) throw notFound();
  return done;
}
