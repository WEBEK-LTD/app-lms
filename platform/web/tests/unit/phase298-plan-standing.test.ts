import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanAddon } from "@/lib/addons/catalog";
import { newAppAddon, startAddonPayment } from "@/lib/addons/payment";
import { activateClient } from "@/lib/admin/clients";
import { newApp } from "@/lib/app/setup";
import { checkCoupon, type CouponCheck } from "@/lib/billing/coupons";
import { LIFETIME_END } from "@/lib/billing/periods";
import { appRenewals, planStanding, RENEW_SOON_DAYS } from "@/lib/billing/plan-standing";
import type { RenewalRow, RenewalState } from "@/lib/billing/renewal-rows";
import {
  afterStop,
  checkDueSubscriptions,
  couponRenewal,
  handleYallappPaypalWebhook,
  handleYallappStripeWebhook,
  remindRenewalsSoon,
  renewAgain,
  renewalsUrl,
  scheduleDowngradeOf,
  stopRenewals,
  stopRenewing,
} from "@/lib/billing/subscriptions";
import { sendRenewalSoonMail, sendSubscriptionCancelledMail } from "@/lib/billing/subscription-env";
import { newId, sha256Hex } from "@/lib/crypto/tokens";
import { MemoryStore } from "@/lib/data/memory";
import type { App, Coupon, License, YallappSubscription } from "@/lib/data/types";
import { knownTranslator } from "@/i18n/dashboard";
import type { AccountState } from "@/lib/license/status";
import { stripeSignatureHeader } from "@/lib/payments/stripe";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { days, KEY, NOW, setupClient } from "./helpers";
import { BILLING, fakePaypalBilling, fakeStripeBilling, PAYPAL, PAYPAL_HEADERS, PERIOD_END, PLANS, renewalDeps, saveAccounts, settle, startPaying, STRIPE, webhookDeps, WHSEC } from "./phase291-fakes";

/**
 * 298 The plan after it's paid: one answer for how it goes on (renews,
 * cancelled, ending by itself), a cancelled subscription brought back while
 * what was paid runs, and a coupon that lowers only the first period of what
 * renews on its own.
 */

const mails: { key: string; to: string; values: Record<string, string>; lang: string }[] = [];
vi.mock("@/lib/email/send", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/email/send")>()),
  sendTemplate: async (key: string, to: string, values: Record<string, string>, options: { lang: string }) => void mails.push({ key, to, values, lang: options.lang }),
}));

beforeEach(() => {
  mails.length = 0;
  clearPlatformSettingsCache();
});

const sub = (over: Partial<YallappSubscription> = {}): YallappSubscription => ({
  id: newId(),
  provider: "stripe",
  providerRef: "sub_1",
  customerRef: "cus_1",
  firstPaymentId: newId(),
  clientId: "c1",
  appId: "a1",
  purpose: "plan",
  plan: "growth",
  appAddonId: null,
  months: 1,
  amountCents: 2000,
  currency: "USD",
  status: "active",
  cancelAtPeriodEnd: false,
  currentPeriodEnd: days(20),
  failedAt: null,
  failedRef: null,
  payUrl: null,
  stopAskedAt: null,
  sandbox: true,
  createdAt: NOW,
  updatedAt: NOW,
  ...over,
});

const HALF: Coupon = {
  id: "co-half",
  code: "HALF",
  note: "",
  discount: { kind: "percent", percent: 50 },
  plans: null,
  periods: null,
  validFrom: null,
  validUntil: null,
  maxRedemptions: null,
  maxPerClient: null,
  firstPaymentOnly: false,
  active: true,
  createdAt: NOW,
  updatedAt: NOW,
  createdBy: "admin",
};

const ADDON = cleanAddon({
  id: "pages-10",
  kind: "quantity",
  icon: "layers",
  en: { name: "+10 pages", description: "Ten more pages in your app." },
  limit: "pages",
  amount: 10,
  prices: { "1": { on: true, egpCents: 50000, usdCents: 1000 }, once: { on: true, egpCents: 100000, usdCents: 2000 } },
  rule: { family: "both", belowTop: false, plans: null },
  repeatable: true,
  active: true,
  order: 1,
})!;

/** Ada's app on Growth until 23 days from now. */
async function ada(over: Partial<License> = {}) {
  const { store, user, client } = await setupClient({ activate: false });
  const app: App = newApp(client.id, null, NOW);
  await store.createApp(app);
  const { license } = await activateClient(store, { clientId: client.id, appId: app.id, plan: "growth", activeUntil: days(23), paymentNote: "" }, KEY, NOW);
  if (Object.keys(over).length) await store.updateLicense(license.id, over, NOW);
  await store.createCoupon(HALF);
  await saveAccounts(store);
  clearPlatformSettingsCache();
  const mine = (more: Partial<YallappSubscription> = {}) => sub({ clientId: client.id, appId: app.id, cancelAtPeriodEnd: true, ...more });
  return { store, user, client: (await store.getClientById(client.id))!, app, license, mine };
}

