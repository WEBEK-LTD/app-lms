// What scripts/migrate.mjs does around its statements: one that can't have its
// table yet is tried again, and where the migration ended is noted in the
// site's own request log (317.17).

/**
 * How often a statement waiting for its table is tried, how long one try
 * waits, and the pause before the next. While an ALTER waits for a table, every
 * read of that table waits behind it: short waits with pauses between them let
 * the site's own reads through, one long wait would stop them all.
 */
export const MIGRATE_LOCK = { tries: 8, waitSeconds: 6, pauseMs: 4_000 };

/** Another connection holds the table (or the two waited for each other): nothing was changed, so the same statement can run again. */
const BUSY = new Set(["ER_LOCK_WAIT_TIMEOUT", "ER_LOCK_DEADLOCK"]);

/**
 * Runs one statement with `run`, again while its table is held.
 *
 * @template T
 * @param {() => Promise<T>} run
 * @param {{ tries: number, pauseMs: number }} [options]
 * @param {(line: string) => void} [log]
 * @returns {Promise<T>}
 */
export async function runWithTries(run, { tries, pauseMs } = MIGRATE_LOCK, log = console.warn) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await run();
    } catch (error) {
      const code = error?.code ?? "unknown";
      if (attempt >= tries || !BUSY.has(code)) throw error;
      log(`The table is in use (${code}), try ${attempt} of ${tries}.`);
      await new Promise((resolve) => setTimeout(resolve, pauseMs));
    }
  }
}

/**
 * The address that notes where a production deploy's migration ended: the
 * site's robots.txt with the outcome in its query, so it stands in Netlify's
 * request log. A failed build's own log can only be read in Netlify's
 * dashboard. Holds the migration's name and the error's code, never its
 * message (it can hold the database's user, address and rows). Null anywhere
 * but a production deploy on Netlify.
 *
 * @param {Record<string, string | undefined>} env
 * @param {string} outcome
 * @param {{ at?: string, code?: string }} [detail]
 * @returns {string | null}
 */
export function noteAddress(env, outcome, { at, code } = {}) {
  if (env.NETLIFY !== "true" || env.CONTEXT !== "production" || !env.URL?.startsWith("https://")) return null;
  const url = new URL("/robots.txt", env.URL);
  const plain = (text) => text.replace(/[^\w.-]/g, "").slice(0, 60);
  url.searchParams.set("migration", plain(outcome));
  if (at) url.searchParams.set("at", plain(at));
  if (code) url.searchParams.set("code", plain(String(code)));
  return url.href;
}

/** Sends the note; a deploy never waits long for it, nor fails because of it. */
export async function note(outcome, detail) {
  const address = noteAddress(process.env, outcome, detail);
  if (address) await fetch(address, { signal: AbortSignal.timeout(5_000) }).catch(() => undefined);
}
