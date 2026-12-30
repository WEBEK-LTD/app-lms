import type { App, Build, BuildVariant, Client, License } from "../data/types";
import type { DataStore } from "../data/store";
import { noMacRunner } from "./failures";
import { buildOnly, isInProgress, waitsForMac } from "./view";

/**
 * 314 An iPhone app GitHub had no Mac for is never given up (the owner, 30
 * December: four builds of an app in a row ended without its iPhone app).
 *
 * GitHub cancels a job no Mac took within 15 minutes. A build of the iPhone
 * app alone then goes back to the queue as it was (`backInQueue`), and the
 * frequent job starts the pipeline again within minutes, for as long as it
 * takes. A build of both apps ends with its Android app, which waits for
 * nothing, and its iPhone app is queued on its own (`runIphoneBuildsAgain`).
 */

/** The kinds of Mac GitHub lends (docs/ARCHITECTURE.md, the build pipeline). */
export type MacRunner = "xcode-27" | "macos-26";

/** From then Apple takes only what Xcode 27 made (ITMS-90725), and macos-26 has Xcode 26. */
const XCODE_27_ONLY_FROM = Date.UTC(2027, 3, 1);

/** The Mac a build asks for now: GitHub runs out of the two kinds apart, so each time it asks for the other. */
export function macFor(build: Pick<Build, "release">, now: Date): MacRunner {
  return (build.release?.macWait?.times ?? 0) % 2 === 1 && now.getTime() < XCODE_27_ONLY_FROM ? "macos-26" : "xcode-27";
}

/** The builds the pipeline takes now: the ones that never started first, so an iPhone app back for a Mac doesn't hold them. */
export function nextInQueue(queued: Build[], limit: number): Build[] {
  return [...queued.filter((build) => !waitsForMac(build)), ...queued.filter(waitsForMac)].slice(0, limit);
}

/** The no-Mac end of a build that makes the iPhone app alone: what puts it back in the queue; null for every other report. */
export function backInQueue(build: Build, after: Pick<Build, "status" | "stages" | "failure">, now: Date): Pick<Build, "status" | "stages" | "message" | "failure" | "startedAt" | "finishedAt" | "release"> | null {
  if (after.status !== "failed" || !noMacRunner(after) || buildOnly(build) !== "ios") return null;
  const before = build.release?.macWait;
  return {
    status: "queued",
    stages: { ...after.stages, ios: "pending" },
    message: null,
    failure: null,
    startedAt: null,
    finishedAt: null,
    release: {
      ...(build.release ?? { androidRollout: null, iosPhased: false }),
      macWait: { times: (before?.times ?? 0) + 1, since: before?.since ?? now.toISOString(), last: now.toISOString() },
    },
  };
}

/**
 * A waiting iPhone app makes room for a new build of the app: it ends as one
 * GitHub had no Mac for, so it's queued again after the new build unless
 * that one made the iPhone app.
 */
export function madeRoom(build: Build, now: Date): Pick<Build, "status" | "stages" | "message" | "failure" | "finishedAt"> {
  return { status: "failed", stages: { ...build.stages, ios: "failed" }, message: null, failure: { code: "ios_no_mac_runner", stage: "ios" }, finishedAt: now };
}

/** How far back an iPhone app that was given up is still queued again. */
export const IPHONE_AGAIN_DAYS = 14;
/** One that couldn't be queued (the plan ended, the app's setup changed) is tried again after this long. */
const REFUSED_RETRY_MS = 60 * 60_000;

export interface IphoneAgainDeps {
  store: DataStore;
  now: Date;
  /** Starts the pipeline once when something was queued. */
  start: () => Promise<unknown>;
  /** lib/app/setup.ts queueBuild with `only: "ios"` and `cause: "no_mac"`. `from`: the build whose Android app it goes with, when nothing newer was built. */
  queue: (input: { client: Client; app: App; license: License; variant: BuildVariant; versionName: string; from?: Build }) => Promise<{ ok: true } | { ok: false; reason: string }>;
  /** Tells the team once that an iPhone app can't be queued by itself. */
  tell?: (build: Build, reason: string) => Promise<unknown>;
}

export interface IphoneAgainReport {
  queued: number;
  refused: number;
}

/** The team can't do anything about these, or they pass by themselves. */
const QUIET_REFUSALS = ["license_inactive", "build_running"];

/** The frequent job: the iPhone apps GitHub had no Mac for, each queued on its own once nothing else of its app is being built. */
export async function runIphoneBuildsAgain(deps: IphoneAgainDeps): Promise<IphoneAgainReport> {
  const { store, now } = deps;
  const report: IphoneAgainReport = { queued: 0, refused: 0 };
  const oldest = now.getTime() - IPHONE_AGAIN_DAYS * 86_400_000;
  for (const appId of await store.listAppsWithoutMac(new Date(oldest))) {
    const builds = await store.listBuildsByApp(appId, 50, "all");
    if (isInProgress(builds[0], now)) continue;
    // Each of the app's apps by its last build that was to make the iPhone app: an Android-only one after it changes nothing.
    const missing = [...new Set(builds.map((b) => b.variant ?? "app"))].flatMap((variant) => {
      const own = builds.filter((b) => (b.variant ?? "app") === variant);
      const last = own.find((b) => b.stages.ios !== "skipped");
      return last && noMacRunner(last) && last.createdAt.getTime() >= oldest ? [{ variant, last, newest: own[0]! }] : [];
    })[0];
    if (!missing) continue;
    const { variant, last, newest } = missing;
    const tried = last.release?.macWaitTried;
    if (tried && now.getTime() - Date.parse(tried) < REFUSED_RETRY_MS) continue;
    const app = await store.getAppById(appId);
    const client = app && !app.deletedAt ? await store.getClientById(app.clientId) : null;
    const license = client ? await store.getLicenseForApp(client.id, appId) : null;
    if (!app || !client || !license) continue;
    const result = await deps.queue({ client, app, license, variant, versionName: newest.versionName, ...(newest.id === last.id && last.sourceCommit ? { from: last } : {}) });
    if (result.ok) {
      report.queued += 1;
      continue;
    }
    report.refused += 1;
    await store.updateBuild(last.id, { release: { ...(last.release ?? { androidRollout: null, iosPhased: false }), macWaitTried: now.toISOString() } }, now);
    if (!QUIET_REFUSALS.includes(result.reason)) await deps.tell?.(last, result.reason);
  }
  if (report.queued > 0) await deps.start();
  return report;
}

/** How long a build may wait for a Mac before the team hears of it. */
const TELL_AFTER_MS = 12 * 3_600_000;

/** Whether a build waiting for a Mac has waited long enough for the team to hear of it. */
export function longMacWait(build: Pick<Build, "status" | "release">, now: Date): boolean {
  return waitsForMac(build) && now.getTime() - Date.parse(build.release!.macWait!.since) >= TELL_AFTER_MS;
}
