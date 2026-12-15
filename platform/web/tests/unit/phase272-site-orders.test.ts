import { beforeEach, describe, expect, it } from "vitest";
import { activateClient, revealLicenseKey } from "@/lib/admin/clients";
import { hasSiteOrders } from "@/lib/app/areas";
import { registerClient } from "@/lib/auth/accounts";
import { hashPassword } from "@/lib/auth/password";
import { newApp } from "@/lib/app/setup";
import { sha256Hex } from "@/lib/crypto/tokens";
import { MemoryStore } from "@/lib/data/memory";
import { DEFAULT_CATALOG_SETTINGS, type App, type CatalogOrder, type Client, type License, type SiteOrder, type User } from "@/lib/data/types";
import type { sendPush, ServiceAccount } from "@/lib/hosted/push";
import type { OwnerDeps } from "@/lib/owner/http";
import { pushNewSiteOrder, type OwnerPushDeps, type OwnerPushMessage } from "@/lib/owner/push";
import { handleOwner } from "@/lib/owner/service";
import { siteGroupsOf } from "@/lib/owner/site-orders";
import { minorOf, parseSiteOrder, receiveSiteOrders, siteOrderGroup } from "@/lib/site-orders/receive";
import { siteShopApps } from "@/lib/site-orders/shops";
import { expectOwnerContract } from "./owner-contract";
import { expectPlatformContract } from "./platform-contract";
import { KEY, NOW, days } from "./helpers";

/** 272 The website's WooCommerce orders: the plugin's deliveries, the owner's push, Yallapp Business's list and order, checked against the contracts. */

const SECRET = "test-signing-secret-0123456789abcdef0123456789";
const PASSWORD = "a-long-owner-password";
const ACCOUNT: ServiceAccount = { project_id: "yallapp-business", client_email: "push@yallapp-business.test", private_key: "-----BEGIN PRIVATE KEY-----\n-----END PRIVATE KEY-----" };
const HOUR = 3_600_000;

/** An order as the plugin sends it (docs/api/platform.yaml, sendSiteOrders). */
function wooOrder(id: number, patch: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id,
    number: String(1000 + id),
    status: "processing",
    status_label: "Processing",
    currency: "TRY",
    total: "1250.00",
    subtotal: "1200.00",
    shipping_total: "50.00",
    discount_total: "0.00",
    tax_total: "0.00",
    refunded_total: "0.00",
    created_at: new Date(NOW.getTime() - HOUR).toISOString(),
    paid_at: new Date(NOW.getTime() - HOUR).toISOString(),
    modified_at: new Date(NOW.getTime() - HOUR).toISOString(),
    lines: [
      { name: "Red roses", quantity: 2, total: "1000.00" },
      { name: "Card", quantity: 1, total: "200.00" },
    ],
    customer: { name: "Mona Hassan", phone: "+20 100 123 4567", email: "mona@example.com" },
    shipping: { city: "Cairo", address: "12 Tahrir St" },
    payment_method: "Cash on delivery",
    via_app: false,
    edit_url: `https://shop.test/wp-admin/admin.php?page=wc-orders&action=edit&id=${id}`,
    ...patch,
  };
}

