import { describe, expect, it } from "vitest";
import { appsReport, readApps, startedBy, templateName } from "@/lib/admin/business/apps";
import { appUsersReport, crashFree, readAppUsers } from "@/lib/admin/business/app-users";
import { clientsReport, plansKept, readClients, snapshotEnds } from "@/lib/admin/business/clients";
import { businessCsv, inSlots, rhythm, slotsOf } from "@/lib/admin/business/common";
import { emailsReport, readEmails } from "@/lib/admin/business/emails";
import { marketReport, readMarket } from "@/lib/admin/business/market";
import { paymentKinds, readSales, salesReport } from "@/lib/admin/business/sales";
import type { PaymentFact } from "@/lib/data/business-types";
import { MemoryStore } from "@/lib/data/memory";
import { periodFrom } from "@/lib/site-analytics/period";
import { days, NOW } from "./helpers";
import { paymentOf, seedBusiness } from "./phase300-business-data";
import { businessStoreSuite } from "./phase300-business-store-suite";

describe("300 the business pages' reads, in memory", () => {
  const store = new MemoryStore();
  businessStoreSuite(() => store);
});

const period = periodFrom({}, NOW);
const seeded = async () => {
  const store = new MemoryStore();
  return { b: await seedBusiness(store, { alone: true }), reading: { store, period, now: NOW } };
};
const sum = (values: number[]) => values.reduce((n, v) => n + v, 0);
const by = <T extends { name: string }>(rows: T[], name: string) => rows.find((r) => r.name === name);

describe("300 days, months, hours and weekdays", () => {
  it("cuts a short period into days and a long one into months", () => {
    expect(slotsOf({ from: "2026-10-01", to: "2026-10-03" })).toEqual({ by: "day", keys: ["2026-10-01", "2026-10-02", "2026-10-03"], names: ["1 Oct", "2 Oct", "3 Oct"] });
    const year = slotsOf({ from: "2025-11-15", to: "2026-10-12" });
    expect([year.by, year.keys.length, year.names[0], year.names.at(-1)]).toEqual(["month", 12, "Nov 2025", "Oct 2026"]);
    expect(inSlots([{ d: "2025-11-20", v: 2 }, { d: "2025-11-30", v: 3 }, { d: "2024-01-01", v: 9 }], year, (r) => r.d, (r) => r.v)[0]).toBe(5);
  });

  it("counts by Cairo's hour and weekday", () => {
    // Sunday 22:30 in London in winter is half past midnight on Monday in Cairo.
    const { hours, weekdays } = rhythm([new Date("2026-01-04T22:30:00Z")], (d) => d);
    expect(hours[0]).toBe(1);
    expect(weekdays[0]).toBe(1);
    expect(sum(hours) + sum(weekdays)).toBe(2);
  });
});

