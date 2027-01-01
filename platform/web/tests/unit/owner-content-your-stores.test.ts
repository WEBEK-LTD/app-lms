import { world, type Phone } from "./owner-content-kit";
import { generateKeyPairSync } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { App, PublishingRequest } from "@/lib/data/types";
import { certificate } from "./apple-chain";
import { NOW } from "./helpers";
import { buildOf, buttonOf, buttonsOf, factOf, lineOf, openAll, readyShop, saysOf, sectionsOf, stores, type Handed } from "./owner-content-your-kit";

const signals = vi.hoisted(() => {
  process.env.ENCRYPTION_KEY = "07".repeat(32);
  process.env.APP_URL = "https://yallapp.test";
  return { firebase: false, apple: { ok: true } as object, team: [] as string[] };
});
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined, has: () => false, set: () => undefined, delete: () => undefined }) }));
vi.mock("@/lib/builds/dispatch", async (real) => ({ ...(await real<object>()), startPipeline: async () => undefined, startScreenshots: async () => undefined }));
vi.mock("@/lib/hosted/apns", async (real) => ({ ...(await real<object>()), checkApnsKey: async () => signals.apple }));
vi.mock("@/lib/firebase/env", async (real) => ({ ...(await real<object>()), yallappFirebaseOffered: async () => signals.firebase }));

/** 326 The stores, their keys, the app's links and download page, and its health in Yallapp Business. */

const pem = (kind: "rsa" | "ec") => (kind === "rsa" ? generateKeyPairSync("rsa", { modulusLength: 2048 }) : generateKeyPairSync("ec", { namedCurve: "P-256" })).privateKey.export({ type: "pkcs8", format: "pem" }).toString();
const rsa = pem("rsa");
const ec = pem("ec");

let phone: Phone;
let hand: Handed;
const start = async (more: Partial<App> = {}) => void ({ phone, hand } = await readyShop(more));
const ids = (page: unknown) => buttonsOf(page).map((b) => b.id);
const request = async () => (await world.store.getPublishingRequest(phone.app.id)) as PublishingRequest;
/** What the stores' own consoles write in English, and what the owner wrote. */
const OWN = /^(?:Atlas|owner@|com\.atlas|https?:|help@|review@|release@|\+90|publishing@|[A-Z0-9]{10}$|Production|Push Kit|lib\/|TypeError|Android 14|Issuer ID|Key ID|(?:Apple )?Team ID|69a6de7e|57246542|Firebase › |Seller Portal › |AppGallery Connect › |Google Play Console$)/;

beforeEach(() => {
  signals.firebase = false;
  signals.apple = { ok: true };
});
afterEach(() => vi.unstubAllGlobals());

