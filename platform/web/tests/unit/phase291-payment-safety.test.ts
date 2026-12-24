import { beforeEach, describe, expect, it } from "vitest";
import { suspendClient } from "@/lib/admin/clients";
import { paidAddonOf, startAddonPayment } from "@/lib/addons/payment";
import type { AddonDef } from "@/lib/addons/types";
import { newApp } from "@/lib/app/setup";
import { performMove, type PerformDeps } from "@/lib/apps/move";
import { registerClient } from "@/lib/auth/accounts";
import { deliverPaidPlanPayment } from "@/lib/billing/plan-payment";
import { checkDueSubscriptions, handleYallappPaypalWebhook, handleYallappStripeWebhook, stopLeftRenewals, stopRenewals, stopRenewing, stripeInvoicePaid } from "@/lib/billing/subscriptions";
import { newId, sha256Hex } from "@/lib/crypto/tokens";
import type { MemoryStore } from "@/lib/data/memory";
import type { App, AppMoveRequest, PlanPayment, YallappSubscription } from "@/lib/data/types";
import { createPaypalPlan } from "@/lib/payments/paypal-subscriptions";
import { stripeSignatureHeader } from "@/lib/payments/stripe";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { days, KEY, licenseOf, NOW, setupClient } from "./helpers";
import { fakePaypalBilling, fakeStripeBilling, OFFER, PAYPAL, PAYPAL_HEADERS, PERIOD_END, renewalDeps, saveAccounts, settle, startPaying, STRIPE, webhookDeps, WHSEC } from "./phase291-fakes";

/**
 * 291.12 What a client paid is delivered, once, whatever stops half way; a
 * client is never charged for what they stopped, moved, replaced or can't
 * use; and nothing is extended for a period that wasn't paid. Each case here
 * was found by reading the code before it went live.
 */

const MINUTE = 60_000;
const after = (minutes: number, from = NOW) => new Date(from.getTime() + minutes * MINUTE);

/** One call of a store's method fails, as when the server stops there; the next ones work. */
function failOnce(store: MemoryStore, method: keyof MemoryStore) {
  const target = store as unknown as Record<string, unknown>;
  target[method] = async () => {
    delete target[method];
    throw new Error(`The server stopped at ${method}`);
  };
}

async function buyer(options: Parameters<typeof setupClient>[0] = { plan: "growth", activeUntil: days(30) }) {
  const setup = await setupClient(options);
  await saveAccounts(setup.store);
  return setup;
}

/** An add-on sold by the month. */
const PAGES: AddonDef = { id: "pages-10", kind: "quantity", icon: "note_add", en: { name: "+10 pages", description: "Ten more pages" }, limit: "pages", amount: 10, prices: { "1": { on: true, egpCents: 30000, usdCents: 2000 } }, rule: { family: "both", belowTop: false, plans: null }, repeatable: true, active: true, order: 0 };

const paymentOf = async (store: MemoryStore, id: string): Promise<PlanPayment> => (await store.listPlanPayments({ id, deleted: "with", limit: 1 }))[0]!;
const endOf = async (store: MemoryStore, clientId: string) => (await licenseOf(store, clientId))!.expiresAt.toISOString();

/** The first month paid through Stripe and kept. */
async function stripeFirstMonth(options?: Parameters<typeof setupClient>[0]) {
  const setup = await buyer(options);
  const stripe = fakeStripeBilling();
  const { payment } = await startPaying(setup, STRIPE, stripe.fetcher);
  stripe.pay();
  await settle(setup, STRIPE, stripe.fetcher, payment);
  const subscription = (await setup.store.getYallappSubscriptionByRef("stripe", "sub_1"))!;
  return { ...setup, stripe, payment, subscription };
}

/** The first month paid through PayPal and kept. */
async function paypalFirstMonth(options?: Parameters<typeof setupClient>[0]) {
  const setup = await buyer(options);
  const paypal = fakePaypalBilling();
  const { payment } = await startPaying(setup, PAYPAL, paypal.fetcher);
  paypal.approve();
  await settle(setup, PAYPAL, paypal.fetcher, payment);
  const subscription = (await setup.store.getYallappSubscriptionByRef("paypal", "I-SUB1"))!;
  return { ...setup, paypal, payment, subscription };
}

/** A payment in pounds confirmed by Kashier, kept and not given yet: a month of Growth, or what `over` says. */
async function paidBy(store: MemoryStore, clientId: string, appId: string | null, over: Partial<PlanPayment> = {}): Promise<PlanPayment> {
  const id = newId();
  const payment: PlanPayment = { id, clientId, appId, plan: "growth", months: 1, amountCents: 150_000, currency: "EGP", status: "paid", tokenHash: sha256Hex(id), paymentId: `kashier-${id.slice(0, 8)}`, createdAt: NOW, paidAt: NOW, paymentProvider: "kashier", purpose: "plan", ...over };
  await store.createPlanPayment(payment);
  return payment;
}

