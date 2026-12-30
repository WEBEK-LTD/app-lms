import { beforeEach, describe, expect, it } from "vitest";
import { recordBankTransfer } from "@/lib/billing/bank-transfer";
import { sha256Hex } from "@/lib/crypto/tokens";
import type { App, CatalogOrder, FoodOrder } from "@/lib/data/types";
import { handleOwner } from "@/lib/owner/service";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { KEY, NOW } from "./helpers";
import { expectOwnerContract } from "./owner-contract";
import { phoneWith, world, type Phone } from "./owner-content-kit";

/** 315 Yallapp Business on the watch: its own token, the day, the orders and their next step. */

const SECRET = "test-signing-secret-0123456789abcdef0123456789";
const place = (address: string) => ({ address, details: null, lat: 30.06, lng: 31.22 });

async function setUp(app: Partial<App> & Pick<App, "appType">, language: "en" | "ar" | "tr" = "en") {
  const phone = await phoneWith(app, language);
  const minted = await phone.call("POST", "me/watch-token");
  expectOwnerContract("post", "/me/watch-token", minted);
  const watch = async (method: string, path: string, body?: unknown, options: { app?: string; token?: string; now?: Date } = {}) => {
    const result = await handleOwner(
      { store: world.store, now: options.now ?? NOW, ip: "198.51.100.7", signingSecret: SECRET, encryptionKey: KEY, baseUrl: "https://yallapp.test", paymentUrls: {}, media: null, mail: async () => undefined },
      { method, path: path.split("/"), query: new URLSearchParams({ app_id: options.app ?? phone.app.id }), body, token: options.token ?? minted.body.token, acceptLanguage: language },
    );
    const parts = path.split("/");
    if (parts.length === 1) expectOwnerContract("get", "/watch", result);
    else if (parts.length === 4 && result.status !== 401 && result.status !== 405) expectOwnerContract(method.toLowerCase(), "/watch/orders/{source}/{order_id}", result);
    return result as { status: number; body: any }; // eslint-disable-line @typescript-eslint/no-explicit-any
  };
  return { phone, watch, token: minted.body.token as string };
}

async function paid(phone: Phone, minutes = 5): Promise<CatalogOrder> {
  const at = new Date(NOW.getTime() - minutes * 60_000);
  const order = await world.store.createCatalogOrder({
    appId: phone.app.id, tokenHash: sha256Hex(`order-${Math.random()}`), userId: null, status: "pending",
    lines: [{ productId: 999, name: "Linen shirt", quantity: 2, unitCents: 12_500, imageAssetId: null, digital: false }],
    subtotalCents: 25_000, shippingCents: 0, totalCents: 25_000, currency: "TRY",
    customer: { name: "Mona Hassan", phone: "+201001234567", email: "mona@example.com", city: "Cairo", address: "12 Tahrir St" },
    paymentId: null, createdAt: at, paidAt: null, updatedAt: at, commissionCents: null, itemTransactionIds: null, payoutApprovedAt: null, paymentProvider: "fawaterk", providerRef: "5001",
  } as Omit<CatalogOrder, "id">);
  await world.store.payCatalogOrder(phone.app.id, order.id, "PAY-1", at);
  return order;
}

function food(app: App): Omit<FoodOrder, "id"> {
  return {
    appId: app.id, restaurantId: null, restaurantName: "Koshari House", userId: null, customerName: "Mona Hassan", customerPhone: "+201001112222",
    lines: [{ dishId: 1, name: "Koshari", quantity: 2, choices: ["Large"], note: "No onions", unitCents: 150_00 }],
    subtotalCents: 300_00, deliveryFeeCents: 0, totalCents: 300_00, commissionCents: 0, currency: "EGP", paymentMethod: "cash", paymentStatus: "unpaid", orderId: null,
    status: "placed", dropoff: place("12 Tahrir St, Dokki"), zoneId: null, distanceKm: 3, notes: "Ring twice", readyAt: null, rejection: null, shipmentId: null, rating: null,
    timeline: [], lang: null, createdAt: NOW, updatedAt: NOW,
  };
}

beforeEach(() => clearPlatformSettingsCache());

