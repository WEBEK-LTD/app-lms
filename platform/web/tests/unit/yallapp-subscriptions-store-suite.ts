import { randomUUID } from "node:crypto";
import { expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import type { DataStore } from "@/lib/data/store";
import type { PlanPayment, YallappSubscription } from "@/lib/data/types";

/**
 * 291.4 Yallapp's subscriptions in the store, the same on the memory store
 * and on MySQL or MariaDB (migration 0209): one per gateway reference, the
 * state kept, listed per client and app newest first, the ones due for the
 * hourly check oldest checked first; and a renewal's payment recorded once
 * per period (its token), marked as a renewal.
 */

const NOW = new Date("2031-07-01T09:00:00.000Z");
const at = (hours: number) => new Date(NOW.getTime() + hours * 3_600_000);

export function yallappSubscriptionsStoreSuite(store: () => DataStore) {
  async function clientWithPayment() {
    const s = store();
    const { client } = await registerClient(s, { name: "Ada", email: `ada-${randomUUID()}@renewals.test`, whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
    const app = newApp(client.id, null, NOW);
    await s.createApp(app);
    const payment: PlanPayment = { id: randomUUID(), clientId: client.id, appId: app.id, plan: "growth", months: 1, amountCents: 2000, currency: "USD", status: "paid", tokenHash: randomUUID(), paymentId: "in_first", createdAt: NOW, paidAt: NOW, paymentProvider: "stripe" };
    await s.createPlanPayment(payment);
    return { s, client, app, payment };
  }

  const subscriptionOf = (input: { clientId: string; appId: string; firstPaymentId: string }, patch: Partial<YallappSubscription> = {}): YallappSubscription => ({
    id: randomUUID(),
    clientId: input.clientId,
    appId: input.appId,
    provider: "stripe",
    providerRef: `sub_${randomUUID()}`,
    customerRef: "cus_1",
    firstPaymentId: input.firstPaymentId,
    purpose: "plan",
    plan: "growth",
    appAddonId: null,
    months: 1,
    amountCents: 2000,
    currency: "USD",
    status: "active",
    cancelAtPeriodEnd: false,
    currentPeriodEnd: at(24 * 30),
    failedAt: null,
    failedRef: null,
    payUrl: null,
    createdAt: NOW,
    updatedAt: NOW,
    ...patch,
  });

  it("keeps one subscription per gateway reference, with its state", async () => {
    const { s, client, app, payment } = await clientWithPayment();
    const sub = subscriptionOf({ clientId: client.id, appId: app.id, firstPaymentId: payment.id });
    expect(await s.createYallappSubscription(sub)).toBe(true);
    expect(await s.createYallappSubscription({ ...sub, id: randomUUID() })).toBe(false);
    expect(await s.getYallappSubscription(sub.id)).toEqual(sub);
    expect(await s.getYallappSubscriptionByRef("stripe", sub.providerRef)).toEqual(sub);
    expect(await s.getYallappSubscriptionByRef("paypal", sub.providerRef)).toBeNull();

    await s.updateYallappSubscription(sub.id, { status: "past_due", cancelAtPeriodEnd: true, failedAt: at(1), failedRef: "in_2", payUrl: "https://invoice.stripe.test/in_2", updatedAt: at(1) });
    expect(await s.getYallappSubscription(sub.id)).toEqual({ ...sub, status: "past_due", cancelAtPeriodEnd: true, failedAt: at(1), failedRef: "in_2", payUrl: "https://invoice.stripe.test/in_2", updatedAt: at(1) });
  });

  it("lists a client's and an app's subscriptions newest first", async () => {
    const { s, client, app, payment } = await clientWithPayment();
    const older = subscriptionOf({ clientId: client.id, appId: app.id, firstPaymentId: payment.id });
    const newer = subscriptionOf({ clientId: client.id, appId: app.id, firstPaymentId: payment.id }, { provider: "paypal", providerRef: `I-${randomUUID()}`, createdAt: at(2) });
    await s.createYallappSubscription(older);
    await s.createYallappSubscription(newer);
    expect((await s.listYallappSubscriptions({ clientId: client.id, limit: 10 })).map((x) => x.id)).toEqual([newer.id, older.id]);
    expect((await s.listYallappSubscriptions({ appId: app.id, limit: 1 })).map((x) => x.id)).toEqual([newer.id]);
  });

  it("finds the renewing subscriptions past their period's end, not asked about for a while, oldest checked first", async () => {
    const { s, client, app, payment } = await clientWithPayment();
    const base = { clientId: client.id, appId: app.id, firstPaymentId: payment.id };
    const due = subscriptionOf(base, { currentPeriodEnd: at(-5), updatedAt: at(-3) });
    const dueFailed = subscriptionOf(base, { status: "past_due", currentPeriodEnd: at(-5), updatedAt: at(-4) });
    const notYet = subscriptionOf(base, { currentPeriodEnd: at(5), updatedAt: at(-3) });
    const justChecked = subscriptionOf(base, { currentPeriodEnd: at(-5), updatedAt: NOW });
    const stopped = subscriptionOf(base, { status: "canceled", currentPeriodEnd: at(-5), updatedAt: at(-3) });
    for (const sub of [due, dueFailed, notYet, justChecked, stopped]) await s.createYallappSubscription(sub);
    const found = await s.listYallappSubscriptionsDue({ endedBefore: at(-1), checkedBefore: at(-1), limit: 100 });
    const mine = found.filter((x) => x.clientId === client.id).map((x) => x.id);
    expect(mine).toEqual([dueFailed.id, due.id]);
  });

  it("291 lists the renewals of these months coming in a window, soonest first, active and not stopped", async () => {
    const { s, client, app, payment } = await clientWithPayment();
    const base = { clientId: client.id, appId: app.id, firstPaymentId: payment.id };
    const soon = subscriptionOf(base, { months: 12, currentPeriodEnd: at(100) });
    const sooner = subscriptionOf(base, { months: 36, currentPeriodEnd: at(10) });
    const monthly = subscriptionOf(base, { months: 1, currentPeriodEnd: at(10) });
    const later = subscriptionOf(base, { months: 12, currentPeriodEnd: at(200) });
    const past = subscriptionOf(base, { months: 12, currentPeriodEnd: at(-1) });
    const stopped = subscriptionOf(base, { months: 12, currentPeriodEnd: at(10), cancelAtPeriodEnd: true });
    const failed = subscriptionOf(base, { months: 12, currentPeriodEnd: at(10), status: "past_due" });
    for (const sub of [soon, sooner, monthly, later, past, stopped, failed]) await s.createYallappSubscription(sub);
    const found = await s.listYallappSubscriptionsRenewing({ from: NOW, to: at(168), months: [12, 24, 36], limit: 100 });
    expect(found.filter((x) => x.clientId === client.id).map((x) => x.id)).toEqual([sooner.id, soon.id]);
  });

  it("records a renewal's payment once per period", async () => {
    const { s, client, app, payment } = await clientWithPayment();
    const sub = subscriptionOf({ clientId: client.id, appId: app.id, firstPaymentId: payment.id });
    await s.createYallappSubscription(sub);
    const renewal: PlanPayment = { ...payment, id: randomUUID(), status: "pending", tokenHash: `renewal-${randomUUID()}`, paymentId: null, paidAt: null, renewalOf: sub.id };
    expect(await s.createRenewalPayment(renewal)).toBe(true);
    expect(await s.createRenewalPayment({ ...renewal, id: randomUUID() })).toBe(false);
    expect(await s.getPlanPaymentByToken(renewal.tokenHash)).toMatchObject({ id: renewal.id, renewalOf: sub.id, status: "pending" });
    expect(await s.payPlanPayment(renewal.id, "in_2", at(1))).toBe(true);
    expect(await s.payPlanPayment(renewal.id, "in_2", at(1))).toBe(false);
    const listed = await s.listPlanPayments({ clientId: client.id, limit: 10 });
    expect(listed.filter((p) => p.renewalOf === sub.id)).toHaveLength(1);
    expect(listed.find((p) => p.id === payment.id)?.renewalOf ?? null).toBeNull();
  });
}
