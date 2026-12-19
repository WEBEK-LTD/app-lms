import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { registerClient } from "@/lib/auth/accounts";
import { newApp } from "@/lib/app/setup";
import { BOUTIQUE_MENU, newBoutiqueInput } from "@/lib/catalog/boutiques";
import { createPool, MysqlStore } from "@/lib/data/mysql";
import type { App, CatalogProductInput, CatalogVariants } from "@/lib/data/types";

/**
 * 289.6 A boutique cancels its part of an order on MySQL or MariaDB: its
 * lines go back in stock once, even when several server instances cancel it
 * at the same moment, and the whole order's cancel afterwards leaves them
 * out. Runs only with YALLAPP_TEST_DATABASE_URL (a database with the
 * migrations applied).
 */
const url = process.env.YALLAPP_TEST_DATABASE_URL;
const NOW = new Date("2026-12-19T10:00:00Z");

describe.skipIf(!url)("289.6 a boutique's cancelled part on MySQL", () => {
  const pools = Array.from({ length: 4 }, () => createPool({ url: url!, ssl: "disabled" }));
  const stores = pools.map((pool) => new MysqlStore(pool));
  afterAll(async () => {
    await Promise.all(pools.map((pool) => pool.end()));
  });

  it("puts the part's lines back once and leaves them out of the order's cancel", async () => {
    const store = stores[0]!;
    const suffix = randomUUID().slice(0, 8);
    const { client } = await registerClient(store, { name: "Moda Closet", email: `p289-${suffix}@moda.test`, whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
    const app: App = { ...newApp(client.id, null, NOW, "store"), backend: "hosted", connector: { kind: "catalog" } };
    await store.createApp(app);
    const fields = { name: "Lina Atelier", description: null, phone: null, area: "Nişantaşı", commissionBp: 1000, commissionFixed: null, active: true, paused: false, position: null };
    const lina = await store.createRestaurant(newBoutiqueInput(app.id, fields, 1), BOUTIQUE_MENU, NOW);
    const deniz = await store.createRestaurant(newBoutiqueInput(app.id, { ...fields, name: "Deniz Denim" }, 2), BOUTIQUE_MENU, NOW);
    const variants: CatalogVariants = {
      attributes: [{ name: "Size", values: ["S", "M"] }],
      items: [
        { id: 1, values: ["S"], priceCents: null, salePriceCents: null, stock: 4, sku: null, active: true },
        { id: 2, values: ["M"], priceCents: null, salePriceCents: null, stock: null, sku: null, active: true },
      ],
    };
    const base = (input: Partial<CatalogProductInput>): CatalogProductInput => ({ appId: app.id, name: "Product", description: "", priceCents: 45000, salePriceCents: null, categoryIds: [], imageAssetIds: [], stock: 10, digital: false, featured: false, active: true, sku: null, ...input });
    const dress = await store.createCatalogProduct(base({ name: "Silk Dress", vendorId: lina.id, variants }), NOW);
    const jeans = await store.createCatalogProduct(base({ name: "Blue Jeans", priceCents: 30000, vendorId: deniz.id }), NOW);

    const order = await store.createCatalogOrder({
      appId: app.id,
      tokenHash: randomUUID().replace(/-/g, ""),
      userId: null,
      status: "pending",
      lines: [
        { productId: dress.id, name: "Silk Dress - S", quantity: 2, unitCents: 45000, imageAssetId: null, digital: false, variantId: 1, variant: "S", vendorId: lina.id },
        { productId: jeans.id, name: "Blue Jeans", quantity: 1, unitCents: 30000, imageAssetId: null, digital: false, vendorId: deniz.id },
      ],
      subtotalCents: 120000,
      shippingCents: 0,
      totalCents: 120000,
      currency: "TRY",
      customer: null,
      paymentId: null,
      createdAt: NOW,
      paidAt: null,
      updatedAt: NOW,
      commissionCents: null,
      itemTransactionIds: null,
      payoutApprovedAt: null,
      vendorParts: [
        { vendorId: lina.id, name: "Lina Atelier", subtotalCents: 90000, commissionCents: 9000, status: "new", updatedAt: NOW },
        { vendorId: deniz.id, name: "Deniz Denim", subtotalCents: 30000, commissionCents: 3000, status: "new", updatedAt: NOW },
      ],
    });
    // Not paid yet: nothing to cancel.
    expect(await store.cancelCatalogVendorPart(app.id, order.id, lina.id, NOW)).toBeNull();
    expect(await store.payCatalogOrder(app.id, order.id, "pay-1", NOW)).toBe(true);
    const paid = (await store.getCatalogProduct(app.id, dress.id))!;
    expect([paid.stock, paid.variants!.items[0]!.stock, paid.salesCount]).toEqual([8, 2, 2]);

    // Four instances cancel Lina's part at once: one does it.
    const later = new Date(NOW.getTime() + 60_000);
    const results = await Promise.all(stores.map((s) => s.cancelCatalogVendorPart(app.id, order.id, lina.id, later)));
    expect(results.filter(Boolean)).toHaveLength(1);
    expect(results.find(Boolean)!.vendorParts!.map((p) => [p.vendorId, p.status])).toEqual([
      [lina.id, "cancelled"],
      [deniz.id, "new"],
    ]);
    const back = (await store.getCatalogProduct(app.id, dress.id))!;
    expect([back.stock, back.variants!.items.map((v) => v.stock), back.salesCount]).toEqual([10, [4, null], 0]);
    expect((await store.getCatalogProduct(app.id, jeans.id))!.stock).toBe(9);
    // Another app's id does nothing.
    const other: App = { ...newApp(client.id, null, NOW, "store"), backend: "hosted", connector: { kind: "catalog" } };
    await store.createApp(other);
    expect(await store.cancelCatalogVendorPart(other.id, order.id, deniz.id, later)).toBeNull();

    // The whole order's cancel: only Deniz's line goes back now.
    expect(await store.cancelCatalogOrder(app.id, order.id, later)).toBe(true);
    expect((await store.getCatalogProduct(app.id, dress.id))!.stock).toBe(10);
    expect((await store.getCatalogProduct(app.id, jeans.id))!.stock).toBe(10);
    expect(await store.getCatalogOrder(app.id, order.id)).toMatchObject({ status: "cancelled", totalCents: 120000 });
  });
});
