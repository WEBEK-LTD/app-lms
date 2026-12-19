import { beforeEach, describe, expect, it } from "vitest";
import { clientSeesPayment, ledgerEntry, payPlanFromBalance } from "@/lib/agencies/billing";
import {
  agencyAccount,
  agencyExtras,
  agencyOffersFor,
  agencyPlanOffers,
  agencyPrice,
  cancelAgencySale,
  confirmAgencyTransfer,
  linkAgencyPayment,
  payExtraFromBalance,
  readAgencyPrices,
  saleMethods,
  saleState,
  sealAgencyGateway,
  settleAgencySale,
  startAgencyPart,
  startAgencySale,
} from "@/lib/agencies/sales";
import { cleanAddon } from "@/lib/addons/catalog";
import { monthsLeft } from "@/lib/media/packs";
import { addAgencyClient } from "@/lib/agencies/service";
import { wholesaleCents } from "@/lib/agencies/tiers";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { ownPaymentAccount } from "@/lib/catalog/settings";
import { MemoryStore } from "@/lib/data/memory";
import type { Agency, AgencySales, App, Client, User } from "@/lib/data/types";
import { PLAN_INFO, planPriceOf, planSettingOf } from "@/lib/plans";
import { clearPlatformSettingsCache, getPlans } from "@/lib/settings/platform";
import { fakeStripe } from "./fake-stripe-paypal";
import { KEY, NOW, days } from "./helpers";

/** 92.6 Agencies sell plans to their clients at their own prices; the plan starts once the agency's part is paid. */

const SECRET = "sk_test_51Abcdefghijklmnop";
const STRIPE_URLS = { stripe: "https://api.stripe.test" };

describe("92.6 an agency's prices", () => {
  it("reads one price per plan and period, empty ones left out", () => {
    const plans = { ...PLAN_INFO };
    const form: Record<string, string> = { "price:pro:12": "6,000", "price:pro:1": "", "price:starter:12": "1500.50" };
    const read = readAgencyPrices((name) => form[name] ?? "", plans, [], "USD");
    expect(read).toEqual({ ok: true, prices: { pro: { "12": 600_000 }, starter: { "12": 150_050 } }, extras: {} });
    expect(readAgencyPrices((name) => (name === "price:pro:12" ? "0" : ""), plans, [], "USD")).toEqual({ ok: false, errors: { "price:pro:12": expect.any(String) } });
    expect(readAgencyPrices((name) => (name === "price:pro:12" ? "abc" : ""), plans, [], "USD").ok).toBe(false);
    // 92.6b The extras the form shows, one field each; one it doesn't show is never read.
    const extras = [{ key: "addon:setup:12" }, { key: "storage:plus25" }];
    const more: Record<string, string> = { "extra:addon:setup:12": "40", "extra:storage:plus25": "", "extra:yalla:bundle": "99" };
    expect(readAgencyPrices((name) => more[name] ?? "", plans, extras, "USD")).toEqual({ ok: true, prices: {}, extras: { "addon:setup:12": 4_000 } });
    expect(readAgencyPrices((name) => (name === "extra:storage:plus25" ? "-3" : ""), plans, extras, "USD")).toEqual({ ok: false, errors: { "extra:storage:plus25": expect.any(String) } });
  });

  it("offers a price only when set, and says how clients pay", () => {
    const sales: AgencySales = { currency: "USD", prices: { pro: { "12": 600_000, "1": 0 } }, bank: "  ", gateway: null };
    expect(agencyPrice(sales, "pro", "12")).toBe(600_000);
    expect(agencyPrice(sales, "pro", "1")).toBeNull();
    expect(agencyPrice(null, "pro", "12")).toBeNull();
    expect(saleMethods(sales)).toEqual({ bank: false, card: null });
    expect(saleMethods({ ...sales, bank: "CIB 1234" })).toEqual({ bank: true, card: null });
    expect(saleState({ status: "paid", planPaymentId: null })).toBe("waiting");
    expect(saleState({ status: "paid", planPaymentId: "p" })).toBe("started");
    expect(saleState({ status: "pending", planPaymentId: null })).toBe("pending");
  });
});

