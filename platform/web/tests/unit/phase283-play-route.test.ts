import { createLocalJWKSet, decodeJwt, jwtVerify } from "jose";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { DELETE, GET, POST, PUT } from "@/app/api/v1/builds/[id]/google-play/[...step]/route";
import { GET as getSecrets } from "@/app/api/v1/builds/[id]/secrets/route";
import { newApp } from "@/lib/app/setup";
import { newId } from "@/lib/crypto/tokens";
import { getStore } from "@/lib/data";
import type { DataStore } from "@/lib/data/store";
import type { App, Build, SharedPlayAccount } from "@/lib/data/types";
import { forgetFederatedTokens } from "@/lib/google/federation";
import { platformJwks } from "@/lib/google/platform-keys";
import { newPublishingRequest } from "@/lib/publishing/steps";
import { FakeGoogle } from "./fake-google";
import { NOW } from "./helpers";

/**
 * 283.11 /api/v1/builds/{id}/google-play/… as the build job calls it, with
 * the platform's own keyless sign-in against a fake Google: who may use
 * Yallapp's Google Play account, for which app, and what the job gets back.
 */
const TOKEN = "pipeline-token-for-unit-tests-0123456789";
const PROVIDER = "projects/123456789012/locations/global/workloadIdentityPools/yallapp-platform/providers/platform";
const PUSH = "yallapp-push-sender@yallapp-firebase.iam.gserviceaccount.com";
const PLAY = "yallapp-play-publisher@yallapp-firebase.iam.gserviceaccount.com";
const PACKAGE = "com.rose.shop";
const HANDLERS = { DELETE, GET, POST, PUT };

let store: DataStore;
let google: FakeGoogle;

const call = (id: string, method: keyof typeof HANDLERS, step: string, init: { body?: BodyInit; headers?: Record<string, string>; token?: string | null } = {}) =>
  HANDLERS[method](
    new Request(`https://yallapp.test/api/v1/builds/${id}/google-play/${step}`, {
      method,
      body: init.body,
      headers: { ...(init.token === null ? {} : { authorization: `Bearer ${init.token ?? TOKEN}` }), ...init.headers },
    }),
    { params: Promise.resolve({ id, step: step.split("/") }) } as never,
  );
const json = (value: unknown) => ({ body: JSON.stringify(value), headers: { "content-type": "application/json" } });

async function appWithBuild(options: { app?: Partial<App>; build?: Partial<Build>; shared?: SharedPlayAccount | null; mode?: "managed" | "self" } = {}): Promise<{ app: App; build: Build }> {
  const clientId = newId();
  const app: App = { ...newApp(clientId, null, NOW, "store"), androidPackage: PACKAGE, publishingMode: "managed", ...options.app };
  await store.createApp(app);
  const request = newPublishingRequest(app, options.mode ?? "managed", NOW);
  const shared = options.shared === undefined ? { packageName: PACKAGE, account: PLAY, at: NOW.toISOString() } : options.shared;
  await store.savePublishingRequest({ ...request, android: { ...request.android, status: "live", shared } });
  const build = await store.createBuild({
    id: newId(),
    clientId,
    appId: app.id,
    versionName: "1.0.0",
    status: "building",
    stages: { queued: "done", android: "running", ios: "skipped", upload_play: "pending", upload_testflight: "skipped" },
    config: { android_package: PACKAGE } as Build["config"],
    storeListing: { storeTitle: "", shortDescription: "", fullDescription: "", supportEmail: "", privacyUrl: "" },
    autoPublish: true,
    artifacts: [],
    message: null,
    logUrl: null,
    createdAt: NOW,
    startedAt: NOW,
    finishedAt: null,
    updatedAt: NOW,
    ...options.build,
  });
  return { app, build };
}

beforeAll(async () => {
  store = await getStore();
});

beforeEach(() => {
  forgetFederatedTokens();
  vi.stubEnv("BUILD_PIPELINE_TOKEN", TOKEN);
  vi.stubEnv("GOOGLE_API_TEST_URL", "http://google.test");
  vi.stubEnv("GOOGLE_WIF_PROVIDER", PROVIDER);
  vi.stubEnv("GOOGLE_PUSH_SERVICE_ACCOUNT", PUSH);
  vi.stubEnv("GOOGLE_FIREBASE_APPS_SERVICE_ACCOUNT", "yallapp-firebase-apps@yallapp-firebase.iam.gserviceaccount.com");
  vi.stubEnv("GOOGLE_PLAY_SERVICE_ACCOUNT", PLAY);
  google = new FakeGoogle({
    provider: PROVIDER,
    accounts: { "push-sender": PUSH, "play-publisher": PLAY },
    verify: async (jwt) => (await jwtVerify(jwt, createLocalJWKSet(platformJwks(await store.listPlatformSigningKeys("gcp-wif"), new Date())), { currentDate: new Date(((decodeJwt(jwt).iat ?? 0) + 1) * 1000) })).payload,
  });
  google.play.set(PACKAGE, { released: [], bundles: [] });
  vi.stubGlobal("fetch", google.fetch);
});

