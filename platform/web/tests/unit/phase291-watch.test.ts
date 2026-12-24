import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { deliveryNote, NOT_DELIVERED } from "@/app/admin/payments/labels";
import { newApp } from "@/lib/app/setup";
import { deletePayments } from "@/lib/billing/deleted-payments";
import { receiptNumber } from "@/lib/billing/receipt";
import { sha256Hex } from "@/lib/crypto/tokens";
import type { MemoryStore } from "@/lib/data/memory";
import type { App, Client, PlanPayment, TeamAlert, YallappSubscription } from "@/lib/data/types";
import { watchPayments } from "@/lib/watch/payments";
import { runWatch } from "@/lib/watch/watch";
import { days, NOW, setupClient } from "./helpers";

/**
 * 291.12 What the team is told about clients' payments: one that was taken
 * and not delivered, a renewal that was to stop and still renews, and one
 * that is late with nobody knowing why. Each opens one alert, emailed once,
 * that closes when it's over; and the badge the admin's lists show meanwhile.
 */

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const at = (ms: number) => new Date(NOW.getTime() + ms);
const DAY = 24 * HOUR;

let store: MemoryStore;
let client: Client;
let app: App;
let mailed: TeamAlert[];

beforeEach(async () => {
  const setup = await setupClient({ plan: "growth" });
  store = setup.store;
  client = setup.client;
  app = { ...newApp(client.id, null, NOW), appName: "Ada Bakes" };
  await store.createApp(app);
  mailed = [];
});

const mail = async (alert: TeamAlert) => void mailed.push(alert);
const watch = (now: Date) => runWatch({ store, now, mail, jobs: [], dispatch: true });
const open = async () => (await store.listTeamAlerts({ open: true, limit: 50 })).sort((a, b) => a.key.localeCompare(b.key));
const alertOf = async (key: string) => (await open()).find((a) => a.key === key);

/** Paid at `paidAt` (by default at the start), its delivery never finished. */
async function paid(paidAt = NOW, over: Partial<PlanPayment> = {}): Promise<PlanPayment> {
  const id = randomUUID();
  const payment: PlanPayment = {
    id,
    clientId: client.id,
    appId: app.id,
    plan: "growth",
    months: 1,
    amountCents: 2000,
    currency: "USD",
    status: "pending",
    tokenHash: sha256Hex(id),
    paymentId: null,
    createdAt: paidAt,
    paidAt: null,
    paymentProvider: "stripe",
    ...over,
  } as PlanPayment;
  await store.createPlanPayment(payment);
  await store.payPlanPayment(id, "in_1", paidAt);
  return (await store.listPlanPayments({ id, deleted: "with", limit: 1 }))[0]!;
}

let made = 0;
async function renewal(over: Partial<YallappSubscription> = {}): Promise<YallappSubscription> {
  const n = ++made;
  const subscription: YallappSubscription = {
    id: randomUUID(),
    clientId: client.id,
    appId: app.id,
    provider: "stripe",
    providerRef: `sub_${n}`,
    customerRef: `cus_${n}`,
    firstPaymentId: randomUUID(),
    purpose: "plan",
    plan: "growth",
    appAddonId: null,
    months: 1,
    amountCents: 2000,
    currency: "USD",
    status: "active",
    cancelAtPeriodEnd: false,
    currentPeriodEnd: days(30),
    failedAt: null,
    failedRef: null,
    payUrl: null,
    createdAt: NOW,
    updatedAt: NOW,
    ...over,
  };
  await store.createYallappSubscription(subscription);
  return subscription;
}

