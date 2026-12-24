import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { addonWithFreeCoupon } from "@/lib/addons/free";
import { startAddonPayment } from "@/lib/addons/payment";
import type { AddonDef } from "@/lib/addons/types";
import { agencyBalance, payPlanFromBalance } from "@/lib/agencies/billing";
import { ledgerEntry, topUpPayment } from "@/lib/agencies/ledger";
import { payExtraFromBalance } from "@/lib/agencies/sales";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { recordBankTransfer } from "@/lib/billing/bank-transfer";
import { findCoupon } from "@/lib/billing/coupons";
import { activateWithFreeCoupon } from "@/lib/billing/plan-payment";
import { renewalDelivery } from "@/lib/billing/subscription-env";
import { stripeInvoicePaid } from "@/lib/billing/subscriptions";
import { deliveryDue, finishUndelivered, type UndeliveredDeps } from "@/lib/billing/undelivered";
import { sha256Hex } from "@/lib/crypto/tokens";
import type { MemoryStore } from "@/lib/data/memory";
import type { AgencySale, App, PlanPayment } from "@/lib/data/types";
import type { EmailTemplateKey } from "@/lib/email/templates";
import { startStoragePayment } from "@/lib/media/packs";
import { settlePlanPayment, settlePlanRecord, type Settled } from "@/lib/payments/settle";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { startYallaPayment } from "@/lib/yalla/payment";
import { days, KEY, licenseOf, NOW, setupClient } from "./helpers";
import { BILLING, fakePaypalBilling, fakeStripeBilling, OFFER, PAYPAL, PERIOD_END, PLANS, renewalDeps, saveAccounts, settle, startPaying, STRIPE } from "./phase291-fakes";

/**
 * 291.12 A payment taken whose delivery stopped half way, finished by the
 * frequent job (lib/billing/undelivered.ts) through the server's own settle
 * function: what was bought is given once and its email goes out once, also
 * without the gateway's account, without the subscription's row, and when two
 * triggers come together.
 */

const sent = vi.hoisted(() => [] as { key: string; to: string; line?: string }[]);
const pushed = vi.hoisted(() => [] as string[]);
vi.mock("@/lib/email/send", async (original) => ({
  ...(await original<typeof import("@/lib/email/send")>()),
  sendTemplate: async (key: EmailTemplateKey, to: string, values: { payment_line?: string }) => {
    sent.push({ key, to, line: values.payment_line?.split("\n")[0]!.replace(/\s/g, " ") });
    return { subject: "", text: "", html: "" };
  },
}));
vi.mock("@/lib/owner/push", async (original) => ({
  ...(await original<typeof import("@/lib/owner/push")>()),
  pushPlanPayment: async (_deps: unknown, _clientId: string, _app: unknown, amount: string) => void pushed.push(amount),
}));
vi.mock("@/lib/license/refresh-soon", () => ({ refreshSitesSoon: () => undefined, refreshPlanSitesSoon: () => undefined }));

const MINUTE = 60_000;
const after = (minutes: number, from = NOW) => new Date(from.getTime() + minutes * MINUTE);
/** The emails a client got for what they paid (the team's and the contract's aren't of interest here). */
const paidMails = () => sent.filter((m) => m.to === "ada@academy.test").map((m) => m.key);

const server = globalThis as unknown as { __yallappStore?: Promise<MemoryStore> };
let logged: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  vi.stubEnv("ENCRYPTION_KEY", "07".repeat(32));
  clearPlatformSettingsCache();
  sent.length = 0;
  pushed.length = 0;
  logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  delete server.__yallappStore;
});

/** The server's clock, which its settle function reads itself. */
const at = (now: Date) => vi.useFakeTimers({ now, toFake: ["Date"] });

/** The next call of a store's method fails, as when the server stops there; the ones after it work. */
function failOnce(store: MemoryStore, method: keyof MemoryStore) {
  const target = store as unknown as Record<string, unknown>;
  target[method] = async () => {
    delete target[method];
    throw new Error(`The server stopped at ${method}`);
  };
}

/** A client with an app on Growth (or a new account with nothing yet), and Stripe behind the server's calls. */
async function shop(options: { accounts?: boolean; activate?: boolean } = {}) {
  const setup = await setupClient({ plan: "growth", activeUntil: days(30), activate: options.activate });
  const { store, client } = setup;
  if (options.accounts !== false) await saveAccounts(store);
  const app: App = { ...newApp(client.id, "https://academy.test", NOW), appName: "Ada Academy" };
  await store.createApp(app);
  const stripe = fakeStripeBilling();
  vi.stubGlobal("fetch", stripe.fetcher);
  server.__yallappStore = Promise.resolve(store);
  return { ...setup, app, stripe };
}

