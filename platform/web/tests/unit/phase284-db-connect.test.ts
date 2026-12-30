import { describe, expect, it, vi } from "vitest";
import type mysql from "mysql2/promise";
import { CONNECT_TIMEOUT_MS, CONNECT_TRIES, createPool, DEADLOCK_TRIES, retryingPool, withRetry } from "@/lib/data/mysql";

/**
 * 284 The dashboard hung for 20 seconds now and then: a new function
 * instance's first connect to the database sometimes hangs, and mysql2 waited
 * 10 seconds for it, then 10 more for the one retry ("connect ETIMEDOUT",
 * syscall "connect", 20 seconds after the request in Netlify's logs). A connect
 * now gives up after 4 seconds and is tried up to three times.
 */

const connectTimedOut = () => Object.assign(new Error("Failed query: select …"), { cause: Object.assign(new Error("connect ETIMEDOUT"), { code: "ETIMEDOUT", errorno: "ETIMEDOUT", syscall: "connect", fatal: true }) });
const readTimedOut = () => Object.assign(new Error("Failed query: update …"), { cause: Object.assign(new Error("read ETIMEDOUT"), { code: "ETIMEDOUT", syscall: "read", fatal: true }) });
const dropped = () => Object.assign(new Error("Failed query: insert …"), { cause: Object.assign(new Error("Connection lost"), { code: "PROTOCOL_CONNECTION_LOST", fatal: true }) });
const tooMany = () => Object.assign(new Error("Too many connections"), { code: "ER_CON_COUNT_ERROR" });

describe("284 a connect gives up sooner and is tried again", () => {
  it("waits 4 seconds for a connect, three tries in all (12 seconds at worst, where it was 20)", () => {
    expect(CONNECT_TIMEOUT_MS).toBe(4_000);
    expect(CONNECT_TRIES).toBe(3);
    expect(CONNECT_TIMEOUT_MS * CONNECT_TRIES).toBeLessThan(20_000);
    const pool = createPool({ url: "mysql://user:pass@127.0.0.1:1/none", ssl: "disabled" });
    const config = (pool as unknown as { pool: { config: { connectionLimit: number; connectionConfig: { connectTimeout: number } } } }).pool.config;
    expect(config.connectionConfig.connectTimeout).toBe(CONNECT_TIMEOUT_MS);
    expect(config.connectionLimit).toBe(1);
    void pool.end();
  });

  it("tries a query whose connect timed out up to three times", async () => {
    const call = vi.fn().mockRejectedValueOnce(connectTimedOut()).mockRejectedValueOnce(connectTimedOut()).mockResolvedValueOnce("rows");
    expect(await withRetry(call)).toBe("rows");
    expect(call).toHaveBeenCalledTimes(3);

    const never = vi.fn().mockRejectedValue(connectTimedOut());
    await expect(withRetry(never)).rejects.toThrow("Failed query");
    expect(never).toHaveBeenCalledTimes(CONNECT_TRIES);
  });

  it("tries a query the server had no connection for up to three times", async () => {
    const call = vi.fn().mockRejectedValue(tooMany());
    await expect(withRetry(call)).rejects.toThrow("Too many connections");
    expect(call).toHaveBeenCalledTimes(3);
  });

  it("tries a query whose connection dropped (it may have reached the database) only once more, as before", async () => {
    for (const error of [dropped, readTimedOut]) {
      const call = vi.fn().mockRejectedValue(error());
      await expect(withRetry(call)).rejects.toThrow("Failed query");
      expect(call).toHaveBeenCalledTimes(2);
    }
  });

  it("317 runs a transaction again when the database undid it because of a deadlock", async () => {
    const deadlock = () => Object.assign(new Error("Failed query: update …"), { cause: Object.assign(new Error("Deadlock found"), { code: "ER_LOCK_DEADLOCK", errno: 1213 }) });
    const call = vi.fn().mockRejectedValueOnce(deadlock()).mockRejectedValueOnce(deadlock()).mockResolvedValueOnce(true);
    expect(await withRetry(call)).toBe(true);
    expect(call).toHaveBeenCalledTimes(3);

    const never = vi.fn().mockRejectedValue(deadlock());
    await expect(withRetry(never)).rejects.toThrow("Failed query");
    expect(never).toHaveBeenCalledTimes(DEADLOCK_TRIES);
  });

  it("never tries again a query the database refused", async () => {
    const refused = Object.assign(new Error("Duplicate entry"), { code: "ER_DUP_ENTRY" });
    const call = vi.fn().mockRejectedValue(refused);
    await expect(withRetry(call)).rejects.toBe(refused);
    expect(call).toHaveBeenCalledTimes(1);
  });

  it("the Community's pool tries the same way", async () => {
    const query = vi.fn().mockRejectedValueOnce(connectTimedOut()).mockRejectedValueOnce(connectTimedOut()).mockResolvedValueOnce([[{ n: 1 }], []]);
    const pool = retryingPool({ query, execute: vi.fn() } as unknown as mysql.Pool);
    expect(await pool.query("select 1")).toEqual([[{ n: 1 }], []]);
    expect(query).toHaveBeenCalledTimes(3);
  });
});