describe("326 publishing from the phone", () => {
  it("chooses who publishes, ticks the steps and keeps what the stores ask", async () => {
    await start({ publishingMode: null });
    expect(ids(await hand.page("store-checklist"))).toEqual(["managed", "self"]);
    await openAll(phone, ["store-checklist"], OWN);
    const chosen = await hand.onPage("store-checklist", "managed");
    expect(chosen.status, JSON.stringify(chosen.body)).toBe(200);
    expect(chosen.body.message).toContain("Atlas Shop");
    expect((await hand.app()).publishingMode).toBe("managed");

    const page = await hand.page("store-checklist");
    const steps = buttonOf(page, "checklist").fields.find((f: { name: string }) => f.name === "done").options.map((o: { value: string }) => o.value);
    expect(steps).toEqual(expect.arrayContaining(["play_account", "play_invite"]));
    expect((await hand.onPage("store-checklist", "checklist", { firebaseBy: "team", done: JSON.stringify(["play_account"]) })).status).toBe(200);
    expect(await request()).toMatchObject({ firebaseBy: "team", checklist: { play_account: expect.anything() } });
    const ticked = buttonOf(await hand.page("store-checklist"), "checklist");
    expect(JSON.parse(ticked.values.done)).toEqual(["play_account"]);

    const wrong = await hand.onPage("store-checklist", "listing", { playCategory: "", appStoreCategory: "", contentRatingNotes: "", reviewNotes: "" });
    expect(wrong.status).toBe(400);
    expect(Object.keys(wrong.body.errors)).toEqual(expect.arrayContaining(["playCategory", "appStoreCategory", "contentRatingNotes"]));
    expect((await hand.onPage("store-checklist", "listing", { playCategory: "Shopping", appStoreCategory: "Shopping", contentRatingNotes: "Lamps only, nothing for adults.", reviewNotes: "Sign in with the code." })).status).toBe(200);
    expect((await request()).listing).toMatchObject({ playCategory: "Shopping", appStoreCategory: "Shopping", contentRatingNotes: "Lamps only, nothing for adults." });

    // What our team set on each store: turned down with its reason, and live with its link.
    const now = await request();
    await world.store.savePublishingRequest({ ...now, android: { ...now.android, status: "live", storeUrl: "https://play.google.com/store/apps/details?id=com.atlas.shop", updatedAt: NOW }, ios: { ...now.ios, status: "rejected", rejection: "privacy", note: "Add the page", updatedAt: NOW, checkedAt: NOW, storeState: "REJECTED" } });
    await world.store.addPublishingEvent({ appId: phone.app.id, store: "ios", status: "rejected", note: "Add the page", actorEmail: "team@yallapp.test", at: NOW });
    const stand = await hand.page("store-checklist");
    expect(factOf(stand, /Google Play/)).toMatchObject({ kind: "link" });
    expect(saysOf(stand)).toContain("Add the page");
    expect(lineOf(stand, /fix/i).to).toMatchObject({ collection: "store-listing" });
    expect(saysOf(stand)).not.toContain("team@yallapp.test");
    await openAll(phone, ["store-checklist"], OWN);

    expect((await hand.onPage("store-checklist", "self")).status).toBe(200);
    expect((await hand.app()).publishingMode).toBe("self");
    expect(ids(await hand.page("store-checklist"))).toEqual(["managed"]);
    await openAll(phone, ["store-checklist"], OWN);
  });

  it("keeps the reviewers' account, and shows its password only when asked", async () => {
    await start({ backend: "wordpress", siteUrl: "https://atlas.test" });
    expect((await hand.onPage("store-review", "account", { username: "", password: "", notes: "" })).body.errors).toMatchObject({ username: expect.any(String), password: expect.any(String) });
    expect((await hand.onPage("store-review", "account", { username: "review@atlas.test", password: "lamp-and-map-7", notes: "Open Orders first" })).status).toBe(200);
    expect((await hand.app()).hostedSettings!.reviewAccount).toMatchObject({ username: "review@atlas.test", notes: "Open Orders first" });
    const page = await hand.page("store-review");
    expect(JSON.stringify(page)).not.toContain("lamp-and-map-7");
    expect(JSON.stringify((await hand.onPage("store-review", "show")).body)).toContain("lamp-and-map-7");
    // An empty password keeps the saved one.
    expect((await hand.onPage("store-review", "account", { username: "review2@atlas.test", password: "", notes: "" })).status).toBe(200);
    expect(JSON.stringify((await hand.onPage("store-review", "show")).body)).toContain("lamp-and-map-7");
    await openAll(phone, ["store-review"], OWN);
    // An app that signs in with a code has no account to keep here.
    await start();
    expect(ids(await hand.page("store-review"))).toEqual(["show"]);
    await openAll(phone, ["store-review"], OWN);
  });
});

