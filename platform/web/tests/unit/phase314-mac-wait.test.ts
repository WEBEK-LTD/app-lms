import { describe, expect, it } from "vitest";
import { newApp, queueBuild } from "@/lib/app/setup";
import { askPipelineAgain } from "@/lib/builds/ask-again";
import { longMacWait, macFor, nextInQueue, runIphoneBuildsAgain } from "@/lib/builds/mac-wait";
import { applyPipelineStatus, buildSummary, pipelineStatusSchema } from "@/lib/builds/pipeline";
import { blocksNext, isInProgress, isStalled, statusExplanation, WAITS_FOR_MAC } from "@/lib/builds/view";
import type { App, Build } from "@/lib/data/types";
import { knownTranslator } from "@/i18n/dashboard";
import { alertNoMac, runWatch } from "@/lib/watch/watch";
import { days, licenseOf, NOW, setupClient } from "./helpers";

/**
 * 314 An iPhone app GitHub had no Mac for is never given up (the owner, 30
 * December): its build goes back to the queue until a Mac takes it.
 */

const assetUrl = (id: string) => `https://yallapp.com.tr/api/v1/assets/${id}`;
const minutes = (n: number) => new Date(NOW.getTime() + n * 60_000);
const COMMIT = "a".repeat(40);
const NO_MAC = { code: "ios_no_mac_runner", stage: "ios", log: "GitHub had no xcode-27 runner for the iOS job." };
const TECHNICAL = /github|\bmacs?\b|macos|runner|pipeline|workflow|xcode/i;

function completeApp(clientId: string, patch: Partial<App> = {}): App {
  return {
    ...newApp(clientId, "https://flowers.test", NOW),
    websiteDoneAt: NOW,
    appName: "Morning Garden",
    shortName: "Garden",
    iconAssetId: "7f1d2c4e-1111-4222-8333-944455556666",
    brandingDoneAt: NOW,
    androidPackage: "com.morninggarden.app",
    iosBundleId: "com.morninggarden.app",
    storeTitle: "Morning Garden",
    shortDescription: "Flowers delivered today.",
    fullDescription: "Morning Garden brings fresh bouquets and gifts to your door, the same day or the next.",
    supportEmail: "help@flowers.test",
    privacyUrl: "https://flowers.test/privacy",
    listingDoneAt: NOW,
    publishingDoneAt: NOW,
    googlePlayKeyEncrypted: "v1.play",
    ascKeyId: "2X9R4HXF34",
    ascIssuerId: "69a6de7e-0000-4000-8000-000000000000",
    ascPrivateKeyEncrypted: "v1.apple",
    ...patch,
  };
}

async function shop() {
  const setup = await setupClient({ plan: "growth", activeUntil: days(60) });
  const store = setup.store;
  const client = (await store.getClientById(setup.client.id))!;
  const app = completeApp(client.id);
  await store.createApp(app);
  const license = await licenseOf(store, client.id);
  return { store, client, app, license };
}
type Shop = Awaited<ReturnType<typeof shop>>;

const start = async (s: Shop, versionName: string, at: Date, only?: "ios" | "android") => {
  const queued = await queueBuild(s.store, { client: s.client, app: s.app, license: s.license, versionName, only }, at, assetUrl);
  if (!queued.ok) throw new Error(queued.reason);
  return queued.build;
};
/** The pipeline takes a build and reports how it ended. */
async function report(s: Shop, id: string, end: object, at: Date): Promise<Build> {
  for (const update of [{ status: "building", stages: { queued: "done" }, source_commit: COMMIT, log_url: "https://github.com/x/y/actions/runs/1" }, end]) {
    const applied = await applyPipelineStatus(s.store, (await s.store.getBuild(id))!, pipelineStatusSchema.parse(update), at);
    if (!applied.ok) throw new Error(applied.message);
  }
  return (await s.store.getBuild(id))!;
}
const IPHONE_NO_MAC = { status: "failed", stages: { ios: "failed" }, message: "The iPhone app wasn't built this time.", failure: NO_MAC };
const BOTH_NO_MAC = { status: "ready", stages: { android: "done", upload_play: "done", ios: "failed" }, artifacts: [{ kind: "apk", url: "https://files.yallapp.com.tr/builds/x/app.apk" }], message: null, failure: NO_MAC };
const IPHONE_DONE = { status: "ready", stages: { ios: "done", upload_testflight: "done" }, artifacts: [{ kind: "ipa", url: "https://files.yallapp.com.tr/builds/x/app.ipa" }] };

/** The frequent job's step. */
async function again(s: Shop, at: Date) {
  let started = 0;
  const told: string[] = [];
  const result = await runIphoneBuildsAgain({
    store: s.store,
    now: at,
    start: async () => void started++,
    queue: (input) => queueBuild(s.store, { ...input, only: "ios", cause: "no_mac" }, at, assetUrl),
    tell: async (_, reason) => void told.push(reason),
  });
  return { ...result, started, told };
}

