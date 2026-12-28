import type { FetchMessageObject, ImapFlow, MessageAddressObject, MessageStructureObject } from "imapflow";
import type { ConnectionOptions } from "node:tls";
import type { MailAddress, MailAttachmentInfo, MailboxFolders } from "../types";
import { MailServerError, type ConnectMail, type IncomingMail, type MailConnection, type MailTarget } from "./server";
import { HTML_MAX, messageIds, oneLine, plainOf, TEXT_MAX } from "./text";

/**
 * 301 A mailbox over IMAP, through imapflow: always encrypted, short waits,
 * nothing logged. Only the text parts are read with a message; its
 * attachments are listed and read when someone opens one.
 */

const CONNECT_MS = 5_000;
const SILENT_MS = 8_000;

export function imapConnector(tls?: ConnectionOptions): ConnectMail {
  return async (target) => {
    const { ImapFlow } = await import("imapflow");
    const client = new ImapFlow({
      host: target.address,
      servername: target.host,
      port: target.port,
      secure: target.port === 993,
      ...(target.port === 993 ? {} : { doSTARTTLS: true }),
      auth: { user: target.username, pass: target.password },
      logger: false,
      disableAutoIdle: true,
      connectionTimeout: CONNECT_MS,
      greetingTimeout: CONNECT_MS,
      socketTimeout: SILENT_MS,
      maxLiteralSize: 30_000_000,
      maxLineLength: 5_000_000,
      maxResponseSize: 40_000_000,
      clientInfo: { name: "Yallapp" },
      tls: { minVersion: "TLSv1.2", ...tls },
    });
    // A connection that breaks between two commands: the next command says so.
    client.on("error", () => undefined);
    try {
      await client.connect();
    } catch (error) {
      client.close();
      throw explainImap(error, target);
    }
    return new ImapConnection(client, target);
  };
}

function explainImap(error: unknown, target: MailTarget): MailServerError {
  if (error instanceof MailServerError) return error;
  const e = (typeof error === "object" && error !== null ? error : {}) as { code?: string; message?: string; authenticationFailed?: boolean };
  const code = e.code ?? "";
  const raw = `${code} ${e.message ?? ""}`;
  const at = `${target.host} on port ${target.port}`;
  if (e.authenticationFailed || /AUTHENTICATIONFAILED/i.test(raw)) return new MailServerError("auth", "imap", "The mail server refused the username or password. Gmail, Yandex and Zoho need an app password here.");
  if (/ENOTFOUND|EAI_AGAIN/.test(raw)) return new MailServerError("dns", "imap", `We couldn't find the mail server ${target.host}. Check its name.`);
  if (/ECONNREFUSED/.test(raw)) return new MailServerError("refused", "imap", `The mail server ${at} refused the connection. Check the port.`);
  if (/CERT|SSL|TLS|self[- ]signed|certificate|altname|EPROTO|wrong version/i.test(raw)) return new MailServerError("tls", "imap", `The secure connection to ${at} failed: its certificate isn't for this name, or it isn't trusted. Use the server name your host gives for email.`);
  if (/TIMEOUT|timed? ?out|UPGRADE|GREETING/i.test(raw)) return new MailServerError("timeout", "imap", `The mail server ${at} didn't answer in time.`);
  return new MailServerError("other", "imap", `The connection to the mail server ${at} broke. It's tried again by itself.`);
}

const addressOf = (a: MessageAddressObject | undefined): MailAddress => ({ name: oneLine(a?.name ?? "", 200), address: oneLine(a?.address ?? "", 254) });
const addressesOf = (list: MessageAddressObject[] | undefined) => (list ?? []).slice(0, 100).map(addressOf).filter((a) => a.address);

interface Parts {
  plain: string | null;
  html: string | null;
  attachments: MailAttachmentInfo[];
}

/** The parts of a message: the text, the HTML, and everything else as attachments. */
export function partsOf(root: MessageStructureObject | undefined): Parts {
  const out: Parts = { plain: null, html: null, attachments: [] };
  const walk = (node: MessageStructureObject, depth: number) => {
    if (depth > 20 || out.attachments.length >= 50) return;
    if (node.childNodes?.length && !node.type.startsWith("message/")) {
      for (const child of node.childNodes) walk(child, depth + 1);
      return;
    }
    if (node.type.startsWith("multipart/")) return;
    const part = node.part ?? "1";
    const name = node.dispositionParameters?.filename ?? node.parameters?.name ?? "";
    const attached = node.disposition === "attachment" || (name !== "" && !node.type.startsWith("text/"));
    if (!attached && node.type === "text/plain" && !out.plain) out.plain = part;
    else if (!attached && node.type === "text/html" && !out.html) out.html = part;
    else {
      const size = node.size ?? 0;
      out.attachments.push({
        part,
        name: oneLine(name, 200) || (node.type.startsWith("message/") ? "message.eml" : `file-${part}`),
        type: /^[\w.+-]+\/[\w.+-]+$/.test(node.type) ? node.type.toLowerCase() : "application/octet-stream",
        size: node.encoding?.toLowerCase() === "base64" ? Math.floor(size * 0.73) : size,
      });
    }
  };
  if (root) walk(root, 0);
  return out;
}

class ImapConnection implements MailConnection {
  constructor(
    private client: ImapFlow,
    private target: MailTarget,
  ) {}

