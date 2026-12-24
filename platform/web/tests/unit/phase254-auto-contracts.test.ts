import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { recordBankTransfer } from "@/lib/billing/bank-transfer";
import { deletePayments, restorePayments } from "@/lib/billing/deleted-payments";
import { processContractSync, requestContractSync, requestDailyContractChecks, runDueContractSyncs, sendToCurrentSubscribers, setAutoContractNote, subscribersWithoutContract } from "@/lib/contracts/auto";
import { accountServices, servicesFields, servicesKey } from "@/lib/contracts/services";
import { CONTRACT_REFUSALS, signingView, versionIntact, type ContractDeps, type Mail } from "@/lib/contracts/service";
import { newId } from "@/lib/crypto/tokens";
import { MemoryStore } from "@/lib/data/memory";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { KEY } from "./helpers";

/**
 * 254 Automatic contracts for subscribers: made at the first paid plan from
 * the account's real services and sent at once; a new version when the
 * services change (not on a plain renewal), changes in a row making one;
 * one per account whatever retries; nothing on a deploy, the owner's button
 * for current subscribers; a failure kept for the team, never thrown.
 */

const T0 = new Date("2026-12-06T09:00:00Z");
const PARTY = { name: "Yallapp Test Company", registration: "Trade register 000000 (test)", address: "Cairo", email: "contracts@yallapp.test" };

beforeEach(() => {
  clearPlatformSettingsCache();
  process.env.CONTRACT_SYNC_DEBOUNCE_MINUTES = "10";
});
afterEach(() => {
  delete process.env.CONTRACT_SYNC_DEBOUNCE_MINUTES;
});

interface Sent {
  key: string;
  to: string;
  values: Record<string, unknown>;
  lang?: string;
}

async function setup(language: "en" | "ar" | "tr" = "en") {
  const store = new MemoryStore();
  const sent: Sent[] = [];
  const mail: Mail = async (key, to, values, options) => {
    sent.push({ key, to, values, lang: options.lang });
  };
  let now = T0;
  const deps = (): ContractDeps => ({ store, now, secret: "test-secret-0123456789abcdef", baseUrl: "https://yallapp.test", mail });
  const { client, user } = await registerClient(store, { name: "Nour Academy", email: `nour-${newId()}@academy.test`, whatsapp: "+201000002540", siteUrl: "https://academy.test", password: null }, T0);
  await store.updateUser(user.id, { language }, T0);
  const app = { ...newApp(client.id, "https://academy.test", T0), appName: "Nour App" };
  await store.createApp(app);
  const pay = (plan: "growth" | "pro" | "business", months: 1 | 12, amountCents: number, at = now) =>
    recordBankTransfer({ store, now: at, encryptionKey: KEY }, { client, app, plan, months, amountCents, currency: "USD", reference: `REF-${newId().slice(0, 6)}`, recordedBy: "admin@yallapp.test" });
  return {
    store,
    sent,
    deps,
    client,
    user,
    app,
    pay,
    at: (minutes: number) => {
      now = new Date(T0.getTime() + minutes * 60_000);
    },
    party: async () => {
      await store.setPlatformSetting("contractParty", PARTY, "a", T0);
      clearPlatformSettingsCache();
    },
  };
}

