import { beforeEach, describe, expect, it } from "vitest";
import { activateClient } from "@/lib/admin/clients";
import { agencyBalance, agencyBilling, clientSeesPayment, payPlanFromBalance, readAdjustment, readTopUp, wholesaleOffer } from "@/lib/agencies/billing";
import { creditTopUp, ledgerEntry, topUpPayment } from "@/lib/agencies/ledger";
import { addAgencyClient } from "@/lib/agencies/service";
import { wholesaleCents } from "@/lib/agencies/tiers";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { offerFor } from "@/lib/billing/prices";
import { MemoryStore } from "@/lib/data/memory";
import type { Agency, App, Client, User } from "@/lib/data/types";
import { mainPeriodOf, PLAN_INFO, planPriceOf, planSettingOf, type PlanInfo } from "@/lib/plans";
import { clearPlatformSettingsCache, getPlans } from "@/lib/settings/platform";
import { KEY, NOW, days } from "./helpers";

/** 92.5 Agencies pay their clients' plans at their own price: by card per app, or from a balance. */

describe("92.5 agency billing helpers", () => {
  it("reads top-ups and corrections", () => {
    expect(readTopUp("5,000")).toBe(500_000);
    expect(readTopUp("1000.50")).toBe(100_050);
    expect(readTopUp("999")).toBeNull();
    expect(readTopUp("abc")).toBeNull();
    expect(readTopUp("-5000")).toBeNull();
    expect(readAdjustment("-250")).toBe(-25_000);
    expect(readAdjustment("1000")).toBe(100_000);
    expect(readAdjustment("0")).toBeNull();
    expect(readAdjustment("x")).toBeNull();
  });

  it("lowers an offer by the agency's discount, the shown dollars in proportion", () => {
    const offer = offerFor({ egpCents: 100_000, usdCents: 2000 }, "USD", "kashier", 50)!;
    const lowered = wholesaleOffer(offer, 3000);
    expect(lowered.charged).toEqual({ cents: 70_000, currency: "EGP" });
    expect(lowered.shown).toEqual({ cents: 1400, currency: "USD" });
  });

  it("hides from the client what its agency paid, not the agency's own top-up", () => {
    expect(clientSeesPayment({ agencyId: null, purpose: "plan" })).toBe(true);
    expect(clientSeesPayment({ agencyId: "a", purpose: "plan" })).toBe(false);
    expect(clientSeesPayment({ agencyId: "a", purpose: "topup" })).toBe(true);
  });
});

