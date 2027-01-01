import { world, type Phone } from "./owner-content-kit";
import { generateKeyPairSync } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { keyContext } from "@/lib/builds/signing";
import { encrypt } from "@/lib/crypto/encryption";
import { newId } from "@/lib/crypto/tokens";
import type { App, AutoScreenshots } from "@/lib/data/types";
import { deliverySettingsOf } from "@/lib/delivery/settings";
import { PLAN_INFO, planSettingOf } from "@/lib/plans";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { KEY, NOW } from "./helpers";
import { buildOf, buttonOf, buttonsOf, factOf, lineOf, openAll, pngOf, readyShop, saysOf, stores, type Handed } from "./owner-content-your-kit";

const signals = vi.hoisted(() => {
  process.env.ENCRYPTION_KEY = "07".repeat(32);
  process.env.APP_URL = "https://yallapp.test";
  return { pipeline: 0, shots: 0 };
});
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined, has: () => false, set: () => undefined, delete: () => undefined }) }));
vi.mock("@/lib/builds/dispatch", async (real) => ({ ...(await real<object>()), startPipeline: async () => void (signals.pipeline += 1), startScreenshots: async () => void (signals.shots += 1) }));

/** 326 Builds, versions and the store listing in Yallapp Business, over the dashboard's own actions. */

let phone: Phone;
let hand: Handed;
const start = async (more: Partial<App> = {}) => void ({ phone, hand } = await readyShop(more));
const builds = () => world.store.listBuildsByApp(phone.app.id, 20, "all");

beforeEach(() => {
  signals.pipeline = 0;
  signals.shots = 0;
});
afterEach(() => {
  vi.unstubAllGlobals();
  clearPlatformSettingsCache();
});