describe("291.12 a payment taken and not delivered", () => {
  it("is told an hour after it was paid, once, and closes when it's delivered", async () => {
    const payment = await paid();
    expect(await watch(at(30 * MINUTE))).toEqual({ alerts: 0, closed: 0 });
    expect(await watch(at(HOUR + 5 * MINUTE))).toEqual({ alerts: 1, closed: 0 });
    const alert = (await alertOf("payment_undelivered"))!;
    expect(alert).toMatchObject({ kind: "payment_undelivered", title: "A payment is paid but not delivered", link: "/admin/payments", count: 1 });
    expect(alert.detail).toContain(`${receiptNumber(payment)}, $20 from Ada Academy (Ada Bakes), paid ${NOW.toISOString().slice(0, 10)}`);
    expect(alert.detail).toContain("for 14 days");
    expect(mailed.map((a) => a.kind)).toEqual(["payment_undelivered"]);

    // The next runs: counted, not emailed again, also while the job is trying it at that very minute.
    await watch(at(HOUR + 10 * MINUTE));
    expect(await store.claimPlanDelivery(payment.id, at(HOUR + 15 * MINUTE), at(HOUR + 10 * MINUTE))).toBe(true);
    expect(await watch(at(HOUR + 15 * MINUTE))).toEqual({ alerts: 1, closed: 0 });
    expect(await alertOf("payment_undelivered")).toMatchObject({ id: alert.id, count: 3 });
    expect(mailed).toHaveLength(1);

    await store.finishPlanDelivery(payment.id);
    expect(await watch(at(HOUR + 20 * MINUTE))).toEqual({ alerts: 0, closed: 1 });
    expect(await open()).toEqual([]);
    expect((await store.listTeamAlerts({ open: false, limit: 1 }))[0]).toMatchObject({ id: alert.id, resolvedBy: "watch" });
  });

  it("one alert for several, the first ten named", async () => {
    for (let i = 0; i < 12; i++) await paid(at(i * MINUTE));
    await watch(at(2 * HOUR));
    const alert = (await alertOf("payment_undelivered"))!;
    expect(alert.title).toBe("12 payments are paid but not delivered");
    expect(alert.detail.match(/YA-/g)).toHaveLength(10);
    expect(alert.detail).toContain("; and 2 more.");
    expect(mailed).toHaveLength(1);
  });

  it("one our team deleted from its lists is still given, and still told", async () => {
    const payment = await paid();
    await deletePayments(store, { ids: [payment.id] }, "selin@yallapp.test", at(10 * MINUTE));
    const later = at(2 * HOUR);
    // The job finds it and takes it up as any other.
    expect((await store.listUndeliveredPlanPayments({ paidAfter: days(-14), startedBefore: later, limit: 5 })).map((p) => p.id)).toEqual([payment.id]);
    await watch(later);
    const alert = (await alertOf("payment_undelivered"))!;
    expect(alert.link).toBe("/admin/payments?show=deleted");
    expect(alert.detail).toContain("(deleted from the list)");
    expect(await store.claimPlanDelivery(payment.id, later, at(HOUR))).toBe(true);
    await store.finishPlanDelivery(payment.id);
    expect(await watch(at(3 * HOUR))).toEqual({ alerts: 0, closed: 1 });
  });

  it("one the job gave up on is never closed as if it were delivered; marked done by the team, it isn't told again", async () => {
    const payment = await paid();
    await watch(at(2 * HOUR));
    const after = at(15 * DAY);
    expect(await watch(after)).toEqual({ alerts: 1, closed: 0 });
    const alert = (await alertOf("payment_undelivered"))!;
    expect(alert.detail).toContain("(no longer tried)");
    expect(alert.detail).toContain("press Given by hand beside the payment");
    expect(alert.detail).toContain("yours to give, on the client's page");
    expect(alert.detail).toContain(receiptNumber(payment));
    expect(mailed).toHaveLength(1);

    await store.resolveTeamAlert(alert.id, "selin@yallapp.test", after);
    expect(await watch(at(15 * DAY + 5 * MINUTE))).toEqual({ alerts: 0, closed: 0 });
    // Another one: told, with the old one that was never given.
    const other = await paid(at(16 * DAY));
    await watch(at(16 * DAY + 2 * HOUR));
    const again = (await alertOf("payment_undelivered"))!;
    expect(again.title).toBe("2 payments are paid but not delivered");
    expect(again.detail.indexOf(receiptNumber(other))).toBeLessThan(again.detail.indexOf(receiptNumber(payment)));
    expect(mailed).toHaveLength(2);
  });
});

