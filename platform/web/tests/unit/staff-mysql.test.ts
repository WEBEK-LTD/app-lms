import { randomBytes, randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { createPool, MysqlStore } from "@/lib/data/mysql";
import { runRekey } from "@/lib/jobs/rekey";
import { addMailbox } from "@/lib/staff/mail/boxes";
import { moveThread, sendEmail, settleOnServer } from "@/lib/staff/mail/conversations";
import { checkMailbox } from "@/lib/staff/mail/sync";
import { MysqlStaffStore } from "@/lib/staff/store/mysql";
import { withOldKeys } from "@/lib/crypto/encryption";
import { boxInput, FakeMailServer } from "./staff-mail-fake";
import { KEY } from "./helpers";

/** 301 The team's phones, mailboxes and mail on MySQL or MariaDB (migration 0213). Runs only with YALLAPP_TEST_DATABASE_URL. */
const url = process.env.YALLAPP_TEST_DATABASE_URL;

describe.skipIf(!url)("301 the team's store on MySQL", () => {
  const pool = createPool({ url: url!, ssl: "disabled" });
  const store = new MysqlStore(pool);
  const staff = new MysqlStaffStore(pool);
  afterAll(() => pool.end());
  const now = new Date("2026-12-28T09:00:00.000Z");
  const person = (name = "Sara") => store.createUser({ email: `${randomUUID()}@team.test`, name, passwordHash: null, now });

  it("keeps a mailbox's mail, finds it, moves it and deletes it all with the mailbox", async () => {
    const user = await person();
    const server = new FakeMailServer();
    const deps = server.deps(staff, () => new Date());
    const m = await addMailbox(deps, boxInput({ address: `${randomUUID()}@company.test` }), { userId: user.id, email: user.email, personal: false });
    server.deliver({ subject: "سؤال 100%_x", text: "الأسعار 😀", at: new Date(), html: "<p>x</p>" });
    server.deliver({ references: ["<m1@client.test>"], at: new Date() });
    expect((await checkMailbox(deps, m.id))!.ok).toBe(true);
    const list = (over = {}) => staff.listThreads({ mailboxIds: [m.id], folder: "inbox", offset: 0, limit: 10, ...over });
    const [thread] = (await list()).items;
    expect(thread).toMatchObject({ messages: 2, unread: 2 });
    expect((await list({ q: "الأسعار 😀" })).total).toBe(1);
    expect((await list({ q: "100%_x" })).total).toBe(1);
    expect((await list({ q: "100_%x" })).total).toBe(0);
    expect(await staff.countUnread([m.id])).toEqual({ [m.id]: 1 });
    expect((await staff.listMessageHeads(thread!.id)).map((h) => h.snippet)).toContain("الأسعار 😀");

    const [message] = await staff.listMessages(thread!.id);
    const key = randomUUID();
    const input = { sendKey: key, to: [message!.from], cc: [], bcc: [], subject: "Re", text: "Hi", files: [], answers: { thread: thread!, message: message! }, forwards: null };
    const both = await Promise.all([sendEmail(deps, (await staff.getMailbox(m.id))!, user, input), sendEmail(deps, (await staff.getMailbox(m.id))!, user, input)]);
    expect(both.filter((r) => r.ok)).toHaveLength(1);
    expect(server.sent).toHaveLength(1);
    await moveThread(staff, (await staff.getMailbox(m.id))!, thread!.id, "archive");
    await settleOnServer(deps, m.id);
    expect(server.boxes.Archive).toHaveLength(2);
    expect((await staff.getThread(thread!.id))!.folder).toBe("archive");

    await staff.saveDraft({ id: key, mailboxId: m.id, userId: user.id, threadId: thread!.id, to: [], cc: [], subject: "", text: "a", updatedAt: now });
    await staff.saveDraft({ id: key, mailboxId: m.id, userId: user.id, threadId: thread!.id, to: [], cc: [], subject: "", text: "b", updatedAt: now });
    expect((await staff.listDrafts(user.id)).map((d) => d.text)).toEqual(["b"]);
    expect(await staff.deleteMailbox(m.id)).toBe(true);
    expect(await staff.getMessage(message!.id)).toBeNull();
    expect(await staff.listDrafts(user.id)).toEqual([]);
  });

  it("lets one of two runs have a mailbox, a refresh token and a cursor", async () => {
    const user = await person();
    const m = await addMailbox(new FakeMailServer().deps(staff, () => now), boxInput(), { userId: user.id, email: user.email, personal: true });
    const until = new Date(now.getTime() + 60_000);
    expect((await Promise.all([staff.claimMailbox(m.id, now, until), staff.claimMailbox(m.id, now, until)])).filter(Boolean)).toHaveLength(1);
    const device = { id: randomUUID(), userId: user.id, name: "P", platform: "ios" as const, appVersion: null, language: "ar", refreshHash: randomUUID(), refreshExpiresAt: until, sessionVersion: 1, pushToken: "t", pushProvider: "fcm" as const, push: { kinds: { mail: false }, muted: [m.id], quiet: null, timeZone: null }, createdAt: now, lastSeenAt: now };
    await staff.createDevice(device);
    expect(await staff.getDevice({ id: device.id })).toEqual(device);
    const next = { refreshHash: randomUUID(), refreshExpiresAt: until, lastSeenAt: now };
    expect((await Promise.all([staff.rotateRefresh(device.id, device.refreshHash, next), staff.rotateRefresh(device.id, device.refreshHash, next)])).filter(Boolean)).toHaveLength(1);
    const key = randomUUID();
    expect((await Promise.all([staff.moveCursor(key, null, now), staff.moveCursor(key, null, now)])).filter(Boolean)).toHaveLength(1);
    expect((await Promise.all([staff.moveCursor(key, now, until), staff.moveCursor(key, now, until)])).filter(Boolean)).toHaveLength(1);
    await staff.setMailboxPeople(m.id, [user.id, user.id]);
    expect((await staff.listMailboxPeople()).filter((p) => p.mailboxId === m.id)).toHaveLength(1);
    expect(await staff.purgeDevices(new Date(until.getTime() + 1))).toBeGreaterThan(0);
  });

  it("moves its passwords to a new encryption key with the rest", async () => {
    const user = await person();
    const server = new FakeMailServer();
    const m = await addMailbox(server.deps(staff, () => new Date()), boxInput(), { userId: user.id, email: user.email, personal: true });
    // A key of its own each run: the job remembers the one it finished.
    const fresh = randomBytes(32);
    const next = withOldKeys(fresh, [KEY]);
    for (let i = 0; i < 20; i++) if ((await runRekey(store, next, { budgetMs: 2_000 }))?.done !== false) break;
    const alone = { ...server.deps(staff, () => new Date()), key: fresh };
    expect((await checkMailbox(alone, m.id))!.ok).toBe(true);
    await staff.deleteMailbox(m.id);
  });
});
