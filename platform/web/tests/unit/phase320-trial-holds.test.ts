import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET as getSecrets } from "@/app/api/v1/builds/[id]/secrets/route";
import { activateClient } from "@/lib/admin/clients";
import { MOVE_REFUSALS, performMove, requestAppMove, requestPlanMove } from "@/lib/apps/move";
import { registerClient } from "@/lib/auth/accounts";
import { initialStages, newApp, queueBuild } from "@/lib/app/setup";
import { startPlanNow, stripeInvoicePaid } from "@/lib/billing/subscriptions";
import { askForFile, FILE_REQUEST_MESSAGES } from "@/lib/builds/file-requests";
import { buildSecrets, keyContext } from "@/lib/builds/signing";
import { fileUnavailableReason, heldInTrial } from "@/lib/builds/view";
import { encrypt } from "@/lib/crypto/encryption";
import { newId } from "@/lib/crypto/tokens";
import { MemoryStore } from "@/lib/data/memory";
import type { App, Build, PublishingRequest } from "@/lib/data/types";
import { effectivePlans } from "@/lib/entitlements";
import { knownTranslator } from "@/i18n/dashboard";
import { parseSiteInfo, yallaLicense, yallaLmsCode } from "@/lib/license/service";
import { PLAN_INFO } from "@/lib/plans";
import { choosePublishingMode, notePlayUpload, reachesTeam } from "@/lib/publishing/service";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { accountYalla, licenseProducts } from "@/lib/yalla/access";
import { days, KEY, licenseOf, NOW, setupClient } from "./helpers";
import { renewalDeps, STRIPE } from "./phase291-fakes";
import { newcomer, trialing, type Trialing } from "./phase320-helpers";

/**
 * 320 What an account's free trial holds until the plan's first payment
 * (lib/billing/trial.ts trialHolds): sending the app to the stores, the
 * requests to publish it, the files to publish, and the licence codes and
 * downloads the plan includes. And that none of it touches an app whose plan
 * was paid or given, before or after.
 */

const data = vi.hoisted(() => ({ store: null as unknown }));
vi.mock("@/lib/data", async (original) => ({ ...(await original<object>()), getStore: async () => data.store }));

const TOKEN = "trial-pipeline-token";
const assetUrl = (id: string) => `https://yallapp.test/api/v1/assets/${id}`;

/** The plan that includes Yalla LMS and the theme. */
const BUSINESS = { ...PLAN_INFO.business, priceCents: 100000, usdCents: 2000, onRequest: false, billingMonths: 1 as const };

/** Ready to build, with every store's key saved. */
function complete(app: App): Partial<App> {
  return {
    siteUrl: "https://academy.test",
    websiteDoneAt: NOW,
    appName: "Morning Garden",
    shortName: "Garden",
    iconAssetId: "7f1d2c4e-1111-4222-8333-944455556666",
    brandingDoneAt: NOW,
    androidPackage: "com.morninggarden.app",
    iosBundleId: "com.morninggarden.app",
    storeTitle: "Morning Garden",
    shortDescription: "Flowers on your phone.",
    fullDescription: "Morning Garden brings every bouquet of the shop to your phone, with what is new each morning.",
    supportEmail: "help@academy.test",
    privacyUrl: "https://academy.test/privacy",
    listingDoneAt: NOW,
    publishingDoneAt: NOW,
    googlePlayKeyEncrypted: encrypt("play-key", KEY, keyContext.googlePlay(app.id)),
    galaxyContentId: "000001",
    galaxyServiceAccountId: "sa-1",
    galaxyKeyEncrypted: encrypt("galaxy-key", KEY, keyContext.galaxyStore(app.id)),
    huaweiAppId: "h-1",
    huaweiClientId: "hc-1",
    huaweiClientSecretEncrypted: encrypt("huawei-secret", KEY, keyContext.appGallery(app.id)),
    xiaomiUserName: "mi-1",
    xiaomiCertificate: "mi-cert",
    xiaomiPasswordEncrypted: encrypt("mi-password", KEY, keyContext.xiaomi(app.id)),
    ascIssuerId: "issuer",
    ascKeyId: "asc-1",
    ascPrivateKeyEncrypted: encrypt("asc-key", KEY, keyContext.appStore(app.id)),
  };
}

