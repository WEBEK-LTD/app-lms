import { MailServerError, type IncomingMail, type MailConnection, type MailTarget } from "@/lib/staff/mail/server";
import type { MailDeps, MailboxInput } from "@/lib/staff/mail/boxes";
import type { StaffStore } from "@/lib/staff/store";
import { KEY } from "./helpers";

/** 301 A mail server in memory: folders of messages with UIDs, as IMAP numbers them. */
export class FakeMailServer {
  password = "right";
  uidValidity = "1";
  boxes: Record<string, (IncomingMail & { files?: Record<string, Buffer> })[]> = { INBOX: [], Sent: [], Archive: [], Trash: [] };
  sent: { from: string; to: string[]; raw: string; target: MailTarget }[] = [];
  signIns = 0;
  down = false;
  sendError: MailServerError | null = null;
  /** Addresses refused while the others get the email. */
  refuses: string[] = [];
  private next = 1;

  deliver(input: Partial<IncomingMail> & { files?: Record<string, Buffer> } = {}, folder = "INBOX"): number {
    const uid = this.next++;
    this.boxes[folder]!.push({
      uid,
      seen: false,
      messageId: `<m${uid}@client.test>`,
      references: [],
      from: { name: "Nour", address: "nour@client.test" },
      to: [{ name: "", address: "info@company.test" }],
      cc: [],
      replyTo: [],
      subject: `Hello ${uid}`,
      text: `Text ${uid}`,
      html: null,
      cut: false,
      attachments: [],
      at: new Date("2026-12-28T10:00:00Z"),
      ...input,
    });
    return uid;
  }

  connect = async (target: MailTarget): Promise<MailConnection> => {
    this.signIns += 1;
    if (this.down) throw new MailServerError("timeout", "imap", "The mail server didn't answer in time.");
    if (target.password !== this.password) throw new MailServerError("auth", "imap", "The mail server refused the username or password.");
    let open = "INBOX";
    const box = () => this.boxes[open]!;
    return {
      folders: async () => ({ sent: "Sent", archive: "Archive", trash: "Trash" }),
      open: async (path) => {
        open = path;
        return { uidValidity: this.uidValidity, exists: box().length };
      },
      since: async (day) => box().filter((m) => m.at >= day).map((m) => m.uid),
      after: async (uid) => box().filter((m) => m.uid > uid).map((m) => m.uid),
      read: async (uids) => structuredClone(box().filter((m) => uids.includes(m.uid))),
      flags: async (from) => box().filter((m) => m.uid >= from).map(({ uid, seen }) => ({ uid, seen })),
      setSeen: async (uids, seen) => {
        for (const m of box()) if (uids.includes(m.uid)) m.seen = seen;
      },
      move: async (uids, path) => {
        const map = new Map<number, number>();
        for (const m of box().filter((x) => uids.includes(x.uid))) {
          const uid = this.next++;
          map.set(m.uid, uid);
          this.boxes[path]!.push({ ...m, uid });
        }
        this.boxes[open] = box().filter((m) => !uids.includes(m.uid));
        return { uidValidity: this.uidValidity, uids: map };
      },
      append: async (path, raw) => ({ uidValidity: this.uidValidity, uid: this.deliver({ text: raw.toString("utf8"), seen: true }, path) }),
      part: async (uid, part, max) => box().find((m) => m.uid === uid)?.files?.[part]?.subarray(0, max) ?? null,
      close: async () => undefined,
    };
  };

  deps(staff: StaffStore, now: () => Date): MailDeps {
    return {
      staff,
      key: KEY,
      now,
      connect: this.connect,
      send: async (target, envelope, raw) => {
        if (this.sendError) throw this.sendError;
        this.sent.push({ ...envelope, raw: raw.toString("utf8"), target });
        return envelope.to.filter((a) => this.refuses.includes(a));
      },
      checkSmtp: async (target) => {
        if (target.password !== this.password) throw new MailServerError("auth", "smtp", "The sending server refused the username or password.");
      },
      resolve: async () => ["203.0.113.5"],
    };
  }
}

export const boxInput = (over: Partial<MailboxInput> = {}): MailboxInput => ({
  name: "Yallapp",
  address: "info@company.test",
  colour: "#E5572F",
  signature: "The Yallapp team",
  imapHost: "mail.company.test",
  imapPort: 993,
  smtpHost: "mail.company.test",
  smtpPort: 465,
  username: "info@company.test",
  password: "right",
  ...over,
});
