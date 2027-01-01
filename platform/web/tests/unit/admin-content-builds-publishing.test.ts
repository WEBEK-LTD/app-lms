import { teamWith, textsOf, walk, type Team } from "./admin-content-kit";
import { generateKeyPairSync } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { activateClient } from "@/lib/admin/clients";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { newId } from "@/lib/crypto/tokens";
import { customAppKit } from "@/lib/custom-apps";
import { BEDO_PRO_SEED } from "@/lib/custom-apps/seed";
import { DEFAULT_HOSTED_SETTINGS, type App, type Build, type FileRequest } from "@/lib/data/types";
import { PLAY_CHECK_TEXT } from "@/lib/publishing/play-auto";
import { newPublishingRequest } from "@/lib/publishing/steps";
import { KEY } from "./helpers";

/** 326 Admin › Build queue, File requests, Publishing, Publishing accounts and Custom apps in Yallapp Business. */

const DAY = 86_400_000;
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");

let team: Team;
beforeEach(async () => {
  team = await teamWith();
  vi.stubEnv("FILES_BASE_URL", "https://files.yallapp.test");
  vi.stubEnv("FILES_SIGNING_SECRET", "files-secret-0123456789abcdef0123456789");
});
afterEach(() => {
  vi.unstubAllGlobals();
});

async function client(name: string, patch: Partial<App> = {}, { plan = true } = {}) {
  const now = new Date();
  const slug = name.toLowerCase().replace(/\W+/g, "-");
  const made = await registerClient(team.store, { name, email: `${slug}@client.test`, whatsapp: "+201000002540", siteUrl: null, password: null } as never, now);
  const app: App = { ...newApp(made.client.id, null, now, "store"), appName: `${name} App`, androidPackage: "com.rose.shop", ...patch };
  await team.store.createApp(app);
  if (plan) await activateClient(team.store, { clientId: made.client.id, appId: app.id, plan: "pro", activeUntil: new Date(now.getTime() + 300 * DAY), paymentNote: "bank" } as never, KEY, now);
  return { ...made, app };
}

async function build(app: App, patch: Partial<Build> = {}): Promise<Build> {
  const now = new Date(Date.now() - 3_600_000);
  return team.store.createBuild({
    id: newId(),
    clientId: app.clientId,
    appId: app.id,
    versionName: "1.2.0",
    status: "ready",
    stages: { queued: "done", android: "done", ios: "skipped", upload_play: "skipped", upload_testflight: "skipped" },
    config: {} as Build["config"],
    storeListing: { storeTitle: "", shortDescription: "", fullDescription: "", supportEmail: "", privacyUrl: "" },
    autoPublish: true,
    artifacts: [
      { kind: "aab", url: "https://files.yallapp.test/builds/x/app.aab" },
      { kind: "keystore", url: "https://files.yallapp.test/builds/x/key.zip" },
    ],
    message: null,
    logUrl: null,
    createdAt: now,
    startedAt: now,
    finishedAt: new Date(now.getTime() + 20 * 60_000),
    updatedAt: now,
    ...patch,
  });
}

type Page = { sections: { title: string | null; facts: { label: string; value: string; kind: string }[]; lines: { title: string; status?: { label: string } }[]; actions?: { id: string; fields: { name: string }[]; values: Record<string, string> }[] }[] };
const fact = (page: Page, label: string) => page.sections.flatMap((s) => s.facts).find((f) => f.label === label);
const button = (page: Page, id: string) => page.sections.flatMap((s) => s.actions ?? []).find((a) => a.id === id);

