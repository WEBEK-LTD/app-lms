import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clientsReport, readClients } from "@/lib/admin/business/clients";
import { paymentKinds, readSales, salesReport, salesTables } from "@/lib/admin/business/sales";
import { activateClient } from "@/lib/admin/clients";
import { lastPlanPayments, revenueByMonth } from "@/lib/admin/command-centre";
import { buildTimeline } from "@/lib/admin/timeline";
import { carryOutAccountDeletion } from "@/lib/account/purge";
import { clientSeesPayment } from "@/lib/agencies/seen";
import { deletePayments } from "@/lib/billing/deleted-payments";
import { paymentWhat } from "@/lib/billing/receipt";
import { stopRenewals, stripeInvoicePaid } from "@/lib/billing/subscriptions";
import { accountsForContracts, contractTick, neededOncePaid, processContractSync } from "@/lib/contracts/auto";
import { accountServices } from "@/lib/contracts/services";
import type { ContractDeps } from "@/lib/contracts/service";
import { newId } from "@/lib/crypto/tokens";
import { linkedApps } from "@/lib/community/yallapp";
import type { MemoryStore } from "@/lib/data/memory";
import { collectLiveEvents } from "@/lib/live-activity/feed";
import { LIVE_DEFAULTS } from "@/lib/live-activity/types";
import { recordMilestones } from "@/lib/milestones/record";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { periodFrom } from "@/lib/site-analytics/period";
import { days, KEY, NOW } from "./helpers";
import { renewalDeps, STRIPE } from "./phase291-fakes";
import { newcomer, trialing, type Trialing } from "./phase320-helpers";

/**
 * 320 A free trial is no payment: not in the revenue, the sales, the paying
 * clients, the invoices, the milestones, the website's card or the contracts.
 * What Stripe charges at its end is the plan's first payment in each of them.
 */

beforeEach(() => clearPlatformSettingsCache());
afterEach(() => {
  clearPlatformSettingsCache();
  vi.restoreAllMocks();
});

/** The trial is over, and Stripe charged it ($20). */
async function charge(t: Trialing) {
  t.stripe.chargeTrial();
  expect(await stripeInvoicePaid(renewalDeps(t.store, STRIPE, t.stripe.fetcher, { now: days(7) }), "in_charge")).toBe("renewed");
}
const paymentsOf = (store: MemoryStore, clientId: string) => store.listPlanPayments({ clientId, limit: 100 });
const LATER = days(8);
const reading = (store: MemoryStore, now = NOW) => ({ store, period: periodFrom({}, now), now });

