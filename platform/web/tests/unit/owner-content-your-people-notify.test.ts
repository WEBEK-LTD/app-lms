import { phoneWith, world, type Phone } from "./owner-content-kit";
import { generateKeyPairSync } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { handOf, openAll, type Hand } from "./owner-content-people-kit";
import { factOf, sectionOf } from "./owner-content-stay-checks";
import type { AnalyticsDailyRow } from "@/lib/analytics/types";
import type { App } from "@/lib/data/types";
import { handleMediaRequest, MediaDisk } from "@/lib/media/disk";
import { days, KEY } from "./helpers";

/** 326 App notifications in Yallapp Business beside its own Notify: the keys push needs, what went out, the automatic ones and the campaigns. */

const SECRET = "test-signing-secret-0123456789abcdef0123456789";
const dir = mkdtempSync(path.join(tmpdir(), "yallapp-campaigns-"));
vi.stubEnv("ENCRYPTION_KEY", KEY.toString("hex"));
vi.stubEnv("APP_URL", "https://yallapp.test");
vi.stubEnv("YALLAPP_MEDIA_DIR", dir);
vi.stubGlobal("fetch", async (url: string | URL, init?: RequestInit) => {
  if (!String(url).startsWith("https://yallapp.test/media/")) throw new Error(`No network in tests: ${url}`);
  const headers = new Headers(init?.headers);
  if (init?.body instanceof ArrayBuffer) headers.set("content-length", String(init.body.byteLength));
  return handleMediaRequest(new MediaDisk(dir), new Request(url, { ...init, headers }), new URL(url).pathname.slice("/media".length), SECRET);
});
vi.mock("@/lib/hosted/apns", async (real) => ({ ...(await real<object>()), checkApnsKey: async () => ({ ok: true }) }));
vi.mock("@/lib/hosted/push", async (real) => ({ ...(await real<object>()), sendPush: async () => ({ sent: 0, failed: 0, dead: [], errors: [] }) }));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

const SHOP = { appType: "store", connector: { kind: "catalog" }, appName: "Nour", timeZone: "Africa/Cairo" } as const;
const ACCOUNT = JSON.stringify({ type: "service_account", project_id: "nour-shop", client_email: "push@nour-shop.iam.gserviceaccount.com", private_key: generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey.export({ type: "pkcs8", format: "pem" }), token_uri: "https://oauth2.googleapis.com/token" });
let phone: Phone;
let hand: Hand;
const start = async (app: Partial<App> & Pick<App, "appType">) => {
  phone = await phoneWith(app);
  hand = handOf(phone);
};
beforeEach(() => start(SHOP));
const person = (name: string) => world.store.createHostedUser({ appId: phone.app.id, phone: `+20100000${1000 + Math.floor(name.length * 37)}`, name, email: null, city: null, now: days(-3) });
const row = (metric: string, value: number, key = "", label: string | null = null) => ({ metric, key, label, value }) as AnalyticsDailyRow;