afterAll(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("283.11 a build job uploading with Yallapp's Google Play account", () => {
  it("uploads its own version without ever holding Google's token", async () => {
    const { build } = await appWithBuild();
    const secrets = await (await getSecrets(new Request(`https://yallapp.test/api/v1/builds/${build.id}/secrets`, { headers: { authorization: `Bearer ${TOKEN}` } }), { params: Promise.resolve({ id: build.id }) } as never)).json();
    expect(secrets).toMatchObject({ google_play: null, google_play_relay: true });

    const answers: string[] = [JSON.stringify(secrets)];
    const ok = async (response: Response) => {
      const text = await response.text();
      answers.push(text);
      expect(response.status, text).toBe(200);
      return JSON.parse(text) as Record<string, unknown>;
    };
    const { id: edit } = await ok(await call(build.id, "POST", "edits", json({})));
    const bundle = "an app bundle";
    const { upload } = await ok(await call(build.id, "POST", `edits/${edit}/uploads`, json({ kind: "bundle", size: bundle.length })));
    const part = (from: number, to: number) => ({ body: bundle.slice(from, to), headers: { "x-play-upload": String(upload), "content-range": `bytes ${from}-${to - 1}/${bundle.length}` } });
    expect(await ok(await call(build.id, "PUT", "uploads", part(0, 6)))).toEqual({ done: false, received: 6 });
    expect(await ok(await call(build.id, "PUT", "uploads", part(6, bundle.length)))).toEqual({ done: true, version_code: 1 });
    await ok(await call(build.id, "PUT", `edits/${edit}/tracks/production`, json({ status: "completed", fraction: null })));
    expect(await ok(await call(build.id, "POST", `edits/${edit}/commit`))).toEqual({ sent_for_review: true });

    expect(google.play.get(PACKAGE)).toEqual({ released: [{ track: "production", releases: [{ versionCodes: [String(build.versionCode)], status: "completed" }] }], bundles: [bundle] });
    // Signed in as its own subject; no answer carries the token or Google's upload address.
    expect(google.assertions.map((a) => a.sub)).toEqual(["play-publisher"]);
    expect(answers.join("\n")).not.toMatch(/ya29|sts\.|upload_id/);
  });

  it("answers no one without the pipeline's token, and only while the build is building", async () => {
    const { build } = await appWithBuild();
    expect((await call(build.id, "POST", "edits", { token: null })).status).toBe(401);
    expect((await call(build.id, "POST", "edits", { token: "wrong" })).status).toBe(401);
    expect((await call(newId(), "POST", "edits")).status).toBe(404);
    for (const status of ["queued", "ready", "failed"] as const) {
      const done = await appWithBuild({ build: { status } });
      const response = await call(done.build.id, "POST", "edits");
      expect(response.status, status).toBe(409);
    }
    expect(google.calls).toEqual([]);
  });

  it("refuses every app it isn't connected for, before asking Google anything", async () => {
    const refused: [string, Parameters<typeof appWithBuild>[0]][] = [
      ["never connected", { shared: null }],
      ["connected for the package it had before", { app: { androidPackage: "com.rose.new" }, build: { config: { android_package: "com.rose.new" } as Build["config"] } }],
      ["a build queued under another client's package", { build: { config: { android_package: "com.other.client" } as Build["config"] } }],
      ["another account connected it", { shared: { packageName: PACKAGE, account: "old@yallapp-firebase.iam.gserviceaccount.com", at: NOW.toISOString() } }],
      ["publishes itself now", { app: { publishingMode: "self" } }],
      ["its request is the client's own", { mode: "self" }],
      ["has a key of its own", { app: { googlePlayKeyEncrypted: "sealed" } }],
      ["a build that doesn't publish", { build: { autoPublish: false } }],
    ];
    for (const [why, options] of refused) {
      const { build } = await appWithBuild(options);
      const response = await call(build.id, "POST", "edits", json({}));
      expect(response.status, why).toBe(403);
      expect(await response.json(), why).toMatchObject({ code: "google_play_not_connected" });
    }
    const { build } = await appWithBuild();
    vi.stubEnv("GOOGLE_PLAY_SERVICE_ACCOUNT", "");
    expect((await call(build.id, "POST", "edits", json({}))).status).toBe(403);
    expect(google.calls).toEqual([]);
  });

  it("passes on Google's refusal once the client takes the account out of their Play Console", async () => {
    const { build } = await appWithBuild();
    google.play.delete(PACKAGE);
    const response = await call(build.id, "POST", "edits", json({}));
    expect(response.status).toBe(422);
    expect(await response.json()).toMatchObject({ code: "google_play_refused", message: "Google Play answered 403: The caller does not have permission" });
  });
});
