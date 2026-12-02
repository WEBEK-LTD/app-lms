import { afterAll, describe, expect, it } from "vitest";
import { registerClient } from "@/lib/auth/accounts";
import { newId, sha256Hex } from "@/lib/crypto/tokens";
import { createPool, MysqlStore } from "@/lib/data/mysql";
import type { PlanPayment } from "@/lib/data/types";
import type { YallaCode, YallaEntitlement } from "@/lib/yalla/types";

/** 238 Yalla LMS & theme on MySQL or MariaDB (migration 0182). Runs only with YALLAPP_TEST_DATABASE_URL (a database with the migrations applied). */
const url = process.env.YALLAPP_TEST_DATABASE_URL;

describe.skipIf(!url)("238 Yalla LMS & theme on MySQL", () => {
  const pool = createPool({ url: url!, ssl: "disabled" });
  const store = new MysqlStore(pool);
  afterAll(async () => {
    await pool.end();
  });
  const at = new Date("2026-12-02T10:00:00Z");

  async function account() {
    const { client } = await registerClient(store, { name: "Delta Academy", email: `delta-${newId()}@academy.test`, whatsapp: "+201000002380", siteUrl: "https://academy.test", password: null }, at);
    return client;
  }

  function code(clientId: string, hash = sha256Hex(newId())): YallaCode {
    return { id: newId(), clientId, codeHash: hash, codeEncrypted: "v2.x.y.z.w", codeLast4: "4MNB", siteUrl: null, siteBoundAt: null, releases: [], status: "active", createdAt: at, updatedAt: at };
  }

  it("keeps one code per account and per hash, binds one site at a time, and reads its releases back as dates", async () => {
    const client = await account();
    const first = code(client.id);
    expect(await store.createYallaCode(first)).toBe(true);
    expect(await store.createYallaCode(code(client.id))).toBe(false);
    expect(await store.createYallaCode(code((await account()).id, first.codeHash))).toBe(false);
    expect((await store.getYallaCodeByHash(first.codeHash))?.id).toBe(first.id);
    expect((await store.getYallaCode(first.id))?.clientId).toBe(client.id);
    expect(await store.getYallaCode(newId())).toBeNull();
    // The first activation binds; a second one from another site doesn't.
    expect(await store.updateYallaCode(first.id, { siteUrl: "academy.test", siteBoundAt: at, updatedAt: at }, null)).toBe(true);
    expect(await store.updateYallaCode(first.id, { siteUrl: "other.test", siteBoundAt: at, updatedAt: at }, null)).toBe(false);
    const releases = [new Date("2026-12-01T09:00:00Z"), new Date("2026-11-20T09:00:00Z")];
    expect(await store.updateYallaCode(first.id, { siteUrl: null, siteBoundAt: null, releases, updatedAt: at }, "academy.test")).toBe(true);
    const back = (await store.getYallaCodeOfClient(client.id))!;
    expect(back).toMatchObject({ siteUrl: null, status: "active" });
    expect(back.releases.map((d) => d.toISOString())).toEqual(releases.map((d) => d.toISOString()));
    expect((await store.listYallaCodes({ limit: 1000 })).some((c) => c.id === first.id)).toBe(true);
  });

  it("binds a code to one of two sites when both bind it at once (WHERE site_url IS NULL)", async () => {
    const c = code((await account()).id);
    await store.createYallaCode(c);
    const sites = ["first.test", "second.test", "third.test"];
    const won = await Promise.all(sites.map((site) => store.updateYallaCode(c.id, { siteUrl: site, siteBoundAt: at, updatedAt: at }, null)));
    expect(won.filter(Boolean)).toHaveLength(1);
    expect((await store.getYallaCodeByHash(c.codeHash))?.siteUrl).toBe(sites[won.indexOf(true)]);
  });

  it("keeps one row per account and product, and lists the renewing ones ending soon", async () => {
    const client = await account();
    const row = (until: Date, renew = true): YallaEntitlement => ({ id: newId(), clientId: client.id, product: "yalla_lms", activeUntil: until, boughtAs: "single", source: "purchase", renew, lastPaymentId: null, grantedBy: null, remindedFor: null, createdAt: at, updatedAt: at });
    await store.saveYallaEntitlement(row(new Date("2027-12-02T23:59:59Z")));
    await store.saveYallaEntitlement(row(new Date("2026-12-06T23:59:59Z")));
    const rows = await store.listYallaEntitlements({ clientId: client.id });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ product: "yalla_lms", renew: true });
    expect(rows[0]!.activeUntil.toISOString()).toBe("2026-12-06T23:59:59.000Z");
    const soon = await store.listYallaEntitlements({ endingBefore: new Date("2026-12-09T00:00:00Z"), limit: 5000 });
    expect(soon.some((e) => e.clientId === client.id)).toBe(true);
    await store.saveYallaEntitlement({ ...rows[0]!, renew: false });
    expect((await store.listYallaEntitlements({ endingBefore: new Date("2026-12-09T00:00:00Z"), limit: 5000 })).some((e) => e.clientId === client.id)).toBe(false);
  });

  it("saves a payment without a plan, with what it buys", async () => {
    const client = await account();
    const token = sha256Hex(newId());
    const payment: PlanPayment = { id: newId(), clientId: client.id, appId: null, plan: null, months: 12, amountCents: 2000000, currency: "EGP", status: "pending", tokenHash: token, paymentId: null, createdAt: at, paidAt: null, paymentProvider: "kashier", providerRef: "sess1", purpose: "yalla", yalla: { item: "bundle", listUsdCents: 40000, discountPercent: 0 } };
    await store.createPlanPayment(payment);
    expect(await store.getPlanPaymentByToken(token)).toMatchObject({ plan: null, purpose: "yalla", yalla: { item: "bundle", listUsdCents: 40000 } });
    expect(await store.payPlanPayment(payment.id, "TX-1", at)).toBe(true);
    expect(await store.payPlanPayment(payment.id, "TX-1", at)).toBe(false);
  });
});