describe("300 Sales", () => {
  it("tells a new plan, a renewal and a change apart from everything ever paid", () => {
    const fact = (id: string, at: number, over: Partial<PaymentFact> = {}): PaymentFact => ({ id, clientId: "c", appId: "a", agencyId: null, purpose: "plan", plan: "growth", months: 1, amountCents: 100, currency: "USD", status: "paid", createdAt: days(at), paidAt: days(at), provider: "stripe", method: "card", renewalOf: null, item: null, trialDays: null, kept: null, ...over });
    const kinds = paymentKinds([fact("4", -1, { appId: "b" }), fact("1", -90), fact("2", -60, { renewalOf: "s" }), fact("3", -30, { plan: "pro" }), fact("5", -2, { plan: "pro" }), fact("6", -1, { purpose: "storage", plan: null }), fact("7", -1, { status: "pending", paidAt: null })]);
    expect(Object.fromEntries(kinds)).toEqual({ 1: "new", 2: "auto", 3: "change", 5: "again", 4: "new", 6: "storage" });
  });

  it("adds money up in its own currency, without the demo account, a deleted test or a plan paid from a balance", async () => {
    const { reading, b } = await seeded();
    const r = salesReport(await readSales(reading), period, NOW);
    expect(r.currencies.map((c) => [c.currency, c.cents, c.payments, c.before.cents])).toEqual([
      ["USD", 3_000, 1, 3_000],
      ["EGP", 500_000, 1, 0],
    ]);
    expect(r.currency).toBe("USD");
    expect(sum(r.money)).toBe(3_000);
    expect(sum(r.moneyBefore!)).toBe(3_000);
    expect(r.counts).toMatchObject({ payments: 2, payers: 1, firstTime: 0, autoRenewals: 1, renewals: 1, newPlans: 1, changes: 0 });
    expect(r.fromBalance).toEqual([{ key: "USD", name: "USD", cents: 1_900, payments: 1 }]);
    expect(r.byKind.map((k) => [k.name, k.cents])).toEqual([["Plan renewed on its own", 3_000]]);
    expect(r.bySource.map((k) => k.name)).toEqual(["instagram"]);
    expect(r.clients).toEqual([{ key: b.nile.id, name: "Nile Shop", href: `/admin/clients/${b.nile.id}`, cents: 3_000, payments: 1, everCents: 6_000 }]);
    // Only the payment a person made: the renewal's hour is the gateway's.
    expect(sum(r.hours)).toBe(1);
    // In pounds: the bank transfer.
    const pounds = salesReport(await readSales(reading), period, NOW, "EGP");
    expect([pounds.currency, pounds.byWay[0]!.name, pounds.byCountry[0]!.name, pounds.byPeriod[0]!.payments]).toEqual(["EGP", "Bank transfer", "Egypt", 1]);
  });

  it("counts a checkout as left after an hour, and works out what runs each month", async () => {
    const { reading, b } = await seeded();
    const r = salesReport(await readSales(reading), period, NOW);
    // The renewal, the bank transfer and the balance aren't checkouts; the test payment our team deleted isn't either.
    expect(r.checkouts.now).toMatchObject({ started: 1, paid: 0, failed: 0, left: 1, open: 0, rate: 0 });
    expect(r.checkouts.latest.map((x) => [x.id, x.cents, x.failed])).toEqual([[b.rosa.id, 1_900, false]]);
    // Nile's plan last paid 30 dollars for a month, Lale's 19 from its agency's balance.
    expect(r.monthly.map((m) => [m.currency, m.cents, m.plans, m.addons])).toEqual([["USD", 4_900, 2, 0]]);
    expect(r.ending).toEqual({ plans: 1, money: [{ key: "USD", name: "USD", cents: 1_900, payments: 1 }] });
  });

  it("leaves a plan for life and one never paid for out of the monthly revenue, and takes a year's price by twelve", async () => {
    const store = new MemoryStore();
    const b = await seedBusiness(store);
    await store.createPlanPayment(paymentOf(b.lale.id, { appId: b.lale.app.id, plan: "starter", months: 12, amountCents: 12_000, createdAt: days(-1), paidAt: days(-1) }));
    const facts = await readSales({ store, period, now: NOW });
    const report = (over: Partial<(typeof facts.licences)[number]>[]) => salesReport({ ...facts, licences: [...facts.licences.filter((l) => l.clientId === b.lale.id), ...over.map((o) => ({ ...facts.licences[0]!, clientId: b.rosa.id, appId: "x", ...o }))] }, period, NOW);
    expect(report([{}])).toMatchObject({ monthly: [{ currency: "USD", cents: 1_000, plans: 1 }], notMonthly: { lifetime: 0, given: 1 } });
    expect(report([{ expiresAt: new Date("9999-12-31T00:00:00Z") }]).notMonthly).toEqual({ lifetime: 1, given: 0 });
  });
});

