import { beforeEach, describe, expect, it, vi } from "vitest";
import { startAddonPayment } from "@/lib/addons/payment";
import type { AddonDef } from "@/lib/addons/types";
import { newApp } from "@/lib/app/setup";
import { requestAppMove } from "@/lib/apps/move";
import { registerClient } from "@/lib/auth/accounts";
import { deliverPaidPlanPayment } from "@/lib/billing/plan-payment";
import {
  addonRenews,
  checkDueSubscriptions,
  closeStoppedRenewal,
  handleYallappPaypalWebhook,
  handleYallappStripeWebhook,
  packRenewsWithPlan,
  planHasGraceDays,
  stopLeftRenewals,
  stopRenewals,
  stripeInvoicePaid,
} from "@/lib/billing/subscriptions";
import { finishUndelivered } from "@/lib/billing/undelivered";
import { newId, sha256Hex } from "@/lib/crypto/tokens";
import type { MemoryStore } from "@/lib/data/memory";
import type { App, PlanPayment, StoragePack, YallappSubscription } from "@/lib/data/types";
import { getPaypalSubscription, verifyPaypalWebhook } from "@/lib/payments/paypal-subscriptions";
import { stripeSignatureHeader } from "@/lib/payments/stripe";
import { clearPlatformSettingsCache, encryptSetting } from "@/lib/settings/platform";
import { days, KEY, licenseOf, NOW, setupClient } from "./helpers";
import { fetcherFor, type FakeRequest } from "./fake-stripe-paypal";
import { fakePaypalBilling, fakeStripeBilling, OFFER, PAYPAL, PAYPAL_HEADERS, PERIOD_END, renewalDeps, saveAccounts, settle, startPaying, STRIPE, webhookDeps, WHSEC } from "./phase291-fakes";

/**
 * 291.12 The rarer turns of Yallapp's own renewals: stopped in the hour
 * before the next charge, or just after one nobody saw; keys that aren't the
 * ones a renewal started with, or can't be read; two payments for the same
 * thing in either order; a period made longer at Stripe; PayPal's tokens and
 * certificates.
 */

const MINUTE = 60_000;
const MONTH_S = 31 * 86_400;
const after = (minutes: number, from = NOW) => new Date(from.getTime() + minutes * MINUTE);
const WRONG_KEY = Buffer.alloc(32, 9);

const PAGES: AddonDef = { id: "pages-10", kind: "quantity", icon: "note_add", en: { name: "+10 pages", description: "Ten more pages" }, limit: "pages", amount: 10, prices: { "1": { on: true, egpCents: 30000, usdCents: 2000 } }, rule: { family: "both", belowTop: false, plans: null }, repeatable: true, active: true, order: 0 };

/** Ada's app, with a month of Growth given by hand until day 30. */
async function withApp() {
  const setup = await setupClient({ plan: "growth", activeUntil: days(30) });
  await saveAccounts(setup.store);
  const app: App = { ...newApp(setup.client.id, null, NOW, "lms"), backend: "hosted", appName: "Lale Academy" };
  await setup.store.createApp(app);
  return { ...setup, app };
}
type Setup = Awaited<ReturnType<typeof withApp>>;

/** Then a month of it paid through Stripe, which renews it (sub_1). */
async function stripePlan() {
  const setup = await withApp();
  const stripe = fakeStripeBilling();
  const { payment } = await startPaying(setup, STRIPE, stripe.fetcher, { appId: setup.app.id });
  stripe.pay();
  await settle(setup, STRIPE, stripe.fetcher, payment);
  return { ...setup, stripe, payment, subscription: await renewalOf(setup.store, "stripe", "sub_1") };
}

/** Or through PayPal (I-SUB1). */
async function paypalPlan() {
  const setup = await withApp();
  const paypal = fakePaypalBilling();
  const { payment } = await startPaying(setup, PAYPAL, paypal.fetcher, { appId: setup.app.id });
  paypal.approve();
  await settle(setup, PAYPAL, paypal.fetcher, payment);
  return { ...setup, paypal, payment, subscription: await renewalOf(setup.store, "paypal", "I-SUB1") };
}