describe("291.12 a renewal that was to stop", () => {
  it("is told from 3 days before it would be charged, once, and closes when it stops", async () => {
    const s = await renewal({ stopAskedAt: NOW, currentPeriodEnd: days(10) });
    expect(await watch(at(HOUR))).toEqual({ alerts: 0, closed: 0 });
    const near = at(8 * DAY);
    expect(await watch(near)).toEqual({ alerts: 1, closed: 0 });
    const alert = (await alertOf("renewal_not_stopped"))!;
    expect(alert).toMatchObject({ kind: "renewal_not_stopped", title: "A renewal couldn't be stopped", link: `/admin/clients/${client.id}?tab=payments#h-subscriptions` });
    expect(alert.detail).toContain(`Stripe ${s.providerRef}, $20 / month from Ada Academy (Ada Bakes), paid until ${days(10).toISOString().slice(0, 10)}`);
    expect(alert.detail).toContain("Asked to stop (by the client or our team, or because");
    expect(alert.detail).toContain("stop it in Stripe's or PayPal's own dashboard, by its reference, then press It's stopped on the client's page, under Payments › Renewals.");

    // Asked again by the job (it notes the time first): the alert stays as it is, without a second email.
    await store.updateYallappSubscription(s.id, { stopAskedAt: at(8 * DAY + 5 * MINUTE) });
    expect(await watch(at(8 * DAY + 5 * MINUTE))).toEqual({ alerts: 0, closed: 0 });
    expect(await alertOf("renewal_not_stopped")).toMatchObject({ id: alert.id, count: 1 });
    expect(await watch(at(8 * DAY + 10 * MINUTE))).toEqual({ alerts: 1, closed: 0 });
    expect(mailed).toHaveLength(1);

    await store.updateYallappSubscription(s.id, { cancelAtPeriodEnd: true, stopAskedAt: null });
    expect(await watch(at(8 * DAY + 15 * MINUTE))).toEqual({ alerts: 0, closed: 1 });
  });

  it("being asked at this moment isn't one the gateway didn't stop", async () => {
    const now = at(HOUR);
    await renewal({ stopAskedAt: at(HOUR - 30_000), currentPeriodEnd: at(DAY) });
    expect(await watch(now)).toEqual({ alerts: 0, closed: 0 });
    expect(await watch(at(HOUR + 5 * MINUTE))).toEqual({ alerts: 1, closed: 0 });
  });

  it("one past its period, failing or with no end known is told too, and several point to the invoices", async () => {
    await renewal({ provider: "paypal", providerRef: "I-LATE", stopAskedAt: NOW, status: "past_due", currentPeriodEnd: days(-1) });
    await renewal({ stopAskedAt: NOW, currentPeriodEnd: null });
    const other = await setupOther();
    await renewal({ clientId: other, appId: null, months: 12, stopAskedAt: NOW, currentPeriodEnd: days(2) });
    await watch(at(HOUR));
    const alert = (await alertOf("renewal_not_stopped"))!;
    expect(alert.title).toBe("3 renewals couldn't be stopped");
    expect(alert.detail).toContain("PayPal I-LATE");
    expect(alert.detail).toContain("paid until an unknown day");
    expect(alert.detail).toContain("$20 / year from Lina Farouk, paid until");
    expect(alert.link).toBe("/admin/invoices");
    // Only this alert: what was asked to stop isn't "late" as well.
    expect((await open()).map((a) => a.key)).toEqual(["renewal_not_stopped"]);
  });
});

describe("291.12 a renewal started with test keys", () => {
  it("is never told, whether it was to stop or is late: it charges nobody", async () => {
    await renewal({ sandbox: true, stopAskedAt: NOW, currentPeriodEnd: days(1) });
    await renewal({ sandbox: true, currentPeriodEnd: days(-5) });
    await renewal({ sandbox: true, currentPeriodEnd: null, createdAt: days(-5) });
    expect(await watch(at(HOUR))).toEqual({ alerts: 0, closed: 0 });
    // Beside a real one, only that one is counted.
    const real = await renewal({ stopAskedAt: NOW, currentPeriodEnd: days(1) });
    await watch(at(HOUR));
    const alert = (await alertOf("renewal_not_stopped"))!;
    expect(alert.title).toBe("A renewal couldn't be stopped");
    expect(alert.detail).toContain(`renewing: Stripe ${real.providerRef},`);
    expect((await open()).map((a) => a.key)).toEqual(["renewal_not_stopped"]);
  });
});

/** A second account, without an app. */
async function setupOther(): Promise<string> {
  const { registerClient } = await import("@/lib/auth/accounts");
  const { client: other } = await registerClient(store, { name: "Lina Farouk", email: "lina@example.test", whatsapp: "+905446731943", siteUrl: "https://lina.test", password: null }, NOW);
  return other.id;
}

