import { teamWith, textsOf, walk, type Team } from "./admin-content-kit";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { hashPassword } from "@/lib/auth/password";
import { totpCode, totpStep } from "@/lib/auth/totp";
import { MailServerError, type MailTarget } from "@/lib/staff/mail/server";

/** 326 The admin's switches, team, mailboxes and own account in Yallapp Business. */

// The mail servers: one password is right, and a box is empty.
vi.mock("@/lib/net/addresses", async (original) => ({ ...(await original<object>()), resolveHost: async () => ["203.0.113.5"] }));
const refuse = (side: "imap" | "smtp", target: MailTarget) => {
  if (target.password !== "right") throw new MailServerError("auth", side, side === "imap" ? "The mail server refused the username or password. Gmail, Yandex and Zoho need an app password here." : "The sending server refused the username or password. Gmail, Yandex and Zoho need an app password here.");
};
vi.mock("@/lib/staff/mail/imap", async (original) => ({
  ...(await original<object>()),
  imapConnector: () => async (target: MailTarget) => {
    refuse("imap", target);
    return { folders: async () => ({ sent: "Sent", archive: null, trash: null }), open: async () => ({ uidValidity: "1", exists: 0 }), since: async () => [], after: async () => [], read: async () => [], flags: async () => [], setSeen: async () => undefined, move: async () => null, append: async () => null, part: async () => null, close: async () => undefined };
  },
}));
vi.mock("@/lib/staff/mail/smtp", async (original) => ({ ...(await original<object>()), smtpChecker: () => async (target: MailTarget) => refuse("smtp", target) }));

let team: Team;
beforeEach(async () => {
  team = await teamWith();
});

const member = async (email: string, role: "admin" | "support" | "viewer" = "support") => {
  const user = await team.store.createUser({ email, name: email.split("@")[0]!, passwordHash: "x", now: new Date() });
  await team.store.saveAdminMember({ userId: user.id, role, addedBy: "boss@yallapp.test", addedAt: new Date(), updatedAt: new Date() });
  return user.id;
};
const setting = async (key: string) => (await team.store.listPlatformSettings()).find((s) => s.key === key)?.value as Record<string, unknown> | undefined;

describe("326 switches from the phone", () => {
  it("turns some off for everyone, each family apart", async () => {
    const form = await team.form("switches");
    expect(form.values["app_type:store"]).toBe("on");
    expect(form.values["app_type:food"]).toBeUndefined();
    expect((await team.save("switches", { "app_type:store": "", "website:shopify": "" }, { single: true })).body.message).toBe("Switches saved. The dashboard follows them now.");
    expect(await setting("switches")).toMatchObject({ off: ["app_type:store", "website:shopify"] });
    // Studio's own are another form: the regular ones stay as they are.
    await team.save("switches", { "app_type:food": "", "app_type:community": "on" }, { single: true, picks: { family: "studio" } });
    expect(await setting("switches")).toMatchObject({ off: ["app_type:food", "app_type:store", "website:shopify"], on: ["app_type:community"] });
    expect((await team.save("switches", {}, { single: true })).body.message).toBe("Nothing changed.");
  });
});

