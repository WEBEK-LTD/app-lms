import { beforeEach, describe, expect, it } from "vitest";
import { activateClient } from "@/lib/admin/clients";
import { totalsOfDay } from "@/lib/analytics/aggregate";
import type { AnalyticsEventRow } from "@/lib/analytics/types";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { hashPassword } from "@/lib/auth/password";
import { sha256Hex } from "@/lib/crypto/tokens";
import { MemoryStore } from "@/lib/data/memory";
import { DEFAULT_CATALOG_SETTINGS, type App, type CatalogOrder, type Client, type FoodOrder, type PrimeAlertSetting, type User } from "@/lib/data/types";
import type { OwnerDeps } from "@/lib/owner/http";
import { salesOf, salesWithin, type SaleKind } from "@/lib/owner/prime";
import { handleOwner } from "@/lib/owner/service";
import type { Plan } from "@/lib/plans";
import { KEY, NOW, days } from "./helpers";
// The collections are read when first asked for: here before the tests, not on the first one's time.
import "@/lib/owner/content/service";

/**
 * 274.7 Yallapp Business opens fast: a function has one connection to the
 * database, so each question waits for the one before. The first screen
 * reads its sales once and cuts the periods from them, counts today's opens
 * on their own, and the sign-in check of every request reads the device,
 * its person and their account together. The answers stay the same.
 */

const SECRET = "test-signing-secret-0123456789abcdef0123456789";
const PASSWORD = "a-long-owner-password";
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

let store: MemoryStore;
let asked: string[];
/** The store, writing down what it is asked. */
let counted: MemoryStore;
let leyla: { user: User; client: Client };

beforeEach(async () => {
  store = new MemoryStore();
  asked = [];
  counted = new Proxy(store, {
    get(target, prop, receiver) {
      const value = Reflect.get(target, prop, receiver) as unknown;
      if (typeof value !== "function" || typeof prop !== "string") return value;
      return (...args: unknown[]) => {
        asked.push(prop);
        return (value as (...a: unknown[]) => unknown).apply(target, args);
      };
    },
  });
  leyla = await owner("leyla@flowers.test");
});

