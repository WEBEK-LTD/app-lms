import { openedFile, type Phone, phoneWith, textsOf, uploadedFile, world } from "./owner-content-kit";
import { describe, expect, it } from "vitest";
import { deliverySettingsOf } from "@/lib/delivery/settings";
import { ridesSettingsOf } from "@/lib/rides/settings";
import { taxiSettingsOf } from "@/lib/taxi/settings";
import type { App } from "@/lib/data/types";
import { NOW } from "./helpers";

/** 315 Delivery, ride and taxi companies in Yallapp Business: services, couriers, drivers, vehicle types, settings and statements. */

const KEY_SHOWN = /^[a-z][A-Za-z]*\.[a-zA-Z_]+$/;
const ARABIC = /[\u0600-\u06ff]/;
const OTHER = "00000000-0000-4000-8000-000000000000";

let phone: Phone;
let at: string;
const start = async (app: Pick<App, "appType" | "connector"> & Partial<App>, language: "en" | "ar" | "tr" = "en") => {
  phone = await phoneWith({ appName: "Swift", ...app }, language);
  at = `apps/${phone.app.id}/content`;
};
const DELIVERY = { appType: "delivery", connector: { kind: "deliveries" } } as const;
const RIDES = { appType: "rides", connector: { kind: "rides" } } as const;
const TAXI = { ...RIDES, vertical: "taxi" } as const;

const get = async (path: string, query: Record<string, string> = {}) => phone.call("GET", `${at}/${path}`, { query });
const act = (path: string, id: string, values: Record<string, unknown> = {}) => phone.call("POST", `${at}/${path.split("/")[0]}/items/${path.split("/")[1]}/actions/${id}`, { body: { values } });
const factsOf = (item: { sections: { facts: { label: string; value: string }[] }[] }) => Object.fromEntries(item.sections.flatMap((s) => s.facts.map((f) => [f.label, f.value])));
const settle = async (page: string, values: Record<string, unknown>, rows: Record<string, unknown[]> = {}) => {
  const form = (await get(`${page}/form`)).body;
  for (const name of Object.keys(values)) expect(Object.keys(form.values), page).toContain(name);
  return phone.call("PUT", `${at}/${page}`, { body: { values: { ...form.values, ...values }, rows: { ...form.rows, ...rows }, pictures: Object.fromEntries(Object.entries(form.pictures as Record<string, { id: string }[]>).map(([name, list]) => [name, { kept: list.map((p) => p.id), added: [] }])) } });
};
const settings = async () => deliverySettingsOf(await world.store.getDeliverySettings(phone.app.id));

describe("315 every page in each language", () => {
  it.each([
    ["delivery", DELIVERY, ["delivery-services", "couriers", "delivery-settings", "card-gateway"]],
    ["rides", RIDES, ["drivers", "vehicle-types", "ride-statements", "ride-settings", "maps-live"]],
    ["taxi", TAXI, ["drivers", "vehicle-types", "ride-statements", "ride-settings", "maps-live"]],
  ] as const)("%s", async (_name, app, ids) => {
    for (const lang of ["en", "ar", "tr"] as const) {
      await start(app, lang);
      const items = (await phone.call("GET", at)).body.items as { id: string; label: string; single: boolean; can_add: boolean }[];
      expect(items.map((i) => i.id)).toEqual(expect.arrayContaining([...ids]));
      for (const id of ids) {
        const i = items.find((x) => x.id === id)!;
        if (lang === "ar") expect(i.label).toMatch(ARABIC);
        const pages = [i.single ? null : await get(id), i.single || i.can_add ? await get(`${id}/form`) : null, id === "maps-live" ? await get("maps-live/form", { item: "map" }) : null, id === "maps-live" ? await get("maps-live/items/live") : null];
        for (const page of pages) {
          if (!page) continue;
          expect(page.status).toBe(200);
          expect(textsOf(page.body).filter((x) => KEY_SHOWN.test(x)), `${lang} ${id}`).toEqual([]);
          if (lang === "ar") for (const f of page.body.fields ?? []) expect(textsOf([f.label, (f.fields ?? []).map((x: { label: string }) => x.label)]).filter((x) => !ARABIC.test(x)), `${id} ${f.name}`).toEqual([]);
        }
      }
    }
  });
});

