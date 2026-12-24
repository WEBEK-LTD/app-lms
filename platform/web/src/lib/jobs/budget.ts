/**
 * 274 The scheduled jobs' time budget. Netlify's scheduler waits about 15
 * seconds for a scheduled function and then calls it again (three calls in
 * all), and the site's own answer stops at 30 seconds: a job that worked
 * longer ran two or three times at once and its last parts never ran. So a
 * job works within a budget, and a part that no longer fits is left for the
 * job's next run, said in the log (never skipped without a word).
 */

/** The frequent job's whole run (POST /api/internal/frequent), answered well before the scheduler's 15 seconds. */
export const FREQUENT_BUDGET_MS = 10_000;

/** One call of the daily job (POST /api/internal/daily): it works this long, then the next call carries on. */
export const DAILY_BUDGET_MS = 10_000;

/**
 * The header Netlify's scheduled functions send (`x-yallapp-job: scheduled`).
 * Only those calls keep to the budgets and, for the daily job, carry on from
 * the day's saved steps; any other call with the job's token (a test, the
 * team by hand) runs the whole job, as before 274.
 */
export const SCHEDULED_CALL_HEADER = "x-yallapp-job";

export function isScheduledCall(request: Request): boolean {
  return request.headers.get(SCHEDULED_CALL_HEADER)?.trim().toLowerCase() === "scheduled";
}

/** A part isn't started with less time than this left: it waits for the next run. */
export const PART_MIN_MS = 1_000;

export interface JobBudget {
  /** Milliseconds left, never below 0. */
  left(): number;
  /** The time (`clock()`) when the budget is used up. */
  readonly deadline: number;
  /** The parts left for the next run because the budget was used. */
  readonly later: string[];
  /**
   * Runs a part with what is left of the budget (at most `budgetMs`, its own
   * limit), or leaves it for the next run when less than `minMs` is left (null).
   * A part's failure is logged and doesn't stop the job (null).
   */
  part<T>(name: string, run: (budgetMs: number) => Promise<T>, options?: { budgetMs?: number; minMs?: number }): Promise<T | null>;
  /** Logs the parts left for the next run, if any. */
  report(): void;
}

export function jobBudget(job: string, totalMs: number, clock: () => number = Date.now): JobBudget {
  const deadline = clock() + totalMs;
  const later: string[] = [];
  const left = () => Math.max(0, deadline - clock());
  return {
    left,
    deadline,
    later,
    async part(name, run, options = {}) {
      const now = left();
      if (now < (options.minMs ?? PART_MIN_MS)) {
        later.push(name);
        return null;
      }
      try {
        return await run(Math.min(options.budgetMs ?? now, now));
      } catch (error) {
        console.error(`[${job}] ${name}`, error instanceof Error ? error.message : String(error));
        return null;
      }
    },
    report() {
      if (later.length) console.log(`[${job}] time budget used; left for the next run: ${later.join(", ")}`);
    },
  };
}

/** 274.8 How long each part of a run took, said in the log when the run is slow: its total time alone doesn't say where it went. */
export interface PartTimes {
  /** The part that has just ended: the time since the one before it did. */
  done(name: string): void;
  /** The run in one line, its slowest parts first, when it took `minMs` or more (null otherwise). Parts under 50 ms are counted together. */
  line(job: string, minMs?: number): string | null;
}

/** A run this long says where its time went. */
export const SLOW_RUN_MS = 3_000;

export function partTimes(clock: () => number = Date.now): PartTimes {
  const start = clock();
  let last = start;
  const took = new Map<string, number>();
  return {
    done(name) {
      const now = clock();
      took.set(name, (took.get(name) ?? 0) + now - last);
      last = now;
    },
    line(job, minMs = SLOW_RUN_MS) {
      const total = clock() - start;
      if (total < minMs) return null;
      const slow = [...took].filter(([, ms]) => ms >= 50).sort((a, b) => b[1] - a[1]);
      const rest = total - slow.reduce((sum, [, ms]) => sum + ms, 0);
      return `[${job}] took ${total} ms: ${[...slow.map(([name, ms]) => `${name} ${ms}`), `the rest ${rest}`].join(", ")}`;
    },
  };
}

/** The list starting at its `n`th item (wrapping around): parts that share a budget take turns being first. */
export function rotated<T>(list: readonly T[], n: number): T[] {
  if (list.length === 0) return [];
  const start = ((Math.trunc(n) % list.length) + list.length) % list.length;
  return [...list.slice(start), ...list.slice(0, start)];
}
