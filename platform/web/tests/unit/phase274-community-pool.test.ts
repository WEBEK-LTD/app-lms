import { afterEach, describe, expect, it, vi } from "vitest";
import type mysql from "mysql2/promise";
import { retryingPool } from "@/lib/data/mysql";

/**
 * 274 The Community's pages failed in production with "Failed query …
 * connect ETIMEDOUT" (questions, tutorials, profiles, in bursts): the
 * Community's store opened a second pool of its own (a second connection per
 * function instance) and, unlike Yallapp's store, never tried a query again
 * after a failed connect. Now it is on Yallapp's one pool, and a query whose
 * connection failed is tried once more.
 */

const fake = vi.hoisted(() => ({ query: vi.fn(), execute: vi.fn(), getConnection: vi.fn(), end: vi.fn() }));
const databasePool = vi.hoisted(() => vi.fn(async () => fake));

vi.mock("@/lib/env", async (original) => ({ ...(await original<typeof import("@/lib/env")>()), dataMode: () => "mysql" }));
vi.mock("@/lib/data", () => ({ databasePool, getStore: vi.fn() }));

const timedOut = () => Object.assign(new Error("Failed query: select …"), { cause: Object.assign(new Error("connect ETIMEDOUT"), { code: "ETIMEDOUT", syscall: "connect", fatal: true }) });

afterEach(() => {
  vi.clearAllMocks();
});

describe("274 retryingPool", () => {
  it("tries a query once more when its connection failed", async () => {
    const query = vi.fn().mockRejectedValueOnce(timedOut()).mockResolvedValueOnce([[{ n: 1 }], []]);
    const pool = retryingPool({ query, execute: vi.fn() } as unknown as mysql.Pool);
    expect(await pool.query("select 1")).toEqual([[{ n: 1 }], []]);
    expect(query).toHaveBeenCalledTimes(2);
    expect(query).toHaveBeenNthCalledWith(2, "select 1");
  });

  it("gives up after the last try (284: a connect that timed out is tried three times), and never tries again a query the database refused", async () => {
    const query = vi.fn().mockRejectedValue(timedOut());
    const pool = retryingPool({ query, execute: vi.fn() } as unknown as mysql.Pool);
    await expect(pool.query("select 1")).rejects.toThrow("Failed query");
    expect(query).toHaveBeenCalledTimes(3);

    const refused = Object.assign(new Error("Duplicate entry"), { code: "ER_DUP_ENTRY" });
    const execute = vi.fn().mockRejectedValue(refused);
    const other = retryingPool({ query: vi.fn(), execute } as unknown as mysql.Pool);
    await expect(other.execute("insert …")).rejects.toBe(refused);
    expect(execute).toHaveBeenCalledTimes(1);
  });

  it("leaves the rest of the pool as it is (transactions take a connection as before)", async () => {
    const connection = { release: vi.fn() };
    const raw = { query: vi.fn(), execute: vi.fn(), getConnection: vi.fn(async () => connection), config: { connectionLimit: 1 } };
    const pool = retryingPool(raw as unknown as mysql.Pool);
    expect("getConnection" in pool).toBe(true);
    expect(await pool.getConnection()).toBe(connection);
    expect((pool as unknown as { config: unknown }).config).toEqual({ connectionLimit: 1 });
  });
});

describe("274 the Community's store on Yallapp's pool", () => {
  it("uses the process's one pool, and a page's read survives a connect that timed out", async () => {
    fake.query.mockRejectedValueOnce(timedOut()).mockResolvedValue([[], []]);
    const { getCommunityStore } = await import("@/lib/community/store/server");
    const store = await getCommunityStore("tenant-274");
    expect(databasePool).toHaveBeenCalledTimes(1);
    expect(await store.qa.getQuestion("how-do-i-sell-paid-courses-in-my-app-2")).toBeNull();
    expect(fake.query).toHaveBeenCalledTimes(2);
    // A second tenant: the same pool, no new one.
    await getCommunityStore("tenant-274-b");
    expect(databasePool).toHaveBeenCalledTimes(2);
    expect(await databasePool.mock.results[1]!.value).toBe(fake);
  });
});