describe("315 a delivery company", () => {
  it("has its services with their pictures and order", async () => {
    await start(DELIVERY);
    const made = await phone.save("delivery-services", { name: "Express", extra: "25", eta: "Within 2 hours", description: "By motorbike" }, { pictures: { image: { added: [await phone.picture()] } } });
    expect(made.status).toBe(201);
    const second = (await phone.save("delivery-services", { name: "Documents" })).body.id;
    const page = (await get(`delivery-services/items/${made.body.id}`)).body;
    expect(page).toMatchObject({ title: "Express", subtitle: "Within 2 hours", image_urls: [expect.any(String)] });
    expect(page.sections[0].text).toBe("By motorbike");
    await phone.call("POST", `${at}/delivery-services/items/${second}/move`, { body: { step: "up" } });
    expect((await get("delivery-services")).body.items.map((i: { title: string }) => i.title)).toEqual(["Documents", "Express"]);
    expect((await phone.save("delivery-services", { active: false }, { item: made.body.id, pictures: { image: { kept: [] } } })).status).toBe(200);
    expect(await world.store.getDeliveryService(phone.app.id, Number(made.body.id))).toMatchObject({ extraCents: 2500, active: false, imageAssetId: null, eta: "Within 2 hours" });
    expect((await phone.save("delivery-services", { name: "" })).body.errors.name).toBe("Name the service, like Same-day or Documents.");
    expect((await phone.call("DELETE", `${at}/delivery-services/items/${second}`)).status).toBe(204);
    expect(await world.store.listDeliveryServices(phone.app.id)).toHaveLength(1);
  });

  it("has its couriers in full: on duty, where they are, their jobs, paused", async () => {
    await start(DELIVERY);
    const id = (await phone.save("couriers", { name: "Hassan", phone: "+201001112222", vehicle: "Motorbike" })).body.id;
    await world.store.updateCourier(phone.app.id, Number(id), { email: "hassan@swift.test", onDuty: true, lat: 30.05, lng: 31.24, locatedAt: NOW }, NOW);
    const place = { address: "Dokki", details: null, lat: null, lng: null };
    await world.store.createShipment({ appId: phone.app.id, userId: null, senderName: "Mona", senderPhone: null, serviceId: null, serviceName: null, pickup: place, dropoff: { ...place, address: "Maadi" }, zoneId: null, zoneName: null, distanceKm: null, packageSize: "small", packageDescription: null, recipientName: "Ali", recipientPhone: "+201009998888", notes: null, priceCents: 4500, currency: "EGP", paymentMethod: "cash", paymentStatus: "unpaid", orderId: null, status: "assigned", courierId: Number(id), courierName: "Hassan", timeline: [], lang: null } as never);
    const list = (await get("couriers", { filter: "on" })).body;
    expect(list.items[0]).toMatchObject({ title: "Hassan", status: { label: "On duty" }, meta: ["1 job now"] });
    const page = (await get(`couriers/items/${id}`)).body;
    expect(factsOf(page)).toMatchObject({ "Mobile number": "+201001112222", Vehicle: "Motorbike", "Place on the map": "30.05, 31.24" });
    expect(page.sections.find((s: { title: string }) => s.title === "Jobs now").lines[0]).toMatchObject({ detail: "Dokki → Maadi" });
    // Their other way to be reached isn't lost by a form that doesn't ask for it.
    expect((await phone.save("couriers", { vehicle: "Van" }, { item: id })).status).toBe(200);
    expect(await world.store.getCourier(phone.app.id, Number(id))).toMatchObject({ vehicle: "Van", phone: "+201001112222", email: "hassan@swift.test" });
    expect((await phone.save("couriers", { name: "Twin", phone: "+201001112222" })).body.errors.phone).toBe("You already have a courier with this number or email.");
    expect((await act(`couriers/${id}`, "pause")).body.item.status.label).toBe("Paused");
    expect((await act(`couriers/${id}`, "resume")).body.item.status.label).toBe("Off duty");
    expect((await phone.call("DELETE", `${at}/couriers/items/${id}`)).status).toBe(204);
  });

  it("saves its prices, areas, tracking and where couriers work", async () => {
    await start(DELIVERY);
    const saved = await settle("delivery-settings", { currency: "EGP", pricing: "zone", cash: true, tracking: "live", assignment: "open", couriersWork: "yallapp_courier", courierPay: "percent", courierPayPercent: "60" }, { zones: [{ name: "Maadi", price: "45" }, { name: "Nasr City,", price: "52,50" }, { name: "", price: "" }] });
    expect(saved.body).toMatchObject({ message: "Saved. The app shows it the next time it opens." });
    expect(await settings()).toMatchObject({ currency: "EGP", pricing: "zone", tracking: "live", assignment: "open", courierApp: "yallapp_courier", courierPay: { kind: "percent", percent: 60 }, zones: [{ name: "Maadi", cents: 4500 }, { name: "Nasr City", cents: 5250 }] });
    const ids = (await settings()).zones.map((z) => z.id);
    const again = await settle("delivery-settings", { cash: true });
    expect(again.status).toBe(200);
    expect((await settings()).zones.map((z) => z.id)).toEqual(ids);
    const refused = await settle("delivery-settings", { cash: false, card: false }, { zones: [{ name: "Maadi", price: "a lot" }] });
    expect(refused.body.errors).toMatchObject({ cash: "Choose at least one way to pay.", zones: expect.stringMatching(/^Write each area/) });
  });

  it("takes cards into the company's own account, only for its owner", async () => {
    await start(DELIVERY);
    await settle("delivery-settings", { currency: "EGP", pricing: "fixed", fixed: "30", cash: true });
    const page = (await get("card-gateway/items/gateway")).body;
    expect(page.sections[0].text).toMatch(/^Shipments paid by card/);
    expect(page.actions).toEqual([]);
    expect((await phone.save("card-gateway", { provider: "kashier" }, { item: "gateway" })).status).toBe(400);
    await start(RIDES);
    expect((await get("card-gateway/items/gateway")).body.sections[0].text).toMatch(/^Card fares go to your own/);
  });

  it("has a food company's own part: cuisines, the courier's moment, the time zone", async () => {
    await start({ appType: "food", connector: { kind: "restaurants" } });
    expect((await get("delivery-services")).status).toBe(404);
    expect((await settle("delivery-settings", { pricing: "fixed", fixed: "30", cash: true, cuisines: "Grill\nDesserts", foodCourierJob: "ready", timezone: "Asia/Riyadh" })).status).toBe(200);
    expect(await settings()).toMatchObject({ fixedCents: 3000, cuisines: [{ name: "Grill" }, { name: "Desserts" }], foodCourierJob: "ready", timezone: "Asia/Riyadh" });
  });
});

