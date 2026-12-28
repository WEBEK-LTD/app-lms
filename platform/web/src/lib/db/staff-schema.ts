import { boolean, customType, datetime, index, int, mediumtext, mysqlTable, primaryKey, text, uniqueIndex, varchar } from "drizzle-orm/mysql-core";
import type { PushProvider } from "../data/types";
import type { MailAddress, MailAttachmentInfo, MailboxError, MailboxFolders, MailPending, StaffPushSettings } from "../staff/types";
import { users } from "./schema";

/**
 * 301 Yallapp Business for Yallapp's own team: the team's signed-in phones,
 * the mailboxes connected to it, and the mail of the last 90 days (headers
 * and text; attachments stay on the mail server). Times are UTC with
 * milliseconds; ids are UUIDs.
 */

const jsonText = <T>(name: string) =>
  customType<{ data: T; driverData: string }>({
    dataType: () => "longtext",
    toDriver: (value) => JSON.stringify(value),
    fromDriver: (value) => JSON.parse(value) as T,
  })(name);

const id = (name: string) => varchar(name, { length: 36 });
const time = (name: string) => datetime(name, { mode: "date", fsp: 3 });

/** A team member's phone, as `owner_devices` for owners: a table of its own, so one's token never opens the other's paths. */
export const staffDevices = mysqlTable(
  "staff_devices",
  {
    id: id("id").primaryKey(),
    userId: id("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 100 }).notNull(),
    platform: varchar("platform", { length: 8 }).notNull().$type<"android" | "ios">(),
    appVersion: varchar("app_version", { length: 20 }),
    language: varchar("language", { length: 8 }),
    refreshHash: varchar("refresh_hash", { length: 64 }).notNull(),
    refreshExpiresAt: time("refresh_expires_at").notNull(),
    sessionVersion: int("session_version").notNull(),
    pushToken: varchar("push_token", { length: 512 }),
    pushProvider: varchar("push_provider", { length: 4 }).notNull().default("fcm").$type<PushProvider>(),
    push: jsonText<StaffPushSettings>("push_settings"),
    createdAt: time("created_at").notNull(),
    lastSeenAt: time("last_seen_at").notNull(),
  },
  (t) => [
    uniqueIndex("staff_devices_refresh_unique").on(t.refreshHash),
    index("staff_devices_user_idx").on(t.userId, t.lastSeenAt),
    index("staff_devices_push_idx").on(t.pushToken),
  ],
);

/** A connected mailbox. `owner_user_id`: a person's own, seen by them alone; null: the team's. */
export const mailboxes = mysqlTable(
  "mailboxes",
  {
    id: id("id").primaryKey(),
    ownerUserId: id("owner_user_id").references(() => users.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 80 }).notNull(),
    address: varchar("address", { length: 254 }).notNull(),
    colour: varchar("colour", { length: 7 }).notNull(),
    signature: text("signature"),
    imapHost: varchar("imap_host", { length: 253 }).notNull(),
    imapPort: int("imap_port").notNull(),
    smtpHost: varchar("smtp_host", { length: 253 }).notNull(),
    smtpPort: int("smtp_port").notNull(),
    username: varchar("username", { length: 254 }).notNull(),
    /** AES-256-GCM, context `mailbox:<id>`. */
    passwordEncrypted: text("password_encrypted").notNull(),
    enabled: boolean("enabled").notNull().default(true),
    /** The server's folders by what they are for, found at the first connection. */
    folders: jsonText<MailboxFolders>("folders"),
    /** The inbox's UIDVALIDITY and the last UID read; a new UIDVALIDITY starts again. */
    uidValidity: varchar("uid_validity", { length: 20 }),
    lastUid: int("last_uid", { unsigned: true }).notNull().default(0),
    /** A check runs until then: another one leaves the mailbox alone. */
    busyUntil: time("busy_until"),
    nextCheckAt: time("next_check_at").notNull(),
    lastCheckedAt: time("last_checked_at"),
    lastOkAt: time("last_ok_at"),
    failures: int("failures").notNull().default(0),
    error: jsonText<MailboxError>("error"),
    createdBy: varchar("created_by", { length: 191 }).notNull(),
    createdAt: time("created_at").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("mailboxes_due_idx").on(t.enabled, t.nextCheckAt), index("mailboxes_owner_idx").on(t.ownerUserId)],
);

