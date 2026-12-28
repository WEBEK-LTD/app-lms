import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { registerClient } from "@/lib/auth/accounts";
import { agencyBalance } from "@/lib/agencies/billing";
import { creditTopUp, ledgerEntry, topUpPayment } from "@/lib/agencies/ledger";
import { addAgencyClient, endAgency } from "@/lib/agencies/service";
import { newApp } from "@/lib/app/setup";
import { newId, randomToken, sha256Hex } from "@/lib/crypto/tokens";
import type { AgencyApplication, AgencySale, PlanPayment } from "@/lib/data/types";
import { createPool, MysqlStore } from "@/lib/data/mysql";
import { cleanAudience, resolveAudience } from "@/lib/mailing/audience";
import { contactOf } from "@/lib/mailing/contacts";

/**
 * 92 Agencies on MySQL or MariaDB (migrations 0198, 92.5's 0199, 92.6's 0200, 92.8's 0201, 92.9's 0202, 92.10's 0203 and 92.11's 0204): one agency per account,
 * its clients, the patch and an agency that ends; deleting the agency's
 * account leaves its clients as Yallapp's own.
 * Runs only with YALLAPP_TEST_DATABASE_URL (a database with the migrations applied).
 */
const url = process.env.YALLAPP_TEST_DATABASE_URL;
const NOW = new Date("2026-12-19T09:00:00.000Z");

