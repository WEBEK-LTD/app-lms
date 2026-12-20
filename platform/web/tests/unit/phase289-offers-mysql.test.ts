import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { registerClient } from "@/lib/auth/accounts";
import { newApp } from "@/lib/app/setup";
import { BOUTIQUE_MENU, newBoutiqueInput } from "@/lib/catalog/boutiques";
import { createPool, MysqlStore } from "@/lib/data/mysql";
import type { App, CatalogProductInput } from "@/lib/data/types";

/**
 * 289.14 "Buy X, get Y" offers on MySQL or MariaDB: an offer's round trip,
 * kept to its app, and an order keeping the offers it had and each line's
 * saving. Runs only with YALLAPP_TEST_DATABASE_URL (a database with the
 * migrations applied).
 */
const url = process.env.YALLAPP_TEST_DATABASE_URL;
const NOW = new Date("2026-12-19T10:00:00Z");

describe.skipIf(!url)("289.14 offers on MySQL", () => {
  const pool = createPool({ url: url!, ssl: "disabled" });
  const store = new MysqlStore(pool);
  afterAll(async () => {
    await pool.end();
  });

  async function shop() {
    const suffix = randomUUID().slice(0, 8);
    const { client } = await registerClient(store, { name: "Moda Closet", email: `p28914-${suffix}@moda.test`, whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
    const app: App = { ...newApp(client.id, null, NOW, "store"), backend: "hosted", connector: { kind: "catalog" } };
    await store.createApp(app);
    return app;
  }

  it("keeps an offer, changes it, and deletes it, only in its own app", async () => {
    const app = await shop();
    const other = await shop();
    const category = await store.createCatalogCategory({ appId: app.id, name: "Shoes", now: NOW });
    const made = await store.createStoreOffer({
      appId: app.id,
      buy: 3,
      get: 2,
      percent: 50,
      scope: "category",
      productIds: [],
      categoryId: category.id,
      startsAt: new Date("2026-12-20T00:00:00Z"),
      endsAt: new Date("2026-12-31T23:59:59Z"),
      active: true,
      createdAt: NOW,
      updatedAt: NOW,
    });
    expect(made.id).toBeGreaterThan(0);
    expect(await store.getStoreOffer(app.id, made.id)).toEqual(made);
    const { id: _made, ...fields } = made;
    void _made;
    const second = await store.createStoreOffer({ ...fields, scope: "products", productIds: [4, 9], categoryId: null, startsAt: null, endsAt: null, createdAt: new Date(NOW.getTime() + 1000) });
    expect((await store.listStoreOffers(app.id)).map((o) => o.id)).toEqual([second.id, made.id]);
    expect((await store.getStoreOffer(app.id, second.id))?.productIds).toEqual([4, 9]);

    const later = new Date(NOW.getTime() + 60_000);
    expect(await store.updateStoreOffer(app.id, made.id, { active: false, buy: 2, get: 1, percent: 100, updatedAt: later })).toBe(true);
    expect(await store.getStoreOffer(app.id, made.id)).toMatchObject({ active: false, buy: 2, get: 1, percent: 100, updatedAt: later });

    // Another app's offer isn't reached.
    expect(await store.getStoreOffer(other.id, made.id)).toBeNull();
    expect(await store.updateStoreOffer(other.id, made.id, { active: true })).toBe(false);
    expect(await store.deleteStoreOffer(other.id, made.id)).toBe(false);
    expect(await store.listStoreOffers(other.id)).toEqual([]);

    expect(await store.deleteStoreOffer(app.id, made.id)).toBe(true);
    expect(await store.deleteStoreOffer(app.id, made.id)).toBe(false);
    expect((await store.listStoreOffers(app.id)).map((o) => o.id)).toEqual([second.id]);
  });

  it("keeps an order's offers and each line's saving, and a boutique's part after them", async () => {
    const app = await shop();
    const lina = await store.createRestaurant(
      newBoutiqueInput(app.id, { name: "Lina Atelier", description: null, phone: null, area: null, commissionBp: 1000, commissionFixed: null, active: true, paused: false, position: null }, 1),
      BOUTIQUE_MENU,
      NOW,
    );
    const base = (input: Partial<CatalogProductInput>): CatalogProductInput => ({ appId: app.id, name: "Product", description: "", priceCents: 45000, salePriceCents: null, categoryIds: [], imageAssetIds: [], stock: null, digital: false, featured: false, active: true, sku: null, ...input });
    const dress = await store.createCatalogProduct(base({ name: "Silk Dress", vendorId: lina.id }), NOW);
    const offers = [{ offerId: 7, buy: 2, get: 1, percent: 100, cents: 45000, lines: [{ line: 0, units: 1, cents: 45000 }] }];
    const order = await store.createCatalogOrder({
      appId: app.id,
      tokenHash: randomUUID().replace(/-/g, ""),
      userId: null,
      status: "pending",
      lines: [{ productId: dress.id, name: "Silk Dress", quantity: 3, unitCents: 45000, imageAssetId: null, digital: false, vendorId: lina.id, offerCents: 45000 }],
      subtotalCents: 135000,
      shippingCents: 0,
      totalCents: 90000,
      currency: "TRY",
      customer: null,
      paymentId: null,
      createdAt: NOW,
      paidAt: null,
      updatedAt: NOW,
      commissionCents: null,
      itemTransactionIds: null,
      payoutApprovedAt: null,
      vendorParts: [{ vendorId: lina.id, name: "Lina Atelier", subtotalCents: 90000, commissionCents: 9000, status: "new", updatedAt: NOW }],
      offers,
    });
    const read = (await store.getCatalogOrder(app.id, order.id))!;
    expect(read.offers).toEqual(offers);
    expect(read.lines[0]!.offerCents).toBe(45000);
    expect(read.vendorParts?.[0]?.subtotalCents).toBe(90000);
    // An order from before offers reads none.
    const { id: _order, offers: _offers, ...before } = order;
    void _order;
    void _offers;
    const plain = await store.createCatalogOrder({ ...before, tokenHash: randomUUID().replace(/-/g, "") });
    expect((await store.getCatalogOrder(app.id, plain.id))?.offers ?? null).toBeNull();
  });
});
