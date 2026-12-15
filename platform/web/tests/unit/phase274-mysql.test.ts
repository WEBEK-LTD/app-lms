import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { mysqlCommunityStore } from "@/lib/community/store/mysql";
import { createPool, MysqlStore, retryingPool } from "@/lib/data/mysql";
import type { App } from "@/lib/data/types";

/**
 * 274 The batch reads of the scheduled jobs, and the Community's store on
 * Yallapp's pool, on MySQL or MariaDB. Runs only with
 * YALLAPP_TEST_DATABASE_URL (a database with the migrations applied).
 */
const url = process.env.YALLAPP_TEST_DATABASE_URL;
const NOW = new Date("2026-12-15T06:10:00.000Z");

describe.skipIf(!url)("274 on MySQL", () => {
  const pool = createPool({ url: url!, ssl: "disabled" });
  const store = new MysqlStore(pool);
  afterAll(async () => {
    await pool.end();
  });

  async function account(): Promise<{ clientId: string; app: App }> {
    const user = await store.createUser({ email: `jobs-${randomUUID()}@yallapp.test`, name: "Jobs", passwordHash: null, now: NOW });
    const client = await store.createClient({ userId: user.id, whatsapp: "+905321234567", siteUrl: "", now: NOW });
    const app: App = { ...newApp(client.id, null, NOW, "lms"), androidPackage: `com.jobs${randomUUID().slice(0, 8)}.app`, playSigningSha256: "AA:".repeat(31) + "AA", reviewPrompt: false };
    await store.createApp(app);
    return { clientId: client.id, app };
  }

  it("listClientsByIds reads the clients asked for, once each", async () => {
    const a = await account();
    const b = await account();
    const found = await store.listClientsByIds([a.clientId, b.clientId, a.clientId, "missing"]);
    expect(found.map((c) => c.id).sort()).toEqual([a.clientId, b.clientId].sort());
    expect(await store.listClientsByIds([])).toEqual([]);
  });

  it("crashSessionTotalsByApp adds up each app's runs since a day, as crashSessionTotals does app by app", async () => {
    const a = await account();
    const b = await account();
    await store.recordCrashReports(a.app.id, [], { day: "2026-12-14", sessions: 50, crashed: 2 });
    await store.recordCrashReports(a.app.id, [], { day: "2026-12-15", sessions: 100, crashed: 30 });
    await store.recordCrashReports(b.app.id, [], { day: "2026-12-08", sessions: 10, crashed: 1 });
    const today = await store.crashSessionTotalsByApp("2026-12-15");
    expect(today.get(a.app.id)).toEqual({ sessions: 100, crashed: 30 });
    expect(today.has(b.app.id)).toBe(false);
    const week = await store.crashSessionTotalsByApp("2026-12-08");
    expect(week.get(a.app.id)).toEqual(await store.crashSessionTotals(a.app.id, "2026-12-08"));
    expect(week.get(b.app.id)).toEqual({ sessions: 10, crashed: 1 });
  });

  it("the Community's store works on Yallapp's pool through retryingPool, with Yallapp's store on the same connection", async () => {
    const community = mysqlCommunityStore(retryingPool(pool), `t274-${randomUUID().slice(0, 8)}`);
    const [question, client] = await Promise.all([community.qa.getQuestion("how-do-i-sell-paid-courses-in-my-app-2"), store.getClientById("missing")]);
    expect(question).toBeNull();
    expect(client).toBeNull();
  });
});