/** A build of the app, and what the pipeline is given for it. */
async function buildFor(store: MemoryStore, clientId: string, appId: string, now = NOW) {
  await store.updateApp(appId, complete((await store.getAppById(appId))!), now);
  const app = (await store.getAppById(appId))!;
  const queued = await queueBuild(store, { client: (await store.getClientById(clientId))!, app, license: await licenseOf(store, clientId), versionName: "1.0.0" }, now, assetUrl);
  if (!queued.ok) throw new Error(queued.reason);
  await store.updateBuild(queued.build.id, { status: "building" }, now);
  const answer = await getSecrets(new Request(`https://yallapp.test/api/v1/builds/${queued.build.id}/secrets`, { headers: { authorization: `Bearer ${TOKEN}` } }), { params: Promise.resolve({ id: queued.build.id }) } as never);
  expect(answer.status).toBe(200);
  await store.updateBuild(queued.build.id, { status: "ready" }, now);
  return { build: queued.build, app, secrets: (await answer.json()) as Record<string, unknown> };
}

const startNow = (t: Trialing, now = NOW) => startPlanNow(renewalDeps(t.store, STRIPE, t.stripe.fetcher, { now }), t.subscription);

/** The emails sent from here on. */
async function mailbox() {
  const dir = await mkdtemp(path.join(tmpdir(), "yallapp-320-"));
  vi.stubEnv("YALLAPP_MAIL_DIR", dir);
  const read = async () => Promise.all((await readdir(dir)).map(async (f) => JSON.parse(await readFile(path.join(dir, f), "utf8")) as { subject: string }));
  return { subjects: async () => (await read()).map((m) => m.subject).filter((s) => s.startsWith("Publishing:")), end: () => rm(dir, { recursive: true, force: true }) };
}