/** Growth's $20 with HALF, checked as the server does. */
const half = async (store: MemoryStore, client: { id: string; activatedAt: Date | null }) => {
  const check: CouponCheck = checkCoupon({ coupon: await store.getCouponByCode("HALF"), plan: PLANS.growth, charged: { cents: 2000, currency: "USD" }, client, redemptions: [], now: NOW });
  if (!check.ok) throw new Error(check.error);
  return { coupon: check, offer: { charged: { cents: check.amountCents, currency: "USD" as const }, shown: { cents: check.amountCents, currency: "USD" as const } } };
};

describe("298 how the plan goes on (plan-standing.ts)", () => {
  const license = (over: Partial<License> = {}) => ({ plan: "growth", expiresAt: days(23), nextPlan: null, nextPlanAt: null, ...over }) as License;
  const row = (state: RenewalState, over: Partial<YallappSubscription> = {}): RenewalRow => ({ subscription: sub(over), state, until: days(23) });
  const standing = (rows: RenewalRow[], l: License | null = license(), state: AccountState = "active") => planStanding({ state, license: l, plan: "growth", rows, now: NOW });
  const renews = row({ kind: "renews", on: days(20) });
  const stopped = row({ kind: "stopped", until: days(23), replaced: false });

  it("what Stripe or PayPal renews comes first: this plan's, then another's", () => {
    const failed = row({ kind: "failed", payUrl: null });
    const other = row({ kind: "renews", on: days(50) }, { plan: "starter" });
    expect(standing([failed, renews])).toEqual({ kind: "renews", row: renews });
    expect(standing([other, failed])).toEqual({ kind: "failed", row: failed });
    expect(standing([other])).toEqual({ kind: "renews", row: other });
    // Charged all the same after the plan ended, or for life: the client has to see it to cancel it.
    expect(standing([renews], license({ expiresAt: days(-1) }), "expired").kind).toBe("renews");
    expect(standing([renews], license({ expiresAt: LIFETIME_END })).kind).toBe("renews");
    expect(standing([renews], null, "pending").kind).toBe("renews");
  });

  it("a cancelled one, while what was paid runs and nothing took its place", () => {
    expect(standing([stopped])).toEqual({ kind: "stopped", row: stopped, until: days(23) });
    expect(standing([row({ kind: "stopped", until: days(23), replaced: true })]).kind).toBe("once");
    expect(standing([row({ kind: "stopped", until: null, replaced: true })]).kind).toBe("once");
    expect(standing([row({ kind: "stopped", until: days(23), replaced: false }, { plan: "starter" })]).kind).toBe("once");
    // It gives way to a lower plan on that day.
    expect(standing([stopped], license({ nextPlan: "starter", nextPlanAt: days(23) })).kind).toBe("once");
  });

  it("one that nothing renews ends by itself, and is asked for in its last two weeks only", () => {
    expect(standing([])).toEqual({ kind: "once", until: days(23), soon: false });
    expect(standing([], license({ expiresAt: days(RENEW_SOON_DAYS + 1) }))).toMatchObject({ soon: false });
    expect(standing([], license({ expiresAt: days(RENEW_SOON_DAYS) }))).toMatchObject({ soon: true });
    // Another plan, paid already, follows it: nothing ends yet.
    expect(standing([], license({ expiresAt: days(200), nextPlan: "starter", nextPlanAt: days(5) }))).toEqual({ kind: "once", until: days(5), soon: false });
  });

  it("nothing to say for life, before the first plan, or once it ended", () => {
    expect(standing([], license({ expiresAt: LIFETIME_END }))).toEqual({ kind: "life" });
    expect(standing([stopped], license({ expiresAt: LIFETIME_END }))).toEqual({ kind: "life" });
    expect(standing([], null, "pending")).toEqual({ kind: "none" });
    expect(standing([], license({ expiresAt: days(-1) }), "expired")).toEqual({ kind: "none" });
    expect(standing([], license(), "suspended")).toEqual({ kind: "none" });
  });
});

