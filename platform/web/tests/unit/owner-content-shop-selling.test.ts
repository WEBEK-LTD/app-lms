import { openedFile, phoneWith, textsOf, world, type Phone } from "./owner-content-kit";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { App, CatalogProduct } from "@/lib/data/types";

/** 315 What a shop does to sell, what its customers send, and its settings, in Yallapp Business: the dashboard's actions work at the clock's time, so these tests stop it. */

const at_ = new Date("2026-10-12T10:00:00Z");
let phone: Phone;
let at: string;
const shop = async (app: Partial<App> = {}, language: "en" | "ar" = "en") => {
  phone = await phoneWith({ appType: "store", connector: { kind: "catalog" }, ...app }, language);
  at = `apps/${phone.app.id}/content`;
};
beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"], now: at_ });
  await shop();
});

const input = { description: "", salePriceCents: null, categoryIds: [], imageAssetIds: [], stock: null, digital: false, featured: false, active: true, sku: null };
const product = (name: string, more: Partial<CatalogProduct> = {}) => world.store.createCatalogProduct({ ...input, appId: phone.app.id, name, priceCents: 10_000, ...more } as never, at_);
const app = async () => (await world.store.getAppById(phone.app.id))!;
const settings = async () => (await app()).catalogSettings!;
const settle = async (collection: string, values: Record<string, unknown>, rows: Record<string, unknown[]> = {}) => {
  const form = (await phone.call("GET", `${at}/${collection}/form`)).body;
  const names = new Set(form.fields.flatMap((f: { name: string; type: string; options?: { value: string }[] }) => (f.type === "checks" ? f.options!.map((o) => o.value) : f.type === "place" ? [`${f.name}.lat`, `${f.name}.lng`] : [f.name])));
  for (const name of Object.keys(values)) expect(names, `${collection} has the field ${name}`).toContain(name);
  return phone.call("PUT", `${at}/${collection}`, { body: { values: { ...form.values, ...values }, rows: { ...form.rows, ...rows } } });
};
const item = async (collection: string, id: string | number, query = {}) => (await phone.call("GET", `${at}/${collection}/items/${id}`, { query })).body;
const act = (collection: string, id: string | number, action: string, values = {}, parent?: string) => phone.call("POST", `${at}/${collection}/items/${id}/actions/${action}`, { body: { values, ...(parent ? { parent } : {}) } });
const remove = (collection: string, id: string | number, query = {}) => phone.call("DELETE", `${at}/${collection}/items/${id}`, { query });
const list = async (collection: string, query = {}) => (await phone.call("GET", `${at}/${collection}`, { query })).body.items as { id: string; title: string; subtitle: string | null; meta: string[]; waiting: boolean; status: { label: string } | null }[];
const customer = (name = "Mona Ali") => world.store.createHostedUser({ appId: phone.app.id, name, email: `${name.split(" ")[0]!.toLowerCase()}@people.test`, phone: "+201001234567", city: null, now: at_ }).then((u) => u!);

