import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { registerClient } from "@/lib/auth/accounts";
import { hashPassword } from "@/lib/auth/password";
import { totpCode, totpStep } from "@/lib/auth/totp";
import { beginTwoStepSetup, confirmTwoStepSetup } from "@/lib/auth/two-step";
import { newId } from "@/lib/crypto/tokens";
import { MemoryStore } from "@/lib/data/memory";
import type { AdminRole } from "@/lib/admin/permissions";
import type { OwnerDeps } from "@/lib/owner/http";
import { handleOwner } from "@/lib/owner/service";
import { createAccessToken, accessKey } from "@/lib/owner/tokens";
import { STAFF_ROUTES } from "@/lib/staff/api/service";
import { isQuiet, pushNewMail, runStaffNews, type StaffPushDeps } from "@/lib/staff/push";
import { runStaffDaily, runStaffMinute } from "@/lib/staff/job";
import { checkMailbox } from "@/lib/staff/mail/sync";
import { meant } from "@/lib/staff/mail/misspelt";
import { staffText } from "@/lib/staff/api/messages";
import { MemoryStaffStore } from "@/lib/staff/store/memory";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { FakeMailServer } from "./staff-mail-fake";
import { expectOwnerContract } from "./owner-contract";
import { KEY } from "./helpers";

/** 301 Yallapp's own team in Yallapp Business: who gets in, what each role may, mailboxes and who sees them, and pushes. */

const SECRET = "test-signing-secret-0123456789abcdef0123456789";
const PASSWORD = "a-long-team-password";
let store: MemoryStore;
let staff: MemoryStaffStore;
let server: FakeMailServer;
let at: Date;

const deps = (): OwnerDeps => ({
  store,
  staff,
  now: at,
  ip: "198.51.100.7",
  signingSecret: SECRET,
  encryptionKey: KEY,
  baseUrl: "https://yallapp.test",
  paymentUrls: {},
  media: null,
  mail: async () => undefined,
  mailServers: server.deps(staff, () => at),
});

type Options = { body?: unknown; token?: string | null; query?: Record<string, string> };
const call = async (method: string, path: string, { body, token = null, query = {} }: Options = {}) => {
  const result = await handleOwner(deps(), { method, path: path.split("/"), query: new URLSearchParams(query), body, token, acceptLanguage: "en" });
  return { ...result, json: result.body as any }; // eslint-disable-line @typescript-eslint/no-explicit-any
};

async function person(email: string, role: AdminRole | null) {
  const user = await store.createUser({ email, name: email.split("@")[0]!, passwordHash: await hashPassword(PASSWORD), now: at });
  if (role) await store.saveAdminMember({ userId: user.id, role, addedBy: null, addedAt: at } as never);
  return user;
}
const signIn = (email: string, extra: Record<string, unknown> = {}) => call("POST", "auth/sign-in", { body: { email, password: PASSWORD, staff: true, device: { name: "Phone", platform: "ios", app_version: "1.1.0" }, ...extra } });
const tokenOf = async (email: string) => (await signIn(email)).json.staff.access_token as string;

const BOX = { name: "Info", address: "info@company.test", imap_host: "mail.company.test", password: "right" };

beforeEach(async () => {
  vi.stubEnv("SUPER_ADMIN_EMAILS", "boss@yallapp.test");
  store = new MemoryStore();
  staff = new MemoryStaffStore();
  server = new FakeMailServer();
  at = new Date("2026-12-28T09:00:00Z");
  clearPlatformSettingsCache();
  await person("boss@yallapp.test", null);
  await person("adam@yallapp.test", "admin");
  await person("sara@yallapp.test", "support");
  await person("vera@yallapp.test", "viewer");
});
afterEach(() => vi.unstubAllEnvs());

