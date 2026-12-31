// The migration's one connection (scripts/migrate.mjs), tried again when it
// fails to open. A new machine's first connect to the database sometimes
// hangs (284: the site itself gives up after 4 seconds and tries again); the
// migration tried once, so one such connect stopped the whole deploy (317.16).
// Nothing was sent when a connect fails, so trying again is safe.

/** Tries in all, how long one of them waits, and the pause before the next. */
export const MIGRATE_CONNECT = { tries: 8, timeoutMs: 8_000, pauseMs: 3_000 };

/** The network's failures, and a server with no connection free. A wrong password, database or certificate is told at once. */
const AGAIN = new Set([
  "ETIMEDOUT",
  "ECONNREFUSED",
  "ECONNRESET",
  "EHOSTUNREACH",
  "ENETUNREACH",
  "EPIPE",
  "EAI_AGAIN",
  "PROTOCOL_CONNECTION_LOST",
  "ER_CON_COUNT_ERROR",
  "ER_TOO_MANY_USER_CONNECTIONS",
  "ER_USER_LIMIT_REACHED",
]);

/**
 * Opens the connection with `open`, up to `tries` times. Each failure is one
 * line in the deploy's log, by its code only: a message can hold the
 * database's user and address.
 *
 * @template T
 * @param {() => Promise<T>} open
 * @param {{ tries: number, pauseMs: number }} [options]
 * @param {(line: string) => void} [log]
 * @returns {Promise<T>}
 */
export async function connectWithTries(open, { tries, pauseMs } = MIGRATE_CONNECT, log = console.warn) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await open();
    } catch (error) {
      const code = error?.code ?? "unknown";
      log(`Connecting to the database failed (${code}), try ${attempt} of ${tries}.`);
      if (attempt >= tries || !AGAIN.has(code)) throw error;
      await new Promise((resolve) => setTimeout(resolve, pauseMs));
    }
  }
}
