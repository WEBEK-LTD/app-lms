import type { MailAddress, MailAttachmentInfo, MailboxFolders, MailErrorKind } from "../types";

/** 301 What a mail server is asked: imapflow on the site (imap.ts), a fake in tests. */

export interface MailTarget {
  /** The server's name, for its certificate. */
  host: string;
  /** The checked public address to connect to. */
  address: string;
  port: number;
  username: string;
  password: string;
}

export interface IncomingMail {
  uid: number;
  seen: boolean;
  messageId: string | null;
  references: string[];
  from: MailAddress;
  to: MailAddress[];
  cc: MailAddress[];
  replyTo: MailAddress[];
  subject: string;
  text: string;
  html: string | null;
  cut: boolean;
  attachments: MailAttachmentInfo[];
  at: Date;
}

export interface MailConnection {
  folders(): Promise<MailboxFolders>;
  /** Opens a folder; its UIDVALIDITY, and how many messages it has. */
  open(path: string): Promise<{ uidValidity: string; exists: number }>;
  /** The UIDs since a day, lowest first. */
  since(day: Date): Promise<number[]>;
  /** The UIDs after one, lowest first. */
  after(uid: number): Promise<number[]>;
  read(uids: number[]): Promise<IncomingMail[]>;
  /** The messages from a UID on, and whether each was read. */
  flags(fromUid: number): Promise<{ uid: number; seen: boolean }[]>;
  setSeen(uids: number[], seen: boolean): Promise<void>;
  /** Moves messages of the open folder; where they went when the server says. */
  move(uids: number[], path: string): Promise<{ uidValidity: string; uids: Map<number, number> } | null>;
  append(path: string, raw: Buffer): Promise<{ uidValidity: string; uid: number } | null>;
  /** One attachment, at most `max` bytes; null when it isn't there. */
  part(uid: number, part: string, max: number): Promise<Buffer | null>;
  close(): Promise<void>;
}

export type ConnectMail = (target: MailTarget) => Promise<MailConnection>;

/** A mail server's answer in plain words, never with the password. */
export class MailServerError extends Error {
  constructor(
    readonly kind: MailErrorKind,
    readonly side: "imap" | "smtp",
    message: string,
  ) {
    super(message);
    this.name = "MailServerError";
  }
}