describe("254 the services read from the account", () => {
  it("lists each paid app's plan, period and price in the paid currency, its features and limits, add-ons and Yalla products; nothing without a paid plan", async () => {
    const s = await setup();
    expect(await accountServices(s.store, s.client.id, T0)).toBeNull();
    await s.pay("growth", 12, 120_000);
    const services = (await accountServices(s.store, s.client.id, T0))!;
    expect(services.apps).toEqual([expect.objectContaining({ appName: "Nour App", plan: "growth", months: 12, amountCents: 120_000, currency: "USD" })]);
    await s.store.createAppAddon({ id: newId(), clientId: s.client.id, appId: s.app.id, addonId: "extra-storage", kind: "limit", name: "Extra storage", limit: null, amount: null, feature: null, billing: "year", activeUntil: new Date(T0.getTime() + 300 * 86_400_000), status: "active", paymentId: "p1", grantedBy: null, taskStatus: null, taskNote: null, remindedFor: null, createdAt: T0, updatedAt: T0 } as never);
    const withAddon = (await accountServices(s.store, s.client.id, T0))!;
    expect(withAddon.addons.map((a) => a.name)).toEqual(["Extra storage"]);
    const fields = await servicesFields(s.store, withAddon, "Priority onboarding call");
    expect(fields.client_company).toBe("Nour Academy");
    expect(fields.service_details).toContain("Nour App: the Growth plan");
    expect(fields.service_details).toMatch(/Nour App includes: Android app, .*Push notifications/);
    expect(fields.service_details).toContain("Add-on for Nour App: Extra storage");
    expect(fields.service_details).toContain("Note: Priority onboarding call");
    expect(fields.price).toBe("Nour App: $1,200 for 12 months");
    expect(fields.period).toMatch(/^Nour App: 12 months, until \d{4}-\d{2}-\d{2}$/);
  });

  it("changes its key on a plan, a period or an add-on, not on a renewal", async () => {
    const s = await setup();
    await s.pay("growth", 12, 120_000);
    const first = servicesKey((await accountServices(s.store, s.client.id, T0))!);
    await s.pay("growth", 12, 120_000);
    expect(servicesKey((await accountServices(s.store, s.client.id, T0))!)).toBe(first);
    await s.pay("pro", 12, 240_000);
    expect(servicesKey((await accountServices(s.store, s.client.id, T0))!)).not.toBe(first);
  });

  it("writes them in the owner's language", async () => {
    const s = await setup("ar");
    await s.pay("growth", 12, 120_000);
    const fields = await servicesFields(s.store, (await accountServices(s.store, s.client.id, T0))!, null);
    expect(fields.service).toBe("اشتراك Yallapp");
    expect(fields.service_details).toContain("Nour App: باقة");
    expect(fields.period).toContain("12 شهر");
  });
});

