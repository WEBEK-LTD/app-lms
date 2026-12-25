import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { APP_TABLES } from "@/lib/apps/app-tables";
import { copyApp } from "@/lib/apps/copy";
import { checkDealTarget, groupDealFormValues, parseGroupDealForm } from "@/lib/catalog/group-deal-forms";
import { dealOn, dealShown, dealTarget, GROUP_JOIN_LIMIT, groupEndsAt, groupOrderInStock, groupPayBy, groupPriceLabel, productGroupDealJson } from "@/lib/catalog/group-deals";
import { groupPriceLabel as canvasLabel } from "@/lib/catalog/group-words";
import { closeDealGroups, groupPayToken, groupWords, joinGroup, runStoreGroups, settleGroup, type GroupDeps } from "@/lib/catalog/groups";
import { formatCents } from "@/lib/catalog/money";
import { encryptPaymentKeys, payLinkExpired } from "@/lib/catalog/settings";
import { sha256Hex } from "@/lib/crypto/tokens";
import { MemoryStore } from "@/lib/data/memory";
import { DEFAULT_CATALOG_SETTINGS, type App, type CatalogProduct, type CatalogProductInput, type CatalogSettings, type HostedUser, type StoreGroupDeal } from "@/lib/data/types";
import { connectorFor } from "@/lib/hosted/connectors";
import { LogSender } from "@/lib/hosted/otp-sender";
import { handleHosted, type HostedContext, type HostedResult } from "@/lib/hosted/service";
import { SERVER_MESSAGES_AR } from "@/lib/i18n/builtin/ar";
import { SERVER_MESSAGES_TR } from "@/lib/i18n/builtin/tr";
import { DEFAULT_GIFTS } from "@/lib/selling/gifts";
import { groupDealsOffBy } from "@/lib/selling/store";
import { ACCOUNT_ITEMS, menuWithAllItems } from "@/lib/studio/screens";
import { STUDIO_BINDS } from "@/lib/pages/types";
import { expectContract } from "./contract";
import { NOW, setupClient } from "./helpers";
import { dealOf, groupApp, groupCustomer, NOW as SUITE_NOW, storeGroupStoreSuite } from "./store-group-store-suite";

const KEY = Buffer.alloc(32, 7);
const SECRET = "test-signing-secret-0123456789abcdef0123456789";
const HOUR = 3_600_000;
const DEVICE = { id: "install-28916", platform: "android", name: "Pixel 8", app_version: "1.0.0" };

const productInput = (appId: string, over: Partial<CatalogProductInput> = {}): CatalogProductInput => ({
  appId,
  name: "Linen shirt",
  description: "",
  priceCents: 50000,
  salePriceCents: null,
  categoryIds: [],
  imageAssetIds: [],
  stock: null,
  digital: false,
  featured: false,
  active: true,
  sku: null,
  ...over,
});

const deal = (over: Partial<StoreGroupDeal> = {}): StoreGroupDeal => ({ id: 1, ...dealOf("app", 7), ...over });

describe("289.16 the store keeps groups the same on every store", () => {
  storeGroupStoreSuite(() => new MemoryStore());
});

