import type {
  Mailbox,
  MailboxPatch,
  MailDraft,
  MailMessage,
  MailMessageHead,
  MailMessagePatch,
  MailTemplate,
  MailThread,
  MailThreadPatch,
  StaffDevice,
  StaffDevicePatch,
  ThreadQuery,
} from "../types";

/** 301 What the team's side of Yallapp Business keeps: in memory for tests and local runs (memory.ts), MySQL otherwise (mysql.ts). */
export interface StaffStore {
  createDevice(device: StaffDevice): Promise<void>;
  getDevice(by: { id: string } | { refreshHash: string }): Promise<StaffDevice | null>;
  /** Replaces the refresh token only while it is still `oldHash`: of two renewals at once, one wins. */
  rotateRefresh(id: string, oldHash: string, next: Pick<StaffDevice, "refreshHash" | "refreshExpiresAt" | "lastSeenAt">): Promise<boolean>;
  updateDevice(id: string, patch: StaffDevicePatch): Promise<void>;
  /** A person's phones, the one used last first. */
  listDevices(userId: string): Promise<StaffDevice[]>;
  /** Every phone with a push token whose session hasn't ended. */
  listPushDevices(now: Date): Promise<StaffDevice[]>;
  deleteDevice(userId: string, id: string): Promise<boolean>;
  deleteDevices(userId: string): Promise<number>;
  /** Forgets a push token, except on one person's phones. */
  clearPushToken(token: string, exceptUserId: string | null): Promise<void>;
  purgeDevices(now: Date): Promise<number>;

  createMailbox(mailbox: Mailbox): Promise<void>;
  getMailbox(id: string): Promise<Mailbox | null>;
  listMailboxes(): Promise<Mailbox[]>;
  updateMailbox(id: string, patch: MailboxPatch): Promise<void>;
  deleteMailbox(id: string): Promise<boolean>;
  /** Takes the mailbox for a check until `until`; false when another check has it, or it's off. */
  claimMailbox(id: string, now: Date, until: Date): Promise<boolean>;
  listDueMailboxes(now: Date, limit: number): Promise<Mailbox[]>;
  /** Who uses each team mailbox. */
  listMailboxPeople(): Promise<{ mailboxId: string; userId: string }[]>;
  setMailboxPeople(mailboxId: string, userIds: string[]): Promise<void>;

  createThread(thread: MailThread): Promise<void>;
  getThread(id: string): Promise<MailThread | null>;
  updateThread(id: string, patch: MailThreadPatch): Promise<void>;
  deleteThread(id: string): Promise<void>;
  listThreads(query: ThreadQuery): Promise<{ items: MailThread[]; total: number }>;
  /** Unread conversations in the inbox, by mailbox. */
  countUnread(mailboxIds: string[]): Promise<Record<string, number>>;

  /** False when the mailbox has this message already. */
  createMessage(message: MailMessage): Promise<boolean>;
  getMessage(id: string): Promise<MailMessage | null>;
  getMessageBySendKey(sendKey: string): Promise<MailMessage | null>;
  updateMessage(id: string, patch: MailMessagePatch): Promise<void>;
  /** Takes a failed send to try it again; false when another press has it. */
  retrySend(id: string): Promise<boolean>;
  deleteMessages(ids: string[]): Promise<void>;
  /** A conversation's messages, oldest first. */
  listMessages(threadId: string): Promise<MailMessage[]>;
  listMessageHeads(threadId: string): Promise<MailMessageHead[]>;
  /** The conversation any of these messages is in. */
  findThread(mailboxId: string, messageHashes: string[]): Promise<string | null>;
  /** What we have of a folder of the server, the newest first. */
  listOnServer(mailboxId: string, path: string, limit: number): Promise<Pick<MailMessage, "id" | "threadId" | "uid" | "uidValidity" | "seen" | "pending">[]>;
  listPending(mailboxId: string, limit: number): Promise<MailMessage[]>;
  /** Deletes messages older than `before`, then the conversations left empty; returns how many messages. */
  purgeMail(before: Date, limit: number): Promise<number>;

  saveDraft(draft: MailDraft): Promise<void>;
  getDraft(id: string): Promise<MailDraft | null>;
  listDrafts(userId: string): Promise<MailDraft[]>;
  listThreadDrafts(threadId: string): Promise<MailDraft[]>;
  deleteDraft(userId: string, id: string): Promise<boolean>;

  listTemplates(): Promise<MailTemplate[]>;
  saveTemplate(template: MailTemplate): Promise<void>;
  deleteTemplate(id: string): Promise<boolean>;

  getCursor(key: string): Promise<Date | null>;
  /** Moves a cursor on only from where it was: of two runs at once, one goes on. */
  moveCursor(key: string, from: Date | null, to: Date): Promise<boolean>;
}
