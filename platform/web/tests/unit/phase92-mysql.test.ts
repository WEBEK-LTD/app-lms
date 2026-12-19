import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { registerClient } from "@/lib/auth/accounts";
import { addAgencyClient, endAgency } from "@/lib/agencies/service";
import { createPool, MysqlStore } from "@/lib/data/mysql";

/**
 * 92 Agencies on MySQL or MariaDB (migration 0198): one agency per account,
 * its clients, the patch and an agency that ends; deleting the agency's
 * account leaves its clients as Yallapp's own.
 * Runs only with YALLAPP_TEST_DATABASE_URL (a database with the migrations applied).
 */
const url = process.env.YALLAPP_TEST_DATABASE_URL;
const NOW = new Date("2026-12-19T09:00:00.000Z");

describe.skipIf(!url)("92 agencies on MySQL", () => {
  const pool = createPool({ url: url!, ssl: "disabled" });
  const store = new MysqlStore(pool);
  afterAll(async () => {
    await pool.end();
  });

  const account = (name: string) => registerClient(store, { name, email: `${name.toLowerCase()}-${randomUUID()}@mysql.test`, whatsapp: "+201001234567", siteUrl: "", password: null }, NOW);

  it("keeps one agency per account, its clients and its end", async () => {
    const { client: own } = await account("Studio");
    const agency = (await store.createAgency({ clientId: own.id, name: "Nile Studio", status: "active", tier: "tier_1", discountBp: null, noContact: false }, NOW))!;
    expect(agency).toMatchObject({ clientId: own.id, status: "active", discountBp: null, noContact: false, endedAt: null });
    expect(await store.createAgency({ clientId: own.id, name: "Again", status: "active", tier: "tier_1", discountBp: null, noContact: false }, NOW)).toBeNull();
    expect(await store.getAgencyByClient(own.id)).toEqual(agency);
    expect((await store.listAgencies()).some((a) => a.id === agency.id)).toBe(true);

    await store.updateAgency(agency.id, { tier: "tier_3", discountBp: 2250, noContact: true }, NOW);
    expect(await store.getAgency(agency.id)).toMatchObject({ tier: "tier_3", discountBp: 2250, noContact: true });

    const { client: a } = await addAgencyClient(store, agency, { name: "A", email: `a-${randomUUID()}@mysql.test`, whatsapp: "+201001234568", siteUrl: "" }, NOW);
    const { client: b } = await addAgencyClient(store, agency, { name: "B", email: `b-${randomUUID()}@mysql.test`, whatsapp: "+201001234569", siteUrl: "" }, NOW);
    expect((await store.getClientById(a.id))?.agencyId).toBe(agency.id);
    expect((await store.listAgencyClients(agency.id)).map((c) => c.id).sort()).toEqual([a.id, b.id].sort());

    const later = new Date(NOW.getTime() + 86_400_000);
    expect((await endAgency(store, agency, later)).map((c) => c.id).sort()).toEqual([a.id, b.id].sort());
    expect(await store.listAgencyClients(agency.id)).toEqual([]);
    expect(await store.getAgency(agency.id)).toMatchObject({ status: "ended", endedAt: later });
  });

  it("leaves the clients as Yallapp's own when the agency's account is deleted", async () => {
    const { client: own } = await account("Gone");
    const agency = (await store.createAgency({ clientId: own.id, name: "Gone Studio", status: "active", tier: "tier_1", discountBp: null, noContact: false }, NOW))!;
    const { client } = await addAgencyClient(store, agency, { name: "C", email: `c-${randomUUID()}@mysql.test`, whatsapp: "+201001234570", siteUrl: "" }, NOW);
    await pool.query("DELETE FROM clients WHERE id = ?", [own.id]);
    expect(await store.getAgency(agency.id)).toBeNull();
    expect((await store.getClientById(client.id))?.agencyId).toBeNull();
  });
});
