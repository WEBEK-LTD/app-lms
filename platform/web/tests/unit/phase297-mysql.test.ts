import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { registerClient } from "@/lib/auth/accounts";
import { newApp } from "@/lib/app/setup";
import { createPool, MysqlStore } from "@/lib/data/mysql";
import { audienceRecipients } from "@/lib/announcements";
import { cleanAudience, resolveAudience } from "@/lib/mailing/audience";

/**
 * 297.1 The list of accounts on MySQL or MariaDB goes on past its first
 * round: an account older than the newest 500 got no announcement and no
 * campaign, and the admin's search didn't find it.
 * Runs only with YALLAPP_TEST_DATABASE_URL (a database with the migrations applied).
 */
const url = process.env.YALLAPP_TEST_DATABASE_URL;
const NOW = new Date("2026-12-24T19:00:00.000Z");
const HOUR = 3_600_000;

describe.skipIf(!url)("297.1 every account, however many there are", () => {
  const pool = createPool({ url: url!, ssl: "disabled" });
  const store = new MysqlStore(pool);
  // Two at a time instead of 500.
  const rounds = new MysqlStore(pool, 2);
  const mark = `Rounds ${randomUUID().slice(0, 8)}`;
  const made: { id: string; email: string; at: Date }[] = [];
  afterAll(async () => {
    await pool.end();
  });

  it("makes seven accounts, three of them in the same moment", async () => {
    for (const hours of [0, 1, 2, 2, 2, 3, 4]) {
      const at = new Date(NOW.getTime() - hours * HOUR);
      const email = `rounds-${randomUUID()}@mysql.test`;
      const { client } = await registerClient(store, { name: `${mark} ${hours}`, email, whatsapp: "+201001234567", siteUrl: "", password: null }, at);
      made.push({ id: client.id, email, at });
    }
    // The oldest has an app.
    await store.createApp(newApp(made.at(-1)!.id, null, NOW, "store"));
    expect(new Set(made.map((m) => m.id)).size).toBe(7);
  });

  it("reads them all once, the newest first, whatever the size of a round", async () => {
    const whole = await store.listClients({ filter: "all", query: mark, now: NOW });
    const inRounds = await rounds.listClients({ filter: "all", query: mark, now: NOW });
    expect(whole).toHaveLength(7);
    expect(inRounds.map((r) => r.client.id)).toEqual(whole.map((r) => r.client.id));
    expect(inRounds.map((r) => r.client.createdAt.getTime())).toEqual([...inRounds.map((r) => r.client.createdAt.getTime())].sort((a, b) => b - a));
    expect(new Set(inRounds.map((r) => r.client.id))).toEqual(new Set(made.map((m) => m.id)));
    // A round of exactly as many as there are asks once more and finds nobody else.
    expect(await new MysqlStore(pool, 7).listClients({ filter: "all", query: mark, now: NOW })).toHaveLength(7);
    // Each account comes with its own apps.
    expect(inRounds.at(-1)!.apps.filter((a) => a.app)).toHaveLength(1);
    expect(inRounds.slice(0, -1).flatMap((r) => r.apps.filter((a) => a.app))).toHaveLength(0);
  });

  it("keeps to the state and the ids asked for", async () => {
    const state = async (s: MysqlStore, filter: "pending" | "active" | "expired") => (await s.listClients({ filter, query: mark, now: NOW })).map((r) => r.client.id);
    for (const filter of ["pending", "active", "expired"] as const) expect(await state(rounds, filter), filter).toEqual(await state(store, filter));
    const ids = [made[6]!.id, made[0]!.id, made[3]!.id];
    expect((await rounds.listClients({ filter: "all", ids, now: NOW })).map((r) => r.client.id).sort()).toEqual([...ids].sort());
    expect(await rounds.listClients({ filter: "all", ids: [], now: NOW })).toEqual([]);
  });

  it("so an announcement and a campaign reach the oldest one", async () => {
    const everyone = await audienceRecipients(rounds, { kind: "all" }, NOW);
    const emails = new Set(everyone.map((r) => r.email));
    for (const account of made) expect(emails.has(account.email), account.at.toISOString()).toBe(true);
    const campaign = await resolveAudience(rounds, cleanAudience({ people: "accounts" }), { now: NOW, baseUrl: "https://yallapp.test" });
    const people = new Set(campaign.people.map((p) => p.email));
    for (const account of made) expect(people.has(account.email), account.at.toISOString()).toBe(true);
  });
});
