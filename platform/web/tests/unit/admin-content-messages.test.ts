import { teamWith, textsOf, walk, type Team } from "./admin-content-kit";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { EMAIL_TEMPLATES, GLOBAL_PLACEHOLDERS } from "@/lib/email/templates";
import { EMAIL_WORDS, PLACEHOLDER_WORDS } from "@/lib/staff/content/collections/messages-emails-words";

/** 326 Admin › Emails and Admin › Announcements in Yallapp Business. */

const mails = vi.hoisted(() => ({ sent: [] as { to: string; subject: string }[], fail: false }));
vi.mock("@/lib/mail", async (original) => ({
  ...(await original<object>()),
  sendMail: async (mail: { to: string; subject: string }) => {
    if (mails.fail) throw new Error("the server is away");
    mails.sent.push(mail);
  },
}));

let team: Team;
beforeEach(async () => {
  // A minute ahead: what an action saves now has already begun for the phone.
  team = await teamWith("owner", new Date(Date.now() + 60_000));
  mails.sent.length = 0;
  mails.fail = false;
});
const ids = (list: { id: string }[]) => list.map((a) => a.id);

describe("326 emails from the phone", () => {
  it("shows each with its placeholders, saves its text, tests it and goes back to the default", async () => {
    const list = await team.list("emails");
    expect(list.total).toBe(EMAIL_TEMPLATES.length);
    const page = await team.item("emails", "build_ready");
    expect(textsOf(page.sections)).toEqual(expect.arrayContaining(["{{build_number}}", "The build's number (per app)"]));
    expect(ids(page.actions)).toEqual(["test"]);

    const form = await team.form("emails", { item: "build_ready" });
    const shown = await team.act("emails", "preview", { of: "build_ready", values: { ...form.values, subject: "Build {{build_number}} is here" } } as never);
    expect(shown.body.shows[0].facts[0].value).toMatch(/^Build \d+ is here$/);
    expect(await team.store.getEmailTemplate("build_ready")).toBeNull();

    expect((await team.save("emails", { subject: "", body: "{{nope}}" }, { item: "build_ready" })).body.errors).toEqual({ subject: "Enter the subject.", body: "{{nope}} isn't a placeholder of this email." });
    const saved = await team.save("emails", { subject: "Build {{build_number}} is here" }, { item: "build_ready" });
    expect(saved.body.message).toBe("The email is saved. The next one sent uses it.");
    expect(await team.store.getEmailTemplate("build_ready")).toMatchObject({ subject: "Build {{build_number}} is here", updatedBy: "boss@yallapp.test" });
    expect((await team.list("emails", { filter: "edited" })).items).toHaveLength(1);

    expect((await team.act("emails", "test", { id: "build_ready" })).body.message).toBe("Test email sent to boss@yallapp.test, with sample values.");
    expect(mails.sent[0]).toMatchObject({ to: "boss@yallapp.test", subject: expect.stringMatching(/^\[Test\] Build \d+ is here/) });
    mails.fail = true;
    team.speak("ar");
    expect(textsOf((await team.act("emails", "test", { id: "build_ready" })).body).join()).toContain("تعذر إرسال الرسالة: the server is away.");
    team.speak("en");

    await team.act("emails", "reset", { id: "build_ready" });
    expect(await team.store.getEmailTemplate("build_ready")).toBeNull();
  });

  it("names every email and placeholder in Arabic and Turkish", () => {
    expect(EMAIL_TEMPLATES.filter((t) => !EMAIL_WORDS[t.key]).map((t) => t.key)).toEqual([]);
    expect([...EMAIL_TEMPLATES.flatMap((t) => t.placeholders), ...GLOBAL_PLACEHOLDERS].filter((p) => !PLACEHOLDER_WORDS[p.description]).map((p) => p.description)).toEqual([]);
  });
});