describe("289.16 a deal's rules", () => {
  const product = (over: Partial<CatalogProduct> = {}): CatalogProduct => ({ id: 7, ...productInput("app"), salesCount: 0, createdAt: NOW, updatedAt: NOW, ...over });
  const variants = {
    attributes: [{ name: "Size", values: ["S", "M", "L"] }],
    items: [
      { id: 1, values: ["S"], priceCents: null, salePriceCents: null, stock: 4, sku: null, active: true },
      { id: 2, values: ["M"], priceCents: 60000, salePriceCents: null, stock: 0, sku: null, active: true },
      { id: 3, values: ["L"], priceCents: null, salePriceCents: null, stock: null, sku: null, active: false },
    ],
  } as unknown as CatalogProduct["variants"];

  it("is on while active and within its days", () => {
    expect(dealOn(deal(), NOW)).toBe(true);
    expect(dealOn(deal({ active: false }), NOW)).toBe(false);
    expect(dealOn(deal({ startsAt: new Date(NOW.getTime() + 1) }), NOW)).toBe(false);
    expect(dealOn(deal({ startsAt: NOW }), NOW)).toBe(true);
    expect(dealOn(deal({ endsAt: NOW }), NOW)).toBe(false);
    expect(dealOn(deal({ endsAt: new Date(NOW.getTime() + 1) }), NOW)).toBe(true);
  });

  it("opens a group for its hours, never past its last day", () => {
    expect(groupEndsAt(deal({ hours: 48 }), NOW)).toEqual(new Date(NOW.getTime() + 48 * HOUR));
    const end = new Date(NOW.getTime() + 5 * HOUR);
    expect(groupEndsAt(deal({ hours: 48, endsAt: end }), NOW)).toEqual(end);
  });

  it("is on a product sold without choices to make, or on one of its variants", () => {
    expect(dealTarget(product(), null)).toMatchObject({ priceCents: 50000, stock: null, variant: null });
    expect(dealTarget(product({ salePriceCents: 45000 }), null)).toMatchObject({ priceCents: 45000 });
    expect(dealTarget(product({ stock: 3 }), null)).toMatchObject({ stock: 3 });
    expect(dealTarget(product({ active: false }), null)).toBeNull();
    expect(dealTarget(product({ addon: true }), null)).toBeNull();
    // A digital product isn't sold in the iPhone app.
    expect(dealTarget(product({ digital: true }), null)).toBeNull();
    expect(dealTarget(product(), 1)).toBeNull();
    expect(dealTarget(product({ optionGroups: [{ id: "g", name: "Engraving", min: 1, max: 1, options: [] }] }), null)).toBeNull();
    // Optional choices are fine: the order has none.
    expect(dealTarget(product({ optionGroups: [{ id: "g", name: "Gift wrap", min: 0, max: 1, options: [] }] }), null)).not.toBeNull();
    const withSizes = product({ variants });
    expect(dealTarget(withSizes, null)).toBeNull();
    expect(dealTarget(withSizes, 1)).toMatchObject({ priceCents: 50000, stock: 4, variant: { id: 1 } });
    expect(dealTarget(withSizes, 2)).toMatchObject({ priceCents: 60000, stock: 0 });
    expect(dealTarget(withSizes, 3)).toBeNull();
    expect(dealTarget(withSizes, 9)).toBeNull();
  });

  it("shows only while it saves something and there's stock", () => {
    expect(dealShown(deal({ priceCents: 35000 }), dealTarget(product(), null), NOW)).toBe(true);
    expect(dealShown(deal({ priceCents: 50000 }), dealTarget(product(), null), NOW)).toBe(false);
    expect(dealShown(deal({ priceCents: 35000 }), dealTarget(product({ salePriceCents: 30000 }), null), NOW)).toBe(false);
    expect(dealShown(deal({ priceCents: 35000 }), dealTarget(product({ stock: 0 }), null), NOW)).toBe(false);
    expect(dealShown(deal({ priceCents: 35000, active: false }), dealTarget(product(), null), NOW)).toBe(false);
  });

  it("serves the open group's terms, members and time left", () => {
    const target = dealTarget(product({ stock: 3 }), null)!;
    const open = { id: 5, appId: "app", dealId: 1, productId: 7, variantId: null, priceCents: 30000, size: 4, status: "open" as const, startedAt: NOW, endsAt: new Date(NOW.getTime() + 2 * HOUR), closedAt: null, settledAt: null, memberCount: 3 };
    expect(productGroupDealJson({ deal: deal(), group: open, target, currency: "TRY", now: NOW, lang: "en", needsPlace: false })).toEqual({
      id: 1,
      product_id: 7,
      variation_id: null,
      variation_name: null,
      price: "₺300",
      price_amount: "300.00",
      regular_price: "₺500",
      regular_price_amount: "500.00",
      currency: "TRY",
      percent_off: 40,
      label: "Group price ₺300",
      size: 4,
      members: 3,
      places_left: 1,
      group_id: 5,
      ends_at: open.endsAt.toISOString(),
      seconds_left: 7200,
      hours: 48,
      deal_ends_at: null,
      max_quantity: 3,
      needs_place: false,
    });
    // Without an open group (or one whose time ended): the deal's terms for the next one.
    const next = productGroupDealJson({ deal: deal(), group: { ...open, endsAt: NOW }, target: dealTarget(product(), null)!, currency: "TRY", now: NOW, lang: "ar", needsPlace: true });
    expect(next).toMatchObject({ price: "₺350", size: 3, members: 0, places_left: 3, group_id: null, ends_at: null, seconds_left: null, max_quantity: 5, label: "سعر المجموعة \u200e₺350", needs_place: true });
    expect(groupPriceLabel("₺350", "tr")).toBe("Grup fiyatı ₺350");
  });

  it("reads the owner's form and checks the product", () => {
    const now = NOW;
    expect(parseGroupDealForm({ product: "7", price: "350", size: "5", duration: "2", unit: "days", startsOn: "", endsOn: "2026-10-31" }, now, "TRY")).toEqual({
      ok: true,
      value: { productId: 7, variantId: null, priceCents: 35000, size: 5, hours: 48, startsAt: null, endsAt: new Date("2026-10-31T23:59:59Z") },
    });
    expect(parseGroupDealForm({ product: "7:2", price: "350", size: "2", duration: "6", unit: "hours" }, now, "TRY")).toMatchObject({ ok: true, value: { variantId: 2, hours: 6 } });
    const bad = parseGroupDealForm({ product: "", price: "0", size: "51", duration: "15", unit: "days", startsOn: "2026-11-02", endsOn: "2026-10-01" }, now, "TRY");
    expect(bad).toEqual({
      ok: false,
      errors: {
        product: "Choose the product.",
        price: "Enter the group price, like 350.",
        size: "Enter how many people complete a group, from 2 to 50.",
        duration: "A group stays open from 1 hour to 14 days.",
        endsOn: "Choose a day from today on, or leave it empty.",
        startsOn: "It must start before it ends.",
      },
    });
    expect(parseGroupDealForm({ product: "7", price: "350", size: "1", duration: "0", unit: "hours" }, now, "TRY")).toMatchObject({ ok: false, errors: { size: expect.any(String), duration: expect.any(String) } });
    // An end that passed may stay when editing.
    expect(parseGroupDealForm({ product: "7", price: "350", size: "3", duration: "1", unit: "days", endsOn: "2026-10-01" }, now, "TRY", { editing: true })).toMatchObject({ ok: true });

    expect(checkDealTarget(product(), { variantId: null, priceCents: 35000 })).toEqual({ ok: true });
    expect(checkDealTarget(product(), { variantId: null, priceCents: 50000 })).toEqual({ ok: false, field: "price", message: "The group price must be below the product's price." });
    expect(checkDealTarget(product({ variants }), { variantId: null, priceCents: 1000 })).toEqual({ ok: false, field: "product", message: "Choose which of its variants." });
    expect(checkDealTarget(product({ variants }), { variantId: 2, priceCents: 55000 })).toEqual({ ok: true });
    expect(checkDealTarget(product({ optionGroups: [{ id: "g", name: "Engraving", min: 1, max: 1, options: [] }] }), { variantId: null, priceCents: 1000 })).toMatchObject({ ok: false, field: "product" });
    expect(checkDealTarget(product({ digital: true }), { variantId: null, priceCents: 1000 })).toEqual({ ok: false, field: "product", message: "A digital product can't be a group deal." });
    // A product switched off may still get its deal ready.
    expect(checkDealTarget(product({ active: false }), { variantId: null, priceCents: 1000 })).toEqual({ ok: true });
    expect(checkDealTarget(null, { variantId: null, priceCents: 1000 })).toMatchObject({ ok: false, field: "product" });

    const saved = deal({ productId: 7, variantId: 2, priceCents: 35050, hours: 72, startsAt: new Date("2026-10-20T00:00:00Z"), endsAt: new Date("2026-10-31T23:59:59Z") });
    expect(groupDealFormValues(saved, "TRY")).toEqual({ product: "7:2", price: "350.50", size: "3", duration: "3", unit: "days", startsOn: "2026-10-20", endsOn: "2026-10-31" });
    expect(groupDealFormValues({ ...saved, hours: 30 }, "TRY")).toMatchObject({ duration: "30", unit: "hours" });
  });

  it("gives a group order's link 24 hours, an ordinary order's an hour", () => {
    const order = { createdAt: NOW, groupBuy: { groupId: 1, dealId: 1 } };
    expect(payLinkExpired(order, new Date(NOW.getTime() + 23 * HOUR))).toBe(false);
    expect(payLinkExpired(order, new Date(NOW.getTime() + 24 * HOUR + 1))).toBe(true);
    expect(payLinkExpired({ createdAt: NOW }, new Date(NOW.getTime() + 61 * 60_000))).toBe(true);
    expect(payLinkExpired({ createdAt: NOW, groupBuy: null }, new Date(NOW.getTime() + 59 * 60_000))).toBe(false);
    expect(groupPayBy(order)).toEqual(new Date(NOW.getTime() + 24 * HOUR));
    expect(groupPayBy({ createdAt: NOW })).toBeNull();
  });

  it("checks the stock again before a group order is paid", () => {
    const line = { productId: 7, name: "Linen shirt", quantity: 2, unitCents: 35000, imageAssetId: null, digital: false };
    expect(groupOrderInStock({ lines: [line] }, product({ stock: 2 }))).toBe(true);
    expect(groupOrderInStock({ lines: [line] }, product({ stock: 1 }))).toBe(false);
    expect(groupOrderInStock({ lines: [line] }, product({ active: false }))).toBe(false);
    expect(groupOrderInStock({ lines: [line] }, null)).toBe(false);
    expect(groupOrderInStock({ lines: [{ ...line, variantId: 1 }] }, product({ variants }))).toBe(true);
    expect(groupOrderInStock({ lines: [{ ...line, variantId: 2 }] }, product({ variants }))).toBe(false);
  });
});

