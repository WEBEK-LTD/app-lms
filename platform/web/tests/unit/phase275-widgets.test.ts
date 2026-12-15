import { readFileSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { activateClient, revealLicenseKey } from "@/lib/admin/clients";
import { registerClient } from "@/lib/auth/accounts";
import { hashPassword } from "@/lib/auth/password";
import { newApp } from "@/lib/app/setup";
import { sha256Hex } from "@/lib/crypto/tokens";
import { MemoryStore } from "@/lib/data/memory";
import { DEFAULT_CATALOG_SETTINGS, type App, type CatalogOrder, type Client, type FoodOrder, type MarketOrder, type Ride, type Shipment, type User } from "@/lib/data/types";
import type { sendPush, ServiceAccount } from "@/lib/hosted/push";
import type { OwnerDeps } from "@/lib/owner/http";
import { WIDGET_KINDS, pushNewSiteOrder, type OwnerPushMessage } from "@/lib/owner/push";
import { handleOwner } from "@/lib/owner/service";
import type { Plan } from "@/lib/plans";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { WIDGET_DAYS, WIDGET_RECENT } from "@/lib/owner/widget";
import { receiveSiteOrders } from "@/lib/site-orders/receive";
import { expectOwnerContract } from "./owner-contract";
import { KEY, NOW, days } from "./helpers";

/** 275 The home-screen widgets: the website's orders counted in, the latest orders and the week, in one `GET /widget`, checked against docs/api/owner.yaml. */

const SECRET = "test-signing-secret-0123456789abcdef0123456789";
const PASSWORD = "a-long-owner-password";
const HOUR = 3_600_000;
const ACCOUNT: ServiceAccount = { project_id: "yallapp-business", client_email: "push@yallapp-business.test", private_key: "-----BEGIN PRIVATE KEY-----\n-----END PRIVATE KEY-----" };

type Body = Record<string, unknown>;
type WidgetApp = {
  id: string;
  orders: number;
  waiting: number;
  sales: { amount_cents: number; currency: string; formatted: string } | null;
  website: { orders: number; waiting: number } | null;
  other_currencies: boolean;
  converted: { sales: boolean; week: boolean; attribution: string; rates_date: string | null } | null;
  recent: { id: number; source: string; number: string; customer: string | null; total: { amount_cents: number; currency: string }; status: string; status_label: string; waiting: boolean; created_at: string }[];
  week: { currency: string | null; total: { amount_cents: number; formatted: string } | null; days: { date: string; amount_cents: number }[] };
};

const place = (address: string) => ({ address, details: null, lat: 30.06, lng: 31.22 });
const ago = (minutes: number) => new Date(NOW.getTime() - minutes * 60_000);

function foodOrder(app: App, minutes: number, patch: Partial<FoodOrder> = {}): Omit<FoodOrder, "id"> {
  return {
    appId: app.id, restaurantId: null, restaurantName: "Koshari Abou Tarek", userId: null, customerName: "Mona Hassan", customerPhone: "+201001112222",
    lines: [{ dishId: 1, name: "Koshari", quantity: 2, choices: [], note: null, unitCents: 150_00 }],
    subtotalCents: 300_00, deliveryFeeCents: 0, totalCents: 300_00, commissionCents: 0, currency: "EGP", paymentMethod: "cash", paymentStatus: "unpaid", orderId: null,
    status: "placed", dropoff: place("12 Tahrir St, Dokki"), zoneId: null, distanceKm: 3, notes: null, readyAt: null, rejection: null, shipmentId: null, rating: null,
    timeline: [], lang: null, createdAt: ago(minutes), updatedAt: ago(minutes), ...patch,
  };
}

function shipment(app: App, minutes: number, patch: Partial<Shipment> = {}): Omit<Shipment, "id"> {
  return {
    appId: app.id, userId: null, senderName: "Nile Books", senderPhone: "+201001112222", serviceId: null, serviceName: "Same day", pickup: place("5 Zamalek St"), dropoff: place("9 Maadi Rd"),
    zoneId: null, zoneName: null, distanceKm: 11, packageSize: "small", packageDescription: null, recipientName: "Omar Said", recipientPhone: "+201003334444", notes: null,
    priceCents: 60_00, currency: "EGP", paymentMethod: "cash", paymentStatus: "unpaid", orderId: null, status: "pending", courierId: null, courierName: null,
    timeline: [], lang: null, createdAt: ago(minutes), updatedAt: ago(minutes), ...patch,
  };
}

function ride(app: App, minutes: number, patch: Partial<Ride> = {}): Omit<Ride, "id"> {
  return {
    appId: app.id, userId: null, riderName: "Sara Adel", riderPhone: "+201001112222", vehicleTypeId: 1, vehicleTypeName: "Economy", vehicleTypeIcon: "directions_car",
    fares: { baseCents: 10_00, perKmCents: 5_00, perMinuteCents: 1_00, minCents: 20_00, waitPerMinuteCents: 1_00 }, fareMode: "upfront",
    pickup: place("Tahrir Square"), dropoff: place("Cairo Tower"), scheduledAt: null, estimateKm: 2.5, estimateMinutes: 9, quotedCents: 45_00, promoCode: null, discountCents: 0,
    previousFeeCents: 0, previousFeeRideId: null, finalCents: null, meterKm: 0, rideMinutes: null, waitMinutes: null, commissionBp: null, commissionCents: null,
    currency: "EGP", paymentMethod: "cash", paymentStatus: "unpaid", orderId: null, status: "searching", pin: null, notes: null, driverId: null, driverName: null,
    offeredTo: null, offerExpiresAt: null, declinedBy: [], searchingSince: ago(minutes), cancellation: null, feeCarriedTo: null, shareToken: null, rating: null,
    timeline: [], lang: null, createdAt: ago(minutes), updatedAt: ago(minutes), ...patch,
  };
}

function marketOrder(app: App, minutes: number, patch: Partial<MarketOrder> = {}): Omit<MarketOrder, "id"> {
  const total = 12_500;
  return {
    appId: app.id, vendorId: null, vendorName: "Fresh Market", vendorKind: "grocery", userId: null, customerName: "Huda Ali", customerPhone: "+96550001111",
    fulfilment: "delivery", deliveryBy: "app", scheduledFor: null, lines: [],
    money: { lines: [], itemsBefore: total, itemDiscounts: 0, items: total, coupon: null, club: 0, delivery: 0, deliveryDiscount: 0, tax: 0, tip: 0, total, wallet: 0, payNow: total, split: { commission: 0, vendorEarns: 0, ownerEarns: 0, collectedBy: "owner", dueToVendor: 0 } } as unknown as MarketOrder["money"],
    currency: "KWD", paymentMethod: "cash", paymentStatus: "unpaid", paymentRef: null, couponCode: null, status: "delivered", dropoff: place("Block 3, Salmiya"), distanceKm: 2,
    notes: null, pickupCode: null, prepMinutes: 15, readyAt: null, rejection: null, shipmentId: null, rating: null, timeline: [], completedAt: ago(minutes), lang: null,
    createdAt: ago(minutes), updatedAt: ago(minutes), ...patch,
  };
}

function wooOrder(id: number, hoursAgo: number, patch: Record<string, unknown> = {}): Record<string, unknown> {
  const at = new Date(NOW.getTime() - hoursAgo * HOUR).toISOString();
  return {
    id,
    number: String(1000 + id),
    status: "processing",
    status_label: "Processing",
    currency: "TRY",
    total: "100.00",
    subtotal: "100.00",
    shipping_total: "0.00",
    discount_total: "0.00",
    tax_total: "0.00",
    refunded_total: "0.00",
    created_at: at,
    paid_at: at,
    modified_at: at,
    lines: [{ name: "Red roses", quantity: 1, total: "100.00" }],
    customer: { name: "Mona Hassan", phone: null, email: null },
    payment_method: "Cash on delivery",
    via_app: false,
    ...patch,
  };
}

describe("275 the widgets' figures", () => {
  let store: MemoryStore;
  let owner: User;
  let client: Client;
  let wp: App;
  let shop: App;

  const deps = (): OwnerDeps => ({
    store,
    now: NOW,
    ip: `198.51.100.${Math.floor(Math.random() * 200) + 1}`,
    signingSecret: SECRET,
    encryptionKey: KEY,
    baseUrl: "https://yallapp.test",
    paymentUrls: {},
    media: null,
    mail: async () => undefined,
    sendPush: (async (_a, targets) => ({ sent: targets.length, invalidTokens: [] })) as typeof sendPush,
  });

  async function call(method: string, route: string, options: { token?: string; query?: Record<string, string>; body?: unknown; check?: boolean } = {}) {
    const result = await handleOwner(deps(), { method, path: route.split("/").filter(Boolean), query: new URLSearchParams(options.query ?? {}), body: options.body, token: options.token ?? null, acceptLanguage: null });
    if (options.check !== false) expectOwnerContract(method, route, result);
    return result as { status: number; body: Body };
  }

  async function widgetToken(email: string): Promise<string> {
    const signed = await call("POST", "/auth/sign-in", { body: { email, password: PASSWORD, device: { name: "Pixel 8", platform: "android" } } });
    const access = (signed.body as { access_token: string }).access_token;
    return ((await call("POST", "/me/widget-token", { token: access })).body as { token: string }).token;
  }

  const widget = async (token: string, appId: string, query: Record<string, string> = {}) => (await call("GET", "/widget", { token, query: { app_id: appId, ...query } })).body.app as unknown as WidgetApp;

  async function addApp(app: Partial<App> & Pick<App, "appType">, plan: Plan = "pro"): Promise<App> {
    const full: App = { ...newApp(client.id, null, NOW, app.appType, app.vertical ?? null), backend: "hosted", websiteDoneAt: NOW, ...app };
    await store.createApp(full);
    if (!(await store.getLicenseForApp(client.id, full.id))) await activateClient(store, { clientId: client.id, appId: full.id, plan, activeUntil: days(30), paymentNote: "" }, KEY, NOW);
    return full;
  }

  async function paidOrder(app: App, cents: number, name: string, at: Date) {
    const order = await store.createCatalogOrder({
      appId: app.id,
      tokenHash: sha256Hex(`o-${name}-${at.getTime()}`),
      userId: null,
      status: "pending",
      lines: [{ productId: 1, name: "Vase", quantity: 1, unitCents: cents, imageAssetId: null, digital: false }],
      subtotalCents: cents,
      shippingCents: 0,
      totalCents: cents,
      currency: "TRY",
      customer: { name, phone: "+905321112233", email: null, city: "Istanbul", address: "Moda" },
      paymentId: null,
      createdAt: at,
      paidAt: null,
      updatedAt: at,
      commissionCents: null,
      itemTransactionIds: null,
      payoutApprovedAt: null,
    } as unknown as Omit<CatalogOrder, "id">);
    await store.payCatalogOrder(app.id, order.id, `PAY-${order.id}`, at);
    return order;
  }

  beforeEach(async () => {
    clearPlatformSettingsCache();
    store = new MemoryStore();
    ({ user: owner, client } = await registerClient(store, { name: "Leyla Kaya", email: "leyla@shop.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW));
    await store.updateUser(owner.id, { passwordHash: await hashPassword(PASSWORD) }, NOW);
    await activateClient(store, { clientId: client.id, plan: "pro", activeUntil: days(30), paymentNote: "" }, KEY, NOW);
    wp = await addApp({ appType: "store", appName: "Leyla Flowers", backend: "wordpress", siteUrl: "https://shop.test" });
    shop = await addApp({ appType: "store", appName: "Leyla Shop", connector: { kind: "catalog" }, catalogSettings: { ...DEFAULT_CATALOG_SETTINGS } });
    const license = (await store.getLicenseForApp(client.id, wp.id))!;
    await store.claimActivation({ licenseId: license.id, siteUrl: "shop.test", siteUrlRaw: "https://shop.test/", pluginVersion: "0.4.61", wpVersion: "6.8", lms: "", store: "woocommerce", bookings: "", activatedAt: NOW, lastCheckedAt: NOW });
    const result = await receiveSiteOrders(
      store,
      {
        license_key: revealLicenseKey(license, KEY),
        site_url: "https://shop.test/",
        plugin_version: "0.4.61",
        orders: [
          // Today (13:00 in Istanbul): two being handled, one done, one waiting for its payment, one cancelled, one in dollars.
          wooOrder(1, 1, { customer: { name: "Ali Demir", phone: null, email: null } }),
          wooOrder(2, 2, { status: "on-hold", status_label: "On hold", total: "250.00" }),
          wooOrder(3, 3, { status: "completed", status_label: "Completed", total: "50.00" }),
          wooOrder(4, 0.5, { status: "pending", total: "999.00" }),
          wooOrder(5, 4, { status: "cancelled", status_label: "Cancelled", total: "70.00" }),
          wooOrder(6, 5, { currency: "USD", total: "20.00" }),
          // Earlier this week, and before it.
          wooOrder(7, 50, { status: "completed", status_label: "Completed", total: "40.00" }),
          wooOrder(8, 24 * 9, { status: "completed", status_label: "Completed", total: "500.00" }),
        ],
      },
      { now: NOW },
    );
    expect(result.status).toBe(200);
  });

  it("counts a WooCommerce shop's website orders: today's real ones, the new ones waiting, its sales in its currency only", async () => {
    const token = await widgetToken("leyla@shop.test");
    const first = await call("GET", "/widget", { token });
    // 214 left a website-only shop off the widget: it is on it now.
    expect((first.body.apps as { id: string }[]).map((a) => a.id)).toEqual(expect.arrayContaining([wp.id, shop.id]));
    const app = await widget(token, wp.id);
    // 1, 2, 3 and 6 (in dollars: counted, its amount not); never the pending or the cancelled one.
    expect(app.orders).toBe(4);
    expect(app.website).toEqual({ orders: 4, waiting: 3 });
    // Being handled or on hold: 1, 2 and 6.
    expect(app.waiting).toBe(3);
    expect(app.sales).toMatchObject({ amount_cents: 40000, currency: "TRY", formatted: "₺400" });
    expect(app.other_currencies).toBe(true);
  });

  it("gives the latest orders, the app's own and the website's, newest first, and the week by day", async () => {
    await paidOrder(shop, 30000, "Sara Yılmaz", new Date(NOW.getTime() - 0.25 * HOUR));
    const token = await widgetToken("leyla@shop.test");
    const site = await widget(token, wp.id);
    expect(site.recent.length).toBeLessThanOrEqual(WIDGET_RECENT);
    expect(site.recent.map((o) => o.number)).toEqual(["1001", "1002", "1003", "1005", "1006", "1007"]);
    expect(site.recent[0]).toMatchObject({ source: "website", customer: "Ali", total: { amount_cents: 10000, currency: "TRY" }, status: "processing", waiting: true });
    expect(site.recent[1]).toMatchObject({ status_label: "On hold", waiting: true });
    expect(site.recent[2]).toMatchObject({ status: "completed", waiting: false });
    expect(site.week.days).toHaveLength(WIDGET_DAYS);
    expect(site.week.days.at(-1)).toEqual({ date: "2026-10-12", amount_cents: 40000 });
    expect(site.week.days.find((d) => d.date === "2026-10-10")).toEqual({ date: "2026-10-10", amount_cents: 4000 });
    // The one nine days ago is outside the week.
    expect(site.week).toMatchObject({ currency: "TRY", total: { amount_cents: 44000 } });

    const own = await widget(token, shop.id);
    expect(own).toMatchObject({ orders: 1, waiting: 1, sales: { amount_cents: 30000 }, website: null, other_currencies: false });
    expect(own.recent).toEqual([expect.objectContaining({ source: "app", customer: "Sara", status: "processing", status_label: "Paid", total: expect.objectContaining({ amount_cents: 30000 }) })]);
    expect(own.week.days.at(-1)!.amount_cents).toBe(30000);
  });

  it("275.8 lists the Studio's orders too: food, a marketplace's, shipments and rides, newest first, each with its source", async () => {
    const food = await addApp({ appType: "food", appName: "Koshari Now", connector: { kind: "restaurants" } }, "studio_1");
    const delivery = await addApp({ appType: "delivery", appName: "Nile Couriers", connector: { kind: "deliveries" } }, "studio_1");
    const rides = await addApp({ appType: "rides", vertical: "taxi", appName: "Cairo Cabs", connector: { kind: "rides" } }, "studio_1");
    const market = await addApp({ appType: "food", vertical: "marketplace", appName: "Souq Kuwait", connector: { kind: "restaurants" } }, "studio_1");

    const placed = await store.createFoodOrder(foodOrder(food, 5));
    const done = await store.createFoodOrder(foodOrder(food, 40, { status: "delivered", customerName: "Karim" }));
    // Waiting for its card payment: not an order yet.
    await store.createFoodOrder(foodOrder(food, 1, { status: "awaiting_payment", paymentMethod: "card" }));
    // A food order's courier job is the food order already; a shipment of its own is listed.
    await store.createShipment(shipment(food, 4, { foodOrderId: placed.id }));
    const parcel = await store.createShipment(shipment(food, 20));
    const waitingParcel = await store.createShipment(shipment(delivery, 15));
    await store.createShipment(shipment(delivery, 2, { status: "awaiting_payment", paymentMethod: "card" }));
    const searching = await store.createRide(ride(rides, 6));
    const finished = await store.createRide(ride(rides, 90, { status: "completed", finalCents: 52_00 }));
    const souq = await store.createMarketOrder(marketOrder(market, 30));

    const token = await widgetToken("leyla@shop.test");
    const foodRows = (await widget(token, food.id)).recent;
    expect(foodRows.map((r) => [r.source, r.number])).toEqual([
      ["food", `F-${1000 + placed.id}`],
      ["delivery", `S-${1000 + parcel.id}`],
      ["food", `F-${1000 + done.id}`],
    ]);
    expect(foodRows[0]).toMatchObject({ id: placed.id, customer: "Mona", total: { amount_cents: 300_00, currency: "EGP" }, status: "placed", status_label: "Waiting for the restaurant", waiting: true });
    expect(foodRows[2]).toMatchObject({ status: "delivered", status_label: "Delivered", waiting: false });

    expect((await widget(token, delivery.id)).recent).toEqual([
      expect.objectContaining({ id: waitingParcel.id, source: "delivery", number: `S-${1000 + waitingParcel.id}`, customer: "Nile", status: "pending", status_label: "Waiting for a courier", waiting: true }),
    ]);
    const rideRows = (await widget(token, rides.id)).recent;
    expect(rideRows.map((r) => [r.source, r.id, r.waiting, r.total.amount_cents])).toEqual([
      ["ride", searching.id, true, 45_00],
      // Done: its fare, not the quote.
      ["ride", finished.id, false, 52_00],
    ]);
    expect(rideRows[0]).toMatchObject({ number: `R-${2000 + searching.id}`, customer: "Sara", status_label: "Looking for a driver" });
    expect((await widget(token, market.id)).recent).toEqual([
      expect.objectContaining({ id: souq.id, source: "market", number: `M-${1000 + souq.id}`, customer: "Huda", total: expect.objectContaining({ amount_cents: 12_500, currency: "KWD" }), status: "delivered", waiting: false }),
    ]);
  });

  it("275.9 converts a website order in another currency at the day's rates for the widgets that show their source, marked ≈", async () => {
    // 1 USD = 40 TRY: the $20 order is ₺800.
    await store.setPlatformSetting("exchangeRates", { rates: { USD: 1, TRY: 40, EUR: 0.9 }, date: "2026-10-12", fetchedAt: NOW.toISOString(), source: "ExchangeRate-API" }, "daily job", NOW);
    clearPlatformSettingsCache();
    const token = await widgetToken("leyla@shop.test");

    // A widget that doesn't show the rates' source: nothing converted, as before.
    const before = await widget(token, wp.id);
    expect(before).toMatchObject({ sales: { amount_cents: 40000, formatted: "₺400" }, other_currencies: true, converted: null });

    const app = await widget(token, wp.id, { rates: "1" });
    expect(app.sales).toEqual({ amount_cents: 120000, currency: "TRY", formatted: "≈ ₺1,200" });
    expect(app.other_currencies).toBe(false);
    expect(app.converted).toEqual({ sales: true, week: true, attribution: "Rates By Exchange Rate API", rates_date: "2026-10-12" });
    expect(app.week.days.at(-1)!.amount_cents).toBe(120000);
    expect(app.week.total).toMatchObject({ amount_cents: 124000, formatted: "≈ ₺1,240" });
    // Counted the same either way.
    expect([app.orders, app.waiting]).toEqual([before.orders, before.waiting]);

    // The team's override replaces the day's rate.
    await store.setPlatformSetting("rateOverrides", { rates: { TRY: 30 } }, "team", NOW);
    clearPlatformSettingsCache();
    expect((await widget(token, wp.id, { rates: "1" })).sales).toMatchObject({ amount_cents: 100000, formatted: "≈ ₺1,000" });
  });

  it("275.9 leaves an order out when its currency has no rate, and says so", async () => {
    await store.setPlatformSetting("exchangeRates", { rates: { USD: 1, EUR: 0.9 }, date: "2026-10-12", fetchedAt: NOW.toISOString(), source: "ExchangeRate-API" }, "daily job", NOW);
    clearPlatformSettingsCache();
    const app = await widget(await widgetToken("leyla@shop.test"), wp.id, { rates: "1" });
    expect(app).toMatchObject({ sales: { amount_cents: 40000, formatted: "₺400" }, other_currencies: true, converted: null, week: { total: { amount_cents: 44000, formatted: "₺440" } } });
  });

  it("keeps the widget token read-only and for the widget alone, and the website's orders for those with Orders", async () => {
    const token = await widgetToken("leyla@shop.test");
    expect(await call("GET", "/apps/{app_id}/orders", { token, query: { include: "website" }, check: false })).toMatchObject({ status: 401 });
    expect(await call("POST", "/me/widget-token", { token, check: false })).toMatchObject({ status: 401 });
    const staff = await store.createUser({ email: "staff@shop.test", name: "Staff", passwordHash: await hashPassword(PASSWORD), now: NOW });
    await store.saveTeamMember({ clientId: client.id, userId: staff.id, role: "staff", areas: ["media"], appIds: null, addedBy: owner.email, createdAt: NOW, updatedAt: NOW });
    const theirs = await call("GET", "/widget", { token: await widgetToken("staff@shop.test") });
    expect(theirs.body).toMatchObject({ apps: [], app: null });
  });

  it("wakes the iPhone's widgets on a new website order too (its push is a new order's, `kind` new_site_order in its data)", async () => {
    expect(WIDGET_KINDS.has("new_order")).toBe(true);
    await store.createOwnerDevice({
      id: "11111111-1111-4111-8111-111111111111",
      userId: owner.id,
      clientId: client.id,
      name: "iPhone",
      platform: "ios",
      appVersion: null,
      language: "en",
      refreshHash: sha256Hex("device"),
      refreshExpiresAt: days(60),
      sessionVersion: owner.sessionVersion,
      pushToken: "token-1",
      pushProvider: "fcm",
      pushPreferences: null,
      createdAt: NOW,
      lastSeenAt: NOW,
    });
    const sent: OwnerPushMessage[] = [];
    const send = (async (_account, targets, message) => {
      sent.push(message as OwnerPushMessage);
      return { sent: targets.length, invalidTokens: [] };
    }) as typeof sendPush;
    const order = (await store.listSiteOrders({ appId: wp.id, groups: ["processing"], offset: 0, limit: 1 })).items[0]!;
    expect(await pushNewSiteOrder({ store, now: NOW, account: ACCOUNT, send }, wp, order)).toBe(1);
    expect(sent[0]).toMatchObject({ contentAvailable: true, data: { kind: "new_site_order" } });
  });
});

describe("275 the widgets on the phones (not compiled here: their wiring)", () => {
  const ROOT = path.resolve(__dirname, "../../../..");
  const read = (file: string) => readFileSync(path.join(ROOT, file), "utf8");

  it("Android: four widgets with the same refresh and configuration, words in English, Arabic and Turkish", () => {
    const manifest = read("business/android/app/src/main/AndroidManifest.xml");
    for (const widget of ["ShopWidget", "LatestOrdersWidget", "WeekWidget", "WaitingWidget"]) expect(manifest).toContain(`android:name=".${widget}"`);
    const kotlin = read("business/android/app/src/main/kotlin/tr/com/yallapp/business/ShopWidget.kt");
    expect(kotlin).toContain("listOf(ShopWidget::class.java, LatestOrdersWidget::class.java, WeekWidget::class.java, WaitingWidget::class.java)");
    expect(read("business/android/app/src/main/kotlin/tr/com/yallapp/business/RingReceiver.kt")).toContain('"new_site_order"');
    // 275.8 Each kind's row opens its own screen (the push data keys the app reads); 275.9 converted money asked for, its source shown.
    for (const key of ['"food" -> "food_order_id"', '"market" -> "market_order_id"', '"delivery" -> "shipment_id"', '"ride" -> "ride_id"', '"website" -> "site_order_id"']) expect(kotlin).toContain(key);
    expect(kotlin).toContain('"?rates=1"');
    for (const layout of ["shop_widget", "shop_widget_wide", "widget_week"]) expect(read(`business/android/app/src/main/res/layout/${layout}.xml`)).toContain('android:id="@+id/widget_rates"');
    const keys = (file: string) => [...read(file).matchAll(/<string name="(\w+)"/g)].map((m) => m[1]).sort();
    const en = keys("business/android/app/src/main/res/values/strings.xml");
    expect(en).toEqual(expect.arrayContaining(["widget_latest_name", "widget_week_name", "widget_waiting_name", "widget_website", "widget_kind_food", "widget_kind_market", "widget_kind_delivery", "widget_kind_ride", "widget_no_orders"]));
    expect(keys("business/android/app/src/main/res/values-ar/strings.xml")).toEqual(en);
    expect(keys("business/android/app/src/main/res/values-tr/strings.xml")).toEqual(en);
  });

  it("iOS: the widgets in the extension, their words in three languages, and the App Group", () => {
    expect(read("business/ios/Runner.xcodeproj/project.pbxproj")).toContain("/* MoreWidgets.swift in Sources */,");
    const bundle = read("business/ios/ShopWidget/ShopWidget.swift");
    for (const widget of ["ShopWidget()", "LatestOrdersWidget()", "WeekWidget()", "WaitingWidget()", "OrderLiveActivity()"]) expect(bundle).toContain(widget);
    const keys = (lang: string) => [...read(`business/ios/ShopWidget/${lang}.lproj/Localizable.strings`).matchAll(/^"([\w.]+)" =/gm)].map((m) => m[1]).sort();
    expect(keys("en")).toEqual(expect.arrayContaining(["widget.latest.name", "widget.week.name", "widget.waitingName", "widget.website", "widget.kind.food", "widget.kind.market", "widget.kind.delivery", "widget.kind.ride", "widget.noOrders"]));
    const shared = read("business/ios/Shared/WidgetShared.swift");
    for (const key of ['case "food": key = "food_order_id"', 'case "market": key = "market_order_id"', 'case "delivery": key = "shipment_id"', 'case "ride": key = "ride_id"', 'URLQueryItem(name: "rates", value: "1")']) expect(shared).toContain(key);
    expect(keys("ar")).toEqual(keys("en"));
    expect(keys("tr")).toEqual(keys("en"));
    for (const plist of ["business/ios/Runner/Info.plist", "business/ios/ShopWidget/Info.plist"]) expect(read(plist)).toContain("<key>YBAppGroup</key>\n\t<string>group.tr.com.yallapp.business</string>");
    // The entitlement only once every profile carries the group: never a build that fails for want of it.
    for (const file of ["business/ios/Runner/Runner.entitlements", "business/ios/ShopWidget/ShopWidget.entitlements"]) expect(read(file)).not.toContain("application-groups");
    const fastfile = read("build/fastlane/Fastfile");
    expect(fastfile).toContain('app_group: "group.#{BUSINESS_ID}"');
    expect(fastfile).toContain("Spaceship::ConnectAPI::BundleIdCapability::Type::APP_GROUPS");
    expect(fastfile).toContain('dig("Entitlements", "com.apple.security.application-groups")');
  });
});
