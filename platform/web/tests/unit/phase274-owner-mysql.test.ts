import { randomUUID } from "node:crypto";
import type { RowDataPacket } from "mysql2/promise";
import { afterAll, describe, expect, it } from "vitest";
import type { AnalyticsEventRow } from "@/lib/analytics/types";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { sha256Hex } from "@/lib/crypto/tokens";
import { createPool, MysqlStore } from "@/lib/data/mysql";
import { DEFAULT_CATALOG_SETTINGS, type App, type CatalogOrder, type OwnerDevice } from "@/lib/data/types";
import { businessesOf } from "@/lib/team/service";

/**
 * 274.7 On MySQL or MariaDB: the reads behind Yallapp Business's first
 * screen, each in one query: a device with its person and their account, the
 * teams someone is on with each account's owner, a shop's orders by when
 * they were paid, the day's opens, and lists that ask for the total only
 * when the page doesn't say it. Runs only with YALLAPP_TEST_DATABASE_URL (a
 * database with the migrations applied).
 */
const url = process.env.YALLAPP_TEST_DATABASE_URL;
const NOW = new Date("2026-10-20T09:00:00.000Z");
const HOUR = 3_600_000;

describe.skipIf(!url)("274.7 the first screen's reads on MySQL", () => {
  const pool = createPool({ url: url!, ssl: "disabled" });
  const store = new MysqlStore(pool);
  afterAll(async () => {
    await pool.end();
  });

  /** The answer, and how many queries it took (the pool has one connection; asking how many is one itself). */
  const asked = async () => Number((await pool.query<RowDataPacket[]>("show session status like 'Questions'"))[0][0]!.Value);
  const queries = async <T>(ask: () => Promise<T>): Promise<[T, number]> => {
    const before = await asked();
    const answer = await ask();
    return [answer, (await asked()) - before - 1];
  };

  async function account(name: string) {
    const { user, client } = await registerClient(store, { name, email: `${name.toLowerCase()}-${randomUUID()}@mysql.test`, whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
    await store.updateClient(client.id, { status: "active", activatedAt: NOW }, NOW);
    return { user, client: (await store.getClientById(client.id))! };
  }
  const device = (userId: string, clientId: string): OwnerDevice => ({
    id: randomUUID(),
    userId,
    clientId,
    name: "Pixel 8",
    platform: "android",
    appVersion: "1.0.3",
    language: "ar",
    refreshHash: sha256Hex(randomUUID()),
    refreshExpiresAt: new Date(NOW.getTime() + 30 * 24 * HOUR),
    sessionVersion: 1,
    pushToken: null,
    pushProvider: "fcm",
    pushPreferences: { new_order: false },
    createdAt: NOW,
    lastSeenAt: NOW,
  });

  it("reads a device, its person and their account at once, by its ID or its refresh token", async () => {
    const leyla = await account("Leyla");
    const hers = device(leyla.user.id, leyla.client.id);
    await store.createOwnerDevice(hers);
    const [found, one] = await queries(() => store.getOwnerSession({ id: hers.id }));
    expect(one).toBe(1);
    expect(found!.device).toEqual(await store.getOwnerDevice(hers.id));
    expect(found!.user).toEqual(await store.getUserById(leyla.user.id));
    expect(found!.own).toEqual(await store.getClientById(leyla.client.id));
    expect(await store.getOwnerSession({ refreshHash: hers.refreshHash })).toEqual(found);
    expect(await store.getOwnerSession({ id: randomUUID() })).toBeNull();
    expect(await store.getOwnerSession({ refreshHash: sha256Hex("no one's") })).toBeNull();
  });

  it("reads the teams someone is on with each account and its owner, and no account of their own", async () => {
    const [leyla, mona] = [await account("Leyla"), await account("Mona")];
    const omar = await store.createUser({ email: `omar-${randomUUID()}@mysql.test`, name: "Omar", passwordHash: null, now: NOW });
    const member = (clientId: string, at: number) => ({ clientId, userId: omar.id, role: "staff" as const, areas: ["orders"], appIds: null, addedBy: "Leyla", createdAt: new Date(NOW.getTime() + at), updatedAt: NOW });
    await store.saveTeamMember(member(mona.client.id, 2000));
    await store.saveTeamMember(member(leyla.client.id, 1000));
    const his = device(omar.id, leyla.client.id);
    await store.createOwnerDevice(his);
    expect(await store.getOwnerSession({ id: his.id })).toMatchObject({ user: { id: omar.id }, own: null });

    const [teams, one] = await queries(() => store.listTeamsOfUser(omar.id));
    expect(one).toBe(1);
    // In the order they joined.
    expect(teams.map((t) => [t.client.id, t.owner.name, t.member.areas])).toEqual([
      [leyla.client.id, "Leyla", ["orders"]],
      [mona.client.id, "Mona", ["orders"]],
    ]);
    expect(teams[0]!.owner).toEqual(await store.getUserById(leyla.user.id));
    expect((await businessesOf(store, omar)).map((b) => [b.client.id, b.owner.id, b.access.role])).toEqual([
      [leyla.client.id, leyla.user.id, "staff"],
      [mona.client.id, mona.user.id, "staff"],
    ]);
    expect(await store.listTeamsOfUser(leyla.user.id)).toEqual([]);
  });

  it("lists a shop's orders by when they were paid, and counts only when the page doesn't say", async () => {
    const { client } = await account("Leyla");
    const app: App = { ...newApp(client.id, null, NOW, "store"), backend: "hosted", connector: { kind: "catalog" }, catalogSettings: { ...DEFAULT_CATALOG_SETTINGS } };
    await store.createApp(app);
    const paidAt = [1, 2, 3, 30].map((hours) => new Date(NOW.getTime() - hours * HOUR));
    for (const [i, at] of paidAt.entries()) {
      const order = await store.createCatalogOrder({
        appId: app.id,
        tokenHash: sha256Hex(randomUUID()),
        userId: null,
        status: "pending",
        lines: [{ productId: 1, name: "Tulips", quantity: 1, unitCents: 1000, imageAssetId: null, digital: false }],
        subtotalCents: 1000,
        shippingCents: 0,
        totalCents: 1000 + i,
        currency: "EGP",
        customer: { name: "Hoda", phone: "+201002223333", email: "", city: "Giza", address: "7 Pyramids Rd" },
        paymentId: null,
        createdAt: at,
        paidAt: null,
        updatedAt: at,
        commissionCents: null,
        itemTransactionIds: null,
        payoutApprovedAt: null,
      } as unknown as Omit<CatalogOrder, "id">);
      await store.payCatalogOrder(app.id, order.id, `PAY-${randomUUID()}`, at);
    }
    const ask = (input: Partial<Parameters<MysqlStore["listCatalogOrders"]>[0]>) => queries(() => store.listCatalogOrders({ appId: app.id, offset: 0, limit: 10, ...input }));
    const cents = (page: { items: CatalogOrder[] }) => page.items.map((o) => o.totalCents);

    // Paid since three hours ago and before an hour ago: the start is in, the end is not.
    const [some, one] = await ask({ paidFrom: paidAt[2], paidBefore: paidAt[0] });
    expect([cents(some), some.total, one]).toEqual([[1001, 1002], 2, 1]);
    // A page that isn't full says how many there are; a full one is counted.
    const [all, once] = await ask({});
    expect([cents(all), all.total, once]).toEqual([[1000, 1001, 1002, 1003], 4, 1]);
    const [full, twice] = await ask({ limit: 2 });
    expect([cents(full), full.total, twice]).toEqual([[1000, 1001], 4, 2]);
    const [exact, counted] = await ask({ limit: 4 });
    expect([exact.items.length, exact.total, counted]).toEqual([4, 4, 2]);
    // The last page, one past the end, and the total alone.
    const [last, three] = await ask({ limit: 3, offset: 3 });
    expect([cents(last), last.total, three]).toEqual([[1003], 4, 1]);
    const [past, four] = await ask({ limit: 3, offset: 6 });
    expect([past.items, past.total, four]).toEqual([[], 4, 2]);
    const [none, five] = await ask({ limit: 0, statuses: ["processing"] });
    expect([none.items, none.total, five]).toEqual([[], 4, 1]);
    const [empty, six] = await ask({ statuses: ["cancelled"] });
    expect([empty.items, empty.total, six]).toEqual([[], 0, 1]);
  });

  it("counts a day's opens", async () => {
    const { client } = await account("Leyla");
    const app: App = { ...newApp(client.id, null, NOW, "store"), backend: "hosted" };
    await store.createApp(app);
    const event = (day: string, type: AnalyticsEventRow["type"]): AnalyticsEventRow => ({
      appId: app.id,
      day,
      at: new Date(`${day}T08:00:00.000Z`),
      type,
      installId: randomUUID(),
      platform: "android",
      osVersion: "15",
      appVersion: "1.0.0",
      country: "EG",
      language: "ar",
      screen: null,
      itemKind: null,
      itemId: null,
      title: null,
      notificationId: null,
      pushType: null,
      amountCents: null,
      currency: null,
      firstOpen: false,
    });
    await store.insertAnalyticsEvents([event("2026-10-20", "app_open"), event("2026-10-20", "app_open"), event("2026-10-20", "screen_view"), event("2026-10-19", "app_open")]);
    expect(await queries(() => store.countAppOpens(app.id, "2026-10-20"))).toEqual([2, 1]);
    expect(await store.countAppOpens(app.id, "2026-10-18")).toBe(0);
  });
});