describe("320 the money", () => {
  it("the lists of payments can leave trials out, or have only them", async () => {
    const { store } = await trialing();
    const count = async (trial?: boolean) => [(await store.listPlanPayments({ status: "paid", trial, limit: 10 })).length, await store.countPlanPayments({ status: "paid", trial })];
    expect([await count(), await count(true), await count(false)]).toEqual([[1, 1], [1, 1], [0, 0]]);
    expect(await store.listPaidPlanPaymentsSince(days(-1))).toEqual([]);
    // "Delete every invoice" takes no trial with it, and "every payment" does.
    expect(await deletePayments(store, { all: "invoices" }, "a", NOW)).toEqual([]);
    expect(await deletePayments(store, { all: "payments" }, "a", NOW)).toHaveLength(1);
    expect(await store.countPlanPayments()).toBe(0);
  });

  it("the revenue counts the first charge, on its day", async () => {
    const t = await trialing();
    expect(revenueByMonth(await paymentsOf(t.store, t.client.id), NOW)).toMatchObject({ main: null });
    await charge(t);
    const r = revenueByMonth(await paymentsOf(t.store, t.client.id), LATER);
    expect(r.main).toBe("USD");
    expect(r.months.at(-1)!.cents).toEqual({ USD: 2000 });
    expect((await t.store.listPaidPlanPaymentsSince(days(-1))).map((p) => p.amountCents)).toEqual([2000]);
    // The clients' period bar still knows when the trial started.
    expect(lastPlanPayments((await paymentsOf(t.store, t.client.id)).filter((p) => p.trialDays)).size).toBe(1);
  });

  it("the sales: a trial is a trial, its first charge a new plan, and the one after it a renewal", async () => {
    const t = await trialing();
    // The report leaves out what test keys started, as these are.
    const { listYallappSubscriptions } = t.store;
    vi.spyOn(t.store, "listYallappSubscriptions").mockImplementation(async (...args) => (await listYallappSubscriptions.apply(t.store, args)).map((s) => ({ ...s, sandbox: false })));
    const before = salesReport(await readSales(reading(t.store)), periodFrom({}, NOW), NOW);
    expect(before.currencies).toEqual([]);
    expect(before.counts).toMatchObject({ payments: 0, payers: 0, newPlans: 0 });
    expect(before.free.now).toBe(0);
    expect(before.trials).toEqual({ now: { started: 1, charged: 0, stopped: 0 }, before: { started: 0, charged: 0, stopped: 0 }, running: 1 });
    expect(before.notMonthly).toEqual({ lifetime: 0, given: 0 });
    expect(before.expected.map((m) => [m.cents, m.payments])).toEqual([[2000, 1]]);
    expect(JSON.stringify(salesTables(before))).toContain("Free trials started");

    await charge(t);
    const after = salesReport(await readSales(reading(t.store, LATER)), periodFrom({}, LATER), LATER);
    expect(after.currencies.map((c) => [c.currency, c.cents, c.payments])).toEqual([["USD", 2000, 1]]);
    expect(after.counts).toMatchObject({ payments: 1, payers: 1, firstTime: 1, newPlans: 1, autoRenewals: 0 });
    expect(after.trials).toMatchObject({ now: { started: 1, charged: 1, stopped: 0 }, running: 0 });
    // Paid $20 for a month: that much every month.
    expect(after.monthly.map((m) => [m.currency, m.cents, m.plans])).toEqual([["USD", 2000, 1]]);

    t.stripe.renew("in_2", Math.floor(days(68).getTime() / 1000));
    expect(await stripeInvoicePaid(renewalDeps(t.store, STRIPE, t.stripe.fetcher, { now: days(38) }), "in_2")).toBe("renewed");
    const facts = (await readSales(reading(t.store, days(39)))).payments;
    const kinds = paymentKinds(facts);
    expect(facts.filter((p) => !p.trialDays).sort((a, b) => a.paidAt!.getTime() - b.paidAt!.getTime()).map((p) => kinds.get(p.id))).toEqual(["new", "auto"]);
    expect(facts.filter((p) => p.trialDays).map((p) => kinds.get(p.id))).toEqual([undefined]);
  });

  it("the sales: one stopped before its charge is told apart", async () => {
    const t = await trialing();
    const done = await stopRenewals({ ...renewalDeps(t.store, STRIPE, t.stripe.fetcher, { now: days(1) }), encryptionKey: KEY, urls: undefined as never }, [t.subscription], "asked by the client");
    expect(done.failed).toEqual([]);
    const r = salesReport(await readSales(reading(t.store, days(2))), periodFrom({}, days(2)), days(2));
    expect(r.trials.now).toEqual({ started: 1, charged: 0, stopped: 1 });
    expect(r.expected).toEqual([]);
  });

  it("a client in the trial isn't a paying one, nor one with a plan given for free", async () => {
    const t = await trialing();
    const given = await newcomer(t.store, "given@academy.test");
    await activateClient(t.store, { clientId: given.client.id, appId: given.app.id, plan: "growth", activeUntil: days(30), paymentNote: "" }, KEY, NOW);
    const states = async (now: Date) => Object.fromEntries(clientsReport(await readClients(reading(t.store, now)), periodFrom({}, now), now).states.map((s) => [s.key, s.count]));
    expect(await states(NOW)).toMatchObject({ trial: 1, given: 1 });
    expect((await states(NOW)).paying ?? 0).toBe(0);
    await charge(t);
    expect(await states(LATER)).toMatchObject({ paying: 1, given: 1 });
    expect((await states(LATER)).trial ?? 0).toBe(0);
  });
});

describe("320 receipts and records", () => {
  it("the client has no receipt of a trial, and our team reads what it was", async () => {
    const t = await trialing();
    const [trial] = await paymentsOf(t.store, t.client.id);
    expect(clientSeesPayment(trial!)).toBe(false);
    expect(paymentWhat(trial!, "Growth")).toMatch(/^Growth · 1 month · free trial, 7 days$/);
    const lines = async () => buildTimeline({ appNames: new Map([[t.app.id, "Garden"]]), builds: [], errors: [], notices: [], payments: await paymentsOf(t.store, t.client.id), milestones: [], publishing: [], audit: [] }).map((i) => i.title);
    expect(await lines()).toEqual(["Free trial started: growth"]);
    await charge(t);
    const [first] = (await paymentsOf(t.store, t.client.id)).filter((p) => !p.trialDays);
    expect(clientSeesPayment(first!)).toBe(true);
    expect(paymentWhat(first!, "Growth")).not.toContain("trial");
    expect(await lines()).toHaveLength(2);
  });

  it("the milestone of paying is the first charge, and the one after it is a renewal", async () => {
    const t = await trialing();
    const steps = async () => (await t.store.listMilestones({ since: days(-60) })).filter((m) => m.kind === "paid" || m.kind === "renewed").map((m) => [m.kind, m.at.getTime()]);
    await recordMilestones(t.store, t.client.id, NOW);
    expect(await steps()).toEqual([]);
    await charge(t);
    await recordMilestones(t.store, t.client.id, LATER);
    expect(await steps()).toEqual([["paid", days(7).getTime()]]);
  });

  it("an account deleted in its trial leaves no record of a payment; one that was charged leaves that one", async () => {
    for (const charged of [false, true]) {
      const t = await trialing();
      if (charged) await charge(t);
      const kept = vi.spyOn(t.store, "keepBillingRecords");
      const request = await t.store.createAccountDeletionRequest({ id: newId(), clientId: t.client.id, accountName: "Ada", accountEmail: t.user.email, reason: null, requestedAt: NOW, status: "pending" } as never);
      const answer = await carryOutAccountDeletion({ store: t.store, now: days(40), fetcher: t.stripe.fetcher, encryptionKey: KEY } as never, (request as unknown as { id: string } | null)?.id ?? (await t.store.listAccountDeletionRequests(["pending"], 5))[0]!.id, "admin");
      expect(answer).toMatchObject({ ok: true, kept: charged ? 1 : 0 });
      expect(kept.mock.calls.flatMap(([records]) => records)).toHaveLength(charged ? 1 : 0);
    }
  });
});

