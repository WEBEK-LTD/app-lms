import { randomUUID } from "node:crypto";
import { expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import type { DataStore } from "@/lib/data/store";
import type { App, CatalogOrder, HostedUser, StoreGroup, StoreGroupDeal } from "@/lib/data/types";

/**
 * 289.16 Group buying in the data stores, the same on the memory store and
 * on MySQL or MariaDB (migration 0207): a deal's round trip kept to its
 * app; joining (once per group, completing exactly at its size, failing an
 * open group whose time ended, a new group after one closes); leaving; the
 * settling taken once; the groups and the unpaid group orders due; and a
 * customer's places gone with their account.
 */

export const NOW = new Date("2026-12-20T09:00:00.000Z");
const at = (minutes: number) => new Date(NOW.getTime() + minutes * 60_000);

export async function groupApp(s: DataStore): Promise<App> {
  const suffix = randomUUID().slice(0, 8);
  const { client } = await registerClient(s, { name: "Moda Closet", email: `moda-${suffix}@groups.test`, whatsapp: "+905446731948", siteUrl: "", password: null }, NOW);
  const app: App = { ...newApp(client.id, null, NOW, "store"), backend: "hosted", appName: "Moda Closet", connector: { kind: "catalog" } };
  await s.createApp(app);
  return app;
}

export async function groupCustomer(s: DataStore, appId: string, n: number): Promise<HostedUser> {
  return (await s.createHostedUser({ appId, phone: `+90532124${String(4000 + n)}`, name: `Customer ${n}`, email: null, city: null, now: NOW }))!;
}

export function dealOf(appId: string, productId: number, patch: Partial<Omit<StoreGroupDeal, "id">> = {}): Omit<StoreGroupDeal, "id"> {
  return {
    appId,
    productId,
    variantId: null,
    priceCents: 35000,
    size: 3,
    hours: 48,
    startsAt: null,
    endsAt: null,
    active: true,
    createdAt: NOW,
    updatedAt: NOW,
    ...patch,
  };
}

const terms = (deal: StoreGroupDeal, endsAt: Date): Pick<StoreGroup, "productId" | "variantId" | "priceCents" | "size" | "endsAt"> => ({
  productId: deal.productId,
  variantId: deal.variantId,
  priceCents: deal.priceCents,
  size: deal.size,
  endsAt,
});

function orderOf(appId: string, userId: number, patch: Partial<Omit<CatalogOrder, "id">> = {}): Omit<CatalogOrder, "id"> {
  return {
    appId,
    tokenHash: randomUUID().replace(/-/g, "").padEnd(64, "0"),
    userId,
    status: "pending",
    lines: [{ productId: 7, name: "Linen shirt", quantity: 1, unitCents: 35000, imageAssetId: null, digital: false }],
    subtotalCents: 35000,
    shippingCents: 0,
    totalCents: 35000,
    currency: "TRY",
    customer: null,
    paymentId: null,
    createdAt: NOW,
    paidAt: null,
    updatedAt: NOW,
    commissionCents: null,
    itemTransactionIds: null,
    payoutApprovedAt: null,
    ...patch,
  };
}

export function storeGroupStoreSuite(make: () => DataStore) {
  it("289.16 keeps a deal, changes it, newest first, only in its own app", async () => {
    const s = make();
    const app = await groupApp(s);
    const other = await groupApp(s);
    const made = await s.createStoreGroupDeal(dealOf(app.id, 11, { startsAt: new Date("2026-12-21T00:00:00.000Z"), endsAt: new Date("2026-12-31T23:59:59.000Z") }));
    expect(made.id).toBeGreaterThan(0);
    expect(await s.getStoreGroupDeal(app.id, made.id)).toEqual(made);
    expect(await s.getStoreGroupDeal(other.id, made.id)).toBeNull();
    const second = await s.createStoreGroupDeal(dealOf(app.id, 12, { variantId: 3 }));
    expect((await s.listStoreGroupDeals(app.id)).map((d) => d.id)).toEqual([second.id, made.id]);
    expect(await s.listStoreGroupDeals(other.id)).toEqual([]);
    expect(await s.updateStoreGroupDeal(app.id, made.id, { priceCents: 30000, size: 5, hours: 24, active: false, startsAt: null, updatedAt: at(1) })).toBe(true);
    expect(await s.getStoreGroupDeal(app.id, made.id)).toEqual({ ...made, priceCents: 30000, size: 5, hours: 24, active: false, startsAt: null, updatedAt: at(1) });
    expect(await s.updateStoreGroupDeal(other.id, made.id, { active: true })).toBe(false);
  });

  it("289.16 joins a group once, completes it exactly at its size, then starts a new one", async () => {
    const s = make();
    const app = await groupApp(s);
    const [sara, omar, lina, deniz] = await Promise.all([1, 2, 3, 4].map((n) => groupCustomer(s, app.id, n)));
    const deal = await s.createStoreGroupDeal(dealOf(app.id, 21));
    const join = (userId: number, minutes: number, quantity = 1) =>
      s.joinStoreGroup({ appId: app.id, dealId: deal.id, userId, quantity, lang: "ar", now: at(minutes), terms: terms(deal, at(minutes + 48 * 60)) });

    const first = await join(sara!.id, 0, 2);
    expect(first).toMatchObject({ ok: true, completed: false, expired: null, group: { status: "open", memberCount: 1, size: 3, priceCents: 35000, productId: 21, variantId: null, startedAt: at(0), endsAt: at(48 * 60), closedAt: null, settledAt: null } });
    if (!first.ok) throw new Error("joined");
    expect(first.member).toEqual({ id: first.member.id, appId: app.id, groupId: first.group.id, userId: sara!.id, quantity: 2, lang: "ar", joinedAt: at(0), outcome: null, orderId: null, place: null });
    // Once per group.
    const again = await join(sara!.id, 1);
    expect(again).toMatchObject({ ok: false, reason: "member", group: { id: first.group.id, memberCount: 1 } });
    // The second joins the same group, whose terms stay as they were; where their order goes is kept as given.
    const place = { country: "TR", city: "İzmir", lat: 38.4237, lng: 27.1428 };
    const second = await s.joinStoreGroup({ appId: app.id, dealId: deal.id, userId: omar!.id, quantity: 1, lang: "ar", now: at(2), terms: terms(deal, at(2 + 48 * 60)), place });
    expect(second).toMatchObject({ ok: true, completed: false, group: { id: first.group.id, memberCount: 2, endsAt: at(48 * 60) }, member: { place } });
    const third = await join(lina!.id, 3);
    expect(third).toMatchObject({ ok: true, completed: true, group: { id: first.group.id, status: "complete", memberCount: 3, closedAt: at(3) } });
    // The next starts a new group.
    const fourth = await join(deniz!.id, 4);
    expect(fourth).toMatchObject({ ok: true, completed: false, group: { status: "open", memberCount: 1, startedAt: at(4) } });
    if (!fourth.ok) throw new Error("joined");
    expect(fourth.group.id).not.toBe(first.group.id);

    expect((await s.listStoreGroupMembers(app.id, [first.group.id])).map((m) => m.userId)).toEqual([sara!.id, omar!.id, lina!.id]);
    expect((await s.listStoreGroupMembers(app.id, [first.group.id])).map((m) => m.place)).toEqual([null, place, null]);
    expect((await s.listStoreGroupMemberships(app.id, omar!.id, 10))[0]?.place).toEqual(place);
    expect((await s.listStoreGroups(app.id, { dealIds: [deal.id], limit: 10 })).map((g) => [g.id, g.status, g.memberCount])).toEqual([
      [fourth.group.id, "open", 1],
      [first.group.id, "complete", 3],
    ]);
    expect((await s.listStoreGroups(app.id, { statuses: ["complete"], limit: 10 })).map((g) => g.id)).toEqual([first.group.id]);
    expect((await s.listStoreGroups(app.id, { ids: [fourth.group.id], limit: 10 })).map((g) => g.id)).toEqual([fourth.group.id]);
    expect(await s.getStoreGroup(app.id, first.group.id)).toMatchObject({ status: "complete", memberCount: 3 });
    expect((await s.listStoreGroupMemberships(app.id, sara!.id, 10)).map((m) => m.groupId)).toEqual([first.group.id]);

    // A deal switched off takes no one.
    await s.updateStoreGroupDeal(app.id, deal.id, { active: false });
    expect(await join(sara!.id, 5)).toEqual({ ok: false, reason: "no_deal" });
    expect(await s.joinStoreGroup({ appId: app.id, dealId: deal.id + 999, userId: sara!.id, quantity: 1, lang: null, now: at(5), terms: terms(deal, at(60)) })).toEqual({ ok: false, reason: "no_deal" });
  });

  it("289.16 two joins at the same moment never overfill a group", async () => {
    const s = make();
    const app = await groupApp(s);
    const people = await Promise.all([1, 2, 3, 4, 5, 6].map((n) => groupCustomer(s, app.id, 10 + n)));
    const deal = await s.createStoreGroupDeal(dealOf(app.id, 31, { size: 2 }));
    const results = await Promise.all(people.map((p) => s.joinStoreGroup({ appId: app.id, dealId: deal.id, userId: p.id, quantity: 1, lang: null, now: at(0), terms: terms(deal, at(60)) })));
    expect(results.every((r) => r.ok)).toBe(true);
    expect(results.filter((r) => r.ok && r.completed)).toHaveLength(3);
    const groups = await s.listStoreGroups(app.id, { dealIds: [deal.id], limit: 10 });
    expect(groups.map((g) => [g.status, g.memberCount])).toEqual([
      ["complete", 2],
      ["complete", 2],
      ["complete", 2],
    ]);
  });

  it("289.16 fails an open group whose time ended on the next join, and leaves while open", async () => {
    const s = make();
    const app = await groupApp(s);
    const [sara, omar, lina] = await Promise.all([1, 2, 3].map((n) => groupCustomer(s, app.id, 20 + n)));
    const deal = await s.createStoreGroupDeal(dealOf(app.id, 41));
    const first = await s.joinStoreGroup({ appId: app.id, dealId: deal.id, userId: sara!.id, quantity: 1, lang: "en", now: at(0), terms: terms(deal, at(60)) });
    if (!first.ok) throw new Error("joined");
    await s.joinStoreGroup({ appId: app.id, dealId: deal.id, userId: omar!.id, quantity: 1, lang: "en", now: at(10), terms: terms(deal, at(70)) });
    // Omar leaves; the group stays open with Sara.
    expect(await s.leaveStoreGroup(app.id, first.group.id, omar!.id, at(20))).toBe("left");
    expect(await s.leaveStoreGroup(app.id, first.group.id, omar!.id, at(21))).toBe("not_member");
    expect(await s.getStoreGroup(app.id, first.group.id)).toMatchObject({ status: "open", memberCount: 1 });
    // Its time ended: nobody leaves it, and the next join fails it and starts a new group.
    expect(await s.leaveStoreGroup(app.id, first.group.id, sara!.id, at(60))).toBe("closed");
    const late = await s.joinStoreGroup({ appId: app.id, dealId: deal.id, userId: lina!.id, quantity: 1, lang: "tr", now: at(61), terms: terms(deal, at(121)) });
    expect(late).toMatchObject({ ok: true, completed: false, expired: { id: first.group.id, status: "failed", closedAt: at(60), memberCount: 1 }, group: { status: "open", memberCount: 1 } });
    expect(await s.getStoreGroup(app.id, first.group.id)).toMatchObject({ status: "failed", closedAt: at(60), settledAt: null });
    // The last member leaving: the group is gone.
    if (!late.ok) throw new Error("joined");
    expect(await s.leaveStoreGroup(app.id, late.group.id, lina!.id, at(62))).toBe("left");
    expect(await s.getStoreGroup(app.id, late.group.id)).toBeNull();
    // The owner turns the deal off: its open group fails, once.
    const next = await s.joinStoreGroup({ appId: app.id, dealId: deal.id, userId: lina!.id, quantity: 1, lang: "tr", now: at(63), terms: terms(deal, at(123)) });
    if (!next.ok) throw new Error("joined");
    expect(await s.failStoreGroup(app.id, next.group.id, at(64))).toBe(true);
    expect(await s.failStoreGroup(app.id, next.group.id, at(65))).toBe(false);
    expect(await s.getStoreGroup(app.id, next.group.id)).toMatchObject({ status: "failed", closedAt: at(64) });
  });

  it("289.16 settles a group once (again only when it stopped part way) and lists what is due", async () => {
    const s = make();
    const app = await groupApp(s);
    const [sara, omar, lina] = await Promise.all([1, 2, 3].map((n) => groupCustomer(s, app.id, 30 + n)));
    const deal = await s.createStoreGroupDeal(dealOf(app.id, 51, { size: 2 }));
    const join = (userId: number, minutes: number) => s.joinStoreGroup({ appId: app.id, dealId: deal.id, userId, quantity: 1, lang: null, now: at(minutes), terms: terms(deal, at(minutes + 60)) });
    const a = await join(sara!.id, 0);
    const b = await join(omar!.id, 1);
    if (!a.ok || !b.ok) throw new Error("joined");
    const complete = b.group;
    const c = await join(lina!.id, 2);
    if (!c.ok) throw new Error("joined");
    const open = c.group;
    const due = async (minutes: number, staleMinutes = minutes - 10) => (await s.listStoreGroupsDue(at(minutes), at(staleMinutes), 500)).filter((g) => g.appId === app.id).map((g) => g.id);

    // The complete group isn't settled yet; the open one isn't due until its time ends.
    expect(await due(5)).toEqual([complete.id]);
    expect(await due(62)).toEqual([complete.id, open.id]);
    expect(await s.claimStoreGroupSettlement(app.id, open.id, at(5), at(-5))).toBe(false);
    expect(await s.claimStoreGroupSettlement(app.id, complete.id, at(5), at(-5))).toBe(true);
    expect(await s.claimStoreGroupSettlement(app.id, complete.id, at(5), at(-5))).toBe(false);
    // It stopped part way (a member without an outcome): taken again only once it is stale.
    expect(await due(10)).toEqual([]);
    expect(await s.claimStoreGroupSettlement(app.id, complete.id, at(10), at(0))).toBe(false);
    expect(await due(30, 20)).toEqual([complete.id]);
    expect(await s.claimStoreGroupSettlement(app.id, complete.id, at(30), at(20))).toBe(true);
    const order = await s.createCatalogOrder(orderOf(app.id, sara!.id, { groupBuy: { groupId: complete.id, dealId: deal.id } }));
    const [first, second] = await s.listStoreGroupMembers(app.id, [complete.id]);
    await s.setStoreGroupMemberOutcome(app.id, first!.id, "ordered", order.id);
    await s.setStoreGroupMemberOutcome(app.id, second!.id, "out_of_stock", null);
    expect(await s.listStoreGroupMembers(app.id, [complete.id])).toMatchObject([
      { userId: sara!.id, outcome: "ordered", orderId: order.id },
      { userId: omar!.id, outcome: "out_of_stock", orderId: null },
    ]);
    expect(await s.getCatalogOrder(app.id, order.id)).toMatchObject({ groupBuy: { groupId: complete.id, dealId: deal.id } });
    expect(await due(90, 80)).toEqual([open.id]);
    expect(await s.claimStoreGroupSettlement(app.id, complete.id, at(90), at(80))).toBe(false);
    // The open group's time ended: it fails, then is settled once.
    expect(await s.failStoreGroup(app.id, open.id, open.endsAt)).toBe(true);
    expect(await due(90, 80)).toEqual([open.id]);
    expect(await s.claimStoreGroupSettlement(app.id, open.id, at(90), at(80))).toBe(true);
    expect(await due(90, 80)).toEqual([]);
  });

  it("289.16 lists the group orders waiting for payment and cancels one only while it waits", async () => {
    const s = make();
    const app = await groupApp(s);
    const sara = await groupCustomer(s, app.id, 41);
    const group = { groupId: 1, dealId: 1 };
    const old = await s.createCatalogOrder(orderOf(app.id, sara.id, { groupBuy: group, createdAt: at(-25 * 60) }));
    const fresh = await s.createCatalogOrder(orderOf(app.id, sara.id, { groupBuy: group, createdAt: at(-60) }));
    const ordinary = await s.createCatalogOrder(orderOf(app.id, sara.id, { createdAt: at(-25 * 60) }));
    const transfer = await s.createCatalogOrder(orderOf(app.id, sara.id, { groupBuy: group, createdAt: at(-25 * 60), manualPayment: { method: "bank_transfer", name: "Bank transfer", instructions: "IBAN TR00 0000", dueAt: at(24 * 60).toISOString() } }));
    const paid = await s.createCatalogOrder(orderOf(app.id, sara.id, { groupBuy: group, createdAt: at(-25 * 60), status: "processing", paidAt: at(-24 * 60) }));
    const unpaid = async () => (await s.listUnpaidGroupOrders(at(-24 * 60), 500)).filter((o) => o.appId === app.id).map((o) => o.id);
    expect(await unpaid()).toEqual([old.id]);
    expect(await s.cancelUnpaidCatalogOrder(app.id, old.id, NOW)).toBe(true);
    expect(await s.getCatalogOrder(app.id, old.id)).toMatchObject({ status: "cancelled", updatedAt: NOW });
    expect(await s.cancelUnpaidCatalogOrder(app.id, old.id, NOW)).toBe(false);
    expect(await s.cancelUnpaidCatalogOrder(app.id, paid.id, NOW)).toBe(false);
    expect(await s.cancelUnpaidCatalogOrder(app.id, transfer.id, NOW)).toBe(false);
    expect(await unpaid()).toEqual([]);
    expect((await s.getCatalogOrder(app.id, fresh.id))?.status).toBe("pending");
    expect((await s.getCatalogOrder(app.id, ordinary.id))?.groupBuy ?? null).toBeNull();
  });

  it("289.16 removes a customer's places in groups with their account", async () => {
    const s = make();
    const app = await groupApp(s);
    const [sara, omar] = await Promise.all([1, 2].map((n) => groupCustomer(s, app.id, 50 + n)));
    const deal = await s.createStoreGroupDeal(dealOf(app.id, 61));
    const a = await s.joinStoreGroup({ appId: app.id, dealId: deal.id, userId: sara!.id, quantity: 1, lang: null, now: at(0), terms: terms(deal, at(60)) });
    await s.joinStoreGroup({ appId: app.id, dealId: deal.id, userId: omar!.id, quantity: 3, lang: null, now: at(1), terms: terms(deal, at(61)) });
    if (!a.ok) throw new Error("joined");
    await s.deleteHostedUser(app.id, sara!.id);
    expect((await s.listStoreGroupMembers(app.id, [a.group.id])).map((m) => [m.userId, m.quantity])).toEqual([[omar!.id, 3]]);
    expect(await s.getStoreGroup(app.id, a.group.id)).toMatchObject({ memberCount: 1 });
  });
}
