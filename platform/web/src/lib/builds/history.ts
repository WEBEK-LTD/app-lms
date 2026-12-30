import type { Build, BuildPlatform } from "../data/types";
import { noMacRunner } from "./failures";
import { buildOnly, isInProgress } from "./view";

/**
 * 316 The Build history a client reads: the last build that made the Android
 * app and the last that made the iPhone app, then the last that failed each,
 * so four rows at most however many builds there were. Earlier builds that
 * worked and can be gone back to (89.3) wait behind one closed line; every
 * build is in the admin. A build that made both apps is one row.
 */

export const PLATFORMS = ["android", "ios"] as const satisfies readonly BuildPlatform[];
/** The earlier builds to go back to, at most. */
export const EARLIER_MAX = 10;

export interface HistoryRow {
  build: Build;
  /** The apps this row is about: a build whose iPhone app failed can be a success of Android's and a failure of iPhone's. */
  platforms: BuildPlatform[];
  ok: boolean;
}

/** What a build did for one of the apps; null: nothing to show (it wasn't its app, or it hasn't finished). */
export function resultFor(build: Build, platform: BuildPlatform): "made" | "failed" | null {
  const stage = build.stages[platform];
  const only = buildOnly(build);
  if (only !== null && only !== platform) return null;
  if (stage === "skipped" || stage === undefined) return null;
  if (build.status === "ready" && stage !== "failed") return "made";
  // 314 An iPhone app that waits for a Mac isn't a failure: it's built by itself.
  if (platform === "ios" && noMacRunner(build)) return null;
  if (stage === "failed") return build.status === "ready" || build.status === "failed" ? "failed" : null;
  // It stopped before this app's turn.
  return build.status === "failed" && stage !== "done" ? "failed" : null;
}

export function buildHistory(builds: readonly Build[], now: Date): { rows: HistoryRow[]; earlier: Build[] } {
  const newest = [...builds].sort((a, b) => b.number - a.number);
  const rows: HistoryRow[] = [];
  // One in progress that isn't the page's latest build (which has its own card).
  for (const build of newest.slice(1)) {
    if (isInProgress(build, now)) rows.push({ build, platforms: PLATFORMS.filter((p) => build.stages[p] !== undefined && build.stages[p] !== "skipped"), ok: true });
  }
  for (const wanted of ["made", "failed"] as const) {
    for (const platform of PLATFORMS) {
      const build = newest.find((b) => resultFor(b, platform) === wanted);
      if (!build) continue;
      const same = rows.find((row) => row.build.id === build.id && row.ok === (wanted === "made"));
      if (same) same.platforms.push(platform);
      else rows.push({ build, platforms: [platform], ok: wanted === "made" });
    }
  }
  const shown = new Set(rows.filter((row) => row.ok).map((row) => row.build.id));
  const earlier = newest.filter((b) => b.status === "ready" && Boolean(b.sourceCommit) && !shown.has(b.id)).slice(0, EARLIER_MAX);
  return { rows, earlier };
}