function stripeEvent(type: string, id: string, now = NOW, over: Record<string, unknown> = {}) {
  const body = Buffer.from(JSON.stringify({ id: `evt_${id}`, type, livemode: false, data: { object: { id, ...over } } }));
  return { body, signature: stripeSignatureHeader(body, WHSEC, Math.floor(now.getTime() / 1000)) };
}

beforeEach(() => clearPlatformSettingsCache());

describe("291.12 what was paid is delivered, once, when the server stops half way", () => {
  for (const step of ["createYallappSubscription", "giveLicenseTime", "updateClient", "finishPlanDelivery"] as const) {
    it(`the first period, stopped at ${step}`, async () => {
      const setup = await buyer();
      const { store, client } = setup;
      const stripe = fakeStripeBilling();
      const { payment } = await startPaying(setup, STRIPE, stripe.fetcher);
      stripe.pay();
      failOnce(store, step);
      const stopped = await settle(setup, STRIPE, stripe.fetcher, payment).catch(() => ({ kind: "stopped" as const }));
      expect(stopped.kind).not.toBe("paid");

      // The next trigger (the client's page, a webhook or the job) finishes it.
      const second = await settle(setup, STRIPE, stripe.fetcher, await paymentOf(store, payment.id), after(10));
      expect(second.kind).toBe("paid");
      expect(await endOf(store, client.id)).toBe("2026-12-11T23:59:59.999Z");
      expect(await store.getYallappSubscriptionByRef("stripe", "sub_1")).toMatchObject({ status: "active", firstPaymentId: payment.id });

      expect(await settle(setup, STRIPE, stripe.fetcher, await paymentOf(store, payment.id), after(20))).toEqual({ kind: "already_paid" });
      expect(await endOf(store, client.id)).toBe("2026-12-11T23:59:59.999Z");
    });
  }

  for (const step of ["giveLicenseTime", "updateClient", "updateYallappSubscription", "finishPlanDelivery"] as const) {
    it(`a renewal, stopped at ${step}`, async () => {
      const { store, client, stripe } = await stripeFirstMonth();
      stripe.renew("in_2", PERIOD_END + 31 * 86_400);
      failOnce(store, step);
      await expect(stripeInvoicePaid(renewalDeps(store, STRIPE, stripe.fetcher, { now: days(31) }), "in_2")).rejects.toThrow("The server stopped");
      expect(await stripeInvoicePaid(renewalDeps(store, STRIPE, stripe.fetcher, { now: after(10, days(31)) }), "in_2")).toBe("renewed");
      expect(await endOf(store, client.id)).toBe("2027-01-11T23:59:59.999Z");
      expect(await stripeInvoicePaid(renewalDeps(store, STRIPE, stripe.fetcher, { now: after(20, days(31)) }), "in_2")).toBe("already");
      expect(await endOf(store, client.id)).toBe("2027-01-11T23:59:59.999Z");
    });
  }

  it("two triggers at once deliver it once", async () => {
    const setup = await buyer();
    const stripe = fakeStripeBilling();
    const { payment } = await startPaying(setup, STRIPE, stripe.fetcher);
    stripe.pay();
    const done = await Promise.all([settle(setup, STRIPE, stripe.fetcher, payment), settle(setup, STRIPE, stripe.fetcher, payment)]);
    expect(done.map((d) => d.kind).sort()).toEqual(["already_paid", "paid"]);
    expect(await endOf(setup.store, setup.client.id)).toBe("2026-12-11T23:59:59.999Z");
  });
});