const renewalOf = async (store: MemoryStore, provider: YallappSubscription["provider"], ref: string) => (await store.getYallappSubscriptionByRef(provider, ref))!;
const paymentOf = async (store: MemoryStore, id: string): Promise<PlanPayment> => (await store.listPlanPayments({ id, deleted: "with", limit: 1 }))[0]!;
const renewalsOf = async (store: MemoryStore, clientId: string) => (await store.listPlanPayments({ clientId, deleted: "with", limit: 50 })).filter((p) => p.renewalOf);
const endOf = async (store: MemoryStore, clientId: string) => (await licenseOf(store, clientId))!.expiresAt.toISOString();

/** The frequent job's round of what was paid and not given. */
const giveLeft = (store: MemoryStore, now: Date) => finishUndelivered({ store, now, renewal: { deliver: (payment) => deliverPaidPlanPayment({ store, now, encryptionKey: KEY }, payment) } });

/** Yallapp's live Stripe account saved instead of the test one. */
const saveLiveStripe = (store: MemoryStore) => store.setPlatformSetting("stripe", { secretKeyEncrypted: encryptSetting("stripe", "sk_live_yallapp", KEY), webhookSecretEncrypted: null, sandbox: false }, "admin", NOW);

/** The add-on bought by the month through Stripe, as a new one. */
async function startAddon({ store, client, user, app }: Setup, stripe: ReturnType<typeof fakeStripeBilling>, addon: AddonDef) {
  let token = "";
  await startAddonPayment({
    store, account: STRIPE, fetcher: stripe.fetcher, now: NOW, client, app, license: { plan: "growth" }, user, addon, billing: "1", renews: null, offer: OFFER,
    billingDetails: { city: "Cairo", address: "26 July Street" }, ip: "203.0.113.5",
    callbackUrls: (t) => {
      token = t;
      return { returnUrl: `https://yallapp.test/api/pay/plan/${t}`, webhookUrl: null };
    },
  });
  stripe.pay(`cs_${stripe.sessions.size}`);
  return (await store.getPlanPaymentByToken(sha256Hex(token)))!;
}

