import { phoneWith, textsOf, world, type Phone } from "./owner-content-kit";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { App, CatalogOrder, CatalogOrderLine, Donation, FoodOrder, MarketOrder, Ride, Shipment } from "@/lib/data/types";
import { NOW } from "./helpers";

vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined, has: () => false }) }));

/** 315 The rest of an order, a shipment, a food order, a ride, a marketplace's order and a donation in Yallapp Business, with the dashboard's buttons for it. */

const KEY_SHOWN = /^[a-z][A-Za-z]*\.[a-zA-Z_]+$/;
type Lang = "en" | "ar" | "tr";

let phone: Phone;
let at: string;
const start = async (app: Pick<App, "appType" | "connector"> & Partial<App>, language: Lang = "en") => {
  phone = await phoneWith({ appName: "Harbour", timeZone: "Africa/Cairo", ...app }, language);
  at = `apps/${phone.app.id}/content`;
};
const get = async (kind: string, id: number | string) => phone.call("GET", `${at}/${kind}/items/${id}`);
const act = (kind: string, id: number, action: string, values: Record<string, unknown> = {}) => phone.call("POST", `${at}/${kind}/items/${id}/actions/${action}`, { body: { values } });
type Item = { status: { label: string; tone: string } | null; actions: { id: string; fields: { name: string }[]; values: Record<string, string>; confirm: string | null }[]; sections: { title: string | null; text: string | null; facts: { label: string; value: string; kind: string }[]; lines: { title: string; detail: string | null; amount: string | null }[] }[] };
const facts = (item: Item) => Object.fromEntries(item.sections.flatMap((s) => s.facts.map((f) => [f.label, f.value])));
const lines = (item: Item, title: string) => item.sections.find((s) => s.title === title)?.lines ?? [];
const noKeys = (body: unknown) => expect(textsOf(body).filter((x) => KEY_SHOWN.test(x))).toEqual([]);

const SHOP = { appType: "store", connector: { kind: "catalog" } } as const;
const EVENTS = { appType: "events", connector: { kind: "events" } } as const;
const COURSES = { appType: "lms", connector: { kind: "courses" } } as const;
const DELIVERY = { appType: "delivery", connector: { kind: "deliveries" } } as const;
const FOOD = { appType: "food", connector: { kind: "restaurants" } } as const;
const RIDES = { appType: "rides", connector: { kind: "rides" } } as const;
const CHARITY = { appType: "donations", connector: { kind: "campaigns" } } as const;

let made = 0;
const line = (more: Partial<CatalogOrderLine> = {}): CatalogOrderLine => ({ productId: 1, name: "Atlas", quantity: 1, unitCents: 450_00, imageAssetId: null, digital: false, ...more });
const orderWith = (more: Partial<CatalogOrder> = {}) =>
  world.store.createCatalogOrder({
    appId: phone.app.id,
    tokenHash: `token-${++made}`,
    userId: null,
    status: "completed",
    lines: [line()],
    subtotalCents: 450_00,
    shippingCents: 0,
    totalCents: 450_00,
    currency: "TRY",
    customer: { name: "Mona Adel", phone: "+201001112222", email: "mona@mail.test", city: "Cairo", address: "4 Nile St" },
    paymentId: "pay-77",
    createdAt: NOW,
    paidAt: NOW,
    updatedAt: NOW,
    commissionCents: null,
    itemTransactionIds: null,
    payoutApprovedAt: null,
    paymentProvider: "fawaterk",
    ...more,
  } as Omit<CatalogOrder, "id">);

beforeEach(() => void (made = 0));