describe("326 the stores' keys from the phone", () => {
  const google = (email = "release@atlas.iam.gserviceaccount.com") => JSON.stringify({ type: "service_account", client_email: email, private_key: rsa, project_id: "atlas" });

  it("connects Google Play, checks it and removes it", async () => {
    await start({ publishingMode: "self" });
    stores();
    const wrong = await hand.onPage("store-accounts", "play-connect", { googlePlayFile: await hand.upload("key.json", "{}") });
    expect(wrong.status).toBe(400);
    expect(wrong.body.errors.googlePlayFile).toBeTruthy();
    const made = await hand.onPage("store-accounts", "play-connect", { googlePlayFile: await hand.upload("key.json", google()) });
    expect(made.status, JSON.stringify(made.body)).toBe(200);
    const app = await hand.app();
    expect(app).toMatchObject({ googlePlayClientEmail: "release@atlas.iam.gserviceaccount.com" });
    expect(app.googlePlayKeyEncrypted).toBeTruthy();
    const page = await hand.page("store-accounts");
    expect(ids(page)).toEqual(expect.arrayContaining(["play-connect", "play-check", "play-remove"]));
    expect(JSON.stringify(page)).not.toContain("PRIVATE KEY");
    expect((await hand.onPage("store-accounts", "play-check")).status).toBe(200);
    // Google doesn't let the key in yet: said in words, the key stays.
    stores(403);
    const waits = await hand.onPage("store-accounts", "play-check");
    expect(waits.body.message.length).toBeGreaterThan(20);
    expect((await hand.app()).googlePlayKeyEncrypted).toBeTruthy();
    await openAll(phone, ["store-accounts"], OWN);
    stores();
    expect((await hand.onPage("store-accounts", "play-remove")).status).toBe(200);
    expect((await hand.app()).googlePlayKeyEncrypted).toBeNull();
  });

  it("keeps App Store Connect's key and the app's own Firebase files, and removes each", async () => {
    await start({ publishingMode: "self" });
    const none = await hand.onPage("store-accounts", "apple-save", { ascIssuerId: "", ascKeyId: "" });
    expect(none.status).toBe(409);
    const wrong = await hand.onPage("store-accounts", "apple-save", { ascIssuerId: "issuer", ascKeyId: "2X9R4HXF34", ascPrivateKeyFile: await hand.upload("AuthKey_2X9R4HXF34.p8", ec) });
    expect(wrong.body.errors.ascIssuerId).toBeTruthy();
    const saved = await hand.onPage("store-accounts", "apple-save", { ascIssuerId: "57246542-96fe-1a63-e053-0824d011072a", ascKeyId: "2X9R4HXF34", ascPrivateKeyFile: await hand.upload("AuthKey_2X9R4HXF34.p8", ec) });
    expect(saved.status, JSON.stringify(saved.body)).toBe(200);
    expect(await hand.app()).toMatchObject({ ascKeyId: "2X9R4HXF34", publishingMode: "self" });

    const services = JSON.stringify({ project_info: { project_number: "123456789012", project_id: "atlas", storage_bucket: "atlas.appspot.com" }, client: [{ client_info: { mobilesdk_app_id: "1:1:android:a", android_client_info: { package_name: "com.atlas.shop" } }, api_key: [{ current_key: "test" }] }] });
    const plist = `<plist version="1.0"><dict><key>API_KEY</key><string>k</string><key>GCM_SENDER_ID</key><string>1</string><key>BUNDLE_ID</key><string>com.atlas.shop</string><key>PROJECT_ID</key><string>atlas</string><key>GOOGLE_APP_ID</key><string>1:1:ios:a</string></dict></plist>`;
    expect(ids(await hand.page("store-accounts"))).toContain("push-files");
    const other = await hand.onPage("store-accounts", "push-files", { firebaseAndroidFile: await hand.upload("google-services.json", services.replace("com.atlas.shop", "com.other.app")) });
    expect(other.body.errors.firebaseAndroidFile).toBeTruthy();
    const files = await hand.onPage("store-accounts", "push-files", { firebaseAndroidFile: await hand.upload("google-services.json", services), firebaseIosFile: await hand.upload("GoogleService-Info.plist", plist) });
    expect(files.status, JSON.stringify(files.body)).toBe(200);
    expect(await hand.app()).toMatchObject({ firebaseAndroidAssetId: expect.any(String), firebaseIosAssetId: expect.any(String) });
    await openAll(phone, ["store-accounts"], OWN);
    for (const id of ["apple-remove", "push-android-remove", "push-ios-remove"]) expect((await hand.onPage("store-accounts", id)).status, id).toBe(200);
    expect(await hand.app()).toMatchObject({ ascPrivateKeyEncrypted: null, firebaseAndroidAssetId: null, firebaseIosAssetId: null });
  });

  it("lets Yallapp set up the notifications, with the iPhone key Apple accepted", async () => {
    signals.firebase = true;
    await start({ publishingMode: "managed", pushSetup: "own" });
    expect((await hand.onPage("store-accounts", "push-who", { pushSetup: "yallapp" })).status).toBe(200);
    expect((await hand.app()).pushSetup).toBe("yallapp");
    const empty = await hand.onPage("store-accounts", "apns-save", { apnsKeyId: "", apnsTeamId: "TEAM123456" });
    expect(empty.body.errors.apnsKeyFile).toBeTruthy();
    signals.apple = { ok: false, problem: "sandbox_only", status: 403, reason: "x" };
    const refused = await hand.onPage("store-accounts", "apns-save", { apnsTeamId: "TEAM123456", apnsKeyFile: await hand.upload("AuthKey_ABCDE12345.p8", ec) });
    expect(refused.body.errors.apnsKeyFile).toContain("Sandbox");
    signals.apple = { ok: true };
    // The key's ID is in the name of Apple's file.
    const saved = await hand.onPage("store-accounts", "apns-save", { apnsKeyId: "", apnsTeamId: "TEAM123456", apnsKeyFile: await hand.upload("AuthKey_ABCDE12345.p8", ec) });
    expect(saved.status, JSON.stringify(saved.body)).toBe(200);
    expect(await hand.app()).toMatchObject({ apnsKeyId: "ABCDE12345", apnsTeamId: "TEAM123456" });
    await openAll(phone, ["store-accounts"], OWN);
    expect((await hand.onPage("store-accounts", "apns-remove")).status).toBe(200);
    expect((await hand.app()).apnsKeyEncrypted).toBeNull();
    expect((await hand.onPage("store-accounts", "push-who", { pushSetup: "own" })).status).toBe(200);
    expect((await hand.app()).pushSetup).toBeNull();
  });

  it("connects the other Android stores, and removes what each keeps", async () => {
    await start();
    const put = async (id: string, values: Record<string, unknown>) => phone.call("PUT", `${hand.at}/more-stores/items/${id}`, { body: { values } });
    expect((await hand.list("more-stores")).items.map((i: { id: string }) => i.id)).toEqual(["galaxy", "huawei", "xiaomi"]);

    expect((await put("galaxy", { galaxyContentId: "abc", galaxyServiceAccountId: "sa-123456", galaxyPrivateKey: "nothing" })).body.errors).toMatchObject({ galaxyContentId: expect.any(String), galaxyPrivateKey: expect.any(String) });
    const galaxy = await put("galaxy", { galaxyContentId: "000001234567", galaxyServiceAccountId: "sa-123456", galaxyPrivateKeyFile: await hand.upload("key.pem", rsa) });
    expect(galaxy.status, JSON.stringify(galaxy.body)).toBe(200);

    const agconnect = JSON.stringify({ client: { app_id: "104123456", package_name: "com.atlas.shop" }, app_info: { app_id: "104123456", package_name: "com.atlas.shop" } });
    const huawei = await put("huawei", { huaweiAppId: "104123456", huaweiAgconnectFile: await hand.upload("agconnect-services.json", agconnect), huaweiPushSecret: "a".repeat(64), huaweiClientId: "1234567890123456789", huaweiClientSecret: "B".repeat(64) });
    expect(huawei.status, JSON.stringify(huawei.body)).toBe(200);

    const day = 86_400_000;
    const cert = certificate({ serial: 9, subject: "Xiaomi", issuer: "Xiaomi", key: generateKeyPairSync("rsa", { modulusLength: 1024 }).publicKey, signer: generateKeyPairSync("ec", { namedCurve: "P-256" }).privateKey, from: new Date(Date.now() - day), to: new Date(Date.now() + 365 * day), ca: false, marks: [] });
    const xiaomi = await put("xiaomi", { xiaomiUserName: "owner@atlas.test", xiaomiPassword: "xiaomi-api-key-0123456789", xiaomiCertificateFile: await hand.send("dev.cer", cert), xiaomiReleaseNotes: "New lamps every week." });
    expect(xiaomi.status, JSON.stringify(xiaomi.body)).toBe(200);
    expect(await hand.app()).toMatchObject({ galaxyContentId: "000001234567", huaweiAppId: "104123456", huaweiAgconnectAssetId: expect.any(String), xiaomiUserName: "owner@atlas.test", xiaomiReleaseNotes: "New lamps every week." });

    await openAll(phone, ["more-stores"], OWN);
    for (const [id, keys] of Object.entries({ galaxy: ["galaxy"], huawei: ["huawei-agconnect", "huawei-push", "huawei-upload"], xiaomi: ["xiaomi"] })) {
      const page = (await hand.item("more-stores", id)).body;
      expect(JSON.stringify(page)).not.toMatch(/PRIVATE KEY|xiaomi-api-key|BBBBBB|aaaaaa/);
      expect(ids(page)).toEqual(keys.map((k) => `remove-${k}`));
      for (const key of keys) expect((await hand.press("more-stores", `remove-${key}`, { item: id })).status, key).toBe(200);
    }
    expect(await hand.app()).toMatchObject({ galaxyKeyEncrypted: null, huaweiAgconnectAssetId: null, huaweiPushSecretEncrypted: null, huaweiClientSecretEncrypted: null, xiaomiPasswordEncrypted: null });
  });
});