describe("92.6 clients pay their agency", () => {
  let store: MemoryStore;
  let boss: User;
  let agency: Agency;
  let owner: User;
  let client: Client;
  let app: App;
  let wholesale: number;

  beforeEach(async () => {
    clearPlatformSettingsCache();
    store = new MemoryStore();
    let account: Client;
    ({ user: boss, client: account } = await registerClient(store, { name: "Nile Studio", email: "boss@studio.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW));
    agency = (await store.createAgency({ clientId: account.id, name: "Nile Studio", status: "active", tier: "tier_2", discountBp: null, noContact: false }, NOW))!;
    ({ client, user: owner } = await addAgencyClient(store, agency, { name: "Cairo Café", email: "cafe@cairo.test", whatsapp: "+201001234567", siteUrl: "" }, NOW));
    app = { ...newApp(client.id, null, NOW, "store"), appName: "Cairo Café" };
    await store.createApp(app);
    // The Pro plan at EGP 4,800 a year, as the team would set it.
    await store.setPlatformSetting("plans", { pro: { ...planSettingOf(PLAN_INFO.pro), priceCents: 480000, usdCents: null, onRequest: false, billingMonths: 12 } } as never, "test", NOW);
    clearPlatformSettingsCache();
    wholesale = wholesaleCents(planPriceOf((await getPlans(store)).pro, "12")!.egpCents, 3000);
    const sales: AgencySales = {
      currency: "USD",
      prices: { pro: { "12": 25_000 } },
      bank: "CIB, Nile Studio, EG12 3456",
      gateway: sealAgencyGateway(agency.id, { provider: "stripe", secretKey: SECRET, sandbox: true }, KEY),
    };
    await store.updateAgency(agency.id, { sales }, NOW);
    agency = (await store.getAgency(agency.id))!;
  });

  async function balanceOn(topUp: number) {
    await store.setPlatformSetting("agencyBilling", { perApp: true, balance: true }, "admin@yallapp.test", NOW);
    clearPlatformSettingsCache();
    if (topUp) await store.addAgencyLedgerEntry(ledgerEntry({ agencyId: agency.id, kind: "topup", amountCents: topUp, note: "Bank transfer", createdBy: "admin@yallapp.test", createdAt: NOW }));
  }

  const start = (method: "bank" | "card", extra: Partial<Parameters<typeof startAgencySale>[0]> = {}, stripe = fakeStripe({ secretKey: SECRET })) =>
    startAgencySale({
      store,
      agency,
      client,
      app,
      user: owner,
      choice: "plan:pro:12",
      method,
      ip: "203.0.113.7",
      callbackUrls: (token) => ({ returnUrl: `https://yallapp.test/api/pay/stripe/agency/${token}`, webhookUrl: null }),
      encryptionKey: KEY,
      fetcher: stripe.fetcher,
      urls: STRIPE_URLS,
      now: NOW,
      ...extra,
    });

  it("keeps the agency's keys under its own context", () => {
    expect(agencyAccount(agency, KEY)).toEqual({ provider: "stripe", keys: { secretKey: SECRET, sandbox: true } });
    // Sealed for the agency, they don't open as an app's.
    expect(ownPaymentAccount({ ...app, id: agency.id, catalogSettings: { payment: agency.sales!.gateway! } } as App, KEY)).toBeNull();
  });

  it("offers the client only the plans the agency priced", async () => {
    const offers = agencyPlanOffers(agency.sales!, await getPlans(store), app, null, NOW);
    expect(offers.map((o) => `${o.plan.id}:${o.period}:${o.cents}`)).toEqual(["pro:12:25000"]);
    expect((await agencyOffersFor(store, { agency, client, app, license: null, now: NOW })).map((o) => o.key)).toEqual(["plan:pro:12"]);
    expect(await start("bank", { choice: "plan:pro:1" })).toEqual({ ok: false, refusal: "no_price" });
    expect(await start("bank", { choice: "plan:nope:12" })).toEqual({ ok: false, refusal: "no_price" });
  });

  it("refuses a client not under the agency, an agency not set up, a paused one, and a way it doesn't offer", async () => {
    const { client: stranger } = await registerClient(store, { name: "Else", email: "x@else.test", whatsapp: "+201001234599", siteUrl: "", password: null }, NOW);
    expect(await start("bank", { client: stranger })).toEqual({ ok: false, refusal: "not_theirs" });
    expect(await start("bank", { agency: { ...agency, sales: null } })).toEqual({ ok: false, refusal: "not_set_up" });
    expect(await start("bank", { agency: { ...agency, status: "suspended" } })).toEqual({ ok: false, refusal: "paused" });
    expect(await start("bank", { agency: { ...agency, sales: { ...agency.sales!, bank: null } } })).toEqual({ ok: false, refusal: "no_method" });
    expect(await start("card", { agency: { ...agency, sales: { ...agency.sales!, gateway: null } } })).toEqual({ ok: false, refusal: "no_method" });
    expect(await store.listAgencySales({ agencyId: agency.id, limit: 10 })).toEqual([]);
  });

  it("takes a transfer the agency confirms; the plan waits for the agency's part, then starts with it", async () => {
    const sent = await start("bank");
    expect(sent.ok && sent.kind).toBe("bank");
    const sale = sent.ok ? sent.sale : null!;
    expect(sale).toMatchObject({ kind: "plan", plan: "pro", item: null, period: "12", renews: null, appId: app.id, status: "pending", method: "bank", amountCents: 25_000, currency: "USD", tokenHash: null });
    // One transfer at a time for the app.
    expect(await start("bank")).toEqual({ ok: false, refusal: "waiting" });
    expect(await start("card")).toEqual({ ok: false, refusal: "waiting" });

    // The balance is off: the sale is paid, the plan waits.
    const confirmed = await confirmAgencyTransfer({ store, agency, saleId: sale.id, reference: "TR-99", actor: boss.email, encryptionKey: KEY, now: NOW });
    expect(confirmed).toEqual({ ok: true, part: { started: false, refusal: "off" } });
    expect(await store.getAgencySale(sale.id)).toMatchObject({ status: "paid", paymentId: "TR-99", confirmedBy: boss.email, planPaymentId: null });
    expect(await store.getLicenseForApp(client.id, app.id)).toBeNull();
    // Confirmed once.
    expect(await confirmAgencyTransfer({ store, agency, saleId: sale.id, reference: "", actor: boss.email, encryptionKey: KEY, now: NOW })).toEqual({ ok: false });

    // The agency pays that app's plan: the waiting sale starts with it.
    await balanceOn(wholesale);
    const plan = (await getPlans(store)).pro;
    const paid = await payPlanFromBalance({ store, agency, client, app, plan, period: "12", actor: boss.email, encryptionKey: KEY, now: days(1) });
    expect(paid.ok).toBe(true);
    const linked = await linkAgencyPayment(store, paid.ok ? paid.payment : null!, days(1));
    expect(linked?.id).toBe(sale.id);
    expect(saleState((await store.getAgencySale(sale.id))!)).toBe("started");
    expect((await store.getLicenseForApp(client.id, app.id))?.plan).toBe("pro");
    // The client never sees what its agency paid.
    expect((await store.listPlanPayments({ clientId: client.id, limit: 10 })).filter(clientSeesPayment)).toEqual([]);
  });

  it("starts the plan at once from the balance when it covers the agency's part", async () => {
    await balanceOn(wholesale);
    const sent = await start("bank");
    const confirmed = await confirmAgencyTransfer({ store, agency, saleId: sent.ok ? sent.sale.id : "", reference: "", actor: boss.email, encryptionKey: KEY, now: NOW });
    expect(confirmed.ok && confirmed.part.started).toBe(true);
    const sale = (await store.listAgencySales({ agencyId: agency.id, limit: 1 }))[0]!;
    expect(sale.planPaymentId).toBeTruthy();
    expect((await store.getLicenseForApp(client.id, app.id))?.plan).toBe("pro");
    expect((await store.listAgencyLedger(agency.id, 10)).find((l) => l.kind === "charge")?.amountCents).toBe(-wholesale);
  });

  it("takes a card payment on the agency's own gateway, read back from it once", async () => {
    await balanceOn(wholesale);
    const stripe = fakeStripe({ secretKey: SECRET });
    const started = await start("card", {}, stripe);
    expect(started.ok && started.kind).toBe("card");
    const sale = started.ok ? started.sale : null!;
    const session = stripe.sessions.get(sale.providerRef!)!;
    expect(started.ok && started.kind === "card" ? started.url : "").toBe(session.url);
    expect(session.form.get("client_reference_id")).toBe(`asale-${sale.id}`);
    expect(session.form.get("line_items[0][price_data][unit_amount]")).toBe("25000");
    expect(stripe.calls[0]!.headers.authorization).toBe(`Bearer ${SECRET}`);

    const settle = (provider = "stripe") => settleAgencySale({ store, sale: sale, provider, encryptionKey: KEY, fetcher: stripe.fetcher, urls: STRIPE_URLS, now: NOW });
    expect(await settle()).toBe("pending");
    stripe.pay(sale.providerRef!);
    expect(await settle("paypal")).toBe("failed");
    expect(await settle()).toBe("paid");
    expect(await store.getAgencySale(sale.id)).toMatchObject({ status: "paid" });
    expect(saleState((await store.getAgencySale(sale.id))!)).toBe("started");
    expect((await store.getLicenseForApp(client.id, app.id))?.plan).toBe("pro");
    // The same sale read back again (a redirect and a webhook together) starts nothing more.
    expect(await settleAgencySale({ store, sale: (await store.getAgencySale(sale.id))!, provider: "stripe", encryptionKey: KEY, fetcher: stripe.fetcher, urls: STRIPE_URLS, now: NOW })).toBe("already_paid");
    expect(await store.listPlanPayments({ agencyId: agency.id, limit: 10 })).toHaveLength(1);
  });

  it("lets the client take back its own transfer, not anyone else's", async () => {
    const sent = await start("bank");
    const sale = sent.ok ? sent.sale : null!;
    expect(await cancelAgencySale(store, sale, { clientId: "someone-else" }, NOW)).toBe(false);
    expect(await cancelAgencySale(store, sale, { agencyId: "other-agency" }, NOW)).toBe(false);
    expect(await cancelAgencySale(store, sale, { clientId: client.id }, NOW)).toBe(true);
    expect((await store.getAgencySale(sale.id))?.status).toBe("cancelled");
    expect(await confirmAgencyTransfer({ store, agency, saleId: sale.id, reference: "", actor: boss.email, encryptionKey: KEY, now: NOW })).toEqual({ ok: false });
  });

  it("goes with the client's account", async () => {
    await start("bank");
    expect(await store.listAgencySales({ agencyId: agency.id, limit: 10 })).toHaveLength(1);
    await store.deleteUserAccount(owner.id);
    expect(await store.listAgencySales({ agencyId: agency.id, limit: 10 })).toEqual([]);
  });

  describe("92.6b add-ons, storage and Yalla LMS", () => {
    const SETUP = cleanAddon({
      id: "setup",
      kind: "service",
      icon: "support_agent",
      en: { name: "We set up your store", description: "Our team sets up your store." },
      prices: { "12": { on: true, egpCents: 100_000, usdCents: null }, once: { on: true, egpCents: 200_000, usdCents: null } },
      rule: { family: "both", belowTop: false, plans: null },
      repeatable: false,
      active: true,
      order: 1,
    })!;

    async function withExtras() {
      await store.setPlatformSetting("addons", { addons: [SETUP] } as never, "t", NOW);
      await store.setPlatformSetting("storagePacks", { offers: [{ id: "plus25", gb: 25, price: { egpCents: 10_000, usdCents: null } }] } as never, "t", NOW);
      await store.setPlatformSetting("yallaProducts", { prices: { yalla_lms: { usdCents: 30_000, egpCents: 900_000 }, yalla_theme: { usdCents: 30_000, egpCents: 900_000 }, yalla_exams: { usdCents: 30_000, egpCents: null }, bundle: { usdCents: 40_000, egpCents: 1_200_000 } } } as never, "t", NOW);
      await store.createRelease({ id: "t1", product: "yalla_theme", version: "1.3.2", changelog: "- Theme", requiresWp: "6.0", requiresPhp: "7.4", testedWp: "6.8", blobKey: "plugin/yalla-1.3.2.zip", size: 10, sha256: "x".repeat(64), published: true, createdAt: NOW });
      const extras = { "addon:setup:12": 3_000, "addon:setup:once": 5_000, "storage:plus25": 500, "yalla:yalla_theme": 7_000 };
      await store.updateAgency(agency.id, { sales: { ...agency.sales!, extras } }, NOW);
      clearPlatformSettingsCache();
      agency = (await store.getAgency(agency.id))!;
    }

    async function withPlan() {
      await balanceOn(wholesale + 2_000_000);
      const paid = await payPlanFromBalance({ store, agency, client, app, plan: (await getPlans(store)).pro, period: "12", actor: boss.email, encryptionKey: KEY, now: NOW });
      expect(paid.ok).toBe(true);
      return (await store.getLicenseForApp(client.id, app.id))!;
    }

    it("lists every extra Yallapp sells, with the agency's cost", async () => {
      await withExtras();
      const list = await agencyExtras(store, 3000);
      expect(list.map((e) => [e.key, e.cost])).toEqual([
        ["addon:setup:once", wholesaleCents(200_000, 3000)],
        ["addon:setup:12", wholesaleCents(100_000, 3000)],
        ["storage:plus25", wholesaleCents(10_000, 3000)],
        ["yalla:yalla_lms", wholesaleCents(900_000, 3000)],
        ["yalla:yalla_theme", wholesaleCents(900_000, 3000)],
        ["yalla:bundle", wholesaleCents(1_200_000, 3000)],
      ]);
    });

    it("offers what the agency priced and the app can have: add-ons and storage with a plan, Yalla LMS for the account", async () => {
      await withExtras();
      // No plan yet: only Yalla LMS (the account's).
      expect((await agencyOffersFor(store, { agency, client, app, license: null, now: NOW })).map((o) => o.key)).toEqual(["plan:pro:12", "yalla:yalla_theme"]);
      const license = await withPlan();
      const months = monthsLeft(license.expiresAt, NOW);
      const offers = await agencyOffersFor(store, { agency, client, app, license, now: NOW });
      expect(offers.map((o) => `${o.key}:${o.period}:${o.cents}`)).toEqual(["plan:pro:12:12:25000", "addon:setup:once:once:5000", "addon:setup:12:12:3000", `storage:plus25:${months}:${500 * months}`, "yalla:yalla_theme:year:7000"]);
    });

    it("sells an add-on: the client pays the agency, the agency's part comes from its balance, the add-on starts", async () => {
      await withExtras();
      const license = await withPlan();
      const sent = await start("bank", { choice: "addon:setup:12" });
      const sale = sent.ok ? sent.sale : null!;
      expect(sale).toMatchObject({ kind: "addon", plan: null, item: "setup", period: "12", renews: null, appId: app.id, amountCents: 3_000 });
      const before = (await store.agencyBalances(agency.id)).EGP ?? 0;
      const confirmed = await confirmAgencyTransfer({ store, agency, saleId: sale.id, reference: "", actor: boss.email, encryptionKey: KEY, now: NOW });
      expect(confirmed.ok && confirmed.part.started).toBe(true);
      const addons = await store.listAppAddons({ appId: app.id });
      expect(addons.map((a) => [a.addonId, a.billing])).toEqual([["setup", "12"]]);
      expect((await store.agencyBalances(agency.id)).EGP).toBe(before - wholesaleCents(100_000, 3000));
      const payment = (await store.listPlanPayments({ agencyId: agency.id, limit: 10 })).find((p) => p.purpose === "addon")!;
      expect(payment).toMatchObject({ method: "agency_balance", amountCents: wholesaleCents(100_000, 3000), appId: app.id, plan: license.plan });
      expect(clientSeesPayment(payment)).toBe(false);
      expect(saleState((await store.getAgencySale(sale.id))!)).toBe("started");
      // Owned now: offered as a renewal of that add-on, for its periods only.
      const again = await agencyOffersFor(store, { agency, client, app, license, now: NOW });
      expect(again.filter((o) => o.kind === "addon").map((o) => [o.key, o.renews])).toEqual([["addon:setup:12", addons[0]!.id]]);
    });

    it("sells storage for the months left in the plan, and Yalla LMS to the account", async () => {
      await withExtras();
      const license = await withPlan();
      const storage = await start("bank", { choice: "storage:plus25" });
      const sale = storage.ok ? storage.sale : null!;
      const months = monthsLeft(license.expiresAt, NOW);
      expect(sale).toMatchObject({ kind: "storage", item: "plus25", period: String(months), amountCents: 500 * months });
      await confirmAgencyTransfer({ store, agency, saleId: sale.id, reference: "", actor: boss.email, encryptionKey: KEY, now: NOW });
      const packs = await store.listStoragePacks(app.id);
      expect(packs.map((p) => [p.gb, p.activeUntil.getTime()])).toEqual([[25, license.expiresAt.getTime()]]);
      expect((await store.listAgencyLedger(agency.id, 10)).find((l) => l.note.startsWith("Storage"))?.amountCents).toBe(-wholesaleCents(10_000 * months, 3000));

      const yalla = await start("bank", { choice: "yalla:yalla_theme" });
      const ysale = yalla.ok ? yalla.sale : null!;
      expect(ysale).toMatchObject({ kind: "yalla", item: "yalla_theme", period: "year", appId: null, amountCents: 7_000 });
      const done = await confirmAgencyTransfer({ store, agency, saleId: ysale.id, reference: "", actor: boss.email, encryptionKey: KEY, now: NOW });
      expect(done.ok && done.part.started).toBe(true);
      expect((await store.listYallaEntitlements({ clientId: client.id })).map((e) => e.product)).toEqual(["yalla_theme"]);
    });

    it("waits when the balance is off or short, and pays the part once", async () => {
      await withExtras();
      const sent = await start("bank", { choice: "yalla:yalla_theme" });
      const sale = sent.ok ? sent.sale : null!;
      const confirmed = await confirmAgencyTransfer({ store, agency, saleId: sale.id, reference: "", actor: boss.email, encryptionKey: KEY, now: NOW });
      expect(confirmed).toEqual({ ok: true, part: { started: false, refusal: "off" } });
      await balanceOn(100);
      const paid = (await store.getAgencySale(sale.id))!;
      expect(await startAgencyPart({ store, sale: paid, actor: boss.email, encryptionKey: KEY, now: NOW })).toEqual({ started: false, refusal: "short" });
      await store.addAgencyLedgerEntry(ledgerEntry({ agencyId: agency.id, kind: "topup", amountCents: 1_000_000, note: "Bank transfer", createdBy: "admin@yallapp.test", createdAt: NOW }));
      expect((await startAgencyPart({ store, sale: paid, actor: boss.email, encryptionKey: KEY, now: NOW })).started).toBe(true);
      // Once: the sale is started, nothing more is charged.
      expect(await startAgencyPart({ store, sale: (await store.getAgencySale(sale.id))!, actor: boss.email, encryptionKey: KEY, now: NOW })).toEqual({ started: true, payment: null });
      expect((await store.listAgencyLedger(agency.id, 10)).filter((l) => l.kind === "charge")).toHaveLength(1);
      // Not the agency's client: refused.
      expect(await payExtraFromBalance({ store, agency, client: { ...client, agencyId: null }, app: null, sale: paid, actor: boss.email, encryptionKey: KEY, now: NOW })).toEqual({ ok: false, refusal: "not_theirs" });
    });
  });
});