describe("92.5 an agency's balance", () => {
  let store: MemoryStore;
  let boss: User;
  let agencyAccount: Client;
  let agency: Agency;
  let client: Client;
  let app: App;
  let plan: PlanInfo;

  beforeEach(async () => {
    clearPlatformSettingsCache();
    store = new MemoryStore();
    ({ user: boss, client: agencyAccount } = await registerClient(store, { name: "Nile Studio", email: "boss@studio.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW));
    agency = (await store.createAgency({ clientId: agencyAccount.id, name: "Nile Studio", status: "active", tier: "tier_2", discountBp: null, noContact: false }, NOW))!;
    ({ client } = await addAgencyClient(store, agency, { name: "Cairo Café", email: "cafe@cairo.test", whatsapp: "+201001234567", siteUrl: "" }, NOW));
    app = { ...newApp(client.id, null, NOW, "store"), appName: "Cairo Café" };
    await store.createApp(app);
    // The Pro plan at EGP 4,800 a year, as the team would set it.
    await store.setPlatformSetting("plans", { pro: { ...planSettingOf(PLAN_INFO.pro), priceCents: 480000, usdCents: null, onRequest: false, billingMonths: 12 } } as never, "test", NOW);
    clearPlatformSettingsCache();
    plan = (await getPlans(store)).pro;
    expect(planPriceOf(plan, mainPeriodOf(plan))?.egpCents).toBe(480000);
  });

  async function turnOn(balance: boolean) {
    await store.setPlatformSetting("agencyBilling", { perApp: true, balance }, "admin@yallapp.test", NOW);
    clearPlatformSettingsCache();
  }

  const pay = (at = NOW, who: Client | null = client, which: App | null = app) =>
    payPlanFromBalance({ store, agency, client: who, app: which, plan, period: null, actor: boss.email, encryptionKey: KEY, now: at });

  it("is off until the team turns it on", async () => {
    expect(await agencyBilling(store)).toEqual({ perApp: false, balance: false });
    expect(await pay()).toEqual({ ok: false, refusal: "off" });
  });

  it("pays a client's plan from the balance at the agency's price, once the balance covers it", async () => {
    await turnOn(true);
    const price = planPriceOf(plan, mainPeriodOf(plan))!.egpCents;
    const wholesale = wholesaleCents(price, 3000);
    expect(await pay()).toEqual({ ok: false, refusal: "short" });

    await store.addAgencyLedgerEntry(ledgerEntry({ agencyId: agency.id, kind: "topup", amountCents: wholesale, note: "Bank transfer", createdBy: "admin@yallapp.test", createdAt: NOW }));
    const paid = await pay();
    expect(paid.ok).toBe(true);
    expect(await agencyBalance(store, agency.id)).toBe(0);
    const license = await store.getLicenseForApp(client.id, app.id);
    expect(license?.plan).toBe(plan.id);
    expect(license!.expiresAt.getTime()).toBeGreaterThan(NOW.getTime());

    const payments = await store.listPlanPayments({ clientId: client.id, limit: 10 });
    expect(payments).toHaveLength(1);
    expect(payments[0]).toMatchObject({ status: "paid", method: "agency_balance", agencyId: agency.id, amountCents: wholesale, currency: "EGP" });
    expect(payments.filter(clientSeesPayment)).toHaveLength(0);
    expect(await store.listPlanPayments({ agencyId: agency.id, limit: 10 })).toHaveLength(1);

    const lines = await store.listAgencyLedger(agency.id, 10);
    expect(lines.map((l) => `${l.kind}:${l.amountCents}`).sort()).toEqual([`charge:${-wholesale}`, `topup:${wholesale}`]);
    expect(lines.find((l) => l.kind === "charge")).toMatchObject({ clientId: client.id, appId: app.id, planPaymentId: payments[0]!.id, createdBy: boss.email });

    // Nothing left: the next one is refused and nothing is saved.
    expect(await pay(days(1))).toEqual({ ok: false, refusal: "short" });
    expect(await store.listPlanPayments({ clientId: client.id, limit: 10 })).toHaveLength(1);
  });

  it("refuses clients that aren't the agency's, apps that aren't theirs, and a paused agency", async () => {
    await turnOn(true);
    const { client: stranger } = await registerClient(store, { name: "Else", email: "x@else.test", whatsapp: "+201001234599", siteUrl: "", password: null }, NOW);
    expect(await pay(NOW, stranger, app)).toEqual({ ok: false, refusal: "not_theirs" });
    const otherApp = { ...newApp(stranger.id, null, NOW, "store"), appName: "Else" };
    await store.createApp(otherApp);
    expect(await pay(NOW, client, otherApp)).toEqual({ ok: false, refusal: "no_app" });
    expect(await pay(NOW, client, null)).toEqual({ ok: false, refusal: "no_app" });
    agency = { ...agency, status: "suspended" };
    expect(await pay()).toEqual({ ok: false, refusal: "paused" });
  });

  it("leaves a plan paid for life to the team", async () => {
    await turnOn(true);
    await activateClient(store, { clientId: client.id, appId: app.id, plan: plan.id, activeUntil: new Date("2999-12-31T00:00:00Z"), paymentNote: "" }, KEY, NOW);
    const refused = await pay();
    expect(refused.ok).toBe(false);
  });

  it("counts a card top-up once, however many times the gateway confirms it", async () => {
    const { payment } = topUpPayment({ agency, amountCents: 500_000, provider: "kashier", now: NOW });
    await store.createPlanPayment(payment);
    const paid = { ...payment, status: "paid" as const, paidAt: NOW };
    expect(await creditTopUp(store, paid, NOW)).toBe(true);
    expect(await creditTopUp(store, paid, NOW)).toBe(false);
    expect(await agencyBalance(store, agency.id)).toBe(500_000);
    expect(payment).toMatchObject({ clientId: agencyAccount.id, appId: null, purpose: "topup", agencyId: agency.id, currency: "EGP" });
    // The agency sees its own top-up.
    expect(clientSeesPayment(payment)).toBe(true);
  });

  it("drops the balance with the agency's account, and keeps a line without the client who left", async () => {
    await turnOn(true);
    await store.addAgencyLedgerEntry(ledgerEntry({ agencyId: agency.id, kind: "topup", amountCents: 10_000_000, note: "Bank", createdBy: "admin@yallapp.test", createdAt: NOW }));
    expect((await pay()).ok).toBe(true);
    const clientUser = (await store.getClientById(client.id))!.userId;
    await store.deleteUserAccount(clientUser);
    const charge = (await store.listAgencyLedger(agency.id, 10)).find((l) => l.kind === "charge")!;
    expect(charge).toMatchObject({ clientId: null, appId: null, planPaymentId: null });
    expect(await agencyBalance(store, agency.id)).toBeLessThan(10_000_000);

    const { client: other } = await addAgencyClient(store, agency, { name: "Gym", email: "gym@fresh.test", whatsapp: "+201001234570", siteUrl: "" }, NOW);
    await store.deleteUserAccount(boss.id);
    expect(await store.listAgencyLedger(agency.id, 10)).toEqual([]);
    expect(await store.getAgency(agency.id)).toBeNull();
    // Its clients become Yallapp's own.
    expect((await store.getClientById(other.id))?.agencyId).toBeNull();
  });
});