describe("289.16 joining, completing and settling", () => {
  let store: MemoryStore;
  let app: App;
  let shirt: CatalogProduct;
  let people: HostedUser[];
  let now: Date;

  const deps = (at: Date = now): GroupDeps => ({ store, app, now: at, platformUrl: "https://yallapp.test", boutiques: false, signingSecret: SECRET });
  const inbox = async (user: HostedUser) => (await store.listHostedNotifications({ appId: app.id, userId: user.id, since: new Date(0), page: 1, perPage: 50 })).items;

  beforeEach(async () => {
    store = new MemoryStore();
    const made = await groupApp(store);
    app = { ...made, catalogSettings: { ...DEFAULT_CATALOG_SETTINGS, shippingCents: 4000, freeShippingOverCents: 100000, payment: encryptPaymentKeys(made.id, "sandbox-api", "sandbox-secret", true, KEY), tax: { label: "KDV", rateBps: 2000, included: false } } };
    await store.updateApp(app.id, { catalogSettings: app.catalogSettings }, SUITE_NOW);
    shirt = await store.createCatalogProduct(productInput(app.id, { stock: 10 }), SUITE_NOW);
    people = await Promise.all([1, 2, 3, 4].map((n) => groupCustomer(store, app.id, 100 + n)));
    now = SUITE_NOW;
  });

  const addDeal = (over: Partial<Omit<StoreGroupDeal, "id">> = {}) => store.createStoreGroupDeal(dealOf(app.id, shirt.id, over));

  it("joins free, completes exactly at its size and makes each member's order at the group price", async () => {
    const d = await addDeal();
    // A "Buy 2, get 1 free" offer and a coupon don't apply on top of the group price.
    await store.createStoreOffer({ appId: app.id, buy: 2, get: 1, percent: 100, scope: "all", productIds: [], categoryId: null, startsAt: null, endsAt: null, active: true, createdAt: SUITE_NOW, updatedAt: SUITE_NOW });
    const first = await joinGroup(deps(), people[0]!, { dealId: d.id, quantity: 3, lang: "ar" });
    expect(first).toMatchObject({ ok: true, completed: false, group: { memberCount: 1, status: "open" } });
    const second = await joinGroup(deps(), people[1]!, { dealId: d.id, quantity: 1, lang: "en" });
    expect(second).toMatchObject({ ok: true, completed: false, group: { memberCount: 2 } });
    // Nothing is charged or held while it is open.
    expect((await store.listCatalogOrders({ appId: app.id, offset: 0, limit: 50 })).items).toEqual([]);
    const third = await joinGroup(deps(), people[2]!, { dealId: d.id, quantity: 2, lang: "tr" });
    expect(third).toMatchObject({ ok: true, completed: true, group: { memberCount: 3, status: "complete" } });
    if (!third.ok) throw new Error("joined");

    const members = await store.listStoreGroupMembers(app.id, [third.group.id]);
    expect(members.map((m) => m.outcome)).toEqual(["ordered", "ordered", "ordered"]);
    const orders = await Promise.all(members.map((m) => store.getCatalogOrder(app.id, m.orderId!)));
    // 3 at ₺350: ₺1,050, free shipping over ₺1,000; KDV 20% added.
    expect(orders[0]).toMatchObject({
      status: "pending",
      userId: people[0]!.id,
      lang: "ar",
      lines: [{ productId: shirt.id, name: "Linen shirt", quantity: 3, unitCents: 35000, digital: false }],
      subtotalCents: 105000,
      shippingCents: 0,
      discountCents: 0,
      couponCode: null,
      points: null,
      tax: { label: "KDV", rateBps: 2000, included: false, cents: 21000 },
      totalCents: 126000,
      currency: "TRY",
      groupBuy: { groupId: third.group.id, dealId: d.id },
      createdAt: SUITE_NOW,
    });
    expect(orders[0]!.offers ?? null).toBeNull();
    // One at ₺350 pays the shop's shipping: its flat price, no place asked.
    expect(orders[1]).toMatchObject({ subtotalCents: 35000, shippingCents: 4000, totalCents: 46800, lang: "en", delivery: null, deliveryDate: null });
    expect(members.map((m) => m.place)).toEqual([null, null, null]);
    expect(orders[2]).toMatchObject({ subtotalCents: 70000, shippingCents: 4000, lang: "tr" });
    // Its link is the member's own, made from the group and the member.
    expect(orders[1]!.tokenHash).toBe(sha256Hex(groupPayToken(SECRET, app.id, third.group.id, members[1]!.id)));
    // Each member is told, in their language, with a link to their groups.
    const told = await inbox(people[0]!);
    expect(told).toHaveLength(1);
    expect(told[0]).toMatchObject({ title: groupWords("ordered", "ar", "Linen shirt").title, data: { type: "group_update", group_id: String(third.group.id), group_event: "ordered" } });
    expect(told[0]!.body).toContain("₺350");
    expect(told[0]!.data).not.toHaveProperty("order_id");
    expect((await inbox(people[2]!))[0]!.title).toBe("Grubunuz tamamlandı");
    // The next customer starts a new group.
    const fourth = await joinGroup(deps(), people[3]!, { dealId: d.id, quantity: 1, lang: null });
    expect(fourth).toMatchObject({ ok: true, completed: false, group: { memberCount: 1, status: "open" } });
    if (!fourth.ok) throw new Error("joined");
    expect(fourth.group.id).not.toBe(third.group.id);
  });

  it("two joins at the same moment take the last place once", async () => {
    const d = await addDeal({ size: 2 });
    await joinGroup(deps(), people[0]!, { dealId: d.id, quantity: 1, lang: null });
    const [a, b] = await Promise.all([joinGroup(deps(), people[1]!, { dealId: d.id, quantity: 1, lang: null }), joinGroup(deps(), people[2]!, { dealId: d.id, quantity: 1, lang: null })]);
    expect([a, b].filter((r) => r.ok && r.completed)).toHaveLength(1);
    const groups = await store.listStoreGroups(app.id, { dealIds: [d.id], limit: 10 });
    expect(groups.map((g) => [g.status, g.memberCount])).toEqual([
      ["open", 1],
      ["complete", 2],
    ]);
    // Its two members' orders, made once.
    const members = await store.listStoreGroupMembers(app.id, [groups[1]!.id]);
    expect(members.every((m) => m.outcome === "ordered" && m.orderId !== null)).toBe(true);
    expect((await store.listCatalogOrders({ appId: app.id, offset: 0, limit: 50 })).items).toHaveLength(2);
  });

  it("refuses a second join, a deal that's off, too many, and a shop that can't sell", async () => {
    const d = await addDeal();
    expect(await joinGroup(deps(), people[0]!, { dealId: d.id, quantity: 1, lang: null })).toMatchObject({ ok: true });
    expect(await joinGroup(deps(), people[0]!, { dealId: d.id, quantity: 1, lang: null })).toEqual({ ok: false, status: 409, code: "already_joined", message: "You're already in this group." });
    expect(await joinGroup(deps(), people[1]!, { dealId: d.id + 99, quantity: 1, lang: null })).toMatchObject({ ok: false, status: 404, code: "not_found" });
    expect(await joinGroup(deps(), people[1]!, { dealId: d.id, quantity: 11, lang: null })).toMatchObject({ ok: false, code: "out_of_stock" });
    await store.updateStoreGroupDeal(app.id, d.id, { active: false });
    expect(await joinGroup(deps(), people[1]!, { dealId: d.id, quantity: 1, lang: null })).toMatchObject({ ok: false, status: 409, code: "deal_closed" });
    await store.updateStoreGroupDeal(app.id, d.id, { active: true, priceCents: 60000 });
    expect(await joinGroup(deps(), people[1]!, { dealId: d.id, quantity: 1, lang: null })).toMatchObject({ ok: false, code: "not_available" });
    await store.updateStoreGroupDeal(app.id, d.id, { priceCents: 35000 });
    expect(await joinGroup({ ...deps(), cardPayments: false }, people[1]!, { dealId: d.id, quantity: 1, lang: null })).toMatchObject({ ok: false, status: 403, code: "feature_disabled" });
    const paused = { ...app, shopPause: { app: { at: SUITE_NOW.toISOString(), until: null, reason: null } } } as App;
    expect(await joinGroup({ ...deps(), app: paused }, people[1]!, { dealId: d.id, quantity: 1, lang: null })).toMatchObject({ ok: false, code: "shop_paused" });
    const unpaid = { ...app, catalogSettings: { ...app.catalogSettings!, payment: null } } as App;
    expect(await joinGroup({ ...deps(), app: unpaid, preview: true }, people[1]!, { dealId: d.id, quantity: 1, lang: "tr" })).toMatchObject({ ok: false, code: "preview_checkout" });
    expect(await joinGroup({ ...deps(), app: unpaid }, people[1]!, { dealId: d.id, quantity: 1, lang: null })).toMatchObject({ ok: false, status: 503, code: "shop_unavailable" });
  });

  it("serves the members while the stock lasts, in the order they joined; the rest are told", async () => {
    const d = await addDeal();
    await joinGroup(deps(), people[0]!, { dealId: d.id, quantity: 2, lang: "en" });
    await joinGroup(deps(), people[1]!, { dealId: d.id, quantity: 3, lang: "en" });
    // Sold elsewhere meanwhile: 4 left.
    await store.updateCatalogProduct(app.id, shirt.id, { stock: 4 }, SUITE_NOW);
    const done = await joinGroup(deps(), people[2]!, { dealId: d.id, quantity: 1, lang: "en" });
    if (!done.ok) throw new Error("joined");
    const members = await store.listStoreGroupMembers(app.id, [done.group.id]);
    expect(members.map((m) => [m.outcome, m.orderId !== null])).toEqual([
      ["ordered", true],
      ["out_of_stock", false],
      ["ordered", true],
    ]);
    expect((await inbox(people[1]!))[0]).toMatchObject({ title: "Your group is complete", body: "Linen shirt sold out before your order could be made. You weren't charged.", data: { group_event: "out_of_stock" } });
  });

  it("tells every member when the product isn't sold any more", async () => {
    const d = await addDeal({ size: 2 });
    await joinGroup(deps(), people[0]!, { dealId: d.id, quantity: 1, lang: "en" });
    const second = await store.joinStoreGroup({ appId: app.id, dealId: d.id, userId: people[1]!.id, quantity: 1, lang: "en", now, terms: { productId: shirt.id, variantId: null, priceCents: 35000, size: 2, endsAt: new Date(now.getTime() + HOUR) } });
    if (!second.ok) throw new Error("joined");
    await store.updateCatalogProduct(app.id, shirt.id, { active: false }, SUITE_NOW);
    expect(await settleGroup(deps(), second.group)).toEqual({ ordered: 0, short: 2, told: 2 });
    expect((await store.listStoreGroupMembers(app.id, [second.group.id])).map((m) => m.outcome)).toEqual(["unavailable", "unavailable"]);
    // Settled once.
    expect(await settleGroup(deps(), second.group)).toBeNull();
  });

  it("a settling that stopped part way is taken again and finds the orders it made", async () => {
    const d = await addDeal({ size: 2 });
    await joinGroup(deps(), people[0]!, { dealId: d.id, quantity: 1, lang: "en" });
    const joined = await store.joinStoreGroup({ appId: app.id, dealId: d.id, userId: people[1]!.id, quantity: 1, lang: "en", now, terms: { productId: shirt.id, variantId: null, priceCents: 35000, size: 2, endsAt: new Date(now.getTime() + HOUR) } });
    if (!joined.ok) throw new Error("joined");
    expect(await settleGroup(deps(), joined.group)).toMatchObject({ ordered: 2 });
    const orders = (await store.listStoreGroupMembers(app.id, [joined.group.id])).map((m) => m.orderId);
    // As if it had stopped after making the second member's order.
    const [, second] = await store.listStoreGroupMembers(app.id, [joined.group.id]);
    await store.setStoreGroupMemberOutcome(app.id, second!.id, null as never, null);
    const later = new Date(now.getTime() + 20 * 60_000);
    const report = await runStoreGroups({ store, now: later, platformUrl: "https://yallapp.test", boutiquesFor: async () => false, signingSecret: SECRET }, () => 48);
    expect(report).toEqual({ failed: 0, settled: 1, cancelled: 0 });
    expect((await store.listStoreGroupMembers(app.id, [joined.group.id])).map((m) => m.orderId)).toEqual(orders);
    expect((await store.getCatalogOrder(app.id, orders[1]!))?.createdAt).toEqual(now);
  });

  it("fails a group whose time ended without enough people: members told, nothing charged", async () => {
    const d = await addDeal({ hours: 2 });
    const first = await joinGroup(deps(), people[0]!, { dealId: d.id, quantity: 1, lang: "en" });
    await joinGroup(deps(), people[1]!, { dealId: d.id, quantity: 1, lang: "ar" });
    if (!first.ok) throw new Error("joined");
    // Not yet.
    expect(await runStoreGroups({ store, now: new Date(now.getTime() + HOUR), platformUrl: "https://yallapp.test", boutiquesFor: async () => false }, () => 48)).toEqual({ failed: 0, settled: 0, cancelled: 0 });
    const report = await runStoreGroups({ store, now: new Date(now.getTime() + 2 * HOUR + 1000), platformUrl: "https://yallapp.test", boutiquesFor: async () => false }, () => 48);
    expect(report).toEqual({ failed: 1, settled: 1, cancelled: 0 });
    expect(await store.getStoreGroup(app.id, first.group.id)).toMatchObject({ status: "failed", closedAt: first.group.endsAt });
    expect((await inbox(people[0]!))[0]).toMatchObject({ title: "Your group didn't complete", body: "Not enough people joined the group for Linen shirt in time. You weren't charged.", data: { group_event: "failed" } });
    expect((await inbox(people[1]!))[0]!.title).toBe("لم تكتمل المجموعة");
    expect((await store.listCatalogOrders({ appId: app.id, statuses: ["pending", "cancelled"], offset: 0, limit: 50 })).items).toEqual([]);
    // Told once.
    await runStoreGroups({ store, now: new Date(now.getTime() + 3 * HOUR), platformUrl: "https://yallapp.test", boutiquesFor: async () => false }, () => 48);
    expect(await inbox(people[0]!)).toHaveLength(1);
  });

  it("the next join fails a group whose time ended and starts another", async () => {
    const d = await addDeal({ hours: 1 });
    const first = await joinGroup(deps(), people[0]!, { dealId: d.id, quantity: 1, lang: "en" });
    if (!first.ok) throw new Error("joined");
    const later = await joinGroup(deps(new Date(now.getTime() + 2 * HOUR)), people[1]!, { dealId: d.id, quantity: 1, lang: "en" });
    expect(later).toMatchObject({ ok: true, group: { memberCount: 1 } });
    expect(await store.getStoreGroup(app.id, first.group.id)).toMatchObject({ status: "failed" });
    expect((await inbox(people[0]!))[0]).toMatchObject({ data: { group_event: "failed" } });
  });

  it("turning a deal off ends its open group: members told, nothing charged", async () => {
    const d = await addDeal();
    const first = await joinGroup(deps(), people[0]!, { dealId: d.id, quantity: 1, lang: "tr" });
    if (!first.ok) throw new Error("joined");
    expect(await closeDealGroups(deps(), d)).toBe(1);
    expect(await store.getStoreGroup(app.id, first.group.id)).toMatchObject({ status: "failed", closedAt: now });
    expect((await inbox(people[0]!))[0]).toMatchObject({ title: "Grup sona erdi", data: { group_event: "ended" } });
    expect(await closeDealGroups(deps(), d)).toBe(0);
  });

  it("cancels the group orders not paid within 24 hours; the others keep theirs", async () => {
    const d = await addDeal({ size: 3 });
    await joinGroup(deps(), people[0]!, { dealId: d.id, quantity: 1, lang: "en" });
    await joinGroup(deps(), people[1]!, { dealId: d.id, quantity: 1, lang: "en" });
    const done = await joinGroup(deps(), people[2]!, { dealId: d.id, quantity: 1, lang: "en" });
    if (!done.ok) throw new Error("joined");
    const [paid, waiting, started] = await store.listStoreGroupMembers(app.id, [done.group.id]);
    // One paid, one started a card payment the provider may still take, one never paid.
    await store.payCatalogOrder(app.id, paid!.orderId!, "pay-1", new Date(now.getTime() + HOUR));
    await store.updateCatalogOrder(app.id, started!.orderId!, { paymentProvider: "kashier", providerRef: "ks-1" });
    const job = (hours: number) => runStoreGroups({ store, now: new Date(now.getTime() + hours * HOUR), platformUrl: "https://yallapp.test", boutiquesFor: async () => false }, () => 48);
    expect(await job(23)).toEqual({ failed: 0, settled: 0, cancelled: 0 });
    expect(await job(24.1)).toEqual({ failed: 0, settled: 0, cancelled: 1 });
    expect((await store.getCatalogOrder(app.id, waiting!.orderId!))?.status).toBe("cancelled");
    expect((await store.getCatalogOrder(app.id, paid!.orderId!))?.status).toBe("processing");
    expect((await store.getCatalogOrder(app.id, started!.orderId!))?.status).toBe("pending");
    expect((await inbox(people[1]!))[0]).toMatchObject({ title: "Group order cancelled", data: { group_event: "cancelled" } });
    // The started payment: once the provider can't take it any more.
    expect(await job(24 + 48 + 0.1)).toEqual({ failed: 0, settled: 0, cancelled: 1 });
    expect((await store.getCatalogOrder(app.id, started!.orderId!))?.status).toBe("cancelled");
  });
});

