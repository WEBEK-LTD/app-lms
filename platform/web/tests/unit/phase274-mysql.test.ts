import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { DEFAULT_DELIVERY_SETTINGS } from "@/lib/delivery/settings";
import { mysqlCommunityStore } from "@/lib/community/store/mysql";
import { createPool, MysqlStore, retryingPool } from "@/lib/data/mysql";
import type { App, Build } from "@/lib/data/types";
import { defaultPushSounds } from "@/lib/owner/push-sounds";

/**
 * 274 The batch reads of the scheduled jobs, and the Community's store on
 * Yallapp's pool, on MySQL or MariaDB. Runs only with
 * YALLAPP_TEST_DATABASE_URL (a database with the migrations applied).
 */
const url = process.env.YALLAPP_TEST_DATABASE_URL;
const NOW = new Date("2026-12-15T06:10:00.000Z");

describe.skipIf(!url)("274 on MySQL", () => {
  const pool = createPool({ url: url!, ssl: "disabled" });
  const store = new MysqlStore(pool);
  afterAll(async () => {
    await pool.end();
  });

  async function account(): Promise<{ clientId: string; app: App }> {
    const user = await store.createUser({ email: `jobs-${randomUUID()}@yallapp.test`, name: "Jobs", passwordHash: null, now: NOW });
    const client = await store.createClient({ userId: user.id, whatsapp: "+905321234567", siteUrl: "", now: NOW });
    const app: App = { ...newApp(client.id, null, NOW, "lms"), androidPackage: `com.jobs${randomUUID().slice(0, 8)}.app`, playSigningSha256: "AA:".repeat(31) + "AA", reviewPrompt: false };
    await store.createApp(app);
    return { clientId: client.id, app };
  }

  it("listClientsByIds reads the clients asked for, once each", async () => {
    const a = await account();
    const b = await account();
    const found = await store.listClientsByIds([a.clientId, b.clientId, a.clientId, "missing"]);
    expect(found.map((c) => c.id).sort()).toEqual([a.clientId, b.clientId].sort());
    expect(await store.listClientsByIds([])).toEqual([]);
  });

  it("crashSessionTotalsByApp adds up each app's runs since a day, as crashSessionTotals does app by app", async () => {
    const a = await account();
    const b = await account();
    await store.recordCrashReports(a.app.id, [], { day: "2026-12-14", sessions: 50, crashed: 2 });
    await store.recordCrashReports(a.app.id, [], { day: "2026-12-15", sessions: 100, crashed: 30 });
    await store.recordCrashReports(b.app.id, [], { day: "2026-12-08", sessions: 10, crashed: 1 });
    const today = await store.crashSessionTotalsByApp("2026-12-15");
    expect(today.get(a.app.id)).toEqual({ sessions: 100, crashed: 30 });
    expect(today.has(b.app.id)).toBe(false);
    const week = await store.crashSessionTotalsByApp("2026-12-08");
    expect(week.get(a.app.id)).toEqual(await store.crashSessionTotals(a.app.id, "2026-12-08"));
    expect(week.get(b.app.id)).toEqual({ sessions: 10, crashed: 1 });
  });

  it("274.6 the newest builds, Firebase apps, delivery settings and phones of many apps in one read say what each app's own reads say", async () => {
    const a = await account();
    const b = await account();
    const other = await account();
    const build = (app: App, variant: "app" | "courier", n: number): Omit<Build, "number" | "versionCode"> => ({
      id: randomUUID(),
      clientId: app.clientId,
      appId: app.id,
      variant,
      versionName: `1.0.${n}`,
      status: n % 2 ? "ready" : "failed",
      stages: { queued: "done", android: "done", ios: "done", upload_play: "skipped", upload_testflight: "skipped", app_review: "skipped" },
      config: { app_name: "Jobs" } as unknown as Build["config"],
      storeListing: { storeTitle: "", shortDescription: "", fullDescription: "", supportEmail: "", privacyUrl: "" },
      autoPublish: true,
      artifacts: [],
      message: null,
      logUrl: null,
      ...(n === 3 ? { release: { androidRollout: null, iosPhased: false, appRelease: 7, only: "ios" as const } } : {}),
      createdAt: new Date(NOW.getTime() + n * 1000),
      startedAt: null,
      finishedAt: null,
      updatedAt: new Date(NOW.getTime() + n * 2000),
    });
    for (let n = 1; n <= 4; n++) {
      await store.createBuild(build(a.app, "app", n));
      await store.createBuild(build(b.app, n % 2 ? "app" : "courier", n));
    }
    await store.createBuild(build(other.app, "app", 1));
    const heads = await store.listNewestBuilds([a.app.id, b.app.id], 3);
    const own = async (app: App, variant: "app" | "courier") =>
      (await store.listBuildsByApp(app.id, 3, variant)).map(({ id, appId, variant: v, number, versionName, versionCode, status, release, createdAt, updatedAt, finishedAt }) => ({ id, appId, variant: v, number, versionName, versionCode, status, release: release ?? null, createdAt, updatedAt, finishedAt }));
    for (const app of [a.app, b.app]) for (const variant of ["app", "courier"] as const) expect(heads.filter((h) => h.appId === app.id && h.variant === variant)).toEqual(await own(app, variant));
    // Three of an app's four, two of each of the other's: nothing of an app not asked for.
    expect(heads).toHaveLength(3 + 2 + 2);
    expect(heads.map((h) => h.number)).toEqual(heads.map((h) => h.number).sort((x, y) => y - x));
    expect(await store.listNewestBuilds([], 3)).toEqual([]);

    // 314 The apps whose iPhone app GitHub had no Mac for, by a finished build's cause; not one back in the queue, nor another cause.
    const noMac = { code: "ios_no_mac_runner" as const, stage: "ios" as const, log: "GitHub had no xcode-27 runner." };
    const [firstBuild, secondBuild] = await store.listBuildsByApp(a.app.id, 2, "app");
    await store.updateBuild(firstBuild!.id, { failure: noMac, status: "ready" }, NOW);
    await store.updateBuild(secondBuild!.id, { failure: noMac, status: "failed" }, NOW);
    const [queuedBuild] = await store.listBuildsByApp(b.app.id, 1, "app");
    await store.updateBuild(queuedBuild!.id, { failure: noMac, status: "queued" }, NOW);
    const [signingBuild] = await store.listBuildsByApp(other.app.id, 1, "app");
    await store.updateBuild(signingBuild!.id, { failure: { code: "ios_signing", stage: "ios" }, status: "failed" }, NOW);
    const theseApps = [a.app.id, b.app.id, other.app.id];
    expect((await store.listAppsWithoutMac(NOW)).filter((id) => theseApps.includes(id))).toEqual([a.app.id]);
    expect((await store.listAppsWithoutMac(new Date(NOW.getTime() + 60_000))).filter((id) => theseApps.includes(id))).toEqual([]);

    const row = { variant: "customer" as const, firebaseProjectId: "yallapp-push-01", identifier: "com.jobs.app", firebaseAppId: null, status: "pending" as const, operation: null, error: null, apnsConfiguredAt: null, createdAt: NOW, updatedAt: NOW };
    for (const app of [a.app, b.app, other.app]) for (const platform of ["ios", "android"] as const) await store.saveAppFirebaseApp({ ...row, appId: app.id, platform });
    const rows = await store.listFirebaseAppsOfApps([a.app.id, b.app.id]);
    expect(rows).toHaveLength(4);
    for (const app of [a.app, b.app]) expect(rows.filter((r) => r.appId === app.id)).toEqual(await store.listAppFirebaseApps(app.id));
    expect(await store.listFirebaseAppsOfApps([])).toEqual([]);

    await store.saveDeliverySettings(a.app.id, { ...DEFAULT_DELIVERY_SETTINGS, courierApp: "bundle" }, NOW);
    const settings = await store.listDeliverySettings([a.app.id, b.app.id]);
    expect([...settings]).toEqual([[a.app.id, await store.getDeliverySettings(a.app.id)]]);
    expect((await store.listDeliverySettings([])).size).toBe(0);

    // A person who owns one account and is on another's team: their phone counts for both; one signed out for neither.
    const owner = (await store.getClientById(a.clientId))!.userId;
    await store.saveTeamMember({ clientId: b.clientId, userId: owner, role: "manager", areas: [], appIds: null, addedBy: "jobs@yallapp.test", createdAt: NOW, updatedAt: NOW });
    const phone = (until: Date, over: { pushToken?: string | null; pushSounds?: null } = {}) => {
      const id = randomUUID();
      return store.createOwnerDevice({ id, userId: owner, clientId: a.clientId, name: "Phone", platform: "android", appVersion: null, language: "ar", refreshHash: id.replace(/-/g, "").repeat(2), refreshExpiresAt: until, sessionVersion: 1, pushToken: `t-${id}`, pushProvider: "fcm", pushPreferences: null, pushSounds: { ...defaultPushSounds(), summary: { on: true, at: "20:15" } }, createdAt: NOW, lastSeenAt: NOW, ...over });
    };
    const later = new Date(NOW.getTime() + 86_400_000);
    await phone(later);
    await phone(NOW);
    await phone(later, { pushToken: null });
    await phone(later, { pushSounds: null });
    const mine = (await store.listPhoneSounds(NOW)).filter((p) => [a.clientId, b.clientId, other.clientId].includes(p.clientId));
    expect(mine.map((p) => p.clientId).sort()).toEqual([a.clientId, b.clientId].sort());
    expect(mine.map((p) => p.sounds.summary)).toEqual([{ on: true, at: "20:15" }, { on: true, at: "20:15" }]);
  });

  it("the Community's store works on Yallapp's pool through retryingPool, with Yallapp's store on the same connection", async () => {
    const community = mysqlCommunityStore(retryingPool(pool), `t274-${randomUUID().slice(0, 8)}`);
    const [question, client] = await Promise.all([community.qa.getQuestion("how-do-i-sell-paid-courses-in-my-app-2"), store.getClientById("missing")]);
    expect(question).toBeNull();
    expect(client).toBeNull();
  });
});
