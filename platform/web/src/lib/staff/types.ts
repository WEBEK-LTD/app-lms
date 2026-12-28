import type { PushProvider } from "../data/types";

/** 301 Yallapp Business for Yallapp's own team: its phones, mailboxes and mail. */

/** What the team's phones are told of; each can be turned off on each phone. */
export const STAFF_PUSH_KINDS = ["mail", "new_client", "payment", "build_failed", "publishing", "alert", "call"] as const;
export type StaffPushKind = (typeof STAFF_PUSH_KINDS)[number];

export interface StaffPushSettings {
  /** Missing kinds are on. */
  kinds: Partial<Record<StaffPushKind, boolean>>;
  /** Mailboxes whose new email doesn't push to this phone. */
  muted: string[];
  /** Nothing is pushed between these times (HH:MM, may run past midnight). */
  quiet: { from: string; to: string } | null;
  timeZone: string | null;
}

export const NO_PUSH_SETTINGS: StaffPushSettings = { kinds: {}, muted: [], quiet: null, timeZone: null };

export interface StaffDevice {
  id: string;
  userId: string;
  name: string;
  platform: "android" | "ios";
  appVersion: string | null;
  language: string | null;
  refreshHash: string;
  refreshExpiresAt: Date;
  sessionVersion: number;
  pushToken: string | null;
  pushProvider: PushProvider;
  push: StaffPushSettings | null;
  createdAt: Date;
  lastSeenAt: Date;
}

export type StaffDevicePatch = Partial<Pick<StaffDevice, "name" | "appVersion" | "language" | "pushToken" | "pushProvider" | "push" | "lastSeenAt">>;

export interface MailAddress {
  name: string;
  address: string;
  /** Among the copies of an email of ours (or a draft): a hidden one (Bcc). Shown to the team as that, never put in an answer. */
  hidden?: true;
}

export interface MailAttachmentInfo {
  /** The part's number in the message, to read it from the server. */
  part: string;
  name: string;
  type: string;
  size: number;
}

/** The server's folders by what they are for; null: it has none. */
export interface MailboxFolders {
  sent: string | null;
  archive: string | null;
  trash: string | null;
}

export type MailErrorKind = "auth" | "dns" | "refused" | "timeout" | "tls" | "blocked" | "sender" | "other";

export interface MailboxError {
  kind: MailErrorKind;
  /** Which server said so. */
  side: "imap" | "smtp";
  /** In plain English, never with the password. */
  text: string;
  at: string;
  /** The tries stopped (the password was refused several times): it waits for a new password or "Try again". */
  stopped?: boolean;
}

export type MailFolder = "inbox" | "archive" | "sent" | "trash";

/** Still to be done on the mail server. */
export interface MailPending {
  seen?: boolean;
  move?: "inbox" | "archive" | "trash";
  tries?: number;
}

export interface Mailbox {
  id: string;
  /** A person's own mailbox, seen by them alone; null: the team's. */
  ownerUserId: string | null;
  name: string;
  address: string;
  colour: string;
  signature: string | null;
  imapHost: string;
  imapPort: number;
  smtpHost: string;
  smtpPort: number;
  username: string;
  passwordEncrypted: string;
  enabled: boolean;
  folders: MailboxFolders | null;
  uidValidity: string | null;
  lastUid: number;
  busyUntil: Date | null;
  nextCheckAt: Date;
  lastCheckedAt: Date | null;
  lastOkAt: Date | null;
  failures: number;
  error: MailboxError | null;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export type MailboxPatch = Partial<Omit<Mailbox, "id" | "ownerUserId" | "createdBy" | "createdAt">>;

export interface MailThread {
  id: string;
  mailboxId: string;
  subject: string;
  withName: string;
  withAddress: string;
  snippet: string;
  folder: MailFolder;
  unread: number;
  messages: number;
  attachments: boolean;
  lastAt: Date;
  assignedTo: string | null;
  answeredBy: string | null;
  answeredAt: Date | null;
}

export type MailThreadPatch = Partial<Omit<MailThread, "id" | "mailboxId">>;

export interface MailMessage {
  id: string;
  mailboxId: string;
  threadId: string;
  direction: "in" | "out";
  path: string | null;
  uidValidity: string | null;
  uid: number | null;
  messageHash: string;
  messageId: string | null;
  references: string[] | null;
  from: MailAddress;
  to: MailAddress[];
  cc: MailAddress[];
  replyTo: MailAddress[] | null;
  subject: string;
  text: string;
  html: string | null;
  cut: boolean;
  attachments: MailAttachmentInfo[];
  seen: boolean;
  pending: MailPending | null;
  sentBy: string | null;
  sendKey: string | null;
  sendState: "sending" | "sent" | "failed" | null;
  at: Date;
  createdAt: Date;
}

export type MailMessagePatch = Partial<Pick<MailMessage, "path" | "uidValidity" | "uid" | "seen" | "pending" | "sendState" | "threadId">>;

/** A message without its bodies, to keep a conversation's line right and to match the server's list. */
export type MailMessageHead = Omit<MailMessage, "text" | "html" | "cc" | "references" | "replyTo" | "messageId"> & { snippet: string };

export interface MailDraft {
  id: string;
  mailboxId: string;
  userId: string;
  threadId: string | null;
  to: MailAddress[];
  cc: MailAddress[];
  subject: string;
  text: string;
  updatedAt: Date;
}

export interface MailTemplate {
  id: string;
  name: string;
  text: string;
  updatedBy: string;
  updatedAt: Date;
}

export interface ThreadQuery {
  mailboxIds: string[];
  folder: MailFolder;
  unread?: boolean;
  assignedTo?: string;
  q?: string;
  offset: number;
  limit: number;
}