describe("289.16 where a group's orders go, and their shipping", () => {
  let store: MemoryStore;
  let app: App;
  let bag: CatalogProduct;
  let people: HostedUser[];
  const now = SUITE_NOW;

  const deps = (): GroupDeps => ({ store, app, now, platformUrl: "https://yallapp.test", boutiques: false, signingSecret: SECRET });
  const inbox = async (user: HostedUser) => (await store.listHostedNotifications({ appId: app.id, userId: user.id, since: new Date(0), page: 1, perPage: 50 })).items;
  /** The shop's shipping changed in the dashboard. */
  const ships = async (over: Partial<CatalogSettings>) => {
    app = { ...app, catalogSettings: { ...app.catalogSettings!, ...over } };
    await store.updateApp(app.id, { catalogSettings: app.catalogSettings }, SUITE_NOW);
  };
  /** What the shop's cart quotes for the same line going to the same place. */
  const cart = async (product: CatalogProduct, quantity: number, where: Record<string, unknown> = {}) => {
    const connector = connectorFor(app, KEY, { store, assetUrl: (id) => id, platformUrl: "https://yallapp.test" })!;
    const quoted = await connector.handle({ method: "POST", path: ["store", "cart"], query: new URLSearchParams({ platform: "android" }), body: { lines: [{ product_id: product.id, quantity }], ...where }, user: null, now });
    return quoted!.body as { shipping: string | null; delivery_zone: string | null; shipping_breakdown: { label: string; amount: string }[] | null };
  };

  beforeEach(async () => {
    store = new MemoryStore();
    const made = await groupApp(store);
    app = { ...made, catalogSettings: { ...DEFAULT_CATALOG_SETTINGS, shippingCents: 4000, freeShippingOverCents: null, payment: encryptPaymentKeys(made.id, "sandbox-api", "sandbox-secret", true, KEY) } };
    await store.updateApp(app.id, { catalogSettings: app.catalogSettings }, SUITE_NOW);
    // 1.5 kg each.
    bag = await store.createCatalogProduct(productInput(app.id, { name: "Leather bag", stock: 10, weightGrams: 1500 }), SUITE_NOW);
    people = await Promise.all([1, 2, 3].map((n) => groupCustomer(store, app.id, 200 + n)));
  });

  it("asks where it goes when the shop delivers to some places only, refusing one outside them when they join", async () => {
    await ships({ areas: [{ country: "TR", cities: ["Istanbul", "Ankara"] }], shippingMode: "city", cityPrices: [{ country: "TR", city: "Istanbul", cents: 3000 }], otherCityCents: 6000 });
    const d = await store.createStoreGroupDeal(dealOf(app.id, bag.id, { size: 2 }));
    // The checkout's own codes and words.
    expect(await joinGroup(deps(), people[0]!, { dealId: d.id, quantity: 1, lang: null })).toEqual({ ok: false, status: 400, code: "invalid_request", message: "Choose the country it goes to." });
    expect(await joinGroup(deps(), people[0]!, { dealId: d.id, quantity: 1, lang: null, place: { place: { country: "TR" } } })).toEqual({ ok: false, status: 400, code: "invalid_request", message: "Choose the city it goes to." });
    expect(await joinGroup(deps(), people[0]!, { dealId: d.id, quantity: 1, lang: null, place: { place: { country: "TR", city: "Izmir" } } })).toEqual({ ok: false, status: 400, code: "outside_delivery_area", message: "The shop doesn't deliver to that city." });
    expect(await joinGroup(deps(), people[0]!, { dealId: d.id, quantity: 1, lang: null, place: { delivery_address: { country: "DE", city: "Berlin" } } })).toEqual({ ok: false, status: 400, code: "outside_delivery_area", message: "The shop doesn't deliver to that country." });
    // Nothing was joined.
    expect(await store.listStoreGroups(app.id, { dealIds: [d.id], limit: 10 })).toEqual([]);
    // In the shop's areas: kept for the order, as the checkout reads it.
    const joined = await joinGroup(deps(), people[0]!, { dealId: d.id, quantity: 1, lang: null, place: { place: { country: "tr", city: " ankara " } } });
    expect(joined).toMatchObject({ ok: true, member: { place: { country: "TR", city: "ankara", lat: null, lng: null } } });
  });

  it("prices each member's shipping as the cart does, by place and weight; the order keeps where it goes", async () => {
    await ships({ areas: [{ country: "TR", cities: ["Istanbul", "Ankara"] }], shippingMode: "city", cityPrices: [{ country: "TR", city: "Istanbul", cents: 3000 }], otherCityCents: 6000, weightPricing: { perKgCents: 1000, includedKg: 1 } });
    const d = await store.createStoreGroupDeal(dealOf(app.id, bag.id, { size: 2 }));
    expect(await joinGroup(deps(), people[0]!, { dealId: d.id, quantity: 2, lang: "en", place: { place: { country: "TR", city: "Ankara" } } })).toMatchObject({ ok: true });
    const done = await joinGroup(deps(), people[1]!, { dealId: d.id, quantity: 1, lang: "en", place: { delivery_address: { country: "TR", city: "Istanbul" } } });
    if (!done.ok || !done.completed) throw new Error("completed");
    const members = await store.listStoreGroupMembers(app.id, [done.group.id]);
    const [ankara, istanbul] = await Promise.all(members.map((m) => store.getCatalogOrder(app.id, m.orderId!)));
    // Ankara: the other cities' ₺60, and 3 kg with 1 included at ₺10 a kg.
    expect(ankara).toMatchObject({
      subtotalCents: 70000,
      shippingCents: 8000,
      totalCents: 78000,
      lines: [{ productId: bag.id, quantity: 2, unitCents: 35000, weightGrams: 1500 }],
      deliveryDate: null,
      delivery: {
        date: null,
        slot: null,
        feeCents: 0,
        sender: null,
        recipient: null,
        message: null,
        anonymous: false,
        place: { country: "TR", city: "Ankara", lat: null, lng: null },
        shipping: {
          cents: 8000,
          zone: "Ankara",
          rule: "other_city",
          breakdown: [
            { label: "Ankara", cents: 6000, rule: "other_city" },
            { label: "3 kg (1 kg included)", cents: 2000, rule: "weight", words: { kind: "kg", grams: 3000, includedKg: 1 } },
          ],
        },
      },
    });
    // Istanbul's own price.
    expect(istanbul).toMatchObject({ shippingCents: 3000, delivery: { place: { city: "Istanbul" }, shipping: { cents: 3000, zone: "Istanbul", rule: "city" } } });
    // What the cart quotes for the same line, to the same place.
    for (const [order, quantity, where] of [
      [ankara!, 2, { place: { country: "TR", city: "Ankara" } }],
      [istanbul!, 1, { place: { country: "TR", city: "Istanbul" } }],
    ] as const) {
      const quoted = await cart(bag, quantity, where);
      expect(quoted.shipping).toBe(formatCents(order.shippingCents, "TRY"));
      expect(quoted.delivery_zone).toBe(order.delivery!.shipping!.zone);
      expect(quoted.shipping_breakdown?.map((l) => l.label)).toEqual(order.delivery!.shipping!.breakdown.map((l) => l.label));
    }
  });

  it("prices by weight without a place when the shop delivers anywhere at a flat price", async () => {
    await ships({ weightPricing: { perKgCents: 1000, includedKg: 0 } });
    const d = await store.createStoreGroupDeal(dealOf(app.id, bag.id, { size: 2 }));
    await joinGroup(deps(), people[0]!, { dealId: d.id, quantity: 1, lang: "en" });
    const done = await joinGroup(deps(), people[1]!, { dealId: d.id, quantity: 3, lang: "en" });
    if (!done.ok) throw new Error("joined");
    const members = await store.listStoreGroupMembers(app.id, [done.group.id]);
    // Nothing asked: the place is empty, as the checkout keeps it.
    expect(members[0]!.place).toEqual({ country: null, city: null, lat: null, lng: null });
    const orders = await Promise.all(members.map((m) => store.getCatalogOrder(app.id, m.orderId!)));
    // ₺40 and 4.5 kg at ₺10 a kg.
    expect(orders[1]).toMatchObject({ shippingCents: 8500, delivery: { place: { country: null }, shipping: { cents: 8500, rule: "flat" } } });
    expect((await cart(bag, 3)).shipping).toBe(formatCents(8500, "TRY"));
    expect(orders[0]).toMatchObject({ shippingCents: 5500 });
    expect((await cart(bag, 1)).shipping).toBe(formatCents(5500, "TRY"));
  });

  it("a member the shop no longer delivers to gets no order and is told; the others get theirs", async () => {
    await ships({ areas: [{ country: "TR", cities: ["Istanbul", "Ankara"] }] });
    const d = await store.createStoreGroupDeal(dealOf(app.id, bag.id, { size: 2 }));
    await joinGroup(deps(), people[0]!, { dealId: d.id, quantity: 1, lang: "en", place: { place: { country: "TR", city: "Ankara" } } });
    // The owner stops delivering to Ankara.
    await ships({ areas: [{ country: "TR", cities: ["Istanbul"] }] });
    const done = await joinGroup(deps(), people[1]!, { dealId: d.id, quantity: 1, lang: "en", place: { place: { country: "TR", city: "Istanbul" } } });
    if (!done.ok) throw new Error("joined");
    const members = await store.listStoreGroupMembers(app.id, [done.group.id]);
    expect(members.map((m) => [m.outcome, m.orderId !== null])).toEqual([
      ["unavailable", false],
      ["ordered", true],
    ]);
    expect((await inbox(people[0]!))[0]).toMatchObject({ data: { group_event: "unavailable" } });
    // Flat ₺40 to Istanbul (the shop's areas, its flat price).
    expect(await store.getCatalogOrder(app.id, members[1]!.orderId!)).toMatchObject({ shippingCents: 4000, delivery: { place: { city: "Istanbul" }, shipping: { cents: 4000, rule: "flat" } } });
  });

  it("isn't offered in the gift checkout: it needs each order's recipient and day", async () => {
    const d = await store.createStoreGroupDeal(dealOf(app.id, bag.id, { size: 2 }));
    await ships({ gifts: { ...DEFAULT_GIFTS, checkout: "gift" } });
    expect(await joinGroup(deps(), people[0]!, { dealId: d.id, quantity: 1, lang: null })).toEqual({ ok: false, status: 409, code: "not_available", message: "This product isn't available for group buying right now." });
  });
});