describe("326 the team from the phone", () => {
  it("invites someone with their link shown once, changes and removes them", async () => {
    const invited = await team.act("team", "invite", { values: { name: "Omar", email: "omar@example.com", role: "support" } });
    expect(invited.status, JSON.stringify(invited.body)).toBe(200);
    expect(textsOf(invited.body.shows).find((t) => t.includes("/reset-password?token="))).toBeTruthy();
    const id = (await team.store.getUserByEmail("omar@example.com"))!.id;
    expect(JSON.stringify(await team.item("team", id))).not.toContain("reset-password");
    expect((await team.act("team", "invite", { values: { name: "Omar", email: "omar@example.com", role: "support" } })).body.errors.email).toBe("This person is on the team already.");

    const changed = await team.act("team", "role", { id, values: { role: "viewer" } });
    expect(changed.body).toMatchObject({ message: "Role changed.", item: { status: { label: "Viewer" } } });
    expect((await team.store.getAdminMember(id))!.role).toBe("viewer");
    expect((await team.remove("team", id)).status).toBe(204);
    expect(await team.store.getAdminMember(id)).toBeNull();
    const me = await team.item("team", team.user.id);
    expect(me).toMatchObject({ can_delete: false, can_edit: true });
    expect(me.actions).toEqual([]);
    expect((await team.remove("team", team.user.id)).status).toBe(409);
  });

  it("keeps a contact card with its photo, and says what is wrong beside its field", async () => {
    const id = await member("sara@example.com");
    const saved = await team.save("team", { whatsapp: "+90 532 123 45 67", days: '["1","2"]', from: "10:00", to: "18:00", accountManager: "on" }, { item: id, pictures: { photo: { kept: [], added: [await team.picture()] } } });
    expect(saved.body.message, JSON.stringify(saved.body)).toBe("Contact card saved.");
    const card = (await team.store.getStaffProfile(id))!;
    expect(card).toMatchObject({ whatsapp: "+905321234567", accountManager: true, hours: { days: [1, 2], from: "10:00", to: "18:00", timezone: "Europe/Istanbul" }, photo: expect.stringMatching(/\.png$/) });
    expect((await team.list("team", { filter: "manager" })).items.map((i: { id: string }) => i.id)).toEqual([id]);
    await team.save("team", { phone: "+90 212 123 45 67" }, { item: id });
    expect(await team.store.getStaffProfile(id)).toMatchObject({ photo: card.photo, phone: "+902121234567" });
    await team.save("team", {}, { item: id, pictures: { photo: { kept: [], added: [] } } });
    expect((await team.store.getStaffProfile(id))!.photo).toBeNull();
    team.speak("ar");
    expect((await team.save("team", { phone: "12", from: "" }, { item: id })).body.errors).toEqual({ phone: expect.stringContaining("رمز الدولة"), from: expect.stringContaining("وقت البداية") });
  });

  it("requires two-step sign-in once the owner has it, and resets a member's", async () => {
    const id = await member("sara@example.com");
    const no = await team.act("team", "require");
    expect(no).toMatchObject({ status: 409, body: { message: expect.stringContaining("for yourself first") } });
    for (const user of [id, team.user.id]) {
      await team.store.saveTwoFactorSetup(user, "sealed", new Date());
      await team.store.enableTwoFactor(user, 1, [], new Date());
    }
    expect((await team.act("team", "require")).body.message).toContain("is now required");
    expect(await setting("security")).toEqual({ requireTeamTwoStep: true });
    expect((await team.act("team", "optional")).body.message).toContain("no longer required");
    expect((await team.act("team", "reset-two-step", { id })).body.message).toContain("was reset");
    expect(await team.store.getTwoFactor(id)).toBeNull();
    expect((await team.act("team", "reset-two-step", { id: team.user.id })).status).toBe(404);
  });
});

