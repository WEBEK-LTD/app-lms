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

/** The list starting at its `n`th item (wrapping around): parts that share a budget take turns being first. */
export function rotated<T>(list: readonly T[], n: number): T[] {
  if (list.length === 0) return [];
  const start = ((Math.trunc(n) % list.length) + list.length) % list.length;
  return [...list.slice(start), ...list.slice(0, start)];
}