describe("the team's sign-in", () => {
  it("lets the team in with a session of its own, in an app that knows it", async () => {
    const result = await signIn("sara@yallapp.test");
    expect(result.status).toBe(200);
    expectOwnerContract("post", "/auth/sign-in", result);
    expect(result.json.access_token).toBeUndefined();
    const me = await call("GET", "staff/me", { token: result.json.staff.access_token });
    expect(me.json).toMatchObject({ role: "support", user: { email: "sara@yallapp.test" } });
    expect(me.json.permissions).toContain("mail.reply");
    expectOwnerContract("get", "/staff/me", me);
  });

  it("keeps the language they chose", async () => {
    const token = await tokenOf("sara@yallapp.test");
    const result = await call("PUT", "staff/language", { token, body: { language: "ar" } });
    expectOwnerContract("put", "/staff/language", result);
    expect(result.json.user.language).toBe("ar");
    expect((await call("PUT", "staff/language", { token, body: { language: "de" } })).status).toBe(400);
    expect((await call("POST", `staff/mail/mailboxes`, { token, body: { ...BOX, address: "x", personal: true } })).json.errors.address).toBe("اكتب عنوان البريد، مثل info@example.com.");
  });

  it("sends the team to the website from an older app, as before", async () => {
    expect(await signIn("sara@yallapp.test", { staff: undefined })).toMatchObject({ status: 403, json: { code: "use_website" } });
  });

  it("never lets a client in as the team, whatever the app says", async () => {
    const { user } = await registerClient(store, { name: "Leyla", email: "leyla@shop.test", whatsapp: "+905446731942", siteUrl: "", password: null }, at);
    await store.updateUser(user.id, { passwordHash: await hashPassword(PASSWORD) }, at);
    const result = await signIn("leyla@shop.test");
    expect(result.status).toBe(200);
    expect(result.json.staff).toBeUndefined();
    expect((await call("GET", "staff/me", { token: result.json.access_token })).status).toBe(401);
    expect((await call("GET", "staff/home", { token: createAccessToken(result.json.device_id, accessKey(SECRET), at).token })).status).toBe(401);
  });

  it("gives someone on the team who owns an app both sessions, neither opening the other's paths", async () => {
    const user = (await store.getUserByEmail("adam@yallapp.test"))!;
    await store.createClient({ userId: user.id, whatsapp: "+905446731942", siteUrl: "", now: at } as never);
    const both = await signIn("adam@yallapp.test");
    expect(both.json.access_token).toMatch(/^yo1\./);
    expect(both.json.staff.access_token).toMatch(/^ys1\./);
    expect((await call("GET", "me", { token: both.json.access_token })).status).toBe(200);
    expect((await call("GET", "me", { token: both.json.staff.access_token })).status).toBe(401);
    expect((await call("GET", "staff/me", { token: both.json.access_token })).status).toBe(401);
    expect((await call("POST", "staff/refresh", { body: { refresh_token: both.json.refresh_token } })).status).toBe(401);
    expect((await call("POST", "auth/refresh", { body: { refresh_token: both.json.staff.refresh_token } })).status).toBe(401);
  });

  it("asks for the code, and holds the team to two-step sign-in when it must have it", async () => {
    await store.setPlatformSetting("security", { requireTeamTwoStep: true } as never, "boss@yallapp.test", at);
    clearPlatformSettingsCache();
    expect(await signIn("sara@yallapp.test")).toMatchObject({ status: 403, json: { code: "team_two_step_required" } });
    const user = (await store.getUserByEmail("sara@yallapp.test"))!;
    const secret = (await beginTwoStepSetup(store, user, KEY, at))!;
    await confirmTwoStepSetup(store, user, totpCode(secret, totpStep(at)), KEY, at);
    expect(await signIn("sara@yallapp.test")).toMatchObject({ status: 401, json: { code: "two_factor_required" } });
    at = new Date(at.getTime() + 60_000);
    const result = await signIn("sara@yallapp.test", { otp: totpCode(secret, totpStep(at)) });
    expect(result.status).toBe(200);
    // Turned off later: out at the next request.
    await store.deleteTwoFactor(user.id);
    expect((await call("GET", "staff/me", { token: result.json.staff.access_token })).status).toBe(401);
  });

  it("stops at once when someone leaves the team, changes their password or signs out", async () => {
    const user = (await store.getUserByEmail("sara@yallapp.test"))!;
    let token = await tokenOf("sara@yallapp.test");
    await store.updateUser(user.id, { sessionVersion: user.sessionVersion + 1 }, at);
    expect((await call("GET", "staff/me", { token })).status).toBe(401);
    token = await tokenOf("sara@yallapp.test");
    expect((await call("POST", "staff/sign-out", { token })).status).toBe(204);
    expect((await call("GET", "staff/me", { token })).status).toBe(401);
    const session = (await signIn("sara@yallapp.test")).json.staff;
    await store.deleteAdminMember(user.id);
    expect((await call("GET", "staff/me", { token: session.access_token })).status).toBe(401);
    expect((await call("POST", "staff/refresh", { body: { refresh_token: session.refresh_token } })).status).toBe(401);
  });

  it("renews once with each refresh token", async () => {
    const session = (await signIn("sara@yallapp.test")).json.staff;
    const next = await call("POST", "staff/refresh", { body: { refresh_token: session.refresh_token } });
    expect(next.status).toBe(200);
    expectOwnerContract("post", "/staff/refresh", next);
    expect((await call("POST", "staff/refresh", { body: { refresh_token: session.refresh_token } })).status).toBe(401);
    at = new Date(at.getTime() + 11 * 60_000);
    expect((await call("GET", "staff/me", { token: session.access_token })).status).toBe(401);
  });

  it("opens no path without a token", async () => {
    for (const r of STAFF_ROUTES) expect((await call(r.method, `staff/${r.pattern.map((p) => (p.startsWith(":") ? newId() : p)).join("/")}`)).status, `${r.method} ${r.pattern.join("/")}`).toBe(401);
  });
});