describe("291.12 the same payment given again adds nothing", () => {
  async function appOf(setup: Awaited<ReturnType<typeof buyer>>) {
    const app: App = { ...newApp(setup.client.id, null, NOW, "lms"), backend: "hosted", appName: "Lale Academy" };
    await setup.store.createApp(app);
    return app;
  }
  /** What a retry finds: ten minutes later, and the day after. */
  const TIMES = [NOW, after(10), days(1)];

  for (const [change, plan] of [["the same plan", "growth"], ["a higher plan", "pro"], ["a lower plan, for later", "starter"]] as const) {
    for (const renews of [false, true]) {
      it(`${change}${renews ? ", renewing on its own" : ""}`, async () => {
        const setup = await buyer({ plan: "growth", activeUntil: days(100) });
        const { store, client } = setup;
        const app = await appOf(setup);
        const payment = await paidBy(store, client.id, app.id, { plan });
        const given: unknown[] = [];
        for (const now of TIMES) {
          await deliverPaidPlanPayment({ store, now, encryptionKey: KEY }, payment, { renews });
          const license = (await store.getLicenseForApp(client.id, app.id))!;
          given.push({ plan: license.plan, until: license.expiresAt, next: [license.nextPlan, license.nextPlanAt], note: (await store.getClientById(client.id))!.paymentNote });
        }
        expect(given[1]).toEqual(given[0]);
        expect(given[2]).toEqual(given[0]);
        expect((await store.getLicenseForApp(client.id, app.id))!.expiresAt.getTime()).toBeGreaterThan(days(30).getTime());
        // The next payment is another one: its period is added.
        await deliverPaidPlanPayment({ store, now: days(2), encryptionKey: KEY }, await paidBy(store, client.id, app.id, { plan }), { renews });
        expect((await store.getLicenseForApp(client.id, app.id))!.expiresAt.getTime()).toBeGreaterThan((given[0] as { until: Date }).until.getTime() + 27 * 86_400_000);
      });
    }
  }

  it("an account's first plan, before its first app and after it", async () => {
    const setup = await buyer({ activate: false });
    const { store, client } = setup;
    const payment = await paidBy(store, client.id, null);
    const first = await deliverPaidPlanPayment({ store, now: NOW, encryptionKey: KEY }, payment);
    // The app made since took the license and the payment.
    const app = await appOf(setup);
    const second = await deliverPaidPlanPayment({ store, now: after(10), encryptionKey: KEY }, { ...payment, appId: app.id });
    if (first.kind !== "paid" || second.kind !== "paid") throw new Error("not given");
    expect(second.activation.licenseKey).toBe(first.activation.licenseKey);
    expect(await store.listLicensesByClient(client.id)).toHaveLength(1);
    expect(await endOf(store, client.id)).toBe("2026-11-12T23:59:59.999Z");
  });

  for (const renews of [false, true]) {
    it(`an add-on, a new one and one renewed${renews ? ", renewing on its own" : ""}`, async () => {
      const setup = await buyer();
      const { store, client } = setup;
      const app = await appOf(setup);
      const give = (payment: PlanPayment, now: Date) => deliverPaidPlanPayment({ store, now, encryptionKey: KEY }, payment, { renews });
      const rows = async () => (await store.listAppAddons({ appId: app.id })).map((a) => [a.id, a.activeUntil?.toISOString()]);
      const bought = await paidBy(store, client.id, app.id, { purpose: "addon", addon: paidAddonOf(PAGES, "1", null) });
      await give(bought, NOW);
      const made = await rows();
      expect(made).toHaveLength(1);
      for (const now of TIMES) await give(bought, now);
      expect(await rows()).toEqual(made);

      const again = await paidBy(store, client.id, app.id, { purpose: "addon", addon: paidAddonOf(PAGES, "1", { id: made[0]![0]! }) });
      await give(again, days(5));
      const renewed = await rows();
      expect(renewed).toEqual([[made[0]![0], renews ? "2026-12-15T23:59:59.999Z" : "2026-12-12T23:59:59.999Z"]]);
      await give(again, after(10, days(5)));
      await give(again, days(6));
      expect(await rows()).toEqual(renewed);
    });
  }

  it("storage: packs bought alone, two of the same included, and packs renewed with the plan", async () => {
    const setup = await buyer();
    const { store, client } = setup;
    const app = await appOf(setup);
    const packs = async () => (await store.listStoragePacks(app.id)).map((p) => [p.id, p.gb, p.activeUntil.toISOString()]).sort();
    const alone = await paidBy(store, client.id, app.id, { purpose: "storage", storagePacks: [50, 50, 100].map((gb) => ({ offer: `gb-${gb}`, gb, cents: 5000, packId: null })) });
    for (const now of TIMES) {
      const outcome = await deliverPaidPlanPayment({ store, now, encryptionKey: KEY }, alone);
      expect(outcome.kind === "storage_paid" && outcome.packs.map((p) => p.gb).sort((a, b) => a - b)).toEqual([50, 50, 100]);
      expect(await packs()).toHaveLength(3);
    }
    const before = await packs();
    expect(before.every(([, , until]) => until === days(30).toISOString())).toBe(true);

    // With a month of the plan: one of them renewed, and a new one beside it.
    const withPlan = await paidBy(store, client.id, app.id, { storagePacks: [{ offer: "gb-50", gb: 50, cents: 5000, packId: before[0]![0] as string }, { offer: "gb-50", gb: 50, cents: 5000, packId: null }] });
    await deliverPaidPlanPayment({ store, now: NOW, encryptionKey: KEY }, withPlan);
    const given = await packs();
    expect(given).toHaveLength(4);
    expect(given.filter(([, , until]) => until === "2026-12-11T23:59:59.999Z")).toHaveLength(2);
    for (const now of TIMES) await deliverPaidPlanPayment({ store, now, encryptionKey: KEY }, withPlan);
    expect(await packs()).toEqual(given);
    expect(await endOf(store, client.id)).toBe("2026-12-11T23:59:59.999Z");
  });
});

