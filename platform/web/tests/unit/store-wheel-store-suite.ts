import { randomUUID } from "node:crypto";
import { expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import type { DataStore } from "@/lib/data/store";
import type { App, HostedUser, StoreWheel, StoreWheelSpin } from "@/lib/data/types";

/**
 * 289.15 The shop's spin wheel in the data stores, the same on the memory
 * store and on MySQL or MariaDB (migration 0206): its setup saved and
 * changed, each spin recorded once per turn, the newest first, counted,
 * a spin's coupon cleared when the coupon is deleted, and the spins gone
 * with the customer's account.
 */

export const NOW = new Date("2026-12-14T09:00:00.000Z");

export async function wheelApp(s: DataStore): Promise<App> {
  const suffix = randomUUID().slice(0, 8);
  const { client } = await registerClient(s, { name: "Maarad Boutique", email: `maarad-${suffix}@wheel.test`, whatsapp: "+905446731948", siteUrl: "", password: null }, NOW);
  const app: App = { ...newApp(client.id, null, NOW, "store"), backend: "hosted", appName: "Maarad", connector: { kind: "catalog" } };
  await s.createApp(app);
  return app;
}

export async function wheelCustomer(s: DataStore, appId: string, n: number): Promise<HostedUser> {
  return (await s.createHostedUser({ appId, phone: `+90532123${String(4000 + n)}`, name: `Customer ${n}`, email: null, city: null, now: NOW }))!;
}

export function wheelOf(appId: string, patch: Partial<StoreWheel> = {}): StoreWheel {
  return {
    appId,
    enabled: true,
    slices: [
      { label: "10% off", kind: "percent", value: 10, minOrderCents: null, weight: 30 },
      { label: "No prize", kind: "none", value: 0, minOrderCents: null, weight: 40 },
      { label: "₺50 off", kind: "amount", value: 5000, minOrderCents: 30000, weight: 25 },
      { label: "20% off", kind: "percent", value: 20, minOrderCents: null, weight: 5 },
    ],
    frequency: "day",
    codeDays: 7,
    startsOn: "2026-12-01",
    endsOn: "2026-12-31",
    updatedAt: NOW,
    ...patch,
  };
}

function spinOf(appId: string, userId: number, turn: number, patch: Partial<Omit<StoreWheelSpin, "id">> = {}): Omit<StoreWheelSpin, "id"> {
  return {
    appId,
    userId,
    turn,
    sliceIndex: 1,
    prize: { label: "No prize", kind: "none", value: 0, minOrderCents: null },
    couponId: null,
    code: null,
    expiresAt: null,
    createdAt: new Date(NOW.getTime() + turn * 1000),
    ...patch,
  };
}

export function storeWheelStoreSuite(make: () => DataStore) {
  it("289.15 saves the wheel's setup per shop and changes it in place", async () => {
    const s = make();
    const app = await wheelApp(s);
    const other = await wheelApp(s);
    expect(await s.getStoreWheel(app.id)).toBeNull();
    await s.saveStoreWheel(wheelOf(app.id));
    expect(await s.getStoreWheel(app.id)).toEqual(wheelOf(app.id));
    expect(await s.getStoreWheel(other.id)).toBeNull();
    const later = new Date(NOW.getTime() + 60_000);
    const changed = wheelOf(app.id, { enabled: false, frequency: "once", codeDays: 30, startsOn: null, endsOn: null, updatedAt: later, slices: wheelOf(app.id).slices.slice(0, 4).reverse() });
    await s.saveStoreWheel(changed);
    expect(await s.getStoreWheel(app.id)).toEqual(changed);
  });

  it("289.15 records each customer's spins once per turn, the newest first, and counts them", async () => {
    const s = make();
    const app = await wheelApp(s);
    const other = await wheelApp(s);
    const sara = await wheelCustomer(s, app.id, 1);
    const omar = await wheelCustomer(s, app.id, 2);
    const coupon = (await s.createCatalogCoupon({ appId: app.id, code: "WIN-ABCDEFGHJK", kind: "percent", value: 10, minOrderCents: null, endsAt: new Date("2026-12-21T09:00:00.000Z"), maxUses: 1, active: true, createdAt: NOW, startsAt: null, public: false }))!;
    const won = spinOf(app.id, sara.id, 1, { sliceIndex: 0, prize: { label: "10% off", kind: "percent", value: 10, minOrderCents: null }, couponId: coupon.id, code: coupon.code, expiresAt: coupon.endsAt });
    const first = (await s.addStoreWheelSpin(won))!;
    expect(first).toEqual({ ...won, id: first.id });
    // The same turn again (two spins at the same moment): the second isn't recorded.
    expect(await s.addStoreWheelSpin(spinOf(app.id, sara.id, 1))).toBeNull();
    const second = (await s.addStoreWheelSpin(spinOf(app.id, sara.id, 2)))!;
    const omars = (await s.addStoreWheelSpin(spinOf(app.id, omar.id, 1)))!;
    expect((await s.listStoreWheelSpins(app.id, { limit: 10 })).map((x) => x.id)).toEqual([omars.id, second.id, first.id]);
    expect((await s.listStoreWheelSpins(app.id, { userId: sara.id, limit: 10 })).map((x) => x.turn)).toEqual([2, 1]);
    expect(await s.listStoreWheelSpins(app.id, { userId: sara.id, limit: 1 })).toEqual([{ ...spinOf(app.id, sara.id, 2), id: second.id }]);
    expect(await s.listStoreWheelSpins(other.id, { limit: 10 })).toEqual([]);
    expect(await s.countStoreWheelSpins(app.id)).toEqual({ spins: 3, wins: 1 });
    expect(await s.countStoreWheelSpins(other.id)).toEqual({ spins: 0, wins: 0 });
    expect(await s.listStoreWheelCouponIds(app.id)).toEqual([coupon.id]);
    // The owner deletes the won coupon: the spin keeps its code, without the coupon.
    await s.deleteCatalogCoupon(app.id, coupon.id);
    expect((await s.listStoreWheelSpins(app.id, { userId: sara.id, limit: 10 }))[1]).toMatchObject({ couponId: null, code: "WIN-ABCDEFGHJK" });
    expect(await s.listStoreWheelCouponIds(app.id)).toEqual([]);
  });

  it("289.15 removes a customer's spins with their account", async () => {
    const s = make();
    const app = await wheelApp(s);
    const sara = await wheelCustomer(s, app.id, 3);
    const omar = await wheelCustomer(s, app.id, 4);
    await s.addStoreWheelSpin(spinOf(app.id, sara.id, 1));
    await s.addStoreWheelSpin(spinOf(app.id, omar.id, 1));
    await s.deleteHostedUser(app.id, sara.id);
    expect((await s.listStoreWheelSpins(app.id, { limit: 10 })).map((x) => x.userId)).toEqual([omar.id]);
  });
}
