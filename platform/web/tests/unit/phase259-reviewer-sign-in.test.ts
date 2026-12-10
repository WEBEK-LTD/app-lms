import { generateKeyPairSync } from "node:crypto";
import { beforeEach, describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { copiedAppRow } from "@/lib/apps/copy";
import { keyContext } from "@/lib/builds/signing";
import { encrypt } from "@/lib/crypto/encryption";
import type { MemoryStore } from "@/lib/data/memory";
import { DEFAULT_HOSTED_SETTINGS, type App, type Build, type PublishingTrack } from "@/lib/data/types";
import { LogSender } from "@/lib/hosted/otp-sender";
import { handleHosted, HOSTED_LIMITS, type HostedContext, type HostedResult } from "@/lib/hosted/service";
import { TEST_USER_NAME } from "@/lib/hosted/test-token";
import { APP_REVIEW_NOTES_MAX, appReviewSecret } from "@/lib/publishing/app-review-secret";
import { reviewAttributes } from "@/lib/publishing/app-review-submit";
import { encryptReviewAccount } from "@/lib/publishing/review-account";
import { endIosReviewModeOnApproval, syncReviewStatuses } from "@/lib/publishing/review";
import {
  approvedSinceOn,
  chosenReviewMode,
  newestBuildFor,
  REVIEW_MODE_DAYS,
  reviewModeAllowed,
  reviewModeChoice,
  reviewModeSide,
  reviewSignInConfig,
  reviewSignInNotes,
  withoutSide,
} from "@/lib/publishing/review-mode";
import { newPublishingRequest } from "@/lib/publishing/steps";
import { expectContract } from "./contract";
import { days, KEY, NOW, setupClient } from "./helpers";

/**
 * 259 The owner: Apple's reviewers failed to sign in with the review number
 * and its fixed code (they took the code for a password, or waited for an
 * SMS). A "Sign in as reviewer" button the team turns on in the admin, per
 * platform, for new builds only and for 14 days at most; and review notes
 * that say how to sign in.
 */

const REVIEW = { reviewPhone: "+905550000000", reviewCode: "246810" };
const ANDROID = { id: "install-review", platform: "android", name: "Pixel 8", app_version: "1.0.4" };
const IPHONE = { id: "install-review-ios", platform: "ios", name: "iPhone 16", app_version: "1.0.4" };

type BuildRow = Pick<Build, "variant" | "versionCode" | "versionName" | "stages">;
const stages = (android: "done" | "failed" | "skipped", ios: "done" | "failed" | "skipped") =>
  ({ queued: "done", android, ios, upload_play: "skipped", upload_testflight: "skipped" }) as Build["stages"];
const row = (versionCode: number, android: "done" | "failed" | "skipped", ios: "done" | "failed" | "skipped", variant?: Build["variant"]): BuildRow => ({
  versionCode,
  versionName: `1.0.${versionCode}`,
  stages: stages(android, ios),
  ...(variant ? { variant } : {}),
});

function hostedApp(patch: Partial<App> = {}, settings: Partial<NonNullable<App["hostedSettings"]>> = REVIEW): App {
  return { ...newApp("c1", null, NOW, "store"), backend: "hosted", appName: "Rose Shop", hostedSettings: { ...DEFAULT_HOSTED_SETTINGS, ...settings }, ...patch };
}

describe("259 reviewer sign-in: who has it, from which build, until when", () => {
  it("takes the newest build Yallapp made for each platform, the customers' app's only", () => {
    const builds = [row(7, "done", "failed"), row(6, "done", "done"), row(9, "done", "done", "courier"), row(8, "failed", "skipped")];
    expect(newestBuildFor(builds, "android")).toBe(7);
    expect(newestBuildFor(builds, "ios")).toBe(6);
    expect(newestBuildFor([], "ios")).toBe(0);
  });

  it("starts each chosen platform from now for 14 days, and only those", () => {
    const builds = [row(5, "done", "done"), row(6, "done", "skipped")];
    const both = chosenReviewMode("both", builds, NOW, "team@yallapp.test")!;
    const until = new Date(NOW.getTime() + REVIEW_MODE_DAYS * 86_400_000).toISOString();
    expect(both).toEqual({
      ios: { fromBuild: 5, until, since: NOW.toISOString(), by: "team@yallapp.test" },
      android: { fromBuild: 6, until, since: NOW.toISOString(), by: "team@yallapp.test" },
    });
    expect(Object.keys(chosenReviewMode("ios", builds, NOW, "t")!)).toEqual(["ios"]);
    expect(Object.keys(chosenReviewMode("android", builds, NOW, "t")!)).toEqual(["android"]);
    expect(chosenReviewMode("off", builds, NOW, "t")).toBeNull();
    expect(withoutSide(both, "ios")).toEqual({ android: both.android });
    expect(withoutSide({ ios: both.ios }, "ios")).toBeNull();
  });

  it("is on only for apps whose sign-in Yallapp runs, with the review number's code, and never in a demo", () => {
    const mode = chosenReviewMode("both", [row(3, "done", "done")], NOW, "t");
    const on = (patch: Partial<App> = {}, settings: Partial<NonNullable<App["hostedSettings"]>> = REVIEW) => hostedApp(patch, { ...settings, reviewMode: mode });
    expect(reviewModeAllowed(on())).toBe(true);
    expect(reviewModeChoice(on(), NOW)).toBe("both");
    expect(reviewSignInConfig(on(), "android", NOW)).toEqual({ from_build: 3, until: mode!.android!.until });
    // A demo app keeps the public demo number.
    expect(reviewModeAllowed(on({ demo: true }))).toBe(false);
    expect(reviewModeSide(on({ demo: true }), "ios", NOW)).toBeNull();
    // A WordPress site or an own API with its own accounts: the button would give their password away.
    expect(reviewModeAllowed(on({ backend: "wordpress" }))).toBe(false);
    expect(reviewModeAllowed(on({ backend: "custom_api" }))).toBe(false);
    // An own API that Yallapp signs people in to has it.
    expect(reviewModeAllowed(on({ backend: "custom_api" }, { ...REVIEW, signInBy: "yallapp" }))).toBe(true);
    // No code, no review account to sign in.
    expect(reviewModeAllowed(on({}, { reviewPhone: "+905550000000", reviewCode: null }))).toBe(false);
  });

  it("turns itself off after 14 days", () => {
    const app = hostedApp({}, { ...REVIEW, reviewMode: chosenReviewMode("ios", [row(2, "done", "done")], NOW, "t") });
    expect(reviewModeSide(app, "ios", days(REVIEW_MODE_DAYS - 1))).not.toBeNull();
    expect(reviewModeSide(app, "ios", days(REVIEW_MODE_DAYS))).toBeNull();
    expect(reviewModeChoice(app, days(REVIEW_MODE_DAYS))).toBe("off");
    expect(reviewSignInConfig(app, "ios", days(REVIEW_MODE_DAYS + 1))).toBeNull();
    expect(reviewSignInConfig(app, "android", NOW)).toBeNull();
  });
});

describe("259 POST /auth/review and Config.auth.review_sign_in", () => {
  let store: MemoryStore;
  let app: App;
  let now: Date;

  beforeEach(async () => {
    ({ store } = await setupClient());
    const client = (await store.listClients({ filter: "all", now: NOW }))[0]!.client;
    app = { ...newApp(client.id, null, NOW, "store"), backend: "hosted", appName: "Rose Shop", websiteDoneAt: NOW, hostedSettings: { ...DEFAULT_HOSTED_SETTINGS, ...REVIEW } };
    await store.createApp(app);
    now = NOW;
  });

  const context = (): HostedContext => ({
    store,
    app,
    active: true,
    now,
    ip: "203.0.113.9",
    secret: "test-hosted-secret",
    sender: new LogSender(),
    push: false,
    assetUrl: (id) => `https://yallapp.test/api/v1/assets/${id}`,
    platformUrl: "https://yallapp.test",
  });

  async function call(method: string, route: string, options: { body?: unknown; query?: Record<string, string>; language?: string } = {}): Promise<HostedResult> {
    const result = await handleHosted(context(), {
      method,
      path: route.split("/").filter(Boolean),
      query: new URLSearchParams(options.query ?? {}),
      body: options.body,
      token: null,
      headers: new Headers(options.language ? { "accept-language": options.language } : {}),
    });
    expectContract(method, route, result);
    return result;
  }

  const turnOn = (choice: "ios" | "android" | "both", builds: BuildRow[] = [row(12, "done", "done")]) => {
    app = { ...app, hostedSettings: { ...app.hostedSettings!, reviewMode: chosenReviewMode(choice, builds, now, "team@yallapp.test") } };
  };

  it("is off until the team turns it on: a clear error, in the app's language", async () => {
    const off = await call("POST", "/auth/review", { body: { build: 12, device: ANDROID } });
    expect(off).toMatchObject({ status: 403, body: { code: "review_mode_off", message: "Reviewer sign-in is off for this app. Sign in with the store review number and its code." } });
    const arabic = await call("POST", "/auth/review", { body: { build: 12, device: ANDROID }, language: "ar" });
    expect((arabic.body as { message: string }).message).toBe("تسجيل دخول المراجِع غير مفعّل في هذا التطبيق. سجّل الدخول برقم مراجعة المتجر ورمزه.");
    const config = await call("GET", "/config", { query: { platform: "android", app_version: "1.0.4" } });
    expect((config.body as { auth: Record<string, unknown> }).auth).not.toHaveProperty("review_sign_in");
  });

  it("signs in the store review account, never a customer, with no number and no code, as a normal session", async () => {
    // A customer already has an account; the review account doesn't exist yet.
    await store.createHostedUser({ appId: app.id, phone: "+905321234567", name: "Sara", email: null, city: null, now: NOW });
    turnOn("android");
    const config = await call("GET", "/config", { query: { platform: "android", app_version: "1.0.4" } });
    expect((config.body as { auth: Record<string, unknown> }).auth.review_sign_in).toEqual({ from_build: 12, until: days(REVIEW_MODE_DAYS).toISOString() });
    const signedIn = await call("POST", "/auth/review", { body: { build: 12, device: ANDROID } });
    expect(signedIn.status).toBe(200);
    const body = signedIn.body as { access_token: string; refresh_token: string; user: { name: string; phone: string | null } };
    expect(body.access_token).toBeTruthy();
    expect(body.refresh_token).toBeTruthy();
    expect(body.user).toMatchObject({ name: TEST_USER_NAME, phone: "+905550000000" });
    // Again on a newer build and another phone: the same account.
    const again = await call("POST", "/auth/review", { body: { build: 13, device: { ...ANDROID, id: "install-review-2" } } });
    expect((again.body as { user: { id: number } }).user.id).toBe((signedIn.body as { user: { id: number } }).user.id);
    expect(await store.countHostedUsers(app.id)).toBe(2);
    // The session renews like any other.
    expect((await call("POST", "/auth/refresh", { body: { refresh_token: body.refresh_token } })).status).toBe(200);
  });

  it("only for the platform the team chose", async () => {
    turnOn("android");
    expect(await call("POST", "/auth/review", { body: { build: 12, device: IPHONE } })).toMatchObject({ status: 403, body: { code: "review_mode_off" } });
    const config = await call("GET", "/config", { query: { platform: "ios", app_version: "1.0.4" } });
    expect((config.body as { auth: Record<string, unknown> }).auth).not.toHaveProperty("review_sign_in");
    turnOn("both");
    expect((await call("POST", "/auth/review", { body: { build: 12, device: IPHONE } })).status).toBe(200);
  });

  it("never in a build older than the newest one Yallapp had made when it was turned on", async () => {
    turnOn("ios", [row(11, "done", "done"), row(12, "done", "failed")]);
    // The iPhone's newest build is 11 (12's iPhone app failed).
    expect((await call("GET", "/config", { query: { platform: "ios", app_version: "1.0.4" } })).body).toMatchObject({ auth: { review_sign_in: { from_build: 11 } } });
    expect(await call("POST", "/auth/review", { body: { build: 10, device: IPHONE } })).toMatchObject({ status: 403, body: { code: "review_mode_off" } });
    expect(await call("POST", "/auth/review", { body: { device: IPHONE } })).toMatchObject({ status: 403, body: { code: "review_mode_off" } });
    expect(await call("POST", "/auth/review", { body: { build: "11", device: IPHONE } })).toMatchObject({ status: 403, body: { code: "review_mode_off" } });
    expect((await call("POST", "/auth/review", { body: { build: 11, device: IPHONE } })).status).toBe(200);
    // A request without a device is refused before anything else.
    expect(await call("POST", "/auth/review", { body: { build: 11 } })).toMatchObject({ status: 400, body: { code: "invalid_device" } });
  });

  it("turns itself off after 14 days", async () => {
    turnOn("both");
    now = days(REVIEW_MODE_DAYS);
    expect(await call("POST", "/auth/review", { body: { build: 12, device: ANDROID } })).toMatchObject({ status: 403, body: { code: "review_mode_off" } });
    expect((await call("GET", "/config", { query: { platform: "android", app_version: "1.0.4" } })).body).not.toMatchObject({ auth: { review_sign_in: expect.anything() } });
  });

  it("is limited per app with the review number's code", async () => {
    turnOn("android");
    for (let i = 0; i < HOSTED_LIMITS.review.limit; i += 1) {
      expect((await call("POST", "/auth/review", { body: { build: 12, device: ANDROID } })).status, `sign-in ${i + 1}`).toBe(200);
    }
    expect(await call("POST", "/auth/review", { body: { build: 12, device: ANDROID } })).toMatchObject({ status: 429, body: { code: "rate_limited" } });
    // The review number's code shares the hour's tries.
    expect(await call("POST", "/auth/otp/request", { body: { country_code: "+90", phone: "5550000000" } })).toMatchObject({ status: 429 });
  });

  it("never in a demo app, nor an app whose reviewers use their own website's account", async () => {
    turnOn("both");
    app = { ...app, demo: true };
    expect(await call("POST", "/auth/review", { body: { build: 12, device: ANDROID } })).toMatchObject({ status: 403 });
    app = { ...app, demo: false, hostedSettings: { ...app.hostedSettings!, reviewCode: null } };
    expect(await call("POST", "/auth/review", { body: { build: 12, device: ANDROID } })).toMatchObject({ status: 403, body: { code: "review_mode_off" } });
  });

  it("a copy of the app starts without it", () => {
    turnOn("both");
    const copy = copiedAppRow(app, { id: "6a0f2c2e-0000-4000-8000-000000000001", clientId: app.clientId, name: "Rose Shop copy" }, new Map(), NOW);
    // Its sign-in settings hold the review code, so they aren't copied: no reviewer sign-in either.
    expect(copy.hostedSettings?.reviewMode ?? null).toBeNull();
    expect(reviewModeSide(copy, "ios", NOW)).toBeNull();
  });
});

describe("259 review notes that say how to sign in", () => {
  const owner = { client: { whatsapp: "905321112233" }, user: { name: "Layla Ahmed", email: "layla@rose.test" } };

  it("tells Apple to type the number, tap Continue and type the code, with no SMS to wait for, before the owner's notes", () => {
    const secret = appReviewSecret(hostedApp(), KEY, { listingNotes: "Open the shop.", ...owner, now: NOW })!;
    expect(secret.notes).toBe(
      "Enter +905550000000 on the sign-in screen and tap Continue (or Send code), then type the code 246810 on the next screen. No SMS is sent to this review number, so don't wait for one; the code is fixed.\n\nOpen the shop.",
    );
    // An app that signs in by email only: the review address, and no email to wait for.
    const email = appReviewSecret(hostedApp({}, { reviewEmail: "review@rose.test", reviewCode: "246810", signInMethods: ["email"] }), KEY, { listingNotes: null, ...owner, now: NOW })!;
    expect(email.notes).toBe(
      "Enter review@rose.test on the sign-in screen and tap Continue (or Send code), then type the code 246810 on the next screen. No email is sent to this review address, so don't wait for one; the code is fixed.",
    );
  });

  it("points to the reviewer button while it's on for the iPhone, with the number and code should it be missing", () => {
    const app = hostedApp({}, { ...REVIEW, reviewMode: chosenReviewMode("ios", [row(4, "done", "done")], NOW, "t") });
    const notes = appReviewSecret(app, KEY, { listingNotes: "Open the shop.", ...owner, now: NOW })!.notes!;
    expect(notes.startsWith("Tap 'Sign in as reviewer' on the sign-in screen; no number or code is needed.")).toBe(true);
    expect(notes).toContain("+905550000000");
    expect(notes).toContain("246810");
    expect(notes.endsWith("\n\nOpen the shop.")).toBe(true);
    // Google Play's App access, with Android off: the number and the code.
    expect(reviewSignInNotes(app, "android", NOW)!.startsWith("Enter +905550000000")).toBe(true);
    // 14 days on, the notes are the number and code again.
    expect(appReviewSecret(app, KEY, { listingNotes: null, ...owner, now: days(REVIEW_MODE_DAYS) })!.notes!.startsWith("Enter ")).toBe(true);
  });

  it("keeps Apple's limit, and leaves an account app's notes as they were", () => {
    expect(appReviewSecret(hostedApp(), KEY, { listingNotes: "n".repeat(5000), ...owner, now: NOW })!.notes).toHaveLength(APP_REVIEW_NOTES_MAX);
    const site = { ...newApp("c1", "https://rose.test", NOW, "store"), backend: "wordpress" as const };
    const account = { ...site, hostedSettings: { ...DEFAULT_HOSTED_SETTINGS, reviewAccount: encryptReviewAccount(site.id, { username: "review@rose.test", password: "s3cret pass", notes: "Try the shop." }, KEY, NOW) } };
    expect(appReviewSecret(account, KEY, { listingNotes: null, ...owner, now: NOW })!.notes).toBe("Try the shop.");
    expect(reviewSignInNotes(account, "ios", NOW)).toBeNull();
  });

  it("a Studio app whose review number signs in with a password: the code is that password", () => {
    const app = hostedApp({ section: "studio" }, { ...REVIEW, passwordSignIn: { by: ["phone"], codes: [], recovery: "phone" } });
    expect(reviewSignInNotes(app, "ios", NOW)).toBe(
      "Enter +905550000000 on the sign-in screen with the password 246810, then tap Sign in. No SMS is sent to this review number, so don't wait for one; the code is fixed.",
    );
  });

  it("App Review Information gets no sign-in line of its own before notes that already say how", () => {
    const secret = appReviewSecret(hostedApp(), KEY, { listingNotes: null, ...owner, now: NOW })!;
    expect(reviewAttributes(secret).notes).toBe(secret.notes);
    // Notes from before (without the number): the line stays.
    expect(reviewAttributes({ ...secret, notes: "Open the shop." }).notes).toBe("Sign in with +905550000000 and the code 246810; no message is sent.\n\nOpen the shop.");
  });
});

describe("259 the iPhone side turns off once Apple approved the version", () => {
  const { privateKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  const PEM = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
  const track = (status: PublishingTrack["status"]): PublishingTrack => ({ status, note: null, storeUrl: null, updatedAt: null });
  const apple = (state: string, version: string) =>
    (async (url: string) => {
      if (String(url).includes("/apps?")) return Response.json({ data: [{ id: "6450000001" }] });
      return Response.json({ data: [{ id: "v1", attributes: { appVersionState: state, createdDate: "2026-10-12T09:00:00Z", versionString: version } }] });
    }) as unknown as typeof fetch;

  it("counts only an approved version of a build that shows the button", () => {
    const builds = [row(4, "done", "done"), row(5, "done", "done")];
    expect(approvedSinceOn({ fromBuild: 5 }, { state: "READY_FOR_SALE", version: "1.0.5" }, builds)).toBe(true);
    expect(approvedSinceOn({ fromBuild: 5 }, { state: "PENDING_DEVELOPER_RELEASE", version: "1.0.5" }, builds)).toBe(true);
    // The version on the store before (an older build), or one still in review.
    expect(approvedSinceOn({ fromBuild: 5 }, { state: "READY_FOR_SALE", version: "1.0.4" }, builds)).toBe(false);
    expect(approvedSinceOn({ fromBuild: 5 }, { state: "IN_REVIEW", version: "1.0.5" }, builds)).toBe(false);
  });

  async function publishedApp() {
    const { store, client } = await setupClient();
    const base = newApp(client.id, null, NOW, "store");
    const app: App = {
      ...base,
      backend: "hosted",
      appName: "Rose Shop",
      iosBundleId: "com.rose.app",
      ascKeyId: "2X9R4HXF34",
      ascIssuerId: "57246542-96fe-1a63-e053-0824d011072a",
      ascPrivateKeyEncrypted: encrypt(PEM, KEY, keyContext.appStore(base.id)),
      hostedSettings: { ...DEFAULT_HOSTED_SETTINGS, ...REVIEW },
    };
    await store.createApp(app);
    for (let i = 0; i < 2; i += 1) {
      await store.createBuild({
        id: `0f8e5a52-6c1b-4c39-9d7e-5b0c0e9a1a1${i}`,
        clientId: client.id,
        appId: app.id,
        versionName: `1.0.${i + 1}`,
        status: "ready",
        stages: stages("done", "done"),
        config: {} as Build["config"],
        storeListing: { storeTitle: "", shortDescription: "", fullDescription: "", supportEmail: "", privacyUrl: "" },
        autoPublish: true,
        artifacts: [],
        message: null,
        logUrl: null,
        createdAt: NOW,
        startedAt: NOW,
        finishedAt: NOW,
        updatedAt: NOW,
      });
    }
    const mode = chosenReviewMode("both", await store.listBuildsByApp(app.id, 50, "app"), NOW, "team@yallapp.test");
    await store.updateApp(app.id, { hostedSettings: { ...app.hostedSettings!, reviewMode: mode } }, NOW);
    return { store, app: (await store.getAppById(app.id))! };
  }

  it("turns off the iPhone side, keeps Android's, and only for the version under review", async () => {
    const { store, app } = await publishedApp();
    expect(app.hostedSettings?.reviewMode?.ios?.fromBuild).toBe(2);
    expect(await endIosReviewModeOnApproval(store, app, { state: "READY_FOR_SALE", version: "1.0.1" }, NOW)).toBe(false);
    expect(await endIosReviewModeOnApproval(store, app, { state: "WAITING_FOR_REVIEW", version: "1.0.2" }, NOW)).toBe(false);
    expect(await endIosReviewModeOnApproval(store, app, { state: "PENDING_DEVELOPER_RELEASE", version: "1.0.2" }, NOW)).toBe(true);
    const after = (await store.getAppById(app.id))!;
    expect(after.hostedSettings?.reviewMode?.ios).toBeUndefined();
    expect(reviewModeChoice(after, NOW)).toBe("android");
  });

  it("the frequent job reads App Store Connect for an update of an app already live, without changing its status", async () => {
    const { store, app } = await publishedApp();
    await store.savePublishingRequest({ ...newPublishingRequest(app, "managed", NOW), ios: track("live") });
    const report = await syncReviewStatuses({ store, key: KEY, now: NOW, fetcher: apple("READY_FOR_SALE", "1.0.2") });
    expect(report).toMatchObject({ checked: 1, changed: 0, reviewerOff: 1 });
    expect(reviewModeChoice((await store.getAppById(app.id))!, NOW)).toBe("android");
    expect((await store.getPublishingRequest(app.id))!.ios).toMatchObject({ status: "live", storeState: "READY_FOR_SALE", checkedAt: NOW });
    // With the iPhone side off, a live app isn't read any more.
    const later = new Date(NOW.getTime() + 3_600_000);
    expect(await syncReviewStatuses({ store, key: KEY, now: later, fetcher: apple("READY_FOR_SALE", "1.0.2") })).toEqual({ checked: 0, changed: 0, failed: 0 });
  });
});
