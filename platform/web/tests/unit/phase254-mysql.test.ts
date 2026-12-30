import { afterAll, describe, expect, it } from "vitest";
import { registerClient } from "@/lib/auth/accounts";
import type { Contract, ContractVersion } from "@/lib/contracts/types";
import { newId } from "@/lib/crypto/tokens";
import { createPool, MysqlStore } from "@/lib/data/mysql";

/** 254 Automatic contracts on MySQL or MariaDB (migration 0187): one per account (a unique key), the requests' wait, failures. Runs only with YALLAPP_TEST_DATABASE_URL. */
const url = process.env.YALLAPP_TEST_DATABASE_URL;

describe.skipIf(!url)("254 automatic contracts on MySQL", () => {
  const pool = createPool({ url: url!, ssl: "disabled" });
  const store = new MysqlStore(pool);
  afterAll(async () => {
    await pool.end();
  });
  const at = new Date("2026-12-06T10:00:00.000Z");
  const parties = { yallapp: { name: "Y", registration: "R", address: "", email: "" }, client: { company: "Acme", email: "o@acme.test" } };
  const fields = { client_company: "Acme", service: "App", service_details: "", price: "", period: "", our_duties: "", client_duties: "" };

  async function account() {
    const { client } = await registerClient(store, { name: "Acme", email: `acme-${newId()}@acme.test`, whatsapp: "+201000002540", siteUrl: "https://acme.test", password: null }, at);
    return client;
  }

  function contract(clientId: string): Contract {
    return { id: newId(), number: `YC-${newId().slice(0, 6).toUpperCase()}`, clientId, companyName: "Acme", recipientEmail: "o@acme.test", lang: "en", templateId: null, status: "draft", currentVersion: 1, createdBy: "system", createdAt: at, updatedAt: at, cancelledAt: null, accountDeletedAt: null, appShownAt: null, autoClientId: clientId, note: "A note" };
  }

  function version(contractId: string): ContractVersion {
    return { id: newId(), contractId, version: 1, status: "draft", title: "T", body: "B", fields, parties, contentHash: "a".repeat(64), tokenHash: null, sentAt: null, openedAt: null, signedAt: null, createdBy: "system", createdAt: at, servicesKey: "k".repeat(64) };
  }

  it("keeps one automatic contract per account, with its note and services key", async () => {
    const client = await account();
    const c = contract(client.id);
    const v = version(c.id);
    await store.createContract(c, v);
    await expect(store.createContract(contract(client.id), version(newId()))).rejects.toThrow();
    expect(await store.getAutoContract(client.id)).toEqual(c);
    expect((await store.getContractVersion(v.id))?.servicesKey).toBe("k".repeat(64));
    expect((await store.listContracts({ clientId: client.id, auto: true })).map((x) => x.id)).toEqual([c.id]);
    expect(await store.listContracts({ clientId: client.id, auto: false })).toEqual([]);
    // 315 The first time the app showed it, and gone with the signature.
    await store.updateContract(c.id, { appShownAt: at });
    expect((await store.getContract(c.id))?.appShownAt).toEqual(at);
    await store.updateContract(c.id, { appShownAt: null });
    expect((await store.getContract(c.id))?.appShownAt).toBeNull();
    await store.updateContract(c.id, { note: null });
    expect((await store.getContract(c.id))?.note).toBeNull();
  });

  it("keeps the earlier due time of requests in a row, lists the due ones, and records failures", async () => {
    const client = await account();
    const later = new Date(at.getTime() + 10 * 60_000);
    await store.requestContractSync(client.id, later, at);
    await store.requestContractSync(client.id, new Date(at.getTime() + 20 * 60_000), at);
    expect((await store.getContractSync(client.id))?.dueAt).toEqual(later);
    expect((await store.listDueContractSyncs(at, 100)).some((s) => s.clientId === client.id)).toBe(false);
    expect((await store.listDueContractSyncs(later, 1000)).some((s) => s.clientId === client.id)).toBe(true);
    const retry = new Date(at.getTime() + 60 * 60_000);
    await store.failContractSync(client.id, "Save Yallapp's details", retry, at);
    expect(await store.getContractSync(client.id)).toMatchObject({ attempts: 1, lastError: "Save Yallapp's details", failedAt: at, dueAt: retry });
    // A new payment brings a failed one forward.
    await store.requestContractSync(client.id, at, at);
    expect((await store.getContractSync(client.id))?.dueAt).toEqual(at);
    await store.deleteContractSync(client.id);
    expect(await store.getContractSync(client.id)).toBeNull();
    // An unknown account: nothing kept, no error.
    await store.requestContractSync(newId(), at, at);
  });
});
