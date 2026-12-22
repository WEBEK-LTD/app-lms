import { createLocalJWKSet, decodeJwt, jwtVerify } from "jose";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { initialStages, newApp } from "@/lib/app/setup";
import { buildSecrets } from "@/lib/builds/signing";
import { MemoryStore } from "@/lib/data/memory";
import type { App, PublishingRequest } from "@/lib/data/types";
import { endpointsAt } from "@/lib/google/endpoints";
import { exchangeForAccessToken, WIF_SUBJECTS } from "@/lib/google/federation";
import { ensurePlatformKey, oidcIssuer, platformJwks, signPlatformJwt } from "@/lib/google/platform-keys";
import { yallappPlayAccount } from "@/lib/env";
import { playAutoState } from "@/lib/publishing/play-auto";
import { googleUploadUrl, PART_BYTES, relayToGooglePlay, type RelayContext, type RelayRequest } from "@/lib/publishing/play-relay";
import { packageHolder, sharedPlayOn } from "@/lib/publishing/play-shared";
import { PLAY_SCOPE } from "@/lib/publishing/play-shared-env";
import { changeRollout } from "@/lib/publishing/rollout";
import { FakeGoogle } from "./fake-google";
import { KEY, NOW } from "./helpers";

const PROVIDER = "projects/123456789012/locations/global/workloadIdentityPools/yallapp-platform/providers/platform";
const PLAY = "yallapp-play-publisher@yallapp-firebase.iam.gserviceaccount.com";
const PACKAGE = "com.rose.shop";
const API = "https://play.test";

const app = (patch: Partial<App> = {}): App => ({ ...newApp("client-1", null, NOW, "store"), androidPackage: PACKAGE, publishingDoneAt: NOW, publishingMode: "managed", ...patch });
const request = (shared: PublishingRequest["android"]["shared"] = { packageName: PACKAGE, account: PLAY, at: NOW.toISOString() }, mode: "managed" | "self" = "managed") =>
  ({ mode, android: { status: "live", shared } }) as unknown as PublishingRequest;

describe("283.11 when Yallapp's account is used", () => {
  it("only for an app our team publishes, checked for this very package, with no key of its own", () => {
    expect(sharedPlayOn(app(), request(), PLAY)).toBe(true);
    expect(playAutoState(app(), request(), PLAY)).toBe("shared");
    const no: [App, PublishingRequest | null, string | null][] = [
      [app(), request(null), PLAY],
      [app(), null, PLAY],
      [app(), request(), null],
      // Another account set since: the team checks again.
      [app(), request(), "other@yallapp-firebase.iam.gserviceaccount.com"],
      // The client changed the package to another app's name.
      [app({ androidPackage: "com.other.client" }), request(), PLAY],
      [app({ publishingMode: "self" }), request(), PLAY],
      [app(), request(undefined, "self"), PLAY],
      [app({ googlePlayKeyEncrypted: "sealed" }), request(), PLAY],
    ];
    for (const [a, r, account] of no) expect(sharedPlayOn(a, r, account)).toBe(false);
  });

  it("isn't connected while another app here has the same package name", () => {
    const mine = app();
    const other = app({ androidPackage: "com.Rose.shop" });
    expect(packageHolder([mine, app({ androidPackage: "com.other.shop" }), app({ androidPackage: null })], mine)).toBeNull();
    expect(packageHolder([mine, other], mine)?.id).toBe(other.id);
    expect(packageHolder([app({ androidPackage: null })], { id: "x", androidPackage: null })).toBeNull();
  });

  it("the build is told to upload through the platform, and gets no key", () => {
    const secrets = buildSecrets(app(), KEY, { autoPublish: true, playRelay: true });
    expect(secrets).toMatchObject({ google_play: null, google_play_relay: true });
    expect(buildSecrets(app(), KEY, { autoPublish: false, playRelay: true }).google_play_relay).toBe(false);
    expect(buildSecrets(app(), KEY, { autoPublish: true }).google_play_relay).toBe(false);
    expect(initialStages(true, app(), false, undefined, true).upload_play).toBe("pending");
    expect(initialStages(true, app(), false).upload_play).toBe("skipped");
    expect(initialStages(false, app(), false, undefined, false).upload_play).toBe("skipped");
  });
});

