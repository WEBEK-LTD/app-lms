import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AdminRole } from "@/lib/admin/permissions";
import { can } from "@/lib/admin/permissions";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { deletePayments, deleteSales, restorePayments, restoreSales, tickedPayments, tickedSales } from "@/lib/billing/deleted-payments";
import { MemoryStore } from "@/lib/data/memory";
import type { PlanPayment } from "@/lib/data/types";
import { paidMilestones } from "@/lib/milestones/record";
import { deletedPaymentsStoreSuite } from "./deleted-payments-store-suite";
import { NOW } from "./helpers";

/**
 * 291.11 Our team deletes payments and invoices from the admin: the ones
 * ticked or every one, with the milestones counted again, the log saying
 * who did it, and only with payments.manage.
 */

const state: { store: MemoryStore; role: AdminRole } = { store: new MemoryStore(), role: "owner" };

class Redirected extends Error {
  constructor(readonly url: string) {
    super(`redirect ${url}`);
  }
}

vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/auth/session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth/session")>()),
  requireAdmin: async (permission: Parameters<typeof can>[1]) => {
    if (!can(state.role, permission)) throw new Redirected(`/admin?denied=${permission}`);
    return { id: "u-team", email: "team@yallapp.test", name: "Team", adminRole: state.role };
  },
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn(), unstable_cache: (run: unknown) => run }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Redirected(url);
  },
}));

const { deletePaymentsAction, deleteSalesAction, paymentGivenAction, restorePaymentsAction, restoreSalesAction } = await import("@/app/actions/admin-payments");

async function redirectOf(run: () => Promise<unknown>): Promise<string> {
  try {
    await run();
  } catch (error) {
    if (error instanceof Redirected) return error.url;
    throw error;
  }
  throw new Error("no redirect");
}

const form = (fields: Record<string, string | string[]>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) for (const v of [value].flat()) data.append(key, v);
  return data;
};
const at = (days: number) => new Date(NOW.getTime() + days * 86_400_000);
const BY = "team@yallapp.test";

