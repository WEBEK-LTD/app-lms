import { beforeEach, describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { BOUTIQUE_MENU, boutiqueStatement, canMovePart, newBoutiqueInput, parseBoutiqueForm, partCommission, partStatusOf, vendorPartsOf, type BoutiqueFields } from "@/lib/catalog/boutiques";
import { boutiqueCan, boutiquePanelContext, boutiquePanelOrders, boutiquePanelStatement, boutiqueProduct, boutiqueProductList, boutiqueTabsFor, deleteBoutiqueProduct, moveBoutiquePart, saveBoutiqueProduct, type BoutiquePanel, type BoutiqueProductForm } from "@/lib/catalog/boutique-panel";
import { encryptPaymentKeys } from "@/lib/catalog/settings";
import { sha256Hex } from "@/lib/crypto/tokens";
import type { MemoryStore } from "@/lib/data/memory";
import { DEFAULT_CATALOG_SETTINGS, type App, type CatalogOrder, type CatalogProductInput, type Restaurant, type RestaurantStaff } from "@/lib/data/types";
import { CatalogConnector } from "@/lib/hosted/connectors/catalog";
import { LogSender } from "@/lib/hosted/otp-sender";
import { handleHosted, type HostedContext, type HostedResult } from "@/lib/hosted/service";
import { boutiquesOn } from "@/lib/market/plan";
import { startPanelSignIn } from "@/lib/market/panel";
import { PANEL_WORDS } from "@/lib/market/panel-words";
import type { PlanInfo } from "@/lib/plans";
import { expectContract } from "./contract";
import { NOW, setupClient } from "./helpers";
import { payToken } from "./pay-token";

const KEY = Buffer.alloc(32, 7);
const ASSET = (id: string) => `https://yallapp.test/api/v1/assets/${id}`;

const fields = (over: Partial<BoutiqueFields> = {}): BoutiqueFields => ({ name: "Lina Atelier", description: "Dresses", phone: null, area: "Moda", commissionBp: 1000, commissionFixed: null, active: true, paused: false, position: null, ...over });

describe("289 commission and statement math", () => {
  it("takes the percentage, then the fixed amount, never more than the subtotal", () => {
    expect(partCommission(45000, { commissionBp: 1000, commissionFixed: null })).toBe(4500);
    expect(partCommission(45000, { commissionBp: 1250, commissionFixed: 500 })).toBe(5625 + 500);
    // Rounded to the cent.
    expect(partCommission(333, { commissionBp: 1000, commissionFixed: null })).toBe(33);
    // Capped at the subtotal.
    expect(partCommission(300, { commissionBp: 1000, commissionFixed: 1000 })).toBe(300);
    expect(partCommission(0, { commissionBp: 5000, commissionFixed: 200 })).toBe(0);
  });

  it("makes one part per boutique from the order's lines; none without boutique lines", () => {
    const vendors = new Map([
      [7, { id: 7, name: "Lina", commissionBp: 1000, commissionFixed: null }],
      [8, { id: 8, name: "Deniz", commissionBp: 0, commissionFixed: 250 }],
    ]);
    const line = (productId: number, unitCents: number, quantity: number, vendorId: number | null) => ({ productId, name: `P${productId}`, quantity, unitCents, imageAssetId: null, digital: false, vendorId });
    expect(vendorPartsOf([line(1, 1000, 1, null)], vendors, NOW)).toBeNull();
    const parts = vendorPartsOf([line(1, 1000, 2, 7), line(2, 500, 1, null), line(3, 3000, 1, 8), line(4, 1000, 1, 7)], vendors, NOW);
    expect(parts).toEqual([
      { vendorId: 7, name: "Lina", subtotalCents: 3000, commissionCents: 300, status: "new", updatedAt: NOW },
      { vendorId: 8, name: "Deniz", subtotalCents: 3000, commissionCents: 250, status: "new", updatedAt: NOW },
    ]);
  });

  it("moves new → preparing → shipped → delivered, cancels before shipped only", () => {
    expect(canMovePart("new", "preparing")).toBe(true);
    expect(canMovePart("preparing", "shipped")).toBe(true);
    expect(canMovePart("shipped", "delivered")).toBe(true);
    expect(canMovePart("new", "cancelled")).toBe(true);
    expect(canMovePart("preparing", "cancelled")).toBe(true);
    expect(canMovePart("shipped", "cancelled")).toBe(false);
    expect(canMovePart("new", "delivered")).toBe(false);
    expect(canMovePart("delivered", "preparing")).toBe(false);
    expect(partStatusOf({ status: "refunded" }, { status: "preparing" })).toBe("cancelled");
  });

  it("sums paid, not cancelled parts paid in the month", () => {
    const order = (id: number, paidAt: Date | null, status: CatalogOrder["status"], parts: { vendorId: number; subtotalCents: number; commissionCents: number; status: "new" | "cancelled" }[]) =>
      ({ id, paidAt, status, vendorParts: parts.map((p) => ({ ...p, name: "x", updatedAt: NOW })) }) as unknown as CatalogOrder;
    const from = new Date("2026-12-01T00:00:00Z");
    const to = new Date("2027-01-01T00:00:00Z");
    const orders = [
      order(1, new Date("2026-12-03T10:00:00Z"), "processing", [{ vendorId: 7, subtotalCents: 10000, commissionCents: 1000, status: "new" }]),
      order(2, new Date("2026-12-04T10:00:00Z"), "completed", [{ vendorId: 7, subtotalCents: 5000, commissionCents: 500, status: "new" }, { vendorId: 8, subtotalCents: 999, commissionCents: 99, status: "new" }]),
      order(3, new Date("2026-12-05T10:00:00Z"), "processing", [{ vendorId: 7, subtotalCents: 7000, commissionCents: 700, status: "cancelled" }]),
      order(4, new Date("2026-12-06T10:00:00Z"), "refunded", [{ vendorId: 7, subtotalCents: 4000, commissionCents: 400, status: "new" }]),
      order(5, new Date("2026-11-30T23:59:00Z"), "completed", [{ vendorId: 7, subtotalCents: 3000, commissionCents: 300, status: "new" }]),
      order(6, null, "pending", [{ vendorId: 7, subtotalCents: 2000, commissionCents: 200, status: "new" }]),
    ];
    const s = boutiqueStatement(orders, 7, from, to);
    expect(s).toMatchObject({ orders: 2, salesCents: 15000, commissionCents: 1500, netCents: 13500 });
    expect(s.rows.map((r) => r.orderId)).toEqual([1, 2]);
  });

  it("reads the owner's form with its limits", () => {
    expect(parseBoutiqueForm({ name: "", commission: "60" }, "TRY")).toEqual({ ok: false, errors: { name: expect.any(String), commission: expect.any(String) } });
    expect(parseBoutiqueForm({ name: "Lina", commission: "12,5%", commissionFixed: "5", phone: "+90 532 123 45 67" }, "TRY")).toMatchObject({ ok: true, value: { commissionBp: 1250, commissionFixed: 500, phone: "+905321234567", active: true, paused: false } });
  });
});

describe("289 the plan gate", () => {
  const plan = (features: string[]) => ({ features }) as unknown as PlanInfo;
  it("needs a store and a plan with marketplaces (demo apps always)", () => {
    const store = { connector: { kind: "catalog" as const }, demo: false };
    expect(boutiquesOn(store, plan(["market"]))).toBe(true);
    expect(boutiquesOn(store, plan([]))).toBe(false);
    expect(boutiquesOn(store, null)).toBe(false);
    expect(boutiquesOn({ ...store, demo: true }, plan([]))).toBe(true);
    expect(boutiquesOn({ connector: { kind: "restaurants" as const }, demo: false }, plan(["market"]))).toBe(false);
  });
});

describe("289 boutiques in a store", () => {
  let store: MemoryStore;
  let app: App;
  let lina: Restaurant;
  let deniz: Restaurant;
  let boutiques = true;
  const ids = { own: 0, dress: 0, jeans: 0 };

  const product = (input: Partial<CatalogProductInput>): CatalogProductInput => ({
    appId: app.id,
    name: "Product",
    description: "",
    priceCents: 10000,
    salePriceCents: null,
    categoryIds: [],
    imageAssetIds: [],
    stock: null,
    digital: false,
    featured: false,
    active: true,
    sku: null,
    ...input,
  });

  beforeEach(async () => {
    ({ store } = await setupClient());
    boutiques = true;
    const client = (await store.listClients({ filter: "all", now: NOW }))[0]!.client;
    const base = newApp(client.id, null, NOW, "store");
    app = {
      ...base,
      backend: "hosted",
      appName: "Moda Closet",
      websiteDoneAt: NOW,
      connector: { kind: "catalog" },
      catalogSettings: { ...DEFAULT_CATALOG_SETTINGS, shippingCents: 5000, freeShippingOverCents: 1_000_000, payment: encryptPaymentKeys(base.id, "sandbox-api", "sandbox-secret", true, KEY) },
    };
    await store.createApp(app);
    lina = await store.createRestaurant({ ...newBoutiqueInput(app.id, fields(), 1), logoAssetId: "logo-1" }, BOUTIQUE_MENU, NOW);
    deniz = await store.createRestaurant(newBoutiqueInput(app.id, fields({ name: "Deniz Denim", commissionBp: 0, commissionFixed: 250, area: null }), 2), BOUTIQUE_MENU, NOW);
    ids.own = (await store.createCatalogProduct(product({ name: "Store Scarf", priceCents: 20000 }), new Date(NOW.getTime() + 1000))).id;
    ids.dress = (await store.createCatalogProduct(product({ name: "Silk Dress", priceCents: 45000, vendorId: lina.id }), new Date(NOW.getTime() + 2000))).id;
    ids.jeans = (await store.createCatalogProduct(product({ name: "Blue Jeans", priceCents: 30000, vendorId: deniz.id }), new Date(NOW.getTime() + 3000))).id;
  });

  const context = (): HostedContext => ({
    store,
    app,
    active: true,
    now: NOW,
    ip: "203.0.113.9",
    secret: "test-hosted-secret",
    sender: new LogSender(),
    push: false,
    assetUrl: ASSET,
    platformUrl: "https://yallapp.test",
    connector: new CatalogConnector({ store, app, assetUrl: ASSET, platformUrl: "https://yallapp.test", boutiques }),
  });

  async function call(method: string, route: string, options: { body?: unknown; query?: Record<string, string>; params?: string[] } = {}): Promise<HostedResult> {
    let concrete = route;
    for (const param of options.params ?? []) concrete = concrete.replace(/\{[^}]+\}/, param);
    const result = await handleHosted(context(), { method, path: concrete.split("/").filter(Boolean), query: new URLSearchParams(options.query ?? {}), body: options.body, token: null });
    expectContract(method, route, result);
    return result;
  }

  it("keeps vendorId and vendorParts in the memory store; deleting a boutique frees its products", async () => {
    expect((await store.getCatalogProduct(app.id, ids.dress))?.vendorId).toBe(lina.id);
    await store.updateCatalogProduct(app.id, ids.own, { vendorId: deniz.id }, NOW);
    expect((await store.getCatalogProduct(app.id, ids.own))?.vendorId).toBe(deniz.id);
    const order = await store.createCatalogOrder({
      appId: app.id,
      tokenHash: sha256Hex("o-1"),
      userId: null,
      status: "pending",
      lines: [{ productId: ids.dress, name: "Silk Dress", quantity: 1, unitCents: 45000, imageAssetId: null, digital: false, vendorId: lina.id }],
      subtotalCents: 45000,
      shippingCents: 0,
      totalCents: 45000,
      currency: "TRY",
      customer: { name: "Sara Yilmaz", phone: "+905321234567", email: "sara@example.com", city: "Istanbul", address: "Moda Cd. 1" },
      paymentId: null,
      createdAt: NOW,
      paidAt: null,
      updatedAt: NOW,
      commissionCents: null,
      itemTransactionIds: null,
      payoutApprovedAt: null,
      vendorParts: [{ vendorId: lina.id, name: lina.name, subtotalCents: 45000, commissionCents: 4500, status: "new", updatedAt: NOW }],
    } as Omit<CatalogOrder, "id">);
    const read = (await store.getCatalogOrder(app.id, order.id))!;
    expect(read.lines[0]!.vendorId).toBe(lina.id);
    expect(read.vendorParts).toEqual([{ vendorId: lina.id, name: lina.name, subtotalCents: 45000, commissionCents: 4500, status: "new", updatedAt: NOW }]);
    await store.deleteRestaurant(app.id, deniz.id);
    expect((await store.getCatalogProduct(app.id, ids.jeans))?.vendorId).toBeNull();
    expect((await store.getCatalogProduct(app.id, ids.dress))?.vendorId).toBe(lina.id);
  });

  it("lists the open boutiques and shows one", async () => {
    await store.updateRestaurant(app.id, deniz.id, { paused: true }, NOW);
    const list = await call("GET", "/store/vendors");
    expect(list.body).toEqual({ vendors: [{ id: lina.id, name: "Lina Atelier", description: "Dresses", logo: ASSET("logo-1"), cover: null, area: "Moda", rating: null, ratingCount: 0, productCount: 1 }] });
    expect((await call("GET", "/store/vendors/{vendor_id}", { params: [String(lina.id)] })).body).toMatchObject({ vendor: { id: lina.id, productCount: 1 } });
    expect((await call("GET", "/store/vendors/{vendor_id}", { params: [String(deniz.id)] })).status).toBe(404);
    expect((await call("GET", "/store/vendors/{vendor_id}", { params: ["999999"] })).status).toBe(404);
    // A paused boutique's products aren't sold.
    const all = (await call("GET", "/store/products")).body as { items: { id: number }[] };
    expect(all.items.map((p) => p.id).sort()).toEqual([ids.own, ids.dress].sort());
    expect((await call("GET", "/store/products/{product_id}", { params: [String(ids.jeans)] })).status).toBe(404);
  });

  it("filters products by boutique and names the boutique on each", async () => {
    const one = (await call("GET", "/store/products", { query: { vendor: String(lina.id) } })).body as { items: { id: number; vendor: unknown }[]; total: number };
    expect(one.total).toBe(1);
    expect(one.items[0]).toMatchObject({ id: ids.dress, vendor: { id: lina.id, name: "Lina Atelier", logo: ASSET("logo-1") } });
    const all = (await call("GET", "/store/products")).body as { items: { id: number; vendor: unknown }[] };
    expect(all.items.find((p) => p.id === ids.own)?.vendor).toBeNull();
    expect((await call("GET", "/store/products/{product_id}", { params: [String(ids.jeans)] })).body).toMatchObject({ vendor: { id: deniz.id, name: "Deniz Denim", logo: null } });
    expect((await call("GET", "/store/products", { query: { vendor: "abc" } })).status).toBe(400);
    expect((await call("GET", "/store/filters", { query: { vendor: String(deniz.id) } })).status).toBe(200);
  });

  it("groups the cart's lines by boutique and keeps each boutique's part at checkout", async () => {
    const lines = [
      { product_id: ids.dress, quantity: 2 },
      { product_id: ids.own, quantity: 1 },
      { product_id: ids.jeans, quantity: 1 },
    ];
    const cart = (await call("POST", "/store/cart", { query: { platform: "android" }, body: { lines } })).body as { lines: { product_id: number; vendorId: number | null }[]; vendors: unknown[] };
    expect(cart.lines.map((l) => [l.product_id, l.vendorId])).toEqual([
      [ids.dress, lina.id],
      [ids.own, null],
      [ids.jeans, deniz.id],
    ]);
    expect(cart.vendors).toEqual([
      expect.objectContaining({ id: lina.id, name: "Lina Atelier", logo: ASSET("logo-1"), subtotal: "₺900", subtotal_amount: "900.00", currency: "TRY" }),
      expect.objectContaining({ id: deniz.id, name: "Deniz Denim", logo: null, subtotal: "₺300", subtotal_amount: "300.00" }),
    ]);
    // Only the store's own lines: no groups.
    const plain = (await call("POST", "/store/cart", { query: { platform: "android" }, body: { lines: [{ product_id: ids.own, quantity: 1 }] } })).body as Record<string, unknown>;
    expect(plain).not.toHaveProperty("vendors");

    const link = await call("POST", "/store/checkout-link", { query: { platform: "android" }, body: { lines } });
    const order = (await store.getCatalogOrderByToken(sha256Hex(payToken((link.body as { url: string }).url))))!;
    expect(order.subtotalCents).toBe(90000 + 20000 + 30000);
    expect(order.shippingCents).toBe(5000);
    expect(order.lines.map((l) => l.vendorId ?? null)).toEqual([lina.id, null, deniz.id]);
    expect(order.vendorParts).toEqual([
      { vendorId: lina.id, name: "Lina Atelier", subtotalCents: 90000, commissionCents: 9000, status: "new", updatedAt: NOW },
      { vendorId: deniz.id, name: "Deniz Denim", subtotalCents: 30000, commissionCents: 250, status: "new", updatedAt: NOW },
    ]);
  });

  it("leaves everything out in a store without boutiques, and stops selling theirs without the plan", async () => {
    await store.deleteRestaurant(app.id, lina.id);
    await store.deleteRestaurant(app.id, deniz.id);
    const all = (await call("GET", "/store/products")).body as { items: Record<string, unknown>[] };
    expect(all.items.every((p) => !("vendor" in p))).toBe(true);
    const cart = (await call("POST", "/store/cart", { query: { platform: "android" }, body: { lines: [{ product_id: ids.dress, quantity: 1 }] } })).body as { lines: Record<string, unknown>[] };
    expect(cart).not.toHaveProperty("vendors");
    expect(cart.lines[0]).not.toHaveProperty("vendorId");
    expect((await call("GET", "/store/vendors")).body).toEqual({ vendors: [] });
  });

  it("hides boutique products when the plan has no marketplaces", async () => {
    boutiques = false;
    const all = (await call("GET", "/store/products")).body as { items: { id: number }[] };
    expect(all.items.map((p) => p.id)).toEqual([ids.own]);
    expect((await call("GET", "/store/vendors")).body).toEqual({ vendors: [] });
  });

  describe("the boutique's panel", () => {
    let linaStaff: RestaurantStaff;
    let ctx: BoutiquePanel;
    let order: CatalogOrder;

    const form = (over: Partial<BoutiqueProductForm> = {}): BoutiqueProductForm => ({
      name: "Linen Shirt",
      description: "Soft linen.",
      price: "350",
      salePrice: "",
      categoryIds: [],
      active: true,
      stock: "",
      sizes: "",
      colours: "",
      comboStock: {},
      sizeName: PANEL_WORDS.en.bt_sizeName,
      colourName: PANEL_WORDS.en.bt_colourName,
      removePhotos: [],
      ...over,
    });

    beforeEach(async () => {
      const made = await store.createRestaurantStaff({ appId: app.id, restaurantId: lina.id, name: "Lina", phone: null, email: "lina@atelier.test", active: true, role: "owner" }, NOW);
      if (!made.ok) throw new Error("staff");
      linaStaff = made.staff;
      ctx = (await boutiquePanelContext(store, app, linaStaff))!;
      const link = await call("POST", "/store/checkout-link", { query: { platform: "android" }, body: { lines: [{ product_id: ids.dress, quantity: 1 }, { product_id: ids.jeans, quantity: 1 }] } });
      order = (await store.getCatalogOrderByToken(sha256Hex(payToken((link.body as { url: string }).url))))!;
      await store.payCatalogOrder(app.id, order.id, "PAY-1", NOW);
      order = (await store.getCatalogOrder(app.id, order.id))!;
    });

    it("signs in only a boutique's staff in a store app", async () => {
      expect(ctx.vendor.id).toBe(lina.id);
      expect(await startPanelSignIn(store, app, "lina@atelier.test", NOW)).toMatchObject({ staff: { id: linaStaff.id } });
      const shop = await store.createRestaurant({ ...newBoutiqueInput(app.id, fields({ name: "Not a boutique" }), 3), kind: "shop" }, BOUTIQUE_MENU, NOW);
      await store.createRestaurantStaff({ appId: app.id, restaurantId: shop.id, name: "Shop", phone: null, email: "shop@x.test", active: true, role: "owner" }, NOW);
      expect(await startPanelSignIn(store, app, "shop@x.test", NOW)).toBeNull();
      await store.updateRestaurant(app.id, lina.id, { active: false }, NOW);
      expect(await boutiquePanelContext(store, app, linaStaff)).toBeNull();
    });

    it("gives each role its tabs", () => {
      expect(boutiqueTabsFor("owner")).toEqual(["orders", "products", "statement", "staff"]);
      expect(boutiqueCan({ role: "manager" }, "staff")).toBe(false);
      expect(boutiqueCan({ role: "orders" }, "statement")).toBe(false);
      expect(boutiqueTabsFor("picker")).toEqual(["orders"]);
    });

    it("shows only its own lines and moves only its own part", async () => {
      const orders = await boutiquePanelOrders(ctx, "open");
      expect(orders).toHaveLength(1);
      expect(orders[0]).toMatchObject({ id: order.id, status: "new", next: ["preparing", "cancelled"], customer: { firstName: expect.any(String) } });
      expect(orders[0]!.lines.map((l) => l.productId)).toEqual([ids.dress]);

      expect(await moveBoutiquePart(ctx, order.id, "shipped", NOW)).toEqual({ ok: false, error: "not_allowed" });
      expect(await moveBoutiquePart(ctx, order.id, "preparing", NOW)).toMatchObject({ ok: true });
      expect(await moveBoutiquePart(ctx, order.id, "shipped", NOW)).toMatchObject({ ok: true });
      expect(await moveBoutiquePart(ctx, order.id, "cancelled", NOW)).toEqual({ ok: false, error: "not_allowed" });
      const parts = (await store.getCatalogOrder(app.id, order.id))!.vendorParts!;
      expect(parts.find((p) => p.vendorId === lina.id)?.status).toBe("shipped");
      expect(parts.find((p) => p.vendorId === deniz.id)?.status).toBe("new");

      // An order without its part is "not found", as a missing one.
      const own = await call("POST", "/store/checkout-link", { query: { platform: "android" }, body: { lines: [{ product_id: ids.jeans, quantity: 1 }] } });
      const theirs = (await store.getCatalogOrderByToken(sha256Hex(payToken((own.body as { url: string }).url))))!;
      await store.payCatalogOrder(app.id, theirs.id, "PAY-2", NOW);
      expect(await moveBoutiquePart(ctx, theirs.id, "preparing", NOW)).toEqual({ ok: false, error: "not_found" });
      expect(await moveBoutiquePart(ctx, 999999, "preparing", NOW)).toEqual({ ok: false, error: "not_found" });
      expect(await moveBoutiquePart(ctx, order.id, "nonsense", NOW)).toEqual({ ok: false, error: "not_allowed" });
    });

    it("289.6 puts a cancelled part's lines back in stock once, and the whole order's cancel leaves them out", async () => {
      await store.updateCatalogProduct(app.id, ids.dress, { stock: 5 }, NOW);
      await store.updateCatalogProduct(app.id, ids.jeans, { stock: 5 }, NOW);
      const stockOf = async (id: number) => (await store.getCatalogProduct(app.id, id))!.stock;
      expect(await moveBoutiquePart(ctx, order.id, "cancelled", NOW)).toMatchObject({ ok: true, order: { vendorParts: expect.arrayContaining([expect.objectContaining({ vendorId: lina.id, status: "cancelled" })]) } });
      expect(await stockOf(ids.dress)).toBe(6);
      expect(await stockOf(ids.jeans)).toBe(5);
      // Once: cancelled can't be cancelled again.
      expect(await moveBoutiquePart(ctx, order.id, "cancelled", NOW)).toEqual({ ok: false, error: "not_allowed" });
      expect(await stockOf(ids.dress)).toBe(6);
      // The owner cancels the whole order: only the other boutique's line goes back now.
      expect(await store.cancelCatalogOrder(app.id, order.id, NOW)).toBe(true);
      expect(await stockOf(ids.dress)).toBe(6);
      expect(await stockOf(ids.jeans)).toBe(6);
      // The money isn't touched: refunds stay with the owner, by hand.
      expect(await store.getCatalogOrder(app.id, order.id)).toMatchObject({ status: "cancelled", totalCents: order.totalCents });
    });

    it("shows the owner's statement numbers", async () => {
      const from = new Date(Date.UTC(NOW.getUTCFullYear(), NOW.getUTCMonth(), 1));
      const to = new Date(Date.UTC(NOW.getUTCFullYear(), NOW.getUTCMonth() + 1, 1));
      expect(await boutiquePanelStatement(ctx, from, to)).toMatchObject({ orders: 1, salesCents: 45000, commissionCents: 4500, netCents: 40500 });
    });

    it("adds and edits only its own products, with sizes and colours", async () => {
      const made = await saveBoutiqueProduct(ctx, null, form({ sizes: "S, M", colours: "Black" }), [], NOW);
      expect(made.ok).toBe(true);
      const id = (made as { id: number }).id;
      const saved = (await store.getCatalogProduct(app.id, id))!;
      expect(saved).toMatchObject({ vendorId: lina.id, priceCents: 35000, active: true });
      expect(saved.variants?.attributes).toEqual([
        { name: "Size", values: ["S", "M"] },
        { name: "Colour", values: ["Black"] },
      ]);
      // New combinations start at 0 in stock.
      expect(saved.variants?.items.map((i) => [i.values.join("/"), i.stock])).toEqual([
        ["S/Black", 0],
        ["M/Black", 0],
      ]);
      const edited = await saveBoutiqueProduct(ctx, id, form({ sizes: "S, M", colours: "Black", comboStock: { "S|Black": "4", "M|Black": "2" }, salePrice: "300" }), [], NOW);
      expect(edited).toEqual({ ok: true, id });
      const after = (await store.getCatalogProduct(app.id, id))!;
      expect(after.salePriceCents).toBe(30000);
      expect(after.variants?.items.map((i) => i.stock)).toEqual([4, 2]);
      expect(after.variants?.items.map((i) => i.id)).toEqual(saved.variants?.items.map((i) => i.id));
      expect((await boutiqueProductList(ctx, { q: "linen", page: 1 })).items.map((p) => p.id)).toEqual([id]);
      expect((await boutiqueProductList(ctx, { q: "", page: 1 })).items.map((p) => p.id).sort()).toEqual([ids.dress, id].sort());

      // Another boutique's product, or the store's own: not found, unchanged.
      expect(await boutiqueProduct(ctx, ids.jeans)).toBeNull();
      expect(await boutiqueProduct(ctx, ids.own)).toBeNull();
      expect(await saveBoutiqueProduct(ctx, ids.jeans, form({ name: "Taken" }), [], NOW)).toEqual({ ok: false, error: "Product not found." });
      expect(await saveBoutiqueProduct(ctx, ids.own, form({ name: "Taken" }), [], NOW)).toEqual({ ok: false, error: "Product not found." });
      expect((await store.getCatalogProduct(app.id, ids.jeans))?.name).toBe("Blue Jeans");
      expect(await deleteBoutiqueProduct(ctx, ids.jeans)).toBe(false);
      expect(await store.getCatalogProduct(app.id, ids.jeans)).not.toBeNull();
      expect(await deleteBoutiqueProduct(ctx, id)).toBe(true);
    });

    it("checks the product's fields", async () => {
      expect(await saveBoutiqueProduct(ctx, null, form({ name: " " }), [], NOW)).toMatchObject({ ok: false });
      expect(await saveBoutiqueProduct(ctx, null, form({ price: "abc" }), [], NOW)).toMatchObject({ ok: false });
      expect(await saveBoutiqueProduct(ctx, null, form({ salePrice: "400" }), [], NOW)).toMatchObject({ ok: false });
      expect(await saveBoutiqueProduct(ctx, null, form({ stock: "-1" }), [], NOW)).toMatchObject({ ok: false });
      expect(await saveBoutiqueProduct(ctx, null, form(), [new Uint8Array([1, 2, 3])], NOW)).toMatchObject({ ok: false });
      const cat = await store.createCatalogCategory({ appId: app.id, name: "Dresses", now: NOW });
      const made = await saveBoutiqueProduct(ctx, null, form({ categoryIds: [String(cat.id), "999999"], stock: "5" }), [], NOW);
      expect(await store.getCatalogProduct(app.id, (made as { id: number }).id)).toMatchObject({ categoryIds: [cat.id], stock: 5, variants: null });
    });
  });
});
