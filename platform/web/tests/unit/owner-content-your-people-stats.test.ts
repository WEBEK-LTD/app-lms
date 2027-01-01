import { phoneWith, world, type Phone } from "./owner-content-kit";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { handOf, openAll, type Hand } from "./owner-content-people-kit";
import { sectionOf } from "./owner-content-stay-checks";
import type { AnalyticsDailyRow } from "@/lib/analytics/types";
import type { App, ChatReport } from "@/lib/data/types";
import { DEFAULT_SCHOOL_MESSAGES, openSchoolConversation, schoolWorld } from "@/lib/school/messages";
import { schoolSettingsOf } from "@/lib/school/settings";
import { days } from "./helpers";

/** 326 The whole of Analytics, and what the phone's own Chat doesn't have, in Yallapp Business. */

vi.stubEnv("APP_URL", "https://yallapp.test");
const row = (metric: string, value: number, key = "", label: string | null = null) => ({ metric, key, label, value }) as AnalyticsDailyRow;
const dayOf = (ago: number) => days(-ago).toISOString().slice(0, 10);
let phone: Phone;
let hand: Hand;
const start = async (app: Partial<App> & Pick<App, "appType">) => {
  phone = await phoneWith(app);
  hand = handOf(phone);
};
/* eslint-disable @typescript-eslint/no-explicit-any */

