import type { DataStore } from "../data/store";
import type { PipelineRuns } from "./dispatch";
import { waitsForMac } from "./view";

/** 140 How long a queued build waits before the platform asks GitHub again. */
export const ASK_AGAIN_AFTER_MS = 10 * 60_000;
/** 317.10 How long the pipeline may go without asking for builds before the platform starts a run itself, queue or not. */
export const WAKE_AFTER_MS = 3 * 3_600_000;
/** 317.10 A run made this recently has had its chance: one that can't reach the platform isn't started every 5 minutes. */
const WAKE_AGAIN_AFTER_MS = 3_600_000;

export interface AskAgainReport {
  /** Queued builds that waited 10 minutes or more, 314 and the iPhone apps back in the queue for a Mac. */
  waiting: number;
  /** Whether GitHub was asked to start the build workflow. */
  asked: boolean;
}

/**
 * 140 Builds never left in the queue: a build still queued 10 minutes after it
 * was queued, with no run of the build workflow going, has GitHub asked to
 * start a run again (the frequent job, every 5 minutes). A run takes 5 builds
 * (`platform.py queue`) and takes them one run at a time, so asks made at
 * once are folded into a single waiting run, and GitHub's hourly schedule often
 * doesn't run at all: a build left over waited for the next build queued.
 * With a run going, nothing is asked: it, or the run waiting its turn, takes
 * the queue when it starts. Nor within 10 minutes of the latest run: it took
 * what it could, and a pipeline that fails at once (its token refused) isn't
 * started every 5 minutes. 314 An iPhone app back in the queue because GitHub
 * had no Mac for it has waited already: it's asked for at once. When GitHub can't say, it's asked all the same.
 * 317.10 With nothing waiting, a pipeline that hasn't asked for builds in 3
 * hours is started too: GitHub's hourly schedule slept 8 hours on 30 December
 * and the team was told the pipeline had stopped, when nothing was wrong. So
 * "hasn't run" (8 hours, `JOB_EXPECTED_MS`) now means the platform started it
 * several times and it never asked.
 */
export async function askPipelineAgain(deps: {
  store: DataStore;
  now: Date;
  start: () => Promise<unknown>;
  runs: () => Promise<PipelineRuns | null>;
}): Promise<AskAgainReport> {
  const queued = await deps.store.listBuilds({ status: "queued", limit: 100 });
  const waiting = queued.filter((build) => waitsForMac(build) || deps.now.getTime() - build.createdAt.getTime() >= ASK_AGAIN_AFTER_MS).length;
  if (waiting === 0) return { waiting, asked: await wakePipeline(deps) };
  const runs = await deps.runs();
  if (runs?.going) return { waiting, asked: false };
  if (runs?.latestAt && deps.now.getTime() - runs.latestAt.getTime() < ASK_AGAIN_AFTER_MS) return { waiting, asked: false };
  return { waiting, asked: (await deps.start()) !== false };
}

/**
 * 317.10 Starts a run when the pipeline last asked 3 hours ago or more, at most
 * once an hour. A run still going doesn't stop it: one that waits for a Mac for
 * hours asked when it started, and holds no other (314).
 */
async function wakePipeline(deps: Parameters<typeof askPipelineAgain>[0]): Promise<boolean> {
  const { pipeline: last } = await deps.store.lastGoodJobRuns();
  // Never asked: a platform whose pipeline isn't set up yet.
  if (!last || deps.now.getTime() - last.getTime() < WAKE_AFTER_MS) return false;
  const runs = await deps.runs();
  if (!runs) return false;
  if (runs.latestAt && deps.now.getTime() - runs.latestAt.getTime() < WAKE_AGAIN_AFTER_MS) return false;
  return (await deps.start()) !== false;
}