let store: MemoryStore;
beforeEach(() => {
  clearPlatformSettingsCache();
  vi.stubEnv("BUILD_PIPELINE_TOKEN", TOKEN);
  vi.stubEnv("ENCRYPTION_KEY", KEY.toString("base64"));
  data.store = store = new MemoryStore();
});
afterEach(() => {
  clearPlatformSettingsCache();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const onTrial = async () => trialing({}, await newcomer(store));
/** The same app on a plan our team gave: what every paid client had before 320. */
async function paidClient() {
  const setup = await newcomer(store, "paid@academy.test");
  await activateClient(store, { clientId: setup.client.id, appId: setup.app.id, plan: "growth", activeUntil: days(30), paymentNote: "" }, KEY, NOW);
  return setup;
}

describe("320 a build during the trial", () => {
  it("is made and goes to no store; the first payment opens them for the next one", async () => {
    const t = await onTrial();
    const held = await buildFor(store, t.client.id, t.app.id);
    expect(held.build.autoPublish).toBe(false);
    expect(held.build.stages).toMatchObject({ queued: "done", android: "pending", upload_play: "skipped", upload_testflight: "skipped" });
    for (const stage of ["upload_galaxy", "upload_appgallery", "upload_xiaomi"] as const) expect(held.build.stages[stage] ?? "skipped", stage).toBe("skipped");
    // The pipeline uploads to each store it has a key for: it gets none.
    expect(held.secrets).toMatchObject({ google_play: null, galaxy_store: null, huawei_appgallery: null, xiaomi_getapps: null });

    expect(await startNow(t)).toBe("started");
    const open = await buildFor(store, t.client.id, t.app.id);
    expect(open.build.autoPublish).toBe(true);
    expect(open.build.stages).toMatchObject({ upload_play: "pending", upload_galaxy: "pending" });
    expect(open.secrets.google_play).not.toBeNull();
    expect(open.secrets.galaxy_store).not.toBeNull();
    expect(open.secrets.huawei_appgallery).not.toBeNull();
    expect(open.secrets.xiaomi_getapps).not.toBeNull();
  });

  it("a paid client's is exactly as before: its stages, and the keys the pipeline gets", async () => {
    const paid = await paidClient();
    const { build, app, secrets } = await buildFor(store, paid.client.id, paid.app.id);
    expect(build.autoPublish).toBe(true);
    // As they are written without asking about a trial at all.
    expect(build.stages).toEqual(initialStages(true, app));
    expect(build.stages).toMatchObject({ upload_play: "pending", upload_galaxy: "pending", upload_appgallery: "pending", upload_xiaomi: "pending" });
    const plain = buildSecrets(app, KEY, { ios: true, autoPublish: true });
    expect({ ...secrets, app_review: null }).toEqual({ ...JSON.parse(JSON.stringify(plain)), app_review: null });
    expect(plain.galaxy_store).not.toBeNull();
  });

  it("our team can open publishing during the trial", async () => {
    await store.setPlatformSetting("planTrial", { days: 7, publishing: true }, "t", NOW);
    clearPlatformSettingsCache();
    const t = await onTrial();
    const { build, secrets } = await buildFor(store, t.client.id, t.app.id);
    expect(build.autoPublish).toBe(true);
    expect(secrets.galaxy_store).not.toBeNull();
  });
});

describe("320 the files to publish", () => {
  it("the APK is for trying the app; the stores' files and the upload key wait", () => {
    expect(["apk", "aab", "ipa", "store_assets", "keystore"].map((kind) => [kind, heldInTrial(kind)])).toEqual([["apk", false], ["aab", true], ["ipa", true], ["store_assets", true], ["keystore", true]]);
    const file = (kind: "apk" | "aab", held?: boolean) => fileUnavailableReason({ kind, build: { artifacts: [{ kind, url: "https://files.yallapp.test/x" }] } as never, link: "https://files.yallapp.test/x", linkProblem: null, planActive: true, held } as never);
    expect(file("aab", true)).toBe("Opens with your plan's first payment, after the free trial");
    expect(file("apk", true)).toBe(file("apk"));
    expect(file("aab", false)).toBe(file("aab"));
    for (const lang of ["ar", "tr"] as const) expect(knownTranslator(lang)("Opens with your plan's first payment, after the free trial")).not.toMatch(/Opens/);
  });

  it("the upload key isn't asked for until the first payment, and is as before for a paid client", async () => {
    const ask = async (setup: { client: Trialing["client"]; user: Trialing["user"]; app: App }) => {
      await store.createBuild({
        ...({ id: newId(), appId: setup.app.id, clientId: setup.client.id, versionName: "1.0.0", stages: { android: "done" }, error: null, release: null, sourceCommit: null } as unknown as Build),
        status: "ready",
        artifacts: [{ kind: "keystore", url: "https://files.yallapp.test/key" }] as Build["artifacts"],
        createdAt: NOW,
      });
      return askForFile(
        { store, now: NOW, teamMail: async () => undefined, mail: async () => undefined, buildsUrl: (id) => id, known: knownTranslator, day: (date) => date.toISOString().slice(0, 10) },
        { client: setup.client, app: setup.app, person: setup.user, lang: "en" },
        { kind: "keystore", variant: "app", note: "" },
      );
    };
    const t = await onTrial();
    expect(await ask(t)).toEqual({ ok: false, field: "file", message: FILE_REQUEST_MESSAGES.held });
    expect(await startNow(t)).toBe("started");
    expect((await ask(t)).ok).toBe(true);
    expect((await ask(await paidClient())).ok).toBe(true);
  });
});

describe("320 a request to publish the app", () => {
  const managed = async (t: { user: Trialing["user"]; client: Trialing["client"]; app: App }, now = NOW) =>
    choosePublishingMode(store, { user: t.user, staff: null, client: (await store.getClientById(t.client.id))!, app: (await store.getAppById(t.app.id))! }, "managed", now);

  it("is kept during the trial, and reaches our team with the first charge, once", async () => {
    const box = await mailbox();
    try {
      const t = await onTrial();
      expect(await managed(t)).toMatchObject({ mode: "managed", requestedAt: NOW });
      expect(await reachesTeam(store, t.app, NOW)).toBe(false);
      expect(await box.subjects()).toEqual([]);
      // The trial ends, and Stripe charges it.
      t.stripe.chargeTrial();
      expect(await stripeInvoicePaid(renewalDeps(store, STRIPE, t.stripe.fetcher, { now: days(7) }), "in_charge")).toBe("renewed");
      expect(await box.subjects()).toHaveLength(1);
      expect(await reachesTeam(store, t.app, days(7))).toBe(true);
      // The renewal after it says nothing again.
      t.stripe.renew("in_2", Math.floor(days(68).getTime() / 1000));
      expect(await stripeInvoicePaid(renewalDeps(store, STRIPE, t.stripe.fetcher, { now: days(38) }), "in_2")).toBe("renewed");
      expect(await box.subjects()).toHaveLength(1);
    } finally {
      await box.end();
    }
  });

  it("reaches it too when our team gives the app a plan past the trial, and not for one inside it", async () => {
    const box = await mailbox();
    try {
      const t = await onTrial();
      await managed(t);
      await activateClient(store, { clientId: t.client.id, appId: t.app.id, plan: "growth", activeUntil: days(7), paymentNote: "" }, KEY, NOW);
      expect(await box.subjects()).toEqual([]);
      await activateClient(store, { clientId: t.client.id, appId: t.app.id, plan: "growth", activeUntil: days(60), paymentNote: "" }, KEY, NOW);
      expect(await box.subjects()).toHaveLength(1);
    } finally {
      await box.end();
    }
  });

  it("a paid client's goes at once, as before", async () => {
    const box = await mailbox();
    try {
      const paid = await paidClient();
      await managed(paid);
      expect(await box.subjects()).toHaveLength(1);
    } finally {
      await box.end();
    }
  });

  it("a version for Google Play waits with it", async () => {
    const send = vi.fn(async () => undefined);
    const version = async (t: { client: Trialing["client"]; app: App }) => {
      const request = await store.getPublishingRequest(t.app.id);
      await store.savePublishingRequest({ ...(request as PublishingRequest), mode: "managed" });
      return { id: newId(), clientId: t.client.id, appId: t.app.id, number: 1, versionName: "1.0.1", versionCode: 2, status: "ready", stages: { queued: "done", android: "done", ios: "skipped", upload_play: "skipped", upload_testflight: "skipped" }, config: {}, autoPublish: true, artifacts: [{ kind: "aab", url: "https://files.yallapp.test/a.aab" }], createdAt: NOW, updatedAt: NOW } as unknown as Build;
    };
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const t = await onTrial();
    await managed(t);
    const before = await version(t);
    expect(await notePlayUpload(store, before, NOW, send as never)).toEqual(before);
    expect(send).not.toHaveBeenCalled();
  });
});

describe("320 the licence codes and downloads a plan includes", () => {
  it("Business: Yalla LMS and the theme open with the first payment, on the site too", async () => {
    const t = await trialing({ plan: BUSINESS }, await newcomer(store));
    const client = (await store.getClientById(t.client.id))!;
    const license = (await licenseOf(store, t.client.id))!;
    const plans = await effectivePlans(store);
    expect(license.plan).toBe("business");
    expect(await licenseProducts(store, client, license, plans, NOW)).toMatchObject({ included: {}, held: ["yalla_lms", "yalla_theme"] });
    expect((await accountYalla(store, client, NOW)).held).toEqual(["yalla_lms", "yalla_theme"]);
    expect(await startNow(t)).toBe("started");
    const open = await licenseProducts(store, client, (await licenseOf(store, t.client.id))!, plans, NOW);
    expect(Object.keys(open.included).sort()).toEqual(["yalla_lms", "yalla_theme"]);
    expect(open.held).toEqual([]);
    expect((await accountYalla(store, client, NOW)).held).toEqual([]);
  });

  it("a paid Business client's are open as before, and nothing is held", async () => {
    const setup = await setupClient({ plan: "business", activeUntil: days(30) });
    const client = (await setup.store.getClientById(setup.client.id))!;
    const answer = await licenseProducts(setup.store, client, (await licenseOf(setup.store, client.id))!, await effectivePlans(setup.store), NOW);
    expect(Object.keys(answer.included).sort()).toEqual(["yalla_lms", "yalla_theme"]);
    expect(answer.held).toEqual([]);
  });

  it("the plugin's own licence answer says no during the trial", async () => {
    const t = await trialing({ plan: BUSINESS }, await newcomer(store));
    if (t.outcome.kind !== "paid") throw new Error(t.outcome.kind);
    const parsed = parseSiteInfo({ license_key: yallaLmsCode(t.outcome.activation.licenseKey), product: "yalla_lms", site_url: "https://academy.test/", plugin_version: "1.0.0" });
    if (!parsed.ok) throw new Error("site");
    const during = await yallaLicense(store, parsed.value, NOW, "check");
    expect("body" in during && during.body).not.toMatchObject({ status: "active" });
    expect(await startNow(t)).toBe("started");
    const after = await yallaLicense(store, parsed.value, NOW, "check");
    expect("body" in after && after.body).toMatchObject({ status: "active" });
  });
});

describe("320 a trial's plan and other accounts", () => {
  it("isn't moved to another account or app, where nothing would say it's a trial; the app moves without it, and a paid plan as before", async () => {
    const t = await onTrial();
    const other = await registerClient(store, { name: "Lina", email: "lina@move.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
    const theirs = newApp(other.client.id, null, NOW);
    await store.createApp(theirs);
    const by = { id: "u-1", email: "team@yallapp.test", name: "Team" };
    const deps = { store, now: NOW, secret: "move-secret" };
    const move = (moveSubscription: boolean) => requestAppMove(deps, { app: t.app, toClientId: other.client.id, moveData: true, moveSubscription, by });
    expect(await move(true)).toEqual({ ok: false, reason: "in_trial" });
    expect(await requestPlanMove(deps, { app: t.app, toApp: theirs, by })).toEqual({ ok: false, reason: "in_trial" });
    expect((await move(false)).ok).toBe(true);
    // Asked before the trial started, and approved during it: refused then too.
    const open = (await store.getOpenAppMoveRequest(t.app.id))!;
    await store.updateAppMoveRequest(open.id, "waiting", { status: "approved" });
    const asked = { ...open, status: "approved" as const, moveSubscription: true };
    expect(await performMove({ ...deps, copyBlob: null }, asked)).toEqual({ ok: false, note: MOVE_REFUSALS.in_trial });
    const paid = await paidClient();
    expect((await requestPlanMove(deps, { app: paid.app, toApp: theirs, by })).ok).toBe(true);
  });
});

describe("320 an app beside the trial's", () => {
  it("isn't held by it", async () => {
    const t = await onTrial();
    const other = newApp(t.client.id, null, NOW);
    await store.createApp(other);
    await activateClient(store, { clientId: t.client.id, appId: other.id, plan: "growth", activeUntil: days(30), paymentNote: "" }, KEY, NOW);
    expect(await reachesTeam(store, other, NOW)).toBe(true);
    expect(await reachesTeam(store, t.app, NOW)).toBe(false);
  });
});