describe("326 Analytics", () => {
  beforeEach(async () => {
    await start({ appType: "store", connector: { kind: "catalog" }, appName: "Nour", timeZone: "Africa/Cairo" });
    const s = world.store;
    await s.saveAnalyticsDaily(phone.app.id, dayOf(3), [row("done", 1), row("installs", 10), row("active", 40), row("sessions", 100), row("active_7", 90), row("active_30", 200), row("platform", 30, "android"), row("platform", 10, "ios"), row("screen", 70, "home"), row("country", 40, "EG"), row("language", 40, "ar"), row("version", 40, "1.2.0"), row("link_source", 5, "link"), row("link_source", 3, "qr"), row("campaign", 8, "summer-sale"), row("search", 9, "roses"), row("push_sent", 50, "9", "Sale"), row("push_open", 20, "id:9", "announcement")]);
    await s.saveAnalyticsDaily(phone.app.id, dayOf(35), [row("done", 1), row("installs", 5), row("active", 20), row("sessions", 30)]);
  });

  it("shows the days chosen beside the ones before, and gives them as a CSV", async () => {
    const page = await hand.page("app-analytics");
    expect(page.picks.map((p: any) => [p.name, p.value])).toEqual([["range", "30"]]);
    const summary = page.sections.find((s: any) => s.title === "Summary");
    expect(summary.tiles[0]).toMatchObject({ label: "Installs", value: "10", change: "Up 100% vs previous 30 days", tone: "good" });
    expect(page.sections.find((s: any) => s.title === "Platforms").chart).toMatchObject({ kind: "bars", labels: ["Android", "iOS"], series: [{ values: [30, 10], texts: ["30 · 75%", "10 · 25%"] }] });
    expect(page.sections.find((s: any) => s.title === "Daily active users").chart).toMatchObject({ kind: "line", series: [{ name: "Last 30 days" }, { name: "Previous 30 days" }] });
    expect(page.sections.find((s: any) => s.title === "Notifications you sent").table.rows[0].cells.slice(2)).toEqual(["50", "20", "40.0%"]);
    expect(page.sections.find((s: any) => s.title === "Sales").tiles.map((t: any) => t.label)).toContain("Revenue");
    expect(page.sections.some((s: any) => s.title === "Screenshots taken")).toBe(false);

    const file = await hand.file("app-analytics", "csv", "page", { "pick.range": "7" });
    expect(file.name).toMatch(/^analytics-\d{4}-\d{2}-\d{2}-to-\d{4}-\d{2}-\d{2}\.csv$/);
    expect(file.text.startsWith("\uFEFF")).toBe(true);
    const custom = await hand.page("app-analytics", { "pick.range": "custom", "pick.from": dayOf(36), "pick.to": dayOf(34) });
    expect(custom.picks.map((p: any) => p.value)).toEqual(["custom", dayOf(36), dayOf(34)]);
    expect(custom.sections.find((s: any) => s.title === "Summary").tiles[0].value).toBe("5");
  });

  it("keeps the time zone and the weekly email, and makes links with a QR code", async () => {
    expect((await hand.press("app-analytics", "zone", { item: "page", values: { zone: "Mars/One" } })).body.errors).toEqual({ zone: "Choose a time zone from the list." });
    expect((await hand.press("app-analytics", "zone", { item: "page", values: { zone: "Asia/Riyadh" } })).body.message).toBe("Time zone saved: days are counted in Asia/Riyadh from now on.");
    expect((await hand.app()).timeZone).toBe("Asia/Riyadh");
    expect((await hand.press("app-analytics", "weekly_off", { item: "page" })).body.message).toBe("Weekly summary turned off.");
    expect((await hand.app()).weeklySummary).toBe(false);
    expect((await hand.press("app-analytics", "weekly_on", { item: "page" })).status).toBe(200);
    expect((await hand.app()).weeklySummary).toBe(true);

    expect((await hand.press("app-analytics", "link", { item: "page", values: { campaign: "-no" } })).body.errors.campaign).toContain("Use small letters");
    const made = await hand.press("app-analytics", "link", { item: "page", values: { campaign: "Summer-Sale" } });
    expect(made.body.shows[0].facts[0].value).toContain("/page/home?utm_campaign=summer-sale");
    expect(made.body.shows[0].facts[2].to).toMatchObject({ collection: "share-links", item: "summer-sale" });
    const qr = await hand.file("share-links", "qr", "summer-sale");
    expect(qr).toMatchObject({ name: "qr-summer-sale.png", type: "image/png" });
    await openAll(phone, ["app-analytics", "share-links"], { items: { "share-links": ["-", "summer-sale"] }, names: /^(Android|iPhone|summer-sale|qr-.*)$|UTC/ });
  });

  it("shows an app nobody opened yet what to do, and an academy its screenshots", async () => {
    await start({ appType: "lms", connector: { kind: "courses" } });
    const page = await hand.page("app-analytics");
    expect(sectionOf(page, "No usage in this range yet")).toMatchObject({ tone: "info" });
    expect(sectionOf(page, "Screenshots taken")!.text).toContain("No screenshots of protected lessons in this range.");
    await openAll(phone, ["app-analytics"], { names: /UTC/ });
  });
});