describe("291.12 stopping a renewal really stops it", () => {
  it("a stop Stripe couldn't take is sent again, not answered from Stripe's memory", async () => {
    const { store, stripe, subscription } = await stripeFirstMonth();
    const deps = renewalDeps(store, STRIPE, stripe.fetcher);
    stripe.state.down = true;
    await expect(stopRenewing(deps, subscription)).rejects.toThrow();
    stripe.state.down = false;
    expect(await stopRenewing(deps, subscription)).toMatchObject({ cancelAtPeriodEnd: true });
    expect(stripe.state.subscription.cancel_at_period_end).toBe(true);
  });

  it("one that failed to renew is cancelled at once, so Stripe doesn't keep trying the client's card", async () => {
    const { store, stripe, subscription } = await stripeFirstMonth();
    stripe.state.subscription.status = "past_due";
    await store.updateYallappSubscription(subscription.id, { status: "past_due" });
    const stopped = await stopRenewing(renewalDeps(store, STRIPE, stripe.fetcher), (await store.getYallappSubscription(subscription.id))!);
    expect(stripe.stops()).toEqual(["POST sub_1", "DELETE sub_1"]);
    expect(stopped).toMatchObject({ status: "canceled", cancelAtPeriodEnd: true });
  });

  it("PayPal refusing to cancel isn't taken for a stop", async () => {
    const { store, paypal, subscription } = await paypalFirstMonth();
    paypal.state.refuseCancel = true;
    await expect(stopRenewing(renewalDeps(store, PAYPAL, paypal.fetcher), subscription)).rejects.toThrow();
    expect(await store.getYallappSubscription(subscription.id)).toMatchObject({ status: "active", cancelAtPeriodEnd: false });
    // Cancelled there already: that is a stop.
    paypal.state.subscription!.status = "CANCELLED";
    expect(await stopRenewing(renewalDeps(store, PAYPAL, paypal.fetcher), subscription)).toMatchObject({ status: "canceled" });
  });
});

describe("291.12 nothing is extended for a period that wasn't paid", () => {
  it("only a Stripe invoice for a new period renews", async () => {
    const { store, client, stripe } = await stripeFirstMonth();
    const end = await endOf(store, client.id);
    for (const reason of ["subscription_update", "manual", "subscription_threshold"]) {
      stripe.renew(`in_${reason}`, PERIOD_END, { billing_reason: reason });
      expect(await stripeInvoicePaid(renewalDeps(store, STRIPE, stripe.fetcher, { now: days(5) }), `in_${reason}`)).toBe("ignored");
    }
    expect(await endOf(store, client.id)).toBe(end);
  });

  it("a period PayPal couldn't charge isn't a renewal, though PayPal counts it as completed", async () => {
    const { store, client, paypal } = await paypalFirstMonth();
    const end = await endOf(store, client.id);
    paypal.charge("SALE-2", days(31), "DECLINED");
    const failed = JSON.stringify({ id: "WH-F", event_type: "BILLING.SUBSCRIPTION.PAYMENT.FAILED", resource: { id: "I-SUB1" } });
    await handleYallappPaypalWebhook(webhookDeps(store, PAYPAL, paypal.fetcher, { now: days(31) }), failed, PAYPAL_HEADERS);
    expect(await endOf(store, client.id)).toBe(end);
    // PayPal names the next period's day already: the end kept is still the end of what was paid.
    const paidTo = async () => (await store.getYallappSubscriptionByRef("paypal", "I-SUB1"))!.currentPeriodEnd;
    expect(paypal.state.subscription!.nextBilling).toEqual(days(62));
    expect(await paidTo()).toEqual(days(31));
    // Charged at last: one renewal.
    paypal.charge("SALE-3", days(36));
    const sale = JSON.stringify({ id: "WH-S", event_type: "PAYMENT.SALE.COMPLETED", resource: { id: "SALE-3", billing_agreement_id: "I-SUB1" } });
    await handleYallappPaypalWebhook(webhookDeps(store, PAYPAL, paypal.fetcher, { now: days(36) }), sale, PAYPAL_HEADERS);
    expect(await endOf(store, client.id)).toBe("2027-01-11T23:59:59.999Z");
    const renewals = (await store.listPlanPayments({ clientId: client.id, limit: 10 })).filter((p) => p.renewalOf);
    expect(renewals.map((p) => p.paymentId)).toEqual(["SALE-3"]);
    expect(await paidTo()).toEqual(days(67));
  });
});