describe("272 reading the plugin's orders", () => {
  it("puts WooCommerce's statuses in Yallapp Business's tabs, and keeps unpaid ones out", () => {
    expect(siteOrderGroup("processing")).toBe("processing");
    expect(siteOrderGroup("on-hold")).toBe("processing");
    expect(siteOrderGroup("shipped")).toBe("processing");
    expect(siteOrderGroup("completed")).toBe("completed");
    expect(siteOrderGroup("cancelled")).toBe("cancelled");
    expect(siteOrderGroup("refunded")).toBe("refunded");
    for (const status of ["pending", "failed", "checkout-draft", "trash"]) expect(siteOrderGroup(status)).toBeNull();
    // The In progress tab asks for pending and processing; no status: every tab.
    expect(siteGroupsOf(["pending", "processing"])).toEqual(["processing"]);
    expect(siteGroupsOf(["completed"])).toEqual(["completed"]);
    expect(siteGroupsOf([])).toEqual(["processing", "completed", "cancelled", "refunded"]);
  });

  it("reads amounts in each currency's own minor units", () => {
    expect(minorOf("1250.00", "TRY")).toBe(125000);
    expect(minorOf("1.250", "KWD")).toBe(1250);
    expect(minorOf("1250", "JPY")).toBe(1250);
    expect(minorOf(19.99, "USD")).toBe(1999);
    expect(minorOf("12,50", "TRY")).toBeNull();
    expect(minorOf(null, "TRY")).toBeNull();
  });

  it("checks each order, keeps the edit link on the site's own address and strips markup", () => {
    const order = parseSiteOrder(wooOrder(7, { status: "wc-on-hold", customer: { name: "<b>Mona</b>", email: "mona@example.com" } }), "app-1", "shop.test", NOW)!;
    expect(order).toMatchObject({ wooId: 7, number: "1007", status: "on-hold", group: "processing", totalMinor: 125000, shippingMinor: 5000, customer: { name: "Mona", phone: null }, viaApp: false, backfill: false });
    expect(order.editUrl).toBe("https://shop.test/wp-admin/admin.php?page=wc-orders&action=edit&id=7");
    expect(parseSiteOrder(wooOrder(7, { customer: { name: "<scr<script>ipt>Mona" } }), "app-1", "shop.test", NOW)!.customer!.name).toBe("iptMona");
    expect(order.lines).toEqual([
      { name: "Red roses", quantity: 2, totalMinor: 100000 },
      { name: "Card", quantity: 1, totalMinor: 20000 },
    ]);
    expect(parseSiteOrder(wooOrder(7, { edit_url: "https://evil.test/wp-admin/post.php?post=7" }), "app-1", "shop.test", NOW)!.editUrl).toBeNull();
    expect(parseSiteOrder(wooOrder(7, { edit_url: "javascript:alert(1)" }), "app-1", "shop.test", NOW)!.editUrl).toBeNull();
    expect(parseSiteOrder(wooOrder(7), "app-1", "www.shop.test/store", NOW)!.editUrl).not.toBeNull();
    for (const broken of [{ id: 0 }, { currency: "XX" }, { total: "lots" }, { created_at: "yesterday" }, { status: "Not A Status!" }]) {
      expect(parseSiteOrder(wooOrder(7, broken), "app-1", "shop.test", NOW)).toBeNull();
    }
  });
});