describe("289.16 group buying on the hosted API", () => {
  let store: MemoryStore;
  let app: App;
  let sender: LogSender;
  let now: Date;
  let shirt: CatalogProduct;
  let d: StoreGroupDeal;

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
      catalogSettings: { ...DEFAULT_CATALOG_SETTINGS, shippingCents: 0, payment: encryptPaymentKeys(base.id, "sandbox-api", "sandbox-secret", true, KEY) },
    };
    await store.createApp(app);
    sender = new LogSender();
    now = NOW;
    shirt = await store.createCatalogProduct(productInput(app.id, { stock: 20 }), NOW);
    d = await store.createStoreGroupDeal(dealOf(app.id, shirt.id, { size: 2, hours: 24, createdAt: NOW, updatedAt: NOW }));
  });

  const context = (): HostedContext => ({
    store,
    app,
    active: true,
    now,
    ip: "203.0.113.216",
    secret: "test-hosted-secret",
    sender,
    push: false,
    assetUrl: (id) => `https://yallapp.test/api/v1/assets/${id}`,
    platformUrl: "https://yallapp.test",
    connector: connectorFor(app, KEY, { store, assetUrl: (id) => id, platformUrl: "https://yallapp.test", signingSecret: SECRET }),
  });

  /** `route` is the contract's path, with its `{…}` filled from `params`. */
  async function call(method: string, route: string, options: { body?: unknown; token?: string | null; params?: Record<string, string | number>; query?: Record<string, string>; lang?: string } = {}): Promise<HostedResult> {
    const filled = route.replace(/\{(\w+)\}/g, (_, name: string) => String(options.params?.[name]));
    const result = await handleHosted(context(), {
      method,
      path: filled.split("/").filter(Boolean),
      query: new URLSearchParams(options.query ?? {}),
      body: options.body,
      token: options.token ?? null,
      headers: options.lang ? new Headers({ "accept-language": options.lang }) : undefined,
    });
    expectContract(method, route, result);
    return result;
  }

  async function signUp(phone: string) {
    now = new Date(now.getTime() + 61_000);
    const requested = await call("POST", "/auth/otp/request", { body: { country_code: "+90", phone } });
    const requestId = (requested.body as { request_id: string }).request_id;
    const verified = await call("POST", "/auth/otp/verify", { body: { request_id: requestId, code: sender.sent.get(`+90${phone}`)!, device: DEVICE } });
    const signupToken = (verified.body as { signup_token: string }).signup_token;
    const registered = await call("POST", "/auth/register", { body: { signup_token: signupToken, name: "Leyla Demir", device: DEVICE } });
    return (registered.body as { access_token: string }).access_token;
  }

  it("shows the deal on the product, and says the shop has group deals", async () => {
    const list = (await call("GET", "/store/products")).body as { items: { id: number; group_deal?: Record<string, unknown> }[] };
    expect(list.items.find((p) => p.id === shirt.id)?.group_deal).toMatchObject({ id: d.id, price: "₺350", regular_price: "₺500", size: 2, members: 0, group_id: null, label: "Group price ₺350", needs_place: false });
    const page = (await call("GET", "/store/products/{product_id}", { params: { product_id: shirt.id } })).body as { group_deal: Record<string, unknown> };
    expect(page.group_deal).toMatchObject({ id: d.id, me: null });
    const config = (await call("GET", "/config", { query: { platform: "android", app_version: "1.0.0" } })).body as { store: { group_deals: boolean } };
    expect(config.store.group_deals).toBe(true);
    // Off: no deal on the product.
    await store.updateStoreGroupDeal(app.id, d.id, { active: false });
    expect(((await call("GET", "/store/products/{product_id}", { params: { product_id: shirt.id } })).body as Record<string, unknown>).group_deal).toBeUndefined();
  });

  it("joins, shows the group and the customer's place, leaves, and refuses a guest", async () => {
    expect((await call("POST", "/me/groups", { body: { deal_id: d.id } })).status).toBe(401);
    const token = await signUp("5321234301");
    const joined = await call("POST", "/me/groups", { token, body: { deal_id: d.id, quantity: 2 } });
    expect(joined.status).toBe(200);
    const group = joined.body as { id: number; status: string; members: number; me: Record<string, unknown> };
    expect(group).toMatchObject({ deal_id: d.id, status: "open", product_id: shirt.id, name: "Linen shirt", price: "₺350", size: 2, members: 1, places_left: 1, seconds_left: 24 * 3600, me: { quantity: 2, can_leave: true, outcome: null, order: null } });
    expect((group as unknown as { product: { id: number } }).product.id).toBe(shirt.id);
    // The product shows the open group and the customer's place in it.
    const page = (await call("GET", "/store/products/{product_id}", { token, params: { product_id: shirt.id } })).body as { group_deal: Record<string, unknown> };
    expect(page.group_deal).toMatchObject({ group_id: group.id, members: 1, places_left: 1, me: { quantity: 2 } });
    // Anyone sees the group, never who is in it.
    const seen = (await call("GET", "/store/groups/{group_id}", { params: { group_id: group.id } })).body as Record<string, unknown>;
    expect(seen).toMatchObject({ id: group.id, members: 1, me: null });
    expect(JSON.stringify(seen)).not.toContain("Leyla");
    // Once per group, in the customer's language.
    const again = await call("POST", "/me/groups", { token, body: { deal_id: d.id }, lang: "ar" });
    expect(again).toMatchObject({ status: 409, body: { code: "already_joined", message: SERVER_MESSAGES_AR["You're already in this group."] } });
    expect((await call("GET", "/me/groups", { token })).body).toMatchObject({ items: [{ id: group.id, me: { quantity: 2 } }] });
    const left = await call("DELETE", "/me/groups/{group_id}", { token, params: { group_id: group.id } });
    expect(left.body).toEqual({ left: true, group: null });
    expect((await call("DELETE", "/me/groups/{group_id}", { token, params: { group_id: group.id } })).status).toBe(404);
    expect((await call("GET", "/me/groups", { token })).body).toEqual({ items: [] });
    expect((await call("GET", "/store/groups/{group_id}", { params: { group_id: group.id } })).status).toBe(404);
  });

  it("completes with the last place: the customer's order and its payment link, for 24 hours", async () => {
    const first = await signUp("5321234302");
    const second = await signUp("5321234303");
    const a = (await call("POST", "/me/groups", { token: first, body: { deal_id: d.id, quantity: 1 } })).body as { id: number };
    const done = await call("POST", "/me/groups", { token: second, body: { deal_id: d.id, quantity: 3 } });
    expect(done.body).toMatchObject({ id: a.id, status: "complete", members: 2, places_left: 0, seconds_left: null, me: { quantity: 3, can_leave: false, outcome: "ordered", order: { status: "pending", total: "₺1,050", awaiting_manual_payment: false } } });
    const order = (done.body as { me: { order: { pay_url: string; pay_by: string; id: number } } }).me.order;
    expect(order.pay_url).toMatch(/^https:\/\/yallapp\.test\/pay\/[A-Za-z0-9_-]{43}\/in-app$/);
    expect(order.pay_by).toBe(new Date(now.getTime() + 24 * HOUR).toISOString());
    const token = order.pay_url.split("/")[4]!;
    expect((await store.getCatalogOrderByToken(sha256Hex(token)))?.id).toBe(order.id);
    // Too late to leave.
    const leave = await call("DELETE", "/me/groups/{group_id}", { token: first, params: { group_id: a.id }, lang: "tr" });
    expect(leave).toMatchObject({ status: 409, body: { code: "group_closed", message: SERVER_MESSAGES_TR["This group has closed: it completed or its time ended."] } });
    // The member's groups show the order; its link ends after 24 hours.
    expect((await call("GET", "/me/groups", { token: first })).body).toMatchObject({ items: [{ id: a.id, status: "complete", me: { outcome: "ordered", order: { status: "pending" } } }] });
    now = new Date(now.getTime() + 25 * HOUR);
    const late = await signUp("5321234304");
    expect(((await call("GET", "/store/groups/{group_id}", { token: late, params: { group_id: a.id } })).body as { me: unknown }).me).toBeNull();
  });

  it("refuses a deal that's off, a bad quantity, and too many tries", async () => {
    const token = await signUp("5321234305");
    expect((await call("POST", "/me/groups", { token, body: { deal_id: d.id, quantity: 6 } })).body).toMatchObject({ code: "invalid_request" });
    expect((await call("POST", "/me/groups", { token, body: {} })).status).toBe(400);
    expect((await call("POST", "/me/groups", { token, body: { deal_id: d.id + 50 } })).status).toBe(404);
    await store.updateStoreGroupDeal(app.id, d.id, { active: false });
    expect((await call("POST", "/me/groups", { token, body: { deal_id: d.id } })).body).toMatchObject({ code: "deal_closed", message: "This group deal isn't on right now." });
    // Two tries so far (the unknown deal and the one that's off); a request the API refuses before trying doesn't count.
    const statuses: number[] = [];
    for (let i = 0; i < GROUP_JOIN_LIMIT.limit; i++) statuses.push((await call("POST", "/me/groups", { token, body: { deal_id: d.id } })).status);
    expect(statuses).toEqual([...Array(GROUP_JOIN_LIMIT.limit - 2).fill(409), 429, 429]);
    expect((await call("DELETE", "/me/groups/{group_id}", { token, params: { group_id: 1 } })).body).toMatchObject({ code: "rate_limited", retry_after_seconds: expect.any(Number) });
  });

  it("takes where it goes when the shop asks, in the checkout's words", async () => {
    app = { ...app, catalogSettings: { ...app.catalogSettings!, areas: [{ country: "TR", cities: ["Istanbul"] }], shippingCents: 2500 } };
    await store.updateApp(app.id, { catalogSettings: app.catalogSettings }, NOW);
    const page = (await call("GET", "/store/products/{product_id}", { params: { product_id: shirt.id } })).body as { group_deal: Record<string, unknown> };
    expect(page.group_deal).toMatchObject({ id: d.id, needs_place: true });
    const token = await signUp("5321234306");
    expect(await call("POST", "/me/groups", { token, body: { deal_id: d.id }, lang: "ar" })).toMatchObject({ status: 400, body: { code: "invalid_request", message: SERVER_MESSAGES_AR["Choose the country it goes to."] } });
    expect(await call("POST", "/me/groups", { token, body: { deal_id: d.id, place: { country: "TR", city: "Ankara" } }, lang: "tr" })).toMatchObject({ status: 400, body: { code: "outside_delivery_area", message: SERVER_MESSAGES_TR["The shop doesn't deliver to that city."] } });
    const joined = await call("POST", "/me/groups", { token, body: { deal_id: d.id, quantity: 1, place: { country: "TR", city: "Istanbul" } } });
    expect(joined).toMatchObject({ status: 200, body: { members: 1, me: { quantity: 1 } } });
    // The second completes it: each order ships to its member's place.
    const other = await signUp("5321234307");
    const done = (await call("POST", "/me/groups", { token: other, body: { deal_id: d.id, delivery_address: { country: "TR", city: "istanbul" } } })).body as { id: number; status: string; me: { order: { total: string } } };
    expect(done).toMatchObject({ status: "complete", me: { order: { total: "₺375" } } });
    const orders = (await store.listCatalogOrders({ appId: app.id, offset: 0, limit: 10 })).items;
    expect(orders.map((o) => [o.shippingCents, o.delivery?.place?.city, o.delivery?.shipping?.zone])).toEqual([
      [2500, "istanbul", "Istanbul"],
      [2500, "Istanbul", "Istanbul"],
    ]);
  });

  it("isn't offered in the gift checkout: no deal on the product, no My groups, no joining", async () => {
    app = { ...app, catalogSettings: { ...app.catalogSettings!, gifts: { ...DEFAULT_GIFTS, checkout: "gift" } } };
    await store.updateApp(app.id, { catalogSettings: app.catalogSettings }, NOW);
    const page = (await call("GET", "/store/products/{product_id}", { params: { product_id: shirt.id } })).body as Record<string, unknown>;
    expect(page.group_deal).toBeUndefined();
    const config = (await call("GET", "/config", { query: { platform: "android", app_version: "1.0.0" } })).body as { store: { group_deals: boolean; checkout_mode: string } };
    expect(config.store).toMatchObject({ checkout_mode: "gift", group_deals: false });
    const token = await signUp("5321234308");
    expect((await call("POST", "/me/groups", { token, body: { deal_id: d.id } })).body).toMatchObject({ code: "not_available" });
  });

  it("never in a restaurant's menu", async () => {
    const menu: App = { ...app, vertical: "restaurant" };
    const connector = connectorFor(menu, KEY, { store, assetUrl: (id) => id, platformUrl: "https://yallapp.test" })!;
    const answer = await connector.handle({ method: "GET", path: ["store", "groups", "1"], query: new URLSearchParams(), body: null, user: null, now });
    expect(answer?.status ?? 404).toBe(404);
    expect(((await connector.config()).store as Record<string, unknown>).group_deals).toBeUndefined();
  });
});