describe("300 Clients", () => {
  it("counts the new accounts, where they came from and how far they got", async () => {
    const { reading } = await seeded();
    const r = clientsReport(await readClients(reading), period, NOW);
    // Nile and Rosa in the period, Lale before it; the agency's own account is older; the demo is in none.
    expect([r.total, r.signUps, r.signUpsBefore, sum(r.bySlot), sum(r.hours)]).toEqual([4, 2, 1, 2, 2]);
    expect(r.fromAgencies).toEqual({ now: 0, before: 1 });
    expect(r.byCountry.map((x) => [x.name, x.clients, x.paid]).sort()).toEqual([["Egypt", 1, 1], ["Türkiye", 1, 0]]);
    expect(by(r.bySource, "instagram")).toMatchObject({ clients: 1, ready: 1, paid: 1 });
    expect(r.byCampaign).toEqual([{ key: "october", name: "october", clients: 1, ready: 1, paid: 1 }]);
    expect(Object.fromEntries(r.steps.map((s) => [s.key, s.now]))).toMatchObject({ signed_up: 2, build_ready: 1, paid: 1, store_live: 0 });
    expect(r.times.find((t) => t.key === "paid")).toMatchObject({ days: 4, clients: 1 });
  });

  it("puts every account in one state, and says who paid", async () => {
    const { reading, b } = await seeded();
    const r = clientsReport(await readClients(reading), period, NOW);
    expect(Object.fromEntries(r.states.map((s) => [s.key, s.count]))).toEqual({ paying: 2, given: 0, trial: 0, ended: 0, waiting: 2, suspended: 0 });
    expect(sum(r.states.map((s) => s.count))).toBe(r.total);
    expect(r.running.map((p) => [p.key, p.count, p.paid]).sort()).toEqual([["growth", 1, 1], ["starter", 1, 1]]);
    expect(r.manyApps).toEqual([{ id: b.nile.id, name: "Nile Shop", apps: 2, running: 1 }]);
    expect(sum(r.seen.map((s) => s.count))).toBe(4);
    expect(r.agencies.map((a) => [a.name, a.clients, a.running, a.joined])).toEqual([["Delta Agency", 1, 1, 0]]);
  });

  it("compares the snapshots at the two ends: who got a plan, who lost it", async () => {
    const { reading } = await seeded();
    const r = clientsReport(await readClients(reading), period, NOW);
    // 11 September: Lale and Rosa. 11 October: Lale and Nile.
    expect(r.kept).toMatchObject({ atStart: 3, atEnd: 2, gained: 0, lost: 1, churn: 33.3 });
    expect(snapshotEnds([{ day: "2026-10-01" }], "2026-10-01", "2026-10-30")).toBeNull();
    expect(snapshotEnds([{ day: "2026-09-30" }, { day: "2026-10-05" }], "2026-10-01", "2026-10-30")).toEqual({ first: "2026-09-30", last: "2026-10-05" });
    const snap = (day: string, activeClientIds: string[]) => ({ day, activeClientIds, clients: 0, pending: 0, active: 0, expired: 0, suspended: 0, apps: 0, appsLive: 0 });
    expect(plansKept([snap("1", ["a", "b", "c", "d"]), snap("2", ["a", "b", "c", "e"])], { first: "1", last: "2" })).toMatchObject({ atStart: 4, atEnd: 4, gained: 1, lost: 1, churn: 25 });
    expect(plansKept([], null)).toBeNull();
  });
});