describe("254 the automatic contract", () => {
  it("is made and sent at the first paid plan, after the short wait, once whatever retries", async () => {
    const s = await setup();
    await s.party();
    await s.pay("growth", 12, 120_000);
    await requestContractSync(s.deps(), s.client.id);
    await requestContractSync(s.deps(), s.client.id);
    // Not before the wait is over.
    expect(await runDueContractSyncs(s.deps())).toMatchObject({ created: 0 });
    expect(await s.store.getAutoContract(s.client.id)).toBeNull();
    s.at(10);
    expect(await runDueContractSyncs(s.deps())).toMatchObject({ created: 1 });
    const contract = (await s.store.getAutoContract(s.client.id))!;
    expect(contract).toMatchObject({ status: "sent", recipientEmail: s.user.email.toLowerCase(), companyName: "Nour Academy", clientId: s.client.id });
    const [v1] = await s.store.listContractVersions(contract.id);
    expect(v1!.body).toContain("Nour App: the Growth plan");
    expect(v1!.servicesKey).toBe(servicesKey((await accountServices(s.store, s.client.id, T0))!));
    expect(versionIntact(contract, v1!)).toBe(true);
    expect(s.sent.filter((m) => m.key === "contract_sent")).toHaveLength(1);
    // A webhook's retry, and its redirect, make nothing more.
    await s.store.requestContractSync(s.client.id, T0, T0);
    expect(await processContractSync(s.deps(), s.client.id)).toBe("unchanged");
    expect(await s.store.listContracts({ clientId: s.client.id })).toHaveLength(1);
    expect(s.sent.filter((m) => m.key === "contract_sent")).toHaveLength(1);
  });

  it("makes one new version for changes in a row, none on a renewal, and the signed one stays", async () => {
    process.env.CONTRACT_SYNC_DEBOUNCE_MINUTES = "0";
    const s = await setup();
    await s.party();
    await s.pay("growth", 12, 120_000);
    await requestContractSync(s.deps(), s.client.id);
    const contract = (await s.store.getAutoContract(s.client.id))!;
    // A renewal: the same plan and period.
    await s.pay("growth", 12, 120_000);
    await requestContractSync(s.deps(), s.client.id);
    expect(await s.store.listContractVersions(contract.id)).toHaveLength(1);
    // An upgrade and a period change in a row, within the wait: one version.
    process.env.CONTRACT_SYNC_DEBOUNCE_MINUTES = "10";
    await s.pay("pro", 12, 240_000);
    await requestContractSync(s.deps(), s.client.id);
    s.at(3);
    await s.pay("pro", 1, 25_000);
    await requestContractSync(s.deps(), s.client.id);
    s.at(10);
    expect(await runDueContractSyncs(s.deps())).toMatchObject({ new_version: 1 });
    const versions = await s.store.listContractVersions(contract.id);
    expect(versions.map((v) => [v.version, v.status])).toEqual([
      [1, "superseded"],
      [2, "sent"],
    ]);
    expect(versions[1]!.body).toContain("the Pro plan");
    expect(versions[1]!.body).toContain("1 month");
    expect((await s.store.getAutoContract(s.client.id))!.status).toBe("sent");
  });

  it("291.12 stays as it is when our team deletes a payment from its lists, and when it brings it back", async () => {
    const s = await setup();
    await s.party();
    const second = { ...newApp(s.client.id, "https://two.test", T0), appName: "Nour Shop" };
    await s.store.createApp(second);
    await s.pay("growth", 12, 120_000);
    await recordBankTransfer({ store: s.store, now: T0, encryptionKey: KEY }, { client: s.client, app: second, plan: "growth", months: 12, amountCents: 120_000, currency: "USD", reference: "REF-2", recordedBy: "admin@yallapp.test" });
    expect(await processContractSync(s.deps(), s.client.id)).toBe("created");
    const contract = (await s.store.getAutoContract(s.client.id))!;
    const mailed = s.sent.length;
    const payments = await s.store.listPlanPayments({ clientId: s.client.id, limit: 10 });
    const deleted = payments.find((p) => p.appId === second.id)!;
    await deletePayments(s.store, { ids: [deleted.id] }, "admin@yallapp.test", T0);
    s.at(24 * 60);
    await requestDailyContractChecks(s.deps());
    expect(await runDueContractSyncs(s.deps())).toMatchObject({ new_version: 0 });
    await restorePayments(s.store, { ids: [deleted.id] });
    s.at(48 * 60);
    await requestDailyContractChecks(s.deps());
    expect(await runDueContractSyncs(s.deps())).toMatchObject({ new_version: 0 });
    expect(await s.store.listContractVersions(contract.id)).toHaveLength(1);
    expect(s.sent).toHaveLength(mailed);
  });

  it("keeps a failure for the team (never throws) and makes it on the retry", async () => {
    process.env.CONTRACT_SYNC_DEBOUNCE_MINUTES = "0";
    const s = await setup();
    await s.pay("growth", 12, 120_000);
    // Yallapp's details aren't saved yet: it can't be sent.
    await expect(requestContractSync(s.deps(), s.client.id)).resolves.toBeUndefined();
    const failed = (await s.store.getContractSync(s.client.id))!;
    expect(failed).toMatchObject({ attempts: 1, lastError: CONTRACT_REFUSALS.no_party });
    expect(failed.dueAt.getTime()).toBe(T0.getTime() + 60 * 60_000);
    await s.party();
    expect(await processContractSync(s.deps(), s.client.id)).toBe("created");
    expect(await s.store.getContractSync(s.client.id)).toBeNull();
  });

  it("carries the team's note in a new version when asked, and stops once cancelled", async () => {
    process.env.CONTRACT_SYNC_DEBOUNCE_MINUTES = "0";
    const s = await setup();
    await s.party();
    await s.pay("growth", 12, 120_000);
    await requestContractSync(s.deps(), s.client.id);
    const contract = (await s.store.getAutoContract(s.client.id))!;
    await setAutoContractNote(s.store, contract, "Onboarding call included");
    expect(await processContractSync(s.deps(), s.client.id, { force: true })).toBe("new_version");
    expect((await s.store.listContractVersions(contract.id))[1]!.body).toContain("Note: Onboarding call included");
    const { cancelContract } = await import("@/lib/contracts/service");
    await cancelContract(s.deps(), contract.id, "a", "");
    await s.pay("pro", 12, 240_000);
    expect(await processContractSync(s.deps(), s.client.id)).toBe("cancelled");
  });

  it("sends nothing on its own to current subscribers: the owner's button does, once", async () => {
    process.env.CONTRACT_SYNC_DEBOUNCE_MINUTES = "0";
    const s = await setup();
    await s.party();
    // A subscriber from before: paid, and no contract (nothing asked for it).
    await s.pay("growth", 12, 120_000);
    expect(await subscribersWithoutContract(s.store, T0)).toEqual([s.client.id]);
    expect(s.sent).toEqual([]);
    expect(await sendToCurrentSubscribers(s.deps())).toEqual({ requested: 1, done: 1 });
    expect(await subscribersWithoutContract(s.store, T0)).toEqual([]);
    expect(await sendToCurrentSubscribers(s.deps())).toEqual({ requested: 0, done: 0 });
    expect(s.sent.filter((m) => m.key === "contract_sent")).toHaveLength(1);
    // The daily job checks it against the account: nothing changed, nothing made.
    expect(await requestDailyContractChecks(s.deps())).toBe(1);
    expect(await runDueContractSyncs(s.deps())).toMatchObject({ unchanged: 1 });
    const view = await signingView(s.store, "x".repeat(40));
    expect(view).toBeNull();
  });
});
