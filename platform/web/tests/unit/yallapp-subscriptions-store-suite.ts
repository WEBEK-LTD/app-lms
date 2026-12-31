import { createHash, randomUUID } from "node:crypto";
import { expect, it } from "vitest";
import type { AppAddon } from "@/lib/addons/types";
import { ledgerEntry } from "@/lib/agencies/ledger";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import type { DataStore } from "@/lib/data/store";
import type { AgencySale, App, AppDeletion, License, PlanPayment, StoragePack, YallappSubscription } from "@/lib/data/types";
import type { YallaEntitlement } from "@/lib/yalla/types";

/**
 * 291.4 Yallapp's subscriptions in the store, the same on the memory store
 * and on MySQL or MariaDB (migration 0209): one per gateway reference, the
 * state kept, listed per client and app newest first, the ones due for the
 * hourly check oldest checked first; and a renewal's payment recorded once
 * per period (its token), marked as a renewal. 291.12 (migration 0211) A
 * paid payment marked until what it paid for was given, taken up by one
 * trigger at a time; what each payment paid for given once, in the step
 * that marks it given (a plan's period, its storage, an add-on, Yalla LMS,
 * an agency's part); the renewals still to stop, those nobody uses too; and
 * which app a subscription belongs to when an account makes its first app
 * or a plan moves.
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
    sandbox: true,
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

  it("298 lists the ones about to be charged more than their first payment, in their first period only", async () => {
    const { s, client, app, payment } = await clientWithPayment();
    const base = { clientId: client.id, appId: app.id, firstPaymentId: payment.id };
    // Paid $20 with a coupon, $40 from the next period on.
    const coupon = subscriptionOf(base, { amountCents: 4000, createdAt: at(-26 * 24), currentPeriodEnd: at(5 * 24) });
    const sameAmount = subscriptionOf(base, { amountCents: 2000, createdAt: at(-26 * 24), currentPeriodEnd: at(5 * 24) });
    // Its second month: it was charged in full already.
    const second = subscriptionOf(base, { amountCents: 4000, createdAt: at(-57 * 24), currentPeriodEnd: at(5 * 24) });
    const half = subscriptionOf(base, { amountCents: 4000, months: 6, createdAt: at(-180 * 24), currentPeriodEnd: at(4 * 24) });
    const stopped = subscriptionOf(base, { amountCents: 4000, createdAt: at(-26 * 24), currentPeriodEnd: at(5 * 24), cancelAtPeriodEnd: true });
    const unknown = subscriptionOf({ ...base, firstPaymentId: randomUUID() }, { amountCents: 4000, createdAt: at(-26 * 24), currentPeriodEnd: at(5 * 24) });
    for (const sub of [coupon, sameAmount, second, half, stopped, unknown]) await s.createYallappSubscription(sub);
    const mine = async (raised?: boolean) =>
      (await s.listYallappSubscriptionsRenewing({ from: NOW, to: at(168), months: [1, 6], raised, limit: 100 })).filter((x) => x.clientId === client.id).map((x) => x.id);
    expect(await mine(true)).toEqual([half.id, coupon.id]);
    expect((await mine()).sort()).toEqual([coupon.id, sameAmount.id, second.id, half.id, unknown.id].sort());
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

  const givenTo = async (s: DataStore, id: string) => (await s.listPlanPayments({ id, deleted: "with", limit: 1 }))[0]?.givenAt ?? null;

  /** Another paid payment of the same app. */
  const paidPayment = async (s: DataStore, like: PlanPayment): Promise<string> => {
    const id = randomUUID();
    await s.createPlanPayment({ ...like, id, tokenHash: randomUUID(), paymentId: `in_${id.slice(0, 8)}` });
    return id;
  };

  /** The owner deletes an app: its row waits 7 days. */
  const deletionOf = (app: App, deletedAt: Date): AppDeletion => ({ id: randomUUID(), appId: app.id, clientId: app.clientId, appName: "Ada", reason: "owner", deletedBy: "ada@renewals.test", deletedAt, purgeAfter: new Date(deletedAt.getTime() + 7 * 86_400_000), status: "waiting", closedAt: null, closedBy: null, pendingBuilds: [] });

  const licenseFor = (clientId: string, appId: string | null, patch: Partial<License> = {}): License => {
    const id = randomUUID();
    return { id, clientId, appId, keyHash: createHash("sha256").update(id).digest("hex"), keyEncrypted: "enc", keyLast4: "ABCD", plan: "growth", expiresAt: at(24 * 30), nextPlan: null, nextPlanAt: null, createdAt: NOW, updatedAt: NOW, ...patch };
  };

  it("291.12 gives a payment's period to its license once: the license made with it, then its end moved as it was read", async () => {
    const { s, client, app, payment } = await clientWithPayment();
    const license = async () => (await s.getLicenseForApp(client.id, app.id))!;
    const made = licenseFor(client.id, app.id);
    expect(await s.giveLicenseTime(payment.id, { create: made }, at(1))).toBe("given");
    expect(await license()).toMatchObject({ id: made.id, plan: "growth", expiresAt: at(24 * 30) });
    expect(await givenTo(s, payment.id)).toEqual(at(1));
    // Tried again, by whichever trigger: given before, nothing changes.
    expect(await s.giveLicenseTime(payment.id, { read: await license(), patch: { expiresAt: at(24 * 60) } }, at(2))).toBe("before");
    expect(await license()).toMatchObject({ expiresAt: at(24 * 30) });

    // Two payments worked out from the same reading: the second one reads it again.
    const [second, third] = [await paidPayment(s, payment), await paidPayment(s, payment)];
    const read = await license();
    expect(await s.giveLicenseTime(second, { read, patch: { expiresAt: at(24 * 60) } }, at(3))).toBe("given");
    expect(await s.giveLicenseTime(third, { read, patch: { expiresAt: at(24 * 60) } }, at(3))).toBe("changed");
    // Nothing of it was written: neither the end nor the mark.
    expect(await givenTo(s, third)).toBeNull();
    expect(await license()).toMatchObject({ expiresAt: at(24 * 60) });
    expect(await s.giveLicenseTime(third, { read: await license(), patch: { plan: "pro", expiresAt: at(24 * 90) } }, at(4))).toBe("given");
    expect(await license()).toMatchObject({ plan: "pro", expiresAt: at(24 * 90), updatedAt: at(4) });

    // A license made meanwhile isn't made twice, and a payment that isn't there gives nothing.
    expect(await s.giveLicenseTime(await paidPayment(s, payment), { create: licenseFor(client.id, app.id) }, at(5))).toBe("changed");
    expect(await s.giveLicenseTime(randomUUID(), { read: await license(), patch: { expiresAt: at(24 * 900) } }, at(5))).toBe("before");
    expect(await license()).toMatchObject({ id: made.id, expiresAt: at(24 * 90) });
  });

  it("291.12 gives one period of two asked for at the same moment, and both in the end", async () => {
    const { s, client, app, payment } = await clientWithPayment();
    expect(await s.giveLicenseTime(payment.id, { create: licenseFor(client.id, app.id) }, NOW)).toBe("given");
    const others = await Promise.all([1, 2, 3].map(() => paidPayment(s, payment)));
    const month = 24 * 30 * 3_600_000;
    const give = async (id: string) => {
      for (let i = 0; i < 20; i += 1) {
        const read = (await s.getLicenseForApp(client.id, app.id))!;
        const given = await s.giveLicenseTime(id, { read, patch: { expiresAt: new Date(read.expiresAt.getTime() + month) } }, at(1));
        if (given !== "changed") return given;
      }
      throw new Error("Never given");
    };
    // Each asked for by two triggers.
    const answers = await Promise.all([...others, ...others].map(give));
    expect(answers.filter((a) => a === "given")).toHaveLength(3);
    expect((await s.getLicenseForApp(client.id, app.id))!.expiresAt).toEqual(at(24 * 120));
  });

  it("291.12 gives the storage packs paid with a period in the same step, and those paid on their own once", async () => {
    const { s, client, app, payment } = await clientWithPayment();
    const packOf = (id: string, until: Date): StoragePack => ({ id, appId: app.id, clientId: client.id, offer: "plus25", gb: 25, activeUntil: until, paymentId: payment.id, createdAt: NOW, updatedAt: NOW, endedNoticeAt: null });
    const [one, two] = [randomUUID(), randomUUID()];
    const packs = async () => (await s.listStoragePacks(app.id)).map((p) => [p.id, p.activeUntil.getTime(), p.paymentId]).sort((a, b) => String(a[0]).localeCompare(String(b[0])));
    expect(await s.giveLicenseTime(payment.id, { create: licenseFor(client.id, app.id), packs: [{ create: packOf(one, at(24 * 30)) }] }, NOW)).toBe("given");
    expect(await packs()).toEqual([[one, at(24 * 30).getTime(), payment.id]]);

    // The license changed meanwhile: its packs aren't written either.
    const second = await paidPayment(s, payment);
    const read = (await s.getLicenseForApp(client.id, app.id))!;
    const renewed = { id: one, patch: { activeUntil: at(24 * 60), paymentId: second, updatedAt: at(1) } };
    expect(await s.giveLicenseTime(second, { read: { ...read, expiresAt: at(1) }, patch: { expiresAt: at(24 * 60) }, packs: [renewed] }, at(1))).toBe("changed");
    expect(await packs()).toEqual([[one, at(24 * 30).getTime(), payment.id]]);
    expect(await s.giveLicenseTime(second, { read, patch: { expiresAt: at(24 * 60) }, packs: [renewed] }, at(1))).toBe("given");
    expect(await packs()).toEqual([[one, at(24 * 60).getTime(), second]]);

    // A pack bought on its own.
    const alone = await paidPayment(s, { ...payment, purpose: "storage" });
    const bought = [{ create: { ...packOf(two, at(24 * 60)), paymentId: alone } }];
    expect(await s.giveStoragePacks(alone, bought, at(2))).toBe(true);
    expect(await s.giveStoragePacks(alone, [{ create: { ...packOf(randomUUID(), at(24 * 60)), paymentId: alone } }], at(3))).toBe(false);
    expect((await s.listStoragePacks(app.id)).map((p) => p.id).sort()).toEqual([one, two].sort());
  });

  it("291.12 gives an add-on's period once, and Yalla LMS's products together", async () => {
    const { s, client, app, payment } = await clientWithPayment();
    const addon: AppAddon = {
      id: randomUUID(),
      clientId: client.id,
      appId: app.id,
      addonId: "setup",
      kind: "service",
      name: "We set up your store",
      limit: null,
      amount: null,
      feature: null,
      billing: "12",
      activeUntil: at(24 * 30),
      status: "active",
      paymentId: payment.id,
      grantedBy: null,
      taskStatus: "new",
      taskNote: null,
      remindedFor: null,
      createdAt: NOW,
      updatedAt: NOW,
    };
    const kept = async () => (await s.listAppAddons({ appId: app.id })).map((a) => [a.id, a.activeUntil?.getTime(), a.paymentId]);
    expect(await s.giveAddonTime(payment.id, { create: addon }, NOW)).toBe("given");
    expect(await s.giveAddonTime(payment.id, { create: { ...addon, id: randomUUID() } }, NOW)).toBe("before");
    const renewal = await paidPayment(s, { ...payment, purpose: "addon" });
    const patch = { activeUntil: at(24 * 60), paymentId: renewal, updatedAt: at(1) };
    // It was cancelled, or its end moved, since it was read.
    expect(await s.giveAddonTime(renewal, { read: { ...addon, status: "cancelled" }, patch }, at(1))).toBe("changed");
    expect(await s.giveAddonTime(renewal, { read: { ...addon, activeUntil: at(5) }, patch }, at(1))).toBe("changed");
    expect(await kept()).toEqual([[addon.id, at(24 * 30).getTime(), payment.id]]);
    expect(await s.giveAddonTime(renewal, { read: addon, patch }, at(1))).toBe("given");
    expect(await s.giveAddonTime(renewal, { read: { ...addon, activeUntil: at(24 * 60) }, patch: { ...patch, activeUntil: at(24 * 90) } }, at(2))).toBe("before");
    expect(await kept()).toEqual([[addon.id, at(24 * 60).getTime(), renewal]]);

    const bundle = await paidPayment(s, { ...payment, appId: null, purpose: "yalla", plan: null });
    const product = (name: YallaEntitlement["product"], until: Date): YallaEntitlement => ({ id: randomUUID(), clientId: client.id, product: name, activeUntil: until, boughtAs: "bundle", source: "purchase", renew: true, lastPaymentId: bundle, grantedBy: null, remindedFor: null, createdAt: NOW, updatedAt: NOW });
    const [lms, theme] = [product("yalla_lms", at(24 * 365)), product("yalla_theme", at(24 * 365))];
    const products = async () => (await s.listYallaEntitlements({ clientId: client.id })).map((e) => [e.product, e.activeUntil.getTime()]).sort();
    expect(await s.giveYallaTime(bundle, [{ read: null, next: lms }, { read: null, next: theme }], NOW)).toBe("given");
    expect(await products()).toEqual([["yalla_lms", at(24 * 365).getTime()], ["yalla_theme", at(24 * 365).getTime()]]);
    expect(await s.giveYallaTime(bundle, [{ read: lms, next: { ...lms, activeUntil: at(24 * 730) } }], at(1))).toBe("before");
    // One of the two changed meanwhile: neither is given.
    const again = await paidPayment(s, { ...payment, appId: null, purpose: "yalla", plan: null });
    const year = [
      { read: lms, next: { ...lms, activeUntil: at(24 * 730), lastPaymentId: again } },
      { read: { ...theme, activeUntil: at(3) }, next: { ...theme, activeUntil: at(24 * 730), lastPaymentId: again } },
    ];
    expect(await s.giveYallaTime(again, year, at(1))).toBe("changed");
    expect(await products()).toEqual([["yalla_lms", at(24 * 365).getTime()], ["yalla_theme", at(24 * 365).getTime()]]);
    expect(await s.giveYallaTime(again, [year[0]!, { read: theme, next: year[1]!.next }], at(1))).toBe("given");
    expect(await products()).toEqual([["yalla_lms", at(24 * 730).getTime()], ["yalla_theme", at(24 * 730).getTime()]]);
  });

  it("291.12 changes a license only as it was read", async () => {
    const { s, client, app, payment } = await clientWithPayment();
    expect(await s.giveLicenseTime(payment.id, { create: licenseFor(client.id, app.id) }, NOW)).toBe("given");
    const read = (await s.getLicenseForApp(client.id, app.id))!;
    expect(await s.changeLicense(read, { nextPlan: "starter", nextPlanAt: read.expiresAt }, at(1))).toBe(true);
    // Read before the lower plan was chosen: it would undo it.
    expect(await s.changeLicense(read, { plan: "pro", nextPlan: null, nextPlanAt: null }, at(2))).toBe(false);
    expect(await s.getLicenseForApp(client.id, app.id)).toMatchObject({ plan: "growth", nextPlan: "starter", nextPlanAt: at(24 * 30) });
    expect(await s.changeLicense((await s.getLicenseForApp(client.id, app.id))!, { plan: "starter", nextPlan: null, nextPlanAt: null }, at(3))).toBe(true);
    expect(await s.getLicenseForApp(client.id, app.id)).toMatchObject({ plan: "starter", nextPlan: null, nextPlanAt: null });
  });

  it("291.12 pays an agency's part of a sale from its balance once: the line, the payment and the sale together", async () => {
    const { s, client, app } = await clientWithPayment();
    const { client: own } = await registerClient(s, { name: "Nile Studio", email: `nile-${randomUUID()}@renewals.test`, whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
    const agency = (await s.createAgency({ clientId: own.id, name: "Nile Studio", status: "active", tier: "tier_1", discountBp: null, noContact: false }, NOW))!;
    await s.addAgencyLedgerEntry(ledgerEntry({ agencyId: agency.id, kind: "topup", amountCents: 100_000, note: "Bank", createdBy: "admin@yallapp.test", createdAt: NOW }));
    const sale: AgencySale = {
      id: randomUUID(),
      agencyId: agency.id,
      clientId: client.id,
      appId: app.id,
      kind: "storage",
      plan: null,
      item: "plus25",
      period: "3",
      renews: null,
      amountCents: 1_500,
      currency: "USD",
      method: "bank",
      status: "pending",
      tokenHash: null,
      providerRef: null,
      paymentId: null,
      confirmedBy: null,
      planPaymentId: null,
      createdAt: NOW,
      paidAt: null,
      startedAt: null,
    };
    await s.createAgencySale(sale);
    const pay = (cents: number) => {
      const payment: PlanPayment = { id: randomUUID(), clientId: client.id, appId: app.id, plan: "growth", months: 1, amountCents: cents, currency: "EGP", status: "paid", tokenHash: randomUUID(), paymentId: null, createdAt: at(1), paidAt: at(1), purpose: "storage", method: "agency_balance", agencyId: agency.id, undeliveredSince: at(1) };
      return { payment, entry: ledgerEntry({ agencyId: agency.id, kind: "charge", amountCents: -cents, clientId: client.id, appId: app.id, note: "Storage", createdBy: "boss@studio.test", createdAt: at(1) }) };
    };
    const balance = async () => (await s.agencyBalances(agency.id)).EGP ?? 0;
    // Not before the client paid the agency.
    const early = pay(10_000);
    expect(await s.payFromAgencyBalance(early.entry, early.payment, sale.id)).toBe(false);
    expect(await s.settleAgencySale(sale.id, { status: "paid", paymentId: "TR-1" }, NOW)).toBe(true);
    // More than the balance holds: nothing is written.
    const big = pay(100_001);
    expect(await s.payFromAgencyBalance(big.entry, big.payment, sale.id)).toBe(false);
    expect(await balance()).toBe(100_000);
    // Confirmed twice at the same moment: paid once.
    const tries = [pay(10_000), pay(10_000), pay(10_000)];
    const paid = await Promise.all(tries.map((t) => s.payFromAgencyBalance(t.entry, t.payment, sale.id)));
    expect(paid.filter(Boolean)).toHaveLength(1);
    const { payment } = tries[paid.indexOf(true)]!;
    expect(await balance()).toBe(90_000);
    expect(await s.getAgencySale(sale.id)).toMatchObject({ planPaymentId: payment.id, startedAt: at(1) });
    expect((await s.listPlanPayments({ agencyId: agency.id, limit: 10 })).map((p) => [p.id, p.undeliveredSince?.getTime()])).toEqual([[payment.id, at(1).getTime()]]);
    expect((await s.listAgencyLedger(agency.id, 10)).filter((l) => l.kind === "charge").map((l) => l.planPaymentId)).toEqual([payment.id]);
    await s.finishPlanDelivery(payment.id);
  });

  it("291.12 finds the renewals nobody asked to stop though nobody uses them: the account suspended, the app deleted or in another account", async () => {
    const { s, client, app, payment } = await clientWithPayment();
    const base = { clientId: client.id, appId: app.id, firstPaymentId: payment.id };
    const list = async (clientId: string) => (await s.listYallappSubscriptionsToStop({ askedBefore: NOW, limit: 1000 })).filter((x) => x.clientId === clientId).map((x) => x.id);
    const live = subscriptionOf(base);
    const stopped = subscriptionOf(base, { cancelAtPeriodEnd: true });
    for (const sub of [live, stopped]) await s.createYallappSubscription(sub);
    expect(await list(client.id)).toEqual([]);
    await s.updateClient(client.id, { status: "suspended" }, at(1));
    expect(await list(client.id)).toEqual([live.id]);
    await s.updateClient(client.id, { status: "active" }, at(2));
    expect(await list(client.id)).toEqual([]);

    // The app went to another account; who pays its renewal stayed here.
    const other = await clientWithPayment();
    const strange = subscriptionOf({ clientId: client.id, appId: other.app.id, firstPaymentId: payment.id });
    await s.createYallappSubscription(strange);
    expect(await list(client.id)).toEqual([strange.id]);
    await s.updateYallappSubscription(strange.id, { status: "canceled" });

    // Being deleted (its row waits 7 days).
    expect(await s.softDeleteApp(deletionOf(app, at(3)))).toBe(true);
    expect(await list(client.id)).toEqual([live.id]);
    await s.updateYallappSubscription(live.id, { status: "canceled" });
    expect(await list(client.id)).toEqual([]);
  });

  it("291.12 an app made after the account's only one was deleted takes what was paid in between", async () => {
    const { s, client, app } = await clientWithPayment();
    expect(await s.softDeleteApp(deletionOf(app, at(1)))).toBe(true);
    const payment: PlanPayment = { id: randomUUID(), clientId: client.id, appId: null, plan: "growth", months: 1, amountCents: 2000, currency: "USD", status: "paid", tokenHash: randomUUID(), paymentId: "in_after", createdAt: at(2), paidAt: at(2), paymentProvider: "stripe" };
    await s.createPlanPayment(payment);
    expect(await s.giveLicenseTime(payment.id, { create: licenseFor(client.id, null) }, at(2))).toBe("given");
    const next = newApp(client.id, null, at(3));
    await s.createApp(next);
    expect(await s.getLicenseForApp(client.id, next.id)).toMatchObject({ plan: "growth" });
    expect((await s.listPlanPayments({ id: payment.id, limit: 1 }))[0]!.appId).toBe(next.id);
  });

  // 320 The free trial (migration 0222).

  const pendingTrial = (clientId: string, appId: string | null, over: Partial<PlanPayment> = {}): PlanPayment => ({
    ...{ id: randomUUID(), clientId, appId, plan: "growth", months: 1, amountCents: 0, currency: "USD", status: "pending", tokenHash: randomUUID(), paymentId: null, createdAt: NOW, paidAt: null, paymentProvider: "stripe", trialDays: 7 },
    ...over,
  });

  async function newClient() {
    const s = store();
    const { client } = await registerClient(s, { name: "Ada", email: `ada-${randomUUID()}@renewals.test`, whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
    const app = newApp(client.id, null, NOW);
    await s.createApp(app);
    return { s, client, app };
  }

  it("320 a trial starts once: its payment is paid with nothing, and still to deliver", async () => {
    const { s, client, app } = await newClient();
    const trial = pendingTrial(client.id, app.id);
    await s.createPlanPayment(trial);
    expect(await s.startPlanTrial(trial.id, "in_0", at(1))).toBe("started");
    expect((await s.listPlanPayments({ id: trial.id, limit: 1 }))[0]).toMatchObject({ status: "paid", amountCents: 0, trialDays: 7, paymentId: "in_0", paidAt: at(1), undeliveredSince: at(1) });
    expect(await s.startPlanTrial(trial.id, "in_0", at(2))).toBe("settled");
    expect(await s.startPlanTrial(randomUUID(), "in_0", at(2))).toBe("settled");
  });

  it("320 two trials of an account finished at the same moment start one", async () => {
    const { s, client, app } = await newClient();
    for (let round = 0; round < 3; round++) {
      const who = round ? await newClient() : { s, client, app };
      const trials = [0, 1, 2].map(() => pendingTrial(who.client.id, who.app.id));
      for (const trial of trials) await s.createPlanPayment(trial);
      const done = await Promise.all(trials.map((t, i) => s.startPlanTrial(t.id, `in_${i}`, at(1))));
      expect([...done].sort()).toEqual(["started", "used", "used"]);
      const payments = await s.listPlanPayments({ clientId: who.client.id, limit: 10 });
      expect(payments.map((p) => p.status).sort()).toEqual(["paid", "pending", "pending"]);
    }
  });

  it("320 no trial for an account that had a plan: paid, deleted since, or given by hand", async () => {
    const paid = await clientWithPayment();
    const first = pendingTrial(paid.client.id, paid.app.id);
    await paid.s.createPlanPayment(first);
    expect(await paid.s.startPlanTrial(first.id, "in_0", NOW)).toBe("used");
    await paid.s.setPlanPaymentsDeleted({ ids: [paid.payment.id], deleted: { at: NOW, by: "admin" } });
    expect(await paid.s.startPlanTrial(first.id, "in_0", NOW)).toBe("used");
    expect((await paid.s.listPlanPayments({ id: first.id, limit: 1 }))[0]?.status).toBe("pending");

    const given = await newClient();
    await given.s.createLicense(licenseFor(given.client.id, given.app.id));
    const second = pendingTrial(given.client.id, given.app.id);
    await given.s.createPlanPayment(second);
    expect(await given.s.startPlanTrial(second.id, "in_0", NOW)).toBe("used");

    // Something else paid before isn't a plan.
    const other = await newClient();
    await other.s.createPlanPayment(pendingTrial(other.client.id, null, { purpose: "yalla", plan: null, status: "paid", paidAt: NOW, amountCents: 9900, trialDays: null }));
    const third = pendingTrial(other.client.id, other.app.id);
    await other.s.createPlanPayment(third);
    expect(await other.s.startPlanTrial(third.id, "in_0", NOW)).toBe("started");
  });

  it("320 finds the trials about to be charged, apart from the renewals, until their first charge", async () => {
    const { s, client, app } = await newClient();
    const trial = pendingTrial(client.id, app.id, { status: "paid", paidAt: NOW });
    await s.createPlanPayment(trial);
    const plain = pendingTrial(client.id, app.id, { status: "paid", paidAt: NOW, amountCents: 20000, months: 12, trialDays: null });
    await s.createPlanPayment(plain);
    const sub = subscriptionOf({ clientId: client.id, appId: app.id, firstPaymentId: trial.id }, { months: 12, amountCents: 20000, currentPeriodEnd: at(24 * 7) });
    const yearly = subscriptionOf({ clientId: client.id, appId: app.id, firstPaymentId: plain.id }, { months: 12, amountCents: 20000, currentPeriodEnd: at(24 * 6) });
    for (const x of [sub, yearly]) await s.createYallappSubscription(x);
    const list = async (over: { trial?: boolean; raised?: boolean } = {}) =>
      (await s.listYallappSubscriptionsRenewing({ from: NOW, to: at(24 * 7), months: [12], limit: 1000, ...over })).filter((x) => x.clientId === client.id).map((x) => x.id);
    expect(await list()).toEqual([yearly.id, sub.id]);
    expect(await list({ trial: true })).toEqual([sub.id]);
    expect(await list({ trial: false })).toEqual([yearly.id]);
    // Its first charge isn't a coupon's price: nothing to tell as one that goes up.
    expect(await list({ raised: true })).toEqual([]);
    const charge: PlanPayment = { ...plain, id: randomUUID(), tokenHash: randomUUID(), renewalOf: sub.id, createdAt: at(1), paidAt: at(1) };
    expect(await s.createRenewalPayment(charge)).toBe(true);
    expect(await list({ trial: true })).toEqual([]);
    expect(await list({ trial: false })).toEqual([yearly.id, sub.id]);
  });

  it("320 lists and counts the payments with trials, without them or only them, and never has a trial among what was paid", async () => {
    const { s, client, app } = await newClient();
    const trial = pendingTrial(client.id, app.id, { status: "paid", paidAt: NOW });
    // A plan a coupon took the whole price of isn't a trial, and one paid is neither.
    const free = pendingTrial(client.id, app.id, { status: "paid", paidAt: NOW, trialDays: null });
    const charged = pendingTrial(client.id, app.id, { status: "paid", paidAt: at(1), amountCents: 2000, trialDays: null });
    for (const p of [trial, free, charged]) await s.createPlanPayment(p);
    const ids = async (filter?: boolean) => (await s.listPlanPayments({ clientId: client.id, status: "paid", trial: filter, limit: 10 })).map((p) => p.id).sort();
    expect(await ids()).toEqual([trial.id, free.id, charged.id].sort());
    expect(await ids(true)).toEqual([trial.id]);
    expect(await ids(false)).toEqual([free.id, charged.id].sort());
    const [all, only, without] = [await s.countPlanPayments({ status: "paid" }), await s.countPlanPayments({ status: "paid", trial: true }), await s.countPlanPayments({ status: "paid", trial: false })];
    expect(only).toBeGreaterThan(0);
    expect(only + without).toBe(all);
    const since = (await s.listPaidPlanPaymentsSince(at(-1))).filter((p) => p.clientId === client.id).map((p) => p.id);
    expect(since).not.toContain(trial.id);
    expect(since).toContain(charged.id);
    const facts = new Map((await s.listPaymentFacts({ startedSince: at(-1) })).map((p) => [p.id, p.trialDays]));
    expect([facts.get(trial.id), facts.get(free.id), facts.get(charged.id)]).toEqual([7, null, null]);
    // Deleting "every invoice" leaves it, by its ids or not.
    const none = await s.setPlanPaymentsDeleted({ ids: [trial.id, charged.id], trial: false, deleted: { at: at(2), by: "admin" } });
    expect(none.map((p) => p.id)).toEqual([charged.id]);
    expect(await ids()).toEqual([trial.id, free.id].sort());
  });
}