describe("315 the rest of an order", () => {
  it("is never in the menu", async () => {
    for (const app of [SHOP, EVENTS, COURSES, DELIVERY, FOOD, RIDES, CHARITY]) {
      await start(app);
      const items = (await phone.call("GET", at)).body.items as { id: string }[];
      expect(items.filter((i) => i.id.startsWith("more-"))).toEqual([]);
    }
    expect((await phone.call("GET", `${at}/more-donations`)).status).toBe(404);
  });

  it("has the return the customer asked for, and answers it", async () => {
    await start(SHOP);
    const asked = { status: "requested", reason: "damaged", note: "The cover is torn.", requestedAt: NOW.toISOString(), decidedAt: null, reply: null } as const;
    const o = await orderWith({ returnRequest: asked });
    const item = (await get("more-orders", o.id)).body as Item;
    noKeys(item);
    expect(item.status).toEqual({ label: "Return · Asked", tone: "warn" });
    expect(item.sections[0]).toMatchObject({ title: "Return", text: "The cover is torn." });
    expect(facts(item)).toMatchObject({ Reason: "It arrived damaged" });
    expect(item.actions.map((a) => a.id)).toEqual(["approve-return", "decline-return"]);

    const done = await act("more-orders", o.id, "approve-return", { reply: "Send it to the shop." });
    expect(done.status).toBe(200);
    expect((await world.store.getCatalogOrder(phone.app.id, o.id))!.returnRequest).toMatchObject({ status: "approved", reply: "Send it to the shop." });
    expect(done.body.item.actions).toEqual([]);
    expect(facts(done.body.item)).toMatchObject({ "Your reply to the customer": "Send it to the shop." });
    // Answered once.
    expect((await act("more-orders", o.id, "decline-return")).status).toBe(404);

    const other = await orderWith({ returnRequest: asked });
    await act("more-orders", other.id, "decline-return");
    expect((await world.store.getCatalogOrder(phone.app.id, other.id))!.returnRequest).toMatchObject({ status: "declined", reply: null });
  });

  it("has how it was paid, the receipt, the currency, the shares, the boutiques, the points and every refund", async () => {
    await start(SHOP);
    const o = await orderWith({
      lines: [line({ vendorId: 9 }), line({ productId: 2, name: "Globe" })],
      commissionCents: 45_00,
      payoutApprovedAt: NOW,
      customerCurrency: { currency: "USD", totalCents: 10_00, rate: 0.0222, rateDate: "2026-11-16", charged: true },
      points: { used: 0, discountCents: 0, earned: 45 },
      groupBuy: { groupId: 1, dealId: 1 },
      vendorParts: [{ vendorId: 9, name: "Rose Corner", subtotalCents: 450_00, commissionCents: 40_00, status: "preparing", updatedAt: NOW }],
    });
    await world.store.recordRefund({ appId: phone.app.id, kind: "order", targetId: o.id, amountCents: 50_00, currency: "TRY", reason: "buyer_request", note: "Late", provider: "fawaterk", method: "manual", parts: [], providerRef: "R-9", commissionCents: null, revoked: { tickets: [], courses: [], memberships: [] }, byUserId: null, byEmail: "leyla@shop.test", createdAt: NOW });
    const item = (await get("more-orders", o.id)).body as Item;
    noKeys(item);
    expect(facts(item)).toMatchObject({
      "Paid with": "Fawaterk",
      "Payment number at Fawaterk": "pay-77",
      "The customer paid": expect.stringContaining("$10"),
      "Yallapp's commission": expect.stringContaining("45"),
      "Your share": expect.stringContaining("355"),
      "Your payout": expect.stringContaining("Yallapp transfers it"),
      "Loyalty points": "Earned 45 loyalty points",
    });
    expect(facts(item)["The customer's receipt (PDF)"]).toMatch(/^https:\/\/yallapp\.test\/receipts\/orders\//);
    expect(lines(item, "Boutiques in this order")[0]).toMatchObject({ title: "Rose Corner", detail: expect.stringContaining("Preparing · 1 × Atlas") });
    expect(lines(item, "Refunds")[0]).toMatchObject({ title: "The customer asked · Late", detail: expect.stringMatching(/leyla@shop\.test.*Fawaterk.*R-9/), amount: expect.stringContaining("50") });
    expect(item.actions).toEqual([]);
  });

  it("says a transfer was paid once it was, and not before", async () => {
    await start(SHOP);
    const transfer = { method: "bank_transfer", name: "Bank transfer", instructions: "IBAN", dueAt: NOW.toISOString() } as const;
    const paid = await orderWith({ manualPayment: transfer, paymentProvider: null, paymentId: null });
    const waiting = await orderWith({ manualPayment: transfer, status: "pending", paidAt: null, paymentId: null });
    expect(facts((await get("more-orders", paid.id)).body)["Paid with"]).toBe("Bank transfer");
    expect(facts((await get("more-orders", waiting.id)).body)["Paid with"]).toBeUndefined();
    const order = async (id: number) => (await phone.call("GET", `apps/${phone.app.id}/orders/${id}`)).body;
    expect((await order(paid.id)).pay_outside).toBeNull();
    expect((await order(waiting.id)).pay_outside).toMatchObject({ name: "Bank transfer" });
    // An unpaid card checkout is no order.
    const card = await orderWith({ status: "pending", paidAt: null });
    expect((await get("more-orders", card.id)).status).toBe(404);
  });

  it("links the courses bought", async () => {
    await start(COURSES);
    const o = await orderWith({ lines: [line({ productId: 7, name: "Spanish", digital: true }), line({ productId: 3, name: "All of it", digital: true, bundle: { courses: [{ courseId: 8, title: "French", priceCents: 1, owned: false }] } })] });
    const links = facts((await get("more-orders", o.id)).body);
    expect(links.Spanish).toMatch(new RegExp(`/a/${phone.app.id}/course/7$`));
    expect(links.French).toMatch(/\/course\/8$/);
  });

  it("is another app's to nobody", async () => {
    await start(SHOP);
    const o = await orderWith({ appId: "00000000-0000-4000-8000-000000000000" });
    expect((await get("more-orders", o.id)).status).toBe(404);
    expect((await get("more-rides", 1)).status).toBe(404);
  });
});

const place = (address: string) => ({ address, details: null, lat: 30.04, lng: 31.23 });
const cardOrder = (cents: number) => orderWith({ lines: [line({ unitCents: cents, digital: true })], subtotalCents: cents, totalCents: cents, currency: "EGP", customer: null });

describe("315 the rest of a shipment, a food order and a ride", () => {
  const shipment = (more: Partial<Shipment>) =>
    world.store.createShipment({
      appId: phone.app.id, userId: null, senderName: "Ali", senderPhone: null, serviceId: null, serviceName: null, pickup: place("1 A St"), dropoff: place("2 B St"), zoneId: "z", zoneName: "Maadi", distanceKm: 4, packageSize: "small", packageDescription: null,
      recipientName: "Hoda", recipientPhone: "+201003334444", notes: null, priceCents: 50_00, currency: "EGP", paymentMethod: "cash", paymentStatus: "unpaid", orderId: null, status: "pending", courierId: null, courierName: null, timeline: [], lang: null, createdAt: NOW, updatedAt: NOW, ...more,
    });

  it("a shipment: its card payment refunded, its area, the courier and the notes", async () => {
    await start(DELIVERY);
    const paid = await cardOrder(50_00);
    const id = (await phone.save("couriers", { name: "Hassan", phone: "+201001112222", vehicle: "Motorbike" })).body.id;
    const s = await shipment({ paymentMethod: "card", paymentStatus: "paid", orderId: paid.id, status: "cancelled", courierId: Number(id), courierName: "Hassan", timeline: [{ status: "assigned", at: NOW.toISOString(), by: "company", payCents: 20_00 }, { status: "cancelled", at: NOW.toISOString(), by: "courier", note: "Nobody home" }] });
    const item = (await get("more-shipments", s.id)).body as Item;
    noKeys(item);
    expect(facts(item)).toMatchObject({ Status: "Card · Paid", Area: "Maadi", "Mobile number": "+201001112222", "The courier's pay": expect.stringContaining("20") });
    expect(item.sections[0]!.text).toContain("refund it here");
    expect(lines(item, "Notes on its steps")).toMatchObject([{ title: "Nobody home", detail: expect.stringContaining("by the courier") }]);
    // Fawaterk has no refund call: one way, not asked.
    expect(item.actions[0]!.fields.map((f) => f.name)).toEqual(["amount", "reason", "note", "reference"]);
    expect(item.actions[0]!.values.amount).toBe("50.00");

    expect((await act("more-shipments", s.id, "refund", { ...item.actions[0]!.values, amount: "80" })).body.errors.amount).toBeTruthy();
    const done = await act("more-shipments", s.id, "refund", { ...item.actions[0]!.values, reference: "F-12", note: "Never left" });
    expect(done.status).toBe(200);
    expect((await world.store.getCatalogOrder(phone.app.id, paid.id))!.status).toBe("refunded");
    expect((await world.store.listRefunds(phone.app.id, "order", [paid.id]))[0]).toMatchObject({ amountCents: 50_00, method: "manual", note: "Never left", providerRef: "F-12" });
    expect(facts(done.body.item).Status).toBe("Card · Refunded");
    expect(done.body.item.sections[0].text).toBeNull();
    expect(done.body.item.actions).toEqual([]);
  });

  it("a food order: why it was turned down, the share, the notes and the refund in part", async () => {
    await start(FOOD);
    const paid = await cardOrder(70_00);
    const o = await world.store.createFoodOrder({
      appId: phone.app.id, restaurantId: null, restaurantName: "Grill House", userId: null, customerName: "Mona", customerPhone: "+201001112222", lines: [], subtotalCents: 50_00, deliveryFeeCents: 20_00, totalCents: 70_00, commissionCents: 5_00, currency: "EGP", paymentMethod: "card", paymentStatus: "paid", orderId: paid.id,
      status: "rejected", dropoff: place("4 Nile St"), zoneId: null, distanceKm: null, notes: null, readyAt: null, rejection: { reason: "too_busy", note: "Two hours of waiting" }, shipmentId: null, rating: null, timeline: [{ status: "rejected", at: NOW.toISOString(), by: "restaurant", note: "Two hours of waiting" }], lang: null, createdAt: NOW, updatedAt: NOW,
    } satisfies Omit<FoodOrder, "id">);
    const item = (await get("more-food-orders", o.id)).body as Item;
    noKeys(item);
    expect(item.sections[0]).toMatchObject({ title: "Turned down", text: "Two hours of waiting", facts: [{ label: "Why", value: "Too busy" }] });
    expect(facts(item)).toMatchObject({ Status: "Card · Paid", "Your share (10%)": expect.stringContaining("5") });
    const part = await act("more-food-orders", o.id, "refund", { amount: "30", reason: "other" });
    expect(part.status).toBe(200);
    expect((await world.store.getCatalogOrder(phone.app.id, paid.id))!.refundedCents).toBe(30_00);
    expect(part.body.item.actions[0].values.amount).toBe("40.00");
  });

  const ride = (more: Partial<Ride> = {}) =>
    world.store.createRide({
      appId: phone.app.id, userId: null, riderName: "Omar", riderPhone: null, vehicleTypeId: null, vehicleTypeName: "Economy", vehicleTypeIcon: "directions_car", fares: { baseCents: 1, perKmCents: 1, perMinuteCents: 1, minCents: 1, waitPerMinuteCents: 1 }, fareMode: "metered", pickup: place("1 A St"), dropoff: place("2 B St"),
      scheduledAt: null, estimateKm: 5, estimateMinutes: 12, quotedCents: 60_00, promoCode: "HELLO", discountCents: 10_00, previousFeeCents: 5_00, previousFeeRideId: null, finalCents: 65_00, meterKm: 5.6, rideMinutes: 15, waitMinutes: 3, commissionBp: 1000, commissionCents: 6_00, currency: "EGP", paymentMethod: "cash", paymentStatus: "paid",
      orderId: null, status: "completed", pin: "4821", notes: null, driverId: null, driverName: null, offeredTo: null, offerExpiresAt: null, declinedBy: [], searchingSince: null, cancellation: null, feeCarriedTo: null, shareToken: null, rating: null, timeline: [], lang: null, createdAt: NOW, updatedAt: NOW, ...more,
    });

  it("a ride: the fare in full, and who cancelled it with the fee", async () => {
    await start(RIDES);
    const item = (await get("more-rides", (await ride()).id)).body as Item;
    noKeys(item);
    const said = lines(item, "Fare").map((l) => l.title).join("\n");
    for (const part of ["5 km · 12 min", "5.6 km · 15 min", "Waited 3 min", "HELLO", "cancellation fee from before", "Your share"]) expect(said).toContain(part);
    expect(facts(item)).toMatchObject({ Status: "Cash to the driver · Paid", "Asked on": expect.any(String) });
    expect(facts(item)["The code the rider tells the driver"]).toBeUndefined();
    const gone = (await get("more-rides", (await ride({ status: "cancelled", cancellation: { by: "rider", reason: "Changed my mind", feeCents: 15_00 }, feeCarriedTo: 9, timeline: [{ status: "cancelled", at: NOW.toISOString(), by: "rider", note: "Changed my mind" }] })).id)).body as Item;
    expect(gone.sections[0]).toMatchObject({ title: "Cancelled by the rider", text: "Changed my mind" });
    expect(facts(gone)).toMatchObject({ Fees: expect.stringContaining("15"), "The fee is on a later ride": "R-9" });
    const going = (await get("more-rides", (await ride({ status: "arrived", finalCents: null })).id)).body as Item;
    expect(facts(going)["The code the rider tells the driver"]).toBe("4821");
  });

  it("a marketplace's order: what the place did with each item, the code and its complaints", async () => {
    await start({ ...FOOD, vertical: "marketplace" });
    const item0 = { id: 1, productId: 4, imageUrl: null, choices: [] as string[], unitPrice: 20_00, wasUnitPrice: 25_00, total: 40_00, substituteProductId: null, unit: "item" as const, quantity: 2, note: "Ripe ones" };
    const o = await world.store.createMarketOrder({
      appId: phone.app.id, vendorId: null, vendorName: "Green Market", vendorKind: "grocery", userId: null, customerName: "Mona", customerPhone: "+201001113333", fulfilment: "pickup", deliveryBy: null, scheduledFor: null, currency: "EGP", paymentMethod: "card", paymentStatus: "paid", paymentRef: "ref-5", couponCode: null, status: "picked_up",
      lines: [
        { ...item0, name: "Mangoes", ifMissing: "similar", outcome: "picked", pickedQuantity: 1, substitute: null },
        { ...item0, id: 2, name: "Milk", ifMissing: "chosen", outcome: "substituted", pickedQuantity: null, substitute: { productId: 5, name: "Oat milk", quantity: 1, total: 30_00 } },
        { ...item0, id: 3, name: "Bread", ifMissing: "remove", outcome: "missing", pickedQuantity: 0, substitute: null },
      ],
      money: { lines: [{ kind: "total", amount: 90_00 }], itemsBefore: 0, itemDiscounts: 0, items: 0, coupon: null, club: 0, delivery: 0, deliveryDiscount: 0, tax: 0, tip: 0, total: 90_00, wallet: 0, payNow: 90_00, split: { commission: 9_00, vendorEarns: 81_00, ownerEarns: 9_00, collectedBy: "owner", dueToVendor: 81_00 } },
      dropoff: null, distanceKm: null, notes: null, pickupCode: "7731", prepMinutes: 25, readyAt: NOW, rejection: null, shipmentId: null, rating: null, timeline: [], completedAt: NOW, lang: null, createdAt: NOW, updatedAt: NOW,
    } as Omit<MarketOrder, "id">);
    await world.store.createMarketComplaint({ appId: phone.app.id, orderId: o.id, vendorId: null, userId: null, reason: "missing_items", text: "No bread", lineIds: [3], photoAssetIds: [], status: "open", assignee: null, sharedWithVendor: false, messages: [], notes: [], decision: null, answeredAt: null, createdAt: NOW, updatedAt: NOW });
    const item = (await get("more-market-orders", o.id)).body as Item;
    noKeys(item);
    expect(facts(item)).toMatchObject({ "Pick-up code": "7731", "Time to prepare": "25 min", "Payment number": "ref-5", "The place's part": expect.stringContaining("81") });
    const [mangoes, milk, bread] = lines(item, "How each item went").map((l) => l.detail);
    expect(mangoes).toMatch(/Ordered 2 · Got 1 .*each · was .*“Ripe ones”/);
    expect(milk).toContain("Replaced by 1 × Oat milk");
    expect(bread).toContain("Wasn't available");
    expect(lines(item, "Complaints")[0]).toMatchObject({ title: expect.stringContaining("Missing items"), detail: expect.stringContaining("No bread") });
  });
});

describe("315 a donation in full", () => {
  const give = (more: Partial<Donation> = {}) =>
    world.store.createDonation({
      appId: phone.app.id, campaignId: null, campaignTitle: "Winter meals", tokenHash: `d-${++made}`, receiptCode: `receipt-${made}-xxxxxxxx`, userId: null, amountCents: 100_00, currency: "TRY", recurring: "monthly", anonymous: true, message: "Keep going", donorName: "Elif Aydin", donorEmail: "elif@mail.test", donorPhone: "+905320000000",
      status: "paid", paymentId: "p-1", createdAt: NOW, paidAt: NOW, updatedAt: NOW, paymentProvider: "fawaterk", ...more,
    } as Omit<Donation, "id">);

  it("has who gave, marked as anonymous, the receipt, and gives it back in part, then in full", async () => {
    await start(CHARITY);
    const d = await give();
    const item = (await get("more-donations", d.id)).body as Item & { title: string; subtitle: string };
    noKeys(item);
    expect(item.title).toContain("100");
    expect(item.subtitle).toMatch(/^Donation D-/);
    expect(facts(item)).toMatchObject({ Name: "Elif Aydin", Phone: "+905320000000", Email: "elif@mail.test", "Asked to stay anonymous": expect.any(String), Message: "Keep going", "How often": "Monthly", "The donor's receipt (PDF)": `https://yallapp.test/receipts/${d.receiptCode}/pdf` });
    const some = await act("more-donations", d.id, "refund", { ...item.actions[0]!.values, amount: "40", note: "By mistake" });
    expect(some.status).toBe(200);
    expect(await world.store.getDonation(phone.app.id, d.id)).toMatchObject({ status: "paid", refundedCents: 40_00 });
    expect(lines(some.body.item, "Refunds")).toHaveLength(1);
    expect(some.body.item.actions[0].values.amount).toBe("60.00");
    await act("more-donations", d.id, "refund", some.body.item.actions[0].values);
    expect((await world.store.getDonation(phone.app.id, d.id))!.status).toBe("refunded");
    expect((await act("more-donations", d.id, "refund", {})).status).toBe(404);
    expect((await get("more-donations", (await give({ appId: "00000000-0000-4000-8000-000000000000" })).id)).status).toBe(404);
  });

  it("speaks Arabic and Turkish", async () => {
    for (const lang of ["ar", "tr"] as const) {
      await start(CHARITY, lang);
      const item = (await get("more-donations", (await give()).id)).body as Item;
      noKeys(item);
      if (lang === "ar") for (const f of item.sections.flatMap((s) => s.facts)) expect(f.label).toMatch(/[\u0600-\u06ff]/);
      await start(SHOP, lang);
      const o = await orderWith({ returnRequest: { status: "requested", reason: "other", note: null, requestedAt: NOW.toISOString(), decidedAt: null, reply: null } });
      const order = (await get("more-orders", o.id)).body as Item;
      noKeys(order);
      if (lang === "ar") for (const f of order.sections.flatMap((s) => s.facts)) expect(f.label).toMatch(/[\u0600-\u06ff]/);
    }
  });
});