describe("272 the plugin's deliveries", () => {
  let store: MemoryStore;
  let app: App;
  let license: License;
  let key: string;
  let pushed: SiteOrder[];

  async function setup(storeName = "woocommerce") {
    store = new MemoryStore();
    pushed = [];
    const { client } = await registerClient(store, { name: "Leyla", email: "leyla@shop.test", whatsapp: "+905446731942", siteUrl: "https://shop.test", password: null }, NOW);
    await activateClient(store, { clientId: client.id, plan: "pro", activeUntil: days(30), paymentNote: "" }, KEY, NOW);
    app = { ...newApp(client.id, "https://shop.test", NOW, "store"), backend: "wordpress", appName: "Leyla Flowers" };
    await store.createApp(app);
    license = (await store.getLicenseForApp(client.id, app.id))!;
    await store.claimActivation({ licenseId: license.id, siteUrl: "shop.test", siteUrlRaw: "https://shop.test/", pluginVersion: "0.4.61", wpVersion: "6.8", lms: "", store: storeName, bookings: "", activatedAt: NOW, lastCheckedAt: NOW });
    key = revealLicenseKey(license, KEY);
  }

  const send = (orders: unknown[], now = NOW, site = "https://shop.test/") =>
    receiveSiteOrders(store, { license_key: key, site_url: site, plugin_version: "0.4.61", orders }, { now, notify: async (_app, order) => void pushed.push(order) });

  beforeEach(async () => {
    await setup();
  });

  it("keeps one order per WooCommerce order, and the newest change of it", async () => {
    const first = await send([wooOrder(1), wooOrder(2, { status: "pending" }), { id: "x" }]);
    expect(first).toEqual({ status: 200, body: { saved: 2, skipped: 1 } });
    expectPlatformContract("POST", "/store/site-orders", first);
    const later = new Date(NOW.getTime() + 60_000);
    await send([wooOrder(1, { status: "completed", status_label: "Completed", modified_at: later.toISOString() })], later);
    // An older delivery arriving late changes nothing.
    await send([wooOrder(1, { status: "processing", modified_at: NOW.toISOString() })], later);
    const { items, total } = await store.listSiteOrders({ appId: app.id, groups: ["processing", "completed", "cancelled", "refunded"], offset: 0, limit: 10 });
    expect(total).toBe(1);
    expect(items[0]).toMatchObject({ wooId: 1, status: "completed", group: "completed", statusLabel: "Completed" });
    // The pending one is kept, not listed.
    expect((await store.listSiteOrders({ appId: app.id, groups: ["processing"], offset: 0, limit: 10 })).total).toBe(0);
  });

  it("pushes a new order once, never one from the backfill or one first heard of days later", async () => {
    await send([wooOrder(1)]);
    await send([wooOrder(1, { status_label: "Still processing", modified_at: NOW.toISOString() })]);
    expect(pushed.map((o) => o.wooId)).toEqual([1]);
    await send([wooOrder(2, { backfill: true }), wooOrder(3, { created_at: days(-5).toISOString(), modified_at: NOW.toISOString() })]);
    expect(pushed.map((o) => o.wooId)).toEqual([1]);
    expect((await store.listSiteOrders({ appId: app.id, groups: ["processing"], offset: 0, limit: 10 })).total).toBe(3);
  });

  it("pushes an order waiting for its payment once it is paid", async () => {
    await send([wooOrder(4, { status: "pending", paid_at: null })]);
    expect(pushed).toEqual([]);
    const paid = new Date(NOW.getTime() + 5 * 60_000);
    await send([wooOrder(4, { modified_at: paid.toISOString() })], paid);
    expect(pushed.map((o) => [o.wooId, o.group])).toEqual([[4, "processing"]]);
  });

  it("answers only the site the license is active on", async () => {
    expect(await send([wooOrder(1)], NOW, "https://elsewhere.test/")).toMatchObject({ status: 403, body: { code: "license_inactive" } });
    const other = `${key.slice(0, -1)}${key.endsWith("A") ? "B" : "A"}`;
    expect(await receiveSiteOrders(store, { license_key: other, site_url: "https://shop.test/", plugin_version: "0.4.61", orders: [] }, { now: NOW })).toMatchObject({ status: 404 });
    expect(await send(Array.from({ length: 51 }, (_, i) => wooOrder(i + 1)))).toMatchObject({ status: 400 });
    expect(pushed).toEqual([]);
  });

  it("lists a WordPress app's website orders only when its site runs WooCommerce", async () => {
    expect(hasSiteOrders(app, { store: "woocommerce" })).toBe(true);
    expect(hasSiteOrders(app, { store: "" })).toBe(false);
    expect(hasSiteOrders({ backend: "hosted" }, { store: "woocommerce" })).toBe(false);
    expect(await siteShopApps(store, [app], [license])).toEqual([app.id]);
    await setup("");
    expect(await siteShopApps(store, [app], [license])).toEqual([]);
  });
});

