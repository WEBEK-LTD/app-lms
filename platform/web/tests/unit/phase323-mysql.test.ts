import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { createPool, MysqlStore } from "@/lib/data/mysql";
import type { App, License, PlanPayment, YallappSubscription } from "@/lib/data/types";
import type { Plan } from "@/lib/plans";

/**
 * 323 On MySQL or MariaDB: what an account's first app takes of what was paid
 * and given before it. A Studio plan is the first Studio project's, a regular
 * one the first regular app's, whichever is made first. Runs only with
 * YALLAPP_TEST_DATABASE_URL (a database with the migrations applied).
 */
const url = process.env.YALLAPP_TEST_DATABASE_URL;
const NOW = new Date("2026-12-31T09:00:00.000Z");

describe.skipIf(!url)("323 the plan that waits for the first app, on MySQL", () => {
  const pool = createPool({ url: url!, ssl: "disabled" });
  const store = new MysqlStore(pool);
  afterAll(async () => {
    await pool.end();
  });

  const newClient = async () => (await registerClient(store, { name: "Nour", email: `nour-${randomUUID()}@mysql.test`, whatsapp: "+905446731942", siteUrl: "", password: null }, NOW)).client.id;
  const app = (clientId: string, section?: "studio"): App => ({ ...newApp(clientId, null, NOW, "store"), appName: "Morning Garden", ...(section ? { section } : {}) });

  /** A plan paid before any app: its license, its payment and what renews it. */
  async function paid(clientId: string, plan: Plan, options: { license?: boolean; status?: PlanPayment["status"]; undeliveredSince?: Date } = {}) {
    const licenseId = randomUUID();
    if (options.license !== false) {
      const license: License = {
        id: licenseId, clientId, appId: null, plan, expiresAt: new Date("2027-12-31T09:00:00.000Z"), keyHash: randomUUID().replace(/-/g, "").padEnd(64, "0"), keyEncrypted: "sealed", keyLast4: "ABCD", createdAt: NOW, updatedAt: NOW,
      };
      await store.createLicense(license);
    }
    const payment: PlanPayment = {
      id: randomUUID(), clientId, appId: null, plan, months: 12, amountCents: 99900, currency: "USD", status: options.status ?? "paid", tokenHash: randomUUID().replace(/-/g, "").padEnd(64, "0"), paymentId: null, createdAt: NOW,
      paidAt: options.status === "pending" ? null : NOW, ...(options.undeliveredSince ? { undeliveredSince: options.undeliveredSince } : {}),
    };
    await store.createPlanPayment(payment);
    const subscription: YallappSubscription = {
      id: randomUUID(), clientId, appId: null, provider: "stripe", providerRef: `sub_${randomUUID()}`, customerRef: "cus_1", firstPaymentId: payment.id, purpose: "plan", plan, appAddonId: null, months: 12, amountCents: 99900,
      currency: "USD", status: "active", cancelAtPeriodEnd: false, currentPeriodEnd: null, failedAt: null, failedRef: null, payUrl: null, createdAt: NOW, updatedAt: NOW,
    };
    await store.createYallappSubscription(subscription);
    return { licenseId, paymentId: payment.id, subscriptionId: subscription.id };
  }
  const whose = async (clientId: string, row: { paymentId: string; subscriptionId: string }) => ({
    payment: (await store.listPlanPayments({ clientId, limit: 20 })).find((p) => p.id === row.paymentId)?.appId ?? null,
    renews: (await store.listYallappSubscriptions({ clientId, limit: 20 })).find((s) => s.id === row.subscriptionId)?.appId ?? null,
  });

  it("a Studio plan and a regular one wait side by side, each for its own first app", async () => {
    const id = await newClient();
    // One license without an app is kept an account: the regular plan's here, the Studio plan's payment waiting to be delivered.
    const regular = await paid(id, "growth");
    const studio = await paid(id, "studio_1", { license: false, status: "pending" });
    const project = app(id, "studio");
    await store.createApp(project);
    expect(await store.getLicenseForApp(id, project.id)).toBeNull();
    expect(await whose(id, studio)).toEqual({ payment: project.id, renews: project.id });
    expect(await whose(id, regular)).toEqual({ payment: null, renews: null });
    const shop = app(id);
    await store.createApp(shop);
    expect(await store.getLicenseForApp(id, shop.id)).toMatchObject({ id: regular.licenseId, plan: "growth" });
    expect(await whose(id, regular)).toEqual({ payment: shop.id, renews: shop.id });
    expect(await whose(id, studio)).toEqual({ payment: project.id, renews: project.id });
  });

  it("a Studio plan paid before the first project is that project's, and the second takes nothing", async () => {
    const id = await newClient();
    const row = await paid(id, "studio_2");
    // A regular app made first leaves it alone.
    const shop = app(id);
    await store.createApp(shop);
    expect(await store.getLicenseForApp(id, shop.id)).toBeNull();
    const first = app(id, "studio");
    await store.createApp(first);
    expect(await store.getLicenseForApp(id, first.id)).toMatchObject({ id: row.licenseId, plan: "studio_2" });
    expect(await whose(id, row)).toEqual({ payment: first.id, renews: first.id });
    const second = app(id, "studio");
    await store.createApp(second);
    expect(await store.getLicenseForApp(id, second.id)).toBeNull();
  });

  it("a payment left by a deleted project isn't the next one's: only one still waiting is", async () => {
    const id = await newClient();
    const old = await paid(id, "studio_1", { license: false });
    const late = await paid(id, "studio_1", { license: false, undeliveredSince: NOW });
    const project = app(id, "studio");
    await store.createApp(project);
    expect((await whose(id, old)).payment).toBeNull();
    expect((await whose(id, late)).payment).toBe(project.id);
  });
});