describe("283.11 the account's settings and sign-in", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("needs the platform's federation, and a service account's email", () => {
    vi.stubEnv("GOOGLE_PLAY_SERVICE_ACCOUNT", PLAY);
    vi.stubEnv("GOOGLE_WIF_PROVIDER", "");
    expect(yallappPlayAccount()).toBeNull();
    vi.stubEnv("GOOGLE_WIF_PROVIDER", PROVIDER);
    vi.stubEnv("GOOGLE_PUSH_SERVICE_ACCOUNT", "yallapp-push-sender@yallapp-firebase.iam.gserviceaccount.com");
    vi.stubEnv("GOOGLE_FIREBASE_APPS_SERVICE_ACCOUNT", "yallapp-firebase-apps@yallapp-firebase.iam.gserviceaccount.com");
    expect(yallappPlayAccount()).toBe(PLAY);
    const quiet = vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.stubEnv("GOOGLE_PLAY_SERVICE_ACCOUNT", "someone@example.com");
    expect(yallappPlayAccount()).toBeNull();
    quiet.mockRestore();
  });

  it("signs in without a key as its own subject; the push sender can't become it", async () => {
    const store = new MemoryStore();
    const google = new FakeGoogle({
      provider: PROVIDER,
      accounts: { "push-sender": "yallapp-push-sender@yallapp-firebase.iam.gserviceaccount.com", "play-publisher": PLAY },
      verify: async (jwt) => (await jwtVerify(jwt, createLocalJWKSet(platformJwks(await store.listPlatformSigningKeys("gcp-wif"), NOW)), { currentDate: new Date(((decodeJwt(jwt).iat ?? 0) + 1) * 1000) })).payload,
    });
    const federation = { provider: PROVIDER, issuer: oidcIssuer("https://yallapp.com.tr/"), endpoints: endpointsAt("https://google.test"), sign: async (claims: Parameters<typeof signPlatformJwt>[2]) => signPlatformJwt(await ensurePlatformKey(store, "gcp-wif", KEY, NOW), KEY, claims) };
    const ask = (subject: (typeof WIF_SUBJECTS)[keyof typeof WIF_SUBJECTS]) => exchangeForAccessToken(federation, { serviceAccount: PLAY, subject, scopes: [PLAY_SCOPE], fetcher: google.fetch, now: NOW });
    expect((await ask(WIF_SUBJECTS.play)).token).toBeTruthy();
    await expect(ask(WIF_SUBJECTS.push)).rejects.toMatchObject({ step: "impersonate" });
  });
});

