import { and, asc, desc, eq, gt, inArray, isNotNull, isNull, like, lt, lte, ne, notExists, or, sql, type SQL } from "drizzle-orm";
import { drizzle, type MySql2Database } from "drizzle-orm/mysql2";
import type mysql from "mysql2/promise";
import type { StaffStore } from ".";
import { isDuplicate } from "../../community/store/db";
import * as schema from "../../db/staff-schema";
import type { Mailbox, MailboxPatch, MailDraft, MailMessage, MailMessageHead, MailMessagePatch, MailTemplate, MailThread, MailThreadPatch, StaffDevice, StaffDevicePatch, ThreadQuery } from "../types";

const { staffDevices: devices, mailboxes: boxes, mailboxPeople: people, mailThreads: threads, mailMessages: mail, mailDrafts: drafts, mailTemplates: templates, staffCursors: cursors } = schema;

const contains = (text: string) => `%${text.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

/** 301 The team's store on MySQL or MariaDB, on the site's one pool (lib/data `retryingPool`). */
export class MysqlStaffStore implements StaffStore {
  private db: MySql2Database<typeof schema>;
  constructor(pool: mysql.Pool) {
    this.db = drizzle({ client: pool, schema, mode: "default" });
  }

  async createDevice(device: StaffDevice) {
    await this.db.insert(devices).values(device);
  }
  async getDevice(by: { id: string } | { refreshHash: string }) {
    const [row] = await this.db.select().from(devices).where("id" in by ? eq(devices.id, by.id) : eq(devices.refreshHash, by.refreshHash)).limit(1);
    return row ?? null;
  }
  async rotateRefresh(id: string, oldHash: string, next: Pick<StaffDevice, "refreshHash" | "refreshExpiresAt" | "lastSeenAt">) {
    const [r] = await this.db.update(devices).set(next).where(and(eq(devices.id, id), eq(devices.refreshHash, oldHash)));
    return r.affectedRows === 1;
  }
  async updateDevice(id: string, patch: StaffDevicePatch) {
    if (Object.keys(patch).length) await this.db.update(devices).set(patch).where(eq(devices.id, id));
  }
  async listDevices(userId: string) {
    return this.db.select().from(devices).where(eq(devices.userId, userId)).orderBy(desc(devices.lastSeenAt), asc(devices.id));
  }
  async listPushDevices(now: Date) {
    return this.db.select().from(devices).where(and(isNotNull(devices.pushToken), gt(devices.refreshExpiresAt, now)));
  }
  async deleteDevice(userId: string, id: string) {
    const [r] = await this.db.delete(devices).where(and(eq(devices.userId, userId), eq(devices.id, id)));
    return r.affectedRows === 1;
  }
  async deleteDevices(userId: string) {
    const [r] = await this.db.delete(devices).where(eq(devices.userId, userId));
    return r.affectedRows;
  }
  async clearPushToken(token: string, exceptUserId: string | null) {
    await this.db
      .update(devices)
      .set({ pushToken: null })
      .where(and(eq(devices.pushToken, token), exceptUserId ? ne(devices.userId, exceptUserId) : undefined));
  }
  async purgeDevices(now: Date) {
    const [r] = await this.db.delete(devices).where(lte(devices.refreshExpiresAt, now));
    return r.affectedRows;
  }

  async createMailbox(mailbox: Mailbox) {
    await this.db.insert(boxes).values(mailbox);
  }
  async getMailbox(id: string) {
    const [row] = await this.db.select().from(boxes).where(eq(boxes.id, id)).limit(1);
    return row ?? null;
  }
  async listMailboxes() {
    return this.db.select().from(boxes).orderBy(asc(boxes.createdAt), asc(boxes.id));
  }
  async updateMailbox(id: string, patch: MailboxPatch) {
    if (Object.keys(patch).length) await this.db.update(boxes).set(patch).where(eq(boxes.id, id));
  }
  async deleteMailbox(id: string) {
    const [r] = await this.db.delete(boxes).where(eq(boxes.id, id));
    return r.affectedRows === 1;
  }
  async claimMailbox(id: string, now: Date, until: Date) {
    const [r] = await this.db
      .update(boxes)
      .set({ busyUntil: until })
      .where(and(eq(boxes.id, id), eq(boxes.enabled, true), or(isNull(boxes.busyUntil), lte(boxes.busyUntil, now))));
    return r.affectedRows === 1;
  }
  async listDueMailboxes(now: Date, limit: number) {
    return this.db
      .select()
      .from(boxes)
      .where(and(eq(boxes.enabled, true), lte(boxes.nextCheckAt, now), or(isNull(boxes.busyUntil), lte(boxes.busyUntil, now))))
      .orderBy(asc(boxes.nextCheckAt))
      .limit(limit);
  }
  async listMailboxPeople() {
    return this.db.select().from(people);
  }
  async setMailboxPeople(mailboxId: string, userIds: string[]) {
    const wanted = [...new Set(userIds)];
    await this.db.transaction(async (tx) => {
      await tx.delete(people).where(eq(people.mailboxId, mailboxId));
      if (wanted.length) await tx.insert(people).values(wanted.map((userId) => ({ mailboxId, userId })));
    });
  }

  async createThread(thread: MailThread) {
    await this.db.insert(threads).values(thread);
  }
  async getThread(id: string) {
    const [row] = await this.db.select().from(threads).where(eq(threads.id, id)).limit(1);
    return row ?? null;
  }
  async updateThread(id: string, patch: MailThreadPatch) {
    if (Object.keys(patch).length) await this.db.update(threads).set(patch).where(eq(threads.id, id));
  }
  async deleteThread(id: string) {
    await this.db.delete(threads).where(eq(threads.id, id));
  }
  async listThreads(query: ThreadQuery) {
    if (!query.mailboxIds.length) return { items: [], total: 0 };
    const where: (SQL | undefined)[] = [inArray(threads.mailboxId, query.mailboxIds), eq(threads.folder, query.folder)];
    if (query.unread) where.push(gt(threads.unread, 0));
    if (query.assignedTo) where.push(eq(threads.assignedTo, query.assignedTo));
    if (query.q) {
      const q = contains(query.q);
      where.push(or(like(threads.subject, q), like(threads.withName, q), like(threads.withAddress, q), inArray(threads.id, this.db.select({ id: mail.threadId }).from(mail).where(and(inArray(mail.mailboxId, query.mailboxIds), like(mail.text, q))))));
    }
    const items = await this.db.select().from(threads).where(and(...where)).orderBy(desc(threads.lastAt), asc(threads.id)).limit(query.limit).offset(query.offset);
    if (items.length < query.limit && (items.length || query.offset === 0)) return { items, total: query.offset + items.length };
    const [n] = await this.db.select({ n: sql<number>`count(*)` }).from(threads).where(and(...where));
    return { items, total: Number(n?.n ?? 0) };
  }
  async countUnread(mailboxIds: string[]) {
    if (!mailboxIds.length) return {};
    const rows = await this.db
      .select({ id: threads.mailboxId, n: sql<number>`count(*)` })
      .from(threads)
      .where(and(inArray(threads.mailboxId, mailboxIds), eq(threads.folder, "inbox"), gt(threads.unread, 0)))
      .groupBy(threads.mailboxId);
    return Object.fromEntries(rows.map((r) => [r.id, Number(r.n)]));
  }

  async createMessage(message: MailMessage) {
    try {
      await this.db.insert(mail).values(message);
      return true;
    } catch (error) {
      if (isDuplicate(error)) return false;
      throw error;
    }
  }
  async getMessage(id: string) {
    const [row] = await this.db.select().from(mail).where(eq(mail.id, id)).limit(1);
    return row ?? null;
  }
  async getMessageBySendKey(sendKey: string) {
    const [row] = await this.db.select().from(mail).where(eq(mail.sendKey, sendKey)).limit(1);
    return row ?? null;
  }
  async updateMessage(id: string, patch: MailMessagePatch) {
    if (Object.keys(patch).length) await this.db.update(mail).set(patch).where(eq(mail.id, id));
  }
  async retrySend(id: string) {
    const [r] = await this.db.update(mail).set({ sendState: "sending" }).where(and(eq(mail.id, id), eq(mail.sendState, "failed")));
    return r.affectedRows === 1;
  }
  async deleteMessages(ids: string[]) {
    if (ids.length) await this.db.delete(mail).where(inArray(mail.id, ids));
  }
  async listMessages(threadId: string) {
    return this.db.select().from(mail).where(eq(mail.threadId, threadId)).orderBy(asc(mail.at), asc(mail.uid), asc(mail.id));
  }
  async listMessageHeads(threadId: string): Promise<MailMessageHead[]> {
    return this.db
      .select({
        id: mail.id,
        mailboxId: mail.mailboxId,
        threadId: mail.threadId,
        direction: mail.direction,
        path: mail.path,
        uidValidity: mail.uidValidity,
        uid: mail.uid,
        messageHash: mail.messageHash,
        from: mail.from,
        to: mail.to,
        subject: mail.subject,
        cut: mail.cut,
        attachments: mail.attachments,
        seen: mail.seen,
        pending: mail.pending,
        sentBy: mail.sentBy,
        sendKey: mail.sendKey,
        sendState: mail.sendState,
        at: mail.at,
        createdAt: mail.createdAt,
        snippet: sql<string>`left(${mail.text}, 600)`,
      })
      .from(mail)
      .where(eq(mail.threadId, threadId))
      .orderBy(asc(mail.at), asc(mail.uid), asc(mail.id));
  }
  async findThread(mailboxId: string, messageHashes: string[]) {
    if (!messageHashes.length) return null;
    const [row] = await this.db
      .select({ id: mail.threadId })
      .from(mail)
      .where(and(eq(mail.mailboxId, mailboxId), inArray(mail.messageHash, messageHashes)))
      .limit(1);
    return row?.id ?? null;
  }
  async listOnServer(mailboxId: string, path: string, limit: number) {
    return this.db
      .select({ id: mail.id, threadId: mail.threadId, uid: mail.uid, uidValidity: mail.uidValidity, seen: mail.seen, pending: mail.pending })
      .from(mail)
      .where(and(eq(mail.mailboxId, mailboxId), eq(mail.path, path), isNotNull(mail.uid)))
      .orderBy(desc(mail.uid))
      .limit(limit);
  }
  async listPending(mailboxId: string, limit: number) {
    return this.db.select().from(mail).where(and(eq(mail.mailboxId, mailboxId), isNotNull(mail.pending))).limit(limit);
  }
  async purgeMail(before: Date, limit: number) {
    const [r] = await this.db.delete(mail).where(lt(mail.at, before)).limit(limit);
    await this.db.delete(threads).where(and(lt(threads.lastAt, before), notExists(this.db.select({ one: sql`1` }).from(mail).where(eq(mail.threadId, threads.id)))));
    return r.affectedRows;
  }

  async saveDraft(draft: MailDraft) {
    const { id: _id, ...rest } = draft;
    await this.db.insert(drafts).values(draft).onDuplicateKeyUpdate({ set: rest });
  }
  async getDraft(id: string) {
    const [row] = await this.db.select().from(drafts).where(eq(drafts.id, id)).limit(1);
    return row ?? null;
  }
  async listDrafts(userId: string) {
    return this.db.select().from(drafts).where(eq(drafts.userId, userId)).orderBy(desc(drafts.updatedAt)).limit(100);
  }
  async listThreadDrafts(threadId: string) {
    return this.db.select().from(drafts).where(eq(drafts.threadId, threadId));
  }
  async deleteDraft(userId: string, id: string) {
    const [r] = await this.db.delete(drafts).where(and(eq(drafts.userId, userId), eq(drafts.id, id)));
    return r.affectedRows === 1;
  }

  async listTemplates() {
    return this.db.select().from(templates).orderBy(asc(templates.name));
  }
  async saveTemplate(template: MailTemplate) {
    const { id: _id, ...rest } = template;
    await this.db.insert(templates).values(template).onDuplicateKeyUpdate({ set: rest });
  }
  async deleteTemplate(id: string) {
    const [r] = await this.db.delete(templates).where(eq(templates.id, id));
    return r.affectedRows === 1;
  }

  async getCursor(key: string) {
    const [row] = await this.db.select().from(cursors).where(eq(cursors.key, key)).limit(1);
    return row?.at ?? null;
  }
  async moveCursor(key: string, from: Date | null, to: Date) {
    if (from) {
      const [r] = await this.db.update(cursors).set({ at: to }).where(and(eq(cursors.key, key), eq(cursors.at, from)));
      return r.affectedRows === 1;
    }
    try {
      await this.db.insert(cursors).values({ key, at: to });
      return true;
    } catch (error) {
      if (isDuplicate(error)) return false;
      throw error;
    }
  }
}
