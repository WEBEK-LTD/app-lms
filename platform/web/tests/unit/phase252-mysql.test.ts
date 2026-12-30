import { afterAll, describe, expect, it } from "vitest";
import { registerClient } from "@/lib/auth/accounts";
import type { Contract, ContractSignature, ContractVersion } from "@/lib/contracts/types";
import { newId } from "@/lib/crypto/tokens";
import { createPool, MysqlStore } from "@/lib/data/mysql";

/** 252 Contracts on MySQL or MariaDB (migration 0185): versions locked once sent, one signature per version, codes used once. Runs only with YALLAPP_TEST_DATABASE_URL (a database with the migrations applied). */
const url = process.env.YALLAPP_TEST_DATABASE_URL;

describe.skipIf(!url)("252 contracts on MySQL", () => {
  const pool = createPool({ url: url!, ssl: "disabled" });
  const store = new MysqlStore(pool);
  afterAll(async () => {
    await pool.end();
  });
  const at = new Date("2026-12-05T10:00:00.000Z");
  const parties = { yallapp: { name: "Yallapp Test", registration: "R-1", address: "Cairo", email: "c@yallapp.test" }, client: { company: "Acme", email: "owner@acme.test" } };
  const fields = { client_company: "Acme", service: "App", service_details: "", price: "$1", period: "1 year", our_duties: "", client_duties: "" };

  function contract(clientId: string | null): Contract {
    return { id: newId(), number: `YC-${newId().slice(0, 6).toUpperCase()}`, clientId, companyName: "Acme", recipientEmail: `owner-${newId()}@acme.test`, lang: "ar", templateId: null, status: "draft", currentVersion: 1, createdBy: "a", createdAt: at, updatedAt: at, cancelledAt: null, accountDeletedAt: null, appShownAt: null, autoClientId: null, note: null };
  }

  function version(contractId: string, n: number, status: ContractVersion["status"] = "draft"): ContractVersion {
    return { id: newId(), contractId, version: n, status, title: "عقد", body: "## ١\n- نص", fields, parties, contentHash: "a".repeat(64), tokenHash: null, sentAt: null, openedAt: null, signedAt: null, createdBy: "a", createdAt: at, servicesKey: null };
  }

  it("keeps a contract and its versions, locks the words once sent, and filters the list", async () => {
    const { client } = await registerClient(store, { name: "Acme", email: `acme-${newId()}@acme.test`, whatsapp: "+201000002520", siteUrl: "https://acme.test", password: null }, at);
    const c = contract(client.id);
    const v1 = version(c.id, 1);
    await store.createContract(c, v1);
    expect(await store.getContract(c.id)).toEqual(c);
    expect(await store.listContractVersions(c.id)).toEqual([v1]);
    expect(await store.updateDraftContractVersion(v1.id, { title: "عقد ٢", body: v1.body, fields, parties, contentHash: "b".repeat(64) })).toBe(true);
    const token = newId().replace(/-/g, "") + "x".repeat(32);
    expect(await store.moveContractVersion(v1.id, ["draft"], { status: "sent", tokenHash: token.slice(0, 64), sentAt: at })).toBe(true);
    expect(await store.moveContractVersion(v1.id, ["draft"], { status: "sent" })).toBe(false);
    expect(await store.updateDraftContractVersion(v1.id, { title: "x", body: "x", fields, parties, contentHash: "c".repeat(64) })).toBe(false);
    const sent = (await store.getContractVersionByToken(token.slice(0, 64)))!;
    expect(sent).toMatchObject({ id: v1.id, status: "sent", title: "عقد ٢", contentHash: "b".repeat(64), parties, fields });
    expect(await store.createContractVersion(version(c.id, 1))).toBe(false);
    await store.updateContract(c.id, { status: "sent", updatedAt: at });
    expect((await store.listContracts({ clientId: client.id, statuses: ["sent", "opened"] })).map((x) => x.id)).toEqual([c.id]);
    expect((await store.listContracts({ email: c.recipientEmail.toUpperCase() })).map((x) => x.id)).toEqual([c.id]);
    expect(await store.listContracts({ clientId: client.id, statuses: ["signed"] })).toEqual([]);
  });

  it("signs a version once, and uses a code once", async () => {
    const c = contract(null);
    const v1 = { ...version(c.id, 1, "sent"), sentAt: at };
    await store.createContract(c, v1);
    const codeId = newId();
    await store.createContractCode({ id: codeId, versionId: v1.id, email: c.recipientEmail, codeHash: "h", expiresAt: new Date(at.getTime() + 600_000), attempts: 0, verifiedAt: null, proofHash: null, usedAt: null, createdAt: at });
    expect(await store.addContractCodeAttempt(codeId)).toBe(1);
    expect(await store.addContractCodeAttempt(codeId)).toBe(2);
    expect(await store.useContractCode(codeId, at)).toBe(false);
    expect(await store.verifyContractCode(codeId, "p".repeat(64), at)).toBe(true);
    expect(await store.verifyContractCode(codeId, "q".repeat(64), at)).toBe(false);
    expect((await store.latestContractCode(v1.id))?.proofHash).toBe("p".repeat(64));
    expect(await store.useContractCode(codeId, at)).toBe(true);
    expect(await store.useContractCode(codeId, at)).toBe(false);

    const signature: ContractSignature = { id: newId(), contractId: c.id, versionId: v1.id, signerName: "منى عادل", signerTitle: "المالكة", signerEmail: c.recipientEmail, method: "touch", typedText: null, image: `data:image/png;base64,${"A".repeat(200_000)}`, contentHash: v1.contentHash, codeId, emailVerifiedAt: at, ip: "203.0.113.7", userAgent: "Test", signedAt: at };
    const [first, second] = await Promise.all([store.signContractVersion(signature, "signed"), store.signContractVersion({ ...signature, id: newId() }, "signed")]);
    expect([first, second].filter(Boolean)).toHaveLength(1);
    expect(await store.getContractSignature(v1.id)).toEqual(signature);
    expect((await store.getContract(c.id))?.status).toBe("signed");
    expect((await store.getContractVersion(v1.id))?.status).toBe("signed");
    expect(await store.moveContractVersion(v1.id, ["sent", "opened", "draft"], { status: "superseded" })).toBe(false);
    await store.addContractEvent({ id: newId(), contractId: c.id, version: 1, kind: "signed", actor: "signer", ip: "203.0.113.7", userAgent: "Test", note: null, createdAt: at });
    expect((await store.listContractEvents(c.id)).map((e) => e.kind)).toEqual(["signed"]);
    expect((await store.listContractSignatures(c.id)).map((s) => s.id)).toEqual([signature.id]);
  });

  it("marks an account's contracts when it is deleted, and deletes them with everything theirs after the keeping time", async () => {
    const { client } = await registerClient(store, { name: "Acme", email: `acme-${newId()}@acme.test`, whatsapp: "+201000002520", siteUrl: "https://acme.test", password: null }, at);
    const c = contract(client.id);
    const v1 = { ...version(c.id, 1, "sent"), sentAt: at };
    await store.createContract(c, v1);
    await store.addContractEvent({ id: newId(), contractId: c.id, version: 1, kind: "sent", actor: "a", ip: null, userAgent: null, note: null, createdAt: at });
    expect(await store.markContractsAccountDeleted(client.id, at)).toEqual([c.id]);
    expect(await store.markContractsAccountDeleted(client.id, at)).toEqual([]);
    expect((await store.getContract(c.id))?.accountDeletedAt).toEqual(at);
    expect(await store.deleteContractsOfDeletedAccounts(at)).toBe(0);
    expect(await store.deleteContractsOfDeletedAccounts(new Date(at.getTime() + 1))).toBeGreaterThanOrEqual(1);
    expect(await store.getContract(c.id)).toBeNull();
    expect(await store.getContractVersion(v1.id)).toBeNull();
    expect(await store.listContractEvents(c.id)).toEqual([]);
  });

  it("keeps templates by family, language and version", async () => {
    const family = `f${newId().slice(0, 8)}`;
    const t = { id: newId(), family, lang: "tr" as const, version: 1, name: "Hizmet sözleşmesi", title: "Hizmet sözleşmesi", body: "## 1\n- {{service}}", review: "draft" as const, createdBy: "system", createdAt: at };
    expect(await store.createContractTemplate(t)).toBe(true);
    expect(await store.createContractTemplate({ ...t, id: newId() })).toBe(false);
    await store.setContractTemplateReview(t.id, "reviewed");
    expect(await store.getContractTemplate(t.id)).toEqual({ ...t, review: "reviewed" });
  });
});