describe("what each role may", () => {
  it("lets a viewer see and change nothing", async () => {
    const token = await tokenOf("vera@yallapp.test");
    for (const path of ["home", "clients", "payments", "builds", "publishing", "alerts", "calls", "reviews", "devices", "push-settings"]) {
      const result = await call("GET", `staff/${path}`, { token });
      expect(result.status, path).toBe(200);
      expectOwnerContract("get", `/staff/${path}`, result);
    }
    for (const [method, path] of [["POST", `builds/${newId()}/close`], ["POST", `alerts/${newId()}/done`], ["POST", "calls/1"], ["PUT", `reviews/${newId()}`], ["PUT", `publishing/${newId()}/notes`], ["GET", "mail/manage"], ["POST", "mail/templates"], ["POST", "mail/mailboxes"]] as const) {
      expect((await call(method, `staff/${path}`, { token, body: {} })).status, path).toBe(403);
    }
  });

  it("closes an alert once, with who did it in the audit log", async () => {
    const { alert } = await store.raiseTeamAlert({ kind: "push_failed", key: "k", title: "Pushes failed", detail: "Look", link: null } as never, at);
    const token = await tokenOf("sara@yallapp.test");
    expect((await call("GET", "staff/home", { token })).json.waiting.alerts).toBe(1);
    expect((await call("POST", `staff/alerts/${alert.id}/done`, { token })).status).toBe(204);
    expect((await call("POST", `staff/alerts/${alert.id}/done`, { token })).status).toBe(404);
    expect((await store.listAuditEntries({ offset: 0, limit: 5 })).items[0]).toMatchObject({ action: "alert.resolve", actorEmail: "sara@yallapp.test" });
  });

  it("finds a client and shows their page, never a license key", async () => {
    const { client } = await registerClient(store, { name: "Mona Shop", email: "mona@shop.test", whatsapp: "+201001234567", siteUrl: "https://mona.test", password: null }, at);
    const token = await tokenOf("sara@yallapp.test");
    const found = await call("GET", "staff/clients", { token, query: { q: "mona" } });
    expect(found.json).toMatchObject({ total: 1, items: [{ id: client.id, group: "waiting" }] });
    const page = await call("GET", `staff/clients/${client.id}`, { token });
    expectOwnerContract("get", "/staff/clients/{client_id}", page);
    expect(page.json).toMatchObject({ name: "Mona Shop", site: "https://mona.test", apps_list: [] });
    expect((await call("GET", `staff/clients/${newId()}`, { token })).status).toBe(404);
  });
});

