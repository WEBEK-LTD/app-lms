import { randomUUID } from "node:crypto";
import { expect, it } from "vitest";
import { activateClient } from "@/lib/admin/clients";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import type { DataStore } from "@/lib/data/store";
import type { PlanPayment, YallappSubscription } from "@/lib/data/types";

/**
 * 291.4 Yallapp's subscriptions in the store, the same on the memory store
 * and on MySQL or MariaDB (migration 0209): one per gateway reference, the
 * state kept, listed per client and app newest first, the ones due for the
 * hourly check oldest checked first; and a renewal's payment recorded once
 * per period (its token), marked as a renewal. 291.12 (migration 0211) A
 * paid payment marked until what it paid for was given, taken up by one
 * trigger at a time; the renewals still to stop; and which app a
 * subscription belongs to when an account makes its first app or a plan
 * moves.
 */

const NOW = new Date("2031-07-01T09:00:00.000Z");
const at = (hours: number) => new Date(NOW.getTime() + hours * 3_600_000);

/** `atOnce`: the database's unique index also refuses a subscription written at the same moment; the memory store looks for it, then writes. */
export function yallappSubscriptionsStoreSuite(store: () => DataStore, { atOnce = false }: { atOnce?: boolean } = {}) {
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
    stopAskedAt: null,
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

    const patch = { status: "past_due", cancelAtPeriodEnd: true, failedAt: at(1), failedRef: "in_2", payUrl: "https://invoice.stripe.test/in_2", stopAskedAt: at(1), updatedAt: at(1) } as const;
    await s.updateYallappSubscription(sub.id, patch);
    expect(await s.getYallappSubscription(sub.id)).toEqual({ ...sub, ...patch });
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
    // 291.12 Kept late, its end not known yet: asked about too.
    const noEnd = subscriptionOf(base, { currentPeriodEnd: null, updatedAt: at(-2) });
    for (const sub of [due, dueFailed, notYet, justChecked, stopped, noEnd]) await s.createYallappSubscription(sub);
    const found = await s.listYallappSubscriptionsDue({ endedBefore: at(-1), checkedBefore: at(-1), limit: 1000 });
    const mine = found.filter((x) => x.clientId === client.id).map((x) => x.id);
    expect(mine).toEqual([dueFailed.id, due.id, noEnd.id]);
    // A database kept between runs would list them again in the next one.
    for (const sub of [due, dueFailed, noEnd, justChecked]) await s.updateYallappSubscription(sub.id, { status: "canceled" });
  });

  it("291.12 finds the renewals asked to stop a while ago that still go on, longest waiting first", async () => {
    const { s, client, app, payment } = await clientWithPayment();
    const base = { clientId: client.id, appId: app.id, firstPaymentId: payment.id };
    const asked = subscriptionOf(base, { stopAskedAt: at(-3) });
    const askedFirst = subscriptionOf(base, { stopAskedAt: at(-4), status: "past_due" });
    const askedNow = subscriptionOf(base, { stopAskedAt: at(-1) });
    const never = subscriptionOf(base);
    const stopped = subscriptionOf(base, { stopAskedAt: at(-3), cancelAtPeriodEnd: true });
    const ended = subscriptionOf(base, { stopAskedAt: at(-3), status: "canceled" });
    for (const sub of [asked, askedFirst, askedNow, never, stopped, ended]) await s.createYallappSubscription(sub);
    // Asked before that time, not at it.
    const list = async (askedBefore: Date) => (await s.listYallappSubscriptionsToStop({ askedBefore, limit: 1000 })).filter((x) => x.clientId === client.id).map((x) => x.id);
    expect(await list(at(-1))).toEqual([askedFirst.id, asked.id]);
    expect(await s.listYallappSubscriptionsToStop({ askedBefore: at(-1), limit: 1 })).toHaveLength(1);
    await s.updateYallappSubscription(askedFirst.id, { stopAskedAt: at(0) });
    expect(await list(at(-1))).toEqual([asked.id]);
    for (const sub of [asked, askedFirst, askedNow]) await s.updateYallappSubscription(sub.id, { cancelAtPeriodEnd: true, stopAskedAt: null });
    expect(await list(at(1))).toEqual([]);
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
    // A webhook and the hourly check at once: one of them pays it.
    const paid = await Promise.all([1, 2, 3].map(() => s.payPlanPayment(renewal.id, "in_2", at(1))));
    expect(paid.filter(Boolean)).toHaveLength(1);
    expect(await s.payPlanPayment(renewal.id, "in_2", at(1))).toBe(false);
    // The next period read by three triggers at once: recorded once.
    const next = { ...renewal, tokenHash: `renewal-${randomUUID()}` };
    const recorded = await Promise.all([1, 2, 3].map(() => s.createRenewalPayment({ ...next, id: randomUUID() })));
    expect(recorded.filter(Boolean)).toHaveLength(1);
    const listed = await s.listPlanPayments({ clientId: client.id, limit: 10 });
    expect(listed.filter((p) => p.renewalOf === sub.id).map((p) => p.status).sort()).toEqual(["paid", "pending"]);
    expect(listed.find((p) => p.id === payment.id)?.renewalOf ?? null).toBeNull();
    await s.finishPlanDelivery(renewal.id);
  });

  it.runIf(atOnce)("291.12 keeps one subscription when the webhook and the client's return record it at the same moment", async () => {
    const { s, client, app, payment } = await clientWithPayment();
    const sub = subscriptionOf({ clientId: client.id, appId: app.id, firstPaymentId: payment.id });
    const kept = await Promise.all([1, 2, 3].map(() => s.createYallappSubscription({ ...sub, id: randomUUID() })));
    expect(kept.filter(Boolean)).toHaveLength(1);
    expect(await s.listYallappSubscriptions({ appId: app.id, limit: 10 })).toHaveLength(1);
  });

  it("291.12 marks a payment to deliver in the same write that makes it paid, and one trigger at a time takes it up", async () => {
    const { s, payment } = await clientWithPayment();
    const waiting: PlanPayment = { ...payment, id: randomUUID(), status: "pending", tokenHash: randomUUID(), paymentId: null, paidAt: null };
    await s.createPlanPayment(waiting);
    const kept = async () => (await s.listPlanPayments({ id: waiting.id, limit: 1 }))[0]!;
    // Nothing to deliver before it's paid, nor for one recorded as paid at once.
    expect(await s.claimPlanDelivery(waiting.id, at(1), at(1))).toBe(false);
    expect(await s.claimPlanDelivery(payment.id, at(1), at(1))).toBe(false);

    expect(await s.payPlanPayment(waiting.id, "in_9", at(1))).toBe(true);
    expect(await kept()).toMatchObject({ status: "paid", paymentId: "in_9", paidAt: at(1), undeliveredSince: at(1) });
    // The trigger that paid it is at it: taken up only when it started before then, never at that very time.
    expect(await s.claimPlanDelivery(waiting.id, at(2), at(1))).toBe(false);
    expect((await kept()).undeliveredSince).toEqual(at(1));

    // A webhook, the client's return and the job at once: one of them delivers it.
    const claims = await Promise.all([at(3), at(3.001), at(3.002), at(3.003)].map((now) => s.claimPlanDelivery(waiting.id, now, at(2))));
    expect(claims.filter(Boolean)).toHaveLength(1);
    expect((await kept()).undeliveredSince!.getTime()).toBeGreaterThanOrEqual(at(3).getTime());
    // And again once that one had its time too.
    expect(await s.claimPlanDelivery(waiting.id, at(5), at(4))).toBe(true);

    await s.finishPlanDelivery(waiting.id);
    expect(await kept()).toMatchObject({ status: "paid", paidAt: at(1), undeliveredSince: null });
    expect(await s.claimPlanDelivery(waiting.id, at(9), at(8))).toBe(false);
  });

  it("291.12 lists the paid payments never finished, longest waiting first, whatever our team deleted", async () => {
    const { s, client, app, payment } = await clientWithPayment();
    const paidAt = async (paid: Date) => {
      const p: PlanPayment = { ...payment, id: randomUUID(), status: "pending", tokenHash: randomUUID(), paymentId: null, paidAt: null };
      await s.createPlanPayment(p);
      expect(await s.payPlanPayment(p.id, `in_${p.id.slice(0, 8)}`, paid)).toBe(true);
      return p.id;
    };
    const second = await paidAt(at(2));
    const first = await paidAt(at(1));
    const deleted = await paidAt(at(3));
    const old = await paidAt(at(-100));
    const now = await paidAt(at(5));
    const done = await paidAt(at(2));
    await s.finishPlanDelivery(done);
    await s.setPlanPaymentsDeleted({ ids: [deleted], deleted: { at: at(4), by: "owner@yallapp.test" } });
    const list = async () => (await s.listUndeliveredPlanPayments({ paidAfter: at(-50), startedBefore: at(5), limit: 1000 })).filter((p) => p.clientId === client.id && p.appId === app.id);
    const listed = await list();
    expect(listed.map((p) => p.id)).toEqual([first, second, deleted]);
    expect(listed[0]).toMatchObject({ status: "paid", undeliveredSince: at(1), paidAt: at(1) });
    // Tried again since: it goes behind the others.
    expect(await s.claimPlanDelivery(first, at(4), at(2))).toBe(true);
    expect((await list()).map((p) => p.id)).toEqual([second, deleted, first]);
    expect(await s.listUndeliveredPlanPayments({ paidAfter: at(-50), startedBefore: at(5), limit: 1 })).toHaveLength(1);
    // A database kept between runs would list them again in the next one.
    for (const id of [first, second, deleted, old, now]) await s.finishPlanDelivery(id);
    expect(await list()).toEqual([]);
  });

  it("291.12 an account's first app takes what renews on its own from before it, its next apps don't", async () => {
    const s = store();
    const account = async () => (await registerClient(s, { name: "Ada", email: `ada-${randomUUID()}@renewals.test`, whatsapp: "+905446731942", siteUrl: "", password: null }, NOW)).client;
    const [client, other] = [await account(), await account()];
    const before = async (clientId: string) => {
      const payment: PlanPayment = { id: randomUUID(), clientId, appId: null, plan: "growth", months: 1, amountCents: 2000, currency: "USD", status: "paid", tokenHash: randomUUID(), paymentId: "in_first", createdAt: NOW, paidAt: NOW, paymentProvider: "stripe" };
      await s.createPlanPayment(payment);
      const sub = subscriptionOf({ clientId, appId: "", firstPaymentId: payment.id }, { appId: null });
      await s.createYallappSubscription(sub);
      return { payment, sub };
    };
    const mine = await before(client.id);
    const theirs = await before(other.id);
    const appOf = async (id: string) => (await s.getYallappSubscription(id))!.appId;
    // A Studio project has its own plans: it isn't the first app.
    await s.createApp({ ...newApp(client.id, null, NOW), section: "studio" });
    expect(await appOf(mine.sub.id)).toBeNull();

    const first = newApp(client.id, null, at(1));
    await s.createApp(first);
    expect(await s.getYallappSubscription(mine.sub.id)).toEqual({ ...mine.sub, appId: first.id });
    expect((await s.listPlanPayments({ id: mine.payment.id, limit: 1 }))[0]!.appId).toBe(first.id);
    expect((await s.listYallappSubscriptions({ appId: first.id, limit: 10 })).map((x) => x.id)).toEqual([mine.sub.id]);
    expect(await appOf(theirs.sub.id)).toBeNull();

    // Another one without an app (paid from the account's page) isn't the second app's.
    const later = await before(client.id);
    await s.createApp(newApp(client.id, null, at(2)));
    expect(await appOf(later.sub.id)).toBeNull();
    expect(await appOf(mine.sub.id)).toBe(first.id);
  });

  it("291.12 a plan moved between an account's apps takes its renewals; to another account's app, they stay with who pays them", async () => {
    const { s, client, app, payment } = await clientWithPayment();
    const { app: elsewhere } = await clientWithPayment();
    const target = newApp(client.id, null, at(1));
    await s.createApp(target);
    const base = { clientId: client.id, appId: app.id, firstPaymentId: payment.id };
    const plan = subscriptionOf(base);
    const addon = subscriptionOf(base, { purpose: "addon", plan: null, appAddonId: randomUUID() });
    const ofTarget = subscriptionOf({ ...base, appId: target.id });
    for (const sub of [plan, addon, ofTarget]) await s.createYallappSubscription(sub);
    const apps = async () => Promise.all([plan, addon, ofTarget].map(async (x) => (await s.getYallappSubscription(x.id))!.appId));

    // The plan's rows only: moving the payments or the builds leaves them.
    for (const group of ["payments", "builds"] as const) await s.repointAppRows(app.id, target.id, group, at(2));
    expect(await apps()).toEqual([app.id, app.id, target.id]);

    await s.repointAppRows(app.id, target.id, "plan", at(2));
    expect(await apps()).toEqual([target.id, target.id, target.id]);
    expect(await s.getYallappSubscription(plan.id)).toEqual({ ...plan, appId: target.id });

    // To an app of another account: whose card pays it doesn't change with it.
    await s.repointAppRows(target.id, elsewhere.id, "plan", at(3));
    expect(await apps()).toEqual([target.id, target.id, target.id]);
    expect(await s.listYallappSubscriptions({ appId: elsewhere.id, limit: 10 })).toEqual([]);
  });

  it("291.12 keeps the payment a license's period was added for, once however often it's given", async () => {
    const { s, client, app } = await clientWithPayment();
    const key = Buffer.alloc(32, 7);
    const give = (paymentId: string | null, activeUntil: Date, now: Date) => activateClient(s, { clientId: client.id, appId: app.id, plan: "growth", activeUntil, paymentNote: `Paid ${paymentId}`, paymentId }, key, now);
    const license = async () => (await s.getLicenseForApp(client.id, app.id))!;
    const [first, second] = [randomUUID(), randomUUID()];
    expect((await give(first, at(24 * 30), NOW)).created).toBe(true);
    expect(await license()).toMatchObject({ lastPaymentId: first, expiresAt: at(24 * 30) });
    // Tried again: only what was left is done.
    await give(first, at(24 * 60), at(1));
    expect(await license()).toMatchObject({ lastPaymentId: first, expiresAt: at(24 * 30) });
    await give(second, at(24 * 60), at(2));
    expect(await license()).toMatchObject({ lastPaymentId: second, expiresAt: at(24 * 60) });
    expect((await s.getClientById(client.id))!.paymentNote!.match(new RegExp(first, "g"))).toHaveLength(1);
    // By our team, without a payment: the period changes, the mark stays.
    await give(null, at(24 * 90), at(3));
    expect(await license()).toMatchObject({ lastPaymentId: second, expiresAt: at(24 * 90) });
  });
}