describe("300 Apps", () => {
  it("counts apps by kind, website and template, and their builds", async () => {
    const { reading, b } = await seeded();
    const r = appsReport(await readApps(reading), period, NOW);
    expect([r.total, r.added, r.addedBefore, sum(r.bySlot)]).toEqual([3, 2, 1, 2]);
    expect(sum(r.byKind.map((k) => k.apps))).toBe(3);
    expect(r.byWebsite).toEqual([{ key: "wordpress", name: "WordPress site", apps: 3, added: 2, running: 2 }]);
    expect(by(r.bySection, "Yallapp Studio")).toMatchObject({ apps: 1, added: 1, running: 0 });
    expect(r.builds).toEqual({ total: 3, worked: 1, failed: 1, open: 1, rate: 50, minutes: 20, waited: 0, apps: 2 });
    expect(r.buildsBefore).toMatchObject({ total: 1, worked: 1, rate: 100 });
    expect([sum(r.worked), sum(r.failed), sum(r.hours)]).toEqual([1, 1, 3]);
    expect(r.causes).toEqual([{ key: "ios_signing", name: "No Apple certificate or profile", count: 1 }]);
    expect(r.failedAt).toHaveLength(1);
    expect(r.stages.map((s) => [s.key, s.done, s.failed])).toEqual([["android", 2, 0], ["ios", 1, 1]]);
    expect(r.startedBy.map((s) => [s.key, s.done, s.failed])).toEqual([["asked", 1, 0], ["rebuild", 0, 1]]);
    expect(r.failing).toEqual([{ id: b.nile.app.id, name: "Nile Shop", clientId: b.nile.id, builds: 2, failed: 1 }]);
  });

  it("says where the apps our team publishes stand, and who publishes", async () => {
    const { reading } = await seeded();
    const r = appsReport(await readApps(reading), period, NOW);
    expect(r.stores.map((s) => [s.key, s.counts.live, s.counts.in_review, s.total])).toEqual([["android", 1, 0, 1], ["ios", 0, 1, 1]]);
    expect(r.publishers.map((p) => [p.key, p.apps])).toEqual([["managed", 1], ["self", 1], ["none", 1]]);
    expect(r.live).toEqual({ now: 1, since: 1, before: 0 });
  });

  it("names a template, and what started a build", () => {
    expect(templateName({ section: "regular", template: "bold", design: null }, new Map())).toBe("Bold look");
    expect(templateName({ section: "studio", template: "classic", design: null }, new Map())).toBe("No template");
    expect(templateName({ section: "studio", template: "classic", design: "clothes_maarad" }, new Map())).toBe("Maarad");
    expect(templateName({ section: "regular", template: "classic", design: "d1" }, new Map([["d1", "Sunny"]]))).toBe("Sunny");
    expect(startedBy({ byRelease: true, rebuild: true, only: null }).key).toBe("release");
    expect(startedBy({ byRelease: false, rebuild: false, only: null }).key).toBe("asked");
  });
});

describe("300 App users", () => {
  it("adds every app's totals up, and never calls a sum of days people", async () => {
    const { reading, b } = await seeded();
    const r = appUsersReport(await readAppUsers(reading), period, NOW);
    expect(r.now).toMatchObject({ installs: 17, opens: 229, activeADay: Math.round(98 / 30), active30: 240, purchases: 5, notified: 55, opened: 22, runs: 120, crashFree: 92.5 });
    expect(r.before).toMatchObject({ installs: 2, opens: 6, purchases: 1 });
    expect([r.appsUsed, r.apps]).toEqual([2, 3]);
    expect(r.busiest.map((a) => [a.id, a.opens, a.crashFree])).toEqual([[b.nile.app.id, 220, 91], [b.lale.app.id, 9, 100]]);
    expect(r.platforms.map((p) => [p.name, p.count, p.apps])).toEqual([["Android", 80, 1], ["iPhone", 18, 2]]);
    expect(r.screens).toEqual([{ key: "Home", name: "Home", count: 112, apps: 2 }]);
    expect(r.purchaseValue).toEqual([{ currency: "EGP", cents: 25_000 }]);
    expect(r.automatic).toEqual([{ key: "cart_left", name: "Cart left", people: 7, phones: 5 }]);
    expect(r.reached).toEqual({ byHand: 50, automatic: 5 });
    // 17 first opens; the ones who could come back a day later by now, 4 did; nobody's 30 days are over.
    expect(r.returning.map((x) => [x.days, x.installs, x.returned])).toEqual([[1, 17, 4], [7, 0, 0], [30, 0, 0]]);
    // Only an app with enough runs is called one that crashes.
    expect(r.crashing.map((c) => [c.id, c.crashed])).toEqual([[b.nile.app.id, 9]]);
  });

  it("never rounds a crash away", () => {
    expect(crashFree(1_000_000, 1)).toBe(99.99);
    expect(crashFree(10, 0)).toBe(100);
    expect(crashFree(0, 0)).toBeNull();
  });
});