async function owner(email: string): Promise<{ user: User; client: Client }> {
  const { user, client } = await registerClient(store, { name: "Leyla Kaya", email, whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
  await store.updateUser(user.id, { passwordHash: await hashPassword(PASSWORD) }, NOW);
  await store.updateClient(client.id, { status: "active", activatedAt: NOW }, NOW);
  return { user: (await store.getUserById(user.id))!, client: (await store.getClientById(client.id))! };
}

async function addApp(client: Client, app: Partial<App> & Pick<App, "appType">, plan: Plan): Promise<App> {
  const full: App = { ...newApp(client.id, null, NOW, app.appType, app.vertical ?? null), backend: "hosted", websiteDoneAt: NOW, catalogSettings: { ...DEFAULT_CATALOG_SETTINGS, currency: "EGP" }, ...app };
  await store.createApp(full);
  await activateClient(store, { clientId: client.id, appId: full.id, plan, activeUntil: days(30), paymentNote: "" }, KEY, NOW);
  return full;
}

const shopApp = () => addApp(leyla.client, { appType: "store", appName: "Leqaa", connector: { kind: "catalog" } }, "studio_1");

let orders = 0;
async function sale(app: App, paidAt: Date, cents: number, name = "Roses"): Promise<void> {
  orders += 1;
  const row = {
    appId: app.id,
    tokenHash: sha256Hex(`order-${orders}`),
    userId: null,
    status: "pending",
    lines: [{ productId: 1, name, quantity: 1, unitCents: cents, imageAssetId: null, digital: false }],
    subtotalCents: cents,
    shippingCents: 0,
    totalCents: cents,
    currency: "EGP",
    customer: { name: "Mona", phone: "+201000000000", email: "", city: "Cairo", address: "Street 1" },
    paymentId: null,
    createdAt: paidAt,
    paidAt: null,
    updatedAt: paidAt,
    commissionCents: null,
    itemTransactionIds: null,
    payoutApprovedAt: null,
  } as unknown as Omit<CatalogOrder, "id">;
  const order = await store.createCatalogOrder(row);
  await store.payCatalogOrder(app.id, order.id, `PAY-${orders}`, paidAt);
}

const deps = (on: MemoryStore, now: Date): OwnerDeps =>
  ({ store: on, now, ip: "198.51.100.7", signingSecret: SECRET, encryptionKey: KEY, baseUrl: "https://yallapp.test", paymentUrls: {}, media: null, mail: async () => undefined }) as unknown as OwnerDeps;

async function call(method: string, path: string, options: { body?: unknown; token?: string; now?: Date; lang?: string } = {}) {
  asked = [];
  return handleOwner(deps(counted, options.now ?? NOW), { method, path: path.split("/").filter(Boolean), query: new URLSearchParams(), body: options.body, token: options.token ?? null, acceptLanguage: options.lang ?? null });
}

async function signIn(email: string): Promise<{ access_token: string; refresh_token: string; device_id: string }> {
  const answer = await call("POST", "auth/sign-in", { body: { email, password: PASSWORD, device: { name: "Pixel 8", platform: "android", app_version: "1.0.3" } } });
  expect(answer.status).toBe(200);
  return answer.body as { access_token: string; refresh_token: string; device_id: string };
}

const opened = (app: App, installId: string, at: Date, type: AnalyticsEventRow["type"] = "app_open"): AnalyticsEventRow =>
  ({ appId: app.id, installId, day: at.toISOString().slice(0, 10), at, type, firstOpen: false, platform: "android", osVersion: "15", appVersion: "1.0.0", country: "EG", language: "ar" }) as unknown as AnalyticsEventRow;

describe("274.7 The first screen", () => {
  it("asks for the sales once, and tells today, last week's day, yesterday and the goal apart", async () => {
    const app = await shopApp();
    // The account's zone is Istanbul (its number): NOW's day there.
    await sale(app, new Date(NOW.getTime() - HOUR), 10_000, "Roses");
    await sale(app, new Date(NOW.getTime() - 2 * HOUR), 5_000, "Tulips");
    // The same weekday last week: one before this time of day, one after it (never compared).
    await sale(app, new Date(NOW.getTime() - 7 * DAY - HOUR), 12_000, "Roses");
    await sale(app, new Date(NOW.getTime() - 7 * DAY + HOUR), 90_000, "Vases");
    // Yesterday, for the morning brief.
    await sale(app, new Date(NOW.getTime() - DAY), 7_000, "Tulips");
    await sale(app, new Date(NOW.getTime() - DAY - HOUR), 1_000, "Roses");
    // Long before any of them.
    await sale(app, new Date(NOW.getTime() - 90 * DAY), 400_000, "Roses");
    const goal: PrimeAlertSetting = { kind: "sales_goal", on: true, minutes: null, amountCents: 100_000, byTime: null, stars: null, period: "day" };
    await store.savePrimeAlerts({ userId: leyla.user.id, appId: app.id, clientId: leyla.client.id, alerts: [goal], briefOn: true, briefTime: "08:30", updatedAt: NOW });
    await store.insertAnalyticsEvents([opened(app, "a", NOW), opened(app, "a", NOW), opened(app, "b", NOW), opened(app, "b", NOW, "screen_view"), opened(app, "a", new Date(NOW.getTime() - DAY))]);

    const { access_token: token } = await signIn("leyla@flowers.test");
    const answer = await call("GET", `apps/${app.id}/today`, { token });
    expect(answer.status).toBe(200);
    expect(answer.body).toMatchObject({
      sales: [{ amount_cents: 15_000, currency: "EGP" }],
      counts: { orders: 2, app_opens: 3 },
      needs_you: [{ kind: "orders_in_progress", count: 7 }],
      // 150.00 against 120.00, two orders against one.
      compare: { sales_change_pct: 25, orders_change_pct: 100 },
      goal: { period: "day", target: { amount_cents: 100_000 }, current: { amount_cents: 15_000 }, pct: 15, reached: false },
    });
    expect((answer.body as { morning_brief: { text: string } }).morning_brief.text).toBe("Yesterday: E£80, 2 orders · Busiest at 12:00 · Best seller: Tulips");

    // The sales are one read (the other two are the counts of what waits), and nothing is counted for Analytics here.
    expect(asked.filter((name) => name === "listCatalogOrders")).toHaveLength(3);
    expect(asked.filter((name) => /Analytics/.test(name))).toEqual([]);
    expect(asked.length).toBeLessThanOrEqual(13);
  });

  it("reaches back to the start of the goal's month, and answers the same as reading each period on its own", async () => {
    const app = await shopApp();
    const month = new Date(`${NOW.toISOString().slice(0, 7)}-01T10:00:00.000Z`);
    await sale(app, month, 30_000);
    await sale(app, new Date(NOW.getTime() - HOUR), 10_000);
    await sale(app, new Date(month.getTime() - 2 * DAY), 70_000);
    const goal: PrimeAlertSetting = { kind: "sales_goal", on: true, minutes: null, amountCents: 80_000, byTime: null, stars: null, period: "month" };
    await store.savePrimeAlerts({ userId: leyla.user.id, appId: app.id, clientId: leyla.client.id, alerts: [goal], briefOn: true, briefTime: "08:30", updatedAt: NOW });
    const { access_token: token } = await signIn("leyla@flowers.test");
    const answer = await call("GET", `apps/${app.id}/today`, { token });
    expect((answer.body as { goal: unknown }).goal).toMatchObject({ period: "month", current: { amount_cents: 40_000 }, pct: 50 });
  });

  it("counts the opens as the day's totals do", async () => {
    const app = await shopApp();
    const events = [opened(app, "a", NOW), opened(app, "a", NOW), opened(app, "b", NOW), opened(app, "c", NOW, "screen_view")];
    await store.insertAnalyticsEvents(events);
    const day = NOW.toISOString().slice(0, 10);
    expect(await store.countAppOpens(app.id, day)).toBe(totalsOfDay(events).find((row) => row.metric === "sessions")!.value);
    expect(await store.countAppOpens(app.id, "2020-01-01")).toBe(0);
  });
});

describe("274.7 Several periods from one read", () => {
  const AREAS = { orders: true, appointments: true, donations: true, foodOrders: true, rides: true, market: true, shipments: true };
  const from = new Date(NOW.getTime() - 10 * DAY);
  const periods: [Date, Date][] = [
    [new Date(NOW.getTime() - DAY), NOW],
    [new Date(NOW.getTime() - 8 * DAY), new Date(NOW.getTime() - 7 * DAY)],
    [from, NOW],
  ];

  it("gives each period and each kind exactly what its own read gives", async () => {
    const app = await shopApp();
    for (let i = 0; i < 40; i++) await sale(app, new Date(NOW.getTime() - i * 7 * HOUR), 1_000 + i);
    await store.createFoodOrder({ appId: app.id, status: "delivered", restaurantName: "Koshari", currency: "EGP", totalCents: 5_000, createdAt: new Date(NOW.getTime() - HOUR), updatedAt: NOW, userId: null, customerName: "Mona", customerPhone: "+201000000000" } as unknown as Omit<FoodOrder, "id">);
    const once = await salesWithin(counted, app, AREAS, from, NOW);
    asked = [];
    const own = salesOf(store, app, AREAS);
    const at = (events: { at: Date; cents: number }[]) => events.map((e) => [e.at.getTime(), e.cents]).sort();
    for (const [a, b] of periods) {
      for (const kind of [undefined, "orders", "foodOrders", "rides"] as (SaleKind | undefined)[]) expect(at(await once(a, b, kind))).toEqual(at(await own(a, b, kind)));
    }
    expect((await once(...periods[0]!)).length).toBeGreaterThan(3);
    // Nothing more was asked: every period came from the one read.
    expect(asked).toEqual([]);
  });

  it("reads each period on its own when one read can't hold them all", async () => {
    const app = await shopApp();
    await sale(app, new Date(NOW.getTime() - 7.5 * DAY), 9_900);
    const one = (await store.listCatalogOrders({ appId: app.id, offset: 0, limit: 1 })).items[0]!;
    // A busy shop: more than 2,000 orders since yesterday fill the read, and last week's day isn't in it.
    const busy = new Proxy(store, {
      get(target, prop, receiver) {
        if (prop !== "listCatalogOrders") return Reflect.get(target, prop, receiver) as unknown;
        return async (input: { paidFrom?: Date; paidBefore?: Date; offset: number; limit: number; appId: string }) => {
          const today = input.paidBefore && input.paidBefore.getTime() > NOW.getTime() - DAY;
          return today ? { items: Array.from({ length: 2000 }, (_, i) => ({ ...one, id: 10_000 + i, paidAt: new Date(NOW.getTime() - HOUR) })), total: 5000 } : target.listCatalogOrders(input);
        };
      },
    });
    const sales = await salesWithin(busy, app, { ...AREAS, foodOrders: false }, from, NOW);
    expect((await sales(new Date(NOW.getTime() - 8 * DAY), new Date(NOW.getTime() - 7 * DAY))).map((e) => e.cents)).toEqual([9_900]);
  });
});

describe("274.7 The sign-in check of every request", () => {
  it("reads the device, the person and their account together, for the owner and for someone on a team", async () => {
    const app = await shopApp();
    const { access_token: token } = await signIn("leyla@flowers.test");
    await call("GET", `apps/${app.id}/pause`, { token });
    expect(asked).toEqual(["getOwnerSession", "listTeamsOfUser", "listAppsByClient", "listLicensesByClient", "listPrimeGifts", "getAppById"]);
    // The account screen reads the business the phone works on once.
    const me = await call("GET", "me", { token });
    expect(me.body).toMatchObject({ business: { id: leyla.client.id, name: "Leqaa", role: "owner" }, businesses: [{ id: leyla.client.id }], apps: [{ id: app.id }] });
    expect(asked.filter((name) => name === "listAppsByClient")).toHaveLength(1);

    // Omar has no account of his own: he works on Leyla's.
    const omar = await store.createUser({ email: "omar@flowers.test", name: "Omar", passwordHash: await hashPassword(PASSWORD), now: NOW });
    await store.saveTeamMember({ clientId: leyla.client.id, userId: omar.id, role: "staff", areas: ["orders"], appIds: [app.id], addedBy: "Leyla", createdAt: NOW, updatedAt: NOW });
    const his = await signIn("omar@flowers.test");
    const mine = await call("GET", "me", { token: his.access_token });
    expect(mine.body).toMatchObject({ user: { name: "Omar" }, business: { id: leyla.client.id, role: "staff" }, apps: [{ id: app.id }] });
    expect(asked.filter((name) => /getClient|getUser/.test(name))).toEqual([]);
    const renewed = (await call("POST", "auth/refresh", { body: { refresh_token: his.refresh_token } })).body as { access_token: string; refresh_token: string };
    expect((await call("GET", "me", { token: renewed.access_token })).status).toBe(200);

    // Off the team: signed out at once, with both tokens.
    await store.deleteTeamMember(leyla.client.id, omar.id);
    expect((await call("GET", "me", { token: renewed.access_token })).status).toBe(401);
    expect(await store.getOwnerDevice(his.device_id)).toBeNull();
    expect((await call("POST", "auth/refresh", { body: { refresh_token: renewed.refresh_token } })).status).toBe(401);
  });

  it("renews the owner's sign-in without reading them twice, and refuses a changed password", async () => {
    await shopApp();
    const first = await signIn("leyla@flowers.test");
    const renewed = await call("POST", "auth/refresh", { body: { refresh_token: first.refresh_token } });
    expect(renewed.status).toBe(200);
    expect(asked.filter((name) => name !== "hitRateLimit")).toEqual(["getOwnerSession", "rotateOwnerRefresh", "listLicensesByClient"]);
    // The old token stopped; a new password stops the new one.
    expect((await call("POST", "auth/refresh", { body: { refresh_token: first.refresh_token } })).status).toBe(401);
    await store.updateUser(leyla.user.id, { sessionVersion: leyla.user.sessionVersion + 1 }, NOW);
    expect((await call("POST", "auth/refresh", { body: { refresh_token: (renewed.body as { refresh_token: string }).refresh_token } })).status).toBe(401);
    expect(await store.listOwnerDevices(leyla.user.id)).toEqual([]);
  });

  it("reads every app's newest builds at once for the bell", async () => {
    await shopApp();
    await addApp(leyla.client, { appType: "store", appName: "Second", connector: { kind: "catalog" } }, "studio_1");
    const { access_token: token } = await signIn("leyla@flowers.test");
    expect((await call("GET", "updates", { token })).status).toBe(200);
    expect(asked.filter((name) => /Builds/.test(name))).toEqual(["listNewestBuilds"]);
  });
});

describe("295.18 The usage statistics in the app for owners", () => {
  it("names the countries and the screens in the owner's language, as the dashboard does", async () => {
    const app = await shopApp();
    await store.insertAnalyticsEvents([
      opened(app, "a", NOW),
      ...(["home", "product", "account_orders"] as const).map((screen) => ({ ...opened(app, "a", NOW, "screen_view"), screen })),
    ]);
    const { access_token: token } = await signIn("leyla@flowers.test");
    const labels = async (lang: string) => {
      const answer = await call("GET", `apps/${app.id}/analytics`, { token, lang });
      expect(answer.status).toBe(200);
      const body = answer.body as Record<"countries" | "screens" | "platforms", { key: string; label: string }[]>;
      return { countries: body.countries.map((c) => c.label), screens: body.screens.map((s) => s.label).sort(), platforms: body.platforms.map((p) => p.label) };
    };
    expect(await labels("ar")).toEqual({ countries: ["مصر"], screens: ["الرئيسية", "طلباتي", "منتج"], platforms: ["Android"] });
    expect(await labels("tr")).toEqual({ countries: ["Mısır"], screens: ["Ana sayfa", "Bir ürün", "Siparişlerim"], platforms: ["Android"] });
    expect(await labels("en")).toEqual({ countries: ["Egypt"], screens: ["A product", "Home", "My orders"], platforms: ["Android"] });
  });
});