describe("mailboxes", () => {
  const add = async (token: string, over = {}) => call("POST", "staff/mail/mailboxes", { token, body: { ...BOX, ...over } });

  it("is connected by an owner after a real sign-in, and its password never comes back", async () => {
    const boss = await tokenOf("boss@yallapp.test");
    expect(await add(boss, { password: "wrong" })).toMatchObject({ status: 422, json: { code: "mailbox_refused", test: { imap: { ok: false } } } });
    expect(await staff.listMailboxes()).toEqual([]);
    const made = await add(boss);
    expect(made.status).toBe(201);
    expectOwnerContract("post", "/staff/mail/mailboxes", made);
    const id = made.json.id;
    const all = [made, await call("GET", `staff/mail/mailboxes/${id}`, { token: boss }), await call("GET", "staff/mail/manage", { token: boss }), await call("GET", "staff/mail/mailboxes", { token: boss })];
    expectOwnerContract("get", "/staff/mail/manage", all[2]!);
    expectOwnerContract("get", "/staff/mail/mailboxes", all[3]!);
    for (const r of all) expect(JSON.stringify(r.json)).not.toMatch(/right|password|v2\./i);
    expect(JSON.stringify((await store.listAuditEntries({ offset: 0, limit: 20 })).items)).not.toMatch(/right"|v2\./);
    expect(await add(boss)).toMatchObject({ status: 400, json: { errors: { address: expect.any(String) } } });
    expect((await add(await tokenOf("adam@yallapp.test"))).status).toBe(403);
  });

  it("is seen by the people chosen for it only, and stops being seen when they aren't", async () => {
    const boss = await tokenOf("boss@yallapp.test");
    const sara = await tokenOf("sara@yallapp.test");
    const id = (await add(boss)).json.id;
    server.deliver({ html: "<p>Hi</p>" });
    await checkMailbox(server.deps(staff, () => at), id);
    const thread = (await call("GET", "staff/mail/threads", { token: boss })).json.items[0];
    const message = (await call("GET", `staff/mail/threads/${thread.id}`, { token: boss })).json.items[0];
    const paths = [["GET", `threads/${thread.id}`], ["POST", `threads/${thread.id}/read`], ["POST", `threads/${thread.id}/move`], ["PUT", `threads/${thread.id}/assign`], ["GET", `threads/${thread.id}/people`], ["GET", `messages/${message.id}/html`], ["GET", `messages/${message.id}/attachments/2`]] as const;
    for (const [method, path] of paths) expect((await call(method, `staff/mail/${path}`, { token: sara, body: { to: "trash", user_id: null } })).status, path).toBe(404);
    expect((await call("GET", "staff/mail/threads", { token: sara })).json.items).toEqual([]);
    expect((await call("GET", "staff/mail/threads", { token: sara, query: { mailbox_id: id } })).status).toBe(404);
    expect((await call("POST", "staff/mail/send", { token: sara, body: { mailbox_id: id, send_key: newId(), to: ["a@b.test"], text: "x" } })).status).toBe(404);
    expect((await call("POST", "staff/mail/send", { token: sara, body: { mailbox_id: id, forward_of: message.id, send_key: newId(), to: ["a@b.test"], text: "x" } })).status).toBe(404);

    const user = (await store.getUserByEmail("sara@yallapp.test"))!;
    const people = await call("PUT", `staff/mail/mailboxes/${id}/people`, { token: boss, body: { people: [user.id, "someone-else"] } });
    expect(people.json.items[0].people).toEqual([user.id]);
    const seen = await call("GET", `staff/mail/threads/${thread.id}`, { token: sara });
    expect(seen.status).toBe(200);
    expectOwnerContract("get", "/staff/mail/threads/{thread_id}", seen);
    expectOwnerContract("get", "/staff/mail/threads", await call("GET", "staff/mail/threads", { token: sara }));
    expect((await call("GET", `staff/mail/messages/${message.id}/html`, { token: sara })).json.html).toContain("<p>Hi</p>");
    // Someone who reads it still can't change its settings or read its password's servers.
    expect((await call("GET", `staff/mail/mailboxes/${id}`, { token: sara })).status).toBe(403);
    expect((await call("DELETE", `staff/mail/mailboxes/${id}`, { token: sara })).status).toBe(404);
    await call("PUT", `staff/mail/mailboxes/${id}/people`, { token: boss, body: { people: [] } });
    expect((await call("GET", `staff/mail/threads/${thread.id}`, { token: sara })).status).toBe(404);
  });

  it("lets anyone of the team connect their own, which only they read and an owner can remove", async () => {
    const vera = await tokenOf("vera@yallapp.test");
    const boss = await tokenOf("boss@yallapp.test");
    const made = await add(vera, { address: "vera@mine.test", personal: true });
    expect(made.status).toBe(201);
    server.deliver();
    await checkMailbox(server.deps(staff, () => at), made.json.id);
    const [thread] = (await call("GET", "staff/mail/threads", { token: vera })).json.items;
    // Their role changes nothing on Yallapp; their own mailbox is theirs to answer.
    expect((await call("POST", "staff/mail/send", { token: vera, body: { thread_id: thread.id, send_key: newId(), to: ["nour@client.test"], text: "Hello" } })).status).toBe(200);
    expect((await call("GET", "staff/mail/threads", { token: boss })).json.items).toEqual([]);
    expect((await call("GET", `staff/mail/threads/${thread.id}`, { token: boss })).status).toBe(404);
    expect((await call("GET", `staff/mail/mailboxes/${made.json.id}`, { token: boss })).status).toBe(404);
    expect((await call("GET", "staff/mail/manage", { token: boss })).json.personal).toEqual([{ id: made.json.id, address: "vera@mine.test", person: "vera" }]);
    expect((await call("DELETE", `staff/mail/mailboxes/${made.json.id}`, { token: boss })).status).toBe(204);
    expect((await call("GET", "staff/mail/threads", { token: vera })).json.items).toEqual([]);
  });

  it("removes a person's own mailbox once they left the team", async () => {
    const vera = await tokenOf("vera@yallapp.test");
    await add(vera, { address: "vera@mine.test", personal: true });
    await add(await tokenOf("boss@yallapp.test"));
    await store.deleteAdminMember((await store.getUserByEmail("vera@yallapp.test"))!.id);
    expect(await runStaffDaily({ store, staff, now: at, account: null })).toMatchObject({ mailboxes: 1 });
    expect((await staff.listMailboxes()).map((m) => m.address)).toEqual(["info@company.test"]);
  });

  it("lets a viewer read a team mailbox without touching it", async () => {
    const id = (await add(await tokenOf("boss@yallapp.test"), { people: [(await store.getUserByEmail("vera@yallapp.test"))!.id] })).json.id;
    server.deliver();
    await checkMailbox(server.deps(staff, () => at), id);
    const vera = await tokenOf("vera@yallapp.test");
    const [thread] = (await call("GET", "staff/mail/threads", { token: vera })).json.items;
    await call("POST", `staff/mail/threads/${thread.id}/read`, { token: vera, body: {} });
    expect(server.boxes.INBOX![0]!.seen).toBe(false);
    expect((await call("POST", `staff/mail/threads/${thread.id}/move`, { token: vera, body: { to: "trash" } })).status).toBe(403);
    expect((await call("POST", "staff/mail/send", { token: vera, body: { thread_id: thread.id, send_key: newId(), to: ["a@b.test"], text: "x" } })).status).toBe(403);
  });

  it("tells who answered while someone else was writing, and who is writing", async () => {
    const boss = await tokenOf("boss@yallapp.test");
    const sara = await tokenOf("sara@yallapp.test");
    const id = (await add(boss, { people: [(await store.getUserByEmail("sara@yallapp.test"))!.id] })).json.id;
    server.deliver();
    await checkMailbox(server.deps(staff, () => at), id);
    const [thread] = (await call("GET", "staff/mail/threads", { token: sara })).json.items;
    const seen = (await call("GET", `staff/mail/threads/${thread.id}`, { token: sara })).json.items.at(-1).id;
    const draft = newId();
    const saved = await call("PUT", `staff/mail/drafts/${draft}`, { token: sara, body: { thread_id: thread.id, to: ["nour@client.test", "half"], text: "Dear" } });
    expectOwnerContract("put", "/staff/mail/drafts/{draft_id}", saved);
    expect((await call("GET", `staff/mail/threads/${thread.id}`, { token: boss })).json.writing).toMatchObject([{ name: "sara" }]);
    expect((await call("PUT", `staff/mail/drafts/${draft}`, { token: boss, body: { mailbox_id: id, text: "mine" } })).status).toBe(404);
    const answer = (token: string, over = {}) => call("POST", "staff/mail/send", { token, body: { thread_id: thread.id, seen_ids: [seen], send_key: newId(), to: ["nour@client.test"], text: "Hi", ...over } });
    const first = await answer(boss);
    expectOwnerContract("post", "/staff/mail/send", first);
    expect(await answer(sara)).toMatchObject({ status: 409, json: { code: "answered_meanwhile", by: { name: "boss" } } });
    expect(server.sent).toHaveLength(1);
    expect((await answer(sara, { force: true, draft_id: draft })).status).toBe(200);
    expect(server.sent).toHaveLength(2);
    expect((await call("GET", "staff/mail/drafts", { token: sara })).json.items).toEqual([]);
  });

  it("gives a conversation only to someone who uses the mailbox", async () => {
    const boss = await tokenOf("boss@yallapp.test");
    const adam = (await store.getUserByEmail("adam@yallapp.test"))!.id;
    const sara = (await store.getUserByEmail("sara@yallapp.test"))!.id;
    const id = (await add(boss, { people: [sara] })).json.id;
    server.deliver();
    await checkMailbox(server.deps(staff, () => at), id);
    const [thread] = (await call("GET", "staff/mail/threads", { token: boss })).json.items;
    expect((await call("PUT", `staff/mail/threads/${thread.id}/assign`, { token: boss, body: { user_id: adam } })).status).toBe(400);
    expect((await call("PUT", `staff/mail/threads/${thread.id}/assign`, { token: boss, body: { user_id: sara } })).json.assigned_to).toEqual({ id: sara, name: "sara" });
    expect((await call("GET", "staff/mail/threads", { token: await tokenOf("sara@yallapp.test"), query: { mine: "1" } })).json.total).toBe(1);
  });

  it("opens an attachment by a link of one phone, for 5 minutes, while they still read the mailbox", async () => {
    const boss = await tokenOf("boss@yallapp.test");
    const user = (await store.getUserByEmail("sara@yallapp.test"))!.id;
    const id = (await add(boss, { people: [user] })).json.id;
    server.deliver({ attachments: [{ part: "1.2", name: "عرض.html", type: "text/html", size: 3 }], files: { "1.2": Buffer.from("<b>") } });
    await checkMailbox(server.deps(staff, () => at), id);
    const sara = await tokenOf("sara@yallapp.test");
    const [thread] = (await call("GET", "staff/mail/threads", { token: sara })).json.items;
    const message = (await call("GET", `staff/mail/threads/${thread.id}`, { token: sara })).json.items[0].id;
    const link = await call("GET", `staff/mail/messages/${message}/attachments/1.2/link`, { token: sara });
    expectOwnerContract("get", "/staff/mail/messages/{message_id}/attachments/{part}/link", link);
    const t = new URL(link.json.url).searchParams.get("t")!;
    expect((await call("GET", "staff/file", { query: { t } })).file).toMatchObject({ name: "عرض.html", content: Buffer.from("<b>") });
    expect((await call("GET", "staff/file", { query: { t: t.replace(message, newId()) } })).status).toBe(404);
    expect((await call("GET", "staff/me", { token: t })).status).toBe(401);
    await call("PUT", `staff/mail/mailboxes/${id}/people`, { token: boss, body: { people: [] } });
    expect((await call("GET", "staff/file", { query: { t } })).status).toBe(404);
    at = new Date(at.getTime() + 6 * 60_000);
    expect((await call("GET", "staff/file", { query: { t } })).status).toBe(404);
  });

  it("asks for what is missing before it sends", async () => {
    const boss = await tokenOf("boss@yallapp.test");
    const id = (await add(boss)).json.id;
    const send = (over: object) => call("POST", "staff/mail/send", { token: boss, body: { mailbox_id: id, send_key: newId(), to: ["a@b.test"], subject: "Hi", text: "Hello", ...over } });
    for (const [over, field] of [[{ to: [] }, "to"], [{ to: ["not an address"] }, "to"], [{ to: ["a@b.test\r\nBcc: x@y.test"] }, "to"], [{ text: " " }, "text"], [{ files: [{ name: "a", content: "A".repeat(6_000_000) }] }, "files"], [{ to: Array(51).fill("a@b.test") }, "to"]] as const) {
      expect((await send(over)).json.errors, JSON.stringify(over).slice(0, 80)).toHaveProperty(field);
    }
    expect(server.sent).toEqual([]);
    const slip = await send({ to: ["nour@gmail.con"] });
    expect(slip).toMatchObject({ status: 400, json: { code: "address_misspelt", message: "nour@gmail.con looks mistyped. Did you mean nour@gmail.com?" } });
    expect(server.sent).toEqual([]);
    expect((await send({ subject: "Hi\r\nBcc: x@y.test" })).status).toBe(200);
    expect(server.sent[0]!.raw).not.toMatch(/^Bcc:/m);
  });

  it("keeps ready answers for the whole team", async () => {
    const sara = await tokenOf("sara@yallapp.test");
    const made = await call("POST", "staff/mail/templates", { token: sara, body: { name: "Prices", text: "Our prices…" } });
    expectOwnerContract("post", "/staff/mail/templates", made);
    expect((await call("GET", "staff/mail/templates", { token: await tokenOf("boss@yallapp.test") })).json.items).toMatchObject([{ name: "Prices" }]);
    expect((await call("DELETE", `staff/mail/templates/${made.json.items[0].id}`, { token: sara })).status).toBe(204);
  });
});

describe("the team's pushes", () => {
  const pushes: { to: string[]; title: string; body: string; data: Record<string, string> }[] = [];
  const pushDeps = (): StaffPushDeps => ({ store, staff, now: at, account: null, capture: async (p) => void pushes.push({ to: p.to, title: p.message.title, body: p.message.body, data: p.message.data }) });
  const phone = async (email: string, token: string) => {
    const t = await tokenOf(email);
    await call("PUT", "staff/push-token", { token: t, body: { token } });
    return t;
  };
  beforeEach(() => void (pushes.length = 0));

  it("tells only who reads the mailbox, unless they muted it or it's quiet", async () => {
    const boss = await phone("boss@yallapp.test", "boss-phone");
    await phone("adam@yallapp.test", "adam-phone");
    const id = (await call("POST", "staff/mail/mailboxes", { token: boss, body: BOX })).json.id;
    const arrive = async () => {
      server.deliver({ subject: "Price?", at: new Date(at.getTime() + 1000) });
      await pushNewMail(pushDeps(), (await checkMailbox(server.deps(staff, () => at), id))!.fresh);
    };
    await arrive();
    expect(pushes).toHaveLength(1);
    expect(pushes[0]).toMatchObject({ title: "Nour · Info", data: { type: "staff", kind: "mail", mailbox_id: id } });
    expect(pushes[0]!.body).toMatch(/^Price\?\nText/);
    const settings = await call("PUT", "staff/push-settings", { token: boss, body: { muted_mailboxes: [id] } });
    expectOwnerContract("put", "/staff/push-settings", settings);
    await arrive();
    await call("PUT", "staff/push-settings", { token: boss, body: { muted_mailboxes: [], quiet: { from: "11:00", to: "13:00" }, time_zone: "Africa/Cairo" } });
    await arrive();
    expect(pushes).toHaveLength(1);
    await call("PUT", "staff/push-settings", { token: boss, body: { quiet: null } });
    for (let i = 0; i < 4; i++) server.deliver({ at: new Date(at.getTime() + 1000) });
    await arrive();
    expect(pushes.at(-1)).toMatchObject({ title: "Info", body: "5 new emails" });
  });

  it("counts quiet hours past midnight in the phone's own time zone", () => {
    const device = { push: { kinds: {}, muted: [], quiet: { from: "22:00", to: "08:00" }, timeZone: "Europe/Istanbul" } };
    expect(isQuiet(device, new Date("2026-12-28T20:00:00Z"))).toBe(true);
    expect(isQuiet(device, new Date("2026-12-28T04:59:00Z"))).toBe(true);
    expect(isQuiet(device, new Date("2026-12-28T05:00:00Z"))).toBe(false);
  });

  it("tells what happened since the last run, once, and nothing from before the first", async () => {
    await phone("sara@yallapp.test", "sara-phone");
    await registerClient(store, { name: "Old", email: "old@shop.test", whatsapp: "+201001234567", siteUrl: "", password: null }, at);
    at = new Date(at.getTime() + 60_000);
    await runStaffNews(pushDeps());
    expect(pushes).toEqual([]);
    at = new Date(at.getTime() + 60_000);
    await registerClient(store, { name: "Mona {name}", email: "mona@shop.test", whatsapp: "+201001234567", siteUrl: "", password: null }, at);
    await runStaffNews(pushDeps());
    expect(pushes).toEqual([]);
    at = new Date(at.getTime() + 60_000);
    await runStaffNews(pushDeps());
    await runStaffNews(pushDeps());
    expect(pushes.map((p) => p.title)).toEqual(["New client: Mona {name}"]);
  });

  it("tells the team's news while a mail server is still being waited for", async () => {
    await phone("sara@yallapp.test", "sara-phone");
    await call("POST", "staff/mail/mailboxes", { token: await tokenOf("boss@yallapp.test"), body: BOX });
    await runStaffNews(pushDeps());
    at = new Date(at.getTime() + 60_000);
    await registerClient(store, { name: "Mona", email: "mona@shop.test", whatsapp: "+201001234567", siteUrl: "", password: null }, at);
    at = new Date(at.getTime() + 60_000);
    let answer: (() => void) | null = null;
    const slow = { ...server.deps(staff, () => at), connect: () => new Promise<never>((_, reject) => (answer = () => reject(new Error("closed")))) };
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const minute = runStaffMinute(slow, async () => pushDeps(), 7_000);
    await vi.waitFor(() => expect(pushes.map((p) => p.title)).toEqual(["New client: Mona"]));
    // The mailbox was asked, and is still waited for.
    expect(answer).not.toBeNull();
    answer!();
    expect((await minute).mailboxes).toMatchObject({ checked: 1, failed: 1 });
  });

  it("moves a phone's token to the person signed in on it", async () => {
    await phone("sara@yallapp.test", "shared");
    await phone("adam@yallapp.test", "shared");
    expect((await staff.listPushDevices(at)).map((d) => d.pushToken)).toEqual(["shared"]);
  });
});

describe("what is said when an email doesn't go", () => {
  it("knows the usual slips in the big hosts' names, and nothing else", () => {
    expect(["a@gmial.com", "a@Gmail.CON", "a@hotmial.con", "a@shop.con"].map(meant)).toEqual(["a@gmail.com", "a@gmail.com", "a@hotmail.com", "a@shop.com"]);
    for (const right of ["a@gmail.com", "a@yahoo.com.tr", "a@company.co", "a@mail.com", "a@ymail.com", "a@icon.com", "a@gmail.com.example"]) expect(meant(right)).toBeNull();
  });

  it("says the server's answer in the person's language", () => {
    expect(staffText("ar", "The sending server refused a@b.test. Check the address. The server said: 550 No such user")).toBe("رفض سيرفر الإرسال a@b.test. راجع العنوان. رد السيرفر: 550 No such user");
    expect(staffText("tr", "a@gmail.con looks mistyped. Did you mean a@gmail.com?")).toBe("a@gmail.con yanlış yazılmış görünüyor. a@gmail.com mi demek istediniz?");
    expect(staffText("ar", "The mail server mail.b.test on port 993 refused the connection. Check the port.")).toBe("رفض سيرفر البريد mail.b.test الاتصال على المنفذ 993. راجع المنفذ.");
  });
});