describe("314 the iPhone app alone", () => {
  it("goes back to the queue every time, asks for the other Mac, and is built in the end", async () => {
    const s = await shop();
    const { id } = await start(s, "1.0.0", NOW, "ios");
    expect(buildSummary((await s.store.getBuild(id))!, NOW).mac).toBe("xcode-27");
    const macs: string[] = [];
    // Two days of it: never closed, never counted as stopped.
    for (let n = 1; n <= 96; n++) {
      const build = await report(s, id, IPHONE_NO_MAC, minutes(n * 30));
      expect(build).toMatchObject({ status: "queued", failure: null, message: null, finishedAt: null, startedAt: null });
      expect(build.stages.ios).toBe("pending");
      expect(build.release).toMatchObject({ only: "ios", macWait: { times: n, since: minutes(30).toISOString(), last: minutes(n * 30).toISOString() } });
      expect(isStalled(build, minutes(n * 30 + 20))).toBe(false);
      macs.push(macFor(build, NOW));
    }
    expect(macs.slice(0, 4)).toEqual(["macos-26", "xcode-27", "macos-26", "xcode-27"]);
    const done = await report(s, id, IPHONE_DONE, minutes(3000));
    expect(done).toMatchObject({ status: "ready", number: 1 });
    expect(done.artifacts.map((a) => a.kind)).toEqual(["ipa"]);
    // One build all along, and nothing left to queue.
    expect(await s.store.listBuildsByApp(s.app.id, 10)).toHaveLength(1);
    expect(await again(s, minutes(3010))).toMatchObject({ queued: 0, started: 0 });
  });

  it("another cause still ends it", async () => {
    const s = await shop();
    const { id } = await start(s, "1.0.0", NOW, "ios");
    expect(await report(s, id, { ...IPHONE_NO_MAC, failure: { code: "ios_signing", stage: "ios" } }, minutes(20))).toMatchObject({ status: "failed" });
    expect(await again(s, minutes(30))).toMatchObject({ queued: 0 });
  });

  it("only xcode-27 from April 2027", () => {
    const waiting = { release: { androidRollout: null, iosPhased: false, macWait: { times: 1, since: "", last: "" } } };
    expect(macFor(waiting, new Date("2027-03-31T23:00:00Z"))).toBe("macos-26");
    expect(macFor(waiting, new Date("2027-04-01T00:00:00Z"))).toBe("xcode-27");
  });

  it("the client reads that it goes on by itself, in their language, without technical words", async () => {
    const s = await shop();
    const { id } = await start(s, "1.0.0", NOW, "ios");
    const build = await report(s, id, IPHONE_NO_MAC, minutes(20));
    expect(statusExplanation(build, minutes(21))).toBe(WAITS_FOR_MAC);
    for (const lang of ["en", "ar", "tr"] as const) {
      const words = knownTranslator(lang)(WAITS_FOR_MAC);
      if (lang !== "en") expect(words, lang).not.toBe(WAITS_FOR_MAC);
      expect(words, lang).not.toMatch(TECHNICAL);
    }
  });
});

describe("314 a build of both apps", () => {
  it("ends with its Android app, and its iPhone app is queued on its own as it was", async () => {
    const s = await shop();
    const both = await start(s, "1.2.0", NOW);
    const ended = await report(s, both.id, BOTH_NO_MAC, minutes(20));
    expect(ended.status).toBe("ready");
    expect(await again(s, minutes(25))).toMatchObject({ queued: 1, started: 1, told: [] });
    const [iphone] = await s.store.listBuildsByApp(s.app.id, 10);
    expect(iphone).toMatchObject({ number: 2, versionName: "1.2.0", status: "queued", rebuildOf: 1, sourceRef: COMMIT, release: { only: "ios", cause: "no_mac" } });
    expect(iphone!.versionCode).toBeGreaterThan(both.versionCode ?? 0);
    expect(iphone!.stages).toMatchObject({ android: "skipped", upload_play: "skipped", ios: "pending" });
    // While it's there, no second one.
    expect(await again(s, minutes(30))).toMatchObject({ queued: 0 });
    await report(s, iphone!.id, IPHONE_NO_MAC, minutes(45));
    expect(await again(s, minutes(50))).toMatchObject({ queued: 0 });
    await report(s, iphone!.id, IPHONE_DONE, minutes(90));
    expect(await again(s, minutes(95))).toMatchObject({ queued: 0 });
    expect(await s.store.listBuildsByApp(s.app.id, 10)).toHaveLength(2);
  });

  it("takes up the ones given up before this, up to two weeks back", async () => {
    const s = await shop();
    const old = await start(s, "1.0.0", NOW, "ios");
    await s.store.updateBuild(old.id, { status: "failed", failure: NO_MAC as Build["failure"], stages: { ...old.stages, ios: "failed" }, finishedAt: minutes(20) }, minutes(20));
    expect(await again(s, days(15))).toMatchObject({ queued: 0 });
    expect(await again(s, days(6))).toMatchObject({ queued: 1 });
  });

  it("one that can't be queued is tried again an hour later, and the team is told unless it's the plan", async () => {
    const s = await shop();
    const both = await start(s, "1.0.0", NOW);
    await report(s, both.id, BOTH_NO_MAC, minutes(20));
    await s.store.updateApp(s.app.id, { listingDoneAt: null, storeTitle: "" }, minutes(21));
    expect(await again(s, minutes(25))).toMatchObject({ queued: 0, refused: 1, told: ["setup_incomplete"] });
    expect(await again(s, minutes(30))).toMatchObject({ queued: 0, refused: 0 });
    await s.store.updateApp(s.app.id, { listingDoneAt: NOW, storeTitle: "Morning Garden" }, minutes(31));
    expect(await again(s, minutes(90))).toMatchObject({ queued: 1 });
  });
});