describe("291.12 the plan runs until the renewal is charged", () => {
  it("through short months, and charges that come after midnight", async () => {
    const setup = await buyer({ activate: false });
    const { store, client } = setup;
    const stripe = fakeStripeBilling();
    const start = new Date("2027-01-31T22:55:00.000Z");
    const { payment } = await startPaying(setup, STRIPE, stripe.fetcher, { now: start });
    stripe.pay();
    await settle(setup, STRIPE, stripe.fetcher, payment, start);
    // Stripe charges about an hour after the period's end, on the 31st when there is one.
    const charges = ["2027-03-01T00:05:00.000Z", "2027-04-01T00:05:00.000Z", "2027-05-01T00:05:00.000Z", "2027-06-01T00:05:00.000Z", "2027-07-01T00:05:00.000Z", "2027-08-01T00:05:00.000Z"].map((d) => new Date(d));
    for (const [i, at] of charges.entries()) {
      const license = (await licenseOf(store, client.id))!;
      expect(license.expiresAt.getTime(), `running at ${at.toISOString()}`).toBeGreaterThan(at.getTime() + 60 * MINUTE);
      // A few days more than what was paid, never more and more.
      expect(license.expiresAt.getTime() - at.getTime(), `at ${at.toISOString()}`).toBeLessThan(8 * 86_400_000);
      stripe.renew(`in_${i + 2}`, Math.floor(at.getTime() / 1000) + 30 * 86_400);
      expect(await stripeInvoicePaid(renewalDeps(store, STRIPE, stripe.fetcher, { now: at }), `in_${i + 2}`)).toBe("renewed");
    }
  });

  it("an add-on Stripe renews runs 3 days past its first period, once; one paid once runs its period to the day", async () => {
    const { store, client, user } = await buyer({ plan: "growth", activeUntil: days(300) });
    const app: App = { ...newApp(client.id, null, NOW, "lms"), backend: "hosted", appName: "Lale Academy" };
    await store.createApp(app);
    const stripe = fakeStripeBilling();
    let token = "";
    await startAddonPayment({
      store, account: STRIPE, fetcher: stripe.fetcher, now: NOW, client, app, license: { plan: "growth" }, user, addon: PAGES, billing: "1", renews: null, offer: OFFER,
      billingDetails: { city: "Cairo", address: "26 July Street" }, ip: "203.0.113.5",
      callbackUrls: (t) => {
        token = t;
        return { returnUrl: `https://yallapp.test/api/pay/plan/${t}`, webhookUrl: null };
      },
    });
    stripe.pay();
    const first = await settle({ store }, STRIPE, stripe.fetcher, (await store.getPlanPaymentByToken(sha256Hex(token)))!);
    if (first.kind !== "addon_paid") throw new Error("not paid");
    const until = async (id: string) => (await store.getAppAddon(id))!.activeUntil!.toISOString();
    expect(await until(first.addon.id)).toBe("2026-11-15T23:59:59.999Z");
    // Renewed by Stripe on the same day of each month: a month each time, never 3 days more again.
    for (const [ref, day, end] of [
      ["in_2", "2026-11-12", "2026-12-15T23:59:59.999Z"],
      ["in_3", "2026-12-12", "2027-01-15T23:59:59.999Z"],
      ["in_4", "2027-01-12", "2027-02-15T23:59:59.999Z"],
    ] as const) {
      const at = new Date(`${day}T11:00:00.000Z`);
      stripe.renew(ref, Math.floor(at.getTime() / 1000) + 31 * 86_400);
      expect(await stripeInvoicePaid(renewalDeps(store, STRIPE, stripe.fetcher, { now: at }), ref)).toBe("renewed");
      expect(await until(first.addon.id), ref).toBe(end);
    }

    // Paid by hand each time (Kashier): its month, and the next one from its end.
    const once = await deliverPaidPlanPayment({ store, now: NOW, encryptionKey: KEY }, await paidBy(store, client.id, app.id, { purpose: "addon", addon: paidAddonOf(PAGES, "1", null) }));
    if (once.kind !== "addon_paid") throw new Error("not given");
    expect(await until(once.addon.id)).toBe("2026-11-12T23:59:59.999Z");
    await deliverPaidPlanPayment({ store, now: days(20), encryptionKey: KEY }, await paidBy(store, client.id, app.id, { purpose: "addon", addon: paidAddonOf(PAGES, "1", once.addon) }));
    expect(await until(once.addon.id)).toBe("2026-12-12T23:59:59.999Z");
  });

  it("a plan paid by hand runs its period to the day; one Stripe renews, 3 days more, once", async () => {
    const byHand = await buyer({ activate: false });
    await deliverPaidPlanPayment({ store: byHand.store, now: NOW, encryptionKey: KEY }, await paidBy(byHand.store, byHand.client.id, null));
    expect(await endOf(byHand.store, byHand.client.id)).toBe("2026-11-12T23:59:59.999Z");

    const { store, client, stripe } = await stripeFirstMonth({ activate: false });
    expect(await endOf(store, client.id)).toBe("2026-11-15T23:59:59.999Z");
    stripe.renew("in_2", PERIOD_END + 30 * 86_400);
    await stripeInvoicePaid(renewalDeps(store, STRIPE, stripe.fetcher, { now: new Date("2026-11-12T11:00:00.000Z") }), "in_2");
    expect(await endOf(store, client.id)).toBe("2026-12-15T23:59:59.999Z");
  });

  it("a lower plan renewed on its own starts when the higher one's paid period ends", async () => {
    const setup = await buyer({ plan: "pro", activeUntil: days(100) });
    const { store, client } = setup;
    const stripe = fakeStripeBilling();
    const { payment } = await startPaying(setup, STRIPE, stripe.fetcher);
    stripe.pay();
    await settle(setup, STRIPE, stripe.fetcher, payment);
    expect(await licenseOf(store, client.id)).toMatchObject({ plan: "pro", nextPlan: "growth" });
    const at = (await licenseOf(store, client.id))!.nextPlanAt!.toISOString();
    for (const n of [1, 2, 3]) {
      stripe.renew(`in_${n + 1}`, PERIOD_END + n * 31 * 86_400);
      await stripeInvoicePaid(renewalDeps(store, STRIPE, stripe.fetcher, { now: days(31 * n) }), `in_${n + 1}`);
    }
    expect((await licenseOf(store, client.id))!.nextPlanAt?.toISOString()).toBe(at);
  });
});