/** Two accounts: one paid twice (the second a renewal) and left a checkout, the other paid once. */
async function twoAccounts() {
  const store = new MemoryStore();
  state.store = store;
  const account = async (name: string) => {
    const { client } = await registerClient(store, { name, email: `${name.toLowerCase()}@deleted.test`, whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
    const app = newApp(client.id, null, NOW, "store");
    await store.createApp(app);
    return { client, app };
  };
  const ada = await account("Ada");
  const noor = await account("Noor");
  const pay = async (to: typeof ada, patch: Partial<PlanPayment> = {}) => {
    const payment: PlanPayment = { id: randomUUID(), clientId: to.client.id, appId: to.app.id, plan: "growth", months: 1, amountCents: 2900, currency: "USD", status: "paid", tokenHash: randomUUID(), paymentId: "in_1", createdAt: NOW, paidAt: NOW, paymentProvider: "stripe", ...patch };
    await store.createPlanPayment(payment);
    return payment;
  };
  const first = await pay(ada);
  const renewal = await pay(ada, { createdAt: at(30), paidAt: at(30) });
  const left = await pay(ada, { createdAt: at(31), paidAt: null, status: "pending", paymentId: null });
  const noors = await pay(noor, { createdAt: at(2), paidAt: at(2) });
  for (const { client } of [ada, noor]) {
    await store.addClientMilestones(paidMilestones(client.id, await store.listPlanPayments({ clientId: client.id, limit: 50 })));
  }
  const milestones = async (id: string) => (await store.listClientMilestones(id)).filter((m) => m.kind === "paid" || m.kind === "renewed").map((m) => ({ kind: m.kind, ref: m.ref, at: m.at }));
  const sale = (paidAt: Date) =>
    store.createCatalogOrder({ appId: noor.app.id, tokenHash: randomUUID(), userId: null, status: "completed", lines: [], subtotalCents: 1000, shippingCents: 0, totalCents: 1000, currency: "USD", customer: null, paymentId: null, createdAt: paidAt, paidAt, updatedAt: paidAt, commissionCents: 100, itemTransactionIds: null, payoutApprovedAt: null });
  return { store, ada, noor, first, renewal, left, noors, milestones, sale, pay };
}

describe("291.11 deleted payments on the memory store", () => {
  const store = new MemoryStore();
  deletedPaymentsStoreSuite(() => store);
});

describe("291.11 deleting payments", () => {
  it("deletes the ticked ones and counts the account's paid steps again", async () => {
    const { store, ada, noor, first, renewal, milestones } = await twoAccounts();
    expect(await milestones(ada.client.id)).toEqual([
      { kind: "paid", ref: "", at: NOW },
      { kind: "renewed", ref: renewal.id, at: at(30) },
    ]);
    expect((await deletePayments(store, { ids: [first.id] }, BY, at(40))).map((p) => p.id)).toEqual([first.id]);
    // What was a renewal is now its first payment.
    expect(await milestones(ada.client.id)).toEqual([{ kind: "paid", ref: "", at: at(30) }]);
    expect(await milestones(noor.client.id)).toEqual([{ kind: "paid", ref: "", at: at(2) }]);
    await restorePayments(store, { ids: [first.id] });
    expect(await milestones(ada.client.id)).toEqual([
      { kind: "paid", ref: "", at: NOW },
      { kind: "renewed", ref: renewal.id, at: at(30) },
    ]);
  });

  it("deletes every payment, or every invoice and not the checkout left behind", async () => {
    const { store, ada, noor, first, renewal, left, noors, milestones } = await twoAccounts();
    const invoices = await deletePayments(store, { all: "invoices" }, BY, at(40));
    expect(invoices.map((p) => p.id).sort()).toEqual([first.id, renewal.id, noors.id].sort());
    expect((await store.listPlanPayments({ limit: 50 })).map((p) => p.id)).toEqual([left.id]);
    expect([await milestones(ada.client.id), await milestones(noor.client.id)]).toEqual([[], []]);
    expect((await deletePayments(store, { all: "payments" }, BY, at(41))).map((p) => p.id)).toEqual([left.id]);
    expect(await store.listPlanPayments({ limit: 50 })).toEqual([]);
    expect([await store.countPlanPayments(), await store.countPlanPayments({ deleted: true }), await store.countPlanPayments({ status: "paid", deleted: true })]).toEqual([0, 4, 3]);
  });

  it("deletes every shop sale from the list, and brings one back", async () => {
    const { store, sale } = await twoAccounts();
    const [one, two] = [await sale(at(1)), await sale(at(2))];
    expect((await deleteSales(store, { all: true }, at(3))).map((o) => o.id)).toEqual([one.id, two.id]);
    expect([await store.countMarketplaceOrders(), await store.countMarketplaceOrders({ deleted: true })]).toEqual([0, 2]);
    await restoreSales(store, { ids: [two.id] });
    expect((await store.listMarketplaceOrders(10)).map((o) => o.id)).toEqual([two.id]);
  });

  it("reads the ticked ids as the page sends them, nothing else", () => {
    const id = randomUUID();
    expect(tickedPayments([id, id, "", "all", "1", new File([], "x")])).toEqual([id]);
    expect(tickedSales(["12", "12", "0", "-1", "1.5", "x", ""])).toEqual([12]);
    expect(tickedPayments(Array.from({ length: 600 }, () => randomUUID()))).toHaveLength(500);
  });
});

describe("291.11 the admin's actions", () => {
  beforeEach(() => {
    state.role = "owner";
  });

  it("deletes and brings back the ticked payments, and logs who did it", async () => {
    const { store, ada, first, noors } = await twoAccounts();
    expect(await redirectOf(() => deletePaymentsAction(form({ id: [first.id] })))).toBe("/admin/payments?deleted=1");
    expect(await redirectOf(() => deletePaymentsAction(form({ id: [first.id, noors.id], from: "invoices" })))).toBe("/admin/invoices?deleted=1");
    expect(await redirectOf(() => deletePaymentsAction(form({})))).toBe("/admin/payments?deleted=0");
    expect((await store.listPlanPayments({ deleted: "only", limit: 10 })).map((p) => [p.id, p.deletedBy]).sort()).toEqual([[first.id, BY], [noors.id, BY]].sort());
    expect(await redirectOf(() => restorePaymentsAction(form({ id: [first.id, noors.id] })))).toBe("/admin/payments?show=deleted&restored=2");
    const { items: log } = await store.listAuditEntries({ limit: 10, offset: 0 });
    expect(log.map((e) => [e.action, e.targetType, e.targetId, e.clientId]).reverse()).toEqual([
      ["payments.delete", "payment", first.id, ada.client.id],
      ["payments.delete", "payment", noors.id, noors.clientId],
      ["payments.restore", "payment", null, null],
    ]);
    expect(log.at(-1)!.summary).toBe(`Deleted 1 payment: YA-${first.id.slice(0, 8).toUpperCase()} ($29)`);
  });

  it("deletes every invoice, or every payment, asked for all of them", async () => {
    const { store } = await twoAccounts();
    expect(await redirectOf(() => deletePaymentsAction(form({ all: "1", from: "invoices" })))).toBe("/admin/invoices?deleted=3");
    expect(await store.countPlanPayments()).toBe(1);
    expect(await redirectOf(() => deletePaymentsAction(form({ all: "1" })))).toBe("/admin/payments?deleted=1");
    expect(await store.countPlanPayments()).toBe(0);
  });

  it("does the same with shop sales", async () => {
    const { store, sale } = await twoAccounts();
    const [one, two] = [await sale(at(1)), await sale(at(2))];
    expect(await redirectOf(() => deleteSalesAction(form({ id: [String(one.id)] })))).toBe("/admin/payments?deletedSales=1");
    expect(await redirectOf(() => deleteSalesAction(form({ all: "1" })))).toBe("/admin/payments?deletedSales=1");
    expect(await store.countMarketplaceOrders()).toBe(0);
    expect(await redirectOf(() => restoreSalesAction(form({ id: [String(one.id), String(two.id)] })))).toBe("/admin/payments?show=deleted&restoredSales=2");
    expect((await store.listAuditEntries({ limit: 10, offset: 0 })).items.map((e) => e.summary).reverse()).toEqual([
      `Took 1 shop sale off the list: order ${1000 + one.id} ($10)`,
      `Took 1 shop sale off the list: order ${1000 + two.id} ($10)`,
      expect.stringMatching(/^Brought 2 shop sales back: order /),
    ]);
  });

  it("291.12 brings every deleted one back at once", async () => {
    const { store, ada, sale, milestones } = await twoAccounts();
    const before = await milestones(ada.client.id);
    await deletePayments(store, { all: "payments" }, BY, at(40));
    expect(await redirectOf(() => restorePaymentsAction(form({ all: "1" })))).toBe("/admin/payments?show=deleted&restored=4");
    expect([await store.countPlanPayments(), await store.countPlanPayments({ deleted: true })]).toEqual([4, 0]);
    expect(await milestones(ada.client.id)).toEqual(before);
    await sale(at(1));
    await sale(at(2));
    await deleteSales(store, { all: true }, at(3));
    expect(await redirectOf(() => restoreSalesAction(form({ all: "1" })))).toBe("/admin/payments?show=deleted&restoredSales=2");
    expect(await store.countMarketplaceOrders()).toBe(2);
  });

  it("291.12 a payment our team gave by hand isn't given again on its own", async () => {
    const { store, ada, pay } = await twoAccounts();
    const minutesAgo = (n: number) => new Date(Date.now() - n * 60_000);
    const waiting = () => store.listUndeliveredPlanPayments({ paidAfter: new Date(0), startedBefore: new Date(Date.now() + 60_000), limit: 10 });
    const payment = await pay(ada, { paidAt: minutesAgo(90), undeliveredSince: minutesAgo(10) });
    expect((await waiting()).map((p) => p.id)).toEqual([payment.id]);
    expect(await redirectOf(() => paymentGivenAction(form({ id: payment.id })))).toBe("/admin/payments?given=1");
    expect(await waiting()).toEqual([]);
    const { items: log } = await store.listAuditEntries({ limit: 10, offset: 0 });
    expect(log.map((e) => [e.action, e.targetId, e.clientId, e.summary])).toEqual([["payments.given", payment.id, ada.client.id, `Gave what YA-${payment.id.slice(0, 8).toUpperCase()} ($29) paid for by hand`]]);

    // Again, one that was never left over, and one being given at this very minute: nothing changes, nothing is logged.
    expect(await redirectOf(() => paymentGivenAction(form({ id: payment.id })))).toBe("/admin/payments?given=0");
    expect(await redirectOf(() => paymentGivenAction(form({})))).toBe("/admin/payments?given=0");
    const trying = await pay(ada, { paidAt: minutesAgo(90), undeliveredSince: minutesAgo(1) });
    expect(await redirectOf(() => paymentGivenAction(form({ id: trying.id })))).toBe("/admin/payments?given=0");
    expect((await waiting()).map((p) => p.id)).toEqual([trying.id]);
    expect((await store.listAuditEntries({ limit: 10, offset: 0 })).items).toHaveLength(1);

    // One deleted from the list is still to give: back to that list.
    const deleted = await pay(ada, { paidAt: minutesAgo(90), undeliveredSince: minutesAgo(10), deletedAt: minutesAgo(20), deletedBy: BY });
    expect(await redirectOf(() => paymentGivenAction(form({ id: deleted.id })))).toBe("/admin/payments?show=deleted&given=1");
    expect(await store.countPlanPayments({ deleted: true })).toBe(1);
  });

  it("is only for those who manage payments", async () => {
    const { store, first } = await twoAccounts();
    for (const role of ["support", "viewer"] as const) {
      state.role = role;
      for (const run of [deletePaymentsAction, restorePaymentsAction, deleteSalesAction, restoreSalesAction, paymentGivenAction]) expect(await redirectOf(() => run(form({ all: "1", id: [first.id] })))).toBe("/admin?denied=payments.manage");
    }
    expect(await store.countPlanPayments({ deleted: true })).toBe(0);
  });
});
