import { existsSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { whatsappLines } from "@/lib/contact-lines";
import { newId } from "@/lib/crypto/tokens";
import { addMailbox, changeMailbox, mayRead, readMailbox, testMailbox } from "@/lib/staff/mail/boxes";
import { composeBody, keepInSent, markSeen, moveThread, readAttachment, sendEmail, settleOnServer, type SendInput } from "@/lib/staff/mail/conversations";
import { MailServerError } from "@/lib/staff/mail/server";
import { AUTH_TRIES, checkMailbox, runMailboxes } from "@/lib/staff/mail/sync";
import { mailDocument, messageIds, plainOf, safeHtml, snippetOf } from "@/lib/staff/mail/text";
import { MemoryStaffStore } from "@/lib/staff/store/memory";
import type { Mailbox } from "@/lib/staff/types";
import { boxInput, FakeMailServer } from "./staff-mail-fake";

/** 301 The team's mailboxes: bringing email in, what is done with it on the server too, answering, and showing HTML safely. */

let staff: MemoryStaffStore;
let server: FakeMailServer;
let at: Date;
const tick = (minutes: number) => (at = new Date(at.getTime() + minutes * 60_000));
const deps = () => server.deps(staff, () => at);
const by = { userId: "u1", email: "owner@company.test", personal: false };
const add = (over = {}) => addMailbox(deps(), boxInput(over), by);
const inbox = async (m: Mailbox, over = {}) => (await staff.listThreads({ mailboxIds: [m.id], folder: "inbox", offset: 0, limit: 50, ...over })).items;
const now = async (m: Mailbox) => (await staff.getMailbox(m.id))!;
const input = (over: Partial<SendInput> = {}): SendInput => ({ sendKey: newId(), to: [{ name: "Nour", address: "nour@client.test" }], cc: [], bcc: [], subject: "Re: Hello", text: "Thank you", files: [], answers: null, forwards: null, ...over });

beforeEach(() => {
  staff = new MemoryStaffStore();
  server = new FakeMailServer();
  at = new Date("2026-12-28T09:00:00Z");
});

describe("bringing email in", () => {
  it("takes what was there without a push, then pushes each new unread email once", async () => {
    server.deliver({ at: new Date("2026-12-20T08:00:00Z") });
    const m = await add();
    expect((await checkMailbox(deps(), m.id))!.fresh).toEqual([]);
    expect(await inbox(m)).toHaveLength(1);
    server.deliver({ subject: "New" });
    server.deliver({ subject: "Read already", seen: true });
    const report = await checkMailbox(deps(), m.id);
    expect(report!.fresh.map((f) => f.message.subject)).toEqual(["New"]);
    expect((await checkMailbox(deps(), m.id))!.fresh).toEqual([]);
    expect(await inbox(m)).toHaveLength(3);
    expect(await staff.countUnread([m.id])).toEqual({ [m.id]: 2 });
  });

  it("leaves very old email on the server, and starts after it", async () => {
    server.deliver({ at: new Date("2026-06-01T08:00:00Z") });
    const m = await add();
    await checkMailbox(deps(), m.id);
    expect(await inbox(m)).toEqual([]);
    server.deliver();
    await checkMailbox(deps(), m.id);
    expect(await inbox(m)).toHaveLength(1);
  });

  it("brings many in over several checks, none lost or twice", async () => {
    for (let i = 0; i < 40; i++) server.deliver();
    const m = await add();
    let more = true;
    let checks = 0;
    while (more && checks++ < 10) more = (await checkMailbox(deps(), m.id))!.more;
    expect(checks).toBe(3);
    expect(await inbox(m)).toHaveLength(40);
  });

  it("keeps an answer in its conversation", async () => {
    const m = await add();
    server.deliver({ messageId: "<a@x>" });
    server.deliver({ messageId: "<b@x>", references: ["<a@x>"], subject: "Re: Hello" });
    server.deliver({ messageId: "<c@x>", subject: "Hello 1" });
    await checkMailbox(deps(), m.id);
    const list = await inbox(m);
    expect(list.map((t) => t.messages).sort()).toEqual([1, 2]);
  });

  it("follows what was read or removed in another program", async () => {
    const m = await add();
    server.deliver();
    server.deliver();
    await checkMailbox(deps(), m.id);
    server.boxes.INBOX![0]!.seen = true;
    server.boxes.INBOX!.pop();
    await checkMailbox(deps(), m.id);
    const list = await inbox(m);
    expect(list).toHaveLength(1);
    expect(list[0]!.unread).toBe(0);
  });

  it("matches everything again when the server numbers its messages anew", async () => {
    const m = await add();
    server.deliver();
    await checkMailbox(deps(), m.id);
    server.uidValidity = "2";
    server.boxes.INBOX![0]!.uid = 900;
    const report = await checkMailbox(deps(), m.id);
    expect(report!.fresh).toEqual([]);
    expect(await inbox(m)).toHaveLength(1);
    expect((await staff.listOnServer(m.id, "INBOX", 10))[0]).toMatchObject({ uid: 900, uidValidity: "2" });
  });

  it("waits longer each time a server is down, without holding the other mailboxes", async () => {
    const good = new FakeMailServer();
    good.deliver();
    const bad = await add({ address: "down@company.test", imapHost: "down.company.test" });
    const ok = await add();
    const both = { ...deps(), connect: async (t: Parameters<typeof server.connect>[0]) => (t.host === "down.company.test" ? Promise.reject(new MailServerError("timeout", "imap", "No answer.")) : good.connect(t)) };
    const report = await runMailboxes(both, { budgetMs: 9_000 });
    expect(report).toMatchObject({ checked: 2, failed: 1 });
    expect(await inbox(ok)).toHaveLength(1);
    const first = await now(bad);
    expect(first.error).toMatchObject({ kind: "timeout", side: "imap" });
    expect(first.nextCheckAt.getTime() - at.getTime()).toBe(60_000);
    tick(1);
    await runMailboxes(both, { budgetMs: 9_000 });
    expect((await now(bad)).nextCheckAt.getTime() - at.getTime()).toBe(120_000);
  });

  it("stops after the password was refused three times, and starts again with a new one", async () => {
    const m = await add({ password: "wrong" });
    for (let i = 0; i < 10; i++) {
      await runMailboxes(deps(), { budgetMs: 9_000 });
      tick(60);
    }
    expect(server.signIns).toBe(AUTH_TRIES);
    expect((await now(m)).error).toMatchObject({ kind: "auth", stopped: true });
    await changeMailbox(deps(), await now(m), boxInput());
    server.deliver();
    await runMailboxes(deps(), { budgetMs: 9_000 });
    expect((await now(m)).error).toBeNull();
    expect(await inbox(m)).toHaveLength(1);
  });

  it("is checked by one run at a time", async () => {
    const m = await add();
    server.deliver();
    const both = await Promise.all([checkMailbox(deps(), m.id), checkMailbox(deps(), m.id)]);
    expect(both.filter(Boolean)).toHaveLength(1);
    await staff.updateMailbox(m.id, { enabled: false });
    expect(await checkMailbox(deps(), m.id)).toBeNull();
  });

  it("keeps 90 days", async () => {
    const m = await add();
    server.deliver();
    await checkMailbox(deps(), m.id);
    expect(await staff.purgeMail(new Date("2026-12-01T00:00:00Z"), 100)).toBe(0);
    expect(await staff.purgeMail(new Date("2027-04-01T00:00:00Z"), 100)).toBe(1);
    expect(await inbox(m)).toEqual([]);
  });
});

describe("what is done with a conversation", () => {
  it("reads, archives and deletes on the mail server too", async () => {
    const m = await add();
    server.deliver();
    await checkMailbox(deps(), m.id);
    const [t] = await inbox(m);
    await markSeen(staff, await now(m), t!.id, true);
    expect((await staff.getThread(t!.id))!.unread).toBe(0);
    expect(server.boxes.INBOX![0]!.seen).toBe(false);
    await settleOnServer(deps(), m.id);
    expect(server.boxes.INBOX![0]!.seen).toBe(true);

    expect(await moveThread(staff, await now(m), t!.id, "archive")).toBe(true);
    expect((await staff.getThread(t!.id))!.folder).toBe("archive");
    await settleOnServer(deps(), m.id);
    expect(server.boxes.INBOX).toEqual([]);
    expect(server.boxes.Archive).toHaveLength(1);
    await checkMailbox(deps(), m.id);
    expect((await staff.getThread(t!.id))!.folder).toBe("archive");

    await moveThread(staff, await now(m), t!.id, "trash");
    await settleOnServer(deps(), m.id);
    expect(server.boxes.Trash).toHaveLength(1);
    expect((await staff.getThread(t!.id))!.folder).toBe("trash");
    await moveThread(staff, await now(m), t!.id, "inbox");
    await settleOnServer(deps(), m.id);
    expect(server.boxes.INBOX).toHaveLength(1);
    expect((await staff.getThread(t!.id))!.folder).toBe("inbox");
  });

  it("keeps what is still to be done when the server is down, and does it at the next check", async () => {
    const m = await add();
    server.deliver();
    await checkMailbox(deps(), m.id);
    const [t] = await inbox(m);
    await moveThread(staff, await now(m), t!.id, "archive");
    server.down = true;
    await settleOnServer(deps(), m.id);
    expect(server.boxes.INBOX).toHaveLength(1);
    server.down = false;
    await checkMailbox(deps(), m.id);
    expect(server.boxes.Archive).toHaveLength(1);
    expect((await staff.getThread(t!.id))!.folder).toBe("archive");
  });

  it("marks only the last email unread", async () => {
    const m = await add();
    server.deliver({ messageId: "<a@x>", seen: true });
    server.deliver({ messageId: "<b@x>", references: ["<a@x>"], seen: true });
    await checkMailbox(deps(), m.id);
    const [t] = await inbox(m);
    await markSeen(staff, await now(m), t!.id, false);
    expect((await staff.getThread(t!.id))!.unread).toBe(1);
    await settleOnServer(deps(), m.id);
    expect(server.boxes.INBOX!.map((x) => x.seen)).toEqual([true, false]);
  });

  it("reads an attachment from the server when it's opened", async () => {
    const m = await add();
    server.deliver({ attachments: [{ part: "2", name: "offer.pdf", type: "application/pdf", size: 3 }], files: { "2": Buffer.from("pdf") } });
    await checkMailbox(deps(), m.id);
    const [t] = await inbox(m);
    const [message] = await staff.listMessages(t!.id);
    expect(await readAttachment(deps(), await now(m), message!, "2")).toMatchObject({ info: { name: "offer.pdf" }, content: Buffer.from("pdf") });
    expect(await readAttachment(deps(), await now(m), message!, "9")).toBe("gone");
  });
});

describe("answering", () => {
  const answered = async () => {
    const m = await add();
    server.deliver({ messageId: "<a@x>", text: "How much?\nThanks" });
    await checkMailbox(deps(), m.id);
    const [thread] = await inbox(m);
    const [message] = await staff.listMessages(thread!.id);
    return { m: await now(m), thread: thread!, message: message! };
  };

  it("goes out from the mailbox it came to, in the same conversation, with a copy in Sent", async () => {
    const { m, thread, message } = await answered();
    const result = await sendEmail(deps(), m, { id: "u2" }, input({ answers: { thread, message } }));
    if (!result.ok) throw new Error("not sent");
    const [mail] = server.sent;
    expect(mail).toMatchObject({ from: "info@company.test", to: ["nour@client.test"], target: { host: "mail.company.test", address: "203.0.113.5", port: 465 } });
    expect(mail!.raw).toContain("In-Reply-To: <a@x>");
    expect(mail!.raw).toMatch(/> How much\?/);
    expect(mail!.raw).toContain("The Yallapp team");
    expect(await staff.getThread(thread.id)).toMatchObject({ folder: "inbox", messages: 2, unread: 0, answeredBy: "u2" });
    await keepInSent(deps(), m.id, result.message.id, result.raw!);
    expect(server.boxes.Sent).toHaveLength(1);
    // Their answer comes back to it.
    server.deliver({ references: ["<a@x>", result.message.messageId!] });
    await checkMailbox(deps(), m.id);
    expect((await staff.getThread(thread.id))!.messages).toBe(3);
  });

  it("goes once, pressed twice or sent again", async () => {
    const { m } = await answered();
    const same = input();
    const both = await Promise.all([sendEmail(deps(), m, { id: "u2" }, same), sendEmail(deps(), m, { id: "u2" }, same)]);
    expect(both.filter((r) => r.ok)).toHaveLength(1);
    expect((await sendEmail(deps(), m, { id: "u2" }, same)).ok).toBe(true);
    expect(server.sent).toHaveLength(1);
  });

  it("says why it didn't go, keeps nothing of it, and goes the next time", async () => {
    const { m } = await answered();
    const again = input();
    server.sendError = new MailServerError("auth", "smtp", "Refused.");
    expect(await sendEmail(deps(), m, { id: "u2" }, again)).toMatchObject({ ok: false, reason: "server", error: { kind: "auth" } });
    expect((await staff.listThreads({ mailboxIds: [m.id], folder: "sent", offset: 0, limit: 10 })).total).toBe(0);
    server.sendError = null;
    expect((await sendEmail(deps(), m, { id: "u2" }, again)).ok).toBe(true);
    expect(server.sent).toHaveLength(1);
  });

  it("never writes the hidden recipients in the email", async () => {
    const { m } = await answered();
    await sendEmail(deps(), m, { id: "u2" }, input({ bcc: [{ name: "", address: "hidden@company.test" }] }));
    expect(server.sent[0]!.to).toContain("hidden@company.test");
    expect(server.sent[0]!.raw).not.toContain("hidden@company.test");
    const [sent] = (await staff.listThreads({ mailboxIds: [m.id], folder: "sent", offset: 0, limit: 10 })).items;
    expect((await staff.listMessages(sent!.id)).at(-1)!.cc).toEqual([{ name: "", address: "hidden@company.test", hidden: true }]);
  });

  it("forwards with the attachments read from the server", async () => {
    const m = await add();
    server.deliver({ attachments: [{ part: "2", name: "offer.txt", type: "text/plain", size: 5 }], files: { "2": Buffer.from("offer") } });
    await checkMailbox(deps(), m.id);
    const [t] = await inbox(m);
    const [message] = await staff.listMessages(t!.id);
    const mailbox = await now(m);
    await sendEmail(deps(), mailbox, { id: "u2" }, input({ subject: "Fwd: Hello", forwards: { message: message!, mailbox, attachments: true } }));
    expect(server.sent[0]!.raw).toContain("offer.txt");
    expect(server.sent[0]!.raw).toContain("Forwarded message");
  });

  it("escapes what it quotes", () => {
    const message = { from: { name: "<b>x", address: "a@b.test" }, to: [], at: new Date(0), subject: "s", text: "<script>alert(1)</script>" } as never;
    const body = composeBody({ text: "<i>hi", signature: null, quote: message, forward: null });
    expect(body.html).not.toMatch(/<script|<i>|<b>x/);
  });
});

describe("301.12 Yallapp's look on what the team sends", () => {
  const brand = { base: "https://yallapp.test/", lines: whatsappLines({ whatsapp: "+1 623 887 5265" }) };
  const look = (subject = "Hello") => ({ from: "info@yallapp.com.tr", subject, brand });
  const plain = (raw: string) => raw.replace(/=\r?\n/g, "").replace(/=3D/g, "=");

  it("dresses an email from Yallapp's own address only", async () => {
    const ours = await add({ address: "info@yallapp.com.tr", signature: "Yallapp Team" });
    await sendEmail(deps(), ours, { id: "u2" }, input({ brand }));
    expect(plain(server.sent.at(-1)!.raw)).toContain("https://yallapp.test/email/yallapp-logo-midnight.png");
    const theirs = await add({ address: "hello@company.test" });
    await sendEmail(deps(), theirs, { id: "u2" }, input({ brand, sendKey: "5b0c1d52-0000-4000-8000-000000000002" }));
    expect(plain(server.sent.at(-1)!.raw)).not.toContain("yallapp-logo");
  });

  it("speaks the email's language, with the logo in the middle", () => {
    const of = (text: string) => composeBody({ text, signature: "Yallapp Team", quote: null, forward: null, look: look() }).html;
    for (const [text, lang, dir, words] of [["Hi there", "en", "ltr", "Dashboard"], ["أهلًا أحمد", "ar", "rtl", "لوحة التحكم"], ["Merhaba, uygulamanız hazır", "tr", "ltr", "Panel"]] as const) {
      const html = of(text);
      expect(html).toContain(`<html lang="${lang}" dir="${dir}">`);
      expect(html).toContain(words);
      expect(html).toMatch(/<td align="center"[^>]*><a [^>]*><img [^>]*yallapp-logo-midnight\.png"[^>]*margin:0 auto/);
      expect(html).toContain("YALLAPP LTD");
      expect(html).toContain("https://wa.me/201042560010");
    }
    expect(of("أهلًا")).toContain('href="https://yallapp.test/ar"');
  });

  it("301.13 keeps its colours at night, and its bands where a Gmail turns colours around all the same", () => {
    const html = composeBody({ text: "Hi", signature: "Yallapp Team", quote: null, forward: null, look: look() }).html;
    // The one value Gmail reads.
    expect(html).toContain('<meta name="color-scheme" content="light only">');
    // The logo's band is a picture of its colour, for a Gmail that drops styles too; the logo carries it as well.
    expect(html).toMatch(/<td align="center" bgcolor="#0E0D24" style="background-color:#0E0D24;background-image:linear-gradient\(#0E0D24,#0E0D24\)/);
    // The footer's band and its words change together, in styles only Gmail takes; elsewhere it is as it was.
    expect(html).toContain('<body class="ym"');
    expect(html).toMatch(/<td class="ym-band" bgcolor="#0E0D24" style="background-color:#0E0D24;border-radius[^"]*"><div class="ym-lit"><div class="ym-words">/);
    const styles = [...html.matchAll(/<style>([^<]*)<\/style>/g)].map((m) => m[1]!).join("");
    for (const rule of styles.split("}").filter((r) => r.includes(".ym"))) expect(rule).toMatch(/^u \+ \.ym \./);
    expect(existsSync("public/email/yallapp-logo-midnight.png")).toBe(true);
  });

  it("opens a new email with its subject, and an answer with the words", () => {
    const quote = { from: { name: "A", address: "a@b.test" }, to: [], at: new Date(0), subject: "s", text: "old words" } as never;
    expect(composeBody({ text: "Hi", signature: null, quote: null, forward: null, look: look("Your app") }).html).toMatch(/<h1[^>]*>Your app<\/h1>/);
    const answer = composeBody({ text: "Hi", signature: null, quote, forward: null, look: look("Re: Your app") }).html;
    expect(answer).not.toContain("<h1");
    expect(answer).toContain("old words");
  });

  it.each([
    ['See "https://a.test/x?a=1&b=2".', "https://a.test/x?a=1&amp;b=2", '&quot;.'],
    ["<https://a.test/x>", "https://a.test/x", "&gt;"],
    ["افتح https://a.test/x، ثم ارجع", "https://a.test/x", "، ثم"],
    ["(https://a.test/x)", "https://a.test/x", ")"],
  ])("links the address alone: %s", (text, href, after) => {
    const { html } = composeBody({ text, signature: null, quote: null, forward: null, look: look() });
    expect(html).toContain(`<a href="${href}"`);
    expect(html).toContain(`>${href}</a>${after}`);
  });

  it("escapes everything, and links only http addresses", () => {
    const quote = { from: { name: "<b>x", address: "a@b.test" }, to: [], at: new Date(0), subject: "s", text: "<script>alert(1)</script>" } as never;
    const { html, text } = composeBody({ text: '<i>hi "x" https://a.test/?q="><i> javascript:alert(1)', signature: "<u>Me", quote, forward: null, look: look('"><i>') });
    expect(html).not.toMatch(/<script|<i>|<u>|<b>x|href="javascript/);
    expect(html).toContain('<a href="https://a.test/?q=');
    expect(text).toContain('<i>hi "x"');
  });
});

describe("the mailbox's form and who sees it", () => {
  const form = { address: "Info@Company.test", imap_host: "mail.company.test", password: "right" };
  it("fills in what is usual", () => {
    expect(readMailbox(form, null)).toMatchObject({ ok: true, value: { address: "info@company.test", username: "info@company.test", smtpHost: "mail.company.test", imapPort: 993, smtpPort: 465 } });
  });
  it("refuses other ports, addresses that aren't names, and Microsoft's servers", () => {
    for (const bad of [{ imap_port: 22 }, { smtp_port: 25 }, { imap_host: "127.0.0.1:80" }, { imap_host: "localhost" }, { imap_host: "outlook.office365.com" }, { password: "" }, { address: "x" }, { password: "a\r\nb" }]) {
      expect(readMailbox({ ...form, ...bad }, null).ok, JSON.stringify(bad)).toBe(false);
    }
  });
  it("asks for the password again when the server changes, so a saved one never goes to another server", async () => {
    const m = await add();
    expect(readMailbox({ ...form, password: "" }, m).ok).toBe(true);
    expect(readMailbox({ ...form, password: "", imap_host: "other.test" }, m)).toMatchObject({ ok: false, errors: { password: expect.any(String) } });
    expect(readMailbox({ ...form, password: "", smtp_host: "other.test" }, m).ok).toBe(false);
  });
  it("never connects to a private address", async () => {
    const result = await testMailbox({ ...deps(), resolve: async () => ["10.0.0.4"] }, boxInput(), null);
    expect(result).toMatchObject({ imap: { ok: false, kind: "blocked" }, smtp: { ok: false, kind: "blocked" } });
    expect(server.signIns).toBe(0);
  });
  it("tests both servers and says which refused", async () => {
    expect(await testMailbox(deps(), boxInput(), null)).toMatchObject({ imap: { ok: true }, smtp: { ok: true } });
    expect(await testMailbox(deps(), boxInput({ password: "no" }), null)).toMatchObject({ imap: { ok: false, kind: "auth" }, smtp: { ok: false, kind: "auth" } });
  });
  it("keeps the password sealed for its own mailbox", async () => {
    const m = await add();
    expect(JSON.stringify(m)).not.toContain('"right"');
    const other = await add({ address: "b@company.test" });
    await staff.updateMailbox(other.id, { passwordEncrypted: m.passwordEncrypted });
    expect((await checkMailbox(deps(), other.id))!.ok).toBe(false);
  });
  it("shows a personal mailbox to its person only, a team one to the owners and who was chosen", () => {
    const team = { id: "t", ownerUserId: null };
    const own = { id: "p", ownerUserId: "sara" };
    const people = [{ mailboxId: "t", userId: "omar" }];
    expect(mayRead({ id: "boss", role: "owner" }, team, people)).toBe(true);
    expect(mayRead({ id: "omar", role: "support" }, team, people)).toBe(true);
    expect(mayRead({ id: "sara", role: "admin" }, team, people)).toBe(false);
    expect(mayRead({ id: "sara", role: "admin" }, own, people)).toBe(true);
    expect(mayRead({ id: "boss", role: "owner" }, own, people)).toBe(false);
  });
});

describe("showing an email's HTML", () => {
  const evil = [
    `<script>alert(1)</script>`,
    `<img src=x onerror=alert(1)>`,
    `<a href="javascript:alert(1)">x</a>`,
    `<a href="java\tscript:alert(1)">x</a>`,
    `<svg onload=alert(1)><animate onbegin=alert(1)></svg>`,
    `<iframe src="https://evil.test"></iframe><object data="x"></object><embed src="x">`,
    `<form action="https://evil.test"><input name="password"><button>Go</button></form>`,
    `<meta http-equiv="refresh" content="0;url=https://evil.test"><base href="https://evil.test">`,
    `<style>@import url(https://evil.test/x.css);</style><link rel="stylesheet" href="https://evil.test">`,
    `<div style="position:fixed;top:0;background:url(https://evil.test/a.png)">x</div>`,
    `<div style="background-color:url(https://evil.test/b.png)">x</div>`,
    `<table background="https://evil.test/c.png"><tr><td>x</td></tr></table>`,
    `<img alt="<script>alert(2)</script>" src="https://evil.test/p.gif">`,
    `<img src="data:image/svg+xml,<svg onload=alert(1)>">`,
    `<math><mtext></form><form><mglyph><style></math><img src onerror=alert(1)>`,
  ];
  it.each(evil)("lets nothing run or load: %s", (html) => {
    const { html: safe } = safeHtml(html, false);
    expect(safe).not.toMatch(/<(script|img|svg|iframe|object|embed|form|input|button|meta|base|style|link|math)\b/i);
    expect(safe).not.toMatch(/\son\w+=|javascript:|url\(|evil\.test|position/i);
  });
  it("counts the remote pictures and shows them only when asked", () => {
    const html = `<p dir="rtl" style="color:red">hi</p><img src="http://pic.test/a.png" alt="Logo"><img src="https://pic.test/b.png">`;
    expect(safeHtml(html, false)).toMatchObject({ blockedImages: 2 });
    expect(safeHtml(html, true).html).toContain(`<img src="https://pic.test/a.png" alt="Logo" />`);
    expect(safeHtml(html, true).html).toContain(`<p dir="rtl" style="color:red">hi</p>`);
  });
  it("puts it in a page that loads nothing by itself", () => {
    expect(mailDocument("x", { images: false, rtl: false })).toContain("default-src 'none'; style-src 'unsafe-inline'; img-src 'none'");
  });
  it("reads the words of an HTML email, and a reply's own words", () => {
    expect(plainOf("<style>p{}</style><p>One &amp; two</p><p>Three<br>four</p>")).toBe("One & two\nThree\nfour");
    expect(snippetOf("Yes please\n\nOn Mon, 1 Jan, A wrote:\n> old")).toBe("Yes please");
    expect(messageIds("References: <a@x> <b@x>\r\n <a@x>")).toEqual(["<a@x>", "<b@x>"]);
  });

  it("isn't held up by an email made of tags that never close", () => {
    const started = performance.now();
    plainOf("<br ".repeat(100_000));
    // Half a minute before; well under a second now, with room for a busy machine.
    expect(performance.now() - started).toBeLessThan(5_000);
  });
});