describe("283.11 a build's calls to Google Play", () => {
  interface Call {
    method: string;
    url: string;
    headers: Record<string, string>;
    body: unknown;
  }
  let calls: Call[] = [];
  let answers: (Response | Error)[] = [];
  beforeEach(() => {
    calls = [];
    answers = [];
  });
  const context = (patch: Partial<RelayContext> = {}): RelayContext => ({
    buildId: "build-1",
    packageName: PACKAGE,
    versionCode: 7,
    api: API,
    token: async () => "google-token",
    key: KEY,
    fetcher: (async (url: string, init: RequestInit) => {
      calls.push({ method: init.method!, url, headers: init.headers as Record<string, string>, body: init.body });
      const next = answers.shift() ?? new Response("{}", { status: 200 });
      if (next instanceof Error) throw next;
      return next;
    }) as unknown as typeof fetch,
    ...patch,
  });
  const ask = (method: string, path: string, rest: { json?: unknown; bytes?: Uint8Array; upload?: string; range?: string } = {}, patch: Partial<RelayContext> = {}) =>
    relayToGooglePlay(context(patch), {
      method,
      path,
      json: async () => rest.json ?? null,
      bytes: async () => (rest.bytes ?? new Uint8Array()).slice().buffer,
      upload: rest.upload ?? null,
      range: rest.range ?? null,
    } satisfies RelayRequest);
  const google = (body: unknown, status = 200, headers: Record<string, string> = {}) => new Response(status === 308 ? null : JSON.stringify(body), { status, headers });
  const EDITS = `${API}/androidpublisher/v3/applications/${PACKAGE}/edits`;

  it("releases this build's own version of its own package, whatever the job sends", async () => {
    answers = [google({ id: "e1", expiryTimeSeconds: "1" })];
    expect(await ask("POST", "edits")).toEqual({ status: 200, body: { id: "e1" } });
    expect(calls[0]).toMatchObject({ url: EDITS, headers: { authorization: "Bearer google-token" } });

    await ask("PUT", "edits/e1/tracks/production", { json: { status: "inProgress", fraction: 0.1 } });
    expect(calls[1]!.url).toBe(`${EDITS}/e1/tracks/production`);
    expect(JSON.parse(String(calls[1]!.body))).toEqual({ track: "production", releases: [{ versionCodes: ["7"], status: "inProgress", userFraction: 0.1 }] });
    expect((await ask("PUT", "edits/e1/tracks/production", { json: { status: "completed", fraction: null, versionCodes: ["1"] } })).status).toBe(400);
    expect((await ask("PUT", "edits/e1/tracks/production", { json: { status: "completed", fraction: 0.5 } })).status).toBe(400);
    expect(calls).toHaveLength(2);
  });

  it("knows only the steps an upload needs", async () => {
    for (const [method, path] of [
      ["GET", "edits"],
      ["POST", "edits/e1/../../com.other.client/edits"],
      ["PUT", "edits/e1/tracks/beta"],
      ["PUT", "edits/e1/testers/production"],
      ["PUT", "edits/e1/listings/en-US/../../details"],
      ["DELETE", "edits/e1/listings/en-US"],
      ["DELETE", "edits/e1/listings/en-US/video"],
      ["POST", "inappproducts"],
      ["PATCH", "edits/e1/tracks/production"],
    ] as const) {
      expect((await ask(method, path)).status, `${method} ${path}`).toBe(404);
    }
    expect(calls).toEqual([]);
  });

  it("sends a file in parts to Google's own address, sealed for this build", async () => {
    const session = `${API}/upload/androidpublisher/v3/applications/${PACKAGE}/edits/e1/bundles?uploadType=resumable&upload_id=abc`;
    answers = [google({}, 200, { location: session })];
    const started = await ask("POST", "edits/e1/uploads", { json: { kind: "bundle", size: PART_BYTES + 5 } });
    const { upload, part_bytes } = started.body as { upload: string; part_bytes: number };
    expect(part_bytes % (256 * 1024)).toBe(0);
    expect(upload).not.toContain("abc");
    expect(JSON.stringify(started)).not.toContain("google-token");
    expect(calls[0]).toMatchObject({ url: `${API}/upload/androidpublisher/v3/applications/${PACKAGE}/edits/e1/bundles?uploadType=resumable`, headers: { "x-upload-content-length": String(PART_BYTES + 5) } });

    answers = [google(null, 308, { range: `bytes=0-${PART_BYTES - 1}` }), google(null, 308), google({ versionCode: 7, sha256: "x" })];
    const part = { upload, bytes: new Uint8Array(PART_BYTES), range: `bytes 0-${PART_BYTES - 1}/${PART_BYTES + 5}` };
    expect(await ask("PUT", "uploads", part)).toEqual({ status: 200, body: { done: false, received: PART_BYTES } });
    expect(await ask("PUT", "uploads", { upload, range: `bytes */${PART_BYTES + 5}` })).toEqual({ status: 200, body: { done: false, received: 0 } });
    expect(await ask("PUT", "uploads", { ...part, bytes: new Uint8Array(5), range: `bytes ${PART_BYTES}-${PART_BYTES + 4}/${PART_BYTES + 5}` })).toEqual({ status: 200, body: { done: true, version_code: 7 } });
    expect(calls.slice(1).every((c) => c.url === session)).toBe(true);

    // Another build's upload, a made-up one, too big a part, no range.
    expect((await ask("PUT", "uploads", part, { buildId: "build-2" })).status).toBe(400);
    expect((await ask("PUT", "uploads", { ...part, upload: "made-up" })).status).toBe(400);
    expect((await ask("PUT", "uploads", { ...part, bytes: new Uint8Array(PART_BYTES + 1) })).status).toBe(413);
    expect((await ask("PUT", "uploads", { upload })).status).toBe(400);
    expect(calls).toHaveLength(4);
  });

  it("takes Google's own addresses only", () => {
    const api = "https://androidpublisher.googleapis.com";
    for (const url of [`${api}/upload/x?upload_id=1`, "https://www.googleapis.com/upload/androidpublisher/v3/x?upload_id=1"]) expect(googleUploadUrl(url, api), url).toBe(true);
    for (const url of ["http://www.googleapis.com/x", "https://www.googleapis.com:8443/x", "https://googleapis.com.evil.example/x", "https://evil.example/www.googleapis.com", "https://evilgoogleapis.com/x", "file:///etc/passwd", "nope"]) expect(googleUploadUrl(url, api), url).toBe(false);
  });

  it("never sends the token to an address that isn't Google Play's", async () => {
    answers = [google({}, 200, { location: "https://evil.example/upload" })];
    const { upload } = (await ask("POST", "edits/e1/uploads", { json: { kind: "bundle", size: 5 } })).body as { upload: string };
    expect((await ask("PUT", "uploads", { upload, bytes: new Uint8Array(5), range: "bytes 0-4/5" })).status).toBe(400);
    expect(calls).toHaveLength(1);
  });

  it("sends an edit, by hand's leave when Google asks for it, and says whether the version is there", async () => {
    answers = [google({ id: "e1" }), google({ error: { message: "Please set the query parameter changesNotSentForReview to true." } }, 400), google({ id: "e1" })];
    expect((await ask("POST", "edits/e1/commit")).body).toEqual({ sent_for_review: true });
    expect((await ask("POST", "edits/e1/commit")).body).toEqual({ sent_for_review: false });
    expect(calls.map((c) => c.url)).toEqual([`${EDITS}/e1:commit`, `${EDITS}/e1:commit`, `${EDITS}/e1:commit?changesNotSentForReview=true`]);
    answers = [google({ releases: [{ versionCodes: ["6"] }, { versionCodes: ["7"] }] }), google({ releases: [{ versionCodes: ["6"] }] })];
    expect((await ask("GET", "edits/e2/tracks/production")).body).toEqual({ has_version: true });
    expect((await ask("GET", "edits/e2/tracks/production")).body).toEqual({ has_version: false });
  });

  it("tells a refusal from a bad moment", async () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => undefined);
    answers = [google({ error: { message: "Only releases with status draft may be created on draft app." } }, 400), google({}, 503), new TypeError("fetch failed")];
    expect(await ask("POST", "edits/e1/commit")).toMatchObject({ status: 422, body: { code: "google_play_refused", message: expect.stringContaining("status draft") } });
    expect((await ask("POST", "edits")).status).toBe(502);
    expect((await ask("POST", "edits")).status).toBe(502);
    const out = await ask("POST", "edits", {}, { token: async () => Promise.reject(new Error("no")) });
    expect(out).toMatchObject({ status: 502, body: { code: "google_sign_in" } });
    quiet.mockRestore();
  });

  it("writes the listing's texts and compares its pictures", async () => {
    await ask("PUT", "edits/e1/listings/ar", { json: { title: "وردة", short_description: "ورد", full_description: "ورد طازة" } });
    expect(JSON.parse(String(calls[0]!.body))).toEqual({ language: "ar", title: "وردة", shortDescription: "ورد", fullDescription: "ورد طازة" });
    answers = [google({ images: [{ sha256: "a" }, { sha256: "b" }] })];
    expect((await ask("GET", "edits/e1/listings/en-US/phoneScreenshots")).body).toEqual({ sha256: ["a", "b"] });
    expect((await ask("PUT", "edits/e1/listings/ar", { json: { title: "x".repeat(31), short_description: "a", full_description: "b" } })).status).toBe(400);
  });
});

