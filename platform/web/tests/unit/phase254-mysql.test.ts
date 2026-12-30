import { afterAll, describe, expect, it } from "vitest";
import { activateClient } from "@/lib/admin/clients";
import { registerClient } from "@/lib/auth/accounts";
import { accountsForContracts, setContractNeeded } from "@/lib/contracts/auto";
import { accountServices } from "@/lib/contracts/services";
import type { Contract, ContractVersion } from "@/lib/contracts/types";
import { newId } from "@/lib/crypto/tokens";
import { createPool, MysqlStore } from "@/lib/data/mysql";
import { KEY } from "./helpers";

/** 254 Automatic contracts on MySQL or MariaDB (migration 0187; 0221 the account's own word): one per account (a unique key), the requests' wait, failures. Runs only with YALLAPP_TEST_DATABASE_URL. */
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
    return { client };
  }

  function contract(clientId: string): Contract {
    return { id: newId(), number: `YC-${newId().slice(0, 6).toUpperCase()}`, clientId, companyName: "Acme", recipientEmail: "o@acme.test", lang: "en", templateId: null, status: "draft", currentVersion: 1, createdBy: "system", createdAt: at, updatedAt: at, cancelledAt: null, accountDeletedAt: null, appShownAt: null, autoClientId: clientId, note: "A note" };
  }

  function version(contractId: string): ContractVersion {
    return { id: newId(), contractId, version: 1, status: "draft", title: "T", body: "B", fields, parties, contentHash: "a".repeat(64), tokenHash: null, sentAt: null, openedAt: null, signedAt: null, createdBy: "system", createdAt: at, servicesKey: "k".repeat(64) };
  }

  it("keeps one automatic contract per account, with its note and services key", async () => {
    const { client } = await account();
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
    const { client } = await account();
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

  it("317.13 lists who has a plan and no contract, and frees the place of one marked not needed", async () => {
    const { client } = await account();
    const now = new Date(at.getTime() + 86_400_000);
    const listed = async () => {
      const { missing, notNeeded } = await accountsForContracts(store, now);
      const mine = (rows: { client: { id: string } }[]) => rows.some((r) => r.client.id === client.id);
      return { missing: mine(missing), notNeeded: mine(notNeeded) };
    };
    expect(await listed()).toEqual({ missing: false, notNeeded: false });
    // A plan the team gave by hand, before their first app.
    await activateClient(store, { clientId: client.id, plan: "growth", activeUntil: new Date(at.getTime() + 300 * 86_400_000), paymentNote: "Paid in cash" }, KEY, at);
    expect((await accountServices(store, client.id, now))?.apps).toMatchObject([{ appId: null, plan: "growth", givenAt: at }]);
    expect(await listed()).toEqual({ missing: true, notNeeded: false });
    const c = { ...contract(client.id), status: "sent" as const };
    await store.createContract(c, { ...version(c.id), status: "sent", sentAt: at });
    expect(await listed()).toEqual({ missing: false, notNeeded: false });

    expect(await setContractNeeded({ store, now }, client.id, false, "team@yallapp.test")).toEqual({ cancelled: [c.number] });
    expect((await store.getClientById(client.id))?.contractChoice).toBe("not_needed");
    expect(await store.getContract(c.id)).toMatchObject({ status: "cancelled", autoClientId: null, clientId: client.id });
    expect(await store.getAutoContract(client.id)).toBeNull();
    expect(await accountServices(store, client.id, now)).toBeNull();
    expect(await listed()).toEqual({ missing: false, notNeeded: true });

    await setContractNeeded({ store, now }, client.id, true, "team@yallapp.test");
    expect((await store.getClientById(client.id))?.contractChoice).toBeNull();
    expect(await listed()).toEqual({ missing: true, notNeeded: false });
    const again = contract(client.id);
    await store.createContract(again, version(again.id));
    expect((await store.getAutoContract(client.id))?.id).toBe(again.id);
  });
});