describe("291.12 a renewal nobody heard of", () => {
  it("is told 2 days after the paid period's end, once, and closes when its payment is seen", async () => {
    const s = await renewal({ currentPeriodEnd: days(1) });
    // The day after its end, the hourly check is still asking.
    expect(await watch(at(2 * DAY))).toEqual({ alerts: 0, closed: 0 });
    const late = at(3 * DAY + HOUR);
    expect(await watch(late)).toEqual({ alerts: 1, closed: 0 });
    const alert = (await alertOf("renewal_unseen"))!;
    expect(alert).toMatchObject({ kind: "renewal_unseen", title: "A renewal is over 2 days late", link: `/admin/clients/${client.id}?tab=payments#h-subscriptions` });
    expect(alert.detail).toContain(`Stripe ${s.providerRef}`);
    expect(alert.detail).toContain("If it's over there, press Stop renewing on the client's page, under Payments › Renewals. If it then says Asked to stop, the keys saved now don't know it: make sure it's stopped there, then press It's stopped.");
    expect(alert.detail).toContain("runs 3 days past what was paid");
    await watch(at(3 * DAY + 2 * HOUR));
    expect(mailed.map((a) => a.kind)).toEqual(["renewal_unseen"]);

    await store.updateYallappSubscription(s.id, { currentPeriodEnd: days(32) });
    expect(await watch(at(3 * DAY + 3 * HOUR))).toEqual({ alerts: 0, closed: 1 });
  });

  it("one whose paid period was never read is told after 2 days", async () => {
    await renewal({ currentPeriodEnd: null });
    expect(await watch(at(DAY))).toEqual({ alerts: 0, closed: 0 });
    expect(await watch(at(2 * DAY + HOUR))).toEqual({ alerts: 1, closed: 0 });
    expect((await alertOf("renewal_unseen"))!.detail).toContain("paid until an unknown day");
  });

  it("says nothing of a healthy one, one that failed (its client was emailed), and stopped or ended ones", async () => {
    await renewal();
    await renewal({ status: "past_due", currentPeriodEnd: days(-5), failedAt: NOW, failedRef: "in_9" });
    await renewal({ cancelAtPeriodEnd: true, currentPeriodEnd: days(-5) });
    await renewal({ status: "canceled", cancelAtPeriodEnd: true, currentPeriodEnd: days(-5) });
    await renewal({ status: "incomplete", currentPeriodEnd: null, createdAt: days(-5) });
    await paidAndDelivered();
    expect(await watch(at(3 * DAY))).toEqual({ alerts: 0, closed: 0 });
    expect(await open()).toEqual([]);
    expect(mailed).toEqual([]);
  });
});

async function paidAndDelivered(): Promise<void> {
  const payment = await paid();
  await store.finishPlanDelivery(payment.id);
}

describe("291.12 the watch goes on", () => {
  it("one look that fails leaves its alert as it is, and the others are told", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    await paid();
    const s = await renewal({ currentPeriodEnd: days(-3) });
    await watch(at(2 * HOUR));
    expect((await open()).map((a) => a.key)).toEqual(["payment_undelivered", "renewal_unseen"]);

    const broken = Object.create(store) as MemoryStore;
    broken.listUndeliveredPlanPayments = async () => Promise.reject(new Error("database gone"));
    await store.updateYallappSubscription(s.id, { currentPeriodEnd: days(27) });
    expect(await watchPayments({ store: broken, now: at(3 * HOUR), mail })).toEqual({ alerts: 0, closed: 1 });
    expect((await open()).map((a) => a.key)).toEqual(["payment_undelivered"]);
    expect(logged).toHaveBeenCalledWith("[watch] payment_undelivered", "database gone");
    logged.mockRestore();
  });

  it("reads little when all is well: five short lists", async () => {
    const calls: string[] = [];
    const counted = new Proxy(store, {
      get(target, name) {
        const value = Reflect.get(target, name, target);
        if (typeof value !== "function") return value;
        return (...args: unknown[]) => {
          calls.push(String(name));
          return (value as (...a: unknown[]) => unknown).apply(target, args);
        };
      },
    });
    expect(await watchPayments({ store: counted, now: NOW, mail })).toEqual({ alerts: 0, closed: 0 });
    expect(calls.sort()).toEqual(["listTeamAlerts", "listUndeliveredPlanPayments", "listYallappSubscriptionsDue", "listYallappSubscriptionsRenewing", "listYallappSubscriptionsToStop"]);
  });
});

describe("291.12 the badge in the admin's lists", () => {
  const payment = { status: "paid" as const, paidAt: NOW, undeliveredSince: NOW };

  it("says a payment isn't delivered once its first minutes are over, whenever it was last tried", () => {
    expect(NOT_DELIVERED).toBe("Paid, not delivered yet");
    expect(deliveryNote(payment, at(5 * MINUTE))).toBeNull();
    expect(deliveryNote(payment, at(5 * MINUTE + 1))).toBe("Tried again on its own, for 14 days.");
    // Tried again a second ago: still not delivered.
    expect(deliveryNote({ ...payment, undeliveredSince: at(HOUR) }, at(HOUR + 1000))).toBe("Tried again on its own, for 14 days.");
    expect(deliveryNote(payment, at(14 * DAY))).toBe("Tried again on its own, for 14 days.");
    expect(deliveryNote(payment, at(14 * DAY + 1))).toBe("No longer tried on its own: give it on the client's page.");
  });

  it("says nothing of the others", () => {
    expect(deliveryNote({ ...payment, undeliveredSince: null }, at(DAY))).toBeNull();
    // Paid before there was a mark, or by bank transfer.
    expect(deliveryNote({ status: "paid", paidAt: NOW }, at(DAY))).toBeNull();
    expect(deliveryNote({ status: "pending", paidAt: null, undeliveredSince: null }, at(DAY))).toBeNull();
    expect(deliveryNote({ status: "failed", paidAt: null, undeliveredSince: null }, at(DAY))).toBeNull();
  });
});