describe("291.12 a webhook or a check lost doesn't lose a payment", () => {
  it("a bank payment Stripe confirms later settles the first period", async () => {
    const setup = await buyer();
    const { store } = setup;
    const stripe = fakeStripeBilling();
    const { payment } = await startPaying(setup, STRIPE, stripe.fetcher);
    stripe.pay();
    const later = stripeEvent("checkout.session.async_payment_succeeded", "cs_1", NOW, { client_reference_id: `plan-${payment.id}` });
    await handleYallappStripeWebhook(webhookDeps(store, STRIPE, stripe.fetcher), later.body, later.signature);
    expect(await paymentOf(store, payment.id)).toMatchObject({ status: "paid" });
  });

  it("the first invoice settles the first period when the session's webhook was lost", async () => {
    const setup = await buyer();
    const { store } = setup;
    const stripe = fakeStripeBilling();
    const { payment } = await startPaying(setup, STRIPE, stripe.fetcher);
    stripe.pay();
    const invoice = stripeEvent("invoice.paid", "in_first");
    await handleYallappStripeWebhook(webhookDeps(store, STRIPE, stripe.fetcher), invoice.body, invoice.signature);
    expect(await paymentOf(store, payment.id)).toMatchObject({ status: "paid" });
    expect(await store.getYallappSubscriptionByRef("stripe", "sub_1")).not.toBeNull();
  });

  it("a PayPal subscription that wasn't kept is kept and renewed when PayPal charges it", async () => {
    const setup = await buyer();
    const { store, client } = setup;
    const paypal = fakePaypalBilling();
    const { payment } = await startPaying(setup, PAYPAL, paypal.fetcher);
    paypal.approve();
    await settle(setup, PAYPAL, paypal.fetcher, payment);
    // Its record lost since.
    (store as unknown as { yallappSubscriptions: Map<string, YallappSubscription> }).yallappSubscriptions.clear();
    expect(await store.getYallappSubscriptionByRef("paypal", "I-SUB1")).toBeNull();
    paypal.charge("SALE-2", days(31));
    const sale = JSON.stringify({ id: "WH-2", event_type: "PAYMENT.SALE.COMPLETED", resource: { id: "SALE-2", billing_agreement_id: "I-SUB1" } });
    await handleYallappPaypalWebhook(webhookDeps(store, PAYPAL, paypal.fetcher, { now: days(31) }), sale, PAYPAL_HEADERS);
    expect(await store.getYallappSubscriptionByRef("paypal", "I-SUB1")).toMatchObject({ firstPaymentId: payment.id });
    expect(await endOf(store, client.id)).toBe("2027-01-11T23:59:59.999Z");
  });

  it("a first period nobody gave is given with the renewal PayPal's webhook names, in their order", async () => {
    const setup = await buyer({ activate: false });
    const { store, client } = setup;
    const paypal = fakePaypalBilling();
    const { payment } = await startPaying(setup, PAYPAL, paypal.fetcher);
    paypal.approve();
    failOnce(store, "createYallappSubscription");
    expect(await settle(setup, PAYPAL, paypal.fetcher, payment)).toEqual({ kind: "pending" });
    paypal.charge("SALE-2", days(31));
    const sale = JSON.stringify({ id: "WH-2", event_type: "PAYMENT.SALE.COMPLETED", resource: { id: "SALE-2", billing_agreement_id: "I-SUB1" } });
    await handleYallappPaypalWebhook(webhookDeps(store, PAYPAL, paypal.fetcher, { now: days(31) }), sale, PAYPAL_HEADERS);
    const paid = (await store.listPlanPayments({ clientId: client.id, limit: 10 })).map((p) => [p.paymentId, p.givenAt?.getTime(), p.undeliveredSince ?? null]);
    expect(paid.sort()).toEqual([["I-SUB1", days(31).getTime(), null], ["SALE-2", days(31).getTime(), null]]);
    // Two months from the day they were given, and the 3 days once.
    expect(await endOf(store, client.id)).toBe("2027-01-15T23:59:59.999Z");
  });

  it("PayPal checks a webhook in the words it was sent", async () => {
    const { store, paypal } = await paypalFirstMonth();
    // PayPal signed these very characters: a number written again (20.00 → 20) isn't what it signed.
    const raw = `{"id":"WH-9", "event_type":"BILLING.SUBSCRIPTION.ACTIVATED","resource":{"id":"I-SUB1","value":20.00}}`;
    await handleYallappPaypalWebhook(webhookDeps(store, PAYPAL, paypal.fetcher), raw, PAYPAL_HEADERS);
    const check = paypal.calls.filter((c) => c.path === "/v1/notifications/verify-webhook-signature").at(-1)!;
    expect(check.body).toContain(raw);
    expect(JSON.parse(check.body)).toMatchObject({ webhook_id: "8PT597110X687430LKGECATA", transmission_id: "t-1", webhook_event: { id: "WH-9" } });
  });

  it("subscriptions that can't be asked about don't keep the others waiting", async () => {
    const { store, client, stripe, subscription } = await stripeFirstMonth();
    const other: YallappSubscription = { ...subscription, id: "00000000-0000-4000-8000-000000000001", provider: "paypal", providerRef: "I-GONE", currentPeriodEnd: days(20), updatedAt: days(-1) };
    await store.createYallappSubscription(other);
    stripe.renew("in_2", PERIOD_END + 31 * 86_400);
    const run = (now: Date) =>
      checkDueSubscriptions({ store, now, limit: 1, depsFor: async (s) => (s.provider === "stripe" ? renewalDeps(store, STRIPE, stripe.fetcher, { now }) : null) });
    const at = new Date(PERIOD_END * 1000 + 2 * 3_600_000);
    await run(at);
    await run(after(5, at));
    expect(await endOf(store, client.id)).toBe("2027-01-11T23:59:59.999Z");
  });
});