describe("326 the build queue from the phone", () => {
  it("lists builds by status, and shows why one failed, its files and its times", async () => {
    const { app } = await client("Rose");
    await build(app, { status: "queued", artifacts: [], finishedAt: null, startedAt: null });
    const failed = await build(app, { status: "failed", failure: { code: "ios_bundle_id_taken", stage: "ios", log: "error: no profile" } as Build["failure"], logUrl: "https://github.com/x/actions/runs/1" });
    const list = await team.list("builds");
    expect(list.total).toBe(2);
    expect(list.head[1].tiles.map((t: { value: string }) => t.value)).toEqual(["1", "0", "1", "0", "0%"]);
    expect((await team.list("builds", { filter: "failed" })).items).toMatchObject([{ id: failed.id, title: "Rose App", status: { label: "Didn't finish", tone: "bad" } }]);
    expect((await team.list("builds", { q: "nobody" })).items).toEqual([]);

    const page = await team.item("builds", failed.id);
    expect(textsOf(page.sections)).toEqual(expect.arrayContaining(["ios_bundle_id_taken (ios): Apple refused to register the App ID: the bundle ID belongs to another team.", "error: no profile"]));
    expect(fact(page, "Took")!.value).toBe("20 min");
    expect(fact(page, "Android App Bundle (.aab)")).toMatchObject({ kind: "link", value: expect.stringMatching(/^https:\/\/files\.yallapp\.test\/builds\/x\/app\.aab\?expires=\d+&sig=/) });
    team.speak("ar");
    expect(textsOf((await team.item("builds", failed.id)).sections).join(" ")).toContain("رفضت Apple تسجيل معرّف التطبيق");
  });

  it("closes one that stopped, and says why one can't run again", async () => {
    const { app } = await client("Rose");
    const stuck = await build(app, { status: "building", finishedAt: null, createdAt: new Date(Date.now() - 9 * 3_600_000), updatedAt: new Date(Date.now() - 9 * 3_600_000) });
    const page = await team.item("builds", stuck.id);
    expect(textsOf(page.sections)).toContain("Stalled: no report for hours");
    expect(page.actions.map((a: { id: string }) => a.id)).toEqual(["close"]);
    const closed = await team.act("builds", "close", { id: stuck.id });
    expect(closed.body).toMatchObject({ message: "Marked as not finished. The client can start it again, and was emailed.", item: { status: { label: "Didn't finish" }, actions: [{ id: "rerun" }] } });
    expect((await team.store.getBuild(stuck.id))!.status).toBe("failed");
    expect((await team.act("builds", "rerun", { id: stuck.id })).body).toMatchObject({ code: "refused", message: "The build can't run: the app setup isn't complete." });
  });
});

describe("326 file requests from the phone", () => {
  const ask = async (app: App, patch: Partial<FileRequest> = {}) => {
    const request: FileRequest = { id: newId(), clientId: app.clientId, appId: app.id, variant: "app", kind: "keystore", status: "pending", note: "We move to our own team", askedBy: "rose@client.test", askedName: "Rose", lang: "en", askedAt: new Date(), answeredAt: null, answeredBy: null, answer: null, openUntil: null, downloadedAt: null, downloads: 0, ...patch };
    await team.store.createFileRequest(request);
    return request.id;
  };

  it("approves and rejects with a line for the client", async () => {
    const { app } = await client("Rose");
    const first = await ask(app);
    const second = await ask(app, { kind: "ipa", variant: "staff" });
    expect((await team.menu()).items.find((i) => i.id === "file-requests")).toMatchObject({ count: 2 });
    const page = await team.item("file-requests", first);
    expect(page).toMatchObject({ title: "Android upload key", status: { label: "Waiting" } });
    expect(fact(page, "Plan")!.value).toMatch(/^Plan: Pro, until /);
    expect(textsOf(page)).toContain("We move to our own team");

    const yes = await team.act("file-requests", "approve", { id: first, values: { answer: "Keep it safe" } });
    expect(yes.body).toMatchObject({ message: "Approved: they can download the file for 7 days, and were emailed.", item: { status: { label: "Approved" }, actions: [] } });
    expect(await team.store.getFileRequest(first)).toMatchObject({ status: "approved", answer: "Keep it safe", answeredBy: "boss@yallapp.test" });
    team.speak("ar");
    expect((await team.act("file-requests", "reject", { id: second })).body.message).toMatch(/^تم الرفض/);
    team.speak("en");
    expect((await team.list("file-requests", { filter: "pending" })).items).toEqual([]);
    expect((await team.list("file-requests", { filter: "rejected" })).items[0].title).toBe("iOS build (.ipa) (staff app)");
  });

  it("is answered by who manages builds, and read by everyone", async () => {
    team = await teamWith("viewer");
    const { app } = await client("Rose");
    const id = await ask(app);
    expect((await team.item("file-requests", id)).actions).toEqual([]);
    expect((await team.act("file-requests", "approve", { id })).status).toBe(403);
  });
});