describe("283.11 the owner's stop, continue and complete", () => {
  it("use Yallapp's account when the app is connected to it, and say so when it isn't", async () => {
    const store = new MemoryStore();
    const a = app({ rollout: { android: { versionName: "1.0.2", versionCode: 7, fraction: 0.1, status: "inProgress", at: NOW.toISOString() } } } as Partial<App>);
    await store.createApp(a);
    const seen: string[] = [];
    const fetcher = (async (url: string, init: RequestInit) => {
      seen.push(`${init.method} ${url} ${(init.headers as Record<string, string>).authorization}`);
      return new Response(JSON.stringify({ id: "e1" }), { status: 200 });
    }) as unknown as typeof fetch;
    const next = await changeRollout({ store, key: KEY, now: NOW, fetcher, sharedPlay: { api: API, token: async () => "google-token" } }, a, "android", "stop");
    expect(next.android).toMatchObject({ status: "halted" });
    expect(seen).toHaveLength(3);
    expect(seen.every((s) => s.includes(`${API}/androidpublisher/v3/applications/${PACKAGE}/edits`) && s.endsWith("Bearer google-token"))).toBe(true);
    await expect(changeRollout({ store, key: KEY, now: NOW, fetcher }, a, "android", "stop")).rejects.toMatchObject({ code: "no_key" });
  });
});
