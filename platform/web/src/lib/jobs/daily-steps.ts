import type { DataStore } from "../data/store";
import type { DailyJobSetting } from "../data/types";
import { platformSetting } from "../settings/platform";
import { PART_MIN_MS } from "./budget";

/**
 * 274 The daily job in steps. It did everything in one request (rates,
 * notices, analytics, milestones, purges, …) and took 24 to 31 seconds: past
 * the 15 seconds Netlify's scheduler waits (it called again twice, three
 * runs at once) and often past the 30-second limit, so its last steps didn't
 * run. Now each call works through the day's steps not done yet, in order,
 * for at most its budget; the steps done (and where a long one got to) are
 * kept (platform setting `dailyJob`), and the next call carries on. A call
 * while another one works answers at once. A step's failure is logged and
 * named in the answer; the other steps go on.
 */

/** What a step did; `more`: work is left (from `cursor`), so it runs again, in this call if time is left or the next. */
export interface StepResult {
  report: unknown;
  more?: boolean;
  cursor?: string | null;
}

export interface DailyStep {
  name: string;
  /** Not started with less time left than this (default PART_MIN_MS): it waits for the next call. */
  minMs?: number;
  run(ctx: { budgetMs: number; deadline: number; cursor: string | null }): Promise<StepResult>;
}

/** A step's whole work done, with its report. */
export const finished = (report: unknown): StepResult => ({ report });

export interface DailyCallReport {
  day: string;
  /** The reports of the steps this call ran. */
  ran: Record<string, unknown>;
  /** Steps that failed in this call (logged); they count as done for the day. */
  failed: string[];
  /** Steps left for the next call. */
  left: string[];
  /** True while steps are left today. */
  more: boolean;
  /** Another call was working: this one did nothing. */
  busy?: true;
}

/** A step that took this long is saved as done at once; quicker ones are saved with the next save (a few writes a call, not one a step). */
export const SAVE_AFTER_MS = 1_000;

/** How long a call holds the job: past this another call may work (a call that died doesn't block the day). */
export const DAILY_LEASE_MS = 45_000;

export function dayKey(now: Date): string {
  return now.toISOString().slice(0, 10);
}

/** The progress saved, as it stands on `now`'s day (a new day starts with nothing done). */
export function progressOn(saved: DailyJobSetting | null, now: Date): DailyJobSetting {
  const day = dayKey(now);
  if (saved && saved.day === day) return { ...saved, done: [...saved.done], cursors: { ...saved.cursors } };
  return { day, done: [], cursors: {}, busyUntil: null };
}

/**
 * The calls of a day work through `steps`. `clock` is milliseconds (Date.now);
 * `now` decides the day. Steps run in order; one that is done today is passed over.
 */
export async function runDailySteps(input: {
  store: DataStore;
  steps: DailyStep[];
  now: Date;
  budgetMs: number;
  clock?: () => number;
  /** A whole run from the first step (a call by hand or a test): the day's saved steps and another call's hold are passed over. */
  fresh?: boolean;
}): Promise<DailyCallReport> {
  const { store, steps, now } = input;
  const clock = input.clock ?? Date.now;
  const deadline = clock() + input.budgetMs;
  const saved = (await platformSetting(store, "dailyJob", { fresh: true }))?.value ?? null;
  const progress = progressOn(input.fresh ? null : saved, now);
  if (saved && saved.day !== progress.day) {
    const undone = steps.map((s) => s.name).filter((name) => !saved.done.includes(name));
    // Never dropped without a word: a day whose steps didn't all run is in the log.
    if (undone.length) console.error(`[daily] ${saved.day} ended with steps not done: ${undone.join(", ")}`);
  }
  const report: DailyCallReport = { day: progress.day, ran: {}, failed: [], left: [], more: false };
  if (!input.fresh && progress.busyUntil && Date.parse(progress.busyUntil) > now.getTime()) {
    report.busy = true;
    report.left = steps.map((s) => s.name).filter((name) => !progress.done.includes(name));
    report.more = report.left.length > 0;
    return report;
  }
  const save = (busy: boolean) => store.setPlatformSetting("dailyJob", { ...progress, busyUntil: busy ? new Date(now.getTime() + DAILY_LEASE_MS).toISOString() : null }, "daily-job", now);
  const pending = steps.filter((s) => !progress.done.includes(s.name));
  if (pending.length === 0) return report;
  await save(true);
  try {
    for (const step of pending) {
      for (;;) {
        const left = deadline - clock();
        if (left < (step.minMs ?? PART_MIN_MS)) break;
        const stepStarted = clock();
        let result: StepResult;
        try {
          result = await step.run({ budgetMs: left, deadline, cursor: progress.cursors[step.name] ?? null });
        } catch (error) {
          console.error(`[daily] ${step.name}`, error instanceof Error ? error.message : String(error));
          report.failed.push(step.name);
          result = { report: null };
        }
        report.ran[step.name] = result.report;
        if (result.more) {
          if (result.cursor) progress.cursors[step.name] = result.cursor;
          else delete progress.cursors[step.name];
          await save(true);
          continue;
        }
        delete progress.cursors[step.name];
        progress.done.push(step.name);
        // Saved at once after a long step (its work isn't done again if this call dies); quick ones with the next save.
        if (clock() - stepStarted >= SAVE_AFTER_MS) await save(true);
        break;
      }
      if (!progress.done.includes(step.name)) break;
    }
  } finally {
    await save(false);
  }
  report.left = steps.map((s) => s.name).filter((name) => !progress.done.includes(name));
  report.more = report.left.length > 0;
  if (report.more) console.log(`[daily] time budget used; left for the next call: ${report.left.join(", ")}`);
  return report;
}