/** Google, answering the edit opened to check a key. */
const google = (status: number) => vi.stubGlobal("fetch", vi.fn(async (input: unknown) => (String(input).includes("oauth2") ? new Response(JSON.stringify({ access_token: "t" }), { status: 200 }) : new Response("{}", { status }))));
const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048, privateKeyEncoding: { type: "pkcs8", format: "pem" }, publicKeyEncoding: { type: "spki", format: "pem" } });
const KEY_FILE = JSON.stringify({ type: "service_account", client_email: "up@rose-shop.test", private_key: privateKey, token_uri: "https://oauth2.googleapis.com/token" });

async function asked(name = "Rose", patch: Partial<App> = {}, options: { plan?: boolean } = {}) {
  const made = await client(name, { publishingMode: "managed", hostedSettings: { ...DEFAULT_HOSTED_SETTINGS, reviewPhone: "+201000000001", reviewCode: "123456" }, backend: "hosted", ...patch }, options);
  const request = newPublishingRequest(made.app, "managed", new Date());
  await team.store.savePublishingRequest(request);
  await team.store.addPublishingEvent({ appId: made.app.id, store: "mode", status: "managed", note: null, actorEmail: "rose@client.test", at: new Date() });
  return { ...made, request };
}

describe("326 publishing from the phone", () => {
  it("moves each store's status, with its note, reason and link", async () => {
    const { app } = await asked();
    await asked("No Plan", {}, { plan: false });
    const list = await team.list("publishing", { filter: "open" });
    expect(list.items).toMatchObject([{ id: app.id, title: "Rose App" }]);
    expect((await team.list("publishing", { filter: "unpaid" })).items).toMatchObject([{ title: "No Plan App", status: { label: "No paid plan" } }]);

    const page = await team.item("publishing", app.id);
    expect(button(page, "store-android")!.values).toMatchObject({ status: "waiting_client" });
    const ready = await team.act("publishing", "store-android", { id: app.id, values: { status: "accounts_ready", note: "We start now" } });
    expect(ready.body.message).toBe("Google Play is now “Accounts ready”. The client has been emailed.");
    expect((await team.store.getPublishingRequest(app.id))!.android).toMatchObject({ status: "accounts_ready", note: "We start now" });
    expect((await team.act("publishing", "store-ios", { id: app.id, values: { status: "live" } })).body.errors.storeUrl).toBe("Add the link to the app's store page.");
    expect((await team.act("publishing", "store-ios", { id: app.id, values: { status: "rejected" } })).body.errors).toHaveProperty("note");
    await team.act("publishing", "store-ios", { id: app.id, values: { status: "rejected", rejection: "sign_in" } });
    expect((await team.store.getPublishingRequest(app.id))!.ios).toMatchObject({ status: "rejected", rejection: "sign_in" });
    team.speak("ar");
    expect((await team.act("publishing", "store-ios", { id: app.id, values: { status: "live", storeUrl: "https://apps.apple.com/app/id1" } })).body.message).toBe("الحالة الآن في App Store: «منشور». وصل العميل بريد بذلك.");
    team.speak("en");

    expect((await team.act("publishing", "notes", { id: app.id, values: { teamNotes: "Call them on Sunday" } })).body.message).toBe("Notes saved.");
    expect(textsOf(await team.item("publishing", app.id))).toEqual(expect.arrayContaining(["Call them on Sunday", "App Store: Rejected", "Asked us to publish the app"]));
    const shown = await team.act("publishing", "reviewer", { id: app.id });
    expect(textsOf(shown.body.shows)).toEqual(expect.arrayContaining(["+201000000001", "123456"]));
  });

  it("connects an app's Google Play key, keeps one that waits for a step, and removes it", async () => {
    const { app } = await asked();
    google(403);
    const waiting = await team.act("publishing", "key-save", { id: app.id, values: { googlePlayFile: await team.upload("key.json", KEY_FILE) } });
    expect(waiting.body.message).toBe(PLAY_CHECK_TEXT.no_access);
    expect(textsOf(waiting.body.item)).toContain("up@rose-shop.test");
    google(200);
    expect((await team.act("publishing", "key-check", { id: app.id })).body.message).toBe(PLAY_CHECK_TEXT.ok);
    expect((await team.act("publishing", "key-save", { id: app.id })).body.errors.googlePlayFile).toBe("Upload the .json key first.");
    expect((await team.act("publishing", "key-save", { id: app.id, values: { googlePlayFile: await team.upload("key.json", "{}") } })).body.errors.googlePlayFile).toContain("service account key");
    expect((await team.act("publishing", "key-remove", { id: app.id })).body.message).toMatch(/^Removed/);
    expect((await team.store.getAppById(app.id))!.googlePlayKeyEncrypted).toBeNull();
  });

  it("lists the versions to send by hand, with their file, until they are sent", async () => {
    const { app } = await asked();
    await team.act("publishing", "store-android", { id: app.id, values: { status: "accounts_ready" } });
    const b = await build(app);
    expect(textsOf((await team.list("publishing")).head).join(" ")).toContain("No Google Play key yet: upload it by hand.");
    const page = await team.item("publishing-versions", b.id);
    expect(page.sections.flatMap((s: Page["sections"][0]) => s.facts).some((f: { kind: string; value: string }) => f.kind === "link" && f.value.includes("app.aab"))).toBe(true);
    expect((await team.act("publishing-versions", "sent", { id: b.id })).body).toEqual({ message: "Version 1.2.0 is marked as sent.", item: null });
    expect((await team.store.getBuild(b.id))!.stages.upload_play).toBe("done");
  });

  it("keeps the publishing accounts, and moves apps between them", async () => {
    const { app } = await asked();
    const add = async (email: string) => (await team.save("publishing-accounts", { email, limit: "" })).body;
    const one = await add("play1@team.test");
    expect(one).toMatchObject({ id: expect.any(String), message: "play1@team.test added. New apps go to the account with the fewest apps." });
    const two = await add("play2@team.test");
    expect((await team.save("publishing-accounts", { email: "play1@team.test", limit: "x" })).body.errors).toEqual({ email: "This account is in the list already.", limit: "Enter a whole number of apps, up to 10,000." });
    expect((await team.save("publishing-accounts", { limit: "3", active: "" }, { item: two.id })).body.message).toBe("play2@team.test saved.");
    expect((await team.list("publishing-accounts")).items[1]).toMatchObject({ status: { label: "0 of 3 apps" }, meta: ["Takes no new apps"] });

    expect((await team.act("publishing", "move", { id: app.id, values: { account: one.id } })).body.message).toMatch(/^Moved to play1@team\.test/);
    expect((await team.remove("publishing-accounts", one.id)).body.message).toMatch(/^play1@team\.test has 1 app/);
    const page = await team.item("publishing-accounts", one.id);
    expect(button(page, "move")!.values).toEqual({ appId: app.id, account: one.id });
    await team.act("publishing-accounts", "move", { id: one.id, values: { appId: app.id, account: two.id } });
    expect((await team.store.getAppById(app.id))!.rollout!.publishingAccount!.id).toBe(two.id);
    expect((await team.remove("publishing-accounts", one.id)).status).toBe(204);
    expect((await team.list("publishing-accounts")).total).toBe(1);
  });

  it("lets support publish but not change the accounts", async () => {
    team = await teamWith("support");
    const { app } = await asked();
    expect((await team.act("publishing", "store-android", { id: app.id, values: { status: "accounts_ready" } })).status).toBe(200);
    expect((await team.save("publishing-accounts", { email: "x@team.test" })).status).toBe(403);
  });
});