describe("326 push and its keys", () => {
  it("adds the Firebase key from a file, says whose it is, and takes it off", async () => {
    const before = await hand.page("push-setup");
    expect(before.status.label).toBe("Inbox only");
    expect(sectionOf(before, "Push")).toMatchObject({ actions: [{ id: "save_key", fields: [{ type: "file", accept: [".json"] }] }] });
    expect((await hand.press("push-setup", "save_key", { item: "page", values: { serviceAccount: await hand.upload("x.json", "{}") } })).body.errors.serviceAccount).toContain("This isn't a service account key.");
    const saved = await hand.press("push-setup", "save_key", { item: "page", values: { serviceAccount: await hand.upload("nour.json", ACCOUNT) } });
    expect(saved).toMatchObject({ status: 200, body: { message: "Push is on for Firebase project nour-shop.", item: { status: { label: "Push on", tone: "good" } } } });
    expect((await hand.app()).firebaseServiceAccountEncrypted).toBeTruthy();
    expect(JSON.stringify(saved.body)).not.toContain("PRIVATE KEY");
    expect(sectionOf(saved.body.item, "Push")!.text).toBe("On · Firebase project nour-shop");
    await openAll(phone, ["push-setup"]);
    expect((await hand.press("push-setup", "remove_key", { item: "page" })).status).toBe(200);
    expect((await hand.app()).firebaseServiceAccountEncrypted).toBeNull();
  });

  it("takes the iPhone key of an app whose push Yallapp sets up", async () => {
    await start({ ...SHOP, pushSetup: "yallapp", iosBundleId: "com.nour.shop", appleTeamId: "TEAM123456" });
    const p8 = generateKeyPairSync("ec", { namedCurve: "prime256v1" }).privateKey.export({ type: "pkcs8", format: "pem" }) as string;
    const page = await hand.page("push-setup");
    expect(sectionOf(page, "iPhone notifications")).toMatchObject({ actions: [{ id: "save_apns", values: { apnsTeamId: "TEAM123456" } }] });
    const saved = await hand.press("push-setup", "save_apns", { item: "page", values: { apnsKeyFile: await hand.upload("AuthKey_ABCDE12345.p8", p8), apnsKeyId: "", apnsTeamId: "TEAM123456" } });
    expect(saved.body.message).toContain("Apple accepted the key for com.nour.shop.");
    expect(await hand.app()).toMatchObject({ apnsKeyId: "ABCDE12345", apnsTeamId: "TEAM123456" });
    await openAll(phone, ["push-setup"], { names: /^(Key|Team) ID$/ });
    expect((await hand.press("push-setup", "remove_apns", { item: "page" })).status).toBe(200);
    expect((await hand.app()).apnsKeyId).toBeNull();
  });
});

describe("326 what went out", () => {
  it("shows each notification with the phones it reached and who opened it", async () => {
    await person("Omar");
    const one = await world.store.createHostedNotification({ appId: phone.app.id, userId: null, title: "New roses", body: "Fresh this morning", link: "https://shop.test/roses", createdAt: days(-2) });
    await world.store.saveAnalyticsDaily(phone.app.id, days(-2).toISOString().slice(0, 10), [row("push_sent", 50, String(one.id), "New roses"), row("push_open", 20, `id:${one.id}`, "announcement")]);
    const list = await hand.get("sent-notifications");
    expect(list.head[0].tiles).toEqual([
      { label: "Sent", value: "1", detail: "Reached 50 phones" },
      { label: "Opened", value: "20", detail: "40% opened" },
      { label: "Scheduled", value: "0" },
      { label: "Customers signed in", value: "1" },
    ]);
    const item = await hand.get(`sent-notifications/items/${one.id}`);
    expect([factOf(item, "Phones"), factOf(item, "Opened"), factOf(item, "Open rate"), factOf(item, "Opens")]).toEqual(["50", "20", "40%", "https://shop.test/roses"]);
    await openAll(phone, ["sent-notifications"]);
  });

  it("turns each automatic one on or off, beside its numbers", async () => {
    await world.store.saveAnalyticsDaily(phone.app.id, days(-2).toISOString().slice(0, 10), [row("auto_sent", 7, "cart_left"), row("push_open", 2, "type:cart_left")]);
    const form = await hand.form("auto-notifications");
    expect(form.fields.map((f: { name: string }) => f.name)).toEqual(["auto_cart_left", "auto_order_update", "auto_back_in_stock"]);
    expect(form.fields[0].hint).toContain("Last 30 days: 7 people · 2 opened");
    expect(await hand.settle("auto-notifications", { auto_cart_left: "" })).toMatchObject({ status: 200, body: { message: "Saved. Your app sends the ones that are on." } });
    expect((await hand.app()).hostedSettings!.autoNotifications).toEqual({ cart_left: false, order_update: true, back_in_stock: true });
    expect((await hand.form("auto-notifications")).head[0].title).toBe("2 of 3 on");
    await openAll(phone, ["auto-notifications"]);
  });
});

