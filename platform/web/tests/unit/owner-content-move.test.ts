import { openedFile, type Phone, phoneWith, textsOf, world } from "./owner-content-kit";
import { describe, expect, it, vi } from "vitest";
import { restaurantState } from "@/lib/food/service";
import { priceOrder } from "@/lib/market/money";
import { NOW } from "./helpers";

// The dashboard's decision on a complaint reads the request's address.
vi.mock("next/headers", async (real) => ({ ...(await real<object>()), headers: async () => new Headers() }));

/** 315 Food companies and marketplaces in Yallapp Business: vendors, menus, complaints, joining, offers, statements and settings. */

const KEY_SHOWN = /^[a-z][A-Za-z]*\.[a-zA-Z_]+$/;
const ARABIC = /[\u0600-\u06ff]/;

let phone: Phone;
let at: string;
const start = async (vertical: "marketplace" | null, language: "en" | "ar" | "tr" = "en") => {
  phone = await phoneWith({ appType: "food", vertical, connector: { kind: "restaurants" }, appName: "Souk" }, language);
  at = `apps/${phone.app.id}/content`;
};
const get = async (path: string, query: Record<string, string> = {}) => phone.call("GET", `${at}/${path}`, { query });
const act = (path: string, id: string, values: Record<string, unknown> = {}) => phone.call("POST", `${at}/${path.split("/")[0]}/items/${path.split("/")[1]}/actions/${id}`, { body: { values } });
/** A page of settings, its values changed, sent back whole as the phone does. */
const settle = async (page: string, values: Record<string, unknown>) => {
  const form = (await get(`${page}/form`)).body;
  for (const name of Object.keys(values)) expect(Object.keys(form.values), page).toContain(name);
  return phone.call("PUT", `${at}/${page}`, { body: { values: { ...form.values, ...values }, rows: form.rows } });
};
const factsOf = (item: { sections: { facts: { label: string; value: string }[] }[] }) => Object.fromEntries(item.sections.flatMap((s) => s.facts.map((f) => [f.label, f.value])));

const PLACE = { name: "Grill House", phone: "+201001112222", description: "Charcoal grill", address: "12 Road 9, Maadi", details: "Ground floor", "map.lat": "29.96", "map.lng": "31.25", prepMinutes: "25", minOrder: "100", commission: "12.5" };
const OTHER = "00000000-0000-4000-8000-000000000000";

async function addPlace(values: Record<string, string> = {}, pictures = {}) {
  const area = phone.app.vertical === "marketplace" ? { area_kind: "km", area_km: "7" } : {};
  const made = await phone.save("restaurants", { ...PLACE, ...area, ...values }, { pictures });
  expect(made.status, JSON.stringify(made.body)).toBe(201);
  return made.body.id as string;
}

async function anOrder(vendorId: number, patch = {}) {
  const money = priceOrder({ items: [{ unitPrice: 12000, quantity: 1 }, { unitPrice: 3000, quantity: 2 }], deliveryFee: 2000, deliveryBy: "app", commission: { kind: "percent", value: 10 }, collectedBy: "owner" });
  const line = { imageUrl: null, unit: "item" as const, choices: [], note: null, wasUnitPrice: null, ifMissing: "remove" as const, substituteProductId: null, outcome: null, pickedQuantity: null, substitute: null };
  return world.store.createMarketOrder({
    appId: phone.app.id, vendorId, vendorName: "Grill House", vendorKind: "restaurant", userId: 7, customerName: "Mariam", customerPhone: "+201001234567", fulfilment: "delivery", deliveryBy: "app", scheduledFor: null,
    lines: [{ ...line, id: 1, productId: 1, name: "Mixed grill", quantity: 1, unitPrice: 12000, total: 12000 }, { ...line, id: 2, productId: 2, name: "Hummus", quantity: 2, unitPrice: 3000, total: 6000 }],
    money, currency: "EGP", paymentMethod: "cash", paymentStatus: "paid", paymentRef: null, couponCode: null, status: "delivered", dropoff: null, distanceKm: 2, notes: null, pickupCode: null, prepMinutes: 15, readyAt: null, rejection: null,
    shipmentId: null, rating: null, timeline: [{ status: "delivered", at: NOW.toISOString(), by: "courier" }], completedAt: NOW, lang: "en", createdAt: NOW, updatedAt: NOW, ...patch,
  });
}