describe("315 the watch", () => {
  it("shows the day and more of the latest orders, with a token that opens nothing else", async () => {
    const { phone, watch, token } = await setUp({ appType: "store", connector: { kind: "catalog" }, appName: "Kaya" });
    for (let i = 0; i < 9; i++) await paid(phone, i + 1);
    const day = await watch("GET", "watch");
    expect(day.body.app).toMatchObject({ id: phone.app.id, orders: 9, waiting: 9, sales: { amount_cents: 225_000 } });
    expect(day.body.app.recent).toHaveLength(9);
    expect((await phone.call("GET", "me", { token })).status).toBe(401);
    expect((await phone.call("GET", "widget", { token })).status).toBe(401);
    expect((await watch("GET", "watch", undefined, { token: phone.token })).status).toBe(401);
    expect((await watch("GET", "watch", undefined, { token: `${token.slice(0, -1)}${token.endsWith("A") ? "B" : "A"}` })).status).toBe(401);
    expect((await watch("GET", "watch", undefined, { now: new Date(NOW.getTime() + 31 * 86_400_000) })).status).toBe(401);
    // The phone signed out: its watch too.
    await phone.call("POST", "auth/sign-out");
    expect((await watch("GET", "watch")).status).toBe(401);
  });

  it("opens a shop's order and completes it, never cancelling from the wrist", async () => {
    const { phone, watch } = await setUp({ appType: "store", connector: { kind: "catalog" }, appName: "Kaya" });
    const order = await paid(phone);
    const path = `watch/orders/app/${order.id}`;
    const open = await watch("GET", path);
    expect(open.body).toMatchObject({ source: "app", customer: "Mona Hassan", phone: "+201001234567", address: "12 Tahrir St, Cairo", lines: [{ quantity: 2, name: "Linen shirt" }], total: { amount_cents: 25_000 }, actions: [{ id: "completed", label: "Mark completed" }] });
    expect((await watch("POST", path, { action: "cancelled" })).status).toBe(409);
    expect((await world.store.getCatalogOrder(phone.app.id, order.id))!.status).toBe("processing");
    expect((await watch("POST", path, { action: "completed" })).body).toMatchObject({ status_label: "Completed", actions: [] });
    expect((await world.store.getCatalogOrder(phone.app.id, order.id))!.status).toBe("completed");
    expect((await watch("GET", path, undefined, { app: "another-app" })).status).toBe(404);
    expect((await watch("GET", "watch/orders/toString/1")).status).toBe(404);
    expect((await watch("GET", "watch/orders")).status).toBe(404);
    expect((await watch("DELETE", path)).status).toBe(405);
  });

  it("accepts a food order with its minutes, in the person's language", async () => {
    const { phone, watch } = await setUp({ appType: "food", connector: { kind: "restaurants" }, appName: "Koshari" }, "ar");
    const order = await world.store.createFoodOrder(food(phone.app));
    const path = `watch/orders/food/${order.id}`;
    const open = await watch("GET", path);
    expect(open.body).toMatchObject({ customer: "Mona Hassan", note: "Ring twice", lines: [{ quantity: 2, name: "Koshari", note: "Large, No onions" }], actions: [{ id: "accept", label: "قبول" }] });
    const minutes = open.body.actions[0].minutes as number[];
    expect(minutes.length).toBeGreaterThan(2);
    expect((await watch("POST", path, { action: "accept" })).status).toBe(400);
    expect((await watch("POST", path, { action: "accept", minutes: minutes[0] })).body.actions).toMatchObject([{ id: "ready" }]);
  });

  it("waits for a contract past its week, as the phone does", async () => {
    const { phone, watch } = await setUp({ appType: "store", connector: { kind: "catalog" }, appName: "Kaya" });
    await world.store.setPlatformSetting("contractParty", { name: "Yallapp Test Company", registration: "Trade register 000000 (test)", address: "Cairo", email: "contracts@yallapp.test" } as never, "test", NOW);
    await world.store.setPlatformSetting("contractsStart", { at: new Date(NOW.getTime() - 86_400_000).toISOString() }, "t", NOW);
    await recordBankTransfer({ store: world.store, now: NOW, encryptionKey: KEY }, { client: phone.client, app: phone.app, plan: "pro", months: 12, amountCents: 50_000, currency: "USD", reference: "REF-1", recordedBy: "team@yallapp.test" });
    expect((await phone.call("GET", "contract")).body.to_sign).toBeTruthy();
    expect((await watch("GET", "watch")).status).toBe(200);
    const late = await watch("GET", "watch", undefined, { now: new Date(NOW.getTime() + 8 * 86_400_000) });
    expect(late).toMatchObject({ status: 403, body: { code: "contract_required" } });
  });
});