/** Who of the team uses a team mailbox (the team's owners use every one). */
export const mailboxPeople = mysqlTable(
  "mailbox_people",
  {
    mailboxId: id("mailbox_id")
      .notNull()
      .references(() => mailboxes.id, { onDelete: "cascade" }),
    userId: id("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.mailboxId, t.userId] }), index("mailbox_people_user_idx").on(t.userId)],
);

/** A conversation in one mailbox. */
export const mailThreads = mysqlTable(
  "mailbox_threads",
  {
    id: id("id").primaryKey(),
    mailboxId: id("mailbox_id")
      .notNull()
      .references(() => mailboxes.id, { onDelete: "cascade" }),
    subject: varchar("subject", { length: 500 }).notNull(),
    /** Who it's with, for the list. */
    withName: varchar("with_name", { length: 200 }).notNull(),
    withAddress: varchar("with_address", { length: 254 }).notNull(),
    snippet: varchar("snippet", { length: 300 }).notNull(),
    folder: varchar("folder", { length: 8 }).notNull().$type<"inbox" | "archive" | "sent" | "trash">(),
    unread: int("unread").notNull().default(0),
    messages: int("messages").notNull().default(0),
    attachments: boolean("attachments").notNull().default(false),
    lastAt: time("last_at").notNull(),
    assignedTo: id("assigned_to").references(() => users.id, { onDelete: "set null" }),
    answeredBy: id("answered_by").references(() => users.id, { onDelete: "set null" }),
    answeredAt: time("answered_at"),
  },
  (t) => [
    index("mailbox_threads_list_idx").on(t.mailboxId, t.folder, t.lastAt),
    index("mailbox_threads_unread_idx").on(t.mailboxId, t.folder, t.unread),
  ],
);

export const mailMessages = mysqlTable(
  "mailbox_messages",
  {
    id: id("id").primaryKey(),
    mailboxId: id("mailbox_id")
      .notNull()
      .references(() => mailboxes.id, { onDelete: "cascade" }),
    threadId: id("thread_id")
      .notNull()
      .references(() => mailThreads.id, { onDelete: "cascade" }),
    direction: varchar("direction", { length: 3 }).notNull().$type<"in" | "out">(),
    /** Where it is on the server: the folder, its UIDVALIDITY and the UID; null once it can't be told (moved by the server without saying where). */
    path: varchar("path", { length: 255 }),
    uidValidity: varchar("uid_validity", { length: 20 }),
    uid: int("uid", { unsigned: true }),
    /** SHA-256 of the Message-ID, for threads and against duplicates. */
    messageHash: varchar("message_hash", { length: 64 }).notNull(),
    messageId: varchar("message_id", { length: 998 }),
    references: jsonText<string[]>("reference_ids"),
    from: jsonText<MailAddress>("from_address").notNull(),
    to: jsonText<MailAddress[]>("to_addresses").notNull(),
    cc: jsonText<MailAddress[]>("cc_addresses").notNull(),
    replyTo: jsonText<MailAddress[]>("reply_to"),
    subject: varchar("subject", { length: 500 }).notNull(),
    text: mediumtext("body_text").notNull(),
    html: mediumtext("body_html"),
    /** The text was longer than what we keep. */
    cut: boolean("cut").notNull().default(false),
    attachments: jsonText<MailAttachmentInfo[]>("attachments").notNull(),
    seen: boolean("seen").notNull(),
    /** Still to be done on the server: marked read, moved. */
    pending: jsonText<MailPending>("pending"),
    /** Who of the team sent it from here. */
    sentBy: id("sent_by").references(() => users.id, { onDelete: "set null" }),
    /** The app's own id for one press of Send: pressed twice, it goes once. */
    sendKey: varchar("send_key", { length: 36 }),
    sendState: varchar("send_state", { length: 8 }).$type<"sending" | "sent" | "failed">(),
    at: time("at").notNull(),
    createdAt: time("created_at").notNull(),
  },
  (t) => [
    uniqueIndex("mailbox_messages_once").on(t.mailboxId, t.messageHash),
    uniqueIndex("mailbox_messages_send_once").on(t.sendKey),
    index("mailbox_messages_thread_idx").on(t.threadId, t.at),
    index("mailbox_messages_uid_idx").on(t.mailboxId, t.path, t.uid),
    index("mailbox_messages_old_idx").on(t.at),
  ],
);

/** Something being written: one per person and conversation, or a new email. */
export const mailDrafts = mysqlTable(
  "mailbox_drafts",
  {
    id: id("id").primaryKey(),
    mailboxId: id("mailbox_id")
      .notNull()
      .references(() => mailboxes.id, { onDelete: "cascade" }),
    userId: id("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    threadId: id("thread_id").references(() => mailThreads.id, { onDelete: "cascade" }),
    to: jsonText<MailAddress[]>("to_addresses").notNull(),
    cc: jsonText<MailAddress[]>("cc_addresses").notNull(),
    subject: varchar("subject", { length: 500 }).notNull(),
    text: mediumtext("body_text").notNull(),
    updatedAt: time("updated_at").notNull(),
  },
  (t) => [index("mailbox_drafts_user_idx").on(t.userId, t.updatedAt), index("mailbox_drafts_thread_idx").on(t.threadId)],
);

/** Ready answers, the whole team's. */
export const mailTemplates = mysqlTable("mailbox_answers", {
  id: id("id").primaryKey(),
  name: varchar("name", { length: 80 }).notNull(),
  text: text("body_text").notNull(),
  updatedBy: varchar("updated_by", { length: 191 }).notNull(),
  updatedAt: time("updated_at").notNull(),
});

/** Where the team's pushes got to: what happened since is pushed once. */
export const staffCursors = mysqlTable("staff_cursors", {
  key: varchar("cursor_key", { length: 40 }).primaryKey(),
  at: time("at").notNull(),
});
