import { beforeEach, describe, expect, it } from "vitest";
import { activateClient, revealLicenseKey } from "@/lib/admin/clients";
import { registerClient } from "@/lib/auth/accounts";
import { hashPassword } from "@/lib/auth/password";
import { newApp } from "@/lib/app/setup";
import { MemoryStore } from "@/lib/data/memory";
import type { App, Client, License, User } from "@/lib/data/types";
import type { sendPush } from "@/lib/hosted/push";
import type { OwnerDeps } from "@/lib/owner/http";
import { handleOwner } from "@/lib/owner/service";
import { paidOrderSignature } from "@/lib/selling/woo-paid-orders";
import { receiveSiteOrders } from "@/lib/site-orders/receive";
import { siteShops } from "@/lib/site-orders/shops";
import { nextSiteStatuses, SITE_ORDER_STATUS_PREFIX, siteOrderStatusSupported } from "@/lib/site-orders/status";
import { expectOwnerContract } from "./owner-contract";
import { KEY, NOW, days } from "./helpers";

/**
 * 272.8 A website order's status changed from Yallapp Business: offered only
 * when the site's plugin does it, asked of the site signed with the license
 * key, saved once the site has done it, and nothing changed when it hasn't.
 */

const SECRET = "test-signing-secret-0123456789abcdef0123456789";
const PASSWORD = "a-long-owner-password";
const HOUR = 3_600_000;

/** An order as the plugin sends it (docs/api/platform.yaml, sendSiteOrders). */
function wooOrder(id: number, patch: Record<string, unknown> = {}): Record<string, unknown> {
  const at = new Date(NOW.getTime() - HOUR).toISOString();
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
    created_at: at,
    paid_at: at,
    modified_at: at,
    lines: [{ name: "Red roses", quantity: 2, total: "1200.00" }],
    customer: { name: "Mona Hassan", phone: "+20 100 123 4567", email: "mona@example.com" },
    shipping: { city: "Cairo", address: "12 Tahrir St" },
    payment_method: "Cash on delivery",
    via_app: false,
    edit_url: `https://shop.test/wp-admin/admin.php?page=wc-orders&action=edit&id=${id}`,
    ...patch,
  };
}

describe("272.8 the request and what may be offered", () => {
  it("signs as the paid orders do, over its own prefix (the plugin's test has the same vector)", () => {
    const raw = '{"order_id":4521,"status":"completed","by":"Leyla Kaya"}';
    expect(paidOrderSignature("YALL-AB12-CD34-EF56", 1797000000, raw, SITE_ORDER_STATUS_PREFIX)).toBe("d7ffbe67f5983bf059b259b197a7f33eaf61e4ab1707108c4a57c3ba49b6edc9");
    expect(paidOrderSignature("yall-ab12-cd34-ef56", 1797000000, raw, SITE_ORDER_STATUS_PREFIX)).toBe("d7ffbe67f5983bf059b259b197a7f33eaf61e4ab1707108c4a57c3ba49b6edc9");
    // A paid order's signature is another one.
    expect(paidOrderSignature("YALL-AB12-CD34-EF56", 1797000000, raw)).not.toBe("d7ffbe67f5983bf059b259b197a7f33eaf61e4ab1707108c4a57c3ba49b6edc9");
  });

  it("needs plugin 0.4.61 or later, and never moves a refunded order", () => {
    expect(siteOrderStatusSupported("0.4.61")).toBe(true);
    expect(siteOrderStatusSupported("0.5.0")).toBe(true);
    expect(siteOrderStatusSupported("0.4.60")).toBe(false);
    expect(siteOrderStatusSupported("")).toBe(false);
    expect(siteOrderStatusSupported(null)).toBe(false);
    expect(nextSiteStatuses({ status: "processing", group: "processing" })).toEqual(["on-hold", "completed", "cancelled"]);
    expect(nextSiteStatuses({ status: "on-hold", group: "processing" })).toEqual(["processing", "completed", "cancelled"]);
    expect(nextSiteStatuses({ status: "shipped", group: "processing" })).toEqual(["processing", "on-hold", "completed", "cancelled"]);
    expect(nextSiteStatuses({ status: "cancelled", group: "cancelled" })).toEqual(["processing", "on-hold", "completed"]);
    expect(nextSiteStatuses({ status: "refunded", group: "refunded" })).toEqual([]);
    expect(nextSiteStatuses({ status: "pending", group: null })).toEqual([]);
  });
});