describe("326 campaigns", () => {
  const NEW = { title: "Eid offers", body: "Up to half price", open: "link", url: "https://shop.test/eid" };
  const all = () => world.store.listNotificationCampaigns(phone.app.id, 50);

  it("writes one with a picture of the phone, counts its people, sends it and shows how it went", async () => {
    await person("Omar");
    await person("Salma Adel");
    const made = await phone.save("site-campaigns", NEW, { pictures: { picture: { added: [await phone.picture()] } } });
    expect(made).toMatchObject({ status: 201, body: { message: "Saved as a draft." } });
    const [draft] = await all();
    const [file] = await world.store.listMediaFiles(phone.app.id);
    expect(draft).toMatchObject({ title: "Eid offers", status: "draft", link: "https://shop.test/eid", imageUrl: `https://yallapp.test/m/${file!.id}`, audience: { who: "everyone" } });
    expect(String(made.body.id)).toBe(String(draft!.id));

    const counted = await phone.call("POST", `apps/${phone.app.id}/content/site-campaigns/actions/count`, { body: { values: { who: "everyone", inactiveDays: "30", platforms: "[]", languages: "[]", countries: "[]" } } });
    expect(counted.body.message).toBe("2 people right now");
    const buyers = await hand.press("site-campaigns", "count", { values: { who: "buyers" } });
    expect(buyers.body.message).toBe("0 people right now");

    const id = String(draft!.id);
    const sent = await hand.press("site-campaigns", "send", { item: id });
    expect(sent.status).toBe(200);
    expect(sent.body.message).toBeTruthy();
    expect((await all())[0]!.status).toBe("sent");
    const item = sent.body.item;
    expect(item).toMatchObject({ status: { label: "Sent" }, can_edit: false, can_delete: true });
    expect(sectionOf(item, "How it did")).toMatchObject({ tiles: [{ label: "People", value: "2" }, expect.anything(), expect.anything(), { label: "Opened", value: "0" }] });
    expect(sectionOf(item, "Sends")!.lines).toHaveLength(1);
    await openAll(phone, ["site-campaigns"], { names: /^(Android|iPhone|.*\.png)$/ });
    expect((await phone.call("DELETE", `apps/${phone.app.id}/content/site-campaigns/items/${id}`)).status).toBe(204);
    expect(await all()).toEqual([]);
  });

  it("sends it every week or later, stops it, and says what is missing beside its field", async () => {
    const weekly = await phone.save("site-campaigns", { ...NEW, when: "weekly", weekday: "5", time: "18:30", who: "inactive", inactiveDays: "60", platforms: '["ios"]', countries: '["EG","SA"]' });
    expect(weekly.body.message).toBe("Saved. It goes out every week at the time you chose.");
    const id = weekly.body.id;
    expect((await all())[0]).toMatchObject({ repeat: "weekly", weekday: 5, time: "18:30", audience: { who: "inactive", inactiveDays: 60, platforms: ["ios"], countries: ["EG", "SA"] } });
    const item = await hand.get(`site-campaigns/items/${id}`);
    expect(factOf(item, "When")).toContain("Every Friday at 18:30");
    expect(factOf(item, "Countries")).toContain("Egypt");
    expect((await hand.form("site-campaigns", { item: id })).values).toMatchObject({ when: "weekly", weekday: "5", countries: '["EG","SA"]' });
    expect((await hand.press("site-campaigns", "stop", { item: id })).body.message).toBe("Stopped. Nothing more goes out.");
    expect((await hand.get("site-campaigns", { filter: "waiting" })).total).toBe(0);

    const wrong = await phone.save("site-campaigns", { title: "", body: "", open: "link", url: "http://x", when: "later", date: "2020-01-01", time: "" });
    expect(Object.keys(wrong.body.errors).sort()).toEqual(["body", "date", "title", "url"]);
  });

  it("goes through a WordPress app's website to everyone", async () => {
    await start({ appType: "lms", backend: "wordpress", siteUrl: "https://academy.test" });
    expect((await hand.ids()).filter((id) => ["site-campaigns", "sent-notifications", "auto-notifications"].includes(id))).toEqual(["site-campaigns"]);
    const form = await hand.form("site-campaigns");
    expect(form.fields.some((f: { name: string }) => f.name === "who")).toBe(false);
    expect((await hand.get("site-campaigns")).tools).toBeUndefined();
    expect((await phone.save("site-campaigns", NEW)).body.message).toBe("Saved as a draft.");
    await openAll(phone, ["site-campaigns"], { names: /^(Android|iPhone|.*\.png)$/ });
  });
});
