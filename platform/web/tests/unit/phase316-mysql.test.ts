import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { createPool, MysqlStore } from "@/lib/data/mysql";
import type { FileRequest } from "@/lib/data/types";

/** 316 The requests for a file on MySQL or MariaDB (with YALLAPP_TEST_DATABASE_URL, migrated). */
const url = process.env.YALLAPP_TEST_DATABASE_URL;
const NOW = new Date("2026-12-30T06:10:00.000Z");

describe.skipIf(!url)("316 file requests on MySQL", () => {
  const pool = createPool({ url: url!, ssl: "disabled" });
  const store = new MysqlStore(pool);
  afterAll(async () => {
    await pool.end();
  });

  it("keeps one waiting request per file, its answer once, and its downloads", async () => {
    const user = await store.createUser({ email: `files-${randomUUID()}@yallapp.test`, name: "Files", passwordHash: null, now: NOW });
    const client = await store.createClient({ userId: user.id, whatsapp: "+905321234567", siteUrl: "", now: NOW });
    const app = newApp(client.id, null, NOW, "lms");
    await store.createApp(app);
    const request = (patch: Partial<FileRequest> = {}): FileRequest => ({
      id: randomUUID(),
      clientId: client.id,
      appId: app.id,
      variant: "app",
      kind: "keystore",
      status: "pending",
      note: "للمحاسب ☕",
      askedBy: user.email,
      askedName: "Files",
      lang: "ar",
      askedAt: NOW,
      answeredAt: null,
      answeredBy: null,
      answer: null,
      openUntil: null,
      downloadedAt: null,
      downloads: 0,
      ...patch,
    });
    const first = request();
    const before = await store.countFileRequests("pending");
    expect(await store.createFileRequest(first)).toBe(true);
    expect(await store.getFileRequest(first.id)).toEqual(first);
    // One waits: a second of the same file isn't kept; another file is.
    expect(await store.createFileRequest(request())).toBe(false);
    const other = request({ kind: "ipa", variant: "staff", note: null, askedAt: new Date(NOW.getTime() + 60_000) });
    expect(await store.createFileRequest(other)).toBe(true);
    expect(await store.countFileRequests("pending")).toBe(before + 2);
    expect((await store.listAppFileRequests(app.id, 50)).map((r) => r.id)).toEqual([other.id, first.id]);

    const answer = { status: "approved" as const, answeredAt: NOW, answeredBy: "admin@yallapp.test", answer: "Keep it safe.", openUntil: new Date("2027-01-06T06:10:00.000Z") };
    expect(await store.answerFileRequest(first.id, answer)).toBe(true);
    expect(await store.answerFileRequest(first.id, { ...answer, status: "rejected" })).toBe(false);
    await store.countFileRequestDownload(first.id, NOW);
    await store.countFileRequestDownload(first.id, NOW);
    expect(await store.getFileRequest(first.id)).toEqual({ ...first, ...answer, downloads: 2, downloadedAt: NOW });
    // Answered: the file can be asked for again.
    expect(await store.createFileRequest(request())).toBe(true);
    expect((await store.listFileRequests(["approved"], 200)).map((r) => r.id)).toContain(first.id);
    expect((await store.listFileRequests([], 200)).filter((r) => r.appId === app.id)).toHaveLength(3);
    expect(await store.getFileRequest("missing")).toBeNull();
  });
});
