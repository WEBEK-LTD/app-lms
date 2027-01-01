import { createServer, type AddressInfo, type Socket } from "node:net";
import { spawn } from "node:child_process";
import { describe, expect, it, vi } from "vitest";
// @ts-expect-error a plain script, without type declarations
import { connectWithTries } from "../../scripts/migrate-connect.mjs";

/** 317.16 One connect that hangs or is refused no longer stops a deploy: the migration tries again. */
const fail = (code: string) => Object.assign(new Error(`${code} for user@host`), { code });

describe("the migration's connection", () => {
  it("is tried again after a connect that hung, was refused or found the server full", async () => {
    const open = vi.fn<() => Promise<string>>()
      .mockRejectedValueOnce(fail("ETIMEDOUT"))
      .mockRejectedValueOnce(fail("ECONNREFUSED"))
      .mockRejectedValueOnce(fail("ER_CON_COUNT_ERROR"))
      .mockResolvedValue("connection");
    const lines: string[] = [];
    await expect(connectWithTries(open, { tries: 8, pauseMs: 1 }, (line: string) => lines.push(line))).resolves.toBe("connection");
    expect(open).toHaveBeenCalledTimes(4);
    expect(lines).toEqual([
      "Connecting to the database failed (ETIMEDOUT), try 1 of 8.",
      "Connecting to the database failed (ECONNREFUSED), try 2 of 8.",
      "Connecting to the database failed (ER_CON_COUNT_ERROR), try 3 of 8.",
    ]);
  });

  it("gives up after its tries, with the last failure", async () => {
    const open = vi.fn(async () => Promise.reject(fail("ETIMEDOUT")));
    await expect(connectWithTries(open, { tries: 3, pauseMs: 1 }, () => {})).rejects.toMatchObject({ code: "ETIMEDOUT" });
    expect(open).toHaveBeenCalledTimes(3);
  });

  it("doesn't ask twice with a wrong password, and never writes who or where", async () => {
    const open = vi.fn(async () => Promise.reject(fail("ER_ACCESS_DENIED_ERROR")));
    const lines: string[] = [];
    await expect(connectWithTries(open, { tries: 8, pauseMs: 1 }, (line: string) => lines.push(line))).rejects.toThrow();
    expect(open).toHaveBeenCalledTimes(1);
    expect(lines.join()).not.toMatch(/user|host/);
  });

  it("is what scripts/migrate.mjs opens: a server that drops the first connects is asked again", async () => {
    const sockets: Socket[] = [];
    const server = createServer((socket) => {
      sockets.push(socket);
      socket.on("error", () => {});
      if (sockets.length < 3) socket.destroy();
    });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const { port } = server.address() as AddressInfo;
    const child = spawn(process.execPath, ["scripts/migrate.mjs"], {
      env: { ...process.env, DATABASE_URL: `mysql://y:y@127.0.0.1:${port}/y`, DATABASE_SSL: "disabled", DATABASE_CA: "" },
    });
    let said = "";
    child.stderr.on("data", (part: Buffer) => (said += part.toString()));
    try {
      await vi.waitFor(() => expect(sockets.length).toBe(3), { timeout: 20_000, interval: 100 });
      expect(said).toContain("try 1 of 8.");
      expect(said).toContain("try 2 of 8.");
    } finally {
      child.kill();
      for (const socket of sockets) socket.destroy();
      server.close();
    }
  }, 30_000);
});