type Shop = Awaited<ReturnType<typeof shop>>;

/** The client pays an hour after our team activated the account. */
const PAID = after(60);
/** The month paid for, after the 30 days the app had. */
const NEXT_MONTH = "2026-12-11T23:59:59.999Z";

const paymentOf = async (store: MemoryStore, id: string): Promise<PlanPayment> => (await store.listPlanPayments({ id, deleted: "with", limit: 1 }))[0]!;
const endOf = async (store: MemoryStore, clientId: string) => (await licenseOf(store, clientId))!.expiresAt.toISOString();

/** The frequent job's part, as its route calls it. */
function run(store: MemoryStore, now: Date, over: Partial<UndeliveredDeps> = {}) {
  at(now);
  return finishUndelivered({ store, now, renewal: renewalDelivery(store, now), ...over });
}

const NOTHING = { tried: 0, delivered: 0, failed: 0 };
const ONE = { tried: 1, delivered: 1, failed: 0 };

/** The first month paid through Stripe, the server stopping at this step of its delivery. */
async function halfPaidPlan(s: Shop, step: keyof MemoryStore = "giveLicenseTime") {
  const { payment } = await startPaying(s, STRIPE, s.stripe.fetcher, { now: PAID, appId: s.app.id });
  s.stripe.pay();
  failOnce(s.store, step);
  expect(await settle(s, STRIPE, s.stripe.fetcher, payment, PAID)).toEqual({ kind: "pending" });
  const left = await paymentOf(s.store, payment.id);
  expect(left).toMatchObject({ status: "paid", undeliveredSince: PAID });
  return left;
}

/** The first month paid and given, then a renewal the server stopped at this step of. */
async function halfRenewedPlan(s: Shop, step: keyof MemoryStore = "giveLicenseTime") {
  const { payment } = await startPaying(s, STRIPE, s.stripe.fetcher, { now: PAID, appId: s.app.id });
  s.stripe.pay();
  await settle(s, STRIPE, s.stripe.fetcher, payment, PAID);
  const subscription = (await s.store.getYallappSubscriptionByRef("stripe", "sub_1"))!;
  // Its first charge was declined, and a later one went through.
  await s.store.updateYallappSubscription(subscription.id, { status: "past_due", failedAt: days(31), payUrl: "https://invoice.stripe.test/in_2" });
  s.stripe.renew("in_2", PERIOD_END + 31 * 86_400);
  failOnce(s.store, step);
  await expect(stripeInvoicePaid(renewalDeps(s.store, STRIPE, s.stripe.fetcher, { now: days(32) }), "in_2")).rejects.toThrow("The server stopped");
  const [left] = await s.store.listUndeliveredPlanPayments({ paidAfter: PAID, startedBefore: days(33), limit: 10 });
  expect(left).toMatchObject({ renewalOf: subscription.id, status: "paid", undeliveredSince: days(32) });
  return { subscription, renewal: left! };
}

/** The token of the address Stripe sends the client back to. */
const tokenOf = (s: Shop) => new URL(s.stripe.sessions.get("cs_1")!.form.get("success_url")!).pathname.split("/").at(-1)!;

const PAGES: AddonDef = { id: "pages-10", kind: "quantity", icon: "note_add", en: { name: "+10 pages", description: "Ten more pages" }, limit: "pages", amount: 10, prices: { "1": { on: true, egpCents: 30000, usdCents: 2000 } }, rule: { family: "both", belowTop: false, plans: null }, repeatable: true, active: true, order: 0 };

/** Something bought beside the plan, paid on Stripe's page and stopped half way. */
async function halfPaidExtra(s: Shop, kind: "addon" | "storage" | "yalla", step: keyof MemoryStore) {
  let token = "";
  const callbackUrls = (t: string) => {
    token = t;
    return { returnUrl: `https://yallapp.test/api/pay/plan/${t}`, webhookUrl: null };
  };
  const shared = { store: s.store, account: STRIPE, fetcher: s.stripe.fetcher, now: PAID, client: s.client, app: s.app, user: s.user, ip: "203.0.113.5", callbackUrls };
  if (kind === "yalla") await startYallaPayment({ ...shared, paid: { item: "bundle", listUsdCents: 2000, discountPercent: 0 }, offer: OFFER, billingDetails: BILLING });
  else if (kind === "addon") await startAddonPayment({ ...shared, license: { plan: "growth" }, addon: PAGES, billing: "1", renews: null, offer: OFFER, billingDetails: BILLING });
  else await startStoragePayment({ ...shared, license: (await licenseOf(s.store, s.client.id))!, offer: { id: "plus25", gb: 25, price: { egpCents: 25000, usdCents: 500 } }, view: { display: "USD", egpPerUsd: 50 }, billing: BILLING });
  const payment = (await s.store.getPlanPaymentByToken(sha256Hex(token)))!;
  s.stripe.pay();
  failOnce(s.store, step);
  expect(await settle(s, STRIPE, s.stripe.fetcher, payment, PAID)).toEqual({ kind: "pending" });
  return payment;
}

