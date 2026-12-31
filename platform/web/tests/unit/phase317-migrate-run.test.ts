import { describe, expect, it, vi } from "vitest";
// @ts-expect-error a plain script, without type declarations
import { freeTable, MIGRATE_LOCK, noteAddress, runWithTries } from "../../scripts/migrate-run.mjs";

/** 317.17 A migration whose table is in use tries again, and says where it ended. */
const fail = (code: string) => Object.assign(new Error(`${code}: user@host`), { code });

describe("the migration's statements", () => {
  it("run again while another connection holds the table", async () => {
    const run = vi.fn<() => Promise<string>>()
      .mockRejectedValueOnce(fail("ER_LOCK_WAIT_TIMEOUT"))
      .mockRejectedValueOnce(fail("ER_LOCK_DEADLOCK"))
      .mockResolvedValue("done");
    const lines: string[] = [];
    await expect(runWithTries(run, { tries: 8, pauseMs: 1, freeAfter: 3 }, undefined, (line: string) => lines.push(line))).resolves.toBe("done");
    expect(run).toHaveBeenCalledTimes(3);
    expect(lines).toEqual(["The table is in use (ER_LOCK_WAIT_TIMEOUT), try 1 of 8.", "The table is in use (ER_LOCK_DEADLOCK), try 2 of 8."]);
  });

  it("stop at once on any other fault, and after the last try", async () => {
    const wrong = vi.fn<() => Promise<string>>().mockRejectedValue(fail("ER_PARSE_ERROR"));
    await expect(runWithTries(wrong, { tries: 8, pauseMs: 1, freeAfter: 3 }, undefined, () => undefined)).rejects.toMatchObject({ code: "ER_PARSE_ERROR" });
    expect(wrong).toHaveBeenCalledTimes(1);
    const held = vi.fn<() => Promise<string>>().mockRejectedValue(fail("ER_LOCK_WAIT_TIMEOUT"));
    await expect(runWithTries(held, { tries: 3, pauseMs: 1, freeAfter: 3 }, undefined, () => undefined)).rejects.toMatchObject({ code: "ER_LOCK_WAIT_TIMEOUT" });
    expect(held).toHaveBeenCalledTimes(3);
  });

  it("close what was left behind once, after the third try, and only then", async () => {
    const free = vi.fn(async () => 1);
    const run = vi.fn<() => Promise<string>>()
      .mockRejectedValueOnce(fail("ER_LOCK_WAIT_TIMEOUT"))
      .mockRejectedValueOnce(fail("ER_LOCK_WAIT_TIMEOUT"))
      .mockResolvedValueOnce("soon")
      .mockRejectedValueOnce(fail("ER_LOCK_WAIT_TIMEOUT"))
      .mockRejectedValueOnce(fail("ER_LOCK_WAIT_TIMEOUT"))
      .mockRejectedValueOnce(fail("ER_LOCK_WAIT_TIMEOUT"))
      .mockRejectedValueOnce(fail("ER_LOCK_WAIT_TIMEOUT"))
      .mockResolvedValue("later");
    const options = { tries: 8, pauseMs: 1, freeAfter: 3 };
    await expect(runWithTries(run, options, free, () => undefined)).resolves.toBe("soon");
    expect(free).not.toHaveBeenCalled();
    await expect(runWithTries(run, options, free, () => undefined)).resolves.toBe("later");
    expect(free).toHaveBeenCalledTimes(1);
  });

  it("close only the site's own connections asleep for two minutes, and not one that ended meanwhile", async () => {
    const asked: [string, unknown[] | undefined][] = [];
    const query = vi.fn(async (sql: string, values?: unknown[]) => {
      asked.push([sql, values]);
      if (sql.startsWith("SELECT")) return [[{ id: 7 }, { id: 9 }], []];
      if (sql === "KILL 9") throw fail("ER_NO_SUCH_THREAD");
      return [[], []];
    });
    await expect(freeTable({ query }, undefined, () => undefined)).resolves.toBe(1);
    expect(asked[0]![1]).toEqual([120]);
    expect(asked[0]![0]).toContain("command = 'Sleep' AND time >= ?");
    expect(asked[0]![0]).toContain("user = SUBSTRING_INDEX(USER(), '@', 1) AND db = DATABASE()");
    expect(asked.slice(1).map(([sql]) => sql)).toEqual(["KILL 7", "KILL 9"]);
  });

  it("wait less for a table than the site's own requests may take", () => {
    expect(MIGRATE_LOCK.waitSeconds).toBeLessThanOrEqual(8);
    expect(MIGRATE_LOCK.pauseMs).toBeGreaterThan(0);
  });
});

describe("the note of where the migration ended", () => {
  const netlify = { NETLIFY: "true", CONTEXT: "production", URL: "https://yallapp.com.tr" };

  it("is an address of the site with the migration's name and the error's code only", () => {
    expect(noteAddress(netlify, "done", { at: "0221_contract_choice" })).toBe("https://yallapp.com.tr/robots.txt?migration=done&at=0221_contract_choice");
    expect(noteAddress(netlify, "failed", { at: "connect", code: "ETIMEDOUT" })).toBe("https://yallapp.com.tr/robots.txt?migration=failed&at=connect&code=ETIMEDOUT");
    expect(noteAddress(netlify, "failed", { at: "connect", code: "Access denied for 'user'@'host'" })).toBe("https://yallapp.com.tr/robots.txt?migration=failed&at=connect&code=Accessdeniedforuserhost");
  });

  it("says how many connections left behind were closed, when any had to be", () => {
    expect(noteAddress(netlify, "done", { at: "0221_contract_choice", closed: 2 })).toBe("https://yallapp.com.tr/robots.txt?migration=done&at=0221_contract_choice&closed=2");
  });

  it("is sent by a production deploy only", () => {
    expect(noteAddress({ ...netlify, CONTEXT: "deploy-preview" }, "done")).toBeNull();
    expect(noteAddress({ ...netlify, NETLIFY: undefined }, "done")).toBeNull();
    expect(noteAddress({ ...netlify, URL: undefined }, "done")).toBeNull();
    expect(noteAddress({}, "failed")).toBeNull();
  });
});
