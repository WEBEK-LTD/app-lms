import { createServer, type TLSSocket } from "node:tls";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { addMailbox, type MailDeps } from "@/lib/staff/mail/boxes";
import { keepInSent, markSeen, moveThread, readAttachment, sendEmail, settleOnServer } from "@/lib/staff/mail/conversations";
import { imapConnector } from "@/lib/staff/mail/imap";
import type { MailTarget } from "@/lib/staff/mail/server";
import { smtpChecker, smtpSender } from "@/lib/staff/mail/smtp";
import { checkMailbox } from "@/lib/staff/mail/sync";
import { MemoryStaffStore } from "@/lib/staff/store/memory";
import { KEY } from "./helpers";
import { boxInput } from "./staff-mail-fake";

/**
 * 301 The mailboxes against a real IMAP server (Dovecot) and a small SMTP
 * one. Runs only with YALLAPP_TEST_IMAP_CERTS, a folder with `c.pem` and
 * `k.pem` for mail.example.test, with that server on 127.0.0.1:993 taking
 * the password "secret-pass" for any address.
 */
const certs = process.env.YALLAPP_TEST_IMAP_CERTS;

describe.skipIf(!certs)("301 a real mail server", () => {
  const local = (t: MailTarget) => ({ ...t, address: "127.0.0.1" });
  const ca = certs ? readFileSync(`${certs}/c.pem`, "utf8") : "";
  const tls = { ca };
  const got: { to: string[]; data: string }[] = [];
  const smtp = certs ? createServer({ key: readFileSync(`${certs}/k.pem`), cert: ca }, (socket: TLSSocket) => talk(socket)) : null;

  function talk(socket: TLSSocket) {
    let to: string[] = [];
    let data: string | null = null;
    let rest = "";
    socket.on("error", () => undefined);
    socket.write("220 test\r\n");
    socket.on("data", (chunk) => {
      rest += chunk.toString("utf8");
      for (let i = rest.indexOf("\r\n"); i >= 0; i = rest.indexOf("\r\n")) {
        const line = rest.slice(0, i);
        rest = rest.slice(i + 2);
        if (data !== null) {
          if (line === ".") {
            got.push({ to, data });
            data = null;
            to = [];
            socket.write("250 kept\r\n");
          } else data += `${line}\n`;
        } else if (/^EHLO/i.test(line)) socket.write("250-test\r\n250 AUTH PLAIN\r\n");
        else if (/^AUTH PLAIN/i.test(line)) socket.write(Buffer.from(line.slice(11), "base64").toString().endsWith("\0secret-pass") ? "235 ok\r\n" : "535 no\r\n");
        else if (/^RCPT TO/i.test(line)) {
          const address = /<(.+)>/.exec(line)![1]!;
          if (address.startsWith("nobody")) socket.write("550 5.1.1 No such user here\r\n");
          else {
            to.push(address);
            socket.write("250 ok\r\n");
          }
        } else if (/^DATA/i.test(line)) {
          data = "";
          socket.write("354 go\r\n");
        } else if (/^QUIT/i.test(line)) socket.end("221 bye\r\n");
        else socket.write("250 ok\r\n");
      }
    });
  }
  beforeAll(() => new Promise<void>((done) => smtp!.listen(465, "127.0.0.1", done)));
  afterAll(() => void smtp?.close());

  const staff = new MemoryStaffStore();
  const deps: MailDeps = {
    staff,
    key: KEY,
    now: () => new Date(),
    resolve: async () => ["203.0.113.5"],
    connect: (t) => imapConnector(tls)(local(t)),
    send: (t, e, raw) => smtpSender(tls)(local(t), e, raw),
    checkSmtp: (t) => smtpChecker(tls)(local(t)),
  };
  const box = (address: string, password = "secret-pass") => boxInput({ address, username: address, password, imapHost: "mail.example.test", smtpHost: "mail.example.test" });
  const put = async (address: string, raw: string) => {
    const connection = await imapConnector(tls)({ host: "mail.example.test", address: "127.0.0.1", port: 993, username: address, password: "secret-pass" });
    await connection.append("INBOX", Buffer.from(raw.replace(/\n/g, "\r\n")));
    await connection.setSeen([], false);
    await connection.close();
  };
  const by = { userId: "u1", email: "x@example.test", personal: false };

  it("reads Arabic, encodings, attachments and both bodies; then marks, moves and answers", async () => {
    const address = `${randomUUID()}@example.test`;
    const b64 = (s: string) => Buffer.from(s).toString("base64");
    await put(
      address,
      `From: =?utf-8?B?${b64("نور علي")}?= <nour@client.test>
To: ${address}
Subject: =?utf-8?B?${b64("سؤال عن السعر")}?=
Message-ID: <one@client.test>
Date: Mon, 28 Dec 2026 10:00:00 +0200
MIME-Version: 1.0
Content-Type: multipart/mixed; boundary=mix

--mix
Content-Type: multipart/alternative; boundary=alt

--alt
Content-Type: text/plain; charset=windows-1256
Content-Transfer-Encoding: base64

${Buffer.from([0xe3, 0xd1, 0xcd, 0xc8, 0xc7]).toString("base64")}
--alt
Content-Type: text/html; charset=utf-8
Content-Transfer-Encoding: quoted-printable

<p>=D9=85=D8=B1=D8=AD=D8=A8=D8=A7</p>
--alt--
--mix
Content-Type: application/pdf; name="=?utf-8?B?${b64("عرض.pdf")}?="
Content-Disposition: attachment; filename="=?utf-8?B?${b64("عرض.pdf")}?="
Content-Transfer-Encoding: base64

${b64("the pdf's bytes")}
--mix--
`,
    );
    const m = await addMailbox(deps, box(address), by);
    const started = Date.now();
    const report = await checkMailbox(deps, m.id);
    console.log(`first check: ${Date.now() - started} ms`);
    expect(report?.ok).toBe(true);
    expect((await staff.getMailbox(m.id))!.folders).toEqual({ sent: "Sent", archive: "Archive", trash: "Trash" });
    const [thread] = (await staff.listThreads({ mailboxIds: [m.id], folder: "inbox", offset: 0, limit: 10 })).items;
    expect(thread).toMatchObject({ subject: "سؤال عن السعر", withName: "نور علي", snippet: "مرحبا", attachments: true });
    const [message] = await staff.listMessages(thread!.id);
    expect(message).toMatchObject({ text: "مرحبا", html: "<p>مرحبا</p>", attachments: [{ name: "عرض.pdf", type: "application/pdf" }], cut: false });
    const file = await readAttachment(deps, (await staff.getMailbox(m.id))!, message!, message!.attachments[0]!.part);
    expect(typeof file === "object" && file.content.toString()).toBe("the pdf's bytes");

    const sent = await sendEmail(deps, (await staff.getMailbox(m.id))!, { id: "u1" }, { sendKey: randomUUID(), to: [message!.from], cc: [], bcc: [], subject: "Re: سؤال عن السعر", text: "أهلا بيك", files: [{ name: "ok.txt", type: "text/plain", content: Buffer.from("ok") }], answers: { thread: thread!, message: message! }, forwards: null });
    if (!sent.ok) throw new Error(JSON.stringify(sent));
    expect(got.at(-1)).toMatchObject({ to: ["nour@client.test"] });
    expect(got.at(-1)!.data).toContain("In-Reply-To: <one@client.test>");
    await keepInSent(deps, m.id, sent.message.id, sent.raw!);
    expect((await staff.getMessage(sent.message.id))!).toMatchObject({ path: "Sent", uid: 1 });

    await markSeen(staff, (await staff.getMailbox(m.id))!, thread!.id, false);
    await moveThread(staff, (await staff.getMailbox(m.id))!, thread!.id, "archive");
    await settleOnServer(deps, m.id);
    const moved = (await staff.listMessages(thread!.id))[0]!;
    expect(moved).toMatchObject({ path: "Archive", uid: 1, pending: null, seen: false });
    await moveThread(staff, (await staff.getMailbox(m.id))!, thread!.id, "inbox");
    await settleOnServer(deps, m.id);
    await checkMailbox(deps, m.id);
    expect(await staff.getThread(thread!.id)).toMatchObject({ folder: "inbox", unread: 1, messages: 2 });
  });

  it("says a wrong password is refused, on both servers, without the password in it", async () => {
    const address = `${randomUUID()}@example.test`;
    const m = await addMailbox(deps, box(address, "not-this-one"), by);
    await checkMailbox(deps, m.id);
    const { error } = (await staff.getMailbox(m.id))!;
    expect(error).toMatchObject({ kind: "auth", side: "imap" });
    expect(JSON.stringify(error)).not.toContain("not-this-one");
    const target = { host: "mail.example.test", address: "", port: 465, username: address, password: "secret-pass" };
    const raw = Buffer.from("Subject: Hi\r\n\r\nHi\r\n");
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    await expect(deps.send!(target, { from: address, to: ["nobody@client.test"] }, raw)).rejects.toMatchObject({
      kind: "sender",
      message: "The sending server refused nobody@client.test. Check the address. The server said: 550 5.1.1 No such user here",
    });
    expect(await deps.send!(target, { from: address, to: ["nour@client.test", "nobody@client.test"] }, raw)).toEqual(["nobody@client.test"]);
    expect(got.at(-1)!.to).toEqual(["nour@client.test"]);
    await expect(deps.checkSmtp!({ host: "mail.example.test", address: "", port: 465, username: address, password: "no" })).rejects.toMatchObject({ kind: "auth", side: "smtp" });
  });

  it("refuses a certificate for another name", async () => {
    await expect(deps.connect!({ host: "other.example.test", address: "", port: 993, username: "a@example.test", password: "secret-pass" })).rejects.toMatchObject({ kind: "tls" });
    await expect(imapConnector()({ host: "mail.example.test", address: "127.0.0.1", port: 993, username: "a@example.test", password: "secret-pass" })).rejects.toMatchObject({ kind: "tls" });
  });
});
