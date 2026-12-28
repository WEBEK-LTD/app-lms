import type { StaffStore } from ".";
import type { Mailbox, MailboxPatch, MailDraft, MailMessage, MailMessageHead, MailMessagePatch, MailTemplate, MailThread, MailThreadPatch, StaffDevice, StaffDevicePatch, ThreadQuery } from "../types";

const clone = <T>(value: T): T => structuredClone(value);
const time = (d: Date | null) => d?.getTime() ?? 0;

export function headOf(m: MailMessage): MailMessageHead {
  const { text, html: _html, cc: _cc, references: _references, replyTo: _replyTo, messageId: _messageId, ...rest } = m;
  return { ...rest, snippet: text.slice(0, 600) };
}

/** 301 The team's store in memory: tests and local runs. */
export class MemoryStaffStore implements StaffStore {
  private devices = new Map<string, StaffDevice>();
  private boxes = new Map<string, Mailbox>();
  private people: { mailboxId: string; userId: string }[] = [];
  private threads = new Map<string, MailThread>();
  private mail = new Map<string, MailMessage>();
  private drafts = new Map<string, MailDraft>();
  private templates = new Map<string, MailTemplate>();
  private cursors = new Map<string, Date>();

  async createDevice(device: StaffDevice) {
    this.devices.set(device.id, clone(device));
  }
  async getDevice(by: { id: string } | { refreshHash: string }) {
    const found = "id" in by ? this.devices.get(by.id) : [...this.devices.values()].find((d) => d.refreshHash === by.refreshHash);
    return found ? clone(found) : null;
  }
  async rotateRefresh(id: string, oldHash: string, next: Pick<StaffDevice, "refreshHash" | "refreshExpiresAt" | "lastSeenAt">) {
    const device = this.devices.get(id);
    if (!device || device.refreshHash !== oldHash) return false;
    Object.assign(device, clone(next));
    return true;
  }
  async updateDevice(id: string, patch: StaffDevicePatch) {
    const device = this.devices.get(id);
    if (device) Object.assign(device, clone(patch));
  }
  async listDevices(userId: string) {
    return [...this.devices.values()].filter((d) => d.userId === userId).sort((a, b) => time(b.lastSeenAt) - time(a.lastSeenAt)).map(clone);
  }
  async listPushDevices(now: Date) {
    return [...this.devices.values()].filter((d) => d.pushToken && d.refreshExpiresAt > now).map(clone);
  }
  async deleteDevice(userId: string, id: string) {
    return this.devices.get(id)?.userId === userId && this.devices.delete(id);
  }
  async deleteDevices(userId: string) {
    let n = 0;
    for (const d of [...this.devices.values()]) if (d.userId === userId && this.devices.delete(d.id)) n += 1;
    return n;
  }
  async clearPushToken(token: string, exceptUserId: string | null) {
    for (const d of this.devices.values()) if (d.pushToken === token && d.userId !== exceptUserId) d.pushToken = null;
  }
  async purgeDevices(now: Date) {
    let n = 0;
    for (const d of [...this.devices.values()]) if (d.refreshExpiresAt <= now && this.devices.delete(d.id)) n += 1;
    return n;
  }

  async createMailbox(mailbox: Mailbox) {
    this.boxes.set(mailbox.id, clone(mailbox));
  }
  async getMailbox(id: string) {
    const found = this.boxes.get(id);
    return found ? clone(found) : null;
  }
  async listMailboxes() {
    return [...this.boxes.values()].sort((a, b) => time(a.createdAt) - time(b.createdAt) || a.id.localeCompare(b.id)).map(clone);
  }
  async updateMailbox(id: string, patch: MailboxPatch) {
    const found = this.boxes.get(id);
    if (found) Object.assign(found, clone(patch));
  }
  async deleteMailbox(id: string) {
    this.people = this.people.filter((p) => p.mailboxId !== id);
    for (const t of [...this.threads.values()]) if (t.mailboxId === id) await this.deleteThread(t.id);
    for (const d of [...this.drafts.values()]) if (d.mailboxId === id) this.drafts.delete(d.id);
    return this.boxes.delete(id);
  }
  async claimMailbox(id: string, now: Date, until: Date) {
    const found = this.boxes.get(id);
    if (!found?.enabled || (found.busyUntil && found.busyUntil > now)) return false;
    found.busyUntil = new Date(until);
    return true;
  }
  async listDueMailboxes(now: Date, limit: number) {
    return (await this.listMailboxes())
      .filter((m) => m.enabled && m.nextCheckAt <= now && (!m.busyUntil || m.busyUntil <= now))
      .sort((a, b) => time(a.nextCheckAt) - time(b.nextCheckAt))
      .slice(0, limit);
  }
  async listMailboxPeople() {
    return clone(this.people);
  }
  async setMailboxPeople(mailboxId: string, userIds: string[]) {
    this.people = [...this.people.filter((p) => p.mailboxId !== mailboxId), ...[...new Set(userIds)].map((userId) => ({ mailboxId, userId }))];
  }