describe("272.8 changing a website order's status from Yallapp Business", () => {
  let store: MemoryStore;
  let owner: User;
  let client: Client;
  let wp: App;
  let license: License;
  let key: string;
  /** What the fake site was asked, and how it answers next. */
  let asked: { url: string; headers: Record<string, string>; body: string }[];
  let answer: "ok" | "same" | "throw" | "no_route" | "not_found" | "refused" | "broken";

  const site: NonNullable<OwnerDeps["site"]> = {
    resolve: async () => ["203.0.113.10"],
    fetcher: async (url, init) => {
      const body = String(init?.body ?? "");
      asked.push({ url, headers: init?.headers as Record<string, string>, body });
      const request = JSON.parse(body) as { order_id: number; status: string };
      if (answer === "throw") throw new Error("connect ECONNREFUSED");
      if (answer === "no_route") return Response.json({ code: "rest_no_route", message: "No route was found matching the URL and request method." }, { status: 404 });
      if (answer === "not_found") return Response.json({ code: "order_not_found", message: "This order is not on the site." }, { status: 404 });
      if (answer === "refused") return Response.json({ code: "invalid_status", message: "This order can't move to that status." }, { status: 409 });
      if (answer === "broken") return new Response("<html>Fatal error</html>", { status: 500 });
      const order = wooOrder(request.order_id, {
        status: request.status,
        status_label: request.status === "on-hold" ? "On hold" : request.status[0]!.toUpperCase() + request.status.slice(1),
        modified_at: NOW.toISOString(),
      });
      return Response.json({ status: request.status, changed: answer !== "same", order: { ...order, backfill: false } });
    },
  };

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
    site,
  });

  async function call(method: string, route: string, options: { params?: Record<string, string | number>; token?: string; query?: Record<string, string>; body?: unknown; lang?: string } = {}) {
    const path = route.replace(/\{(\w+)\}/g, (_, name: string) => String(options.params?.[name] ?? `{${name}}`));
    const result = await handleOwner(deps(), { method, path: path.split("/").filter(Boolean), query: new URLSearchParams(options.query ?? {}), body: options.body, token: options.token ?? null, acceptLanguage: options.lang ?? null });
    expectOwnerContract(method, route, result);
    return result as { status: number; body: Record<string, unknown> };
  }

  async function signIn(email: string): Promise<string> {
    const result = await call("POST", "/auth/sign-in", { body: { email, password: PASSWORD, device: { name: "Pixel 8", platform: "android" } } });
    expect(result.status).toBe(200);
    return (result.body as { access_token: string }).access_token;
  }

  async function activate(pluginVersion: string) {
    await store.touchActivation(license.id, { pluginVersion, wpVersion: "6.8", lms: "", store: "woocommerce", bookings: "", lastCheckedAt: NOW });
  }

  /** The website order of WooCommerce order `wooId`, its ID here. */
  async function idOf(wooId: number): Promise<number> {
    const all = await store.listSiteOrders({ appId: wp.id, groups: ["processing", "completed", "cancelled", "refunded"], offset: 0, limit: 50 });
    return all.items.find((o) => o.wooId === wooId)!.id;
  }

  const change = (token: string, id: number, status: unknown) => call("POST", "/apps/{app_id}/site-orders/{order_id}/status", { token, params: { app_id: wp.id, order_id: id }, body: { status } });

  beforeEach(async () => {
    store = new MemoryStore();
    asked = [];
    answer = "ok";
    ({ user: owner, client } = await registerClient(store, { name: "Leyla Kaya", email: "leyla@shop.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW));
    await store.updateUser(owner.id, { passwordHash: await hashPassword(PASSWORD) }, NOW);
    await activateClient(store, { clientId: client.id, plan: "pro", activeUntil: days(30), paymentNote: "" }, KEY, NOW);
    wp = { ...newApp(client.id, "https://shop.test", NOW, "store", null), backend: "wordpress", websiteDoneAt: NOW, appName: "Leyla Flowers", siteUrl: "https://shop.test" };
    await store.createApp(wp);
    if (!(await store.getLicenseForApp(client.id, wp.id))) await activateClient(store, { clientId: client.id, appId: wp.id, plan: "pro", activeUntil: days(30), paymentNote: "" }, KEY, NOW);
    license = (await store.getLicenseForApp(client.id, wp.id))!;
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
          wooOrder(2, { status: "on-hold", status_label: "On hold", created_at: placed(1), modified_at: placed(1) }),
          wooOrder(3, { status: "refunded", status_label: "Refunded", created_at: placed(5), modified_at: placed(5) }),
        ],
      },
      { now: NOW },
    );
    expect(result.status).toBe(200);
  });

  it("offers it on the app and on each order once the site's plugin does it", async () => {
    expect(await siteShops(store, [wp], [license])).toEqual({ shops: [wp.id], statusShops: [wp.id] });
    const token = await signIn("leyla@shop.test");
    const me = await call("GET", "/me", { token });
    const apps = me.body.apps as unknown as { id: string; features: Record<string, boolean> }[];
    expect(apps.find((a) => a.id === wp.id)!.features).toMatchObject({ site_orders: true, site_orders_status: true });
    const list = await call("GET", "/apps/{app_id}/orders", { token, params: { app_id: wp.id }, query: { include: "website" } });
    const items = list.body.items as unknown as { number: string; next_statuses: string[] }[];
    expect(items.map((o) => [o.number, o.next_statuses])).toEqual([
      ["1002", ["processing", "completed", "cancelled"]],
      ["1001", ["on-hold", "completed", "cancelled"]],
      ["1003", []],
    ]);
    const one = await call("GET", "/apps/{app_id}/site-orders/{order_id}", { token, params: { app_id: wp.id, order_id: await idOf(1) } });
    expect(one.body.next_statuses).toEqual(["on-hold", "completed", "cancelled"]);
  });

  it("asks the site, signed with the license key, then saves and answers the order as it is now", async () => {
    const token = await signIn("leyla@shop.test");
    const id = await idOf(1);
    const done = await change(token, id, "completed");
    expect(done).toMatchObject({
      status: 200,
      body: { id, number: "1001", source: "website", status: "completed", status_label: "Completed", next_statuses: ["processing", "on-hold", "cancelled"], website: { status: "completed" } },
    });
    // One request, to the site's own address, signed for this request only.
    expect(asked).toHaveLength(1);
    const request = asked[0]!;
    expect(request.url).toBe("https://shop.test/wp-json/yallapp/v1/store/site-orders/status");
    expect(JSON.parse(request.body)).toEqual({ order_id: 1, status: "completed", by: "Leyla Kaya" });
    const timestamp = Number(request.headers["yallapp-timestamp"]);
    expect(timestamp).toBe(Math.floor(NOW.getTime() / 1000));
    expect(request.headers["yallapp-signature"]).toBe(paidOrderSignature(key, timestamp, request.body, SITE_ORDER_STATUS_PREFIX));
    // Saved: the list says it too, in the Completed tab.
    const saved = (await store.getSiteOrder(wp.id, id))!;
    expect(saved).toMatchObject({ status: "completed", group: "completed", statusLabel: "Completed" });
    expect(saved.siteUpdatedAt.getTime()).toBe(NOW.getTime());
    const completed = await call("GET", "/apps/{app_id}/orders", { token, params: { app_id: wp.id }, query: { include: "website", status: "completed" } });
    expect((completed.body.items as unknown as { number: string }[]).map((o) => o.number)).toEqual(["1001"]);
    // The site's own delivery of the same change, a moment later, changes nothing.
    await receiveSiteOrders(store, { license_key: key, site_url: "https://shop.test/", plugin_version: "0.4.61", orders: [wooOrder(1, { status: "completed", status_label: "Completed", modified_at: NOW.toISOString() })] }, { now: NOW });
    expect((await store.getSiteOrder(wp.id, id))!.status).toBe("completed");
    // Who moved it, on the Team page.
    const activity = await store.listTeamActivity(client.id, { limit: 10 });
    expect(activity.items).toEqual([expect.objectContaining({ action: "order.status", actorId: owner.id, targetType: "site_order", targetId: String(id), summary: "Website order #1001: Completed" })]);
  });

  it("puts an order on hold and cancels one, as WooCommerce's statuses", async () => {
    const token = await signIn("leyla@shop.test");
    const held = await change(token, await idOf(1), "on-hold");
    expect(held.body).toMatchObject({ status: "processing", status_label: "On hold", website: { status: "on-hold" }, next_statuses: ["processing", "completed", "cancelled"] });
    const cancelled = await change(token, await idOf(2), "cancelled");
    expect(cancelled.body).toMatchObject({ status: "cancelled", website: { status: "cancelled" } });
    expect((await store.listTeamActivity(client.id, { limit: 10 })).items.map((a) => a.summary).sort()).toEqual(["Website order #1001: On hold", "Website order #1002: Cancelled"]);
  });

  it("keeps the order as it was when the site doesn't change it, and says why", async () => {
    const token = await signIn("leyla@shop.test");
    const id = await idOf(1);
    const before = await store.getSiteOrder(wp.id, id);
    const cases: [typeof answer, number, string][] = [
      ["throw", 502, "site_unreachable"],
      ["broken", 502, "site_error"],
      ["no_route", 409, "plugin_outdated"],
      ["not_found", 404, "order_not_found"],
      ["refused", 409, "invalid_status"],
    ];
    for (const [mode, status, code] of cases) {
      answer = mode;
      const result = await change(token, id, "completed");
      expect(result, mode).toMatchObject({ status, body: { code } });
      expect(typeof result.body.message).toBe("string");
    }
    expect(await store.getSiteOrder(wp.id, id)).toEqual(before);
    expect((await store.listTeamActivity(client.id, { limit: 10 })).items).toEqual([]);
    // In the person's language.
    answer = "throw";
    const arabic = await call("POST", "/apps/{app_id}/site-orders/{order_id}/status", { token, params: { app_id: wp.id, order_id: id }, body: { status: "completed" }, lang: "ar" });
    expect(arabic.body.message).toBe("تعذّر الوصول إلى موقعك. حاول مرة أخرى، أو غيّر الطلب من ووردبريس.");
  });

  it("takes only the four statuses, never the one it has, nor a refunded order", async () => {
    const token = await signIn("leyla@shop.test");
    for (const status of ["refunded", "pending", "wc-completed", "", 3, null]) {
      expect(await change(token, await idOf(1), status)).toMatchObject({ status: 400, body: { code: "invalid_request" } });
    }
    expect(await change(token, await idOf(1), "processing")).toMatchObject({ status: 409, body: { code: "invalid_status" } });
    expect(await change(token, await idOf(3), "completed")).toMatchObject({ status: 409, body: { code: "invalid_status" } });
    expect(await change(token, 999, "completed")).toMatchObject({ status: 404 });
    expect(asked).toEqual([]);
  });

  it("with an older plugin, offers nothing and asks for the update", async () => {
    await activate("0.4.60");
    const token = await signIn("leyla@shop.test");
    const me = await call("GET", "/me", { token });
    expect((me.body.apps as unknown as { id: string; features: Record<string, boolean> }[]).find((a) => a.id === wp.id)!.features).toMatchObject({ site_orders: true, site_orders_status: false });
    const one = await call("GET", "/apps/{app_id}/site-orders/{order_id}", { token, params: { app_id: wp.id, order_id: await idOf(1) } });
    expect(one.body.next_statuses).toEqual([]);
    expect(await change(token, await idOf(1), "completed")).toMatchObject({ status: 409, body: { code: "plugin_outdated" } });
    expect(asked).toEqual([]);
  });

  it("only for the people with Orders", async () => {
    const staff = await store.createUser({ email: "staff@shop.test", name: "Staff", passwordHash: await hashPassword(PASSWORD), now: NOW });
    await store.saveTeamMember({ clientId: client.id, userId: staff.id, role: "staff", areas: ["media"], appIds: null, addedBy: owner.email, createdAt: NOW, updatedAt: NOW });
    const theirs = await signIn("staff@shop.test");
    expect(await change(theirs, await idOf(1), "completed")).toMatchObject({ status: 403 });
    // A team member with Orders may, and is the one named on the order's note.
    const clerk = await store.createUser({ email: "clerk@shop.test", name: "Omar Clerk", passwordHash: await hashPassword(PASSWORD), now: NOW });
    await store.saveTeamMember({ clientId: client.id, userId: clerk.id, role: "staff", areas: ["orders"], appIds: null, addedBy: owner.email, createdAt: NOW, updatedAt: NOW });
    const clerks = await signIn("clerk@shop.test");
    expect(await change(clerks, await idOf(1), "completed")).toMatchObject({ status: 200 });
    expect(JSON.parse(asked[0]!.body)).toMatchObject({ by: "Omar Clerk" });
    expect(asked).toHaveLength(1);
  });

  it("the same status again on the site changes nothing there and records nothing", async () => {
    answer = "same";
    const token = await signIn("leyla@shop.test");
    expect(await change(token, await idOf(1), "completed")).toMatchObject({ status: 200, body: { status: "completed" } });
    expect((await store.listTeamActivity(client.id, { limit: 10 })).items).toEqual([]);
  });
});