describe("315 coupons, offers and sales from the phone", () => {
  it("adds, changes, turns off and deletes a coupon", async () => {
    const made = await phone.save("coupons", { code: "spring10", kind: "percent", value: "10", minOrder: "300", endsOn: "2026-12-31", maxUses: "50", public: true });
    expect(made).toMatchObject({ status: 201, body: { message: "Added the coupon SPRING10." } });
    const id = made.body.id;
    expect((await list("coupons"))[0]).toMatchObject({ title: "SPRING10", status: { label: "On now" } });
    expect(textsOf(await item("coupons", id))).toEqual(expect.arrayContaining(["10% off", "Dec 31, 2026"]));
    expect((await phone.save("coupons", { kind: "amount", value: "25.50" }, { item: id })).status).toBe(200);
    expect((await world.store.listCatalogCoupons(phone.app.id))[0]).toMatchObject({ kind: "amount", value: 2_550, minOrderCents: 30_000, maxUses: 50, public: true, active: true });
    expect((await act("coupons", id, "off")).body.item.status.label).toBe("Off");
    expect((await act("coupons", id, "on")).body.item.status.label).toBe("On now");
    expect((await phone.save("coupons", { code: "SPRING10", value: "5" })).body.errors.code).toBe("You already have a coupon with this code.");
    expect((await phone.save("coupons", { code: "!", value: "500" })).body.errors).toMatchObject({ code: "Use 2 to 50 letters, digits or dashes, like SPRING10.", value: "Enter a percentage from 1 to 100." });
    expect((await remove("coupons", id)).status).toBe(204);
    expect(await list("coupons")).toEqual([]);
  });

  it("keeps a coupon's amount in a currency of three decimals", async () => {
    await shop({ catalogSettings: { currency: "KWD", shippingCents: 0, freeShippingOverCents: null, payment: null } });
    const id = (await phone.save("coupons", { code: "TEN", kind: "amount", value: "1.250" })).body.id;
    expect((await phone.call("GET", `${at}/coupons/form`, { query: { item: id } })).body.values.value).toBe("1.250");
    expect((await phone.save("coupons", {}, { item: id })).status).toBe(200);
    expect((await world.store.listCatalogCoupons(phone.app.id))[0]!.value).toBe(125);
  });

  it("adds an offer on chosen products and a flash sale of them", async () => {
    const [a, b] = [await product("Rose"), await product("Lily")];
    const offer = (await phone.save("offers", { buy: "2", get: "1", scope: "products", [`productIds_${a.id}`]: true })).body.id;
    expect(await world.store.getStoreOffer(phone.app.id, Number(offer))).toMatchObject({ buy: 2, get: 1, percent: 100, scope: "products", productIds: [a.id], active: true });
    expect(textsOf(await item("offers", offer))).toEqual(expect.arrayContaining(["Rose", "1 product"]));
    await phone.save("offers", { kind: "percent", percent: "50", [`productIds_${b.id}`]: true }, { item: offer });
    expect(await world.store.getStoreOffer(phone.app.id, Number(offer))).toMatchObject({ percent: 50, productIds: expect.arrayContaining([a.id, b.id]) });
    expect((await phone.save("offers", { scope: "category" })).body.errors.categoryId).toBe("Choose the category it applies to.");
    expect((await act("offers", offer, "off")).body.item.status.label).toBe("Off");
    expect((await remove("offers", offer)).status).toBe(204);

    const made = await phone.save("flash-sales", { title: "Rose day", kind: "price", value: "79", startsAt: "2026-10-12T09:00", endsAt: "2026-10-13T09:00", limit: "20", [`productIds_${a.id}`]: true });
    expect(made.status).toBe(201);
    expect(await world.store.getFlashSale(phone.app.id, Number(made.body.id))).toMatchObject({ title: "Rose day", productIds: [a.id], discount: { kind: "price", cents: 7_900 }, limit: 20, active: true });
    const page = await item("flash-sales", made.body.id);
    expect(page.status.label).toBe("On now");
    expect(textsOf(page)).toEqual(expect.arrayContaining(["Rose", "0 of 20 sold"]));
    await phone.save("flash-sales", { title: "Roses" }, { item: made.body.id });
    expect(await world.store.getFlashSale(phone.app.id, Number(made.body.id))).toMatchObject({ title: "Roses", productIds: [a.id], startsAt: new Date("2026-10-12T06:00:00Z") });
    expect((await act("flash-sales", made.body.id, "off")).body.item.status.label).toBe("Off");
    expect((await phone.save("flash-sales", { title: "x" })).body.errors).toMatchObject({ productIds: "Choose the products on sale, or a category.", startsAt: "Choose when it starts." });
    expect((await remove("flash-sales", made.body.id)).status).toBe(204);
    expect(await world.store.listFlashSales(phone.app.id)).toEqual([]);
  });

  it("runs group deals and shows their groups with who joined", async () => {
    const p = await product("Lamp");
    const deal = (await phone.save("group-deals", { product: String(p.id), price: "70", size: "3", duration: "2", unit: "days" })).body.id;
    expect(await world.store.getStoreGroupDeal(phone.app.id, Number(deal))).toMatchObject({ productId: p.id, priceCents: 7_000, size: 3, hours: 48, active: true });
    expect((await phone.save("group-deals", { product: String(p.id), price: "500" })).body.errors).toBeTruthy();
    const user = await customer();
    await world.store.joinStoreGroup({ appId: phone.app.id, dealId: Number(deal), userId: user.id, quantity: 2, lang: "en", now: at_, terms: { productId: p.id, variantId: null, priceCents: 7_000, size: 3, endsAt: new Date(at_.getTime() + 48 * 3_600_000) } });
    const [group] = await list("groups-joined");
    expect(group).toMatchObject({ title: "Lamp", status: { label: "Open" } });
    expect(textsOf(await item("groups-joined", group!.id))).toEqual(expect.arrayContaining(["Mona Ali × 2"]));
    expect(await list("deal-groups", { parent: deal })).toHaveLength(1);
    expect(await list("deal-groups", { parent: "999" })).toEqual([]);
    expect(textsOf(await item("group-deals", deal)).join(" ")).toContain("Open group: 1 of 3 joined");
    await phone.save("group-deals", { price: "65" }, { item: deal });
    expect((await world.store.getStoreGroupDeal(phone.app.id, Number(deal)))!.priceCents).toBe(6_500);
    expect((await act("group-deals", deal, "off")).body.item.status.label).toBe("Off");
    expect((await item("group-deals", deal)).can_delete).toBe(false);
  });

  it("sets up the spin wheel and lists what it gave", async () => {
    const form = (await phone.call("GET", `${at}/spin-wheel/form`, { query: { item: "wheel" } })).body;
    expect(form.rows.slices.length).toBeGreaterThanOrEqual(4);
    const slices = [{ Label: "10% off", Kind: "percent", Value: "10", MinOrder: "", Weight: "10" }, { Label: "5 off", Kind: "amount", Value: "5", MinOrder: "100", Weight: "20" }, { Label: "Nothing", Kind: "none", Weight: "30" }, { Label: "Sorry", Kind: "none", Weight: "40" }];
    expect((await phone.save("spin-wheel", { enabled: true, frequency: "week", codeDays: "7" }, { item: "wheel", rows: { slices } })).body.message).toBe("The wheel is saved.");
    expect(await world.store.getStoreWheel(phone.app.id)).toMatchObject({ enabled: true, frequency: "week", codeDays: 7, slices: [{ kind: "percent", value: 10 }, { kind: "amount", value: 500, minOrderCents: 10_000 }, { kind: "none" }, { label: "Sorry", weight: 40 }] });
    const page = await item("spin-wheel", "wheel");
    expect(page.status.label).toBe("On");
    expect(textsOf(page)).toEqual(expect.arrayContaining(["5 off", "Chance: 40%", "Once a week"]));
    expect((await phone.save("spin-wheel", {}, { item: "wheel", rows: { slices: slices.slice(0, 2) } })).body.errors.slices).toBe("The wheel has 4 to 8 slices.");
  });

  it("plans a live, goes live, shows a product, ends it", async () => {
    const p = await product("Bag");
    const live = (await phone.save("lives", { title: "New bags", link: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", when: "2026-10-12", time: "13:10", [`productIds_${p.id}`]: true })).body.id;
    expect(await world.store.getStoreLive(phone.app.id, Number(live))).toMatchObject({ title: "New bags", platform: "youtube", productIds: [p.id] });
    let page = await item("lives", live);
    expect(page.status.label).toBe("Ready to go live");
    expect(page.actions.map((a: { id: string }) => a.id)).toEqual(["go", "cancel"]);
    page = (await act("lives", live, "go")).body.item;
    expect(page).toMatchObject({ status: { label: "Live now" }, can_delete: false });
    page = (await act("lives", live, "pin", { productId: String(p.id) })).body.item;
    expect((await world.store.getStoreLive(phone.app.id, Number(live)))!.pinnedProductId).toBe(p.id);
    expect(textsOf(page)).toContain("Now showing");
    // Its start stays while it is on; the rest changes.
    expect((await phone.save("lives", { title: "All bags" }, { item: live })).status).toBe(200);
    expect(await world.store.getStoreLive(phone.app.id, Number(live))).toMatchObject({ title: "All bags", pinnedProductId: p.id, startsAt: new Date("2026-10-12T10:10:00Z") });
    expect((await act("lives", live, "unpin")).body.item.actions.map((a: { id: string }) => a.id)).toEqual(["pin", "end"]);
    expect((await act("lives", live, "end")).status).toBe(200);
    expect((await world.store.getStoreLive(phone.app.id, Number(live)))!.endedAt).not.toBeNull();
    vi.setSystemTime(new Date(at_.getTime() + 60_000));
    expect((await remove("lives", live)).status).toBe(204);
    expect((await phone.save("lives", { title: "", link: "https://example.com" })).body.errors).toMatchObject({ title: "Give the live a title.", when: "Choose the day and time it starts." });
  });
});

describe("315 what the shop's customers send", () => {
  it("answers a custom order with a price", async () => {
    const r = await world.store.createStoreRequest({ appId: phone.app.id, userId: null, title: "Custom cake", answers: [{ label: "Colour", value: "Pink" }, { label: "Photo", value: "https://yallapp.test/m/x" }], customer: { name: "Mona", phone: "+201001234567", email: "mona@people.test" }, status: "new", reply: null, quoteCents: null, currency: "TRY", lang: "ar", createdAt: at_, updatedAt: at_ } as never);
    expect((await list("custom-orders"))[0]).toMatchObject({ title: "Mona", waiting: true });
    const page = await item("custom-orders", r.id);
    expect(textsOf(page)).toEqual(expect.arrayContaining(["Pink", "+201001234567", "mona@people.test"]));
    expect(page.actions[0].values.status).toBe("quoted");
    const answered = await act("custom-orders", r.id, "answer", { status: "quoted", quote: "450.50", reply: "Ready on Friday" });
    expect(answered.body).toMatchObject({ message: "Saved the answer.", item: { status: { label: "Quoted" } } });
    expect(await world.store.getStoreRequest(phone.app.id, r.id)).toMatchObject({ status: "quoted", quoteCents: 45_050, reply: "Ready on Friday" });
    expect((await act("custom-orders", r.id, "answer", { status: "quoted", quote: "x" })).body.errors.quote).toBe("Enter a price, like 450 or 450.50.");
  });

  it("moves a trade-in on, once the shop has some", async () => {
    const menu = async () => (await phone.call("GET", at)).body.items.map((i: { id: string }) => i.id);
    expect(await menu()).not.toContain("trade-ins");
    const r = await world.store.createTradeInRequest({ appId: phone.app.id, userId: null, name: "Omar", phone: "+201009998877", model: "Orbit 12", storage: "128 GB", grade: "good", estimateCents: 90_000, currency: "TRY", note: "A scratch", status: "new", createdAt: at_, updatedAt: at_ });
    expect(await menu()).toContain("trade-ins");
    expect((await list("trade-ins", { filter: "new" }))[0]).toMatchObject({ title: "Orbit 12 · 128 GB", waiting: true });
    expect(textsOf(await item("trade-ins", r.id))).toEqual(expect.arrayContaining(["Omar", "+201009998877", "A scratch", "Good"]));
    expect((await act("trade-ins", r.id, "contacted")).body.item.status.label).toBe("Contacted");
    expect(await list("trade-ins", { filter: "new" })).toEqual([]);
    expect((await phone.call("GET", `${at}/trade-ins/items/99`)).status).toBe(404);
  });

  it("answers and hides a review, and shows who waits and who saved", async () => {
    const p = await product("Rose");
    const user = await customer();
    await world.store.addShopWishlist(phone.app.id, user.id, p.id, at_);
    expect((await list("wishlist"))[0]).toMatchObject({ title: "Rose", subtitle: "Saved by 1 customer" });
    expect((await item("wishlist", p.id)).title).toBe("Rose");
    expect(await list("stock-waiting")).toEqual([]);
    await world.store.saveStockAlert({ appId: phone.app.id, productId: p.id, variationId: 0, userId: user.id, productName: "Rose", createdAt: at_ } as never);
    expect(await list("stock-waiting")).toMatchObject([{ title: "Rose", subtitle: "1 customer waits" }]);
    expect((await item("stock-waiting", `${p.id}-0`)).title).toBe("Rose");
    const review = await world.store.saveProductReview({ appId: phone.app.id, productId: p.id, userId: user.id, authorName: "Mona A.", rating: 4, text: "Lovely", photoIds: [], now: at_ });
    expect((await list("product-reviews", { filter: "unreplied" }))[0]).toMatchObject({ title: "Mona A. ★★★★☆", subtitle: "Lovely", waiting: true });
    expect((await act("product-reviews", review.id, "reply", { text: "" })).body.errors.text).toBe("Write your reply.");
    expect((await act("product-reviews", review.id, "reply", { text: "Thank you" })).body.item.status.label).toBe("Answered");
    expect((await act("product-reviews", review.id, "hide")).body.item.actions.map((a: { id: string }) => a.id)).toEqual(["reply", "unreply", "show"]);
    expect(await world.store.getProductReview(phone.app.id, review.id)).toMatchObject({ hidden: true, replyText: "Thank you" });
    await act("product-reviews", review.id, "unreply");
    await act("product-reviews", review.id, "show");
    expect(await world.store.getProductReview(phone.app.id, review.id)).toMatchObject({ hidden: false, replyText: null });
  });
});

describe("315 boutiques from the phone", () => {
  const boutique = () => world.store.listRestaurants(phone.app.id);

  it("shows them on a plan with marketplaces, and keeps each one's pictures, staff and statement", async () => {
    const menu = async () => (await phone.call("GET", at)).body.items.map((i: { id: string }) => i.id);
    expect(await menu()).not.toContain("boutiques");
    expect((await phone.save("boutiques", { name: "Rosa" })).body.message).toBe("Boutiques come with the marketplace plans.");
    await shop({ demo: true });
    expect(await menu()).toContain("boutiques");
    const made = await phone.save("boutiques", { name: "Rosa", area: "Moda", commission: "12.5", commissionFixed: "5", description: "Dresses" }, { pictures: { logo: { added: [await phone.picture()] } } });
    expect(made.status).toBe(201);
    const [b] = await boutique();
    expect(b).toMatchObject({ name: "Rosa", area: "Moda", commissionBp: 1250, commissionFixed: 500, active: true, paused: false, coverAssetId: null });
    expect(b!.logoAssetId).toBeTruthy();
    const p = await product("Silk dress", { vendorId: b!.id });
    expect((await item("products", p.id)).sections[0].facts).toEqual(expect.arrayContaining([expect.objectContaining({ label: "Sold by", value: "Rosa" })]));
    expect(textsOf(await item("boutiques", b!.id))).toEqual(expect.arrayContaining(["Silk dress", "Dresses"]));
    // Its logo stays when only its name changes, and goes when it is taken off.
    await phone.save("boutiques", { name: "Rosa & Co", paused: true }, { item: String(b!.id) });
    expect((await boutique())[0]).toMatchObject({ name: "Rosa & Co", paused: true, logoAssetId: b!.logoAssetId });
    await phone.save("boutiques", {}, { item: String(b!.id), pictures: { logo: { kept: [] } } });
    expect((await boutique())[0]!.logoAssetId).toBeNull();

    const parent = String(b!.id);
    const person = await phone.save("boutique-staff", { name: "Selin", email: "selin@rosa.test", role: "manager" }, { parent });
    expect(person.body.message).toBe("Added. They can sign in to the partner panel with this email.");
    expect(await list("boutique-staff", { parent })).toMatchObject([{ title: "Selin", subtitle: "selin@rosa.test" }]);
    expect((await act("boutique-staff", person.body.id, "off", {}, parent)).body.item.status.label).toBe("Off");
    expect((await remove("boutique-staff", person.body.id, { parent })).status).toBe(204);
    const months = await list("boutique-statements", { parent });
    expect(months).toHaveLength(12);
    expect(textsOf(await item("boutique-statements", months[0]!.id, { parent }))).toContain("No paid orders this month.");
    const sheet = await openedFile(phone, `boutique-statements/items/${months[0]!.id}/files/csv`, { parent });
    expect(sheet).toMatchObject({ status: 200, type: "text/csv", name: expect.stringContaining(months[0]!.id) });
    expect(sheet.text).toContain("Rosa & Co");
    expect((await openedFile(phone, "boutique-statements/items/1999-01/files/csv", { parent })).status).toBe(404);

    expect((await remove("boutiques", parent)).status).toBe(204);
    expect(await world.store.getCatalogProduct(phone.app.id, p.id)).not.toBeNull();
  });
});

describe("315 the shop's settings from the phone", () => {
  it("saves the currency, shipping, returns and tax, asking what happens to the prices", async () => {
    await product("Rose");
    expect((await settle("shop-settings", { shipping: "40", freeOver: "500", returnDays: "14", taxRate: "20", taxLabel: "KDV", taxIncluded: "" })).body.message).toBe("Shop settings saved.");
    expect(await settings()).toMatchObject({ shippingCents: 4_000, freeShippingOverCents: 50_000, returnDays: 14, tax: { label: "KDV", rateBps: 2000, included: false } });
    const other = (await settings()).currency === "USD" ? "EUR" : "USD";
    expect((await settle("shop-settings", { currency: other })).body.errors.prices).toBe("Choose what happens to your prices.");
    const kept = (await phone.call("GET", `${at}/shop-settings/form`)).body.fields.find((f: { name: string; when: { is: string[] } | null }) => f.name.startsWith("prices") && f.when!.is.includes(other)).name;
    expect((await settle("shop-settings", { currency: other, [kept]: "keep" })).status).toBe(200);
    expect(await settings()).toMatchObject({ currency: other, shippingCents: 4_000 });
    await settle("customer-currencies", { showInCustomerCurrency: true, chargeInCustomerCurrency: true, customerCurrencies_KWD: true, customerCurrencies_EGP: true });
    expect(await settings()).toMatchObject({ showInCustomerCurrency: true, chargeInCustomerCurrency: true, customerCurrencies: expect.arrayContaining(["KWD", "EGP"]) });
    await settle("loyalty", { on: true, spend: "10", value: "0.10", minPoints: "50" });
    expect((await settings()).loyalty).toEqual({ spendPerPointCents: 1000, pointValueCents: 10, minPoints: 50 });
  });

  it("saves a restaurant's hours, pickup and delivery, and keeps what its settings don't show", async () => {
    await shop({ vertical: "restaurant", catalogSettings: { currency: "TRY", shippingCents: 700, freeShippingOverCents: 90_000, payment: null } });
    expect((await settle("restaurant-hours", { pickup: true, pickupAddress: "Moda 5", delivery: true, deliveryFee: "30", minOrder: "150", deliveryAreas: "Moda\nFener", open1: "", start5: "10:00", end5: "23:30", prepMinutes: "25", scheduled: true, slotStep: "30" })).body.message).toBe("Pickup and delivery saved.");
    const f = (await settings()).fulfilment!;
    expect(f).toMatchObject({ pickup: true, delivery: true, pickupAddress: "Moda 5", deliveryFeeCents: 3_000, minOrderCents: 15_000, deliveryAreas: ["Moda", "Fener"], prepMinutes: 25, slotStepMinutes: 30 });
    expect([f.hours[1], f.hours[5]]).toEqual([[], [{ start: "10:00", end: "23:30" }]]);
    expect((await settle("restaurant-hours", { pickup: "", delivery: "" })).body.errors.pickup).toBe("Offer pickup, delivery or both.");
    await settle("shop-settings", { taxRate: "8", taxLabel: "KDV" });
    expect(await settings()).toMatchObject({ shippingCents: 700, freeShippingOverCents: 90_000, tax: { rateBps: 800 }, fulfilment: { prepMinutes: 25 } });
  });

  it("saves when and where it delivers", async () => {
    expect((await settle("delivery-times", { enabled: true, sameDay: true, cutoff: "14:00", maxDays: "10", closed5: true }, { slots: [{ start: "16:00", end: "21:00", capacity: "", fee: "25" }, { start: "10:00", end: "13:00", capacity: "8", fee: "" }] })).body.message).toBe("Saved.");
    expect((await settings()).delivery).toMatchObject({ enabled: true, sameDay: true, cutoff: "14:00", maxDays: 10, closedWeekdays: [5], slots: [{ start: "10:00", end: "13:00", capacity: 8, feeCents: null }, { start: "16:00", end: "21:00", capacity: null, feeCents: 2_500 }] });
    const ids = (await settings()).delivery!.slots.map((s) => s.id);
    await settle("delivery-times", { maxDays: "12" });
    expect((await settings()).delivery).toMatchObject({ maxDays: 12, slots: ids.map((id) => ({ id })) });
    expect((await settle("delivery-times", {}, { slots: [{ start: "10:00", end: "13:00" }, { start: "12:00", end: "15:00" }] })).body.errors.slots).toMatch(/^This time overlaps/);

    await settle("delivery-areas", { areasScope: "some", shippingMode: "distance", "origin.lat": "41.03", "origin.lng": "28.98", baseFee: "20", perKm: "3.50", byWeight: true, perKg: "5", includedKg: "2" }, { areas: [{ country: "TR", which: "some", cities: "Istanbul: 50\nAnkara" }, { country: "EG", which: "all", cities: "Cairo: 80" }] });
    expect(await settings()).toMatchObject({ areas: [{ country: "TR", cities: ["Istanbul", "Ankara"] }, { country: "EG", cities: null }], cityPrices: [{ country: "TR", city: "Istanbul", cents: 5_000 }, { country: "EG", city: "Cairo", cents: 8_000 }], shippingMode: "distance", distancePricing: { origin: { lat: 41.03, lng: 28.98 }, baseCents: 2_000, perKmCents: 350, maxKm: null }, weightPricing: { perKgCents: 500, includedKg: 2 } });
    const form = (await phone.call("GET", `${at}/delivery-areas/form`)).body;
    expect(form.rows.areas).toEqual([{ country: "TR", which: "some", cities: "Istanbul: 50.00\nAnkara" }, { country: "EG", which: "all", cities: "Cairo: 80.00" }]);
    const before = await settings();
    await settle("delivery-areas", {});
    expect(await settings()).toEqual(before);
    await settle("delivery-areas", { areasScope: "all", shippingMode: "flat", byWeight: "" });
    expect(await settings()).toMatchObject({ areas: [], cityPrices: null, distancePricing: null, weightPricing: null });
  });

  it("saves the checkout, the gifts, the titles and what a kind of shop has of its own", async () => {
    const [flowers, wraps] = [await world.store.createCatalogCategory({ appId: phone.app.id, name: "Stems", now: at_, names: null, parentId: null }), await world.store.createCatalogCategory({ appId: phone.app.id, name: "Wraps", now: at_, names: null, parentId: null })];
    const card = await product("Card", { addon: true });
    await settle("checkout", { checkout: "gift" });
    await settle("gifts", { message: true, maxLength: "200", starters: "Happy birthday!", recipient: true });
    expect((await settings()).gifts).toMatchObject({ checkout: "gift", message: true, maxLength: 200, starters: ["Happy birthday!"], recipient: true, anonymous: false });
    await settle("app-titles", { addons_en: "A little more" });
    expect((await settings()).titles).toEqual({ addons: { en: "A little more" } });
    await settle("bouquet", { bouquet: true, flowersCategoryId: String(flowers.id), wrapsFrom: "category", wrapsCategoryId: String(wraps.id), [`cardIds_${card.id}`]: true, maxStems: "30" });
    expect((await settings()).bouquet).toMatchObject({ flowersCategoryId: flowers.id, wraps: { from: "category", categoryId: wraps.id }, cardProductIds: [card.id], maxStems: 30 });
    expect((await settle("bouquet", { minStems: "40" })).body.errors.maxStems).toBeTruthy();
    await settle("size-chart", { fashionChart: "Size | Bust\nS | 84", completeLook: true });
    expect((await settings()).fashion).toMatchObject({ completeLook: true, sizeChart: { unit: "cm" } });
    await settle("electronics", { accessoriesCategory: String(wraps.id), tradeInModels: "Orbit 12 | 128 GB = 1200", part_cpu: String(flowers.id), part_ram: String(wraps.id), optional_ram: true });
    expect((await settings()).tech).toMatchObject({ accessoriesCategoryId: wraps.id, tradeIn: { models: [{ name: "Orbit 12" }] }, pcBuilder: { steps: [{ part: "cpu", required: true }, { part: "ram", required: false }] } });
    // None of them took away another's.
    expect(await settings()).toMatchObject({ gifts: { checkout: "gift" }, titles: { addons: {} }, bouquet: { maxStems: 30 }, fashion: { completeLook: true } });
  });

  it("keeps the card messages by occasion", async () => {
    const starting = await list("card-messages");
    expect(starting.length).toBeGreaterThan(3);
    const id = (await phone.save("card-messages", { name_en: "Graduation" })).body.id;
    expect((await phone.save("card-messages", { name_en: "" })).body.errors.name).toBe("Write the occasion's name.");
    await phone.save("card-messages", { name_en: "Graduation day" }, { item: id });
    const query = { parent: id };
    const [one, two] = [(await phone.save("card-message-texts", { text_en: "Well done!" }, { parent: id })).body.id, (await phone.save("card-message-texts", { text_en: "So proud of you" }, { parent: id })).body.id];
    await phone.call("POST", `${at}/card-message-texts/items/${two}/move`, { body: { step: "up", parent: id } });
    expect((await list("card-message-texts", query)).map((r) => r.title)).toEqual(["So proud of you", "Well done!"]);
    await phone.save("card-message-texts", { text_en: "Bravo!" }, { item: one, parent: id });
    expect((await act("card-message-texts", one, "hide", {}, id)).body.item.status.label).toBe("Hidden");
    expect((await remove("card-message-texts", two, query)).status).toBe(204);
    const saved = (await world.store.listGiftOccasions(phone.app.id)).find((o) => String(o.id) === id)!;
    expect(saved).toMatchObject({ names: { en: "Graduation day" }, templates: [{ id: one, texts: { en: "Bravo!" }, hidden: true }] });
    expect((await act("card-messages", id, "hide")).body.item.status.label).toBe("Hidden");
    await phone.call("POST", `${at}/card-messages/items/${id}/move`, { body: { step: "up" } });
    expect((await list("card-messages")).map((r) => r.id).indexOf(id)).toBe(starting.length - 1);
    expect((await remove("card-messages", id)).status).toBe(204);
    expect(await list("card-messages")).toHaveLength(starting.length);
  });

  it("sets how customers pay, and never sends a key back", async () => {
    expect((await settle("ways-to-pay", { bankTransferOn: true, bankTransfer: "Bank, TR00", customOn: true, customName: "Cash on delivery", customInstructions: "Pay the courier" })).body.message).toBe("Payment methods saved.");
    expect((await settings()).manualPayments).toMatchObject({ bankTransfer: "Bank, TR00", custom: { name: "Cash on delivery", instructions: "Pay the courier" } });
    expect((await list("card-gateway"))[0]).toMatchObject({ id: "gateway", status: { label: "Not connected" } });
    expect((await phone.save("card-gateway", { provider: "iyzico" }, { item: "gateway" })).body.errors).toMatchObject({ apiKey: "Paste your iyzico API key.", secretKey: "Paste your iyzico secret key." });
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("offline"); }));
    try {
      expect((await phone.save("card-gateway", { provider: "iyzico", apiKey: "sandbox-api-key-123456", secretKey: "sandbox-secret-key-654321", sandbox_iyzico: true }, { item: "gateway" })).body.message).toMatch(/^Keys saved\./);
      expect((await settings()).payment).toMatchObject({ provider: "iyzico", sandbox: true });
      const page = await item("card-gateway", "gateway");
      const form = (await phone.call("GET", `${at}/card-gateway/form`, { query: { item: "gateway" } })).body;
      for (const text of [...textsOf(page), ...textsOf(form)]) expect(text).not.toMatch(/sandbox-api-key-123456|sandbox-secret-key-654321/);
      expect(form.values).toMatchObject({ provider: "iyzico", apiKey: "", secretKey: "", sandbox_iyzico: "on" });
      expect((await act("card-gateway", "gateway", "test")).body.message).toContain("We couldn't reach iyzico just now.");
    } finally {
      vi.unstubAllGlobals();
    }
    expect((await act("card-gateway", "gateway", "remove")).body.item.status.label).toBe("Not connected");
    expect((await settings()).payment).toBeNull();
  });
});