describe("298 bringing a cancelled subscription back", () => {
  it("Stripe's, while its period and the plan run", async () => {
    const { store, mine } = await ada();
    expect(await afterStop(store, mine(), NOW)).toBe("again");
    // Over there, being stopped, or not over yet but past its day.
    expect(await afterStop(store, mine({ status: "canceled" }), NOW)).toBe("anew");
    expect(await afterStop(store, mine({ status: "past_due" }), NOW)).toBe("anew");
    expect(await afterStop(store, mine({ stopAskedAt: NOW }), NOW)).toBe("anew");
    expect(await afterStop(store, mine({ currentPeriodEnd: NOW }), NOW)).toBe("anew");
    expect(await afterStop(store, mine({ currentPeriodEnd: null }), NOW)).toBe("anew");
    // PayPal doesn't open a cancelled one again.
    expect(await afterStop(store, mine({ provider: "paypal" }), NOW)).toBe("anew");
    // Not another plan's, nor one left without what it pays: this account's plan is its app's.
    expect(await afterStop(store, mine({ plan: "pro" }), NOW)).toBe("anew");
    expect(await afterStop(store, mine({ appId: null }), NOW)).toBe("anew");
  });

  it("not while a lower plan waits, nor for life, once it ended, in a suspended account or under an agency", async () => {
    const at = async (over: Partial<License>, change?: (x: Awaited<ReturnType<typeof ada>>) => Promise<unknown>) => {
      const made = await ada(over);
      await change?.(made);
      return afterStop(made.store, made.mine(), NOW);
    };
    expect(await at({ nextPlan: "starter", nextPlanAt: days(23) })).toBe("anew");
    expect(await at({ expiresAt: LIFETIME_END })).toBe("anew");
    expect(await at({ expiresAt: days(-1) })).toBe("anew");
    expect(await at({}, ({ store, client }) => store.updateClient(client.id, { status: "suspended" }, NOW))).toBe("anew");
    expect(
      await at({}, async ({ store, client }) => {
        vi.spyOn(store, "getAgency").mockResolvedValue({ status: "active" } as never);
        await store.updateClient(client.id, { agencyId: "agency-1" } as never, NOW);
      }),
    ).toBe("anew");
    // The account is about to be deleted, or the app went to another one and only its record stayed.
    expect(
      await at({}, ({ store, client, user }) =>
        store.createAccountDeletionRequest({ id: newId(), clientId: client.id, userId: user.id, email: user.email, name: user.name, lang: "en", reason: null, status: "pending", requestedAt: NOW, closedAt: null, closedBy: null } as never),
      ),
    ).toBe("anew");
    expect(await at({}, ({ store, app }) => store.updateApp(app.id, { movedAt: NOW }, NOW))).toBe("anew");
  });

  it("nothing to bring back once the same was paid by hand after it", async () => {
    const { store, user, client, app, mine } = await ada();
    const stripe = fakeStripeBilling();
    const { payment } = await startPaying({ store, user, client }, STRIPE, stripe.fetcher, { appId: app.id, now: days(1) });
    stripe.pay();
    expect((await settle({ store }, STRIPE, stripe.fetcher, payment, days(1))).kind).toBe("paid");
    expect(await afterStop(store, mine(), days(1))).toBe("replaced");
    // Its own first payment isn't one after it.
    expect(await afterStop(store, mine({ firstPaymentId: payment.id, createdAt: days(1) }), days(1))).toBe("again");
  });

  it("one paid before the account's first app, which then takes it over", async () => {
    const { store, user, client } = await setupClient({ activate: false });
    await saveAccounts(store);
    clearPlatformSettingsCache();
    const stripe = fakeStripeBilling();
    const { payment } = await startPaying({ store, user, client }, STRIPE, stripe.fetcher, { appId: null });
    stripe.pay();
    expect((await settle({ store }, STRIPE, stripe.fetcher, payment)).kind).toBe("paid");
    const own = async () => (await store.listYallappSubscriptions({ clientId: client.id, limit: 5 }))[0]!;
    const now = days(1);
    const deps = { store, now, encryptionKey: KEY, fetcher: stripe.fetcher };
    const read = async () => {
      const license = await store.getLicenseForApp(client.id, null);
      const { standing, back } = await appRenewals(store, { clientId: client.id, app: null, state: "active", license, plan: license!.plan, now });
      return [standing.kind, back.has((await own()).id)];
    };
    expect((await own()).appId).toBeNull();
    expect(await read()).toEqual(["renews", true]);
    await stopRenewals(deps, [await own()], "asked by the client");
    expect(await read()).toEqual(["stopped", true]);
    expect(await renewAgain(deps, await own())).toBe("renews");
    expect(await read()).toEqual(["renews", true]);
    // Not in a suspended account, as any other.
    await store.updateClient(client.id, { status: "suspended" }, now);
    expect(await afterStop(store, { ...(await own()), cancelAtPeriodEnd: true }, now)).toBe("anew");
    await store.updateClient(client.id, { status: "active" }, now);

    const app = newApp(client.id, null, now);
    await store.createApp(app);
    expect(await own()).toMatchObject({ appId: app.id, status: "active", cancelAtPeriodEnd: false });
    expect(await afterStop(store, { ...(await own()), cancelAtPeriodEnd: true }, now)).toBe("again");
  });

  it("an add-on's, while it runs", async () => {
    const { store, client, app, mine } = await ada();
    const made = { ...newAppAddon({ client, appId: app.id, addon: ADDON, billing: "1", paymentId: null, grantedBy: null, now: NOW }), id: "ad-1", activeUntil: days(23) };
    await store.createAppAddon(made);
    const its = (over: Partial<YallappSubscription> = {}) => mine({ purpose: "addon", plan: null, appAddonId: "ad-1", ...over });
    expect(await afterStop(store, its(), NOW)).toBe("again");
    expect(await afterStop(store, its({ appAddonId: "gone" }), NOW)).toBe("anew");
    await store.updateAppAddon("ad-1", { activeUntil: days(-1) });
    expect(await afterStop(store, its(), NOW)).toBe("anew");
  });

  it("asks Stripe not to stop it, charges nothing, and keeps the price", async () => {
    const { store, mine } = await ada();
    const stripe = fakeStripeBilling();
    stripe.state.subscription.cancel_at_period_end = true;
    const own = mine({ currentPeriodEnd: new Date(PERIOD_END * 1000) });
    await store.createYallappSubscription(own);
    expect(await renewAgain({ store, now: NOW, encryptionKey: KEY, fetcher: stripe.fetcher }, own)).toBe("renews");
    expect(stripe.resumes()).toEqual(["POST sub_1"]);
    expect(stripe.stops()).toEqual([]);
    expect(stripe.state.subscription.cancel_at_period_end).toBe(false);
    expect(await store.getYallappSubscription(own.id)).toMatchObject({ status: "active", cancelAtPeriodEnd: false, stopAskedAt: null, amountCents: 2000 });
    expect((await store.listPlanPayments({ clientId: own.clientId, limit: 10 })).length).toBe(0);
  });

  it("changes nothing when Stripe doesn't answer, or says it is over", async () => {
    const { store, mine } = await ada();
    const stripe = fakeStripeBilling();
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const own = mine();
    await store.createYallappSubscription(own);
    const deps = { store, now: NOW, encryptionKey: KEY, fetcher: stripe.fetcher };
    stripe.state.down = true;
    expect(await renewAgain(deps, own)).toBe("unreachable");
    expect(await store.getYallappSubscription(own.id)).toMatchObject({ cancelAtPeriodEnd: true });
    stripe.state.down = false;
    stripe.state.subscription.status = "canceled";
    expect(await renewAgain(deps, own)).toBe("over");
    // One that isn't the client's to bring back asks Stripe nothing.
    const calls = stripe.calls.length;
    expect(await renewAgain(deps, { ...own, provider: "paypal" })).toBe("over");
    expect(stripe.calls.length).toBe(calls);
  });

  describe("while something else happens at the same time", () => {
    /** A month paid and cancelled the next day; `during` happens while Stripe is asked to renew it again, two days in. */
    async function broughtBackWhile(during: (x: Awaited<ReturnType<typeof ada>> & { stripe: ReturnType<typeof fakeStripeBilling>; second: () => Promise<unknown> }) => Promise<unknown>) {
      const made = await ada();
      const { store, user, client, app } = made;
      const stripe = fakeStripeBilling();
      const buyer = { store, user, client };
      const one = await startPaying(buyer, STRIPE, stripe.fetcher, { appId: app.id });
      stripe.pay("cs_1");
      await settle({ store }, STRIPE, stripe.fetcher, one.payment);
      const [first] = await store.listYallappSubscriptions({ clientId: client.id, limit: 5 });
      await stopRenewals({ store, now: days(1), encryptionKey: KEY, fetcher: stripe.fetcher }, [first!], "asked by the client");
      const two = await startPaying(buyer, STRIPE, stripe.fetcher, { appId: app.id, now: days(2) });
      const second = async () => {
        stripe.pay("cs_2");
        return settle({ store }, STRIPE, stripe.fetcher, two.payment, days(2));
      };
      const meanwhile = (async (url: string, init?: RequestInit) => {
        if (init?.method === "POST" && String(init.body).includes("cancel_at_period_end=false")) await during({ ...made, stripe, second });
        return stripe.fetcher(url, init);
      }) as typeof fetch;
      const done = await renewAgain({ store, now: days(2), encryptionKey: KEY, fetcher: meanwhile }, (await store.getYallappSubscription(first!.id))!);
      // Those Stripe goes on charging: started by a page that was paid, and not to stop.
      const renewing = () => [...stripe.subscriptions].filter(([id, s]) => stripe.sessions.get(id.replace("sub_", "cs_"))?.paid && s.status === "active" && !s.cancel_at_period_end).map(([id]) => id);
      return { done, renewing, first: (await store.getYallappSubscription(first!.id))!, second };
    }

    it("another payment is confirmed: only that one goes on renewing", async () => {
      const { done, renewing, first } = await broughtBackWhile(({ second }) => second());
      expect(done).toBe("over");
      expect(renewing()).toEqual(["sub_2"]);
      expect(first).toMatchObject({ cancelAtPeriodEnd: true, stopAskedAt: null });
    });

    it("a lower plan is chosen: the renewal would take its place, so it stays stopped", async () => {
      const { done, renewing } = await broughtBackWhile(async ({ store, client, app, stripe }) =>
        scheduleDowngradeOf({ store, now: days(2), encryptionKey: KEY, fetcher: stripe.fetcher }, (await store.getLicenseForApp(client.id, app.id))!, "starter"),
      );
      expect([done, renewing()]).toEqual(["over", []]);
    });

    it("nothing else: it renews, and a payment confirmed later stops it as ever", async () => {
      const { done, renewing, second } = await broughtBackWhile(async () => undefined);
      expect([done, renewing()]).toEqual(["renews", ["sub_1"]]);
      await second();
      expect(renewing()).toEqual(["sub_2"]);
    });
  });

  it("what is said before cancelling: only a renewal that could be brought back then says so", async () => {
    const asked = async (over: Partial<YallappSubscription>, change?: (x: Awaited<ReturnType<typeof ada>>) => Promise<unknown>) => {
      const made = await ada();
      const { store, client, app, mine } = made;
      const own = mine({ cancelAtPeriodEnd: false, ...over });
      await store.createYallappSubscription(own);
      await change?.(made);
      const read = await appRenewals(store, { clientId: client.id, app, state: "active", license: await store.getLicenseForApp(client.id, app.id), plan: "growth", now: NOW });
      return [read.standing.kind, read.back.has(own.id)];
    };
    expect(await asked({})).toEqual(["renews", true]);
    // PayPal opens none again; a failed one, or one whose end isn't known, can't be; nor with a lower plan waiting, or under an agency.
    expect(await asked({ provider: "paypal", providerRef: "I-1" })).toEqual(["renews", false]);
    expect(await asked({ status: "past_due", failedAt: NOW })).toEqual(["failed", false]);
    expect(await asked({ currentPeriodEnd: null })).toEqual(["renews", false]);
    expect(await asked({}, ({ store, license }) => store.updateLicense(license.id, { nextPlan: "starter", nextPlanAt: days(23) }, NOW))).toEqual(["renews", false]);
    expect(
      await asked({}, async ({ store, client }) => {
        vi.spyOn(store, "getAgency").mockResolvedValue({ status: "active" } as never);
        await store.updateClient(client.id, { agencyId: "agency-1" } as never, NOW);
      }),
    ).toEqual(["renews", false]);
  });

  it("the page's data: which rows can be brought back, and what took a cancelled one's place", async () => {
    const { store, client, app, mine } = await ada();
    const own = mine();
    await store.createYallappSubscription(own);
    const read = async (now = NOW) => appRenewals(store, { clientId: client.id, app, state: "active", license: await store.getLicenseForApp(client.id, app.id), plan: "growth", now });
    const first = await read();
    expect([...first.back]).toEqual([own.id]);
    expect(first.standing).toMatchObject({ kind: "stopped", until: days(23) });
    // Another client's, and another app's, never show.
    await store.createYallappSubscription(mine({ clientId: "someone", providerRef: "sub_2" }));
    await store.createYallappSubscription(mine({ appId: "other", providerRef: "sub_3" }));
    expect((await read()).rows.map((r) => r.subscription.id)).toEqual([own.id]);
    // Paid by hand since: said as replaced, with nothing to press.
    await store.createPlanPayment({ id: newId(), clientId: client.id, appId: app.id, plan: "growth", months: 1, amountCents: 2000, currency: "USD", status: "paid", tokenHash: sha256Hex("t"), paymentId: "x", createdAt: days(1), paidAt: days(1), paymentProvider: "stripe", providerRef: null } as never);
    const after = await read(days(1));
    expect(after.back.size).toBe(0);
    expect(after.rows[0]!.state).toMatchObject({ kind: "stopped", replaced: true });
    expect(after.standing.kind).toBe("once");
  });
});