describe("289.16 copying an app", () => {
  it("copies the deals on the copy's products and leaves the groups and members", async () => {
    const store = new MemoryStore();
    const app = await groupApp(store);
    const shirt = await store.createCatalogProduct(productInput(app.id), SUITE_NOW);
    const d = await store.createStoreGroupDeal(dealOf(app.id, shirt.id, { variantId: null, priceCents: 30000 }));
    const sara = await groupCustomer(store, app.id, 201);
    await store.joinStoreGroup({ appId: app.id, dealId: d.id, userId: sara.id, quantity: 1, lang: null, now: SUITE_NOW, terms: { productId: shirt.id, variantId: null, priceCents: 30000, size: 3, endsAt: new Date(SUITE_NOW.getTime() + HOUR) } });
    const { app: copy, copied } = await copyApp({ store, now: SUITE_NOW, copyBlob: null, media: null }, app, { clientId: app.clientId, name: "Moda Closet 2" });
    expect(copied.store_group_deals).toBe(1);
    const [made] = await store.listStoreGroupDeals(copy.id);
    const [copiedShirt] = await store.listCatalogProducts(copy.id);
    expect(made).toMatchObject({ appId: copy.id, productId: copiedShirt!.id, priceCents: 30000, size: 3, active: true });
    expect(await store.listStoreGroups(copy.id, { limit: 10 })).toEqual([]);
    expect(APP_TABLES.store_group_deals).toBe("content");
    expect(APP_TABLES.store_groups).toBe("orders");
    expect(APP_TABLES.store_group_members).toBe("customers");
  });
});