const complaint = (order: { id: number; vendorId: number | null }, patch = {}) =>
  world.store.createMarketComplaint({ appId: phone.app.id, orderId: order.id, vendorId: order.vendorId, userId: 7, reason: "missing_items", text: "The hummus wasn't there", lineIds: [2], photoAssetIds: ["photo-1"], status: "open", assignee: null, sharedWithVendor: false, messages: [{ id: 1, from: "customer", text: "Where is it?", by: null, at: NOW.toISOString() }], notes: [], decision: null, answeredAt: null, createdAt: NOW, updatedAt: NOW, ...patch });

describe("315 a food company and a marketplace on the phone", () => {
  const MENU = ["restaurants", "market-offers", "club-plans", "join-forms", "vendor-statements", "market-complaints", "join-applications", "market-kind", "market-settings", "market-areas", "market-couriers", "couriers", "delivery-settings"];

  it("lists what each has, in its own words and each language", async () => {
    await start(null);
    const food = (await phone.call("GET", at)).body.items;
    expect(food.map((i: { id: string }) => i.id)).toEqual(expect.arrayContaining(MENU));
    expect(food.find((i: { id: string }) => i.id === "restaurants").label).toBe("Restaurants");
    await start("marketplace");
    const market = (await phone.call("GET", at)).body.items;
    expect(market.find((i: { id: string }) => i.id === "restaurants").label).toBe("Vendors");
    for (const lang of ["ar", "tr"] as const) {
      await start("marketplace", lang);
      const items = (await phone.call("GET", at)).body.items;
      if (lang === "ar") for (const i of items) expect(i.label).toMatch(ARABIC);
      for (const i of items as { id: string; single: boolean; can_add: boolean }[]) {
        const page = i.single || i.can_add ? (await get(`${i.id}/form`)).body : (await get(i.id)).body;
        expect(textsOf(page).filter((x) => KEY_SHOWN.test(x)), `${lang} ${i.id}`).toEqual([]);
        if (lang === "ar") for (const f of page.fields ?? []) if (!/^(Apple|Google) Pay$/.test(f.label)) expect(f.label, `${i.id} ${f.name}`).toMatch(ARABIC);
        if (!i.single) expect(textsOf((await get(i.id)).body).filter((x) => KEY_SHOWN.test(x))).toEqual([]);
      }
    }
  });

  it("adds a vendor with its pictures and area, shows it in full, changes and deletes it", async () => {
    await start("marketplace");
    const [logo, cover] = [await phone.picture(), await phone.picture()];
    const id = await addPlace({}, { logo: { added: [logo] }, cover: { added: [cover] } });
    const page = (await get(`restaurants/items/${id}`)).body;
    expect(page).toMatchObject({ title: "Grill House", can_edit: true, can_delete: true, status: { label: "Closed now" } });
    expect(page.image_urls).toHaveLength(2);
    expect(factsOf(page)).toMatchObject({ Phone: "+201001112222", Address: "12 Road 9, Maadi", "Floor or landmark": "Ground floor", "Place on the map": "29.96, 31.25", "Up to a distance from its address": "7 km", "Minutes to prepare an order": "25", "Your share of each order": "12.5%" });
    expect(page.children.map((x: { collection: string }) => x.collection)).toEqual(["menu-sections", "days-off", "restaurant-staff"]);

    const form = (await get("restaurants/form", { item: id })).body;
    expect(form.values).toMatchObject({ name: "Grill House", area_kind: "km", area_km: "7", "map.lat": "29.96", minOrder: "100.00" });
    // The logo off, the cover kept.
    expect((await phone.save("restaurants", { name: "Grill & Co", taxRate: "14", commissionFixed: "5" }, { item: id, pictures: { logo: { kept: [] } } })).status).toBe(200);
    const saved = (await world.store.getRestaurant(phone.app.id, Number(id)))!;
    expect(saved).toMatchObject({ name: "Grill & Co", taxRateBp: 1400, commissionFixed: 500, maxKm: 7, logoAssetId: null, phone: "+201001112222", minOrderCents: 10000 });
    expect(saved.coverAssetId).not.toBeNull();

    expect((await act(`restaurants/${id}`, "pause")).body.item.status.label).toBe("Paused");
    expect((await act(`restaurants/${id}`, "show")).body.item.status.label).toBe("Closed now");
    expect((await phone.call("DELETE", `${at}/restaurants/items/${id}`)).status).toBe(204);
    expect((await get(`restaurants/items/${id}`)).status).toBe(404);
  });

  it("says the dashboard's messages by their fields, in the person's language", async () => {
    await start("marketplace", "ar");
    const refused = await phone.save("restaurants", { ...PLACE, name: "", "map.lat": "", "map.lng": "", commission: "80" });
    expect(refused.status).toBe(400);
    expect(Object.keys(refused.body.errors).sort()).toEqual(["area_km", "commission", "map", "name"]);
    for (const text of textsOf(refused.body.errors)) expect(text).toMatch(ARABIC);
    // A marketplace form says it in its page's address.
    const country = await settle("market-settings", { country: "Egypt" });
    expect(country.status).toBe(409);
    expect(country.body.message).toMatch(ARABIC);
    expect((await phone.save("market-offers", { title: "عرض", value: "0" })).body.message).toBe("اكتب نسبة من 1 إلى 100.");
    expect(await world.store.listRestaurants(phone.app.id)).toEqual([]);
  });

  it("saves the week's hours and days off, and ends what the place set", async () => {
    await start(null);
    const id = await addPlace({ maxKm: "9" });
    expect((await world.store.getRestaurant(phone.app.id, Number(id)))!.maxKm).toBe(9);
    const week = Object.fromEntries(["mon", "tue", "wed", "thu", "fri", "sat", "sun"].flatMap((d) => [[`${d}-opens`, "00:00"], [`${d}-closes`, "23:59"]]));
    const saved = await act(`restaurants/${id}`, "hours", { ...week, "fri-closes": "12:00", "fri-opens2": "14:00", "fri-closes2": "02:00" });
    expect(saved.body.item.status.label).toBe("Open now");
    expect(factsOf(saved.body.item).Friday).toBe("00:00 – 12:00 · 14:00 – 02:00");
    expect(saved.body.item.actions.find((a: { id: string }) => a.id === "hours").values["fri-opens2"]).toBe("14:00");
    const wrong = await act(`restaurants/${id}`, "hours", { "mon-opens": "10:00" });
    expect(wrong.body.errors["mon-opens"]).toMatch(/^Enter when it opens/);

    // The action reads the clock: a day off in the coming weeks.
    const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
    const off = await phone.save("days-off", { from: day(20), to: day(22) }, { parent: id });
    expect(off.body.id).toBe(`${id}_${day(20)}_${day(22)}`);
    expect((await get("days-off", { parent: id })).body.items).toHaveLength(1);
    expect((await get(`days-off/items/${off.body.id}`)).body).toMatchObject({ can_edit: false, can_delete: true });
    expect((await phone.save("days-off", { from: "" }, { parent: id })).body.errors.from).toBe("Enter the dates like 2026-12-31.");
    expect((await phone.call("DELETE", `${at}/days-off/items/${off.body.id}`)).status).toBe(204);
    expect((await world.store.getRestaurant(phone.app.id, Number(id)))!.closedDates).toBeNull();

    const r = (await world.store.getRestaurant(phone.app.id, Number(id)))!;
    await world.store.updateRestaurant(phone.app.id, r.id, { busyUntil: new Date(NOW.getTime() + 3_600_000), delay: { minutes: 20, reason: "weather", note: null, until: null, setAt: NOW }, vendorEdit: { at: NOW, by: "Sara", fields: ["prep_minutes"], previous: { hours: r.hours, closedDates: [], prepMinutes: 40 } } }, NOW);
    const page = (await get(`restaurants/items/${id}`)).body;
    expect(restaurantState((await world.store.getRestaurant(phone.app.id, r.id))!, "Africa/Cairo", NOW).busy).toBe(true);
    expect(textsOf(page)).toEqual(expect.arrayContaining(["Preparation time: 25 min (was 40 min)"]));
    expect(textsOf(page).join("\n")).toContain("Running about 20 min late: the weather");
    expect(page.actions.map((a: { id: string }) => a.id)).toEqual(["undo_change", "keep_change", "reopen", "end_delay", "hours", "pause"]);
    await act(`restaurants/${id}`, "undo_change");
    await act(`restaurants/${id}`, "reopen");
    await act(`restaurants/${id}`, "end_delay");
    expect(await world.store.getRestaurant(phone.app.id, r.id)).toMatchObject({ prepMinutes: 40, busyUntil: null, delay: null, vendorEdit: null });
  });

  it("builds a menu: sections, dishes with options and a picture, their order, sold out and back", async () => {
    await start(null);
    const id = await addPlace();
    const mains = (await phone.save("menu-sections", { name: "Mains" }, { parent: id })).body.id;
    const drinks = (await phone.save("menu-sections", { name: "Drinks" }, { parent: id })).body.id;
    expect(mains).toMatch(new RegExp(`^${id}-\\d+$`));
    expect((await phone.save("menu-sections", { name: "" }, { parent: id })).body.errors.name).toMatch(/^Name the section/);
    expect((await phone.save("menu-sections", { name: "Grills" }, { item: mains })).status).toBe(200);
    await phone.call("POST", `${at}/menu-sections/items/${drinks}/move`, { body: { step: "up" } });
    expect((await get("menu-sections", { parent: id })).body.items.map((i: { title: string }) => i.title)).toEqual(["Drinks", "Grills"]);

    const photo = await phone.picture();
    const choices = [
      { group: "Size", min: "1", max: "1", choices: "Regular\nLarge +15" },
      { group: "Extras", min: "", max: "2", choices: "Onions +7,50, Hot sauce\nCheese +12,5 (sold out)" },
    ];
    const made = await phone.save("menu-dishes", { name: "Kofta", price: "120", description: "With bread", popular: true }, { parent: mains, rows: { choices }, pictures: { image: { added: [photo] } } });
    expect(made.status, JSON.stringify(made.body)).toBe(201);
    const second = (await phone.save("menu-dishes", { name: "Shish", price: "150" }, { parent: mains })).body.id;
    const dish = (await get(`menu-dishes/items/${made.body.id}`)).body;
    expect(dish).toMatchObject({ title: "Kofta", status: { label: "Available" } });
    expect(dish.image_urls).toHaveLength(1);
    const size = dish.sections.find((s: { title: string }) => s.title === "Size · choose 1 to 1");
    expect(size.lines).toMatchObject([{ title: "Regular", amount: null }, { title: "Large", amount: expect.stringContaining("15") }]);
    const extras = (await world.store.getRestaurantMenu(phone.app.id, Number(id)))!.sections[1]!.dishes[0]!.choiceGroups[1]!;
    expect(extras).toMatchObject({ name: "Extras", min: 0, max: 2 });
    expect(extras.choices.at(-1)).toMatchObject({ name: "Cheese", extraCents: 1250, available: false });

    // Its options come back as rows, and stay with their IDs when only the price changes.
    const form = (await get("menu-dishes/form", { item: made.body.id })).body;
    expect(form.rows.choices[0]).toMatchObject({ group: "Size", choices: "Regular\nLarge +15.00" });
    expect((await phone.save("menu-dishes", { price: "125" }, { item: made.body.id })).status).toBe(200);
    const after = (await world.store.getRestaurantMenu(phone.app.id, Number(id)))!.sections[1]!.dishes[0]!;
    expect(after).toMatchObject({ priceCents: 12500, popular: true, description: "With bread" });
    expect(after.imageAssetId).not.toBeNull();
    expect(after.choiceGroups[1]).toEqual(extras);
    const wrong = await phone.save("menu-dishes", {}, { item: made.body.id, rows: { choices: [{ group: "Size", min: "3", max: "1", choices: "One\nTwo" }] } });
    expect(wrong.body.errors.choices).toMatch(/^Size: choose how many/);

    expect((await act(`menu-dishes/${made.body.id}`, "sold_out")).body.item.status.label).toBe("Sold out");
    expect((await act(`menu-dishes/${made.body.id}`, "available")).body.item.status.label).toBe("Available");
    await phone.call("POST", `${at}/menu-dishes/items/${second}/move`, { body: { step: "up" }, query: { parent: mains } });
    expect((await get("menu-dishes", { parent: mains })).body.items.map((i: { title: string }) => i.title)).toEqual(["Shish", "Kofta"]);
    expect((await get(`menu-sections/items/${mains}`)).body.children[0]).toMatchObject({ collection: "menu-dishes", count: 2 });
    expect((await phone.call("DELETE", `${at}/menu-dishes/items/${second}`)).status).toBe(204);
    expect((await phone.call("DELETE", `${at}/menu-sections/items/${mains}`)).status).toBe(204);
    expect((await get("menu-sections", { parent: id })).body.items).toHaveLength(1);
    expect((await get(`menu-dishes/items/${made.body.id}`)).status).toBe(404);
  });

  it("keeps the options of an Arabic menu, with its own sold-out mark", async () => {
    await start(null, "ar");
    const id = await addPlace();
    const section = (await phone.save("menu-sections", { name: "مشويات" }, { parent: id })).body.id;
    const made = await phone.save("menu-dishes", { name: "كفتة", price: "١٢٠" }, { parent: section, rows: { choices: [{ group: "الحجم", min: "1", max: "1", choices: "عادي\nكبير +١٥٫٥ (نفد)" }] } });
    expect(made.status, JSON.stringify(made.body)).toBe(201);
    const dish = (await world.store.getRestaurantMenu(phone.app.id, Number(id)))!.sections[0]!.dishes[0]!;
    expect(dish.choiceGroups[0]!.choices[1]).toMatchObject({ name: "كبير", extraCents: 1550, available: false });
    expect((await get("menu-dishes/form", { item: made.body.id })).body.rows.choices[0].choices).toBe("عادي\nكبير +15.50 (نفد)");
  });

  it("has the people who take a vendor's orders, and a shop's own products to read", async () => {
    await start("marketplace");
    const id = await addPlace();
    const made = await phone.save("restaurant-staff", { name: "Sara", phone: "+201005556666" }, { parent: id });
    expect(made.status).toBe(201);
    expect(factsOf((await get(`restaurant-staff/items/${made.body.id}`)).body)).toMatchObject({ "Mobile number": "+201005556666", Role: "Manager" });
    expect((await phone.save("restaurant-staff", { name: "Again", phone: "+201005556666" }, { parent: id })).body.errors.phone).toMatch(/already works/);
    expect((await act(`restaurant-staff/${made.body.id}`, "pause")).body.item.status.label).toBe("Paused");
    expect((await phone.call("DELETE", `${at}/restaurant-staff/items/${made.body.id}`)).status).toBe(204);
    expect(await world.store.listRestaurantStaff(phone.app.id)).toEqual([]);

    await world.store.updateRestaurant(phone.app.id, Number(id), { kind: "grocery", delivery: { by: "vendor", feeKind: "per_km", fee: 1000, perKm: 200, freeOver: null, minItems: 2, maxItems: null, pickup: true, scheduling: false } }, NOW);
    const fruit = (await world.store.saveMarketDepartment({ id: null, appId: phone.app.id, vendorId: Number(id), name: "Fruit", imageAssetId: null, position: 1 }))!;
    const apple = await world.store.createMarketProduct({ appId: phone.app.id, vendorId: Number(id), departmentId: fruit.id, aisleId: null, name: "Red apples", description: "From Lebanon", brand: "Bekaa", sku: "APL-1", barcode: "622", imageAssetId: null, imageUrl: null, price: 4500, wasPrice: 5000, unit: "kg", step: 0.25, maxQuantity: 5, stock: 40, inStock: true, tags: ["fresh"], position: 1 }, NOW);
    if (!apple.ok) throw new Error();
    const vendor = (await get(`restaurants/items/${id}`)).body;
    expect(vendor.children[0]).toMatchObject({ collection: "vendor-products", count: 1 });
    expect(factsOf(vendor)["Fewest items"]).toBe("2");
    const list = (await get("vendor-products", { parent: id, q: "apple" })).body;
    expect(list).toMatchObject({ total: 1, add_label: null });
    const product = (await get(`vendor-products/items/${apple.product.id}`)).body;
    expect(product).toMatchObject({ can_edit: false, can_delete: false });
    expect(factsOf(product)).toMatchObject({ Department: "Fruit", Brand: "Bekaa", "Code (SKU)": "APL-1", Barcode: "622", "Left in stock": "40", "Sold in steps of": "0.25 kg" });
  });

  it("answers and decides a complaint with everything the queue has", async () => {
    await start("marketplace");
    const id = Number(await addPlace());
    const order = await anOrder(id);
    const x = await complaint(order);
    const list = (await get("market-complaints", { filter: "open" })).body;
    expect(list.items[0]).toMatchObject({ waiting: true, title: expect.stringContaining("Missing items"), subtitle: expect.stringContaining("Mariam") });
    expect((await get("market-complaints", { filter: "mine" })).body.items).toEqual([]);
    const page = (await get(`market-complaints/items/${x.id}`)).body;
    expect(page.image_urls).toHaveLength(1);
    expect(textsOf(page)).toEqual(expect.arrayContaining(["The hummus wasn't there", "2 × Hummus", "Where is it?", "Mariam", "Grill House"]));
    await act(`market-complaints/${x.id}`, "take");
    expect((await get("market-complaints", { filter: "mine" })).body.items).toHaveLength(1);
    await act(`market-complaints/${x.id}`, "note", { text: "Courier was late" });
    await act(`market-complaints/${x.id}`, "ready_reply", { text: "Could you send a photo of the items, so we can sort this out quickly?" });
    await act(`market-complaints/${x.id}`, "status", { status: "in_review" });
    await act(`market-complaints/${x.id}`, "share");
    const now = (await world.store.getMarketComplaint(phone.app.id, x.id))!;
    expect(now).toMatchObject({ status: "in_review", assignee: "leyla@shop.test", sharedWithVendor: true, notes: [{ text: "Courier was late" }] });
    expect(now.messages.at(-1)!.text).toMatch(/^Could you send a photo/);
    const refused = await act(`market-complaints/${x.id}`, "decide", { outcome: "no_refund" });
    expect(refused).toMatchObject({ status: 409, body: { message: "Tell the customer why." } });
    const decided = await act(`market-complaints/${x.id}`, "decide", { outcome: "partial_refund", amount: "30", to: "wallet", funder: "vendor", reason: "Sorry", share: true });
    expect(decided.body.item.status.label).toBe("Resolved");
    expect((await world.store.getMarketComplaint(phone.app.id, x.id))!.decision).toMatchObject({ outcome: "partial_refund", amount: 3000, to: "wallet", funder: "vendor", reason: "Sorry" });
    expect(factsOf(decided.body.item)["What the customer reads"]).toBe("Sorry");
    expect(decided.body.item.actions.map((a: { id: string }) => a.id)).not.toContain("decide");
  });

  it("makes a joining form with its questions, and answers an application with its papers", async () => {
    await start("marketplace");
    const id = (await phone.save("join-forms", { title: "Join Souk" })).body.id;
    expect((await phone.save("join-forms", { open: true }, { item: id })).body.message).toBe("Add at least one question before opening the form.");
    const q = async (values: Record<string, unknown>) => (await phone.save("join-questions", values, { parent: id })).body.id as string;
    const owner = await q({ label: "اسم المدير", kind: "text", required: true });
    const licence = await q({ label: "Licence", kind: "file" });
    const cuisine = await q({ label: "Cuisine", kind: "list", options: "Grill\nPizza" });
    expect((await phone.save("join-questions", { label: "Bad", kind: "list", options: "One" }, { parent: id })).body.message).toBe("A list needs at least two choices.");
    await phone.call("POST", `${at}/join-questions/items/${cuisine}/move`, { body: { step: "up" } });
    expect((await phone.save("join-questions", { label: "Your cuisine" }, { item: cuisine })).status).toBe(200);
    const saved = () => world.store.getMarketApplicationForm(phone.app.id, Number(id));
    expect((await saved())!.fields.map((f) => f.label)).toEqual(["اسم المدير", "Your cuisine", "Licence"]);
    expect((await get(`join-questions/items/${owner}`)).body.title).toBe("اسم المدير");
    expect((await phone.save("join-forms", { intro: "Welcome", kind_shop: false, open: true }, { item: id })).status).toBe(200);
    expect(await saved()).toMatchObject({ intro: "Welcome", kinds: ["restaurant", "grocery"], open: true });
    const page = (await get(`join-forms/items/${id}`)).body;
    expect(page.link).toContain("/join/");
    expect((await act(`join-forms/${id}`, "new_link")).body.item.link).not.toBe(page.link);

    const fields = (await saved())!.fields;
    const answers = { [fields[0]!.key]: "Omar", [fields[1]!.key]: "Grill", [fields[2]!.key]: "paper-1" };
    const apply = (businessName: string) => world.store.createMarketApplication({ appId: phone.app.id, formId: Number(id), status: "new", businessName, kind: "restaurant", email: "omar@grill.test", answers, fileAssetIds: ["paper-1"], message: null, vendorId: null, decidedBy: null, decidedAt: null, createdAt: NOW, updatedAt: NOW });
    await world.store.createAsset({ id: "paper-1", clientId: phone.client.id, kind: "driver_document", blobKey: "papers/1", contentType: "application/pdf", size: 6, createdAt: NOW });
    world.blobs.set("papers/1", { data: Buffer.from("%PDF-1"), contentType: "application/pdf" });
    const [a, b] = [await apply("Omar Grill"), await apply("Second")];
    expect((await get("join-applications", { filter: "waiting" })).body.items).toHaveLength(2);
    const app = (await get(`join-applications/items/${a.id}`)).body;
    expect(factsOf(app)).toMatchObject({ "اسم المدير": "Omar", "Your cuisine": "Grill", Licence: "Licence.pdf" });
    expect(await openedFile(phone, `join-applications/items/${a.id}/files/paper0`)).toMatchObject({ status: 200, name: "Licence.pdf", type: "application/pdf", text: "%PDF-1" });
    expect((await openedFile(phone, `join-applications/items/${a.id}/files/paper1`)).status).toBe(404);
    expect((await act(`join-applications/${a.id}`, "accept", { area_kind: "km", area_km: "" })).status).toBe(409);
    const accepted = await act(`join-applications/${a.id}`, "accept", { area_kind: "km", area_km: "6" });
    expect(accepted.body.item).toMatchObject({ status: { label: "Accepted" }, actions: [] });
    const vendor = (await world.store.getRestaurant(phone.app.id, (await world.store.getMarketApplication(phone.app.id, a.id))!.vendorId!))!;
    expect(vendor).toMatchObject({ name: "Omar Grill", maxKm: 6 });
    expect((await act(`join-applications/${b.id}`, "more_info", { message: "Send the licence" })).body.item.status.label).toBe("Asked for more");
    expect((await act(`join-applications/${b.id}`, "rejected")).body.item.status.label).toBe("Turned down");
    expect((await phone.call("DELETE", `${at}/join-questions/items/${licence}`)).status).toBe(204);
    expect((await saved())!.fields).toHaveLength(2);
  });

  it("has offers and the club's plans", async () => {
    await start("marketplace");
    const id = Number(await addPlace());
    const made = await phone.save("market-offers", { title: "Welcome", code: "hello", kind: "percent", value: "20", max_discount: "50", min_order: "100", uses_limit: "10", ends: "2027-01-31", first_order: true });
    expect(made.status, JSON.stringify(made.body)).toBe(201);
    expect(await world.store.getMarketCoupon(phone.app.id, Number(made.body.id))).toMatchObject({ code: "HELLO", value: 20, maxDiscount: 5000, firstOrderOnly: true, usesLimit: 10 });
    const page = (await get(`market-offers/items/${made.body.id}`)).body;
    expect(factsOf(page)).toMatchObject({ Code: "HELLO", "Uses in all": "0 / 10", "First order only": "Yes", "Who bears it": "You" });
    expect(page.can_edit).toBe(false);
    expect((await phone.save("market-offers", { title: "Twice", code: "HELLO", value: "5" })).body.message).toBe("That code is in use already. Choose another.");
    expect((await act(`market-offers/${made.body.id}`, "pause")).body.item.status.label).toBe("Paused");
    const own = (await world.store.createMarketCoupon({ appId: phone.app.id, code: "GRILL", title: "Grill's own", kind: "amount", value: 1500, maxDiscount: null, minOrder: 0, currency: "EGP", paidBy: "vendor", firstOrderOnly: false, vendorIds: [id], vendorKinds: [], departmentIds: [], createdByVendorId: id, usesLimit: null, perUserLimit: null, startsAt: null, endsAt: null, active: true, createdAt: NOW, updatedAt: NOW }))!;
    expect((await act(`market-offers/${own.id}`, "forbid")).body.item.status.label).toBe("Paused by you");
    expect((await act(`market-offers/${own.id}`, "allow")).body.item.status.label).toBe("On");
    expect((await phone.call("DELETE", `${at}/market-offers/items/${made.body.id}`)).status).toBe(204);
    expect(await world.store.listMarketCoupons(phone.app.id)).toHaveLength(1);

    const plan = await phone.save("club-plans", { name: "Souk+", price: "99", benefit: "percent", delivery_percent: "50", perks: "Early offers\nSupport first" });
    const shown = (await get(`club-plans/items/${plan.body.id}`)).body;
    expect(shown.sections.at(-1).lines).toHaveLength(2);
    expect((await act(`club-plans/${plan.body.id}`, "pause")).body.item.status.label).toBe("Paused");
    expect(await world.store.getMarketClubPlan(phone.app.id, Number(plan.body.id))).toMatchObject({ price: 9900, deliveryDiscountPercent: 50, active: false });
  });

  it("reads each vendor's month in full, and all of them together", async () => {
    await start("marketplace");
    const id = Number(await addPlace());
    await anOrder(id);
    const list = (await get("vendor-statements")).body;
    expect(list.items.map((i: { id: string }) => i.id)).toEqual(["all-2026-10", `${id}-2026-10`]);
    expect(list.filters).toHaveLength(12);
    const one = (await get(`vendor-statements/items/${id}-2026-10`)).body;
    expect(factsOf(one)).toMatchObject({ Orders: "1", "Paid by customers": expect.stringContaining("200.00") });
    expect(one.sections.find((s: { title: string }) => s.title === "Orders").lines).toHaveLength(1);
    expect(one).toMatchObject({ can_edit: false, can_delete: false, actions: [] });
    expect((await get("vendor-statements", { filter: "2026-09" })).body.items[1].meta[0]).toBe("Orders: 0");
    expect((await get(`vendor-statements/items/${id}-2026-13`)).status).toBe(404);
  });

  it("saves each page of the marketplace's settings", async () => {
    await start(null);
    expect((await settle("market-kind", { marketplace: true })).status).toBe(200);
    expect((await world.store.getAppById(phone.app.id))!.vertical).toBe("marketplace");
    expect((await settle("market-settings", { country: "tr", currency: "TRY", tax_rate: "10", scheduling: true, days_ahead: "5", vendor_coupon_max: "30", club: false })).status).toBe(200);
    const area = await phone.save("market-areas", { area_name: "Maadi", "area_map.lat": "29.96", "area_map.lng": "31.25", area_radius: "4" });
    expect(area.status).toBe(201);
    expect((await settle("market-couriers", { customer_fee: "percent", percent: "12", vendor_charge: "fixed", vendor_charge_value: "15" })).status).toBe(200);
    const saved = (await world.store.getDeliverySettings(phone.app.id))!;
    expect(saved.marketApp).toMatchObject({ country: "TR", currency: "TRY", tax: { ratePercent: 10 }, scheduling: { enabled: true, daysAhead: 5 }, club: false, vendorCoupons: { maxPercent: 30 }, serviceAreas: [{ name: "Maadi", lat: 29.96, km: 4 }] });
    expect(saved.market).toMatchObject({ customerFee: "percent", percent: 12, vendorCharge: "fixed", vendorChargeValue: 1500 });
    // A vendor can now deliver by area.
    const id = await phone.save("restaurants", { ...PLACE, area_kind: "areas", [`area-${area.body.id}`]: true });
    expect((await world.store.getRestaurant(phone.app.id, Number(id.body.id)))!).toMatchObject({ maxKm: null, deliveryAreas: [area.body.id] });
    expect((await phone.call("DELETE", `${at}/market-areas/items/${area.body.id}`)).status).toBe(204);
    expect((await world.store.getDeliverySettings(phone.app.id))!.marketApp!.serviceAreas).toEqual([]);
  });

  it("removes the samples, and answers only for its own app", async () => {
    await start("marketplace");
    const id = Number(await addPlace());
    await world.store.updateRestaurant(phone.app.id, id, { sample: true }, NOW);
    expect((await act(`restaurants/${id}`, "remove_samples")).body.item).toBeNull();
    expect(await world.store.listRestaurants(phone.app.id)).toEqual([]);

    const r = (await world.store.createRestaurant({ appId: OTHER, name: "Theirs", description: null, logoAssetId: null, coverAssetId: null, cuisines: [], address: { address: "Far", details: null, lat: 1, lng: 1 }, phone: null, hours: [], prepMinutes: 15, minOrderCents: 0, maxKm: 5, commissionBp: 0, active: true, position: 0 }, { sections: [{ id: 1, name: "S", dishes: [] }], nextId: 2 }, NOW)).id;
    const theirs = await anOrder(r, { appId: OTHER });
    const x = await complaint(theirs, { appId: OTHER });
    const staff = await world.store.createRestaurantStaff({ appId: OTHER, restaurantId: r, name: "X", phone: "+201001110000", email: null, active: true }, NOW);
    if (!staff.ok) throw new Error();
    for (const path of [`restaurants/items/${r}`, `menu-sections/items/${r}-1`, `menu-dishes/items/${r}-1-1`, `restaurant-staff/items/${staff.staff.id}`, `market-complaints/items/${x.id}`, `vendor-statements/items/${r}-2026-10`, "join-forms/items/1", "join-applications/items/1", "market-offers/items/1", "club-plans/items/1", "drivers/items/1"]) expect((await get(path)).status, path).toBe(404);
    expect((await get("menu-sections", { parent: String(r) })).body.items).toEqual([]);
    expect((await phone.save("menu-sections", { name: "Mine" }, { parent: String(r) })).status).toBe(404);
  });
});