describe("272 the owner's push", () => {
  let store: MemoryStore;
  let user: User;
  let client: Client;
  let app: App;
  let sent: ({ targets: unknown[] } & OwnerPushMessage)[];
  const send = (async (_account, targets, message) => {
    sent.push({ targets, ...(message as OwnerPushMessage) });
    return { sent: targets.length, invalidTokens: [] };
  }) as typeof sendPush;
  const deps = (): OwnerPushDeps => ({ store, now: NOW, account: ACCOUNT, send });

  beforeEach(async () => {
    store = new MemoryStore();
    sent = [];
    ({ user, client } = await registerClient(store, { name: "Leyla", email: "leyla@shop.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW));
    await activateClient(store, { clientId: client.id, plan: "pro", activeUntil: days(30), paymentNote: "" }, KEY, NOW);
    app = { ...newApp(client.id, "https://shop.test", NOW, "store"), backend: "wordpress", appName: "Leyla Flowers" };
    await store.createApp(app);
    await store.createOwnerDevice({
      id: "11111111-1111-4111-8111-111111111111",
      userId: user.id,
      clientId: client.id,
      name: "Pixel",
      platform: "android",
      appVersion: null,
      language: "en",
      refreshHash: sha256Hex("device"),
      refreshExpiresAt: days(60),
      sessionVersion: user.sessionVersion,
      pushToken: "token-1",
      pushProvider: "fcm",
      pushPreferences: null,
      createdAt: NOW,
      lastSeenAt: NOW,
    });
  });

  const order = { id: 9, number: "1042", totalMinor: 125000, currency: "TRY", viaApp: false } as SiteOrder;

  it("says a new website order with its total, and opens it", async () => {
    expect(await pushNewSiteOrder(deps(), app, order)).toBe(1);
    expect(sent[0]).toMatchObject({ title: "New website order 1042", body: "Leyla Flowers: ₺1,250, on your website", data: { type: "owner", kind: "new_site_order", app_id: app.id, site_order_id: "9", order_value: "1250", order_total: "₺1,250" } });
    sent = [];
    await pushNewSiteOrder(deps(), app, { ...order, viaApp: true });
    expect(sent[0]!.body).toBe("Leyla Flowers: ₺1,250, placed in the app");
  });

  it("goes under the owner's New orders switch", async () => {
    await store.updateOwnerDevice("11111111-1111-4111-8111-111111111111", { pushPreferences: { new_order: false } });
    expect(await pushNewSiteOrder(deps(), app, order)).toBe(0);
    expect(sent).toEqual([]);
  });
});

describe("272 the website's orders in Yallapp Business", () => {
  let store: MemoryStore;
  let owner: User;
  let client: Client;
  let wp: App;
  let shop: App;
  let key: string;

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

  async function call(method: string, route: string, options: { params?: Record<string, string | number>; token?: string; query?: Record<string, string>; body?: unknown } = {}) {
    const path = route.replace(/\{(\w+)\}/g, (_, name: string) => String(options.params?.[name] ?? `{${name}}`));
    const result = await handleOwner(deps(), { method, path: path.split("/").filter(Boolean), query: new URLSearchParams(options.query ?? {}), body: options.body, token: options.token ?? null, acceptLanguage: null });
    expectOwnerContract(method, route, result);
    return result as { status: number; body: Record<string, unknown> };
  }

  async function signIn(email: string): Promise<string> {
    const result = await call("POST", "/auth/sign-in", { body: { email, password: PASSWORD, device: { name: "Pixel 8", platform: "android" } } });
    expect(result.status).toBe(200);
    return (result.body as { access_token: string }).access_token;
  }

  async function addApp(app: Partial<App> & Pick<App, "appType">): Promise<App> {
    const full: App = { ...newApp(client.id, null, NOW, app.appType, null), backend: "hosted", websiteDoneAt: NOW, ...app };
    await store.createApp(full);
    if (!(await store.getLicenseForApp(client.id, full.id))) await activateClient(store, { clientId: client.id, appId: full.id, plan: "pro", activeUntil: days(30), paymentNote: "" }, KEY, NOW);
    return full;
  }

  beforeEach(async () => {
    store = new MemoryStore();
    ({ user: owner, client } = await registerClient(store, { name: "Leyla Kaya", email: "leyla@shop.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW));
    await store.updateUser(owner.id, { passwordHash: await hashPassword(PASSWORD) }, NOW);
    await activateClient(store, { clientId: client.id, plan: "pro", activeUntil: days(30), paymentNote: "" }, KEY, NOW);
    wp = await addApp({ appType: "store", appName: "Leyla Flowers", backend: "wordpress", siteUrl: "https://shop.test" });
    shop = await addApp({ appType: "store", appName: "Leyla Shop", connector: { kind: "catalog" }, catalogSettings: { ...DEFAULT_CATALOG_SETTINGS } });
    const license = (await store.getLicenseForApp(client.id, wp.id))!;
    await store.claimActivation({ licenseId: license.id, siteUrl: "shop.test", siteUrlRaw: "https://shop.test/", pluginVersion: "0.4.61", wpVersion: "6.8", lms: "", store: "woocommerce", bookings: "", activatedAt: NOW, lastCheckedAt: NOW });
    key = revealLicenseKey(license, KEY);
    const placed = (hours: number) => new Date(NOW.getTime() - hours * HOUR).toISOString();
    const result = await receiveSiteOrders(
      store,
      {
        license_key: key,
        site_url: "https://shop.test/",
        plugin_version: "0.4.61",
        orders: [
          wooOrder(1, { created_at: placed(3), modified_at: placed(3) }),
          wooOrder(2, { status: "on-hold", status_label: "On hold", created_at: placed(1), modified_at: placed(1), via_app: true, customer: { name: "Ali Demir", phone: "+90 532 000 1122", email: "ali@example.com" } }),
          wooOrder(3, { status: "completed", status_label: "Completed", created_at: placed(5), modified_at: placed(5) }),
          wooOrder(4, { status: "pending", created_at: placed(2), modified_at: placed(2) }),
        ],
      },
      { now: NOW },
    );
    expect(result.status).toBe(200);
  });

  it("marks the app as having website orders, and keeps them from older versions", async () => {
    const token = await signIn("leyla@shop.test");
    const me = await call("GET", "/me", { token });
    const apps = me.body.apps as unknown as { id: string; features: Record<string, boolean> }[];
    expect(apps.find((a) => a.id === wp.id)!.features).toMatchObject({ orders: false, site_orders: true });
    expect(apps.find((a) => a.id === shop.id)!.features).toMatchObject({ orders: true, site_orders: false });
    // Without `include`, as Yallapp Business before 272 asks: the app's own orders only (none here).
    expect(await call("GET", "/apps/{app_id}/orders", { token, params: { app_id: wp.id } })).toMatchObject({ status: 404, body: { code: "not_available" } });
    const own = await call("GET", "/apps/{app_id}/orders", { token, params: { app_id: shop.id }, query: { include: "website" } });
    expect(own).toMatchObject({ status: 200, body: { total: 0, items: [] } });
  });

  it("lists them newest first, marked as the website's, by tab and by search", async () => {
    const token = await signIn("leyla@shop.test");
    const all = await call("GET", "/apps/{app_id}/orders", { token, params: { app_id: wp.id }, query: { include: "website" } });
    const items = all.body.items as unknown as Record<string, unknown>[];
    expect(all.body.total).toBe(3);
    expect(items.map((o) => o.number)).toEqual(["1002", "1001", "1003"]);
    expect(items[0]).toMatchObject({
      source: "website",
      status: "processing",
      status_label: "On hold",
      // 272.8 WooCommerce's statuses it may move to (phase272-site-order-status.test.ts).
      next_statuses: ["processing", "completed", "cancelled"],
      next_stages: [],
      shippable: false,
      total: { amount_cents: 125000, currency: "TRY" },
      customer: { name: "Ali Demir", phone: "+90 532 000 1122", email: "ali@example.com", city: "Cairo", address: "12 Tahrir St" },
      website: { status: "on-hold", payment_method: "Cash on delivery", via_app: true, edit_url: "https://shop.test/wp-admin/admin.php?page=wc-orders&action=edit&id=2" },
    });
    const inProgress = await call("GET", "/apps/{app_id}/orders", { token, params: { app_id: wp.id }, query: { include: "website", status: "pending,processing" } });
    expect((inProgress.body.items as unknown as { number: string }[]).map((o) => o.number)).toEqual(["1002", "1001"]);
    const page2 = await call("GET", "/apps/{app_id}/orders", { token, params: { app_id: wp.id }, query: { include: "website", per_page: "2", page: "2" } });
    expect((page2.body.items as unknown as { number: string }[]).map((o) => o.number)).toEqual(["1003"]);
    const found = await call("GET", "/apps/{app_id}/orders", { token, params: { app_id: wp.id }, query: { include: "website", q: "ali" } });
    expect((found.body.items as unknown as { number: string }[]).map((o) => o.number)).toEqual(["1002"]);
    const byPhone = await call("GET", "/apps/{app_id}/orders", { token, params: { app_id: wp.id }, query: { include: "website", q: "0001122" } });
    expect(byPhone.body.total).toBe(1);
  });

  it("marks the app's own orders as the app's", async () => {
    const order = await store.createCatalogOrder({
      appId: shop.id,
      tokenHash: sha256Hex("o-1"),
      userId: null,
      status: "pending",
      lines: [{ productId: 1, name: "Vase", quantity: 1, unitCents: 30000, imageAssetId: null, digital: false }],
      subtotalCents: 30000,
      shippingCents: 0,
      totalCents: 30000,
      currency: "TRY",
      customer: { name: "Sara", phone: "+905321112233", email: "sara@example.com", city: "Istanbul", address: "Moda" },
      paymentId: null,
      createdAt: NOW,
      paidAt: null,
      updatedAt: NOW,
      commissionCents: null,
      itemTransactionIds: null,
      payoutApprovedAt: null,
    } as unknown as Omit<CatalogOrder, "id">);
    await store.payCatalogOrder(shop.id, order.id, "PAY-1", NOW);
    const token = await signIn("leyla@shop.test");
    const list = await call("GET", "/apps/{app_id}/orders", { token, params: { app_id: shop.id } });
    expect((list.body.items as unknown as { source: string }[]).map((o) => o.source)).toEqual(["app"]);
  });

  it("opens one, and only for the people with Orders", async () => {
    const token = await signIn("leyla@shop.test");
    const all = await call("GET", "/apps/{app_id}/orders", { token, params: { app_id: wp.id }, query: { include: "website" } });
    const id = (all.body.items as unknown as { id: number }[])[0]!.id;
    const one = await call("GET", "/apps/{app_id}/site-orders/{order_id}", { token, params: { app_id: wp.id, order_id: id } });
    expect(one).toMatchObject({ status: 200, body: { id, number: "1002", source: "website", lines: [{ name: "Red roses", quantity: 2, unit: { amount_cents: 50000 } }, { name: "Card" }] } });
    // The pending one isn't an order yet; another app's ID isn't this app's.
    const pending = (await store.listSiteOrders({ appId: wp.id, groups: ["processing", "completed", "cancelled", "refunded"], offset: 0, limit: 10 })).items.length;
    expect(pending).toBe(3);
    expect(await call("GET", "/apps/{app_id}/site-orders/{order_id}", { token, params: { app_id: wp.id, order_id: 4 } })).toMatchObject({ status: 404 });
    expect(await call("GET", "/apps/{app_id}/site-orders/{order_id}", { token, params: { app_id: shop.id, order_id: id } })).toMatchObject({ status: 404 });
    // A team member without Orders: asked to ask the owner.
    const staff = await store.createUser({ email: "staff@shop.test", name: "Staff", passwordHash: await hashPassword(PASSWORD), now: NOW });
    await store.saveTeamMember({ clientId: client.id, userId: staff.id, role: "staff", areas: ["media"], appIds: null, addedBy: owner.email, createdAt: NOW, updatedAt: NOW });
    const theirs = await signIn("staff@shop.test");
    expect(await call("GET", "/apps/{app_id}/orders", { token: theirs, params: { app_id: wp.id }, query: { include: "website" } })).toMatchObject({ status: 403 });
    expect(await call("GET", "/apps/{app_id}/site-orders/{order_id}", { token: theirs, params: { app_id: wp.id, order_id: id } })).toMatchObject({ status: 403 });
  });
});
