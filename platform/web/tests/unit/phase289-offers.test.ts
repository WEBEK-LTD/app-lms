import { beforeEach, describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { BOUTIQUE_MENU, boutiqueOrderView, boutiqueStatement, newBoutiqueInput, vendorPartsOf } from "@/lib/catalog/boutiques";
import { couponDiscount, spreadDiscount } from "@/lib/catalog/coupons";
import {
  applyOffers,
  bestOfferFor,
  offerCovers,
  offerFormValues,
  offerLabel,
  offerOn,
  orderOffersCents,
  parseOfferForm,
  providerLineCents,
  unitSaving,
  withMainCategories,
  type OfferLine,
} from "@/lib/catalog/offers";
import { knownTranslator } from "@/i18n/dashboard";
import { orderAmountsJson } from "@/lib/catalog/order-amounts";
import { newOrderMailValues } from "@/lib/catalog/payment";
import { encryptPaymentKeys } from "@/lib/catalog/settings";
import { sha256Hex } from "@/lib/crypto/tokens";
import type { MemoryStore } from "@/lib/data/memory";
import { DEFAULT_CATALOG_SETTINGS, type App, type CatalogOrder, type CatalogProductInput, type Restaurant, type StoreOffer } from "@/lib/data/types";
import { CatalogConnector } from "@/lib/hosted/connectors/catalog";
import { LogSender } from "@/lib/hosted/otp-sender";
import { handleHosted, type HostedContext, type HostedResult } from "@/lib/hosted/service";
import { orderAmountsJson as ownerAmountsJson } from "@/lib/owner/order-details";
import { orderReceipt } from "@/lib/receipts/build";
import { expectContract } from "./contract";
import { KEY, NOW, days, setupClient } from "./helpers";
import { payToken } from "./pay-token";

/**
 * 289.14 "Buy X, get Y" offers: the pricing (lib/catalog/offers.ts), the
 * hosted API's cart, products and checkout, and what an order keeps.
 */

let nextId = 1;
const offer = (over: Partial<StoreOffer> = {}): StoreOffer => ({
  id: nextId++,
  appId: "app",
  buy: 2,
  get: 1,
  percent: 100,
  scope: "all",
  productIds: [],
  categoryId: null,
  startsAt: null,
  endsAt: null,
  active: true,
  createdAt: NOW,
  updatedAt: NOW,
  ...over,
});
const line = (id: number, unitCents: number, quantity: number, categoryIds: number[] = [], addon = false): OfferLine => ({ product: { id, categoryIds, addon }, unitCents, quantity });

describe("289.14 when an offer is on and what it covers", () => {
  it("is on while turned on, from its start, until its end", () => {
    expect(offerOn(offer(), NOW)).toBe(true);
    expect(offerOn(offer({ active: false }), NOW)).toBe(false);
    expect(offerOn(offer({ startsAt: days(1) }), NOW)).toBe(false);
    expect(offerOn(offer({ startsAt: NOW }), NOW)).toBe(true);
    expect(offerOn(offer({ endsAt: NOW }), NOW)).toBe(false);
    expect(offerOn(offer({ endsAt: days(1) }), NOW)).toBe(true);
  });

  it("covers its products, its category's (and its sub-categories'), or every product but a gift add-on", () => {
    expect(offerCovers({ scope: "products", productIds: [4], categoryId: null }, { id: 4, categoryIds: [] })).toBe(true);
    expect(offerCovers({ scope: "products", productIds: [4], categoryId: null }, { id: 5, categoryIds: [] })).toBe(false);
    // A dress in Evening (a sub-category of Dresses) is in an offer on Dresses.
    const parents = new Map<number, number | null>([[11, 10], [10, null]]);
    expect(withMainCategories([11], parents).sort()).toEqual([10, 11]);
    expect(offerCovers({ scope: "category", productIds: [], categoryId: 10 }, { id: 5, categoryIds: withMainCategories([11], parents) })).toBe(true);
    expect(offerCovers({ scope: "category", productIds: [], categoryId: 11 }, { id: 5, categoryIds: [10] })).toBe(false);
    expect(offerCovers({ scope: "all", productIds: [], categoryId: null }, { id: 5, categoryIds: [] })).toBe(true);
    expect(offerCovers({ scope: "all", productIds: [], categoryId: null }, { id: 5, categoryIds: [], addon: true })).toBe(false);
    expect(offerCovers({ scope: "products", productIds: [5], categoryId: null }, { id: 5, categoryIds: [], addon: true })).toBe(true);
  });
});

describe("289.14 what a unit saves, in each currency's digits", () => {
  it("takes all of a free unit, and rounds a share to the cent", () => {
    expect(unitSaving(45000, 100, "TRY")).toBe(45000);
    expect(unitSaving(333, 50, "TRY")).toBe(167);
    expect(unitSaving(999, 10, "USD")).toBe(100);
    expect(unitSaving(0, 50, "TRY")).toBe(0);
  });

  it("keeps a whole yen in a currency without fractions, and a dinar's hundredths", () => {
    // ¥155 at 50% off: ¥77.50 is ¥78.
    expect(unitSaving(15500, 50, "JPY")).toBe(7800);
    expect(unitSaving(15500, 50, "JPY") % 100).toBe(0);
    // KWD 1.250 at 50%: 0.625 kept to the hundredth (0.630).
    expect(unitSaving(125, 50, "KWD")).toBe(63);
    expect(unitSaving(125, 100, "KWD")).toBe(125);
  });
});

describe("289.14 applying offers to a cart", () => {
  beforeEach(() => {
    nextId = 1;
  });

  it("buy 2, get 1 free: the cheapest unit, once there are three", () => {
    const o = offer();
    expect(applyOffers([o], [line(1, 30000, 2)], "TRY", NOW)).toEqual({ applied: [], totalCents: 0, lineCents: [0] });
    const three = applyOffers([o], [line(1, 30000, 2), line(2, 10000, 1)], "TRY", NOW);
    expect(three.totalCents).toBe(10000);
    expect(three.lineCents).toEqual([0, 10000]);
    expect(three.applied).toEqual([{ offer: o, cents: 10000, lines: [{ line: 1, units: 1, cents: 10000 }] }]);
  });

  it("discounts as many of the cheapest units as it has full groups", () => {
    const o = offer();
    // Six units: two groups, the two cheapest free.
    const six = applyOffers([o], [line(1, 50000, 3), line(2, 20000, 2), line(3, 10000, 1)], "TRY", NOW);
    expect(six.totalCents).toBe(30000);
    expect(six.applied[0]!.lines).toEqual([
      { line: 1, units: 1, cents: 20000 },
      { line: 2, units: 1, cents: 10000 },
    ]);
    // Seven: still two groups.
    expect(applyOffers([o], [line(1, 10000, 7)], "TRY", NOW).totalCents).toBe(20000);
    // Buy 3, get 2: five units make one group, two of them free.
    expect(applyOffers([offer({ buy: 3, get: 2 })], [line(1, 10000, 4), line(2, 5000, 1)], "TRY", NOW).totalCents).toBe(15000);
  });

  it("takes a share off with a percentage, rounded per unit", () => {
    const half = applyOffers([offer({ percent: 50 })], [line(1, 333, 3)], "TRY", NOW);
    expect(half.totalCents).toBe(167);
    // Two groups at 50%: each unit's half rounded on its own.
    expect(applyOffers([offer({ percent: 50 })], [line(1, 333, 6)], "TRY", NOW).totalCents).toBe(334);
    expect(applyOffers([offer({ percent: 50 })], [line(1, 15500, 3)], "JPY", NOW).totalCents).toBe(7800);
    expect(applyOffers([offer({ percent: 50 })], [line(1, 125, 3)], "KWD", NOW).totalCents).toBe(63);
  });

  it("only counts the products it covers, never an unavailable line", () => {
    const o = offer({ scope: "products", productIds: [1] });
    expect(applyOffers([o], [line(1, 10000, 2), line(2, 1000, 5)], "TRY", NOW).totalCents).toBe(0);
    expect(applyOffers([o], [line(1, 10000, 3), line(2, 1000, 5)], "TRY", NOW).lineCents).toEqual([10000, 0]);
    // The caller sends an unavailable line with no units.
    expect(applyOffers([offer()], [line(1, 10000, 2), line(2, 10000, 0)], "TRY", NOW).totalCents).toBe(0);
    // Off, not started or ended: none.
    for (const off of [offer({ active: false }), offer({ startsAt: days(2) }), offer({ endsAt: days(-1) })]) {
      expect(applyOffers([off], [line(1, 10000, 3)], "TRY", NOW).totalCents).toBe(0);
    }
  });

  it("gives each unit to the offer that saves most, and never discounts a unit twice", () => {
    const shoes = offer({ scope: "category", categoryId: 7 });
    const shop = offer({ percent: 50 });
    const lines = [line(1, 100000, 3, [7]), line(2, 50000, 3, [8])];
    const result = applyOffers([shop, shoes], lines, "TRY", NOW);
    // The shoes' offer saves more (₺1,000 free against ₺500 at 50% on two shirts): it takes the shoes first.
    expect(result.applied.map((a) => a.offer.id)).toEqual([shoes.id, shop.id]);
    expect(result.applied.map((a) => a.cents)).toEqual([100000, 25000]);
    expect(result.lineCents).toEqual([100000, 25000]);
    // A unit only once: never more units discounted than in the cart, and never more than the line.
    const units = result.applied.flatMap((a) => a.lines).reduce((n, l) => n + l.units, 0);
    expect(units).toBe(2);
    // The same saving: the oldest offer.
    const a = offer({ id: 20 });
    const b = offer({ id: 21 });
    expect(applyOffers([b, a], [line(1, 1000, 3)], "TRY", NOW).applied.map((x) => x.offer.id)).toEqual([20]);
  });

  it("is the same for the same cart, whatever the lines' order of equal prices", () => {
    const o = offer();
    const result = applyOffers([o], [line(1, 1000, 1), line(2, 1000, 1), line(3, 1000, 1)], "TRY", NOW);
    expect(result.applied[0]!.lines).toEqual([{ line: 0, units: 1, cents: 1000 }]);
  });
});

describe("289.14 the badge and its words", () => {
  it("names the offer in English, Arabic and Turkish, with Latin digits", () => {
    expect(offerLabel({ buy: 2, get: 1, percent: 100 })).toBe("Buy 2, get 1 free");
    expect(offerLabel({ buy: 3, get: 1, percent: 50 }, "en")).toBe("Buy 3, get 1 at 50% off");
    expect(offerLabel({ buy: 2, get: 1, percent: 100 }, "ar")).toBe("اشترِ 2 واحصل على 1 مجانًا");
    expect(offerLabel({ buy: 3, get: 1, percent: 50 }, "ar-EG")).toBe("اشترِ 3 واحصل على 1 بخصم 50%");
    expect(offerLabel({ buy: 2, get: 1, percent: 100 }, "tr")).toBe("2 alana 1 bedava");
    expect(offerLabel({ buy: 3, get: 1, percent: 50 }, "tr")).toBe("3 alana 1 %50 indirimli");
    expect(offerLabel({ buy: 2, get: 1, percent: 100 }, "fr")).toBe("Buy 2, get 1 free");
  });

  it("shows the offer that gives most on a product", () => {
    const small = offer({ buy: 3, get: 1, percent: 50 });
    const big = offer({ buy: 2, get: 1, percent: 100 });
    expect(bestOfferFor([small, big], { id: 1, categoryIds: [] }, NOW)?.id).toBe(big.id);
    expect(bestOfferFor([small, offer({ active: false })], { id: 1, categoryIds: [] }, NOW)?.id).toBe(small.id);
    expect(bestOfferFor([offer({ scope: "products", productIds: [2] })], { id: 1, categoryIds: [] }, NOW)).toBeNull();
  });
});

describe("289.14 an order's offers for the payment providers, the order screen and the boutiques", () => {
  it("makes the provider lines add up to what is charged, a free line keeping one cent", () => {
    const lines = [
      { unitCents: 30000, quantity: 2 },
      { unitCents: 10000, quantity: 1, offerCents: 10000 },
    ];
    const cents = providerLineCents(lines, 5000, spreadDiscount);
    expect(cents.every((c) => c >= 1)).toBe(true);
    expect(cents.reduce((a, b) => a + b, 0)).toBe(70000 - 10000 - 5000);
    // Without offers, exactly the coupon's spread as before.
    expect(providerLineCents([{ unitCents: 300, quantity: 2 }, { unitCents: 100, quantity: 1 }], 70, spreadDiscount)).toEqual(spreadDiscount([600, 100], 70));
  });

  it("applies the coupon to what the offers left", () => {
    const subtotal = 70000;
    const offers = applyOffers([offer()], [line(1, 30000, 2), line(2, 10000, 1)], "TRY", NOW).totalCents;
    const coupon = { id: 1, appId: "a", code: "TEN", kind: "percent" as const, value: 10, minOrderCents: 65000, endsAt: null, maxUses: null, usedCount: 0, active: true, createdAt: NOW };
    // ₺700 less the ₺100 offer is ₺600: under the coupon's ₺650 minimum.
    expect(couponDiscount(coupon, subtotal - offers, "TRY", NOW)).toEqual({ ok: false, message: "This coupon is for orders of ₺650 or more." });
    expect(couponDiscount({ ...coupon, minOrderCents: null }, subtotal - offers, "TRY", NOW)).toEqual({ ok: true, discountCents: 6000 });
  });

  it("keeps a boutique's part after its lines' offers, and its statement and view with it", () => {
    const vendors = new Map([[7, { id: 7, name: "Lina", commissionBp: 1000, commissionFixed: null }]]);
    const parts = vendorPartsOf(
      [
        { productId: 1, name: "Dress", quantity: 3, unitCents: 10000, imageAssetId: null, digital: false, vendorId: 7, offerCents: 10000 },
        { productId: 2, name: "Scarf", quantity: 1, unitCents: 5000, imageAssetId: null, digital: false },
      ],
      vendors,
      NOW,
    );
    expect(parts).toEqual([{ vendorId: 7, name: "Lina", subtotalCents: 20000, commissionCents: 2000, status: "new", updatedAt: NOW }]);
    const order = { id: 1, paidAt: NOW, status: "processing", lines: [{ productId: 1, name: "Dress", quantity: 3, unitCents: 10000, imageAssetId: null, digital: false, vendorId: 7, offerCents: 10000 }], vendorParts: parts, currency: "TRY", customer: null } as unknown as CatalogOrder;
    expect(boutiqueStatement([order], 7, days(-1), days(1))).toMatchObject({ salesCents: 20000, commissionCents: 2000, netCents: 18000 });
    expect(boutiqueOrderView(order, 7, "1001")!.lines[0]).toMatchObject({ unitCents: 10000, totalCents: 20000, offerCents: 10000 });
  });

  it("lists each offer in the order's amounts, receipt and email, before the coupon", () => {
    const order = {
      id: 4,
      appId: "a",
      currency: "TRY",
      subtotalCents: 70000,
      shippingCents: 5000,
      totalCents: 70000 - 10000 - 6000 + 5000,
      couponCode: "TEN",
      discountCents: 6000,
      offers: [{ offerId: 3, buy: 2, get: 1, percent: 100, cents: 10000, lines: [{ line: 1, units: 1, cents: 10000 }] }],
      lines: [
        { productId: 1, name: "Shirt", quantity: 2, unitCents: 30000, imageAssetId: null, digital: false },
        { productId: 2, name: "Socks", quantity: 1, unitCents: 10000, imageAssetId: null, digital: false, offerCents: 10000 },
      ],
      points: null,
      tax: null,
      delivery: null,
      status: "processing",
      paidAt: NOW,
      createdAt: NOW,
      customer: null,
      commissionCents: null,
    } as unknown as CatalogOrder;
    expect(orderOffersCents(order)).toBe(10000);
    const amounts = orderAmountsJson(order, "tr");
    expect(amounts.offers).toEqual([{ id: 3, label: "2 alana 1 bedava", amount: "₺100" }]);
    expect(amounts).toMatchObject({ subtotal: "₺700", discount: { code: "TEN", amount: "₺60" }, total: "₺590" });
    // An order without offers: as before, no `offers`.
    expect(orderAmountsJson({ ...order, offers: null })).not.toHaveProperty("offers");
    expect(ownerAmountsJson(order, "en").offers).toEqual([{ id: 3, label: "Buy 2, get 1 free", amount: expect.anything() }]);
    const receipt = orderReceipt({ lang: "ar", app: { appName: "Moda", supportEmail: null, hostedSettings: null, primaryColor: null, demo: false } as never, order, zone: "Europe/Istanbul" });
    const labels = receipt.totals.map((t) => t.label);
    expect(labels).toContain("اشترِ 2 واحصل على 1 مجانًا");
    expect(labels.indexOf("اشترِ 2 واحصل على 1 مجانًا")).toBeLessThan(labels.findIndex((l) => l.includes("TEN")));
    expect(newOrderMailValues(order, "Moda", "https://yallapp.test/dashboard/orders").order_lines).toContain("Buy 2, get 1 free: -₺100");
  });
});

describe("289.14 the dashboard's offer form", () => {
  const form = (over: Record<string, string> = {}) => ({ buy: "2", get: "1", kind: "free", percent: "", scope: "all", productIds: "", categoryId: "", startsOn: "", endsOn: "", ...over });

  it("reads buy, get, free or a share off, what it applies to and its days", () => {
    expect(parseOfferForm(form(), NOW)).toEqual({ ok: true, value: { buy: 2, get: 1, percent: 100, scope: "all", productIds: [], categoryId: null, startsAt: null, endsAt: null } });
    expect(parseOfferForm(form({ kind: "percent", percent: "50", scope: "products", productIds: "4,5,4" }), NOW)).toMatchObject({ ok: true, value: { percent: 50, productIds: [4, 5] } });
    expect(parseOfferForm(form({ scope: "category", categoryId: "9", startsOn: "2026-10-12", endsOn: "2026-10-30" }), NOW)).toMatchObject({
      ok: true,
      value: { categoryId: 9, startsAt: new Date("2026-10-12T00:00:00Z"), endsAt: new Date("2026-10-30T23:59:59Z") },
    });
  });

  it("says what is wrong", () => {
    const errors = (over: Record<string, string>) => {
      const parsed = parseOfferForm(form(over), NOW);
      return parsed.ok ? {} : parsed.errors;
    };
    expect(errors({ buy: "1" })).toHaveProperty("buy");
    expect(errors({ buy: "11" })).toHaveProperty("buy");
    expect(errors({ get: "0" })).toHaveProperty("get");
    expect(errors({ get: "11" })).toHaveProperty("get");
    expect(errors({ kind: "percent", percent: "0" })).toHaveProperty("percent");
    expect(errors({ kind: "percent", percent: "101" })).toHaveProperty("percent");
    expect(errors({ scope: "products" })).toHaveProperty("productIds");
    expect(errors({ scope: "category" })).toHaveProperty("categoryId");
    expect(errors({ endsOn: "2026-10-01" })).toHaveProperty("endsOn");
    expect(errors({ startsOn: "2026-11-02", endsOn: "2026-11-01" })).toHaveProperty("startsOn");
    // An offer being changed may keep an end that passed.
    expect(parseOfferForm(form({ endsOn: "2026-10-01" }), NOW, { editing: true }).ok).toBe(true);
  });

  it("shows a saved offer back", () => {
    const saved = offer({ percent: 30, scope: "products", productIds: [3, 4], endsAt: new Date("2026-11-01T23:59:59Z") });
    expect(offerFormValues(saved)).toMatchObject({ buy: "2", get: "1", kind: "percent", percent: "30", scope: "products", productIds: "3,4", endsOn: "2026-11-01", startsOn: "" });
    expect(parseOfferForm(offerFormValues(saved), NOW)).toMatchObject({ ok: true, value: { percent: 30, productIds: [3, 4] } });
  });
});

describe("289.14 the form's messages in the dashboard's languages", () => {
  it("translates every message the form and its actions give", () => {
    const messages = [
      ...["buy", "get", "percent", "productIds", "categoryId", "endsOn"].flatMap((field) => {
        const over: Record<string, Record<string, string>> = {
          buy: { buy: "1" },
          get: { get: "0" },
          percent: { kind: "percent", percent: "0" },
          productIds: { scope: "products" },
          categoryId: { scope: "category" },
          endsOn: { endsOn: "2026-10-01" },
        };
        const parsed = parseOfferForm({ buy: "2", get: "1", kind: "free", scope: "all", ...over[field] }, NOW);
        return parsed.ok ? [] : Object.values(parsed.errors);
      }),
      ...Object.values((parseOfferForm({ buy: "2", get: "1", startsOn: "2026-11-02", endsOn: "2026-11-01" }, NOW) as { errors: Record<string, string> }).errors),
      ...Object.values((parseOfferForm({ buy: "2", get: "1", startsOn: "soon" }, NOW) as { errors: Record<string, string> }).errors),
      "You can have up to 50 offers.",
      "Offer added.",
      "Offer saved.",
      "This offer doesn't exist anymore.",
    ];
    expect(messages).toHaveLength(12);
    for (const lang of ["ar", "tr"] as const) {
      const k = knownTranslator(lang);
      for (const message of messages) expect(k(message), `${lang}: ${message}`).not.toBe(message);
    }
    expect(knownTranslator("tr")("Enter how many to buy, from 2 to 10.")).toBe("Kaç ürün alınacağını 2 ile 10 arasında girin.");
  });
});

describe("289.14 offers in the hosted API", () => {
  let store: MemoryStore;
  let app: App;
  let lina: Restaurant;
  const ids = { shirt: 0, socks: 0, dress: 0, gift: 0 };
  const ASSET = (id: string) => `https://yallapp.test/api/v1/assets/${id}`;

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

  const addOffer = (over: Partial<StoreOffer> = {}) => {
    const { id: _id, ...rest } = offer({ appId: app.id, ...over });
    void _id;
    return store.createStoreOffer(rest);
  };

  beforeEach(async () => {
    ({ store } = await setupClient());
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
    lina = await store.createRestaurant(newBoutiqueInput(app.id, { name: "Lina Atelier", description: null, phone: null, area: null, commissionBp: 1000, commissionFixed: null, active: true, paused: false, position: null }, 1), BOUTIQUE_MENU, NOW);
    const tops = await store.createCatalogCategory({ appId: app.id, name: "Tops", now: NOW });
    ids.shirt = (await store.createCatalogProduct(product({ name: "Linen Shirt", priceCents: 30000, categoryIds: [tops.id] }), new Date(NOW.getTime() + 1000))).id;
    ids.socks = (await store.createCatalogProduct(product({ name: "Socks", priceCents: 10000 }), new Date(NOW.getTime() + 2000))).id;
    ids.dress = (await store.createCatalogProduct(product({ name: "Silk Dress", priceCents: 45000, vendorId: lina.id }), new Date(NOW.getTime() + 3000))).id;
    ids.gift = (await store.createCatalogProduct(product({ name: "Gift card", priceCents: 2000, addon: true, addonFor: { offerWith: "all", categoryIds: [], productIds: [] } }), new Date(NOW.getTime() + 4000))).id;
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
    connector: new CatalogConnector({ store, app, assetUrl: ASSET, platformUrl: "https://yallapp.test" }),
  });

  async function call(method: string, route: string, options: { body?: unknown; query?: Record<string, string>; params?: string[]; lang?: string } = {}): Promise<HostedResult> {
    let concrete = route;
    for (const param of options.params ?? []) concrete = concrete.replace(/\{[^}]+\}/, param);
    const result = await handleHosted(context(), { method, path: concrete.split("/").filter(Boolean), query: new URLSearchParams(options.query ?? {}), body: options.body, token: null, ...(options.lang ? { headers: new Headers({ "accept-language": options.lang }) } : {}) });
    expectContract(method, route, result);
    return result;
  }

  it("keeps offers in the memory store", async () => {
    const made = await addOffer({ scope: "products", productIds: [ids.shirt], percent: 40, endsAt: days(3) });
    expect(await store.getStoreOffer(app.id, made.id)).toEqual(made);
    expect(await store.updateStoreOffer(app.id, made.id, { active: false, updatedAt: days(1) })).toBe(true);
    expect((await store.getStoreOffer(app.id, made.id))?.active).toBe(false);
    expect(await store.getStoreOffer("another-app", made.id)).toBeNull();
    expect(await store.updateStoreOffer("another-app", made.id, { active: true })).toBe(false);
    expect(await store.deleteStoreOffer("another-app", made.id)).toBe(false);
    expect(await store.deleteStoreOffer(app.id, made.id)).toBe(true);
    expect(await store.listStoreOffers(app.id)).toEqual([]);
  });

  it("leaves products and carts as they were without offers", async () => {
    const list = (await call("GET", "/store/products")).body as { items: Record<string, unknown>[] };
    expect(list.items.every((p) => !("offer" in p))).toBe(true);
    const cart = (await call("POST", "/store/cart", { query: { platform: "android" }, body: { lines: [{ product_id: ids.shirt, quantity: 3 }] } })).body as Record<string, unknown>;
    expect(cart).not.toHaveProperty("offers");
    expect(cart).toMatchObject({ subtotal: "₺900", total: "₺950" });
  });

  it("puts the offer's badge on the products it covers, in the app's language", async () => {
    const made = await addOffer({ scope: "products", productIds: [ids.shirt] });
    const list = (await call("GET", "/store/products")).body as { items: { id: number; offer?: unknown }[] };
    expect(list.items.find((p) => p.id === ids.shirt)?.offer).toEqual({ id: made.id, buy: 2, get: 1, percent: 100, label: "Buy 2, get 1 free", ends_at: null });
    expect(list.items.find((p) => p.id === ids.socks)).not.toHaveProperty("offer");
    const detail = (await call("GET", "/store/products/{product_id}", { params: [String(ids.shirt)], lang: "ar" })).body as { offer: { label: string } };
    expect(detail.offer.label).toBe("اشترِ 2 واحصل على 1 مجانًا");
    // Off: no badge.
    await store.updateStoreOffer(app.id, made.id, { active: false });
    expect(((await call("GET", "/store/products")).body as { items: Record<string, unknown>[] }).items.every((p) => !("offer" in p))).toBe(true);
  });

  it("gives the cart each offer's saving and the lines it touched, then the coupon on what is left", async () => {
    const made = await addOffer({ scope: "category", categoryId: (await store.listCatalogCategories(app.id))[0]!.id, percent: 50 });
    await store.createCatalogCoupon({ appId: app.id, code: "TEN", kind: "percent", value: 10, minOrderCents: null, endsAt: null, maxUses: null, active: true, createdAt: NOW });
    const lines = [
      { product_id: ids.shirt, quantity: 3 },
      { product_id: ids.socks, quantity: 1 },
    ];
    const cart = (await call("POST", "/store/cart", { query: { platform: "android" }, body: { lines, coupon: "TEN" } })).body as Record<string, unknown>;
    expect(cart.offers).toEqual([
      {
        id: made.id,
        buy: 2,
        get: 1,
        percent: 50,
        label: "Buy 2, get 1 at 50% off",
        saving: "₺150",
        saving_amount: "150.00",
        currency: "TRY",
        lines: [{ line: 0, product_id: ids.shirt, variation_id: null, units: 1, saving: "₺150", saving_amount: "150.00", currency: "TRY" }],
      },
    ]);
    // ₺1,000 less ₺150, less 10% of the ₺850 left, plus ₺50 shipping.
    expect(cart).toMatchObject({ subtotal: "₺1,000", offers_discount: "₺150", offers_discount_amount: "150.00", discount: "₺85", total: "₺815", total_amount: "815.00" });
  });

  it("charges the right total at checkout and keeps the offers on the order, a boutique's part after them", async () => {
    const made = await addOffer();
    const lines = [
      { product_id: ids.dress, quantity: 2 },
      { product_id: ids.socks, quantity: 1 },
      // A gift add-on isn't in a whole-shop offer.
      { product_id: ids.gift, quantity: 1, addon_of: ids.dress },
    ];
    const cart = (await call("POST", "/store/cart", { query: { platform: "android" }, body: { lines } })).body as { total: string; vendors: { subtotal: string }[]; offers: { lines: { line: number }[] }[] };
    expect(cart.offers[0]!.lines).toEqual([expect.objectContaining({ line: 1, units: 1 })]);
    // The boutique's group: its two dresses, untouched by the offer.
    expect(cart.vendors[0]!.subtotal).toBe("₺900");
    const link = await call("POST", "/store/checkout-link", { query: { platform: "android" }, body: { lines } });
    expect(link.status).toBe(200);
    const order = (await store.getCatalogOrderByToken(sha256Hex(payToken((link.body as { url: string }).url))))!;
    expect(order.subtotalCents).toBe(90000 + 10000 + 2000);
    expect(order.offers).toEqual([{ offerId: made.id, buy: 2, get: 1, percent: 100, cents: 10000, lines: [{ line: 1, units: 1, cents: 10000 }] }]);
    expect(order.lines.map((l) => l.offerCents ?? 0)).toEqual([0, 10000, 0]);
    expect(order.totalCents).toBe(102000 - 10000 + 5000);
    expect(cart.total).toBe("₺970");
    expect(order.vendorParts).toEqual([{ vendorId: lina.id, name: "Lina Atelier", subtotalCents: 90000, commissionCents: 9000, status: "new", updatedAt: NOW }]);
  });

  it("takes a boutique's part down by the offers on its lines", async () => {
    await addOffer({ scope: "products", productIds: [ids.dress] });
    const link = await call("POST", "/store/checkout-link", { query: { platform: "android" }, body: { lines: [{ product_id: ids.dress, quantity: 3 }] } });
    const order = (await store.getCatalogOrderByToken(sha256Hex(payToken((link.body as { url: string }).url))))!;
    expect(order.totalCents).toBe(135000 - 45000 + 5000);
    expect(order.vendorParts?.[0]).toMatchObject({ subtotalCents: 90000, commissionCents: 9000 });
    // The cart's group says the same.
    const cart = (await call("POST", "/store/cart", { query: { platform: "android" }, body: { lines: [{ product_id: ids.dress, quantity: 3 }] } })).body as { vendors: { subtotal: string }[] };
    expect(cart.vendors[0]!.subtotal).toBe("₺900");
  });
});
