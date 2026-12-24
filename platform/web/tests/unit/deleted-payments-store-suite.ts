import { randomUUID } from "node:crypto";
import { expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import type { DataStore } from "@/lib/data/store";
import type { Coupon, CouponRedemption, PlanPayment } from "@/lib/data/types";

/**
 * 291.11 Payments our team deleted, the same on the memory store and on
 * MySQL or MariaDB (migration 0210): out of the lists, the money since a
 * date and their coupon's uses, still found by their token and with
 * `deleted`, back as they were, and back by themselves when paid after all.
 * Only ever by id here: the database is shared with other tests ("every
 * one" is in phase291-deleted-payments.test.ts).
 */

const NOW = new Date("2032-03-01T09:00:00.000Z");
const at = (hours: number) => new Date(NOW.getTime() + hours * 3_600_000);
const BY = "owner@yallapp.test";

export function deletedPaymentsStoreSuite(store: () => DataStore) {
  async function account() {
    const s = store();
    const { client } = await registerClient(s, { name: "Ada", email: `ada-${randomUUID()}@deleted.test`, whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
    const app = newApp(client.id, null, NOW);
    await s.createApp(app);
    const pay = async (patch: Partial<PlanPayment> = {}): Promise<PlanPayment> => {
      const payment: PlanPayment = { id: randomUUID(), clientId: client.id, appId: app.id, plan: "growth", months: 1, amountCents: 2000, currency: "USD", status: "paid", tokenHash: randomUUID(), paymentId: "in_1", createdAt: NOW, paidAt: NOW, paymentProvider: "stripe", ...patch };
      await s.createPlanPayment(payment);
      return payment;
    };
    const ids = async (deleted?: "only" | "with") => (await s.listPlanPayments({ clientId: client.id, ...(deleted ? { deleted } : {}), limit: 50 })).map((p) => p.id);
    return { s, client, app, pay, ids };
  }

  it("leaves a deleted payment out of the lists and the money, and brings it back as it was", async () => {
    const { s, pay, ids } = await account();
    const first = await pay();
    const second = await pay({ createdAt: at(1), paidAt: at(1), paymentId: "in_2" });
    const before = (await s.listPlanPayments({ id: first.id, limit: 1 }))[0]!;
    const deletedBefore = await s.countPlanPayments({ status: "paid", deleted: true });

    const done = await s.setPlanPaymentsDeleted({ ids: [first.id], deleted: { at: at(2), by: BY } });
    expect(done.map((p) => [p.id, p.deletedAt, p.deletedBy])).toEqual([[first.id, at(2), BY]]);
    // Again: nothing left to do.
    expect(await s.setPlanPaymentsDeleted({ ids: [first.id], deleted: { at: at(3), by: "other@yallapp.test" } })).toEqual([]);

    expect(await ids()).toEqual([second.id]);
    expect(await ids("only")).toEqual([first.id]);
    expect(await ids("with")).toEqual([second.id, first.id]);
    expect(await s.listPlanPayments({ id: first.id, limit: 1 })).toEqual([]);
    const since = (await s.listPaidPlanPaymentsSince(NOW)).map((p) => p.id);
    expect(since).toContain(second.id);
    expect(since).not.toContain(first.id);
    expect(await s.countPlanPayments({ status: "paid", deleted: true })).toBeGreaterThan(deletedBefore);
    // The gateway's own way to it stays: what it charged is never recorded a second time.
    expect((await s.getPlanPaymentByToken(first.tokenHash))?.deletedAt).toEqual(at(2));

    expect((await s.setPlanPaymentsDeleted({ ids: [first.id, second.id], deleted: null })).map((p) => p.id)).toEqual([first.id]);
    expect(await ids()).toEqual([second.id, first.id]);
    expect((await s.listPlanPayments({ id: first.id, limit: 1 }))[0]).toEqual({ ...before, deletedAt: null, deletedBy: null });
  });

  it("deletes only those of the status asked for", async () => {
    const { s, pay, ids } = await account();
    const paid = await pay();
    const waiting = await pay({ status: "pending", paidAt: null, paymentId: null, createdAt: at(1) });
    expect((await s.setPlanPaymentsDeleted({ ids: [paid.id, waiting.id], status: "paid", deleted: { at: at(2), by: BY } })).map((p) => p.id)).toEqual([paid.id]);
    expect(await ids()).toEqual([waiting.id]);
    expect(await s.setPlanPaymentsDeleted({ ids: [], deleted: { at: at(2), by: BY } })).toEqual([]);
    expect(await ids()).toEqual([waiting.id]);
  });

  it("is back by itself when the client pays it after all", async () => {
    const { s, pay, ids } = await account();
    const waiting = await pay({ status: "pending", paidAt: null, paymentId: null, providerRef: "cs_1" });
    await s.setPlanPaymentsDeleted({ ids: [waiting.id], deleted: { at: at(1), by: BY } });
    // Still asked about at the gateway.
    const due = await s.listPendingPayments({ startedAfter: at(-1), startedBefore: at(1), checkedBefore: at(1), limit: 1000 });
    expect(due.some((p) => p.kind === "plan" && p.record.id === waiting.id)).toBe(true);
    expect(await s.payPlanPayment(waiting.id, "in_late", at(2))).toBe(true);
    expect(await ids()).toEqual([waiting.id]);
    expect((await s.listPlanPayments({ id: waiting.id, limit: 1 }))[0]).toMatchObject({ status: "paid", paymentId: "in_late", deletedAt: null, deletedBy: null });
  });

  it("frees its coupon's use, and takes it again once back", async () => {
    const { s, client, pay } = await account();
    const coupon: Coupon = { id: randomUUID(), code: `T${randomUUID().slice(0, 8).toUpperCase()}`, note: "", discount: { kind: "percent", percent: 20 }, plans: null, periods: null, validFrom: null, validUntil: null, maxRedemptions: 1, maxPerClient: 1, firstPaymentOnly: false, active: true, createdAt: NOW, updatedAt: NOW, createdBy: BY };
    await s.createCoupon(coupon);
    const limits = { maxRedemptions: 1, maxPerClient: 1, pendingSince: at(-1) };
    const use = (payment: PlanPayment): CouponRedemption => ({ couponId: coupon.id, paymentId: payment.id, clientId: client.id, code: coupon.code, plan: "growth", fullCents: 2500, discountCents: 500, currency: "USD", status: "redeemed", createdAt: NOW, redeemedAt: NOW });
    const first = await pay();
    expect(await s.claimCouponRedemption(use(first), limits)).toBe(true);
    const second = await pay({ createdAt: at(1) });
    expect(await s.claimCouponRedemption(use(second), limits)).toBe(false);

    await s.setPlanPaymentsDeleted({ ids: [first.id], deleted: { at: at(2), by: BY } });
    expect(await s.listCouponRedemptions({ couponId: coupon.id })).toEqual([]);
    expect(await s.claimCouponRedemption(use(second), limits)).toBe(true);
    await s.setPlanPaymentsDeleted({ ids: [first.id], deleted: null });
    expect((await s.listCouponRedemptions({ couponId: coupon.id })).map((r) => r.paymentId).sort()).toEqual([first.id, second.id].sort());
  });

  it("takes a shop's sale off Yallapp's list and totals, never off the shop", async () => {
    const { s, app } = await account();
    const sell = (paidAt: Date | null, commissionCents: number | null) =>
      s.createCatalogOrder({
        appId: app.id,
        tokenHash: randomUUID().replace(/-/g, ""),
        userId: null,
        status: paidAt ? "processing" : "pending",
        lines: [],
        subtotalCents: 1000,
        shippingCents: 0,
        totalCents: 1000,
        currency: "USD",
        customer: null,
        paymentId: null,
        createdAt: NOW,
        paidAt,
        updatedAt: NOW,
        commissionCents,
        itemTransactionIds: null,
        payoutApprovedAt: null,
      });
    // Newer than any other test's sales: the list is every shop's, the newest first.
    const paidAt = new Date("2037-01-01T00:00:00.000Z");
    const test = await sell(paidAt, 100);
    const kept = await sell(paidAt, 100);
    const own = await sell(paidAt, null);
    const mine = async (deleted?: boolean) => (await s.listMarketplaceOrders(1000, deleted === undefined ? {} : { deleted })).filter((o) => o.appId === app.id).map((o) => o.id).sort((a, b) => a - b);
    expect(await mine()).toEqual([test.id, kept.id]);

    // The shop's own sale (no commission) isn't Yallapp's to take off.
    expect((await s.setMarketplaceSalesDeleted({ ids: [test.id, own.id], at: at(1) })).map((o) => o.id)).toEqual([test.id]);
    expect(await mine()).toEqual([kept.id]);
    expect(await mine(true)).toEqual([test.id]);
    expect(await s.countMarketplaceOrders({ deleted: true })).toBeGreaterThan(0);
    expect((await s.listMarketplaceOrdersSince(paidAt)).filter((o) => o.appId === app.id).map((o) => o.id)).toEqual([kept.id]);
    const { saleDeletedAt, ...order } = (await s.getCatalogOrder(app.id, test.id))!;
    expect(saleDeletedAt).toEqual(at(1));
    expect(order).toMatchObject({ status: "processing", totalCents: 1000, commissionCents: 100, payoutApprovedAt: null });

    expect(await s.setMarketplaceSalesDeleted({ ids: [], at: at(1) })).toEqual([]);
    expect((await s.setMarketplaceSalesDeleted({ ids: [test.id, kept.id], at: null })).map((o) => o.id)).toEqual([test.id]);
    expect(await mine()).toEqual([test.id, kept.id]);
  });

  it("takes the kinds asked for off an account's milestones", async () => {
    const { s, client } = await account();
    const other = await account();
    const row = (clientId: string, kind: "signed_up" | "paid" | "renewed", ref = "") => ({ clientId, kind, ref, appId: null, at: NOW, source: null });
    await s.addClientMilestones([row(client.id, "signed_up"), row(client.id, "paid"), row(client.id, "renewed", "p-2"), row(other.client.id, "paid")]);
    const kinds = async (id: string) => (await s.listClientMilestones(id)).map((m) => m.kind).filter((k) => ["signed_up", "paid", "renewed"].includes(k));
    await s.deleteClientMilestones([], ["paid"]);
    expect(await kinds(client.id)).toHaveLength(3);
    await s.deleteClientMilestones([client.id], ["paid", "renewed"]);
    expect(await kinds(client.id)).toEqual(["signed_up"]);
    expect(await kinds(other.client.id)).toEqual(["paid"]);
  });
}