describe("326 announcements from the phone", () => {
  const add = async (values: Record<string, unknown> = {}) => {
    const made = await team.save("announcements", { title: "New look", body: "It is **here**.", ...values });
    expect(made.body).toMatchObject({ id: expect.any(String) });
    return made.body.id as string;
  };

  it("previews, publishes, changes, emails, ends and deletes one", async () => {
    const form = await team.form("announcements");
    expect(form.values).toMatchObject({ audience: "all", kind: "announcement", placement: "banner", severity: "info" });
    const shown = await team.act("announcements", "preview", { values: { ...form.values, title: "New look", body: "It is **here**.", titleAr: "شكل جديد", bodyAr: "وصل" } });
    expect(shown.body.shows.map((s: { html: string }) => s.html)).toEqual([expect.stringContaining("<strong>here</strong>"), expect.stringContaining('dir="rtl"')]);
    expect(await team.store.listAnnouncements()).toEqual([]);

    const id = await add({ audience: "plan", plans: '["pro"]', kind: "offer", placement: "bell", severity: "warning", linkUrl: "/pricing", linkLabel: "See it", titleAr: "شكل جديد", bodyAr: "وصل", endsAt: "2099-01-01T10:00" });
    expect(await team.store.getAnnouncement(id)).toMatchObject({ audience: { kind: "plan", plans: ["pro"] }, kind: "offer", showAsBanner: false, severity: "warning", linkUrl: "/pricing", titleAr: "شكل جديد", endsAt: new Date("2099-01-01T10:00:00Z") });
    const page = await team.item("announcements", id);
    expect(page.status.label).toBe("Showing");
    expect(textsOf(page.sections)).toContain("https://yallapp.test/pricing");

    expect((await team.save("announcements", { title: "Newer look" }, { item: id })).body.message).toBe("Announcement saved.");
    expect(await team.store.getAnnouncement(id)).toMatchObject({ title: "Newer look", audience: { plans: ["pro"] } });
    expect((await team.act("announcements", "email", { id })).body.message).toBe("Emailed to 0 clients.");
    const ended = await team.act("announcements", "end", { id });
    expect(ended.body).toMatchObject({ message: "Announcement ended. It's no longer on any dashboard.", item: { status: { label: "Ended" } } });
    expect(ids(ended.body.item.actions)).toEqual(["email"]);
    expect((await team.remove("announcements", id)).status).toBe(204);
    expect(await team.store.listAnnouncements()).toEqual([]);
  });

  it("emails a new one at once to the clients it is for", async () => {
    const user = await team.store.createUser({ email: "client@example.com", name: "Client", passwordHash: "x", now: new Date() });
    await team.store.createClient({ userId: user.id, now: new Date() } as never);
    const made = await team.save("announcements", { title: "News", body: "Hello", email: "on" });
    expect(made.body.message).toBe("Announcement published and emailed to 1 clients.");
    expect(mails.sent).toMatchObject([{ to: "client@example.com" }]);
  });

  it("says what is wrong beside its field", async () => {
    team.speak("tr");
    const wrong = await team.save("announcements", { title: "", body: "<b>x</b>", audience: "state", titleTr: "Başlık", linkUrl: "nope" });
    expect(wrong.body.errors).toEqual({ title: "Bir başlık yazın.", body: expect.stringContaining("HTML kullanılamaz"), audience: "En az bir durum seçin.", bodyTr: "Mesajı da yazın veya başlığı kaldırın.", linkUrl: expect.stringContaining("https://") });
  });

  it("is read by every role and changed by who may", async () => {
    team = await teamWith("viewer");
    const menu = (await team.menu()).items;
    expect(menu.find((i) => i.id === "announcements")).toMatchObject({ read_only: true });
    expect(menu.find((i) => i.id === "emails")).toMatchObject({ read_only: true });
    expect((await team.item("emails", "build_ready")).actions.map((a: { id: string }) => a.id)).toEqual(["test"]);
    expect((await team.save("emails", { subject: "X" }, { item: "build_ready" })).status).toBe(403);
  });

  it("opens in three languages", async () => {
    await add({ audience: "state", states: '["active"]' });
    await team.save("emails", { subject: "Mine" }, { item: "build_ready" });
    await walk(team, ["emails", "announcements"], { names: [/^(Starter|Growth|Pro|Business|Studio .*|Plan \d+)$/] });
    team.speak("ar");
    for (const t of EMAIL_TEMPLATES) expect((await team.item("emails", t.key)).title, t.key).toMatch(/[\u0600-\u06ff]/);
  });
});