describe("291.12 the frequent job finishes what was paid and not given", () => {
  // Stopped before the plan was added, after it, before the subscription that renews it was kept, and just before the mark was cleared.
  for (const step of ["giveLicenseTime", "updateClient", "createYallappSubscription", "finishPlanDelivery"] as const) {
    it(`a plan, stopped at ${step}: added once, one email`, async () => {
      const s = await shop();
      const payment = await halfPaidPlan(s, step);
      expect(paidMails()).toEqual([]);

      expect(await run(s.store, after(6, PAID))).toEqual(ONE);
      expect(await endOf(s.store, s.client.id)).toBe(NEXT_MONTH);
      expect(await s.store.getYallappSubscriptionByRef("stripe", "sub_1")).toMatchObject({ status: "active", firstPaymentId: payment.id, appId: s.app.id });
      expect((await paymentOf(s.store, payment.id)).undeliveredSince).toBeNull();
      expect(paidMails()).toEqual(["plan_renewed"]);

      expect(await run(s.store, after(12, PAID))).toEqual(NOTHING);
      expect(await endOf(s.store, s.client.id)).toBe(NEXT_MONTH);
      expect(paidMails()).toHaveLength(1);
    });
  }

  for (const step of ["giveLicenseTime", "updateClient"] as const) {
    it(`a new account's first plan, stopped at ${step}: activated once, with the email that welcomes it`, async () => {
      const s = await shop({ activate: false });
      await halfPaidPlan(s, step);
      expect(await run(s.store, after(6, PAID))).toEqual(ONE);
      expect(await run(s.store, after(12, PAID))).toEqual(NOTHING);
      expect(await s.store.listLicensesByClient(s.client.id)).toHaveLength(1);
      expect((await s.store.getClientById(s.client.id))!.status).toBe("active");
      expect(paidMails()).toEqual(["account_activated"]);
    });
  }

  for (const step of ["giveLicenseTime", "updateClient", "updateYallappSubscription", "finishPlanDelivery"] as const) {
    it(`a renewal, stopped at ${step}: added once, one email, and it renews again`, async () => {
      const s = await shop();
      const { subscription, renewal } = await halfRenewedPlan(s, step);

      expect(await run(s.store, after(6, days(32)))).toEqual(ONE);
      expect(await endOf(s.store, s.client.id)).toBe("2027-01-11T23:59:59.999Z");
      expect(await s.store.getYallappSubscription(subscription.id)).toMatchObject({ status: "active", failedAt: null, payUrl: null });
      expect((await paymentOf(s.store, renewal.id)).undeliveredSince).toBeNull();
      expect(paidMails()).toEqual(["plan_renewed"]);

      expect(await run(s.store, after(12, days(32)))).toEqual(NOTHING);
      expect(await stripeInvoicePaid(renewalDeps(s.store, STRIPE, s.stripe.fetcher, { now: after(20, days(32)) }), "in_2")).toBe("already");
      expect(await endOf(s.store, s.client.id)).toBe("2027-01-11T23:59:59.999Z");
      expect(paidMails()).toHaveLength(1);
    });
  }

  for (const step of ["giveAddonTime", "createYallappSubscription", "finishPlanDelivery"] as const) {
    it(`an add-on, stopped at ${step}: one add-on, one email`, async () => {
      const s = await shop();
      const payment = await halfPaidExtra(s, "addon", step);
      expect(await run(s.store, after(6, PAID))).toEqual(ONE);
      expect(await run(s.store, after(12, PAID))).toEqual(NOTHING);
      const addons = await s.store.listAppAddons({ appId: s.app.id });
      expect(addons).toMatchObject([{ addonId: "pages-10", amount: 10, status: "active", paymentId: payment.id }]);
      expect(await s.store.getYallappSubscriptionByRef("stripe", "sub_1")).toMatchObject({ purpose: "addon", appAddonId: addons[0]!.id });
      expect(paidMails()).toEqual(["addon_added"]);
    });
  }

  for (const step of ["giveStoragePacks", "finishPlanDelivery"] as const) {
    it(`storage, stopped at ${step}: one pack, one email`, async () => {
      const s = await shop();
      const payment = await halfPaidExtra(s, "storage", step);
      expect(await run(s.store, after(6, PAID))).toEqual(ONE);
      expect(await run(s.store, after(12, PAID))).toEqual(NOTHING);
      expect(await s.store.listStoragePacks(s.app.id)).toMatchObject([{ gb: 25, paymentId: payment.id }]);
      expect(paidMails()).toEqual(["storage_pack_added"]);
    });
  }

  for (const step of ["giveYallaTime", "finishPlanDelivery"] as const) {
    it(`Yalla LMS and the theme, stopped at ${step}: a year of each, one email`, async () => {
      const s = await shop();
      const payment = await halfPaidExtra(s, "yalla", step);
      expect(await run(s.store, after(6, PAID))).toEqual(ONE);
      expect(await run(s.store, after(12, PAID))).toEqual(NOTHING);
      const year = { activeUntil: expect.any(Date), lastPaymentId: payment.id };
      const owned = await s.store.listYallaEntitlements({ clientId: s.client.id });
      expect(owned).toMatchObject([{ product: "yalla_lms", ...year }, { product: "yalla_theme", ...year }]);
      expect(owned.map((e) => e.activeUntil.toISOString().slice(0, 10))).toEqual(["2027-10-12", "2027-10-12"]);
      expect(paidMails()).toEqual(["yalla_bought"]);
    });
  }

  it("a plan by PayPal: added once, and the subscription that renews it kept", async () => {
    const s = await shop();
    const paypal = fakePaypalBilling();
    vi.stubGlobal("fetch", paypal.fetcher);
    const { payment } = await startPaying(s, PAYPAL, paypal.fetcher, { now: PAID, appId: s.app.id });
    paypal.approve(PAID);
    failOnce(s.store, "createYallappSubscription");
    expect(await settle(s, PAYPAL, paypal.fetcher, payment, PAID)).toEqual({ kind: "pending" });
    expect(await run(s.store, after(6, PAID))).toEqual(ONE);
    expect(await run(s.store, after(12, PAID))).toEqual(NOTHING);
    expect(await endOf(s.store, s.client.id)).toBe(NEXT_MONTH);
    expect(await s.store.getYallappSubscriptionByRef("paypal", "I-SUB1")).toMatchObject({ status: "active", firstPaymentId: payment.id });
    expect(paidMails()).toEqual(["plan_renewed"]);
  });

  it("an agency's top-up: its balance once, and the agency isn't emailed for it, as when it's paid", async () => {
    const s = await shop();
    const agency = (await s.store.createAgency({ clientId: s.client.id, name: "Nile Studio", status: "active", tier: "tier_2", discountBp: null, noContact: false }, NOW))!;
    const { payment } = topUpPayment({ agency, amountCents: 500_000, provider: "iyzico", now: NOW });
    await s.store.createPlanPayment({ ...payment, providerRef: "iyzico-token" });
    await s.store.payPlanPayment(payment.id, "12345", PAID);
    expect(await run(s.store, after(6, PAID))).toEqual(ONE);
    expect(await run(s.store, after(12, PAID))).toEqual(NOTHING);
    expect(await agencyBalance(s.store, agency.id)).toBe(500_000);
    expect(paidMails()).toEqual([]);
  });

  it("two runs at once give it once", async () => {
    const s = await shop();
    await halfPaidPlan(s);
    const reports = await Promise.all([run(s.store, after(6, PAID)), run(s.store, after(6, PAID))]);
    expect(reports.map((r) => r.delivered).sort()).toEqual([0, 1]);
    expect(reports.map((r) => r.failed)).toEqual([0, 0]);
    expect(await endOf(s.store, s.client.id)).toBe(NEXT_MONTH);
    expect(paidMails()).toEqual(["plan_renewed"]);
  });

  it("two runs at once give a renewal once", async () => {
    const s = await shop();
    await halfRenewedPlan(s);
    const reports = await Promise.all([run(s.store, after(6, days(32))), run(s.store, after(6, days(32)))]);
    expect(reports.map((r) => r.delivered).sort()).toEqual([0, 1]);
    expect(await endOf(s.store, s.client.id)).toBe("2027-01-11T23:59:59.999Z");
    expect(paidMails()).toEqual(["plan_renewed"]);
  });

  it("one given meanwhile by another trigger is left alone", async () => {
    const s = await shop();
    await halfPaidPlan(s);
    // The job read its list, then the client came back before the job got to this payment.
    const report = await run(s.store, after(6, PAID), {
      settle: async (store, payment, trigger) => {
        expect(await settlePlanPayment(tokenOf(s), { provider: "stripe" })).toMatchObject({ status: "paid", path: "/dashboard/license?payment=paid" });
        return settlePlanRecord(store, payment, trigger);
      },
    });
    expect(report).toEqual({ tried: 1, delivered: 0, failed: 0 });
    expect(await endOf(s.store, s.client.id)).toBe(NEXT_MONTH);
    expect(paidMails()).toEqual(["plan_renewed"]);
  });
});