  private async ask<T>(run: () => Promise<T>): Promise<T> {
    try {
      return await run();
    } catch (error) {
      throw explainImap(error, this.target);
    }
  }

  folders(): Promise<MailboxFolders> {
    return this.ask(async () => {
      const list = await this.client.list();
      const find = (use: string) => list.find((f) => f.specialUse === use)?.path ?? null;
      return { sent: find("\\Sent"), archive: find("\\Archive") ?? find("\\All"), trash: find("\\Trash") };
    });
  }

  open(path: string) {
    return this.ask(async () => {
      const box = await this.client.mailboxOpen(path);
      return { uidValidity: String(box.uidValidity), exists: box.exists };
    });
  }

  since(day: Date) {
    return this.ask(async () => ((await this.client.search({ since: day }, { uid: true })) || []).sort((a, b) => a - b));
  }

  after(uid: number) {
    // "n:*" always names the last message, also when its UID is lower.
    return this.ask(async () => ((await this.client.search({ uid: `${uid + 1}:*` }, { uid: true })) || []).filter((u) => u > uid).sort((a, b) => a - b));
  }

  read(uids: number[]) {
    return this.ask(async () => {
      if (!uids.length) return [];
      const found = await this.client.fetchAll(uids.join(","), { uid: true, envelope: true, flags: true, bodyStructure: true, internalDate: true, headers: ["references"] }, { uid: true });
      const out: IncomingMail[] = [];
      for (const m of found.sort((a, b) => a.uid - b.uid)) out.push(await this.incoming(m));
      return out;
    });
  }

  private async text(uid: number, part: string | null, max: number): Promise<{ text: string; cut: boolean }> {
    if (!part) return { text: "", cut: false };
    // One byte more than we keep, to know when there was more.
    const { content } = await this.client.download(String(uid), part, { uid: true, maxBytes: max + 1 });
    if (!content) return { text: "", cut: false };
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of content) {
      chunks.push(chunk as Buffer);
      size += (chunk as Buffer).length;
    }
    const text = Buffer.concat(chunks).subarray(0, max).toString("utf8").replace(/\u0000/g, "").replace(/\uFFFD$/, "");
    return { text, cut: size > max };
  }

  private async incoming(m: FetchMessageObject): Promise<IncomingMail> {
    const parts = partsOf(m.bodyStructure);
    const plain = await this.text(m.uid, parts.plain, TEXT_MAX);
    const html = await this.text(m.uid, parts.html, HTML_MAX);
    const e = m.envelope ?? {};
    const when = new Date(m.internalDate ?? e.date ?? 0);
    return {
      uid: m.uid,
      seen: m.flags?.has("\\Seen") ?? false,
      messageId: e.messageId?.trim().slice(0, 998) || null,
      references: messageIds(`${m.headers?.toString("utf8") ?? ""} ${e.inReplyTo ?? ""}`),
      from: addressOf(e.from?.[0] ?? e.sender?.[0]),
      to: addressesOf(e.to),
      cc: addressesOf(e.cc),
      replyTo: addressesOf(e.replyTo),
      subject: oneLine(e.subject ?? "", 500),
      text: plain.text.trim() ? plain.text : plainOf(html.text),
      html: html.text.trim() ? html.text : null,
      cut: plain.cut || html.cut,
      attachments: parts.attachments,
      at: Number.isNaN(when.getTime()) ? new Date() : when,
    };
  }

  flags(fromUid: number) {
    return this.ask(async () => (await this.client.fetchAll(`${fromUid}:*`, { uid: true, flags: true }, { uid: true })).filter((m) => m.uid >= fromUid).map((m) => ({ uid: m.uid, seen: m.flags?.has("\\Seen") ?? false })));
  }

  setSeen(uids: number[], seen: boolean) {
    return this.ask(async () => {
      if (!uids.length) return;
      const range = uids.join(",");
      await (seen ? this.client.messageFlagsAdd(range, ["\\Seen"], { uid: true }) : this.client.messageFlagsRemove(range, ["\\Seen"], { uid: true }));
    });
  }

  move(uids: number[], path: string) {
    return this.ask(async () => {
      const moved = uids.length ? await this.client.messageMove(uids.join(","), path, { uid: true }) : false;
      return moved && moved.uidMap && moved.uidValidity !== undefined ? { uidValidity: String(moved.uidValidity), uids: moved.uidMap } : null;
    });
  }

  append(path: string, raw: Buffer) {
    return this.ask(async () => {
      const done = await this.client.append(path, raw, ["\\Seen"]);
      return done && done.uid && done.uidValidity !== undefined ? { uid: done.uid, uidValidity: String(done.uidValidity) } : null;
    });
  }

  part(uid: number, part: string, max: number) {
    return this.ask(async () => {
      const { content } = await this.client.download(String(uid), part, { uid: true, maxBytes: max, decodeText: false });
      if (!content) return null;
      const chunks: Buffer[] = [];
      for await (const chunk of content) chunks.push(chunk as Buffer);
      return Buffer.concat(chunks);
    });
  }

  async close() {
    const timer = setTimeout(() => this.client.close(), 1_500);
    try {
      await this.client.logout();
    } catch {
      this.client.close();
    } finally {
      clearTimeout(timer);
    }
  }
}