describe("315 a shop on a platform", () => {
  it("has the parts of Delivery & offers that work with its platform", async () => {
    await shop({ connector: { kind: "shopify", domain: "x.myshopify.com" } as never });
    const ids = (await phone.call("GET", at)).body.items.map((i: { id: string }) => i.id);
    expect(ids).toEqual(expect.arrayContaining(["coupons", "flash-sales", "card-messages", "product-reviews", "app-deliveries", "checkout", "delivery-times", "delivery-areas", "gifts", "app-titles", "bouquet", "gift-addons", "checkout-payment"]));
    for (const id of ["products", "categories", "offers", "shop-settings", "card-gateway", "ways-to-pay", "spin-wheel", "size-chart"]) expect(ids).not.toContain(id);
    await settle("gift-addons", { addonProductIds: "12, 15", addonTag: "extra", addonFor: "categories", offerCategoryIds: "7" });
    expect((await settings()).addons).toEqual({ productIds: [12, 15], categoryId: null, tag: "extra", offerWith: { offerWith: "categories", categoryIds: [7], productIds: [] } });
    const made = await phone.save("flash-sales", { title: "Weekend", productIds: "12", value: "20", startsAt: "2026-10-12T09:00", endsAt: "2026-10-14T09:00", platformCode: "WEEKEND20" });
    expect(await world.store.getFlashSale(phone.app.id, Number(made.body.id))).toMatchObject({ productIds: [12], platformCode: "WEEKEND20" });
    const d = await world.store.createStoreDelivery({ appId: phone.app.id, userId: null, delivery: { date: "2026-10-20", slot: null, recipient: { name: "Sara", phone: "+201002223344", address: "Nile St 5" }, sender: null, message: "With love", anonymous: true } as never, lines: ["2 × Red roses"], buyer: { name: "Omar", phone: null, email: "omar@people.test" }, passed: true, createdAt: at_ });
    expect(textsOf(await item("app-deliveries", d.id))).toEqual(expect.arrayContaining(["Sara", "Nile St 5", "With love", "2 × Red roses", "omar@people.test", "Sent anonymously"]));
  });

  it("shows a WordPress store's payments in the app, and where its customers check out", async () => {
    await shop({ connector: null, backend: "wordpress", catalogSettings: { currency: "TRY", shippingCents: 0, freeShippingOverCents: null, payment: null, checkoutPayment: "in_app" } });
    const ids = (await phone.call("GET", at)).body.items.map((i: { id: string }) => i.id);
    expect(ids).toEqual(expect.arrayContaining(["in-app-payments", "checkout-payment", "card-gateway", "app-titles", "card-messages"]));
    for (const id of ["coupons", "flash-sales", "delivery-times", "ways-to-pay"]) expect(ids).not.toContain(id);
    expect((await settle("checkout-payment", { checkoutPayment: "in_app" })).body.message).toBe("Connect your payment gateway and pass Test connection first.");
    expect((await settle("checkout-payment", { checkoutPayment: "platform" })).status).toBe(200);
    const order = await world.store.createCatalogOrder({ appId: phone.app.id, tokenHash: "a".repeat(32), userId: null, status: "processing", lines: [{ productId: 1, name: "Red roses", quantity: 2, unitCents: 1000, imageAssetId: null, digital: false }], subtotalCents: 2000, shippingCents: 0, totalCents: 2000, currency: "TRY", customer: null, paymentId: "p1", createdAt: at_, paidAt: at_, updatedAt: at_, commissionCents: null, itemTransactionIds: null, payoutApprovedAt: null });
    await world.store.createStorePlatformOrder({ appId: phone.app.id, orderId: order.id, platform: "woocommerce", status: "needs_attention", intent: { currency: "TRY", lines: [], coupon: null, extras: {}, customerId: null, buyer: null, platform: "android" }, quote: null, platformOrderId: null, platformOrderNumber: null, problem: { code: "stock", message: "Out of stock", at: at_.toISOString() }, attempts: 1, createdAt: at_, updatedAt: at_ });
    expect((await list("in-app-payments"))[0]).toMatchObject({ waiting: true, status: { label: "Paid, needs attention" } });
    const page = await item("in-app-payments", order.id);
    expect(textsOf(page)).toEqual(expect.arrayContaining(["2 × Red roses", "Your store said: Out of stock"]));
    expect(page.actions[0].id).toBe("retry");
  });
});