describe("314 it holds nothing else", () => {
  it("makes room for a new build, and comes back after one without the iPhone app", async () => {
    const s = await shop();
    const iphone = await start(s, "1.0.0", NOW, "ios");
    const waiting = await report(s, iphone.id, IPHONE_NO_MAC, minutes(20));
    expect(isInProgress(waiting, minutes(21))).toBe(true);
    expect(blocksNext(waiting, minutes(21))).toBe(false);
    const android = await start(s, "1.0.1", minutes(30), "android");
    expect(await s.store.getBuild(iphone.id)).toMatchObject({ status: "failed", failure: { code: "ios_no_mac_runner" } });
    expect(await again(s, minutes(35))).toMatchObject({ queued: 0 });
    await report(s, android.id, { status: "ready", stages: { android: "done" } }, minutes(50));
    expect(await again(s, minutes(55))).toMatchObject({ queued: 1 });
    // With what the app is now, at the Android app's version.
    expect((await s.store.listBuildsByApp(s.app.id, 1))[0]).toMatchObject({ versionName: "1.0.1", release: { only: "ios" } });
    // A build being made still holds the next one.
    const [again2] = await s.store.listBuildsByApp(s.app.id, 1);
    await s.store.updateBuild(again2!.id, { status: "building" }, minutes(56));
    expect(await queueBuild(s.store, { client: s.client, app: s.app, license: s.license, versionName: "1.0.2" }, minutes(57), assetUrl)).toMatchObject({ ok: false, reason: "build_running" });
  });

  it("comes after the builds that never started", async () => {
    const s = await shop();
    const { id } = await start(s, "1.0.0", NOW, "ios");
    const waiting = await report(s, id, IPHONE_NO_MAC, minutes(20));
    const fresh = [1, 2, 3].map((n) => ({ ...waiting, id: `b${n}`, release: null }));
    expect(nextInQueue([waiting, ...fresh], 3).map((b) => b.id)).toEqual(["b1", "b2", "b3"]);
    expect(nextInQueue([waiting, ...fresh], 5).map((b) => b.id)).toEqual(["b1", "b2", "b3", id]);
  });

  it("the pipeline is asked again at once for it, not while a run goes", async () => {
    const s = await shop();
    const { id } = await start(s, "1.0.0", NOW, "ios");
    await report(s, id, IPHONE_NO_MAC, minutes(20));
    const ask = (going: boolean, latest: Date) => askPipelineAgain({ store: s.store, now: minutes(21), start: async () => true, runs: async () => ({ going, latestAt: latest }) });
    expect(await ask(true, minutes(2))).toEqual({ waiting: 1, asked: false });
    expect(await ask(false, minutes(2))).toEqual({ waiting: 1, asked: true });
    // A run that ended at once is never asked for over and over.
    expect(await ask(false, minutes(18))).toEqual({ waiting: 1, asked: false });
  });
});

describe("314 what the team hears", () => {
  it("nothing at first, one alert after half a day, closed once it's built", async () => {
    const s = await shop();
    const { id } = await start(s, "1.0.0", NOW, "ios");
    expect(longMacWait(await report(s, id, IPHONE_NO_MAC, minutes(20)), minutes(20))).toBe(false);
    const build = await report(s, id, IPHONE_NO_MAC, minutes(20 + 12 * 60));
    expect(longMacWait(build, minutes(20 + 12 * 60))).toBe(true);
    const mailed: string[] = [];
    for (const at of [740, 770]) await alertNoMac(s.store, build, minutes(at), async (alert) => void mailed.push(alert.detail));
    expect(mailed).toHaveLength(1);
    expect(mailed[0]).toContain("Asked for 2 times since");
    expect(mailed[0]).toContain("still asks by itself");
    const open = async () => (await s.store.listTeamAlerts({ open: true, limit: 50 })).map((a) => a.kind);
    await runWatch({ store: s.store, now: minutes(745), jobs: [], dispatch: true });
    expect(await open()).toEqual(["build_no_mac"]);
    await report(s, id, IPHONE_DONE, minutes(800));
    await runWatch({ store: s.store, now: minutes(805), jobs: [], dispatch: true });
    expect(await open()).toEqual([]);
  });
});