describe("291.12 PayPal's failed payments", () => {
  it("stops charging after one period it couldn't take, never two at once", async () => {
    const paypal = fakePaypalBilling();
    await createPaypalPlan(PAYPAL.keys, { productId: "PROD-1", name: "Growth", months: 1, cents: 2000, currency: "USD", requestId: "r-1" }, { fetcher: paypal.fetcher });
    expect(paypal.state.plans[0]!.payment_preferences).toMatchObject({ auto_bill_outstanding: false, payment_failure_threshold: 1 });
  });

  it("emails the client once when a payment fails, with our Plan page to pay it", async () => {
    const { store, paypal, subscription } = await paypalFirstMonth();
    const emailed: (string | null)[] = [];
    paypal.charge("SALE-2", days(31), "DECLINED");
    const deps = (now: Date) => webhookDeps(store, PAYPAL, paypal.fetcher, { now, failed: async (s) => void emailed.push(s.payUrl) });
    const failed = JSON.stringify({ id: "WH-F", event_type: "BILLING.SUBSCRIPTION.PAYMENT.FAILED", resource: { id: "I-SUB1" } });
    await handleYallappPaypalWebhook(deps(days(31)), failed, PAYPAL_HEADERS);
    await handleYallappPaypalWebhook(deps(after(5, days(31))), failed, PAYPAL_HEADERS);
    // Tried again five days later, and given up.
    paypal.state.payments.push({ id: "SALE-2b", status: "DECLINED", at: days(36), value: "20.00" });
    await handleYallappPaypalWebhook(deps(days(36)), failed, PAYPAL_HEADERS);
    paypal.state.subscription!.status = "SUSPENDED";
    await handleYallappPaypalWebhook(deps(days(41)), JSON.stringify({ event_type: "BILLING.SUBSCRIPTION.SUSPENDED", resource: { id: "I-SUB1" } }), PAYPAL_HEADERS);
    // PayPal's own page can't pay a suspended subscription: ours takes a new payment.
    expect(emailed).toEqual([null]);
    expect(await store.getYallappSubscription(subscription.id)).toMatchObject({ status: "past_due" });
  });
});