describe.skipIf(!url)("92 agencies on MySQL", () => {
  const pool = createPool({ url: url!, ssl: "disabled" });
  const store = new MysqlStore(pool);
  afterAll(async () => {
    await pool.end();
  });

  const account = (name: string) => registerClient(store, { name, email: `${name.toLowerCase()}-${randomUUID()}@mysql.test`, whatsapp: "+201001234567", siteUrl: "", password: null }, NOW);

  it("keeps one agency per account, its clients and its end", async () => {
    const { client: own } = await account("Studio");
    const agency = (await store.createAgency({ clientId: own.id, name: "Nile Studio", status: "active", tier: "tier_1", discountBp: null, noContact: false }, NOW))!;
    expect(agency).toMatchObject({ clientId: own.id, status: "active", discountBp: null, noContact: false, endedAt: null, brand: null, whiteLabelOn: false });
    expect(await store.createAgency({ clientId: own.id, name: "Again", status: "active", tier: "tier_1", discountBp: null, noContact: false }, NOW)).toBeNull();
    expect(await store.getAgencyByClient(own.id)).toEqual(agency);
    expect((await store.listAgencies()).some((a) => a.id === agency.id)).toBe(true);

    await store.updateAgency(agency.id, { tier: "tier_3", discountBp: 2250, noContact: true }, NOW);
    expect(await store.getAgency(agency.id)).toMatchObject({ tier: "tier_3", discountBp: 2250, noContact: true });
    // 92.8 The brand and white label.
    const brand = { name: "Nile Apps", logoAssetId: null, colour: "#0A7C66", supportWhatsapp: "201001112222", supportEmail: "help@nile.test" };
    await store.updateAgency(agency.id, { brand, whiteLabelOn: true }, NOW);
    expect(await store.getAgency(agency.id)).toMatchObject({ brand, whiteLabelOn: true });
    // 92.9 Its addresses: each one belongs to one agency, and a new domain waits for our team.
    expect(await store.setAgencyAddress(agency.id, { domain: `apps-${agency.id.slice(0, 8)}.nile.test`, subdomain: `n${agency.id.slice(0, 8)}` }, NOW)).toBe(true);
    await store.updateAgency(agency.id, { domainLive: true }, NOW);
    expect(await store.getAgencyByDomain(`apps-${agency.id.slice(0, 8)}.nile.test`)).toMatchObject({ id: agency.id, domainLive: true });
    expect((await store.getAgencyBySubdomain(`n${agency.id.slice(0, 8)}`))?.id).toBe(agency.id);
    const { client: rival } = await account("Rival");
    const second = (await store.createAgency({ clientId: rival.id, name: "Rival", status: "active", tier: "tier_1", discountBp: null, noContact: false }, NOW))!;
    expect(await store.setAgencyAddress(second.id, { domain: `apps-${agency.id.slice(0, 8)}.nile.test` }, NOW)).toBe(false);
    expect(await store.setAgencyAddress(second.id, { subdomain: `n${agency.id.slice(0, 8)}` }, NOW)).toBe(false);
    await store.setAgencyAddress(agency.id, { domain: `www-${agency.id.slice(0, 8)}.nile.test` }, NOW);
    expect(await store.getAgency(agency.id)).toMatchObject({ domainLive: false });
    // 92.10 Its own email server and WhatsApp number, kept as JSON (0203).
    expect((await store.getAgency(agency.id))?.messaging).toBeNull();
    const messaging = {
      mailServer: { preset: "custom", host: "smtp.nile.test", port: 587, security: "starttls" as const, username: "m@nile.test", passwordEncrypted: "v1:enc", fromName: "Nile", fromAddress: "m@nile.test", replyTo: null, savedAt: NOW.toISOString() },
      whatsapp: { apiKeyEncrypted: "v1:key", instanceId: null, keyLast4: "1234", savedAt: NOW.toISOString() },
    };
    await store.updateAgency(agency.id, { messaging }, NOW);
    expect((await store.getAgency(agency.id))?.messaging).toEqual(messaging);
    await store.updateAgency(agency.id, { messaging: null }, NOW);
    expect((await store.getAgency(agency.id))?.messaging).toBeNull();

    const { client: a } = await addAgencyClient(store, agency, { name: "A", email: `a-${randomUUID()}@mysql.test`, whatsapp: "+201001234568", siteUrl: "" }, NOW);
    const { client: b } = await addAgencyClient(store, agency, { name: "B", email: `b-${randomUUID()}@mysql.test`, whatsapp: "+201001234569", siteUrl: "" }, NOW);
    expect((await store.getClientById(a.id))?.agencyId).toBe(agency.id);
    expect((await store.listAgencyClients(agency.id)).map((c) => c.id).sort()).toEqual([a.id, b.id].sort());

    const later = new Date(NOW.getTime() + 86_400_000);
    expect((await endAgency(store, agency, later)).map((c) => c.id).sort()).toEqual([a.id, b.id].sort());
    expect(await store.listAgencyClients(agency.id)).toEqual([]);
    expect(await store.getAgency(agency.id)).toMatchObject({ status: "ended", endedAt: later });
  });

  it("92.5 keeps the balance by its lines: a top-up counted once, plans paid only while it covers them, never below zero at once", async () => {
    const { client: own } = await account("Ledger");
    const agency = (await store.createAgency({ clientId: own.id, name: "Ledger Studio", status: "active", tier: "tier_2", discountBp: null, noContact: false }, NOW))!;
    const { client } = await addAgencyClient(store, agency, { name: "D", email: `d-${randomUUID()}@mysql.test`, whatsapp: "+201001234571", siteUrl: "" }, NOW);
    const app = { ...newApp(client.id, null, NOW, "store"), appName: "D Shop" };
    await store.createApp(app);

    const { payment: topUp } = topUpPayment({ agency, amountCents: 300_000, provider: "kashier", now: NOW });
    await store.createPlanPayment(topUp);
    expect(await creditTopUp(store, { ...topUp, status: "paid", paidAt: NOW }, NOW)).toBe(true);
    expect(await creditTopUp(store, { ...topUp, status: "paid", paidAt: NOW }, NOW)).toBe(false);
    expect(await agencyBalance(store, agency.id)).toBe(300_000);
    expect((await store.listPlanPayments({ agencyId: agency.id, limit: 5 }))[0]).toMatchObject({ id: topUp.id, purpose: "topup", agencyId: agency.id });

    const charge = (cents: number): [ReturnType<typeof ledgerEntry>, PlanPayment] => {
      const payment: PlanPayment = { id: newId(), clientId: client.id, appId: app.id, plan: "pro", months: 12, amountCents: cents, currency: "EGP", status: "paid", tokenHash: sha256Hex(randomToken(24)), paymentId: null, createdAt: NOW, paidAt: NOW, purpose: "plan", method: "agency_balance", agencyId: agency.id };
      return [ledgerEntry({ agencyId: agency.id, kind: "charge", amountCents: -cents, clientId: client.id, appId: app.id, note: "Pro for D Shop", createdBy: "boss@mysql.test", createdAt: NOW }), payment];
    };
    // Two plans of EGP 2,000 at once from EGP 3,000: one is paid, the other refused, nothing below zero.
    const results = await Promise.all([store.payFromAgencyBalance(...charge(200_000)), store.payFromAgencyBalance(...charge(200_000))]);
    expect(results.filter(Boolean)).toHaveLength(1);
    expect(await agencyBalance(store, agency.id)).toBe(100_000);
    expect(await store.listPlanPayments({ clientId: client.id, limit: 5 })).toHaveLength(1);
    expect(await store.payFromAgencyBalance(...charge(100_001))).toBe(false);

    const lines = await store.listAgencyLedger(agency.id, 10);
    expect(lines.map((l) => l.kind).sort()).toEqual(["charge", "topup"]);
    expect(await store.agencyBalances(agency.id)).toEqual({ EGP: 100_000 });

    // The client leaves Yallapp: its line stays, without the client, its app or its payment.
    await pool.query("DELETE FROM clients WHERE id = ?", [client.id]);
    expect((await store.listAgencyLedger(agency.id, 10)).find((l) => l.kind === "charge")).toMatchObject({ clientId: null, appId: null, planPaymentId: null, amountCents: -200_000 });
    // The agency's account goes: so does its balance.
    await pool.query("DELETE FROM clients WHERE id = ?", [own.id]);
    expect(await store.listAgencyLedger(agency.id, 10)).toEqual([]);
  });

  it("leaves the clients as Yallapp's own when the agency's account is deleted", async () => {
    const { client: own } = await account("Gone");
    const agency = (await store.createAgency({ clientId: own.id, name: "Gone Studio", status: "active", tier: "tier_1", discountBp: null, noContact: false }, NOW))!;
    const { client } = await addAgencyClient(store, agency, { name: "C", email: `c-${randomUUID()}@mysql.test`, whatsapp: "+201001234570", siteUrl: "" }, NOW);
    await pool.query("DELETE FROM clients WHERE id = ?", [own.id]);
    expect(await store.getAgency(agency.id)).toBeNull();
    expect((await store.getClientById(client.id))?.agencyId).toBeNull();
  });

  it("92.6 keeps clients' payments to their agency: paid once, started once by one payment, gone with the client", async () => {
    const { client: own } = await account("Seller");
    const agency = (await store.createAgency({ clientId: own.id, name: "Seller Studio", status: "active", tier: "tier_1", discountBp: null, noContact: false }, NOW))!;
    const sales = { currency: "USD", prices: { pro: { "12": 25_000 } }, extras: { "addon:setup:12": 3_000, "yalla:bundle": 9_000 }, bank: "CIB", gateway: null };
    await store.updateAgency(agency.id, { sales }, NOW);
    expect((await store.getAgency(agency.id))?.sales).toEqual(sales);
    const { client } = await addAgencyClient(store, agency, { name: "D", email: `d-${randomUUID()}@mysql.test`, whatsapp: "+201001234571", siteUrl: "" }, NOW);
    const app = { ...newApp(client.id, null, NOW, "store"), appName: "D" };
    await store.createApp(app);
    const token = randomToken(24);
    const sale: AgencySale = {
      id: newId(),
      agencyId: agency.id,
      clientId: client.id,
      appId: app.id,
      kind: "plan",
      plan: "pro",
      item: null,
      period: "12",
      renews: null,
      amountCents: 25_000,
      currency: "USD",
      method: "stripe",
      status: "pending",
      tokenHash: sha256Hex(token),
      providerRef: "cs_test_1",
      paymentId: null,
      confirmedBy: null,
      planPaymentId: null,
      createdAt: NOW,
      paidAt: null,
      startedAt: null,
    };
    await store.createAgencySale(sale);
    expect(await store.getAgencySaleByToken(sha256Hex(token))).toEqual(sale);
    expect(await store.listAgencySales({ agencyId: agency.id, limit: 5 })).toEqual([sale]);
    // 291.12 For the pending-payments check.
    expect(await store.listAgencySales({ agencyId: agency.id, status: "pending", startedAfter: NOW, startedBefore: NOW, limit: 5 })).toEqual([sale]);
    expect(await store.listAgencySales({ agencyId: agency.id, status: "paid", limit: 5 })).toEqual([]);
    expect(await store.listAgencySales({ agencyId: agency.id, startedAfter: new Date(NOW.getTime() + 60_000), limit: 5 })).toEqual([]);
    expect(await store.listAgencySales({ agencyId: agency.id, startedBefore: new Date(NOW.getTime() - 60_000), limit: 5 })).toEqual([]);
    expect(await store.startAgencySale(sale.id, "nope", NOW)).toBe(false);
    expect(await store.settleAgencySale(sale.id, { status: "paid", paymentId: "pi_1" }, NOW)).toBe(true);
    expect(await store.settleAgencySale(sale.id, { status: "cancelled" }, NOW)).toBe(false);
    const { payment } = topUpPayment({ agency, amountCents: 100_000, provider: "kashier", now: NOW });
    await store.createPlanPayment({ ...payment, purpose: "plan", clientId: client.id, appId: app.id, plan: "pro", months: 12, status: "paid", paidAt: NOW });
    expect(await store.startAgencySale(sale.id, payment.id, NOW)).toBe(true);
    expect(await store.startAgencySale(sale.id, payment.id, NOW)).toBe(false);
    expect(await store.getAgencySale(sale.id)).toMatchObject({ status: "paid", paymentId: "pi_1", planPaymentId: payment.id, paidAt: NOW, startedAt: NOW });
    // 92.6b Yalla LMS is the account's: no app, no plan.
    const yalla: AgencySale = { ...sale, id: newId(), appId: null, kind: "yalla", plan: null, item: "bundle", period: "year", tokenHash: null, providerRef: null, method: "bank" };
    await store.createAgencySale(yalla);
    expect(await store.getAgencySale(yalla.id)).toEqual(yalla);
    expect((await store.listAgencySales({ clientId: client.id, limit: 5 })).map((s) => s.kind).sort()).toEqual(["plan", "yalla"]);
    await pool.query("DELETE FROM clients WHERE id = ?", [client.id]);
    expect(await store.getAgencySale(sale.id)).toBeNull();
    expect(await store.getAgencySale(yalla.id)).toBeNull();
  });

  it("92.13 leaves out an agency's clients and staff as our contacts, however many newer accounts there are", async () => {
    const run = randomUUID().slice(0, 8);
    const { client: own } = await account("Quiet");
    const agency = (await store.createAgency({ clientId: own.id, name: "Quiet Studio", status: "active", tier: "tier_1", discountBp: null, noContact: true }, NOW))!;
    const cafe = `cafe-${run}@mysql.test`;
    const waiter = `waiter-${run}@mysql.test`;
    const lead = `lead-${run}@mysql.test`;
    const { client } = await addAgencyClient(store, agency, { name: "Cafe", email: cafe, whatsapp: "+201001234568", siteUrl: "" }, NOW);
    const member = await store.createUser({ email: waiter, name: "Waiter", passwordHash: null, now: NOW });
    await store.saveTeamMember({ clientId: client.id, userId: member.id, role: "staff", areas: [], appIds: null, addedBy: cafe, createdAt: NOW, updatedAt: NOW });
    await store.addMailContacts([cafe, waiter, lead].map((email) => contactOf({ email, name: "", company: null, lang: "en", country: null, tags: [run] }, { source: "customer", sourceNote: null, addedBy: "team@mysql.test", now: NOW })));
    const later = new Date(NOW.getTime() + 60_000);
    try {
      // As many newer accounts as one round of the list reads: the cafe comes in the next round (297.1), and is still left out below.
      for (let i = 0; i < 500; i++) {
        const user = await store.createUser({ email: `newer-${i}-${run}@mysql.test`, name: "Newer", passwordHash: null, now: later });
        await store.createClient({ userId: user.id, whatsapp: "+201001234567", siteUrl: "", now: later });
      }
      expect((await store.listClients({ filter: "all", now: later })).map((row) => row.client.id)).toContain(client.id);
      const { people, agencies } = await resolveAudience(store, cleanAudience({ people: "contacts", contactTags: [run] }), { now: later, baseUrl: "https://yallapp.test" });
      expect({ emails: people.map((p) => p.email), agencies }).toEqual({ emails: [lead], agencies: 2 });
      // Its own account is still read whole when a campaign's round asks for it.
      expect((await store.listClients({ filter: "all", ids: [client.id], now: later })).map((row) => row.user.email)).toEqual([cafe]);
    } finally {
      await pool.query("DELETE FROM users WHERE email LIKE ?", [`%-${run}@mysql.test`]);
      await pool.query("DELETE FROM mail_contacts WHERE email LIKE ?", [`%-${run}@mysql.test`]);
    }
  }, 60_000);

  it("92.11 keeps the resellers page's applications: newest first, by status, counted, and their status changed", async () => {
    const tag = randomUUID().slice(0, 8);
    const base: AgencyApplication = {
      id: newId(),
      name: "Nour Hassan",
      agencyName: `Nile Digital ${tag}`,
      email: `nour-${tag}@mysql.test`,
      phone: "+201001234567",
      country: "EG",
      website: null,
      clients: "6-20",
      message: "We build websites for clinics.\nAnd shops.",
      lang: "ar",
      status: "new",
      statusBy: null,
      statusAt: null,
      createdAt: NOW,
    };
    const later: AgencyApplication = { ...base, id: newId(), website: "https://nile.example", clients: "51+", lang: "en", createdAt: new Date(NOW.getTime() + 60_000) };
    const before = await store.countAgencyApplications();
    await store.createAgencyApplication(base);
    await store.createAgencyApplication(later);
    expect(await store.getAgencyApplication(base.id)).toEqual(base);
    expect(await store.getAgencyApplication(later.id)).toEqual(later);
    expect(await store.getAgencyApplication(newId())).toBeNull();
    const listed = (await store.listAgencyApplications({ status: "new", limit: 500 })).filter((a) => a.agencyName === base.agencyName);
    expect(listed.map((a) => a.id)).toEqual([later.id, base.id]);
    const counts = await store.countAgencyApplications();
    expect(counts.new - before.new).toBe(2);

    expect(await store.setAgencyApplicationStatus(base.id, { status: "contacted", by: "team@mysql.test" }, NOW)).toBe(true);
    // The same status again changes nothing, and is still found.
    expect(await store.setAgencyApplicationStatus(base.id, { status: "contacted", by: "team@mysql.test" }, NOW)).toBe(true);
    expect(await store.setAgencyApplicationStatus(newId(), { status: "declined", by: "team@mysql.test" }, NOW)).toBe(false);
    expect(await store.getAgencyApplication(base.id)).toEqual({ ...base, status: "contacted", statusBy: "team@mysql.test", statusAt: NOW });
    expect((await store.listAgencyApplications({ status: "contacted", limit: 500 })).some((a) => a.id === base.id)).toBe(true);
    expect((await store.countAgencyApplications()).contacted - before.contacted).toBe(1);
    await pool.query("DELETE FROM agency_applications WHERE id IN (?, ?)", [base.id, later.id]);
  });
});