  async createThread(thread: MailThread) {
    this.threads.set(thread.id, clone(thread));
  }
  async getThread(id: string) {
    const found = this.threads.get(id);
    return found ? clone(found) : null;
  }
  async updateThread(id: string, patch: MailThreadPatch) {
    const found = this.threads.get(id);
    if (found) Object.assign(found, clone(patch));
  }
  async deleteThread(id: string) {
    for (const m of [...this.mail.values()]) if (m.threadId === id) this.mail.delete(m.id);
    for (const d of [...this.drafts.values()]) if (d.threadId === id) this.drafts.delete(d.id);
    this.threads.delete(id);
  }
  async listThreads(query: ThreadQuery) {
    const q = query.q?.toLowerCase();
    const all = [...this.threads.values()]
      .filter((t) => query.mailboxIds.includes(t.mailboxId) && t.folder === query.folder)
      .filter((t) => !query.unread || t.unread > 0)
      .filter((t) => !query.assignedTo || t.assignedTo === query.assignedTo)
      .filter((t) => !q || `${t.subject}\n${t.withName}\n${t.withAddress}`.toLowerCase().includes(q) || [...this.mail.values()].some((m) => m.threadId === t.id && m.text.toLowerCase().includes(q)))
      .sort((a, b) => time(b.lastAt) - time(a.lastAt) || a.id.localeCompare(b.id));
    return { items: all.slice(query.offset, query.offset + query.limit).map(clone), total: all.length };
  }
  async countUnread(mailboxIds: string[]) {
    const out: Record<string, number> = {};
    for (const t of this.threads.values()) if (t.folder === "inbox" && t.unread > 0 && mailboxIds.includes(t.mailboxId)) out[t.mailboxId] = (out[t.mailboxId] ?? 0) + 1;
    return out;
  }

  async createMessage(message: MailMessage) {
    for (const m of this.mail.values()) {
      if (m.mailboxId === message.mailboxId && m.messageHash === message.messageHash) return false;
      if (message.sendKey && m.sendKey === message.sendKey) return false;
    }
    this.mail.set(message.id, clone(message));
    return true;
  }
  async getMessage(id: string) {
    const found = this.mail.get(id);
    return found ? clone(found) : null;
  }
  async getMessageBySendKey(sendKey: string) {
    const found = [...this.mail.values()].find((m) => m.sendKey === sendKey);
    return found ? clone(found) : null;
  }
  async updateMessage(id: string, patch: MailMessagePatch) {
    const found = this.mail.get(id);
    if (found) Object.assign(found, clone(patch));
  }
  async retrySend(id: string) {
    const found = this.mail.get(id);
    if (found?.sendState !== "failed") return false;
    found.sendState = "sending";
    return true;
  }
  async deleteMessages(ids: string[]) {
    for (const id of ids) this.mail.delete(id);
  }
  async listMessages(threadId: string) {
    return [...this.mail.values()].filter((m) => m.threadId === threadId).sort((a, b) => time(a.at) - time(b.at) || (a.uid ?? 0) - (b.uid ?? 0) || a.id.localeCompare(b.id)).map(clone);
  }
  async listMessageHeads(threadId: string) {
    return (await this.listMessages(threadId)).map(headOf);
  }
  async findThread(mailboxId: string, messageHashes: string[]) {
    return [...this.mail.values()].find((m) => m.mailboxId === mailboxId && messageHashes.includes(m.messageHash))?.threadId ?? null;
  }
  async listOnServer(mailboxId: string, path: string, limit: number) {
    return [...this.mail.values()]
      .filter((m) => m.mailboxId === mailboxId && m.path === path && m.uid !== null)
      .sort((a, b) => b.uid! - a.uid!)
      .slice(0, limit)
      .map(({ id, threadId, uid, uidValidity, seen, pending }) => clone({ id, threadId, uid, uidValidity, seen, pending }));
  }
  async listPending(mailboxId: string, limit: number) {
    return [...this.mail.values()].filter((m) => m.mailboxId === mailboxId && m.pending).slice(0, limit).map(clone);
  }
  async purgeMail(before: Date, limit: number) {
    const old = [...this.mail.values()].filter((m) => m.at < before).slice(0, limit);
    for (const m of old) this.mail.delete(m.id);
    for (const t of [...this.threads.values()]) if (t.lastAt < before && ![...this.mail.values()].some((m) => m.threadId === t.id)) await this.deleteThread(t.id);
    return old.length;
  }

  async saveDraft(draft: MailDraft) {
    this.drafts.set(draft.id, clone(draft));
  }
  async getDraft(id: string) {
    const found = this.drafts.get(id);
    return found ? clone(found) : null;
  }
  async listDrafts(userId: string) {
    return [...this.drafts.values()].filter((d) => d.userId === userId).sort((a, b) => time(b.updatedAt) - time(a.updatedAt)).map(clone);
  }
  async listThreadDrafts(threadId: string) {
    return [...this.drafts.values()].filter((d) => d.threadId === threadId).map(clone);
  }
  async deleteDraft(userId: string, id: string) {
    return this.drafts.get(id)?.userId === userId && this.drafts.delete(id);
  }

  async listTemplates() {
    return [...this.templates.values()].sort((a, b) => a.name.localeCompare(b.name)).map(clone);
  }
  async saveTemplate(template: MailTemplate) {
    this.templates.set(template.id, clone(template));
  }
  async deleteTemplate(id: string) {
    return this.templates.delete(id);
  }

  async getCursor(key: string) {
    return this.cursors.get(key) ?? null;
  }
  async moveCursor(key: string, from: Date | null, to: Date) {
    if (time(this.cursors.get(key) ?? null) !== time(from)) return false;
    this.cursors.set(key, to);
    return true;
  }
}
