import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { recordBankTransfer } from "@/lib/billing/bank-transfer";
import { deletePayments, restorePayments } from "@/lib/billing/deleted-payments";
import { activateClient, suspendClient } from "@/lib/admin/clients";
import { accountsForContracts, contractsStart, contractTick, neededOncePaid, processContractSync, requestContractSync, requestDailyContractChecks, runDueContractSyncs, sendToCurrentSubscribers, setAutoContractNote, setContractNeeded, startContracts, subscribersWithoutContract } from "@/lib/contracts/auto";
import { clientForContract, clientsForContract } from "@/lib/contracts/clients";
import { contractRows, showContract } from "@/lib/contracts/in-app";
import { accountServices, servicesFields, servicesKey } from "@/lib/contracts/services";
import { cancelContract, CONTRACT_REFUSALS, signingView, versionIntact, type ContractDeps, type Mail } from "@/lib/contracts/service";
import { newId } from "@/lib/crypto/tokens";
import { MemoryStore } from "@/lib/data/memory";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { KEY } from "./helpers";

/**
 * 254 Automatic contracts for subscribers: made at the first paid plan from
 * the account's real services and sent at once; a new version when the
 * services change (not on a plain renewal), changes in a row making one;
 * one per account whatever retries; a failure kept for the team, never
 * thrown. 317.13 Everyone with a plan gets theirs by itself, a day after
 * Yallapp's details are saved: paid on the platform or given by hand, since
 * whenever; not an agency's client, the demo account, or "Not needed".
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
    await cancelContract(s.deps(), contract.id, "a", "");
    await s.pay("pro", 12, 240_000);
    expect(await processContractSync(s.deps(), s.client.id)).toBe("cancelled");
  });

  it("sends everyone theirs at once with the owner's button, once each", async () => {
    process.env.CONTRACT_SYNC_DEBOUNCE_MINUTES = "0";
    const s = await setup();
    await s.party();
    // A subscriber from before: paid, and no contract (nothing asked for it).
    await s.pay("growth", 12, 120_000);
    expect(await missing(s.store, T0)).toEqual([s.client.id]);
    expect(s.sent).toEqual([]);
    expect(await sendToCurrentSubscribers(s.deps())).toEqual({ requested: 1, done: 1 });
    expect(await missing(s.store, T0)).toEqual([]);
    expect(await sendToCurrentSubscribers(s.deps())).toEqual({ requested: 0, done: 0 });
    expect(s.sent.filter((m) => m.key === "contract_sent")).toHaveLength(1);
    // The daily job checks it against the account: nothing changed, nothing made.
    expect(await requestDailyContractChecks(s.deps())).toBe(1);
    expect(await runDueContractSyncs(s.deps())).toMatchObject({ unchanged: 1 });
    const view = await signingView(s.store, "x".repeat(40));
    expect(view).toBeNull();
  });
});

const missing = async (store: MemoryStore, now: Date) => (await subscribersWithoutContract(store, now)).map((row) => row.client.id);
const DAY = 24 * 60;
const who = { ip: "198.51.100.7", userAgent: "test" };

describe("317.13 everyone with a plan gets theirs", () => {
  type Setup = Awaited<ReturnType<typeof setup>>;
  const until = new Date(T0.getTime() + 200 * 86_400_000);
  /** Admin › Clients: a plan the team gives by hand (paid in cash or on WhatsApp). */
  const give = (s: Setup, input: { appId?: string; plan?: "growth" | "pro"; at?: Date } = {}) =>
    activateClient(s.store, { clientId: s.client.id, appId: input.appId ?? s.app.id, plan: input.plan ?? "growth", activeUntil: until, paymentNote: "Paid in cash" }, KEY, input.at ?? T0);
  const made = (s: Setup) => s.store.getAutoContract(s.client.id);

  it("counts a plan given by hand, without an amount, in the three languages", async () => {
    for (const [lang, price, period] of [
      ["en", "Nour App: as agreed with Yallapp and paid to it directly", "Nour App: until 2027-06-24"],
      ["ar", "Nour App: حسب الاتفاق مع Yallapp، ويُدفع لها مباشرةً", "Nour App: حتى 2027-06-24"],
      ["tr", "Nour App: Yallapp ile kararlaştırıldığı gibi, doğrudan Yallapp'e ödenir", "Nour App: 2027-06-24 tarihine kadar"],
    ] as const) {
      const s = await setup(lang);
      await give(s);
      const services = (await accountServices(s.store, s.client.id, T0))!;
      expect(services.apps).toMatchObject([{ appName: "Nour App", plan: "growth", givenAt: T0 }]);
      const fields = await servicesFields(s.store, services, null);
      expect(fields.price).toBe(price);
      expect(fields.period).toBe(period);
    }
  });

  it("keeps the key of an account that paid as it was", async () => {
    const s = await setup();
    await s.pay("growth", 12, 120_000);
    // The key made for the same services before this change: written out, so nothing changes it unseen.
    const { createHash } = await import("node:crypto");
    const before = createHash("sha256").update(JSON.stringify({ apps: [`${s.app.id}:growth:12`], addons: [], yalla: [], offer: null })).digest("hex");
    expect(servicesKey((await accountServices(s.store, s.client.id, T0))!)).toBe(before);
  });

  it("goes by itself a day after the details are saved, not before, and once", async () => {
    const s = await setup();
    await give(s);
    // Asked for before the details were there: it couldn't be sent, and it waits the day with everyone.
    expect(await processContractSync(s.deps(), s.client.id)).toBe("failed");
    expect(await requestDailyContractChecks(s.deps())).toBe(0);
    await s.party();
    await startContracts(s.deps());
    s.at(DAY - 1);
    await requestDailyContractChecks(s.deps());
    expect(await runDueContractSyncs(s.deps())).toEqual({ created: 0, new_version: 0, unchanged: 0, no_subscription: 0, cancelled: 0, failed: 0 });
    expect(await showContract(s.deps(), s.client, s.user, who)).toBeNull();
    expect((await contractRows(s.store, T0)).map((r) => r.state)).toEqual(["no_contract"]);
    s.at(DAY);
    expect(await runDueContractSyncs(s.deps())).toMatchObject({ created: 1 });
    const contract = (await made(s))!;
    expect(contract.status).toBe("sent");
    expect((await s.store.listContractVersions(contract.id))[0]!.body).toContain("Price: Nour App: as agreed with Yallapp and paid to it directly");
    s.at(3 * DAY);
    await requestDailyContractChecks(s.deps());
    expect(await runDueContractSyncs(s.deps())).toMatchObject({ created: 0, new_version: 0, unchanged: 1 });
    expect(s.sent.filter((m) => m.key === "contract_sent")).toHaveLength(1);
  });

  it("counts the day from the first look when the details were saved before, and from the first save after that", async () => {
    const s = await setup();
    await s.party();
    await s.pay("growth", 12, 120_000);
    s.at(60);
    expect(await requestDailyContractChecks(s.deps())).toBe(1);
    expect((await s.store.getContractSync(s.client.id))!.dueAt).toEqual(new Date(T0.getTime() + (60 + DAY) * 60_000));
    s.at(5 * 60);
    expect(await contractsStart(s.store, s.deps().now)).toEqual(new Date(T0.getTime() + 60 * 60_000));
    // The next day it is late for nobody: due at its time.
    s.at(60 + DAY);
    expect(await runDueContractSyncs(s.deps())).toMatchObject({ created: 1 });
  });

  it("opens in the app a day after the details are saved, for a subscriber the job hasn't reached", async () => {
    const s = await setup();
    await s.party();
    await give(s);
    expect(await showContract(s.deps(), s.client, s.user, who)).toBeNull();
    s.at(DAY);
    expect((await showContract(s.deps(), s.client, s.user, who))?.contract.autoClientId).toBe(s.client.id);
  });

  it("reaches a subscriber whose payments our team deleted from its lists", async () => {
    const s = await setup();
    await s.party();
    await s.pay("growth", 12, 120_000);
    await deletePayments(s.store, { ids: (await s.store.listPlanPayments({ clientId: s.client.id, limit: 10 })).map((p) => p.id) }, "admin@yallapp.test", T0);
    expect(await missing(s.store, T0)).toEqual([s.client.id]);
    await sendToCurrentSubscribers(s.deps());
    expect((await s.store.listContractVersions((await made(s))!.id))[0]!.body).toContain("$1,200 for 12 months");
  });

  it("never asks an agency's client, the demo account, a suspended account or one whose plan ended", async () => {
    const s = await setup();
    await s.party();
    await s.pay("growth", 12, 120_000);
    s.at(2 * DAY);
    const none = async () => {
      expect(await missing(s.store, s.deps().now)).toEqual([]);
      expect(await showContract(s.deps(), s.client, s.user, who)).toBeNull();
      expect(await sendToCurrentSubscribers(s.deps())).toEqual({ requested: 0, done: 0 });
      expect(await made(s)).toBeNull();
    };
    await contractsStart(s.store, T0);
    const agencyOwner = await registerClient(s.store, { name: "Agency", email: `agency-${newId()}@agency.test`, whatsapp: "+201000002541", siteUrl: "https://agency.test", password: null }, T0);
    const agencyId = newId();
    await s.store.updateClient(s.client.id, { agencyId }, T0);
    expect(agencyOwner.client.id).not.toBe(s.client.id);
    await none();
    expect(await contractTick(s.store, (await s.store.getClientById(s.client.id))!)).toBeNull();
    await s.store.updateClient(s.client.id, { agencyId: null }, T0);
    await s.store.setPlatformSetting("demo", { clientId: s.client.id }, "a", T0);
    clearPlatformSettingsCache();
    await none();
    await s.store.setPlatformSetting("demo", { clientId: newId() }, "a", T0);
    clearPlatformSettingsCache();
    expect(await missing(s.store, s.deps().now)).toEqual([s.client.id]);
    await suspendClient(s.store, s.client.id, T0);
    expect(await missing(s.store, s.deps().now)).toEqual([]);
    await s.store.updateClient(s.client.id, { status: "active" }, T0);
    s.at(400 * DAY);
    expect(await missing(s.store, s.deps().now)).toEqual([]);
  });

  it("doesn't show what an agency paid for the client before it left the agency", async () => {
    const s = await setup();
    await s.pay("growth", 12, 77_700);
    const [payment] = await s.store.listPlanPayments({ clientId: s.client.id, limit: 1 });
    await s.store.createPlanPayment({ ...payment!, id: newId(), tokenHash: newId(), agencyId: newId(), amountCents: 11_100, paidAt: new Date(T0.getTime() + 60_000) });
    const fields = await servicesFields(s.store, (await accountServices(s.store, s.client.id, T0))!, null);
    expect(fields.price).toBe("Nour App: $777 for 12 months");
  });

  it("“Not needed”: no contract by any way, what waited is cancelled, and back again makes a new one", async () => {
    const s = await setup();
    await s.party();
    await contractsStart(s.store, T0);
    await give(s);
    await sendToCurrentSubscribers(s.deps());
    const first = (await made(s))!;
    s.at(30 * DAY);
    await s.store.updateContract(first.id, { appShownAt: T0 });
    expect((await contractRows(s.store, s.deps().now)).map((r) => r.state)).toEqual(["late"]);
    expect(await setContractNeeded(s.deps(), s.client.id, false, "a")).toEqual({ cancelled: [first.number] });
    expect(await contractRows(s.store, s.deps().now)).toEqual([]);
    expect(await accountServices(s.store, s.client.id, s.deps().now)).toBeNull();
    expect(await showContract(s.deps(), s.client, s.user, who)).toBeNull();
    await requestDailyContractChecks(s.deps());
    await runDueContractSyncs(s.deps());
    expect(await sendToCurrentSubscribers(s.deps())).toEqual({ requested: 0, done: 0 });
    expect((await s.store.listContracts({ clientId: s.client.id })).map((c) => c.status)).toEqual(["cancelled"]);
    expect((await accountsForContracts(s.store, s.deps().now)).notNeeded.map((r) => r.client.id)).toEqual([s.client.id]);
    expect(await contractTick(s.store, (await s.store.getClientById(s.client.id))!)).toBe(false);
    // They need one after all.
    await setContractNeeded(s.deps(), s.client.id, true, "a");
    expect(await missing(s.store, s.deps().now)).toEqual([s.client.id]);
    await requestDailyContractChecks(s.deps());
    expect(await runDueContractSyncs(s.deps())).toMatchObject({ created: 1 });
    expect((await made(s))!.id).not.toBe(first.id);
  });

  it("“Not needed” ends with the account's first payment, not with a free coupon nor for one that had paid before", async () => {
    const s = await setup();
    await s.party();
    await give(s);
    await setContractNeeded(s.deps(), s.client.id, false, "a");
    const choice = async () => (await s.store.getClientById(s.client.id))!.contractChoice ?? null;
    const last = async () => (await s.store.listPlanPayments({ clientId: s.client.id, limit: 10 })).sort((a, b) => b.paidAt!.getTime() - a.paidAt!.getTime())[0]!;
    expect(await neededOncePaid(s.store, s.client.id, { id: newId(), amountCents: 0 }, s.deps().now)).toBe(false);
    expect(await choice()).toBe("not_needed");
    s.at(DAY);
    await s.pay("growth", 12, 120_000);
    expect(await neededOncePaid(s.store, s.client.id, await last(), s.deps().now)).toBe(true);
    expect(await choice()).toBeNull();
    // Marked after it had paid: its renewal changes nothing.
    await setContractNeeded(s.deps(), s.client.id, false, "a");
    s.at(2 * DAY);
    await s.pay("growth", 12, 120_000);
    expect(await neededOncePaid(s.store, s.client.id, await last(), s.deps().now)).toBe(false);
    expect(await choice()).toBe("not_needed");
  });

  it("leaves a contract the team cancelled cancelled, and a signed one signed", async () => {
    const s = await setup();
    await s.party();
    await give(s);
    await sendToCurrentSubscribers(s.deps());
    const contract = (await made(s))!;
    await cancelContract(s.deps(), contract.id, "a", "");
    s.at(3 * DAY);
    expect(await missing(s.store, s.deps().now)).toEqual([]);
    await requestDailyContractChecks(s.deps());
    await runDueContractSyncs(s.deps());
    expect(await s.store.listContracts({ clientId: s.client.id })).toHaveLength(1);
    await s.store.updateContract(contract.id, { status: "signed", cancelledAt: null });
    expect(await setContractNeeded(s.deps(), s.client.id, false, "a")).toEqual({ cancelled: [] });
    expect((await made(s))!.status).toBe("signed");
  });

  it("sends no new version only because a plan given by hand before is counted now; one given since does", async () => {
    const s = await setup();
    await s.party();
    await s.pay("growth", 12, 120_000);
    const second = { ...newApp(s.client.id, "https://two.test", T0), appName: "Nour Shop" };
    const third = { ...newApp(s.client.id, "https://three.test", T0), appName: "Nour Cafe" };
    await s.store.createApp(second);
    await s.store.createApp(third);
    expect(await processContractSync(s.deps(), s.client.id)).toBe("created");
    const contract = (await made(s))!;
    // Given by hand a while ago, when such plans didn't count; then this change's first look.
    await give(s, { appId: second.id, at: new Date(T0.getTime() + 5 * 60_000) });
    s.at(10);
    expect(await contractsStart(s.store, s.deps().now)).toEqual(s.deps().now);
    s.at(DAY);
    expect(await processContractSync(s.deps(), s.client.id)).toBe("unchanged");
    await give(s, { appId: third.id, at: s.deps().now });
    expect(await processContractSync(s.deps(), s.client.id)).toBe("new_version");
    const body = (await s.store.listContractVersions(contract.id)).at(-1)!.body;
    expect(body).toContain("Nour Shop: as agreed with Yallapp");
    expect(body).toContain("Nour Cafe: as agreed with Yallapp");
    expect(await processContractSync(s.deps(), s.client.id)).toBe("unchanged");
  });

  it("asks on the activation form only where nothing was paid on the platform", async () => {
    const s = await setup();
    const client = async () => (await s.store.getClientById(s.client.id))!;
    expect(await contractTick(s.store, await client())).toBe(true);
    await s.pay("growth", 12, 120_000);
    expect(await contractTick(s.store, await client())).toBeNull();
  });

  it("finds the client a contract is for by name, app or email, and says who has theirs already", async () => {
    const s = await setup();
    const shown = { id: s.client.id, name: "Nour Academy", email: s.user.email, apps: "Nour App", subscriber: false };
    for (const query of ["", "nour ac", "Nour App", s.user.email]) expect(await clientsForContract(s.store, query, T0)).toEqual([shown]);
    expect(await clientsForContract(s.store, "nobody", T0)).toEqual([]);
    await give(s);
    expect(await clientForContract(s.store, s.client.id, T0)).toEqual({ ...shown, subscriber: true });
    expect(await clientForContract(s.store, newId(), T0)).toBeNull();
  });
});
