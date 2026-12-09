import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { registerClient } from "@/lib/auth/accounts";
import { couponClaimLimits } from "@/lib/billing/coupons";
import { createPool, MysqlStore } from "@/lib/data/mysql";
import type { Coupon, CouponRedemption, PlanPayment } from "@/lib/data/types";

/**
 * 253 On MySQL or MariaDB: a New Year offer's two codes (NEWYEAR20 and
 * NEWYEAR40) are one use per account, also when two payments with the two
 * codes start at the same instant on two connections: both coupons' rows
 * are locked in the order of their ids and the account's uses of either
 * counted in the same transaction (DataStore.claimCouponRedemption
 * `oneOfCoupons`). Runs only with YALLAPP_TEST_DATABASE_URL (a database with
 * the migrations applied).
 */
const url = process.env.YALLAPP_TEST_DATABASE_URL;
const NOW = new Date("2026-12-10T09:00:00.000Z");

describe.skipIf(!url)("253 New Year's two codes, one use per account, on MySQL", () => {
  // Two pools: two connections, so the claims below really run at the same time.
  const poolA = createPool({ url: url!, ssl: "disabled" });
  const poolB = createPool({ url: url!, ssl: "disabled" });
  const store = new MysqlStore(poolA);
  const other = new MysqlStore(poolB);
  afterAll(async () => {
    await poolA.end();
    await poolB.end();
  });

  const newClient = () => registerClient(store, { name: "Nour", email: `nour-${randomUUID()}@mysql.test`, whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);

  const coupon = (code: string, months: 0 | 12): Coupon => ({
    id: randomUUID(),
    code: `${code}${randomUUID().slice(0, 6).toUpperCase()}`,
    note: "",
    discount: { kind: "percent", percent: months ? 20 : 40 },
    plans: ["studio_3"],
    periods: [months],
    validFrom: null,
    validUntil: null,
    maxRedemptions: null,
    maxPerClient: 1,
    firstPaymentOnly: false,
    active: true,
    createdAt: NOW,
    updatedAt: NOW,
    createdBy: "admin@yallapp.test",
  });

  const claim = (s: MysqlStore, c: Coupon, clientId: string, group: string[]) => {
    const payment: PlanPayment = {
      id: randomUUID(),
      clientId,
      appId: null,
      plan: "studio_3",
      months: c.periods![0]!,
      amountCents: 960000,
      currency: "EGP",
      status: "pending",
      tokenHash: randomUUID().replace(/-/g, "").padEnd(64, "0"),
      paymentId: null,
      createdAt: NOW,
      paidAt: null,
    };
    const redemption: CouponRedemption = {
      couponId: c.id,
      paymentId: payment.id,
      clientId,
      code: c.code,
      plan: "studio_3",
      fullCents: 1200000,
      discountCents: 240000,
      currency: "EGP",
      status: "pending",
      createdAt: NOW,
      redeemedAt: null,
    };
    return s.claimCouponRedemption(redemption, couponClaimLimits(c, NOW, group), payment);
  };

  it("lets exactly one of two payments at the same instant with the two codes pass, over and over", async () => {
    const yearly = coupon("NEWYEAR20", 12);
    const lifetime = coupon("NEWYEAR40", 0);
    expect(await store.createCoupon(yearly)).toBe(true);
    expect(await store.createCoupon(lifetime)).toBe(true);
    const group = [yearly.id, lifetime.id];
    for (let round = 0; round < 8; round++) {
      const { client } = await newClient();
      // The two codes on two connections at once, the order switched each round.
      const [a, b] = round % 2 ? [store, other] : [other, store];
      const results = await Promise.all([claim(a, yearly, client.id, group), claim(b, lifetime, client.id, group)]);
      expect(results.filter(Boolean), `round ${round}`).toHaveLength(1);
      const uses = [...(await store.listCouponRedemptions({ couponId: yearly.id })), ...(await store.listCouponRedemptions({ couponId: lifetime.id }))].filter((u) => u.clientId === client.id);
      expect(uses).toHaveLength(1);
      // Only the payment that got its use was recorded.
      expect(await store.listPlanPayments({ clientId: client.id, limit: 5 })).toHaveLength(1);
    }
  });

  it("still lets two different accounts use the two codes at the same instant", async () => {
    const yearly = coupon("NEWYEAR20", 12);
    const lifetime = coupon("NEWYEAR40", 0);
    await store.createCoupon(yearly);
    await store.createCoupon(lifetime);
    const group = [yearly.id, lifetime.id];
    const [{ client: one }, { client: two }] = await Promise.all([newClient(), newClient()]);
    const results = await Promise.all([claim(store, yearly, one.id, group), claim(other, lifetime, two.id, group)]);
    expect(results).toEqual([true, true]);
    // Without the group (any other coupon) a claim locks and counts its own coupon only, as before.
    const plain = coupon("PLAIN", 12);
    await store.createCoupon(plain);
    expect(await claim(store, plain, one.id, [])).toBe(true);
  });
});