describe("300 Market", () => {
  it("counts who got templates, the sales and our part of them", async () => {
    const { reading } = await seeded();
    const r = marketReport(await readMarket(reading), period, NOW);
    expect(r.published).toBe(1);
    expect(r.added).toEqual({ now: 1, before: 0 });
    expect(r.got).toEqual({ now: 2, before: 0, free: 1, paid: 1, clients: 2 });
    expect(r.sales.now).toEqual({ orders: 1, gross: 2_400, ours: 600, designers: 1_800 });
    expect([sum(r.gotBySlot), sum(r.grossBySlot), sum(r.oursBySlot)]).toEqual([2, 2_400, 600]);
    expect(r.best).toHaveLength(1);
    expect(r.best[0]).toMatchObject({ title: "Rose Atelier", designer: "Studio Delta", got: 2, ever: 2, gross: 2_400, stars: 4, ratings: 1 });
    expect(r.checkouts).toEqual({ started: 2, paid: 1, failed: 0, left: 1, open: 0, rate: 50 });
    expect(r.charged).toEqual([{ currency: "EGP", cents: 120_000, orders: 1 }]);
    expect(r.reviews).toMatchObject({ now: 1, total: 1, average: 4, stars: [0, 1, 0, 0, 0] });
    expect(r.onApps).toEqual({ active: 2, applied: 1, ended: 0 });
    expect(r.demos).toMatchObject({ days: 7, total: 1, byDemo: [{ key: "lms", name: "Nour Academy", count: 1 }] });
  });
});

describe("300 Emails", () => {
  it("counts what left, and people once", async () => {
    const { reading } = await seeded();
    const r = emailsReport(await readEmails(reading), period);
    expect(r.sent).toEqual({ now: 4, before: 0 });
    expect(r.byKind.map((k) => [k.key, k.now])).toEqual([["campaigns", 3], ["notices", 1], ["announcements", 0]]);
    expect([sum(r.bySlot), sum(r.hours), sum(r.weekdays)]).toEqual([4, 4, 4]);
    expect(r.campaigns.rows).toHaveLength(1);
    expect(r.campaigns.rows[0]).toMatchObject({ name: "October news", sent: 3, failed: 1, opened: 2, clicked: 1, unsubscribed: 1, openRate: 66.7, clickRate: 33.3, pruned: false });
    expect(r.campaigns.now.tracked).toBe(3);
    expect(r.notices).toEqual([{ key: "plan_ends_7", name: "Plan ends in 7 days", now: 1, before: 0 }]);
    expect(r.neverMailed).toMatchObject({ total: 1, added: 1, addedBefore: 0 });
  });

  it("counts an archived campaign too: its emails went out all the same", async () => {
    const { reading, b } = await seeded();
    await b.store.saveMailCampaign({ ...b.campaign, archived: true });
    expect(emailsReport(await readEmails(reading), period).sent.now).toBe(4);
  });

  it("doesn't give a rate to a campaign that counts no opens, nor numbers to one whose emails' record is deleted", async () => {
    const { reading, b } = await seeded();
    const facts = await readEmails(reading);
    const untracked = emailsReport({ ...facts, campaigns: [{ ...b.campaign, track: false }] }, period);
    expect(untracked.campaigns.rows[0]).toMatchObject({ sent: 3, openRate: null, clickRate: null, tracked: 0 });
    expect(emailsReport({ ...facts, totals: { recipients: [], events: [] } }, period).campaigns.rows[0]).toMatchObject({ pruned: true, recipients: 4 });
  });
});

describe("300 the CSV", () => {
  it("says which days it is, keeps a table's empty state, and never lets a name start a formula", () => {
    const csv = businessCsv("Sales", period, [
      { title: "Clients", head: ["Client", "Money"], rows: [["=HYPERLINK(1)", "12.00"], ['Nile, "Shop"', null]] },
      { title: "Coupons", head: ["Code"], rows: [] },
    ]);
    const lines = csv.split("\r\n");
    expect(lines[0]).toBe("\ufeffSales");
    expect(lines[1]).toBe(`From,${period.from}`);
    expect(csv).toContain('"Nile, ""Shop""",');
    expect(lines.some((l) => l.startsWith("=") || l.startsWith('"='))).toBe(false);
    expect(lines).toContain("Nothing in this period");
  });
});