describe("320 the website's card", () => {
  it("shows a plan at its first charge when the client allowed it, once, and never at the trial", async () => {
    const t = await trialing();
    await t.store.updateUser(t.user.id, { name: "Ada Lovelace" }, NOW);
    // As the plans' form keeps the client's tick on the payment it starts.
    const { listPlanPayments } = t.store;
    vi.spyOn(t.store, "listPlanPayments").mockImplementation(async (filter) => (await listPlanPayments.call(t.store, filter)).map((p) => (p.id === t.payment.id ? { ...p, showOnSite: true } : p)));
    const cards = async (now: Date) => (await collectLiveEvents(t.store, { ...LIVE_DEFAULTS, on: true, kinds: ["subscription"] }, now)).length;
    expect(await cards(days(1))).toBe(0);
    await charge(t);
    expect(await cards(LATER)).toBe(1);
    t.stripe.renew("in_2", Math.floor(days(68).getTime() / 1000));
    await stripeInvoicePaid(renewalDeps(t.store, STRIPE, t.stripe.fetcher, { now: days(38) }), "in_2");
    expect((await paymentsOf(t.store, t.client.id)).filter((p) => p.showOnSite && !p.trialDays)).toHaveLength(1);
  });

  it("shows nothing at the first charge when the client didn't", async () => {
    const t = await trialing();
    await charge(t);
    expect((await paymentsOf(t.store, t.client.id)).filter((p) => p.showOnSite)).toEqual([]);
  });
});

describe("320 the Community's Green badge", () => {
  it("is for an app whose plan was paid", async () => {
    const t = await trialing();
    const green = async (now: Date) => (await linkedApps(t.store, t.user.id, now)).map((a) => a.paidPlan);
    expect(await green(NOW)).toEqual([false]);
    await charge(t);
    expect(await green(LATER)).toEqual([true]);
  });
});

describe("320 contracts", () => {
  const deps = (store: MemoryStore, now: Date): ContractDeps => ({ store, now, secret: "test-secret-0123456789abcdef", baseUrl: "https://yallapp.test", mail: async () => undefined });
  const party = (store: MemoryStore) => store.setPlatformSetting("contractParty", { name: "Yallapp Test Company", registration: "Trade register 000000 (test)", address: "Cairo", email: "contracts@yallapp.test" }, "a", NOW);

  it("go with the first charge, not with the trial", async () => {
    const t = await trialing();
    await party(t.store);
    clearPlatformSettingsCache();
    expect((await accountServices(t.store, t.client.id, NOW))?.apps ?? []).toEqual([]);
    expect(await processContractSync(deps(t.store, NOW), t.client.id)).toBe("no_subscription");
    expect((await accountsForContracts(t.store, NOW)).missing).toEqual([]);
    expect(await neededOncePaid(t.store, t.client.id, { id: t.payment.id, amountCents: 0 }, NOW)).toBe(false);
    await charge(t);
    expect((await accountServices(t.store, t.client.id, LATER))!.apps).toMatchObject([{ appId: t.app.id, plan: "growth", months: 1, amountCents: 2000, currency: "USD" }]);
    expect((await accountsForContracts(t.store, LATER)).missing.map((r) => r.client.id)).toEqual([t.client.id]);
    expect(await processContractSync(deps(t.store, LATER), t.client.id)).toBe("created");
  });

  it("“Not needed” isn't undone by the trial, and is by the first charge", async () => {
    const t = await trialing();
    await t.store.updateClient(t.client.id, { contractChoice: "not_needed" }, NOW);
    expect(await contractTick(t.store, (await t.store.getClientById(t.client.id))!)).toBe(false);
    await charge(t);
    const [first] = (await paymentsOf(t.store, t.client.id)).filter((p) => !p.trialDays);
    expect(await contractTick(t.store, (await t.store.getClientById(t.client.id))!)).toBeNull();
    expect(await neededOncePaid(t.store, t.client.id, first!, LATER)).toBe(true);
  });

  it("a plan our team gave past the trial has one, as any plan given by hand", async () => {
    const t = await trialing();
    await party(t.store);
    clearPlatformSettingsCache();
    await activateClient(t.store, { clientId: t.client.id, appId: t.app.id, plan: "growth", activeUntil: days(90), paymentNote: "" }, KEY, NOW);
    expect((await accountServices(t.store, t.client.id, NOW))!.apps).toHaveLength(1);
    expect((await accountsForContracts(t.store, NOW)).missing).toHaveLength(1);
  });
});