describe("326 builds from the phone", () => {
  it("starts one with its version, and says why none can start", async () => {
    await start();
    const list = await hand.list("app-builds");
    expect(list.items).toEqual([]);
    expect(list.empty).toContain("No builds yet");
    expect(buttonOf(list, "start").values.versionName).toBe("1.0.0");
    const wrong = await hand.press("app-builds", "start", { values: { versionName: "one" } });
    expect(wrong.status).toBe(400);
    expect(Object.keys(wrong.body.errors)).toEqual(["versionName"]);
    const queued = await hand.press("app-builds", "start", { values: { versionName: "2.0.0" } });
    expect(queued.status, JSON.stringify(queued.body)).toBe(200);
    expect((await builds())[0]).toMatchObject({ versionName: "2.0.0", status: "queued", number: 1 });
    expect(signals.pipeline).toBe(1);

    const running = await hand.list("app-builds");
    expect(buttonOf(running, "start")).toBeUndefined();
    expect(running.items[0].status.label).toBe("Waiting to start");

    await start({ listingDoneAt: null });
    const closed = await hand.list("app-builds");
    expect(buttonOf(closed, "start")).toBeUndefined();
    expect(saysOf(closed)).toContain("Finish the app setup to start a build.");
    expect(lineOf(closed, "Continue the setup").to).toMatchObject({ collection: "store-listing" });
    // Without an icon the stores can take, the page says what to put right and the button answers the same.
    await start();
    world.blobs.clear();
    expect(saysOf(await hand.list("app-builds"))).toContain("Your app's icon can't be read");
    expect((await hand.press("app-builds", "start", { values: { versionName: "1.0.0" } })).status).toBe(409);
  });

  it("shows a build with its steps and files, tries a failed one again, and goes back to an older one", async () => {
    await start();
    expect((await hand.press("app-builds", "start", { values: { versionName: "1.1.0" } })).status).toBe(200);
    signals.pipeline = 0;
    const first = (await builds())[0]!;
    await world.store.updateBuild(first.id, { status: "ready", sourceCommit: "abc123", stages: { ...first.stages, android: "done" }, artifacts: [{ kind: "apk", url: "https://builds.example.com/1/app.apk" }, { kind: "aab", url: "https://builds.example.com/1/app.aab" }], startedAt: NOW, finishedAt: NOW }, new Date());
    const second = await buildOf(phone, { versionName: "1.2.0", status: "failed", message: "The build stopped.", stages: { queued: "done", android: "failed", ios: "skipped", upload_play: "skipped", upload_testflight: "skipped" }, failure: { code: "android_signing", step: "android", log: "keystore password was incorrect" } as never });
    const list = await hand.list("app-builds");
    expect(list.items.map((i: { title: string }) => i.title)).toEqual(["Build #2 · App version 1.2.0", "Build #1 · App version 1.1.0"]);
    expect(factOf(list, /^Android APK/)).toMatchObject({ kind: "link", value: expect.stringMatching(/^https?:\/\//) });

    const failed = (await hand.item("app-builds", second.id)).body;
    expect(failed.status.tone).toBe("bad");
    expect(saysOf(failed)).toContain("keystore password was incorrect");
    expect(lineOf(failed, "Fix it").to).toMatchObject({ collection: "store-accounts" });
    expect(buttonsOf(failed).map((b) => b.id)).toEqual(["retry"]);
    const older = (await hand.item("app-builds", first.id)).body;
    expect(buttonsOf(older).map((b) => b.id)).toEqual(["rebuild", "go-back"]);

    const retried = await hand.press("app-builds", "retry", { item: second.id });
    expect(retried.status).toBe(200);
    expect(retried.body.message).toContain("#3");
    expect((await builds())[0]).toMatchObject({ number: 3, versionName: "1.2.0", status: "queued" });

    await world.store.updateBuild((await builds())[0]!.id, { status: "ready" }, new Date());
    expect((await hand.press("app-builds", "rebuild", { item: first.id })).body.message).toContain("#4");
    expect((await builds())[0]!.rebuildOf).toBe(1);
    await world.store.updateBuild((await builds())[0]!.id, { status: "ready" }, new Date());
    const colour = (await hand.app()).primaryColor;
    await world.store.updateApp(phone.app.id, { primaryColor: "#aa0000" }, new Date());
    expect((await hand.press("app-builds", "go-back", { item: first.id })).body.message).toContain("for build 1");
    expect((await hand.app()).primaryColor).toBe(colour);
    expect(signals.pipeline).toBe(3);
    await openAll(phone, ["app-builds"], /^(?:Atlas|com\.atlas|keystore password)/);
  });

  it("asks our team for the upload key, and opens it once it is given", async () => {
    await start();
    await buildOf(phone);
    const ask = buttonOf(await hand.list("app-builds"), "ask-file");
    expect(ask.fields[0].options.map((o: { value: string }) => o.value)).toEqual(["app:keystore"]);
    expect((await hand.press("app-builds", "ask-file", { values: { file: "app:ipa", note: "" } })).status).toBe(400);
    expect((await hand.press("app-builds", "ask-file", { values: { file: "app:keystore", note: "For our own archive" } })).body.message).toBeTruthy();
    const [request] = await world.store.listAppFileRequests(phone.app.id, 5);
    expect(request).toMatchObject({ kind: "keystore", status: "pending", note: "For our own archive" });
    const waiting = await hand.list("app-builds");
    expect(buttonOf(waiting, "ask-file")).toBeUndefined();
    expect(lineOf(waiting, /upload key/i).status.tone).toBe("warn");
    const { answerFileRequest } = world.store;
    await answerFileRequest.call(world.store, request!.id, { status: "approved", answer: "Keep it safe", answeredAt: new Date("2026-10-12T09:00:00Z"), answeredBy: "team@yallapp.test", openUntil: new Date("2027-06-01T00:00:00Z") } as never);
    const open = await hand.list("app-builds");
    expect(factOf(open, /upload key/i)).toMatchObject({ kind: "link" });
    expect(saysOf(open)).toContain("Keep it safe");
  });

  it("builds the couriers' app beside the customers'", async () => {
    await start({ appType: "delivery", connector: { kind: "deliveries" } });
    await world.store.saveDeliverySettings(phone.app.id, { ...deliverySettingsOf(null), courierApp: "bundle", courierAppName: "Atlas Couriers" }, new Date());
    const list = await hand.list("app-builds");
    expect(list.filters.length).toBeGreaterThanOrEqual(2);
    const page = (await hand.item("app-second-apps", "courier")).body;
    expect(page.title).toBe("Atlas Couriers");
    expect(saysOf(page)).toContain("com.atlas.shop.courier");
    // The plan doesn't have it: the page says so and starts nothing.
    expect(saysOf(page)).toContain("isn't on your plan");
    expect((await hand.press("app-second-apps", "start", { item: "courier", values: { versionName: "1.0.0" } })).status).toBe(404);
    await openAll(phone, ["app-builds", "app-second-apps"], /^(?:Atlas|com\.atlas)/);
    await world.store.setPlatformSetting("plans", { pro: { ...planSettingOf(PLAN_INFO.pro), features: [...PLAN_INFO.pro.features, "delivery", "courier_app"], courierAppKnown: true } } as never, "admin", NOW);
    clearPlatformSettingsCache();
    const started = await hand.press("app-second-apps", "start", { item: "courier", values: { versionName: "1.0.0" } });
    expect(started.status, JSON.stringify(started.body)).toBe(200);
    expect((await builds())[0]).toMatchObject({ variant: "courier", versionName: "1.0.0" });
    await openAll(phone, ["app-builds", "app-second-apps"], /^(?:Atlas|com\.atlas)/);
  });
});

describe("326 versions from the phone", () => {
  const rsa = generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey.export({ type: "pkcs8", format: "pem" }).toString();
  const ec = generateKeyPairSync("ec", { namedCurve: "P-256" }).privateKey.export({ type: "pkcs8", format: "pem" }).toString();

  it("keeps the oldest version people may use, and who gets an update first", async () => {
    await start();
    expect((await hand.onPage("app-versions", "versions", { minVersion: "abc", recommendedVersion: "" })).body.errors.minVersion).toBeTruthy();
    expect((await hand.onPage("app-versions", "versions", { minVersion: "1.1.0", recommendedVersion: "1.3.0" })).status).toBe(200);
    expect(await hand.app()).toMatchObject({ minVersion: "1.1.0", recommendedVersion: "1.3.0" });
    expect((await hand.onPage("app-versions", "staged", { androidPercent: "10", iosPhased: "on" })).status).toBe(200);
    expect((await hand.app()).stagedRelease).toMatchObject({ androidPercent: 10, iosPhased: true });
    const page = await hand.page("app-versions");
    expect(saysOf(page)).toContain("1.1.0");
    expect(buttonOf(page, "staged").values).toEqual({ androidPercent: "10", iosPhased: "on" });
    await hand.onPage("app-versions", "staged", { androidPercent: "internal", iosPhased: "" });
    expect((await hand.app()).stagedRelease).toMatchObject({ androidInternal: true, iosPhased: false });
  });

  it("gives an update to more people, stops it, and sends it to everyone, on both stores", async () => {
    await start();
    const id = phone.app.id;
    const at = new Date("2026-10-11T00:00:00Z").toISOString();
    await world.store.updateApp(
      id,
      {
        googlePlayKeyEncrypted: encrypt(JSON.stringify({ client_email: "release@atlas.iam.gserviceaccount.com", private_key: rsa }), KEY, keyContext.googlePlay(id)),
        ascKeyId: "2X9R4HXF34",
        ascIssuerId: "57246542-96fe-1a63-e053-0824d011072a",
        ascPrivateKeyEncrypted: encrypt(ec, KEY, keyContext.appStore(id)),
        rollout: { android: { versionName: "1.3.0", versionCode: 3, fraction: 0.1, status: "inProgress", at }, ios: { versionName: "1.3.0", state: "ACTIVE", at } },
      },
      new Date(),
    );
    const calls = stores();
    const ids = (page: unknown) => buttonsOf(page).map((b) => b.id).filter((x) => /^(android|ios)-/.test(x));
    expect(ids(await hand.page("app-versions"))).toEqual(["android-continue", "android-stop", "android-complete", "ios-stop", "ios-complete"]);
    expect((await hand.onPage("app-versions", "android-continue")).status).toBe(200);
    expect((await hand.app()).rollout!.android).toMatchObject({ fraction: 0.2 });
    expect(calls.some((c) => c.startsWith("PUT ") && c.endsWith("/tracks/production"))).toBe(true);
    await hand.onPage("app-versions", "android-stop");
    await hand.onPage("app-versions", "ios-stop");
    expect((await hand.app()).rollout).toMatchObject({ android: { status: "halted" }, ios: { state: "PAUSED" } });
    await openAll(phone, ["app-versions"], /^$/);
    expect(ids(await hand.page("app-versions"))).toEqual(["android-resume", "android-complete", "ios-resume", "ios-complete"]);
    await hand.onPage("app-versions", "android-resume");
    await hand.onPage("app-versions", "ios-resume");
    await hand.onPage("app-versions", "android-complete");
    await hand.onPage("app-versions", "ios-complete");
    expect((await hand.app()).rollout).toMatchObject({ android: { status: "completed" }, ios: { state: "COMPLETE" } });
    expect(ids(await hand.page("app-versions"))).toEqual([]);
    // Finished, or refused by the store: an answer in words.
    expect((await hand.onPage("app-versions", "android-continue")).status).toBe(404);
    await world.store.updateApp(id, { rollout: { android: { versionName: "1.4.0", versionCode: 4, fraction: 0.1, status: "inProgress", at } } }, new Date());
    stores(403);
    const refused = await hand.onPage("app-versions", "android-continue");
    expect(refused.status).toBe(409);
    expect(refused.body.message.length).toBeGreaterThan(20);
  });
});

describe("326 the store listing from the phone", () => {
  const shot = (width: number, height: number) => hand.send("screen.png", pngOf(width, height));

  it("keeps the texts in every language, and says what is wrong beside its field", async () => {
    await start();
    const languages = { default: "en", available: ["en", "ar"] };
    await world.store.saveAppLayout({ appId: phone.app.id, draft: { tabs: [], pages: [], languages }, draftUpdatedAt: new Date(), published: null, publishedAt: null, publishedBy: null, publishCount: 0 } as never);
    const form = await hand.form("store-listing");
    expect(form.values).toMatchObject({ storeTitle: "Atlas Shop", androidPackage: "com.atlas.shop", privacyUrl: "https://atlas.test/privacy" });
    expect(form.fields.map((f: { name: string }) => f.name)).toEqual(expect.arrayContaining(["tr_ar_storeTitle", "tr_ar_shortDescription", "tr_ar_fullDescription", "tr_ar_captions"]));
    const wrong = await hand.settle("store-listing", { supportEmail: "nobody" });
    expect(wrong.status).toBe(400);
    expect(wrong.body.errors.supportEmail).toBeTruthy();
    // A translation is all three texts, or none.
    expect(Object.keys((await hand.settle("store-listing", { tr_ar_storeTitle: "متجر أطلس" })).body.errors)).toEqual(expect.arrayContaining(["tr_ar_shortDescription"]));
    const arabic = { tr_ar_storeTitle: "متجر أطلس", tr_ar_shortDescription: "مصابيح وخرائط لكل بيت", tr_ar_fullDescription: "يبيع أطلس المصابيح والخرائط ومجسمات الأرض للبيوت والمكاتب مع التوصيل خلال يومين." };
    const saved = await hand.settle("store-listing", { shortDescription: "Lamps for every room", frameScreenshots: "on", captions: "Every lamp\nEvery map", tr_ar_captions: "كل مصباح\nكل خريطة", ...arabic });
    expect(saved.status, JSON.stringify(saved.body)).toBe(200);
    const app = await hand.app();
    expect(app.shortDescription).toBe("Lamps for every room");
    expect(app.listingTranslations).toMatchObject([{ language: "ar", storeTitle: "متجر أطلس", captions: ["كل مصباح", "كل خريطة"] }]);
    expect(app.screenshotFrame?.captions).toEqual(["Every lamp", "Every map"]);
    await openAll(phone, ["store-listing"], /^$/);
  });

  it("adds screenshots in the stores' sizes, and takes one away", async () => {
    await start();
    const put = async (values: Record<string, unknown>, pictures: Record<string, unknown> = {}) => {
      const form = await hand.form("store-listing");
      return phone.call("PUT", `${hand.at}/store-listing`, { body: { values: { ...form.values, autoScreenshots: "", ...values }, pictures } });
    };
    const small = await put({ playShots1: await shot(100, 100) });
    expect(small.status).toBe(400);
    expect(small.body.errors.playShots1).toBeTruthy();
    const two = await put({ playShots1: await shot(1080, 1920), playShots2: await shot(1080, 1920), iphoneShots1: await shot(1320, 2868) });
    expect(two.status, JSON.stringify(two.body)).toBe(200);
    const app = await hand.app();
    expect([app.phoneScreenshotIds.length, app.iphoneScreenshotIds.length]).toEqual([2, 1]);
    const form = await hand.form("store-listing");
    expect(form.pictures.playShots.map((p: { id: string }) => p.id)).toEqual(app.phoneScreenshotIds);
    const [a, b] = app.phoneScreenshotIds;
    const turned = await put({}, { playShots: { kept: [b, a], added: [] }, iphoneShots: { kept: [], added: [] } });
    expect(turned.status, JSON.stringify(turned.body)).toBe(200);
    expect(await hand.app()).toMatchObject({ phoneScreenshotIds: [b, a], iphoneScreenshotIds: [] });
  });

  it("shows the set Yallapp makes, asks for it again, and puts one's own in or out", async () => {
    await start();
    const asset = newId();
    await world.store.createAsset({ id: asset, clientId: phone.client.id, kind: "play_screenshot", blobKey: `assets/${asset}.png`, contentType: "image/png", size: 45, createdAt: new Date() });
    world.blobs.set(`assets/${asset}.png`, { data: pngOf(1080, 1920), contentType: "image/png" });
    const auto: AutoScreenshots = {
      on: true, state: "idle", jobId: null, dueAt: null, queuedAt: null, startedAt: null, madeAt: "2026-10-11T10:00:00.000Z", fingerprint: "x", message: null, removed: [],
      shots: [{ device: "phone", language: "en", screen: "home", assetId: asset, source: "auto", at: "2026-10-11T10:00:00.000Z" }],
    };
    await world.store.updateApp(phone.app.id, { autoScreenshots: auto }, new Date());
    await buildOf(phone);
    const list = await hand.list("store-screenshots");
    expect(list.items).toHaveLength(1);
    const id = list.items[0].id;
    await openAll(phone, ["store-screenshots", "store-listing"], /^$/);

    const small = await hand.press("store-screenshots", "replace", { item: id, values: { file: await shot(100, 100) } });
    expect(small.status).toBe(409);
    expect((await hand.press("store-screenshots", "replace", { item: id, values: { file: await shot(1080, 1920) } })).status).toBe(200);
    expect((await hand.app()).autoScreenshots!.shots[0]).toMatchObject({ source: "uploaded" });
    expect((await hand.press("store-screenshots", "remove", { item: id })).status).toBe(200);
    expect((await hand.app()).autoScreenshots!.removed).toEqual(["phone:en:home"]);
    expect((await hand.item("store-screenshots", id)).body.actions).toEqual([]);

    const again = buttonOf(await hand.list("store-screenshots"), "again");
    expect(again).toBeDefined();
    expect((await hand.press("store-screenshots", "again")).status).toBe(200);
    expect((await hand.app()).autoScreenshots!.state).toBe("queued");
    expect((await hand.press("store-screenshots", "again")).status).toBe(404);
  });
});