describe("289.16 Studio's `group_price` card element", () => {
  it("is a bind a card's text can take, worded in the canvas's language as the app words it", () => {
    expect(STUDIO_BINDS).toContain("group_price");
    expect(["en", "ar-EG", "tr", "de", null].map((lang) => canvasLabel("₺350", lang))).toEqual(["Group price ₺350", "سعر المجموعة \u200e₺350", "Grup fiyatı ₺350", "Group price ₺350", "Group price ₺350"]);
    expect(groupPriceLabel).toBe(canvasLabel);
  });

  it("sits on Maarad's product cards, at the picture's top end", () => {
    for (const lang of ["en", "ar"]) {
      const fixture = readFileSync(join(__dirname, `../../../../mobile/test/support/maarad/${lang}.json`), "utf8");
      const pills = [...fixture.matchAll(/"bind": "group_price"/g)];
      expect(pills.length, lang).toBeGreaterThan(0);
    }
  });

  it("lists My groups among the account menu's entries, for the owner to move or hide", () => {
    expect(ACCOUNT_ITEMS.slice(0, 3)).toEqual(["orders", "points", "groups"]);
    // A menu saved before it: My groups follows, shown, as the app already shows it (in a shop with group deals).
    const saved = [
      { key: "settings" as const, hidden: false, label: {}, icon: null },
      { key: "orders" as const, hidden: false, label: {}, icon: null },
    ];
    expect(menuWithAllItems(saved).find((e) => e.key === "groups")).toEqual({ key: "groups", hidden: false, label: {}, icon: null });
  });
});

describe("289.16 where group deals aren't offered", () => {
  it("a restaurant's menu and the gift checkout", () => {
    const shop: App = { ...newApp("client", null, NOW, "store"), connector: { kind: "catalog" } };
    expect(groupDealsOffBy(shop)).toBeNull();
    expect(groupDealsOffBy({ ...shop, vertical: "restaurant" })).toBe("restaurant");
    expect(groupDealsOffBy({ ...shop, catalogSettings: { ...DEFAULT_CATALOG_SETTINGS, gifts: { ...DEFAULT_GIFTS, checkout: "gift" } } })).toBe("gift");
    // A restaurant's checkout is its kitchen's, whatever its gift settings say.
    expect(groupDealsOffBy({ ...shop, vertical: "restaurant", catalogSettings: { ...DEFAULT_CATALOG_SETTINGS, gifts: { ...DEFAULT_GIFTS, checkout: "gift" } } })).toBe("restaurant");
  });
});