describe("315 a ride company", () => {
  it("has its vehicle types with their fares and pictures", async () => {
    await start(RIDES);
    const made = await phone.save("vehicle-types", { name: "Comfort", seats: "4", icon: "electric_car", base: "10", perKm: "6.5", perMinute: "1", min: "25", waitPerMinute: "2" }, { pictures: { image: { added: [await phone.picture()] } } });
    expect(made.status, JSON.stringify(made.body)).toBe(201);
    const page = (await get(`vehicle-types/items/${made.body.id}`)).body;
    expect(page).toMatchObject({ title: "Comfort", status: { label: "Shown in the app" } });
    expect(factsOf(page)).toMatchObject({ Seats: "4", Icon: "Electric car", "Per km": expect.stringContaining("6.50"), "Waiting, per minute": expect.stringContaining("2") });
    expect((await phone.save("vehicle-types", { seats: "3", active: false }, { item: made.body.id })).status).toBe(200);
    expect(await world.store.getVehicleType(phone.app.id, Number(made.body.id))).toMatchObject({ seats: 3, active: false, perKmCents: 650, icon: "electric_car", imageAssetId: expect.any(String) });
    expect((await phone.save("vehicle-types", { name: "Free" })).body.errors.base).toMatch(/^Enter the fares/);
    await world.store.updateVehicleType(phone.app.id, Number(made.body.id), { sample: true }, NOW);
    expect((await act(`vehicle-types/${made.body.id}`, "remove_samples")).body.item).toBeNull();
  });

  it("has its drivers with their car, photo, papers and state", async () => {
    await start(RIDES);
    const type = (await phone.save("vehicle-types", { name: "Economy", base: "10" })).body.id;
    const made = await phone.save("drivers", { name: "Karim", phone: "+201001112222", vehicleTypeId: type, carModel: "Kia Rio", carColor: "White", plate: "ABC 123", share: "15", documentLabel: "Driving licence" }, { pictures: { photo: { added: [await phone.picture()] }, document: { added: [await phone.picture()] } } });
    expect(made.status, JSON.stringify(made.body)).toBe(201);
    const id = made.body.id;
    const paper = (await world.store.getCourier(phone.app.id, Number(id)))!.driver!.documents[0]!;
    const page = (await get(`drivers/items/${id}`)).body;
    expect(page.image_urls).toHaveLength(1);
    expect(factsOf(page)).toMatchObject({ "Vehicle type": "Economy", Car: "Kia Rio", Colour: "White", Plate: "ABC 123", "Your share of their fares": "15%", "Driving licence": "Driving licence.png" });
    // 326 The paper opens in the app, for the driver it is of.
    expect(await openedFile(phone, `drivers/items/${id}/files/document0`)).toMatchObject({ status: 200, name: "Driving licence.png", type: "image/png" });
    expect((await openedFile(phone, `drivers/items/${id}/files/document1`)).status).toBe(404);
    expect((await phone.save("drivers", { documentLabel: "Insurance", documentFile: await uploadedFile(phone, "insurance.pdf", "%PDF-1.4\n%%EOF") }, { item: id })).status).toBe(200);
    expect(await openedFile(phone, `drivers/items/${id}/files/document1`)).toMatchObject({ status: 200, name: "Insurance.pdf", type: "application/pdf" });
    const insurance = (await world.store.getCourier(phone.app.id, Number(id)))!.driver!.documents[1]!;
    expect((await phone.save("drivers", { [`removeDocument-${insurance.assetId}`]: true }, { item: id })).status).toBe(200);
    // A paper without its name says so; a ticked one goes, the rest stays.
    const unnamed = await phone.save("drivers", {}, { item: id, pictures: { document: { added: [await phone.picture()] } } });
    expect(unnamed.body.errors.documentLabel).toBe("Name the document, like Driving licence.");
    expect((await phone.save("drivers", { plate: "XYZ 9", [`removeDocument-${paper.assetId}`]: true }, { item: id })).status).toBe(200);
    expect((await world.store.getCourier(phone.app.id, Number(id)))!.driver).toMatchObject({ plate: "XYZ 9", documents: [], photoAssetId: expect.any(String), commissionBp: 1500 });
    expect((await act(`drivers/${id}`, "suspend")).body.item.status.label).toBe("Suspended");
    expect((await get("drivers", { filter: "suspended", q: "xyz" })).body.items).toHaveLength(1);
    expect((await act(`drivers/${id}`, "approve")).body.item.status.label).toBe("Offline");
    expect((await phone.call("DELETE", `${at}/drivers/items/${id}`)).status).toBe(204);
  });

  it("saves the ride settings, areas and promo codes as rows", async () => {
    await start(RIDES);
    const saved = await settle(
      "ride-settings",
      { currency: "EGP", timezone: "Africa/Cairo", fareMode: "metered", share: "20", cash: true, scheduling: true, pin: true, cancelFee: "15", driverAppName: "Swift Captain" },
      { areas: [{ name: "Cairo", "at.lat": "30.0444", "at.lng": "31.2357", radius: "25" }], promos: [{ code: "welcome", percent: "20", most: "50", ends: "2027-01-31", rides: "" }, { code: "RIDE10", percent: "10", most: "", ends: "", rides: "500" }] },
    );
    expect(saved.status, JSON.stringify(saved.body)).toBe(200);
    const s = await settings();
    expect(s).toMatchObject({ currency: "EGP", courierAppName: "Swift Captain" });
    expect(ridesSettingsOf(s)).toMatchObject({ fareMode: "metered", commissionBp: 2000, pin: true, cancelFeeCents: 1500, areas: [{ name: "Cairo", radiusKm: 25 }], promos: [{ code: "WELCOME", maxOffCents: 5000, maxRides: null }, { code: "RIDE10", maxOffCents: null, endsAt: null, maxRides: 500 }] });
    const form = (await get("ride-settings/form")).body;
    expect(form.rows.promos[0]).toEqual({ code: "WELCOME", percent: "20", most: "50.00", ends: "2027-01-31", rides: "" });
    expect((await settle("ride-settings", { offerSeconds: "5" })).body.errors.offerSeconds).toMatch(/^Enter seconds from/);
  });

  it("reads each driver's month", async () => {
    await start(RIDES);
    world.store.rideStatement = async (appId, since) => (appId === phone.app.id && since.toISOString().startsWith("2026-09-30") ? [{ driverId: 7, driverName: "Karim", rides: 3, faresCents: 30000, cashCents: 30000, cardCents: 0, commissionCents: 6000, feesCents: 0 }, { driverId: null, driverName: "Gone", rides: 1, faresCents: 5000, cashCents: 0, cardCents: 5000, commissionCents: 1000, feesCents: 0 }] : []);
    const list = (await get("ride-statements")).body;
    expect(list.items.map((i: { id: string }) => i.id)).toEqual(["2026-10.all", "2026-10.7", "2026-10.x1"]);
    expect(list.items[1].status.label).toMatch(/^Owes you .*60/);
    expect(factsOf((await get("ride-statements/items/2026-10.x1")).body)).toMatchObject({ Rides: "1", Balance: expect.stringMatching(/^You owe .*40/) });
    expect((await get("ride-statements/items/2026-10.all")).body.sections.at(-1).lines).toHaveLength(2);
    expect((await get("ride-statements", { filter: "2026-08" })).body.items).toEqual([]);
    expect((await get("ride-statements/items/2026-10.8")).status).toBe(404);
  });

  it("keeps the map and the live database, and never shows the key", async () => {
    await start(TAXI);
    const key = `AIza${"b".repeat(35)}`;
    expect((await phone.save("maps-live", { provider: "google", googleKey: "nope" }, { item: "map" })).body.errors.googleKey).toMatch(/isn't a Google API key/);
    expect((await phone.save("maps-live", { provider: "google", googleKey: key }, { item: "map" })).status).toBe(200);
    expect((await phone.save("maps-live", { databaseUrl: "https://swift-default-rtdb.firebaseio.com" }, { item: "live" })).status).toBe(200);
    const taxi = taxiSettingsOf(await settings());
    expect(taxi).toMatchObject({ provider: "google", databaseUrl: "https://swift-default-rtdb.firebaseio.com", googleKeyEncrypted: expect.any(String) });
    const pages = [await get("maps-live"), await get("maps-live/items/map"), await get("maps-live/form", { item: "map" })];
    for (const page of pages) expect(textsOf(page.body).filter((x) => x.includes("AIza") && !x.includes("AIza…") && x !== "AIza")).toEqual([]);
    expect(factsOf(pages[1]!.body)["Google Maps API key"]).toBe("Set");
    // Saved again without typing it: kept.
    expect((await phone.save("maps-live", {}, { item: "map" })).status).toBe(200);
    expect(taxiSettingsOf(await settings()).googleKeyEncrypted).toBe(taxi.googleKeyEncrypted);
    expect((await act("maps-live/live", "test_live")).body.message).toMatch(/^Add your app's Firebase service account/);
    expect(factsOf((await act("maps-live/map", "remove_key")).body.item)["Google Maps API key"]).toBe("Not set");
    expect((await act("maps-live/map", "test_map")).body.message).toMatch(/Enter your Google Maps API key/);
  });

  it("answers only for its own app", async () => {
    await start(RIDES);
    const type = await world.store.createVehicleType({ appId: OTHER, name: "Theirs", description: null, icon: "directions_car", imageAssetId: null, seats: 4, baseCents: 100, perKmCents: 0, perMinuteCents: 0, minCents: 0, waitPerMinuteCents: 0, position: 1, active: true }, NOW);
    const driver = await world.store.createCourier({ appId: OTHER, name: "Theirs", phone: "+201001110000", email: null, vehicle: null, active: true }, NOW);
    if (!driver.ok) throw new Error();
    for (const path of [`vehicle-types/items/${type.id}`, `drivers/items/${driver.courier.id}`, "maps-live/items/other", "couriers", "restaurants"]) expect((await get(path)).status, path).toBe(404);
    expect((await get("drivers/form", { item: String(driver.courier.id) })).status).toBe(404);
    expect((await phone.call("DELETE", `${at}/drivers/items/${driver.courier.id}`)).status).toBe(404);
    expect(await world.store.getCourier(OTHER, driver.courier.id)).not.toBeNull();
  });
});
