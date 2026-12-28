import { beforeEach, describe, expect, it } from "vitest";
import { activateClient } from "@/lib/admin/clients";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { hashPassword } from "@/lib/auth/password";
import { sha256Hex } from "@/lib/crypto/tokens";
import { MemoryStore } from "@/lib/data/memory";
import { DEFAULT_CATALOG_SETTINGS, type App, type CatalogOrder, type CatalogProductInput } from "@/lib/data/types";
import { handleOwner } from "@/lib/owner/service";
import { KEY, NOW, days } from "./helpers";
import { expectOwnerContract } from "./owner-contract";

/**
 * 306 An order's own page in Yallapp Business carries each product in full
 * (the owner's picture, 28 December: a line said "1 × Serenity and Bliss" and
 * its price only): its pictures, its link, its description and everything the
 * shop wrote about it, in the person's language. A list carries the line's
 * picture only, and an order whose product was deleted keeps its line.
 */

const PASSWORD = "a-long-owner-password";
const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";

describe("306 an order's products in full", () => {
  let store: MemoryStore;
  let app: App;
  let token: string;

  async function call(method: string, route: string, params: Record<string, string | number> = {}, options: { body?: unknown; lang?: string } = {}) {
    const result = await handleOwner(
      { store, now: NOW, ip: "198.51.100.7", signingSecret: "test-signing-secret-0123456789abcdef0123456789", encryptionKey: KEY, baseUrl: "https://yallapp.test", paymentUrls: {}, media: null, mail: async () => undefined },
      { method, path: route.replace(/\{(\w+)\}/g, (_, n: string) => String(params[n])).split("/").filter(Boolean), query: new URLSearchParams(), body: options.body, token: token ?? null, acceptLanguage: options.lang ?? null },
    );
    expectOwnerContract(method, route, result);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return result as { status: number; body: any };
  }

  const product = (patch: Partial<CatalogProductInput>) =>
    store.createCatalogProduct(
      { appId: app.id, name: "Serenity and Bliss", description: "White lilies and roses.\n\nWrapped by hand.", priceCents: 799_00, salePriceCents: null, categoryIds: [], imageAssetIds: [A, B], stock: 6, digital: false, featured: false, active: true, sku: "SB-01", ...patch } as CatalogProductInput,
      NOW,
    );

  const paid = async (lines: Partial<CatalogOrder["lines"][number]>[]) => {
    const order = await store.createCatalogOrder({
      appId: app.id, tokenHash: sha256Hex(`o-${Math.random()}`), userId: null, status: "pending", subtotalCents: 799_00, shippingCents: 0, totalCents: 799_00, currency: "MAD",
      customer: null, paymentId: null, createdAt: NOW, paidAt: null, updatedAt: NOW, commissionCents: null, itemTransactionIds: null, payoutApprovedAt: null,
      lines: lines.map((l) => ({ productId: 1, name: "Serenity and Bliss", quantity: 1, unitCents: 799_00, imageAssetId: null, digital: false, ...l })),
    } as Omit<CatalogOrder, "id">);
    await store.payCatalogOrder(app.id, order.id, "demo", NOW);
    return order.id;
  };

  beforeEach(async () => {
    token = null as unknown as string;
    store = new MemoryStore();
    const { user, client } = await registerClient(store, { name: "Leyla Kaya", email: "leyla@studio.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
    await store.updateUser(user.id, { passwordHash: await hashPassword(PASSWORD) }, NOW);
    app = { ...newApp(client.id, null, NOW, "store", null), backend: "hosted", websiteDoneAt: NOW, appName: "Leqaa", section: "studio", connector: { kind: "catalog" }, catalogSettings: { ...DEFAULT_CATALOG_SETTINGS, currency: "MAD" } };
    await store.createApp(app);
    await activateClient(store, { clientId: client.id, appId: app.id, plan: "studio_1", activeUntil: days(30), paymentNote: "" }, KEY, NOW);
    const signed = await call("POST", "/auth/sign-in", {}, { body: { email: "leyla@studio.test", password: PASSWORD, device: { name: "iPhone", platform: "ios", app_version: "1.0.8" } } });
    token = signed.body.access_token;
  });

  it("gives the pictures, the link, the description and what the shop wrote about it", async () => {
    const category = await store.createCatalogCategory({ appId: app.id, name: "Bouquets", now: NOW });
    const p = await product({
      categoryIds: [category.id],
      brand: "Leqaa Atelier",
      dimensions: { width: 30, depth: null, height: 45 },
      weightGrams: 1250,
      variants: { attributes: [{ name: "Bouquet size", values: ["Classic", "Deluxe"] }], items: [{ id: 2, values: ["Deluxe"], priceCents: 899_00, salePriceCents: 799_00, stock: 3, sku: "SB-01-D", active: true }] },
      details: { facts: [{ name: "Stems", value: "24" }], info: [{ kind: "care", text: "Change the water every day." }], badges: ["handmade"] },
    });
    const id = await paid([{ productId: p.id, variantId: 2, variant: "Deluxe", imageAssetId: A }]);
    const { body } = await call("GET", "/apps/{app_id}/orders/{order_id}", { app_id: app.id, order_id: id });
    const line = body.lines[0];
    expect(line).toMatchObject({ name: "Serenity and Bliss", variant: "Deluxe", quantity: 1, unit: { amount_cents: 799_00 } });
    expect(line.image_url).toMatch(new RegExp(`/api/v1/assets/${A}$`));
    expect(line.product.url).toBe(`https://yallapp.test/a/${app.id}/product/${p.id}`);
    expect(line.product.images.map((u: string) => u.split("/").pop())).toEqual([A, B]);
    expect(line.product.description).toBe("White lilies and roses.\n\nWrapped by hand.");
    const said = Object.fromEntries(line.product.details.map((d: { label: string; value: string }) => [d.label, d.value]));
    expect(said).toMatchObject({ "Bouquet size": "Deluxe", "Code (SKU)": "SB-01-D", Category: "Bouquets", Brand: "Leqaa Atelier", "Left in stock": "2", Weight: "1.25 kg", Size: "W 30 × H 45 cm", Stems: "24", Badges: "Handmade" });
    expect(said["Price today"]).toContain("799");
    expect(said["Before the discount"]).toContain("899");
    expect(line.product.info).toEqual([{ title: "Care", text: "Change the water every day." }]);
  });

  it("says it in the person's language, with the shop's own translation", async () => {
    const p = await product({ translations: { ar: { name: "سكينة", description: "زنابق وورود بيضاء." } } });
    const id = await paid([{ productId: p.id }]);
    const { body } = await call("GET", "/apps/{app_id}/orders/{order_id}", { app_id: app.id, order_id: id }, { lang: "ar" });
    const line = body.lines[0];
    // What was ordered keeps its words; a line with no picture of its own takes the product's.
    expect(line.name).toBe("Serenity and Bliss");
    expect(line.image_url).toMatch(new RegExp(`${A}$`));
    expect(line.product.description).toBe("زنابق وورود بيضاء.");
    expect(line.product.details).toContainEqual({ label: "الكود (SKU)", value: "SB-01" });
  });

  it("keeps the line of a product deleted since, and lists carry the picture only", async () => {
    const id = await paid([{ productId: 999, imageAssetId: B }]);
    const { body } = await call("GET", "/apps/{app_id}/orders/{order_id}", { app_id: app.id, order_id: id });
    expect(body.lines[0]).toMatchObject({ name: "Serenity and Bliss", product: null });
    expect(body.lines[0].image_url).toMatch(new RegExp(`${B}$`));
    const list = await call("GET", "/apps/{app_id}/orders", { app_id: app.id });
    expect(list.body.items[0].lines[0].image_url).toMatch(new RegExp(`${B}$`));
    expect(list.body.items[0].lines[0]).not.toHaveProperty("product");
  });
});