describe("326 the chat's switches and a school's conversations", () => {
  it("turns the chat off and on again when the phone's own Chat isn't there any more", async () => {
    await start({ appType: "lms", connector: { kind: "courses" } });
    expect(await hand.settle("chat-settings", { enabled: "" })).toMatchObject({ status: 200, body: { message: "Saved. The app follows it the next time it opens." } });
    expect((await hand.app()).chatSettings).toMatchObject({ enabled: false });
    expect(await hand.ids()).toContain("chat-settings");
    await hand.settle("chat-settings", { enabled: "on", courseGroups: "on" });
    expect((await hand.app()).chatSettings).toMatchObject({ enabled: true, courseGroups: true });
    await openAll(phone, ["chat-settings"]);
  });

  it("writes to the teachers, and shows, closes and cleans their conversations with families", async () => {
    await start({ appType: "school", connector: { kind: "school" } });
    const s = world.store;
    const appId = phone.app.id;
    const made = async (name: string, number: string, values: Record<string, unknown>) => {
      const saved = await phone.save("school-people", { name, phone: number, ...values });
      const user = (await s.createHostedUser({ appId, phone: number, name, email: null, city: null, now: days(-3) }))!;
      await s.updateSchoolPerson(appId, Number(saved.body.id), { userId: user.id }, days(-3));
      return { id: Number(saved.body.id), userId: user.id };
    };
    const teacher = await made("Mona Adel", "+201112223334", { role: "teacher", department: "Science" });
    const klass = (await phone.save("school-classes", { name: "Grade 5 A", grade: "Grade 5", homeroomTeacherId: String(teacher.id) })).body.id;
    await made("Omar Hassan", "+201001234567", { role: "student", classId: klass, code: "1023" });
    const parent = await made("Hassan Ali", "+201007654321", { role: "parent", children: "1023" });

    const list = await hand.get("school-chats");
    expect(list.tools[0].fields[0].options.map((o: any) => o.value)).toEqual(["all", "department:Science", `teacher:${teacher.id}`]);
    expect((await hand.press("school-chats", "write", { values: { to: "all", text: "" } })).body.errors).toEqual({ text: "Write a message or attach a file." });
    expect((await hand.press("school-chats", "write", { values: { to: "all", text: "Meeting at noon" } })).body.message).toBe("Sent to 1 person(s).");

    const app = await hand.app();
    await s.saveSchoolSettings(appId, { ...schoolSettingsOf(await s.getSchoolSettings(appId), app), messages: { ...DEFAULT_SCHOOL_MESSAGES, with: "parents" } });
    const opened = await openSchoolConversation(s, app, await schoolWorld(s, app), teacher.userId, parent.id, days(-1));
    if (!opened.ok) throw new Error(opened.message);
    const conversation = opened.value;
    const member = (await s.findChatMember(appId, "hosted", String(teacher.userId))) ?? (await s.upsertChatMember({ appId, source: "hosted", externalId: String(teacher.userId), name: "Mona Adel", imageUrl: null }, days(-1)));
    const { message } = await s.createChatMessage({ appId, conversationId: conversation.id, senderKind: "member", memberId: member.id, teamUserId: null, teamName: null, clientId: "m-1", text: "Omar did well today", mediaId: null, durationSeconds: null, createdAt: days(-1), deletedAt: null });
    // Private until a message is reported.
    expect((await hand.get("school-chats")).items).toEqual([]);
    expect((await phone.call("GET", `apps/${appId}/content/school-chats/items/${conversation.id}`)).status).toBe(404);
    const report: ChatReport = { id: "22222222-2222-4222-8222-222222222222", appId, conversationId: conversation.id, messageId: message.id, reporterId: member.id, reason: "other", note: null, status: "open", outcome: null, closedBy: null, closedAt: null, createdAt: days(0) };
    await s.createChatReport(report);
    const [line] = (await hand.get("school-chats")).items;
    expect(line).toMatchObject({ title: "Mona Adel · Hassan Ali", subtitle: "Parent of Omar Hassan", status: { label: "Reported" } });
    const item = await hand.get(`school-chats/items/${line.id}`);
    expect(sectionOf(item, "Messages")!.lines[0]).toMatchObject({ detail: "Omar did well today", to: { collection: "school-chat-messages", item: String(message.id), parent: line.id } });
    await openAll(phone, ["school-chats", "school-chat-messages"], { parent: { "school-chat-messages": line.id }, names: /^Mona Adel$/ });

    expect((await hand.press("school-chats", "close", { item: line.id })).body.item).toMatchObject({ status: { label: "Closed" } });
    expect((await s.getChatConversation(appId, line.id))!.closedAt).not.toBeNull();
    expect((await hand.press("school-chats", "reopen", { item: line.id })).body.item.status).toBeNull();
    expect((await phone.call("DELETE", `apps/${appId}/content/school-chat-messages/items/${message.id}`, { query: { parent: line.id } })).status).toBe(204);
    expect((await s.getChatMessage(appId, message.id))!.deletedAt).not.toBeNull();
  });
});
