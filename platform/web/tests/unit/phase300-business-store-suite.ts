import { expect, it } from "vitest";
import type { DataStore } from "@/lib/data/store";
import type { UsageQuery } from "@/lib/data/business-types";
import { days, NOW } from "./helpers";
import { hours, seedBusiness, type Business } from "./phase300-business-data";

/** 300 The reads of Admin › Analytics' business pages, the same on every store. The store may have other rows: each test looks at its own. */
export function businessStoreSuite(store: () => DataStore) {
  let made: Promise<Business> | null = null;
  const seeded = () => (made ??= seedBusiness(store()));
  const day = (n: number) => days(n).toISOString().slice(0, 10);
  const mine = (b: Business) => new Set([b.nile.id, b.lale.id, b.rosa.id]);

  it("reads every paid payment and the unpaid ones since, never one our team deleted", async () => {
    const b = await seeded();
    const rows = (await store().listPaymentFacts({ startedSince: days(-30) })).filter((p) => mine(b).has(p.clientId));
    expect(rows.map((p) => [p.clientId === b.nile.id ? "nile" : p.clientId === b.lale.id ? "lale" : "rosa", p.amountCents, p.currency, p.status, p.provider, p.method, p.renewalOf]).sort()).toEqual(
      [
        ["nile", 3_000, "USD", "paid", "iyzico", "card", null],
        ["nile", 3_000, "USD", "paid", "stripe", "card", "sub-1"],
        ["nile", 500_000, "EGP", "paid", "iyzico", "bank_transfer", null],
        ["lale", 1_900, "USD", "paid", "iyzico", "agency_balance", null],
        ["rosa", 1_900, "USD", "pending", "iyzico", "card", null],
      ].sort(),
    );
    expect(rows.every((p) => p.purpose === "plan" && p.kept === null && p.createdAt instanceof Date)).toBe(true);
    // Started later than that: only what was paid is left.
    expect((await store().listPaymentFacts({ startedSince: days(1) })).filter((p) => p.clientId === b.rosa.id)).toEqual([]);
  });

  it("keeps what a deleted account paid", async () => {
    const id = `00000000-0000-4000-8000-${String(Date.now()).slice(-12)}`;
    const gone = `10000000-0000-4000-8000-${String(Date.now()).slice(-12)}`;
    await store().keepBillingRecords([
      {
        id,
        clientId: gone,
        userId: gone,
        appId: null,
        receiptNumber: "YA-00000001",
        buyerName: "Gone",
        buyerEmail: "gone@business.test",
        buyerWhatsapp: "",
        buyerCountry: "SA",
        amountCents: 4_000,
        currency: "USD",
        status: "paid",
        paidAt: days(-8),
        details: { payment: { id, clientId: gone, plan: "growth", months: 1, createdAt: days(-8).toISOString() }, coupon: null, appName: null },
        receipt: null,
        keptAt: days(-7),
      },
    ]);
    expect((await store().listPaymentFacts({ startedSince: days(1) })).find((p) => p.id === id)).toMatchObject({ clientId: gone, amountCents: 4_000, plan: "growth", months: 1, status: "paid", kept: { country: "SA" } });
  });

  it("reads accounts, apps, builds and stores in few columns", async () => {
    const b = await seeded();
    const client = (await store().listClientFacts()).find((c) => c.id === b.nile.id)!;
    expect(client).toMatchObject({ name: "Nile Shop", country: "EG", status: "active", language: "ar", agencyId: null });
    expect(client.lastSignInAt?.getTime()).toBe(days(-1).getTime());
    expect((await store().listClientFacts()).find((c) => c.id === b.lale.id)?.agencyId).toBe(b.agencyId);

    const apps = (await store().listAppFacts()).filter((a) => mine(b).has(a.clientId));
    expect(apps.map((a) => [a.name, a.appType, a.vertical, a.section, a.website, a.publishingMode, a.demo])).toEqual([
      ["Lale Academy", "lms", null, "regular", "wordpress", "self", false],
      ["Nile Shop", "store", null, "regular", "wordpress", "managed", false],
      ["Nile Clinic", "booking", "clinic", "studio", "wordpress", null, false],
    ]);

    const builds = (await store().listBuildFacts(days(-30))).filter((x) => mine(b).has(x.clientId));
    expect(builds.map((x) => [x.appId === b.nile.app.id ? "shop" : "clinic", x.status, x.rebuild, x.failure, x.stages.ios ?? null])).toEqual([
      ["shop", "failed", true, { code: "ios_signing", stage: "ios" }, "failed"],
      ["shop", "ready", false, null, "done"],
      ["clinic", "building", false, null, null],
    ]);

    const publishing = (await store().listPublishingFacts()).find((p) => p.appId === b.nile.app.id)!;
    expect(publishing).toMatchObject({ mode: "managed", stores: { android: { status: "live" }, ios: { status: "in_review" } } });
    expect(publishing.stores.galaxy ?? null).toBeNull();
  });

  it("adds the apps' daily totals up by day, by key and by app", async () => {
    const b = await seeded();
    const appIds = [b.nile.app.id, b.lale.app.id];
    const query = (metrics: UsageQuery["metrics"], over: Partial<UsageQuery> = {}): UsageQuery => ({ appIds, from: day(-29), to: day(0), metrics, ...over });
    expect(await store().sumUsageByDay(query(["sessions", "installs"]))).toEqual([
      { day: day(-3), metric: "installs", value: 10 },
      { day: day(-3), metric: "sessions", value: 100 },
      { day: day(-2), metric: "installs", value: 7 },
      { day: day(-2), metric: "sessions", value: 129 },
    ]);
    expect(await store().sumUsageByKey(query(["platform"]))).toEqual([
      { metric: "platform", key: "android", label: null, value: 80, apps: 1 },
      { metric: "platform", key: "ios", label: null, value: 18, apps: 2 },
    ]);
    expect(await store().sumUsageByKey({ ...query(["platform"]), limit: 1 })).toHaveLength(1);
    expect((await store().sumUsageByKey(query(["push_sent"])))[0]).toMatchObject({ key: "9", label: "Sale", value: 50 });
    expect((await store().sumUsageByApp(query(["active"]))).sort((x, y) => y.value - x.value)).toEqual([
      { appId: b.nile.app.id, metric: "active", value: 90 },
      { appId: b.lale.app.id, metric: "active", value: 8 },
    ]);
    // The last day each app has, not the sum.
    expect((await store().latestUsageByApp({ appIds, from: day(-6), to: day(0), metric: "active_30" })).sort((x, y) => y.value - x.value)).toEqual([
      { appId: b.nile.app.id, metric: "active_30", day: day(-2), value: 210 },
      { appId: b.lale.app.id, metric: "active_30", day: day(-2), value: 30 },
    ]);
    expect(await store().sumCrashRuns({ appIds, from: day(-29), to: day(0), by: "day" })).toEqual([
      { key: day(-3), sessions: 90, crashed: 9 },
      { key: day(-2), sessions: 30, crashed: 0 },
    ]);
    expect((await store().sumCrashRuns({ appIds, from: day(-29), to: day(0), by: "app" })).find((r) => r.key === b.nile.app.id)).toEqual({ key: b.nile.app.id, sessions: 100, crashed: 9 });
    // No apps, nothing asked: nothing read.
    expect(await store().sumUsageByDay(query(["sessions"], { appIds: [] }))).toEqual([]);
    expect(await store().sumUsageByKey(query([]))).toEqual([]);
    expect(await store().latestUsageByApp({ appIds: [], from: day(-6), to: day(0), metric: "active_30" })).toEqual([]);
    expect(await store().sumCrashRuns({ appIds: [], from: day(-6), to: day(0), by: "app" })).toEqual([]);
  });

  it("counts campaign emails by the hour they left, and people once", async () => {
    const b = await seeded();
    const id = b.campaign.id;
    const at = (n: number) => { const start = hours(n, days(-4)); start.setUTCMinutes(0, 0, 0); return start; };
    expect(await store().countMailSentByHour({ campaignIds: [id], from: days(-5), to: NOW })).toEqual([
      { campaignId: id, at: at(0), count: 1 },
      { campaignId: id, at: at(1), count: 2 },
    ]);
    expect(await store().countMailSentByHour({ campaignIds: [id], from: days(-2), to: NOW })).toEqual([]);
    const totals = await store().mailTotals([id]);
    expect(totals.recipients.sort((x, y) => x.status.localeCompare(y.status))).toEqual([
      { campaignId: id, status: "failed", count: 1 },
      { campaignId: id, status: "sent", count: 3 },
    ]);
    expect(totals.events.sort((x, y) => x.kind.localeCompare(y.kind))).toEqual([
      { campaignId: id, kind: "click", count: 1, people: 1 },
      { campaignId: id, kind: "open", count: 3, people: 2 },
      { campaignId: id, kind: "unsubscribe", count: 1, people: 1 },
    ]);
    expect(await store().mailTotals([])).toEqual({ recipients: [], events: [] });
  });

  it("counts the notices emailed, without an account's", async () => {
    const b = await seeded();
    const count = async (exceptClientId: string | null) => (await store().countNoticeMails({ from: days(-1.01), to: days(-0.99), exceptClientId })).filter((n) => n.kind === "plan_ends_7").reduce((n, x) => n + x.count, 0);
    expect((await count(null)) - (await count(b.lale.id))).toBe(1);
  });

  it("reads the snapshots' counts without the ids, and whole ones by their days", async () => {
    const save = (d: string, ids: string[]) => store().saveProductDay({ day: d, clients: 9, pending: 1, active: ids.length, expired: 2, suspended: 0, apps: 5, appsLive: 1, activeClientIds: ids }, NOW);
    await save("2019-03-01", ["a", "b"]);
    await save("2019-03-02", ["b"]);
    expect(await store().listProductDayCounts({ from: "2019-03-01", to: "2019-03-31" })).toEqual([
      { day: "2019-03-01", clients: 9, pending: 1, active: 2, expired: 2, suspended: 0, apps: 5, appsLive: 1 },
      { day: "2019-03-02", clients: 9, pending: 1, active: 1, expired: 2, suspended: 0, apps: 5, appsLive: 1 },
    ]);
    expect((await store().listProductDaysOn(["2019-03-02", "2019-03-09"])).map((d) => [d.day, d.activeClientIds])).toEqual([["2019-03-02", ["b"]]]);
    expect(await store().listProductDaysOn([])).toEqual([]);
  });
}