const custom = async () => {
  if (!(await team.store.listCustomApps()).length) await team.store.createCustomApp({ ...BEDO_PRO_SEED });
  return (await team.store.listCustomApps())[0]!;
};

describe("326 custom apps from the phone", () => {
  it("adds and changes one, with what is wrong beside its field", async () => {
    for (const x of await team.store.listCustomApps()) await team.store.updateCustomApp(x.id, { slug: "older-app" }, new Date());
    const values = { name: "New App", siteName: "New Site", siteUrl: "https://new.test", status: "draft" };
    expect((await team.save("custom-apps", { ...values, siteUrl: "new.test" })).body.errors).toEqual({ siteUrl: "Type the website's address, starting with https://." });
    const made = await team.save("custom-apps", values);
    expect(made.body).toMatchObject({ id: expect.any(String), message: "New App added." });
    await team.save("custom-apps", { notes: "Theirs", screenshots: "/custom-apps/bedo-pro/01-home.png" }, { item: made.body.id });
    const page = await team.item("custom-apps", made.body.id);
    expect(page).toMatchObject({ link: "https://new.test", image_urls: ["https://yallapp.test/custom-apps/bedo-pro/01-home.png"], status: { label: "Draft" } });
    expect(textsOf(page)).toContain("Theirs");
  });

  it("is assigned to a client found by name, and taken back", async () => {
    const x = await custom();
    const { client: owner, app } = await client("Rose");
    const up = { parent: x.id };
    expect((await team.list("custom-app-clients", { ...up, q: "rose" })).items).toMatchObject([{ id: owner.id, title: "Rose" }]);
    const given = await team.act("custom-app-clients", "assign", { id: owner.id, parent: x.id, values: { appId: app.id } });
    expect(given.body.message).toBe("Bedo Pro assigned to Rose App (rose@client.test). Its next build is made from it.");
    expect((await team.act("custom-app-clients", "assign", { id: owner.id, parent: x.id, values: { appId: app.id } })).status).toBe(409);
    const uses = await team.list("custom-app-uses", up);
    expect(uses.items[0].title).toBe("Rose App (rose@client.test)");
    expect((await team.item("custom-app-uses", uses.items[0].id, up)).delete_text).toMatch(/^Remove Bedo Pro from Rose App/);
    expect(textsOf((await team.form("custom-apps", { item: x.id })).fields).join(" ")).toContain("go back to the normal Yallapp app");
    expect((await team.remove("custom-app-uses", uses.items[0].id, up)).status).toBe(204);
    expect(await team.store.listCustomAppAssignments({ customAppId: x.id })).toEqual([]);
  });

  it("shows what a client changed in Studio, and puts it back", async () => {
    const x = await custom();
    const { app } = await client("Rose");
    await team.store.saveCustomAppLook({ appId: app.id, customAppId: x.id, values: { accent: "#ff0000" }, updatedAt: new Date(), updatedBy: "rose@client.test" });
    expect(textsOf(await team.item("custom-app-looks", app.id, { parent: x.id }))).toContain('"#ff0000"');
    expect((await team.act("custom-app-looks", "reset", { id: app.id, parent: x.id })).body).toEqual({ message: "Back to the defaults.", item: null });
    expect(await team.store.getCustomAppLook(app.id)).toBeNull();
  });

  it("keeps the store kit: its texts, every image to replace, download and put back, and all of them in a zip", async () => {
    const x = await custom();
    const up = { parent: x.id };
    const before = customAppKit({ slug: x.slug, kit: null });
    expect((await team.save("custom-app-kit", { "text.en.name": "x".repeat(31) }, { item: "texts-en", parent: x.id })).body.errors).toEqual({ "text.en.name": "Over the store's limit of 30 characters." });
    expect((await team.save("custom-app-kit", { "text.ar.subtitle": "عنوان جديد" }, { item: "texts-ar", parent: x.id })).body.message).toBe("Saved.");
    await team.save("custom-app-kit", { "url.support": "https://new.test/help" }, { item: "links", parent: x.id });
    expect(textsOf(await team.item("custom-app-kit", "links", up))).toContain("https://new.test/help");
    expect((await team.store.getCustomApp(x.id))!.kit).toEqual({ texts: { ar: { subtitle: "عنوان جديد" } }, urls: { support: "https://new.test/help" } });

    vi.stubGlobal("fetch", vi.fn(async (input: unknown) => (String(input).startsWith("https://yallapp.test/custom-apps/") ? new Response(new Uint8Array(PNG)) : new Response("no", { status: 404 }))));
    const list = await team.list("custom-app-images", up);
    expect(list.total).toBe(Object.keys(before.images).length);
    const id = "shot~iphone-6.9~en~01-home";
    const original = await team.call("GET", `content/custom-app-images/items/${id}/files/image`, { query: up });
    expect(original.file).toMatchObject({ name: "screenshots-iphone-6.9-en-01-home.jpg" });
    const now = await team.act("custom-app-images", "replace", { id, parent: x.id, values: { image: await team.upload("home.png", PNG) } });
    expect(now.body.item).toMatchObject({ status: { label: "Replaced" }, image_urls: [expect.stringMatching(/\/api\/custom-apps\/kit\//)] });
    expect((await team.call("GET", `content/custom-app-images/items/${id}/files/image`, { query: up })).file!.content.equals(PNG)).toBe(true);
    const zip = await team.call("GET", "content/custom-app-kit/files/all", { query: up });
    expect(zip.file!.content.subarray(0, 2).toString()).toBe("PK");
    expect((await team.act("custom-app-images", "original", { id, parent: x.id })).body.item.status).toBeNull();
    expect((await team.act("custom-app-images", "replace", { id, parent: x.id, values: { image: await team.upload("x.png", "not a picture") } })).body.message).toBe("Choose a PNG or JPEG image.");
  });
});

describe("326 all of it", () => {
  it("opens in three languages", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(new Uint8Array(PNG))));
    const { app, client: owner } = await asked("Rose", { publishingMode: "managed" });
    await team.act("publishing", "store-android", { id: app.id, values: { status: "accounts_ready" } });
    const b = await build(app, { failure: { code: "play_permission", stage: "upload_play", log: "403" } as Build["failure"] });
    await build(app, { status: "queued", release: { androidRollout: 1, iosPhased: false, macWait: { times: 2, since: new Date().toISOString(), last: new Date().toISOString() } } as Build["release"], artifacts: [], variant: "courier" });
    await team.save("publishing-accounts", { email: "play1@team.test" });
    await team.act("publishing", "move", { id: app.id, values: { account: (await team.list("publishing-accounts")).items[0].id } });
    await team.store.createFileRequest({ id: newId(), clientId: app.clientId, appId: app.id, variant: "app", kind: "ipa", status: "pending", note: "x", askedBy: "rose@client.test", askedName: "Rose", lang: "en", askedAt: new Date(), answeredAt: null, answeredBy: null, answer: null, openUntil: null, downloadedAt: null, downloads: 0 });
    const x = await custom();
    await team.act("custom-app-clients", "assign", { id: owner.id, parent: x.id, values: { appId: "" } });
    await team.store.saveCustomAppLook({ appId: app.id, customAppId: x.id, values: { accent: "#ff0000" }, updatedAt: new Date(), updatedBy: "rose@client.test" });
    expect(b.id).toBeTruthy();
    const parent = Object.fromEntries(["custom-app-uses", "custom-app-clients", "custom-app-looks", "custom-app-images", "custom-app-kit"].map((id) => [id, x.id]));
    await walk(team, ["builds", "file-requests", "publishing", "publishing-versions", "publishing-courier", "publishing-accounts", "custom-apps", ...Object.keys(parent)], {
      parent,
      items: { "publishing-courier": ["page"] },
      names: ["Google Play", "App Store", "App Store Connect", "WhatsApp", "Yallapp Courier", "bedo-pro", "Bedo Pro", "https://", /@team\.test/, /^https:\/\/(play\.google|apps\.apple)\.com\/\S*$/, "Google Play · App Store", "Rose App"],
    });
  });
});