describe("326 mailboxes from the phone", () => {
  const box = { whose: "team", preset: "cpanel", address: "info@example.com", name: "Info", password: "right", imap_host: "mail.example.com" };

  it("tests and connects a team mailbox, its password unseen, and who uses it", async () => {
    const sara = await member("sara@example.com");
    expect((await team.list("mailboxes")).tools ?? []).toEqual([]);
    expect((await team.form("mailboxes")).tools.map((t: { id: string }) => t.id)).toEqual(["test"]);
    const values = { ...(await team.form("mailboxes")).values, ...box };
    const wrong = await team.act("mailboxes", "test", { values: { ...values, password: "wrong" } });
    expect(wrong.status, JSON.stringify(wrong.body)).toBe(200);
    expect(wrong.body.shows[0].lines.map((l: { status: { label: string } }) => l.status.label)).toEqual(["Failed", "Failed"]);
    expect((await team.act("mailboxes", "test", { values })).body.shows[0].lines[0]).toMatchObject({ title: "Reading", detail: "Signed in" });
    expect(await team.staff.listMailboxes()).toEqual([]);

    expect((await team.save("mailboxes", { ...box, password: "wrong" })).body.message).toContain("refused the username or password");
    expect((await team.save("mailboxes", { ...box, address: "x" })).body.errors.address).toContain("Enter the mailbox's address");
    const made = await team.save("mailboxes", { ...box, people: JSON.stringify([sara]) });
    expect(made.status, JSON.stringify(made.body)).toBe(201);
    const id = made.body.id as string;
    const m = (await team.staff.getMailbox(id))!;
    expect(m).toMatchObject({ address: "info@example.com", ownerUserId: null, imapPort: 993, smtpHost: "mail.example.com" });
    expect(await team.staff.listMailboxPeople()).toEqual([expect.objectContaining({ mailboxId: id, userId: sara })]);
    const seen = JSON.stringify([await team.item("mailboxes", id), await team.form("mailboxes", { item: id })]);
    expect(seen).not.toMatch(/"right"|asswordEncrypted/);
    expect(seen).not.toContain(m.passwordEncrypted);

    await team.save("mailboxes", { name: "Front desk", colour: "#2E8B57" }, { item: id });
    expect(await team.staff.getMailbox(id)).toMatchObject({ name: "Front desk", colour: "#2E8B57", passwordEncrypted: m.passwordEncrypted });
    expect((await team.save("mailboxes", { imap_host: "other.example.com" }, { item: id })).body.errors.password).toContain("type the password again");
    await team.act("mailboxes", "people", { id, values: { people: "[]" } });
    expect(await team.staff.listMailboxPeople()).toEqual([]);
    await team.act("mailboxes", "off", { id });
    expect((await team.staff.getMailbox(id))!.enabled).toBe(false);
    await team.act("mailboxes", "on", { id });
    const checked = await team.act("mailboxes", "check", { id });
    expect(checked.body.item.status.label).toBe("Connected");
    expect((await team.remove("mailboxes", id)).status).toBe(204);
    expect(await team.staff.listMailboxes()).toEqual([]);
  });

  it("lets anyone connect their own, which the owners only see and remove", async () => {
    team = await teamWith("viewer");
    const fields = (await team.form("mailboxes")).fields.map((f: { name: string }) => f.name);
    expect(fields).not.toContain("whose");
    const made = await team.save("mailboxes", { ...box, whose: "", preset: "gmail", address: "me@gmail.test", imap_host: "" });
    expect(made.status, JSON.stringify(made.body)).toBe(201);
    const own = (await team.staff.listMailboxes())[0]!;
    expect(own).toMatchObject({ ownerUserId: team.user.id, imapHost: "imap.gmail.com", smtpHost: "smtp.gmail.com" });

    team = await teamWith();
    await team.staff.createMailbox({ ...own, ownerUserId: await member("sara@example.com") });
    const other = await team.item("mailboxes", own.id);
    expect(other).toMatchObject({ title: "me@gmail.test", can_edit: false, can_delete: true, actions: [] });
    expect(JSON.stringify(other)).not.toContain("imap.gmail.com");
    expect((await team.remove("mailboxes", own.id)).status).toBe(204);
  });
});

