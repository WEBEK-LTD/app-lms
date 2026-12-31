import { describe, expect, it, vi } from "vitest";
// @ts-expect-error a plain script, without type declarations
import { MIGRATE_LOCK, noteAddress, runWithTries } from "../../scripts/migrate-run.mjs";

/** 317.17 A migration whose table is in use tries again, and says where it ended. */
const fail = (code: string) => Object.assign(new Error(`${code}: user@host`), { code });

describe("the migration's statements", () => {
  it("run again while another connection holds the table", async () => {
    const run = vi.fn<() => Promise<string>>()
      .mockRejectedValueOnce(fail("ER_LOCK_WAIT_TIMEOUT"))
      .mockRejectedValueOnce(fail("ER_LOCK_DEADLOCK"))
      .mockResolvedValue("done");
    const lines: string[] = [];
    await expect(runWithTries(run, { tries: 8, pauseMs: 1 }, (line: string) => lines.push(line))).resolves.toBe("done");
    expect(run).toHaveBeenCalledTimes(3);
    expect(lines).toEqual(["The table is in use (ER_LOCK_WAIT_TIMEOUT), try 1 of 8.", "The table is in use (ER_LOCK_DEADLOCK), try 2 of 8."]);
  });

  it("stop at once on any other fault, and after the last try", async () => {
    const wrong = vi.fn<() => Promise<string>>().mockRejectedValue(fail("ER_PARSE_ERROR"));
    await expect(runWithTries(wrong, { tries: 8, pauseMs: 1 }, () => undefined)).rejects.toMatchObject({ code: "ER_PARSE_ERROR" });
    expect(wrong).toHaveBeenCalledTimes(1);
    const held = vi.fn<() => Promise<string>>().mockRejectedValue(fail("ER_LOCK_WAIT_TIMEOUT"));
    await expect(runWithTries(held, { tries: 3, pauseMs: 1 }, () => undefined)).rejects.toMatchObject({ code: "ER_LOCK_WAIT_TIMEOUT" });
    expect(held).toHaveBeenCalledTimes(3);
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

  it("is sent by a production deploy only", () => {
    expect(noteAddress({ ...netlify, CONTEXT: "deploy-preview" }, "done")).toBeNull();
    expect(noteAddress({ ...netlify, NETLIFY: undefined }, "done")).toBeNull();
    expect(noteAddress({ ...netlify, URL: undefined }, "done")).toBeNull();
    expect(noteAddress({}, "failed")).toBeNull();
  });
});