/** The agency the shop's client is with, its balance able to pay. */
async function withAgency(s: Shop) {
  const { user, client: account } = await registerClient(s.store, { name: "Nile Studio", email: "boss@studio.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
  const agency = (await s.store.createAgency({ clientId: account.id, name: "Nile Studio", status: "active", tier: "tier_2", discountBp: null, noContact: false }, NOW))!;
  await s.store.updateClient(s.client.id, { agencyId: agency.id }, NOW);
  await s.store.setPlatformSetting("agencyBilling", { perApp: true, balance: true }, "team@yallapp.test", NOW);
  await s.store.setPlatformSetting("addons", { addons: [PAGES] } as never, "team@yallapp.test", NOW);
  clearPlatformSettingsCache();
  await s.store.addAgencyLedgerEntry(ledgerEntry({ agencyId: agency.id, kind: "topup", amountCents: 1_000_000, note: "Bank transfer", createdBy: null, createdAt: NOW }));
  const sale = (kind: "plan" | "addon"): AgencySale => ({
    id: "sale-1", agencyId: agency.id, clientId: s.client.id, appId: s.app.id, kind, plan: kind === "plan" ? "growth" : null, item: kind === "plan" ? null : PAGES.id, period: "1", renews: null, amountCents: 5000, currency: "USD",
    method: "bank", status: "paid", tokenHash: null, providerRef: null, paymentId: "TR-1", confirmedBy: "boss@studio.test", planPaymentId: null, createdAt: NOW, paidAt: NOW, startedAt: null,
  });
  return { agency, actor: user.email, sale };
}

/** A coupon that takes the whole price of the plan, or of the add-on. */
async function freeCoupon(s: Shop, addon?: AddonDef) {
  await s.store.createCoupon({ id: "coupon-1", code: "ONUS", note: "", discount: { kind: "percent", percent: 100 }, plans: null, periods: null, addons: [PAGES.id], validFrom: null, validUntil: null, maxRedemptions: null, maxPerClient: 1, firstPaymentOnly: false, active: true, createdAt: NOW, updatedAt: NOW, createdBy: "team@yallapp.test" });
  const check = await findCoupon(s.store, { code: "ONUS", plan: PLANS.growth, ...(addon ? { target: { kind: "addon", id: addon.id, name: addon.en.name, boughtBefore: false } } : {}), charged: OFFER.charged, client: s.client, now: PAID });
  if (!check.ok) throw new Error(check.error);
  return check;
}

/** Each way a payment is recorded as paid with no gateway to ask: the answer its page or our team gets, null for what it couldn't give. */
const RECORDED = {
  "a coupon for a plan's whole price": {
    gives: "plan",
    record: async (s: Shop) => activateWithFreeCoupon({ ...recording(s), app: s.app, plan: PLANS.growth, period: "1", coupon: await freeCoupon(s), charged: OFFER.charged }),
    told: { key: "plan_renewed", line: "Paid with a coupon: no card payment." },
  },
  "a bank transfer": {
    gives: "plan",
    record: async (s: Shop) => (await recordBankTransfer(recording(s), { client: s.client, app: s.app, plan: "growth", months: 1, amountCents: 100_000, currency: "EGP", reference: "FT26", recordedBy: "team@yallapp.test" })).outcome,
    told: { key: "plan_renewed", line: "Paid: EGP 1,000 by bank transfer to Yallapp." },
  },
  "a coupon for an add-on's whole price": {
    gives: "addon",
    record: async (s: Shop) => addonWithFreeCoupon({ ...recording(s), app: s.app, license: { plan: "growth" }, addon: PAGES, billing: "1", renews: null, coupon: await freeCoupon(s, PAGES), currency: "USD" }),
    told: { key: "addon_added", line: "Paid with a coupon: no card payment." },
  },
  "an agency's balance, for its client's plan": {
    gives: "plan",
    record: async (s: Shop) => {
      const { agency, actor, sale } = await withAgency(s);
      await s.store.createAgencySale(sale("plan"));
      const client = (await s.store.getClientById(s.client.id))!;
      const paid = await payPlanFromBalance({ ...recording(s), agency, client, app: s.app, plan: PLANS.growth, period: "1", actor });
      if (!paid.ok) throw new Error(paid.refusal);
      return paid.activeUntil;
    },
    told: null,
  },
  "an agency's balance, for its client's add-on": {
    gives: "addon",
    record: async (s: Shop) => {
      const { agency, actor, sale } = await withAgency(s);
      await s.store.createAgencySale(sale("addon"));
      const client = (await s.store.getClientById(s.client.id))!;
      const paid = await payExtraFromBalance({ ...recording(s), agency, client, app: s.app, sale: sale("addon"), actor });
      if (!paid.ok) throw new Error(paid.refusal);
      return null;
    },
    told: null,
  },
} as const;

const recording = (s: Shop) => ({ store: s.store, client: s.client, encryptionKey: KEY, now: PAID });

describe.each(Object.entries(RECORDED))("291.12 paid with no gateway to ask: %s", (_name, way) => {
  for (const step of [way.gives === "plan" ? "giveLicenseTime" : "giveAddonTime", "finishPlanDelivery"] as const) {
    it(`stopped at ${step}: given once by the job, and told as it is when it's given at once`, async () => {
      const s = await shop();
      failOnce(s.store, step);
      expect(await way.record(s)).toBeNull();
      const [left] = await s.store.listUndeliveredPlanPayments({ paidAfter: NOW, startedBefore: after(1, PAID), limit: 5 });
      expect(left).toMatchObject({ status: "paid", undeliveredSince: PAID });
      expect(left!.paymentProvider ?? null).toBeNull();
      const lines = await Promise.all((await s.store.listAgencies()).map((a) => s.store.listAgencyLedger(a.id, 10)));

      expect(await run(s.store, after(6, PAID))).toEqual(ONE);
      expect(await run(s.store, after(12, PAID))).toEqual(NOTHING);
      expect(await paymentOf(s.store, left!.id)).toMatchObject({ status: "paid", undeliveredSince: null });
      expect(await endOf(s.store, s.client.id)).toBe(way.gives === "plan" ? NEXT_MONTH : days(30).toISOString());
      expect((await s.store.listAppAddons({ appId: s.app.id })).map((a) => a.paymentId)).toEqual(way.gives === "plan" ? [] : [left!.id]);
      // Recorded once: no second payment, coupon use or line of the balance, and no gateway asked.
      expect(await s.store.listPlanPayments({ clientId: s.client.id, limit: 10 })).toHaveLength(1);
      expect(await Promise.all((await s.store.listAgencies()).map((a) => s.store.listAgencyLedger(a.id, 10)))).toEqual(lines);
      expect(s.stripe.calls).toEqual([]);
      const sale = await s.store.getAgencySale("sale-1");
      if (sale) expect(sale.planPaymentId).toBe(left!.id);
      expect(sent.filter((m) => m.to === "ada@academy.test").map(({ key, line }) => ({ key, line }))).toEqual(way.told ? [way.told] : []);
      expect(pushed).toEqual(way.told?.key === "addon_added" ? ["$0"] : []);
    });
  }
});

describe("291.12 what the job finds isn't what it was", () => {
  it("the gateway's account taken out of the settings: what was paid is given all the same, with its email", async () => {
    const s = await shop({ accounts: false });
    const payment = await halfPaidPlan(s);
    const asked = s.stripe.calls.length;
    expect(await run(s.store, after(6, PAID))).toEqual(ONE);
    expect(await endOf(s.store, s.client.id)).toBe(NEXT_MONTH);
    expect((await paymentOf(s.store, payment.id)).undeliveredSince).toBeNull();
    expect(paidMails()).toEqual(["plan_renewed"]);
    // Nobody is there to ask about it.
    expect(s.stripe.calls).toHaveLength(asked);
  });

  it("without that account, one not paid yet fails as before, and so does a webhook nobody can check", async () => {
    const s = await shop({ accounts: false });
    const { payment } = await startPaying(s, STRIPE, s.stripe.fetcher, { now: PAID, appId: s.app.id });
    s.stripe.pay();
    at(after(6, PAID));
    expect(await settlePlanRecord(s.store, payment, { provider: "stripe" })).toEqual({ status: "failed", path: "/dashboard/license?payment=failed" });
    expect((await paymentOf(s.store, payment.id)).status).toBe("pending");

    await s.store.payPlanPayment(payment.id, "sub_1", PAID);
    const paid = await paymentOf(s.store, payment.id);
    expect(await settlePlanRecord(s.store, paid, { provider: "stripe", verify: () => true })).toMatchObject({ status: "failed" });
    expect(await paymentOf(s.store, payment.id)).toMatchObject({ status: "paid", undeliveredSince: PAID });
    expect(await endOf(s.store, s.client.id)).toBe(days(30).toISOString());
    expect(paidMails()).toEqual([]);
  });

  it("an agency's payment of its client's plan: given, the sale waiting for it starts, and the client isn't told what the agency paid", async () => {
    const s = await shop({ accounts: false });
    const { payment } = await startPaying(s, STRIPE, s.stripe.fetcher, { now: PAID, appId: s.app.id });
    const agencyId = "agency-1";
    await s.store.createPlanPayment({ ...payment, agencyId });
    await s.store.payPlanPayment(payment.id, "pi_1", PAID);
    await s.store.createAgencySale({
      id: "sale-1", agencyId, clientId: s.client.id, appId: s.app.id, kind: "plan", plan: "growth", item: null, period: "1", renews: null, amountCents: 5000, currency: "USD",
      method: "bank", status: "paid", tokenHash: null, providerRef: null, paymentId: "TR-1", confirmedBy: "boss@studio.test", planPaymentId: null, createdAt: NOW, paidAt: NOW, startedAt: null,
    });
    expect(await run(s.store, after(6, PAID))).toEqual(ONE);
    expect(await endOf(s.store, s.client.id)).toBe(NEXT_MONTH);
    expect(await s.store.getAgencySale("sale-1")).toMatchObject({ planPaymentId: payment.id, startedAt: after(6, PAID) });
    expect(paidMails()).toEqual([]);
  });

  it("the subscription's row gone: the period that was paid is given, with its email", async () => {
    const s = await shop();
    const { renewal } = await halfRenewedPlan(s);
    (s.store as unknown as { yallappSubscriptions: Map<string, unknown> }).yallappSubscriptions.clear();
    expect(await run(s.store, after(6, days(32)))).toEqual(ONE);
    expect(await run(s.store, after(12, days(32)))).toEqual(NOTHING);
    expect(await endOf(s.store, s.client.id)).toBe("2027-01-11T23:59:59.999Z");
    expect((await paymentOf(s.store, renewal.id)).undeliveredSince).toBeNull();
    expect(paidMails()).toEqual(["plan_renewed"]);
  });

  it("a subscription cancelled meanwhile: its paid period is given, and it stays cancelled", async () => {
    const s = await shop();
    const { subscription } = await halfRenewedPlan(s);
    await s.store.updateYallappSubscription(subscription.id, { status: "canceled" });
    expect(await run(s.store, after(6, days(32)))).toEqual(ONE);
    expect(await endOf(s.store, s.client.id)).toBe("2027-01-11T23:59:59.999Z");
    expect(await s.store.getYallappSubscription(subscription.id)).toMatchObject({ status: "canceled" });
  });
});

describe("291.12 one that can't be given waits, and doesn't hold the others", () => {
  /** A payment marked paid whose delivery never ended. */
  async function leftPayment(s: Shop, over: Partial<PlanPayment>, paidAt = PAID) {
    const { payment } = await startPaying(s, STRIPE, s.stripe.fetcher, { now: NOW, appId: s.app.id });
    const left = { ...payment, ...over };
    await s.store.createPlanPayment(left);
    await s.store.payPlanPayment(left.id, "sub_1", paidAt);
    return left;
  }

  it("a client that's gone, and a renewal that can't be added, are tried again later; the one after them is given now", async () => {
    const s = await shop({ accounts: false });
    const gone = await leftPayment(s, { clientId: "gone" }, PAID);
    const renewal = await leftPayment(s, { renewalOf: "sub-row", appId: "no-such-app" }, after(1, PAID));
    const good = await leftPayment(s, {}, after(2, PAID));
    expect(await run(s.store, after(10, PAID))).toEqual({ tried: 3, delivered: 1, failed: 2 });
    expect(logged).toHaveBeenCalledWith("[billing] undelivered payment", renewal.id, expect.any(String));
    expect(await endOf(s.store, s.client.id)).toBe(NEXT_MONTH);
    expect((await paymentOf(s.store, good.id)).undeliveredSince).toBeNull();
    // Each waits from this try on, still marked (our team is told of it).
    for (const id of [gone.id, renewal.id]) expect((await paymentOf(s.store, id)).undeliveredSince).toEqual(after(10, PAID));
    expect(await run(s.store, after(14, PAID))).toEqual(NOTHING);
    expect(await run(s.store, after(16, PAID))).toEqual({ tried: 2, delivered: 0, failed: 2 });
    expect(paidMails()).toEqual(["plan_renewed"]);
  });

  it("the gateway doesn't answer: the payment waits, then is given when it does", async () => {
    const s = await shop();
    const payment = await halfPaidPlan(s);
    s.stripe.state.down = true;
    expect(await run(s.store, after(6, PAID))).toEqual({ tried: 1, delivered: 0, failed: 1 });
    expect((await paymentOf(s.store, payment.id)).undeliveredSince).toEqual(after(6, PAID));
    expect(paidMails()).toEqual([]);
    s.stripe.state.down = false;
    expect(await run(s.store, after(12, PAID))).toEqual(ONE);
    expect(paidMails()).toEqual(["plan_renewed"]);
  });

  it("the wait grows with the payment's age", () => {
    const due = (paidMinutes: number, triedMinutes: number) => deliveryDue({ paidAt: after(-paidMinutes), undeliveredSince: after(-triedMinutes) }, NOW);
    const DAY = 24 * 60;
    expect([due(5, 5), due(6, 6), due(40, 6)]).toEqual([false, true, true]);
    expect([due(120, 11), due(120, 13)]).toEqual([false, true]);
    expect([due(DAY, 140), due(DAY, 150)]).toEqual([false, true]);
    expect([due(10 * DAY, 23 * 60), due(10 * DAY, 25 * 60)]).toEqual([false, true]);
    // Given already, or not paid.
    expect(deliveryDue({ paidAt: NOW, undeliveredSince: null }, days(1))).toBe(false);
    expect(deliveryDue({ paidAt: null, undeliveredSince: NOW }, days(1))).toBe(false);
  });

  it("over 14 days it's tried some tens of times, then no more", async () => {
    const s = await shop();
    await leftPayment(s, {});
    const tries: number[] = [];
    for (let minutes = 5; minutes <= 20 * 24 * 60; minutes += 5) {
      const now = after(minutes, PAID);
      const { tried } = await finishUndelivered({ store: s.store, now, renewal: { deliver: async () => Promise.reject(new Error("not a renewal")) }, settle: async () => ({ status: "pending", path: "" }) });
      if (tried) tries.push(minutes);
    }
    expect(tries[0]).toBe(10);
    expect(tries.length).toBeGreaterThan(40);
    expect(tries.length).toBeLessThan(80);
    expect(tries.at(-1)!).toBeLessThan(14 * 24 * 60);
  });

  it("at most ten in a run, and no other one once its time is used; the rest are next", async () => {
    const s = await shop();
    for (let i = 0; i < 12; i++) await leftPayment(s, { id: `left-${i}`, tokenHash: `hash-${i}` }, after(i, PAID));
    const given: string[] = [];
    let ms = 0;
    // Each payment takes two seconds.
    const settleNow: UndeliveredDeps["settle"] = async (store, payment): Promise<Settled> => {
      ms += 2000;
      given.push(payment.id);
      await store.finishPlanDelivery(payment.id);
      return { status: "paid", path: "" };
    };
    expect(await run(s.store, after(60, PAID), { settle: settleNow, clock: () => new Date(ms), budgetMs: 5000 })).toEqual({ tried: 3, delivered: 3, failed: 0 });
    // The oldest try first.
    expect(given).toEqual(["left-0", "left-1", "left-2"]);
    for (let i = 12; i < 16; i++) await leftPayment(s, { id: `left-${i}`, tokenHash: `hash-${i}` }, after(i, PAID));
    expect(await run(s.store, after(61, PAID), { settle: settleNow })).toEqual({ tried: 10, delivered: 10, failed: 0 });
    expect(await run(s.store, after(62, PAID), { settle: settleNow })).toEqual({ tried: 3, delivered: 3, failed: 0 });
    expect(new Set(given).size).toBe(16);
  });
});

describe("291.12 the client comes back while another trigger gives it", () => {
  const returned = (s: Shop) => settlePlanPayment(tokenOf(s), { provider: "stripe" });

  it("given a moment later: the page says it's done, and the email is the other trigger's", async () => {
    const s = await shop();
    const payment = await halfPaidPlan(s);
    vi.useFakeTimers({ now: after(1, PAID), toFake: ["Date", "setTimeout"] });
    const page = returned(s);
    await vi.advanceTimersByTimeAsync(900);
    await s.store.finishPlanDelivery(payment.id);
    await vi.advanceTimersByTimeAsync(400);
    expect(await page).toMatchObject({ status: "already_paid", path: "/dashboard/license?payment=paid" });
    expect(paidMails()).toEqual([]);
  });

  it("not given after a few seconds: nothing is told as done; coming back later gives it", async () => {
    const s = await shop();
    await halfPaidPlan(s);
    vi.useFakeTimers({ now: after(1, PAID), toFake: ["Date", "setTimeout"] });
    const page = returned(s);
    await vi.advanceTimersByTimeAsync(4000);
    expect(await page).toMatchObject({ status: "pending", path: "/dashboard/license?payment=pending" });

    at(after(6, PAID));
    expect(await returned(s)).toMatchObject({ status: "paid", path: "/dashboard/license?payment=paid" });
    expect(await returned(s)).toMatchObject({ status: "already_paid", path: "/dashboard/license?payment=paid" });
    expect(paidMails()).toEqual(["plan_renewed"]);
  });
});