describe("291.12 what replaces, moves or stops an app stops its charges", () => {
  async function withApp(options?: Parameters<typeof setupClient>[0]) {
    const setup = await buyer(options);
    const app: App = { ...newApp(setup.client.id, null, NOW, "lms"), backend: "hosted", appName: "Lale Academy" };
    await setup.store.createApp(app);
    const stripe = fakeStripeBilling();
    const { payment } = await startPaying(setup, STRIPE, stripe.fetcher, { appId: app.id });
    stripe.pay();
    await settle(setup, STRIPE, stripe.fetcher, payment);
    const subscription = (await setup.store.getYallappSubscriptionByRef("stripe", "sub_1"))!;
    return { ...setup, app, stripe, payment, subscription };
  }

  it("a plan paid before the account's first app: its renewal belongs to that app", async () => {
    const { store, client, subscription } = await stripeFirstMonth();
    expect(subscription.appId).toBeNull();
    const app: App = { ...newApp(client.id, null, NOW, "lms"), backend: "hosted", appName: "First" };
    await store.createApp(app);
    expect(await store.getYallappSubscription(subscription.id)).toMatchObject({ appId: app.id });
  });

  it("an app moved to another account: the old owner's card isn't charged for it any more", async () => {
    const { store, client, app, stripe, subscription } = await withApp();
    const { client: buyerOfApp } = await registerClient(store, { name: "Lina", email: "lina@move.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
    const request: AppMoveRequest = {
      id: "00000000-0000-4000-8000-0000000000aa", kind: "app", appId: app.id, fromClientId: client.id, toClientId: buyerOfApp.id, toAppId: null, moveData: true, moveSubscription: true,
      codeHash: "x", attempts: 0, status: "waiting", requestedBy: "00000000-0000-4000-8000-0000000000bb", requestedByEmail: "team@yallapp.test", requestedByName: "Team",
      createdAt: NOW, expiresAt: after(15), closedAt: null, closedBy: null, resultAppId: null, note: null,
    };
    await store.createAppMoveRequest(request);
    await store.updateAppMoveRequest(request.id, "waiting", { status: "approved" });
    const deps = { store, now: NOW, secret: "secret", copyBlob: null, gateway: { encryptionKey: KEY, fetcher: stripe.fetcher } } as PerformDeps;
    expect(await performMove(deps, { ...request, status: "approved" })).toMatchObject({ ok: true });
    expect(stripe.stops()).toEqual(["POST sub_1"]);
    expect(await store.getYallappSubscription(subscription.id)).toMatchObject({ cancelAtPeriodEnd: true });
    // The paid time goes with the app.
    expect((await store.getLicenseForApp(buyerOfApp.id, app.id))!.expiresAt.toISOString()).toBe("2026-12-11T23:59:59.999Z");
  });

  it("a stop that failed after a plan was replaced is tried again until it stops", async () => {
    const { store, stripe, subscription } = await withApp();
    stripe.state.down = true;
    await stopRenewals({ store, now: NOW, encryptionKey: KEY, fetcher: stripe.fetcher }, [subscription], "a new plan payment");
    stripe.state.down = false;
    expect(await store.getYallappSubscription(subscription.id)).toMatchObject({ cancelAtPeriodEnd: false, stopAskedAt: NOW });
    const again = (now: Date) => stopLeftRenewals({ store, now, encryptionKey: KEY, fetcher: stripe.fetcher });
    // Not at every run of the job, then until it stops.
    expect(await again(after(5))).toEqual({ stopped: 0, failed: 0 });
    expect(await again(after(20))).toEqual({ stopped: 1, failed: 0 });
    expect(await store.getYallappSubscription(subscription.id)).toMatchObject({ cancelAtPeriodEnd: true, stopAskedAt: null });
    expect(await again(after(40))).toEqual({ stopped: 0, failed: 0 });
  });

  it("a renewal doesn't lift our team's suspension", async () => {
    const { store, client, stripe } = await withApp();
    await suspendClient(store, client.id, days(10));
    stripe.renew("in_2", PERIOD_END + 31 * 86_400);
    await stripeInvoicePaid(renewalDeps(store, STRIPE, stripe.fetcher, { now: days(31) }), "in_2");
    expect((await store.getClientById(client.id))!.status).toBe("suspended");
  });

  it("an add-on paid again stops the renewal of the one before", async () => {
    const { store, client, user, app } = await withApp();
    const stripe = fakeStripeBilling();
    const buy = async (renews: string | null, now = NOW) => {
      let token = "";
      await startAddonPayment({
        store, account: STRIPE, fetcher: stripe.fetcher, now, client, app, license: { plan: "growth" }, user, addon: PAGES, billing: "1",
        renews: renews ? await store.getAppAddon(renews) : null, offer: OFFER, billingDetails: { city: "Cairo", address: "26 July Street" }, ip: "203.0.113.5",
        callbackUrls: (t) => {
          token = t;
          return { returnUrl: `https://yallapp.test/api/pay/plan/${t}`, webhookUrl: null };
        },
      });
      const payment = (await store.getPlanPaymentByToken(sha256Hex(token)))!;
      stripe.pay(`cs_${stripe.sessions.size}`);
      return settle({ store }, STRIPE, stripe.fetcher, payment, now);
    };
    // The app's own plan renews as sub_1 of another account here: this Stripe starts again at cs_1, so its subscription is taken off first.
    const own = (await store.getYallappSubscriptionByRef("stripe", "sub_1"))!;
    await store.updateYallappSubscription(own.id, { status: "canceled", cancelAtPeriodEnd: true });
    stripe.sessions.set("cs_1", { form: new URLSearchParams(), paid: true });
    const first = await buy(null);
    if (first.kind !== "addon_paid") throw new Error("not paid");
    await buy(first.addon.id, after(5));
    expect(await store.listAppAddons({ appId: app.id })).toHaveLength(1);
    const renewing = (await store.listYallappSubscriptions({ appId: app.id, limit: 10 })).filter((s) => s.purpose === "addon" && !s.cancelAtPeriodEnd);
    expect(renewing.map((s) => s.providerRef)).toEqual(["sub_3"]);
    expect(stripe.stops()).toEqual(["POST sub_2"]);
  });

  it("an app activated by our team keeps what a retried payment gave it", async () => {
    // A by-hand extension between a payment's two tries isn't undone, and the payment isn't added again.
    const setup = await buyer();
    const { store, client } = setup;
    const stripe = fakeStripeBilling();
    const { payment } = await startPaying(setup, STRIPE, stripe.fetcher);
    stripe.pay();
    failOnce(store, "updateClient");
    await settle(setup, STRIPE, stripe.fetcher, payment).catch(() => null);
    expect(await endOf(store, client.id)).toBe("2026-12-11T23:59:59.999Z");
    await settle(setup, STRIPE, stripe.fetcher, await paymentOf(store, payment.id), after(10));
    expect(await endOf(store, client.id)).toBe("2026-12-11T23:59:59.999Z");
    expect((await store.getClientById(client.id))!.paymentNote!.match(/in_first/g)).toHaveLength(1);
  });
});