describe("326 your account from the phone", () => {
  const codeOf = (key: string, steps = 0) => totpCode(key.replace(/\s/g, ""), totpStep(new Date()) + steps);
  const actions = (page: { sections: { actions?: { id: string }[] }[] }) => page.sections[0]!.actions!.map((a) => a.id);

  it("sets up two-step sign-in, shows the codes once, renews them and turns it off", async () => {
    await team.store.updateUser(team.user.id, { passwordHash: await hashPassword("a-long-password") }, new Date());
    expect(actions(await team.item("account"))).toEqual(["start"]);
    const started = await team.act("account", "start", { id: "page" });
    expect(started.status, JSON.stringify(started.body)).toBe(200);
    const [key, address] = started.body.item.sections[0].facts.map((f: { value: string }) => f.value);
    expect(address).toMatch(/^otpauth:\/\/totp\/.*secret=/);
    await team.act("account", "cancel", { id: "page" });
    expect(actions(await team.item("account"))).toEqual(["start"]);

    const again = (await team.act("account", "start", { id: "page" })).body.item.sections[0].facts[0].value as string;
    expect(again).not.toBe(key);
    expect((await team.act("account", "confirm", { id: "page", values: { code: "12" } })).body.errors.code).toContain("6-digit");
    const on = await team.act("account", "confirm", { id: "page", values: { code: codeOf(again, -1) } });
    expect(on.status, JSON.stringify(on.body)).toBe(200);
    const codes = on.body.shows[0].facts.map((f: { value: string }) => f.value) as string[];
    expect(codes).toHaveLength(10);
    const page = JSON.stringify(await team.item("account"));
    expect(page).not.toContain(codes[0]);
    expect(page).not.toContain(again);

    const renewed = await team.act("account", "renew", { id: "page", values: { code: codeOf(again) } });
    expect(renewed.body.shows[0].facts).toHaveLength(10);
    const recovery = renewed.body.shows[0].facts[0].value as string;
    expect((await team.act("account", "turn-off", { id: "page", values: { currentPassword: "wrong", code: recovery } })).body.errors.currentPassword).toBe("The password is incorrect.");
    const off = await team.act("account", "turn-off", { id: "page", values: { currentPassword: "a-long-password", code: recovery } });
    expect(off.body.message).toBe("Two-step sign-in is off.");
    expect(await team.store.getTwoFactor(team.user.id)).toBeNull();
    // The phone stays signed in.
    expect(actions(await team.item("account"))).toEqual(["start"]);
  });

  it("signs out everywhere, this phone too, as the website says", async () => {
    const out = await team.act("account", "everywhere", { id: "page" });
    expect(out).toMatchObject({ status: 200, body: { message: "You're signed out of all devices, this phone too." } });
    expect(await team.staff.listDevices(team.user.id)).toEqual([]);
    expect((await team.call("GET", "content")).status).toBe(401);
  });
});

describe("326 the platform's pages", () => {
  it("are read by every role, and changed by who may", async () => {
    team = await teamWith("admin");
    expect((await team.act("team", "invite", { values: { name: "Omar", email: "omar@example.com", role: "support" } })).status).toBe(403);
    expect((await team.item("team", team.user.id)).can_edit).toBe(false);
    team = await teamWith("viewer");
    expect((await team.form("switches")).can_save).toBe(false);
    expect((await team.save("switches", {}, { single: true })).status).toBe(403);
    expect((await team.list("team")).tools ?? []).toEqual([]);
  });

  it("open in three languages", async () => {
    const sara = await member("sara@example.com");
    await team.save("team", { days: '["1"]', from: "10:00", to: "18:00", accountManager: "on" }, { item: sara });
    await team.save("mailboxes", { whose: "team", preset: "cpanel", address: "info@example.com", password: "right", imap_host: "mail.example.com" });
    await team.act("account", "start", { id: "page" });
    await walk(team, ["switches", "team", "mailboxes", "account"], {
      names: [/^(Yallapp Studio|WhatsApp|Gmail|Yandex|Zoho Mail|Shopify|IdeaSoft|ikas|Teachable|Thinkific|SimplyBook\.me|Ticimax|Wix|Salla|Zid|Yalla (LMS|Exams|Seasons|Editor|Store|Agency|Photo|Home|Boards|Fashion|Flora|Menswear|Menswear Next)|LENG)$/, /^UTC/],
    });
  });
});