describe("326 links, the download page and the app's health", () => {
  it("keeps what the links need and checks them", async () => {
    await start();
    expect((await hand.settle("app-links", { playSigningSha256: "12:34", appleTeamId: "x" })).body.errors).toMatchObject({ playSigningSha256: expect.any(String), appleTeamId: expect.any(String) });
    const print = Array.from({ length: 32 }, (_, i) => i.toString(16).padStart(2, "0").toUpperCase()).join(":");
    expect((await hand.settle("app-links", { playSigningSha256: print, appleTeamId: "TEAM123456" })).status).toBe(200);
    expect(await hand.app()).toMatchObject({ playSigningSha256: print, appleTeamId: "TEAM123456" });
    stores(404);
    const checked = await hand.press("app-links", "check");
    expect(checked.status, JSON.stringify(checked.body)).toBe(200);
    expect(JSON.stringify(checked.body)).toMatch(/fingerprint/i);
    expect((await hand.app()).linksCheck!.checks.length).toBeGreaterThan(1);
    await openAll(phone, ["app-links"], OWN);
  });

  it("keeps the download page's words, and gives its code and badge as files", async () => {
    await start();
    await hand.form("download-page");
    expect((await hand.settle("download-page", { headline_en: "x".repeat(500) })).body.errors.headline_en).toBeTruthy();
    expect((await hand.settle("download-page", { headline_en: "Lamps in your pocket", words_ar: "مصابيح في جيبك" })).status).toBe(200);
    const app = await hand.app();
    expect(app.downloadPage!.texts).toMatchObject({ en: { headline: "Lamps in your pocket" }, ar: { words: "مصابيح في جيبك" } });
    expect(app.downloadSlug).toBeTruthy();
    const png = await hand.given("download-page", "png");
    expect(png.file).toMatchObject({ name: `${app.downloadSlug}-qr.png`, type: "image/png" });
    expect(png.file!.content.subarray(1, 4).toString()).toBe("PNG");
    for (const file of ["svg", "badge"]) expect((await hand.given("download-page", file)).file!.content.toString()).toContain("<svg");
    await openAll(phone, ["download-page"], /^(?:Atlas|https:|Lamps|العربية|English|Türkçe|Français)/);
  });

  it("says how steady the app is, and turns its reports and the rating question on or off", async () => {
    await start();
    await world.store.recordCrashReports(
      phone.app.id,
      [{ fingerprint: "f1", title: "TypeError in cart", stack: "at cart", library: null, screen: "cart", fatal: true, platform: "android", version: "1.2.0", os: "Android 14", at: NOW }],
      { day: NOW.toISOString().slice(0, 10), sessions: 200, crashed: 4 },
    );
    const form = await hand.form("app-stability");
    expect(JSON.stringify(form.head)).toContain("98");
    const list = await hand.list("crash-reports");
    expect(list.items[0].title).toBe("TypeError in cart");
    await openAll(phone, ["app-stability", "crash-reports"], OWN);
    expect((await hand.settle("app-stability", { reviewPrompt: "", crashReports: "" })).status).toBe(200);
    expect(await hand.app()).toMatchObject({ reviewPrompt: false, crashReports: false });
    expect(JSON.stringify((await hand.form("app-stability")).head)).not.toContain("98");
  });

  it("lists what needs the owner, with the way to each, and removes the samples", async () => {
    await start({ publishingMode: "self" });
    await buildOf(phone, { status: "failed", message: "The build stopped.", artifacts: [] });
    await phone.save("products", { name: "Lamp", price: "12" });
    const [product] = await world.store.listCatalogProducts(phone.app.id);
    await world.store.updateCatalogProduct(phone.app.id, product!.id, { sample: true }, NOW);
    const page = await hand.page("app-needs");
    const problems = sectionsOf(page)[0].lines;
    expect(problems.map((l: { to?: unknown }) => l.to)).toContainEqual(expect.objectContaining({ collection: "app-builds" }));
    expect(problems.every((l: { to?: unknown }) => l.to), JSON.stringify(problems)).toBe(true);
    expect(ids(page)).toEqual(["samples", "guide-hide"]);
    await openAll(phone, ["app-needs", "app-builds", "store-checklist"], OWN);
    expect((await hand.onPage("app-needs", "guide-hide")).status).toBe(200);
    expect(ids(await hand.page("app-needs"))).toEqual(["samples", "guide-show"]);
    expect((await hand.onPage("app-needs", "guide-show")).status).toBe(200);
    expect((await hand.app()).guideHiddenAt).toBeNull();
    const gone = await hand.onPage("app-needs", "samples");
    expect(gone.status, JSON.stringify(gone.body)).toBe(200);
    expect(await world.store.listCatalogProducts(phone.app.id)).toEqual([]);
  });
});