beforeEach(() => {
  clearPlatformSettingsCache();
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("291.12 a renewal stopped around its next charge", () => {
  it("in the hour before Stripe charges the period it already named: ended at once, so it's never charged", async () => {
    const { store, client, stripe, subscription } = await stripePlan();
    const end = await endOf(store, client.id);
    stripe.state.subscription.current_period_end = PERIOD_END + MONTH_S;
    const { stopped, failed } = await stopRenewals({ store, now: after(30, days(31)), encryptionKey: KEY, fetcher: stripe.fetcher }, [subscription], "the client stopped it");
    expect([stopped.length, failed]).toEqual([1, []]);
    expect(stripe.stops()).toEqual(["POST sub_1", "DELETE sub_1"]);
    // What was paid runs to its end, and nothing more is paid for.
    expect(await store.getYallappSubscription(subscription.id)).toMatchObject({ status: "canceled", cancelAtPeriodEnd: true, stopAskedAt: null, currentPeriodEnd: new Date(PERIOD_END * 1000) });
    expect(await endOf(store, client.id)).toBe(end);
  });

  it("just after Stripe charged it, unseen here: the client keeps what was paid, and nothing follows it", async () => {
    const { store, client, stripe, subscription } = await stripePlan();
    stripe.renew("in_2", PERIOD_END + MONTH_S);
    const deps = { store, now: after(90, days(31)), encryptionKey: KEY, fetcher: stripe.fetcher };
    expect((await stopRenewals(deps, [subscription], "the client stopped it")).failed).toEqual([]);
    expect(stripe.stops()).toEqual(["POST sub_1"]);
    expect(await store.getYallappSubscription(subscription.id)).toMatchObject({ status: "active", cancelAtPeriodEnd: true });
    // Its webhook never comes: the hourly check gives it, once.
    const check = (now: Date) => checkDueSubscriptions({ store, now, limit: 5, depsFor: async () => renewalDeps(store, STRIPE, stripe.fetcher, { now }) });
    expect(await check(after(180, days(31)))).toEqual({ checked: 1, renewed: 1, failed: 0 });
    expect(await check(after(300, days(31)))).toEqual({ checked: 0, renewed: 0, failed: 0 });
    expect((await renewalsOf(store, client.id)).map((p) => p.paymentId)).toEqual(["in_2"]);
    expect(await store.getYallappSubscription(subscription.id)).toMatchObject({ cancelAtPeriodEnd: true, currentPeriodEnd: new Date((PERIOD_END + MONTH_S) * 1000) });
  });

  it("just after PayPal took a payment nobody saw: cancelled, and the payment is given by the job", async () => {
    const { store, client, paypal, subscription } = await paypalPlan();
    const end = await endOf(store, client.id);
    paypal.charge("SALE-2", days(31));
    const now = after(60, days(31));
    expect((await stopRenewals({ store, now, encryptionKey: KEY, fetcher: paypal.fetcher }, [subscription], "the client stopped it")).failed).toEqual([]);
    expect(paypal.state.subscription!.status).toBe("CANCELLED");
    expect(await store.getYallappSubscription(subscription.id)).toMatchObject({ status: "canceled", cancelAtPeriodEnd: true, stopAskedAt: null });
    // Kept as paid, to be given: nobody asks about a cancelled subscription later.
    const [kept] = await renewalsOf(store, client.id);
    expect(kept).toMatchObject({ paymentId: "SALE-2", status: "paid", undeliveredSince: now, givenAt: null });
    expect(await endOf(store, client.id)).toBe(end);
    expect(await giveLeft(store, after(10, now))).toEqual({ tried: 1, delivered: 1, failed: 0 });
    expect(await endOf(store, client.id) > end).toBe(true);
    expect(await store.getYallappSubscription(subscription.id)).toMatchObject({ status: "canceled" });
  });

  it("the same while PayPal's list doesn't show the payment yet: asked again until it does", async () => {
    const { store, client, paypal, subscription } = await paypalPlan();
    paypal.charge("SALE-2", days(31));
    paypal.state.unlisted.add("SALE-2");
    const now = after(60, days(31));
    const deps = (minutes: number) => ({ store, now: after(minutes, now), encryptionKey: KEY, fetcher: paypal.fetcher });
    expect((await stopRenewals(deps(0), [subscription], "the client stopped it")).failed).toHaveLength(1);
    // PayPal charges nothing more, and here it isn't over: a payment is still to be found.
    expect(paypal.state.subscription!.status).toBe("CANCELLED");
    expect(await store.getYallappSubscription(subscription.id)).toMatchObject({ status: "active", stopAskedAt: now });
    paypal.state.unlisted.clear();
    expect(await stopLeftRenewals(deps(20))).toEqual({ stopped: 1, failed: 0 });
    expect(await store.getYallappSubscription(subscription.id)).toMatchObject({ status: "canceled", stopAskedAt: null });
    expect((await renewalsOf(store, client.id)).map((p) => p.paymentId)).toEqual(["SALE-2"]);
  });
});

describe("291.12 a renewal to stop, and keys that don't know it or can't be read", () => {
  const live = async (setup: Awaited<ReturnType<typeof stripePlan>>) => {
    await setup.store.updateYallappSubscription(setup.subscription.id, { sandbox: false });
    return renewalOf(setup.store, "stripe", "sub_1");
  };

  it("started with test keys, live ones saved since: closed here, Stripe isn't asked", async () => {
    const { store, stripe, subscription } = await stripePlan();
    await saveLiveStripe(store);
    const calls = stripe.calls.length;
    const { stopped, failed } = await stopRenewals({ store, now: NOW, encryptionKey: KEY, fetcher: stripe.fetcher }, [subscription], "the client stopped it");
    expect([stopped.map((s) => s.status), failed]).toEqual([["canceled"], []]);
    expect(await store.getYallappSubscription(subscription.id)).toMatchObject({ status: "canceled", cancelAtPeriodEnd: true, stopAskedAt: null });
    expect(stripe.calls).toHaveLength(calls);
  });

  it("started with live keys, test ones saved since: it may still charge there, so it stays asked to stop until our team says it's stopped", async () => {
    const setup = await stripePlan();
    const { store, stripe } = setup;
    const subscription = await live(setup);
    const deps = { store, now: NOW, encryptionKey: KEY, fetcher: stripe.fetcher };
    expect((await stopRenewals(deps, [subscription], "the client stopped it")).failed).toMatchObject([{ unknown: true, error: "The Stripe keys saved now are test keys" }]);
    expect(await store.getYallappSubscription(subscription.id)).toMatchObject({ status: "active", cancelAtPeriodEnd: false, stopAskedAt: NOW });
    expect(await stopLeftRenewals({ ...deps, now: after(20) })).toEqual({ stopped: 0, failed: 1 });
    expect(await closeStoppedRenewal({ ...deps, now: after(30) }, subscription)).toBe("closed");
    expect(await store.getYallappSubscription(subscription.id)).toMatchObject({ status: "canceled", stopAskedAt: null });
  });

  it("another live account's keys: Stripe there doesn't know it, and it isn't closed on that answer", async () => {
    const setup = await stripePlan();
    const { store, stripe } = setup;
    await saveLiveStripe(store);
    await store.updateYallappSubscription(setup.subscription.id, { sandbox: false });
    stripe.subscriptions.delete("sub_1");
    const [subscription] = await store.listYallappSubscriptions({ clientId: setup.client.id, limit: 5 });
    expect((await stopRenewals({ store, now: NOW, encryptionKey: KEY, fetcher: stripe.fetcher }, [subscription!], "the client stopped it")).failed).toMatchObject([{ unknown: true, error: "The Stripe keys saved now don't know this subscription" }]);
    expect(await store.getYallappSubscription(subscription!.id)).toMatchObject({ status: "active", stopAskedAt: NOW });
  });

  for (const [what, broken] of [
    ["the server's encryption key is missing", { encryptionKey: undefined }],
    ["the saved keys can't be decrypted", { encryptionKey: WRONG_KEY }],
  ] as const) {
    it(`${what}: neither closed nor taken for another account's, and stopped once they can be read`, async () => {
      const { store, stripe, subscription } = await stripePlan();
      const { stopped, failed } = await stopRenewals({ store, now: NOW, fetcher: stripe.fetcher, ...broken }, [subscription], "the client stopped it");
      expect(stopped).toEqual([]);
      expect(failed).toHaveLength(1);
      expect(failed[0]!.unknown).toBeUndefined();
      expect(await store.getYallappSubscription(subscription.id)).toMatchObject({ status: "active", cancelAtPeriodEnd: false, stopAskedAt: NOW });
      expect(await closeStoppedRenewal({ store, now: after(5), fetcher: stripe.fetcher, ...broken }, subscription)).toBe("unreachable");
      expect(await stopLeftRenewals({ store, now: after(30), encryptionKey: KEY, fetcher: stripe.fetcher })).toEqual({ stopped: 1, failed: 0 });
    });
  }

  it("the database failing while the keys are read: the same", async () => {
    const { store, stripe, subscription } = await stripePlan();
    const read = store.listPlatformSettings;
    store.listPlatformSettings = async () => {
      throw new Error("The database doesn't answer");
    };
    const { failed } = await stopRenewals({ store, now: NOW, encryptionKey: KEY, fetcher: stripe.fetcher }, [subscription], "the client stopped it");
    store.listPlatformSettings = read;
    expect(failed).toMatchObject([{ error: "The database doesn't answer" }]);
    expect(failed[0]!.unknown).toBeUndefined();
    expect(await store.getYallappSubscription(subscription.id)).toMatchObject({ status: "active", stopAskedAt: NOW });
  });
});

describe("291.12 the job's time while a gateway doesn't answer", () => {
  it("one is tried, and no other once the time is used: the rest are next, in their turn", async () => {
    const { store, client, stripe, subscription } = await stripePlan();
    await store.updateYallappSubscription(subscription.id, { currentPeriodEnd: days(30) });
    for (const ref of ["sub_2", "sub_3"]) await store.createYallappSubscription({ ...subscription, id: newId(), providerRef: ref, firstPaymentId: newId(), currentPeriodEnd: days(30) });
    stripe.state.down = true;
    // Each call takes 20 seconds before it gives up.
    const time = { at: 0 };
    const slow = (async (url: string, init?: RequestInit) => {
      time.at += 20_000;
      return stripe.fetcher(url, init);
    }) as unknown as typeof fetch;
    const clock = () => new Date(time.at);
    const check = (now: Date, budgetMs?: number) => checkDueSubscriptions({ store, now, limit: 5, budgetMs, clock, depsFor: async () => renewalDeps(store, STRIPE, slow, { now }) });
    expect(await check(days(32), 5000)).toEqual({ checked: 1, renewed: 0, failed: 1 });
    expect(await check(after(5, days(32)), 5000)).toEqual({ checked: 1, renewed: 0, failed: 1 });
    expect(await check(after(10, days(32)), 5000)).toEqual({ checked: 1, renewed: 0, failed: 1 });
    expect(await check(after(15, days(32)), 5000)).toEqual({ checked: 0, renewed: 0, failed: 0 });
    // Without a limit on the time: all of them.
    expect(await check(after(90, days(32)))).toEqual({ checked: 3, renewed: 0, failed: 3 });

    const all = await store.listYallappSubscriptions({ clientId: client.id, limit: 10 });
    await stopRenewals({ store, now: days(33), encryptionKey: KEY, fetcher: stripe.fetcher }, all, "the client stopped them");
    const stop = (now: Date) => stopLeftRenewals({ store, now, budgetMs: 5000, clock, encryptionKey: KEY, fetcher: slow });
    for (const minutes of [20, 25, 30]) expect(await stop(after(minutes, days(33)))).toEqual({ stopped: 0, failed: 1 });
    // Each waits its 15 minutes from its own last try.
    expect(await stop(after(34, days(33)))).toEqual({ stopped: 0, failed: 0 });
  });
});

describe("291.12 two payments for the same thing", () => {
  it("two plans of one app: the last one paid renews, whichever is given first", async () => {
    for (const order of ["the first one first", "the second one first"]) {
      clearPlatformSettingsCache();
      const setup = await withApp();
      const { store, app } = setup;
      const stripe = fakeStripeBilling();
      const one = (await startPaying(setup, STRIPE, stripe.fetcher, { appId: app.id })).payment;
      const two = (await startPaying(setup, STRIPE, stripe.fetcher, { appId: app.id })).payment;
      stripe.pay("cs_1");
      stripe.pay("cs_2");
      if (order === "the second one first") {
        // Paid first, and the server stopped before it gave it.
        const give = store.giveLicenseTime;
        store.giveLicenseTime = async () => {
          throw new Error("The server stopped");
        };
        await settle(setup, STRIPE, stripe.fetcher, one, NOW).catch(() => null);
        store.giveLicenseTime = give;
      } else {
        await settle(setup, STRIPE, stripe.fetcher, one, NOW);
      }
      await settle(setup, STRIPE, stripe.fetcher, two, after(1));
      await settle(setup, STRIPE, stripe.fetcher, await paymentOf(store, one.id), after(10));
      expect(stripe.stops(), order).toEqual(["POST sub_1"]);
      expect(await renewalOf(store, "stripe", "sub_1"), order).toMatchObject({ cancelAtPeriodEnd: true });
      expect(await renewalOf(store, "stripe", "sub_2"), order).toMatchObject({ status: "active", cancelAtPeriodEnd: false });
      // Both were paid, and both count.
      expect((await store.getLicenseForApp(setup.client.id, app.id))!.expiresAt.getTime(), order).toBeGreaterThan(days(88).getTime());
    }
  });

  it("an add-on an app has once, bought twice: one renews; one it can have several times: both do", async () => {
    for (const repeatable of [false, true]) {
      clearPlatformSettingsCache();
      const setup = await withApp();
      const { store, app } = setup;
      const addon = { ...PAGES, repeatable };
      await store.setPlatformSetting("addons", { addons: [addon] }, "admin", NOW);
      const stripe = fakeStripeBilling();
      const one = await startAddon(setup, stripe, addon);
      const two = await startAddon(setup, stripe, addon);
      await settle(setup, STRIPE, stripe.fetcher, one, NOW);
      await settle(setup, STRIPE, stripe.fetcher, two, after(1));
      expect(stripe.stops()).toEqual(repeatable ? [] : ["POST sub_1"]);
      const renewing = (await store.listYallappSubscriptions({ appId: app.id, limit: 10 })).filter((s) => !s.cancelAtPeriodEnd).map((s) => s.providerRef);
      expect(renewing.sort()).toEqual(repeatable ? ["sub_1", "sub_2"] : ["sub_2"]);
    }
  });
});

describe("291.12 what a renewal gives", () => {
  it("a monthly plan our team made yearly at Stripe: the year that was charged, and the next ones are years", async () => {
    const { store, client, stripe, subscription } = await stripePlan();
    const before = new Date(await endOf(store, client.id));
    const start = new Date(PERIOD_END * 1000);
    const end = Math.floor(new Date(start).setUTCFullYear(start.getUTCFullYear() + 1) / 1000);
    stripe.renew("in_2", end, { period_start: PERIOD_END, amount_paid: 19_200 });
    expect(await stripeInvoicePaid(renewalDeps(store, STRIPE, stripe.fetcher, { now: after(60, days(31)) }), "in_2")).toBe("renewed");
    expect(await renewalsOf(store, client.id)).toMatchObject([{ months: 12, amountCents: 19_200 }]);
    expect(await store.getYallappSubscription(subscription.id)).toMatchObject({ months: 12, amountCents: 19_200, currentPeriodEnd: new Date(end * 1000) });
    const given = (new Date(await endOf(store, client.id)).getTime() - before.getTime()) / 86_400_000;
    expect(given).toBeGreaterThan(330);
    expect(given).toBeLessThan(370);
  });

  it("the days a renewing plan runs past what was paid are known as such; one paid by hand has none", async () => {
    const { store, client, app, subscription } = await stripePlan();
    const license = (await store.getLicenseForApp(client.id, app.id))!;
    // Given by hand until day 30, then a month: its end isn't the subscription's own.
    expect(await planHasGraceDays(store, license)).toBe(false);
    const paid = subscription.currentPeriodEnd!;
    const until = (ms: number) => ({ ...license, expiresAt: new Date(paid.getTime() + ms) });
    const DAY = 86_400_000;
    expect(await planHasGraceDays(store, until(3 * DAY))).toBe(true);
    // To the end of its last day, whatever the hour it's charged at; a day more is something else.
    expect(await planHasGraceDays(store, until(4 * DAY - 1))).toBe(true);
    expect(await planHasGraceDays(store, until(5 * DAY))).toBe(false);
    expect(await planHasGraceDays(store, until(0))).toBe(false);
    // Stopped since: the same days; another app's plan: none.
    await store.updateYallappSubscription(subscription.id, { status: "canceled", cancelAtPeriodEnd: true });
    expect(await planHasGraceDays(store, until(3 * DAY))).toBe(true);
    expect(await planHasGraceDays(store, { ...until(3 * DAY), appId: newId() })).toBe(false);
  });

  it("an app whose payment isn't given yet isn't moved to another account", async () => {
    const { store, app, payment } = await stripePlan();
    const { client: lina } = await registerClient(store, { name: "Lina", email: "lina@move.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
    const ask = () => requestAppMove({ store, now: after(5), secret: "test-move-secret" }, { app, toClientId: lina.id, moveData: true, moveSubscription: true, by: { id: newId(), email: "selin@yallapp.test", name: "Selin" } });
    const list = store.listPlanPayments.bind(store);
    store.listPlanPayments = async (filter) => (await list(filter)).map((p) => (p.id === payment.id ? { ...p, undeliveredSince: NOW } : p));
    expect(await ask()).toMatchObject({ ok: false, reason: "payment_pending" });
    store.listPlanPayments = list;
    expect(await ask()).toMatchObject({ ok: true });
  });
});

describe("291.12 what our team takes off or gives while the client pays for it by card", () => {
  it("a storage pack in a renewing plan's price comes back with the next period, until that renewal stops", async () => {
    const setup = await withApp();
    const { store, client, app } = setup;
    const pack: StoragePack = { id: newId(), clientId: client.id, appId: app.id, offer: "gb-50", gb: 50, activeUntil: days(30), paymentId: null, createdAt: NOW, updatedAt: NOW } as StoragePack;
    expect(await packRenewsWithPlan(store, pack)).toBe(false);
    const stripe = fakeStripeBilling();
    const { payment } = await startPaying(setup, STRIPE, stripe.fetcher, { appId: app.id });
    // Paid with the plan, as the form sends it (media/packs.ts renewablePacks).
    const list = store.listPlanPayments.bind(store);
    store.listPlanPayments = async (filter) => (await list(filter)).map((p) => (p.id === payment.id ? { ...p, storagePacks: [{ offer: "gb-50", gb: 50, cents: 500, packId: pack.id }] } : p));
    stripe.pay();
    await settle(setup, STRIPE, stripe.fetcher, payment);
    expect(await packRenewsWithPlan(store, pack)).toBe(true);
    // One bought on its own isn't in that price.
    expect(await packRenewsWithPlan(store, { ...pack, id: newId() })).toBe(false);
    // Taken off and given again by a renewal: a new pack, still renewed.
    const subscription = await renewalOf(store, "stripe", "sub_1");
    const renewal: PlanPayment = { ...payment, id: newId(), tokenHash: sha256Hex("renewal"), status: "paid", paidAt: days(31), renewalOf: subscription.id };
    await store.createPlanPayment(renewal);
    expect(await packRenewsWithPlan(store, { ...pack, id: newId(), paymentId: renewal.id })).toBe(true);
    await store.updateYallappSubscription(subscription.id, { cancelAtPeriodEnd: true });
    expect(await packRenewsWithPlan(store, pack)).toBe(false);
  });

  it("an add-on the client pays for by card goes on beside the same one given by our team", async () => {
    const setup = await withApp();
    const { store, app } = setup;
    await store.setPlatformSetting("addons", { addons: [PAGES] }, "admin", NOW);
    expect(await addonRenews(store, app, PAGES.id)).toBe(false);
    const stripe = fakeStripeBilling();
    await settle(setup, STRIPE, stripe.fetcher, await startAddon(setup, stripe, PAGES));
    expect(await addonRenews(store, app, PAGES.id)).toBe(true);
    expect(await addonRenews(store, app, "sections-10")).toBe(false);
    expect(await addonRenews(store, { id: newId(), clientId: app.clientId }, PAGES.id)).toBe(false);
    await store.updateYallappSubscription((await renewalOf(store, "stripe", "sub_1")).id, { cancelAtPeriodEnd: true });
    expect(await addonRenews(store, app, PAGES.id)).toBe(false);
  });
});

describe("291.12 what the gateways send and answer", () => {
  it("a PayPal webhook with a certificate that isn't PayPal's is refused without asking PayPal", async () => {
    const calls: FakeRequest[] = [];
    const fetcher = fetcherFor((r) => ({ status: 200, json: r.path === "/v1/oauth2/token" ? { access_token: "A21" } : { verification_status: "SUCCESS" } }), calls);
    const verify = (certUrl: string | null) => verifyPaypalWebhook(PAYPAL.keys, { webhookId: "8PT597110X687430LKGECATA", headers: { ...PAYPAL_HEADERS, certUrl }, body: "{}" }, { fetcher });
    for (const url of ["https://evil.test/cert", "http://api.paypal.com/cert", "https://api.paypal.com.evil.test/cert", "https://evil.test/?x=api.paypal.com", "not a url", null]) expect(await verify(url), String(url)).toBe(false);
    expect(calls).toEqual([]);
    expect(await verify("https://api.paypal.com/v1/notifications/certs/CERT-1")).toBe(true);
  });

  it("a PayPal event we don't read is answered, and PayPal isn't asked about it", async () => {
    const { store, paypal } = await paypalPlan();
    const calls = paypal.calls.length;
    const send = (body: string) => handleYallappPaypalWebhook(webhookDeps(store, PAYPAL, paypal.fetcher), body, PAYPAL_HEADERS);
    expect(await send(JSON.stringify({ event_type: "BILLING.PLAN.CREATED", resource: { id: "P-1" } }))).toEqual({ status: 200, body: { received: true } });
    expect(await send("not json")).toEqual({ status: 400, body: { error: "invalid_body" } });
    expect(paypal.calls).toHaveLength(calls);
  });

  it("a Stripe event of the other mode isn't looked up with keys that can't know it", async () => {
    const { store, stripe } = await stripePlan();
    const calls = stripe.calls.length;
    const body = Buffer.from(JSON.stringify({ id: "evt_live", type: "invoice.paid", livemode: true, data: { object: { id: "in_live" } } }));
    const signature = stripeSignatureHeader(body, WHSEC, Math.floor(NOW.getTime() / 1000));
    expect(await handleYallappStripeWebhook(webhookDeps(store, STRIPE, stripe.fetcher), body, signature)).toEqual({ status: 200, body: { received: true, ignored: "other_mode" } });
    expect(stripe.calls).toHaveLength(calls);
  });

  it("PayPal's token is used again, and asked for once more when PayPal stops taking it", async () => {
    const calls: FakeRequest[] = [];
    const state = { tokens: 0, good: "A-1" };
    const fetcher = fetcherFor((r) => {
      if (r.path === "/v1/oauth2/token") return { status: 200, json: { access_token: `A-${++state.tokens}`, expires_in: 32_400 } };
      if (r.headers.authorization !== `Bearer ${state.good}`) return { status: 401, json: { name: "AUTHENTICATION_FAILURE", message: "The token expired" } };
      return { status: 200, json: { id: "I-1", status: "ACTIVE", plan_id: "P-1", custom_id: "plan-x", billing_info: {} } };
    }, calls);
    const read = () => getPaypalSubscription(PAYPAL.keys, "I-1", { fetcher });
    const asked = () => calls.filter((c) => c.path === "/v1/oauth2/token").length;
    await read();
    await read();
    expect(asked()).toBe(1);
    // Taken back by PayPal before its time: a new one, and the same question again.
    state.good = "A-2";
    expect(await read()).toMatchObject({ id: "I-1" });
    expect(asked()).toBe(2);
    // One just given and refused isn't asked for again and again.
    state.good = "none";
    await expect(read()).rejects.toThrow();
    expect(asked()).toBe(3);
  });
});