describe("298 a coupon's payment renews too, at the full price", () => {
  it("the price after the coupon's period", () => {
    expect(couponRenewal(undefined, 2000)).toBeNull();
    expect(couponRenewal({ coupon: { code: "HALF" }, amountCents: 1000, discountCents: 1000 }, 1000)).toEqual({ amountCents: 2000, coupon: "HALF" });
    // Storage renewed with the plan is in what's paid, and never lowered.
    expect(couponRenewal({ coupon: { code: "HALF" }, amountCents: 1000, discountCents: 1000 }, 1300)).toEqual({ amountCents: 2300, coupon: "HALF" });
    // One that takes it all is never paid by card.
    expect(couponRenewal({ coupon: { code: "FREE" }, amountCents: 0, discountCents: 2000 }, 0)).toBeNull();
  });

  it("Stripe: both prices on its page, the lower one paid once, then the full one each month", async () => {
    const { store, user, client, app } = await ada();
    const stripe = fakeStripeBilling();
    const { payment } = await startPaying({ store, user, client }, STRIPE, stripe.fetcher, { appId: app.id, ...(await half(store, client)) });
    const session = stripe.state.session!.form;
    expect(session.get("mode")).toBe("subscription");
    expect(session.get("line_items[0][price_data][unit_amount]")).toBe("2000");
    expect(session.get("line_items[0][price_data][recurring][interval]")).toBe("month");
    const coupon = stripe.coupons.get(session.get("discounts[0][coupon]")!)!;
    expect(Object.fromEntries(coupon)).toMatchObject({ name: "HALF", amount_off: "1000", currency: "usd", duration: "once", max_redemptions: "1" });
    // Over a day after the page is.
    expect(Number(coupon.get("redeem_by"))).toBe(Number(session.get("expires_at")) + 86_400);
    expect(payment).toMatchObject({ amountCents: 1000, currency: "USD", status: "pending" });

    stripe.pay();
    expect((await settle({ store }, STRIPE, stripe.fetcher, payment)).kind).toBe("paid");
    const [own] = await store.listYallappSubscriptions({ clientId: client.id, limit: 5 });
    expect(own).toMatchObject({ provider: "stripe", providerRef: "sub_1", months: 1, amountCents: 2000, cancelAtPeriodEnd: false });

    // The next month, in full.
    const next = PERIOD_END + 31 * 86_400;
    stripe.renew("in_2", next);
    const at = new Date(PERIOD_END * 1000);
    const body = new TextEncoder().encode(JSON.stringify({ id: "evt_1", object: "event", type: "invoice.paid", data: { object: { id: "in_2", object: "invoice" } } }));
    expect(await handleYallappStripeWebhook(webhookDeps(store, STRIPE, stripe.fetcher, { now: at }), body, stripeSignatureHeader(body, WHSEC, Math.floor(at.getTime() / 1000)))).toEqual({ status: 200, body: { received: true, renewal: "renewed" } });
    const paid = (await store.listPlanPayments({ clientId: client.id, status: "paid", limit: 10 })).map((p) => p.amountCents).sort((a, b) => a - b);
    expect(paid).toEqual([1000, 2000]);
  });

  it("Stripe, with a key that can't make coupons: the lowered period is sold once, and nothing renews it", async () => {
    const { store, user, client, app } = await ada();
    const stripe = fakeStripeBilling();
    stripe.state.noCoupons = true;
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { payment } = await startPaying({ store, user, client }, STRIPE, stripe.fetcher, { appId: app.id, ...(await half(store, client)) });
    const session = stripe.state.session!.form;
    expect([session.get("mode"), session.get("line_items[0][price_data][unit_amount]"), session.get("line_items[0][price_data][recurring][interval]"), session.get("discounts[0][coupon]")]).toEqual(["payment", "1000", null, null]);
    expect(session.get("payment_intent_data[metadata][reference]")).toBe(`plan-${payment.id}`);
    // Our log says why, without the key.
    expect(logged.mock.calls.map((c) => c.join(" ")).join(" ")).toMatch(/can't make coupons.*required permissions/);
    stripe.pay();
    expect((await settle({ store }, STRIPE, stripe.fetcher, payment)).kind).toBe("paid");
    expect(await store.listYallappSubscriptions({ clientId: client.id, limit: 5 })).toEqual([]);
    expect((await store.listPlanPayments({ clientId: client.id, status: "paid", limit: 10 })).map((p) => p.amountCents)).toEqual([1000]);
  });

  it("PayPal: a first cycle at the coupon's price, and the plan's price after it", async () => {
    const { store, user, client, app } = await ada();
    const paypal = fakePaypalBilling();
    const { payment } = await startPaying({ store, user, client }, PAYPAL, paypal.fetcher, { appId: app.id, ...(await half(store, client)) });
    expect(paypal.state.plans[0]!.billing_cycles).toEqual([
      { frequency: { interval_unit: "MONTH", interval_count: 1 }, pricing_scheme: { fixed_price: { value: "10.00", currency_code: "USD" } }, tenure_type: "TRIAL", sequence: 1, total_cycles: 1 },
      { frequency: { interval_unit: "MONTH", interval_count: 1 }, pricing_scheme: { fixed_price: { value: "20.00", currency_code: "USD" } }, tenure_type: "REGULAR", sequence: 2, total_cycles: 0 },
    ]);
    paypal.approve();
    expect((await settle({ store }, PAYPAL, paypal.fetcher, payment)).kind).toBe("paid");
    const [own] = await store.listYallappSubscriptions({ clientId: client.id, limit: 5 });
    expect(own).toMatchObject({ provider: "paypal", amountCents: 2000 });
    // The second month: the full price, given once.
    paypal.charge("SALE-2", days(31));
    expect(await checkDueSubscriptions({ store, now: days(32), limit: 10, depsFor: async () => renewalDeps(store, PAYPAL, paypal.fetcher, { now: days(32) }) })).toMatchObject({ checked: 1, renewed: 1, failed: 0 });
    const paid = (await store.listPlanPayments({ clientId: client.id, status: "paid", limit: 10 })).map((p) => p.amountCents).sort((a, b) => a - b);
    expect(paid).toEqual([1000, 2000]);
    // Without a coupon the plan at PayPal is another one, with one price.
    await startPaying({ store, user, client }, PAYPAL, paypal.fetcher, { appId: app.id });
    expect(paypal.state.plans).toHaveLength(2);
    expect((paypal.state.plans[1]!.billing_cycles as unknown[]).length).toBe(1);
  });

  it("PayPal: the first payment heard of only after the second charge is still the coupon's, and both periods are given", async () => {
    const { store, user, client, app } = await ada();
    const paypal = fakePaypalBilling();
    const { payment } = await startPaying({ store, user, client }, PAYPAL, paypal.fetcher, { appId: app.id, ...(await half(store, client)) });
    paypal.approve();
    paypal.charge("SALE-2", days(31));
    const body = JSON.stringify({ id: "WH-1", event_type: "PAYMENT.SALE.COMPLETED", resource: { id: "SALE-2", billing_agreement_id: "I-SUB1", custom: `plan-${payment.id}` } });
    expect((await handleYallappPaypalWebhook(webhookDeps(store, PAYPAL, paypal.fetcher, { now: days(31) }), body, PAYPAL_HEADERS)).status).toBe(200);
    const [own] = await store.listYallappSubscriptions({ clientId: client.id, limit: 5 });
    expect(own).toMatchObject({ provider: "paypal", amountCents: 2000, status: "active" });
    await checkDueSubscriptions({ store, now: days(32), limit: 10, depsFor: async () => renewalDeps(store, PAYPAL, paypal.fetcher, { now: days(32) }) });
    const paid = (await store.listPlanPayments({ clientId: client.id, status: "paid", limit: 10 })).map((p) => p.amountCents).sort((a, b) => a - b);
    expect(paid).toEqual([1000, 2000]);
    // Another amount as the first one is still refused.
    const other = await ada();
    const again = fakePaypalBilling();
    const wrong = await startPaying({ store: other.store, user: other.user, client: other.client }, PAYPAL, again.fetcher, { appId: other.app.id, ...(await half(other.store, other.client)) });
    again.approve();
    again.state.payments[0]!.value = "1.00";
    again.charge("SALE-2", days(31));
    expect((await settle({ store: other.store }, PAYPAL, again.fetcher, wrong.payment, days(31))).kind).toBe("pending");
  });

  it("an add-on too", async () => {
    const { store, user, client, app, license } = await ada();
    const stripe = fakeStripeBilling();
    const check = { ok: true as const, coupon: { ...HALF, addons: [ADDON.id] } as Coupon, fullCents: 1000, discountCents: 500, amountCents: 500 };
    const offer = { charged: { cents: 500, currency: "USD" as const }, shown: { cents: 500, currency: "USD" as const } };
    const start = (billing: "1" | "once") =>
      startAddonPayment({ store, account: STRIPE, fetcher: stripe.fetcher, now: NOW, client, app, license, user, addon: ADDON, billing, renews: null, offer, coupon: check, billingDetails: BILLING, ip: "203.0.113.5", callbackUrls: (t: string) => ({ returnUrl: `https://yallapp.test/${t}`, webhookUrl: null }) } as never);
    await start("1");
    const session = stripe.sessions.get("cs_1")!.form;
    expect([session.get("mode"), session.get("line_items[0][price_data][unit_amount]"), stripe.coupons.get(session.get("discounts[0][coupon]")!)?.get("amount_off")]).toEqual(["subscription", "1000", "500"]);
    // One-time: the lowered price itself, with nothing after it.
    await start("once");
    const once = stripe.sessions.get("cs_2")!.form;
    expect([once.get("mode"), once.get("line_items[0][price_data][unit_amount]"), once.get("discounts[0][coupon]")]).toEqual(["payment", "500", null]);
  });

  it("the client is told 7 days before the first full charge of a short period, once, and not before the later ones", async () => {
    const { store, user, client, app } = await ada();
    const stripe = fakeStripeBilling();
    const { payment } = await startPaying({ store, user, client }, STRIPE, stripe.fetcher, { appId: app.id, ...(await half(store, client)) });
    stripe.pay();
    await settle({ store }, STRIPE, stripe.fetcher, payment);
    const [own] = await store.listYallappSubscriptions({ clientId: client.id, limit: 5 });
    const mailed: string[] = [];
    const remind = (now: Date) => remindRenewalsSoon({ store, now, baseUrl: "https://yallapp.test", mail: async (s) => void mailed.push(s.id) });
    await remind(days(20));
    expect(mailed).toEqual([]);
    await remind(days(26));
    await remind(days(27));
    expect(mailed).toEqual([own!.id]);
    const [notice] = await store.listOwnerNotices({ clientId: client.id, open: true, limit: 5 });
    expect(notice).toMatchObject({ kind: "renewal_soon", linkUrl: `https://yallapp.test/dashboard/open?app=${app.id}&to=subscription` });
    expect(notice!.body).toContain("$20 will be charged through Stripe");
    // Saved in English, read in the client's language.
    for (const lang of ["ar", "tr"] as const) {
      const said = knownTranslator(lang);
      for (const english of [notice!.title, notice!.body, notice!.linkLabel!]) expect(said(english), english).not.toBe(english);
      expect(said(notice!.body)).toContain("$20");
      expect(said(notice!.body)).toContain("Stripe");
    }
    // The month after it costs what the last one did.
    await store.updateYallappSubscription(own!.id, { currentPeriodEnd: days(62) });
    await remind(days(57));
    expect(mailed).toHaveLength(1);
  });

  it("paid before the account's first app: told by email alone, once", async () => {
    const { store, user, client } = await setupClient({ activate: false });
    await store.createCoupon(HALF);
    await saveAccounts(store);
    const stripe = fakeStripeBilling();
    const { payment } = await startPaying({ store, user, client }, STRIPE, stripe.fetcher, { appId: null, ...(await half(store, client)) });
    stripe.pay();
    await settle({ store }, STRIPE, stripe.fetcher, payment);
    const [own] = await store.listYallappSubscriptions({ clientId: client.id, limit: 5 });
    expect(own).toMatchObject({ appId: null, amountCents: 2000 });
    const remind = (now: Date) => remindRenewalsSoon({ store, now, baseUrl: "https://yallapp.test", mail: (s) => sendRenewalSoonMail(store, s) });
    expect(await remind(days(23))).toEqual({ reminded: 0 });
    for (const day of [25, 25.1, 26, 27, 29, 30]) await remind(days(day));
    expect(mails.map((m) => [m.key, m.to])).toEqual([["renewal_soon", user.email]]);
    expect(mails[0]!.values).toMatchObject({ app_name: "Yallapp", amount: "$20", provider: "Stripe" });
    expect(await store.listOwnerNotices({ clientId: client.id, limit: 5 })).toEqual([]);
  });

  describe("the notice of a charge to come", () => {
    async function told() {
      const made = await ada();
      const { store, user, client, app } = made;
      const stripe = fakeStripeBilling();
      const { payment } = await startPaying({ store, user, client }, STRIPE, stripe.fetcher, { appId: app.id, ...(await half(store, client)) });
      stripe.pay();
      await settle({ store }, STRIPE, stripe.fetcher, payment);
      await remindRenewalsSoon({ store, now: days(26), baseUrl: "https://yallapp.test", mail: async () => undefined });
      // Another notice of the app, which has nothing to do with it.
      await store.createOwnerNotice({ clientId: client.id, appId: app.id, kind: "app_users", dedupeKey: "app_users:1", title: "x", body: "x", linkUrl: null, linkLabel: null, tone: "info", createdAt: days(26), emailedAt: null, dismissedAt: null, resolvedAt: null } as never);
      const [own] = await store.listYallappSubscriptions({ clientId: client.id, limit: 5 });
      const open = async () => (await store.listOwnerNotices({ clientId: client.id, open: true, limit: 5 })).map((n) => n.kind).sort();
      expect(await open()).toEqual(["app_users", "renewal_soon"]);
      return { ...made, stripe, own: own!, open };
    }
    const event = (type: string, object: Record<string, unknown>) => new TextEncoder().encode(JSON.stringify({ id: "evt_1", object: "event", type, data: { object } }));
    const heard = (store: MemoryStore, stripe: ReturnType<typeof fakeStripeBilling>, now: Date, body: Uint8Array) =>
      handleYallappStripeWebhook(webhookDeps(store, STRIPE, stripe.fetcher, { now }), body, stripeSignatureHeader(body, WHSEC, Math.floor(now.getTime() / 1000)));

    it("goes once the client cancels", async () => {
      const { store, stripe, own, open } = await told();
      await stopRenewals({ store, now: days(27), encryptionKey: KEY, fetcher: stripe.fetcher }, [own], "asked by the client");
      expect(await open()).toEqual(["app_users"]);
    });

    it("stays while Stripe hasn't stopped it", async () => {
      const { store, stripe, own, open } = await told();
      vi.spyOn(console, "error").mockImplementation(() => undefined);
      stripe.state.down = true;
      await stopRenewals({ store, now: days(27), encryptionKey: KEY, fetcher: stripe.fetcher }, [own], "asked by the client");
      expect(await open()).toEqual(["app_users", "renewal_soon"]);
    });

    it("goes when it's cancelled on Stripe's own page", async () => {
      const { store, stripe, open } = await told();
      stripe.state.subscription.cancel_at_period_end = true;
      expect((await heard(store, stripe, days(27), event("customer.subscription.updated", { id: "sub_1", object: "subscription" }))).status).toBe(200);
      expect(await open()).toEqual(["app_users"]);
    });

    it("goes when it's charged, and when it couldn't be", async () => {
      const charged = await told();
      charged.stripe.renew("in_2", PERIOD_END + 31 * 86_400);
      await heard(charged.store, charged.stripe, days(31), event("invoice.paid", { id: "in_2", object: "invoice" }));
      expect(await charged.open()).toEqual(["app_users"]);
      const failed = await told();
      failed.stripe.renew("in_2", PERIOD_END + 31 * 86_400, { status: "open" });
      failed.stripe.state.subscription.status = "past_due";
      await heard(failed.store, failed.stripe, days(31), event("invoice.payment_failed", { id: "in_2", object: "invoice" }));
      expect(await failed.open()).not.toContain("renewal_soon");
    });
  });

  it("one paid in full is only told of a year or more, as before", async () => {
    const { store, user, client, app } = await ada();
    const stripe = fakeStripeBilling();
    const { payment } = await startPaying({ store, user, client }, STRIPE, stripe.fetcher, { appId: app.id });
    stripe.pay();
    await settle({ store }, STRIPE, stripe.fetcher, payment);
    const mail = vi.fn();
    await remindRenewalsSoon({ store, now: days(26), baseUrl: "https://yallapp.test", mail });
    expect(mail).not.toHaveBeenCalled();
  });
});

describe("298 the cancellation's email, and where the emails lead", () => {
  it("says what is cancelled, that nothing more is charged, and until when it runs", async () => {
    const { store, app, mine } = await ada();
    await sendSubscriptionCancelledMail(store, mine(), days(23));
    expect(mails).toHaveLength(1);
    expect(mails[0]).toMatchObject({ key: "subscription_cancelled", values: { item: "The Growth plan", provider: "Stripe", until_line: "It runs until 4 Nov 2026.\n\n" } });
    expect(mails[0]!.values.plan_url).toContain(`/dashboard/open?app=${app.id}&to=subscription`);
    await sendSubscriptionCancelledMail(store, mine(), null);
    await sendSubscriptionCancelledMail(store, mine(), LIFETIME_END);
    expect(mails.slice(1).map((m) => m.values.until_line)).toEqual(["", ""]);
    // An account that is gone gets none.
    await sendSubscriptionCancelledMail(store, mine({ clientId: "gone" }), days(23));
    expect(mails).toHaveLength(3);
  });

  it("a plan's emails open the top of the Plan page, an add-on's its list", () => {
    expect(renewalsUrl("https://yallapp.test/", "a1", "plan")).toBe("https://yallapp.test/dashboard/open?app=a1&to=subscription");
    expect(renewalsUrl("https://yallapp.test", "a1", "addon")).toBe("https://yallapp.test/dashboard/open?app=a1&to=renewals");
  });

  it("stopping asks Stripe for the end of the period, and is told apart from bringing back", async () => {
    const { store, mine } = await ada();
    const stripe = fakeStripeBilling();
    stripe.startedBefore();
    const own = mine({ cancelAtPeriodEnd: false });
    await store.createYallappSubscription(own);
    await stopRenewing(renewalDeps(store, STRIPE, stripe.fetcher), own);
    expect([stripe.stops(), stripe.resumes()]).toEqual([["POST sub_1"], []]);
  });
});
