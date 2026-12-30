import { phoneWith, textsOf, world, type Phone } from "./owner-content-kit";
import { beforeEach, describe, expect, it } from "vitest";
import { purgeWaitingPictures } from "@/lib/owner/content/pictures";
import { NOW } from "./helpers";

/** 315 A car showroom in Yallapp Business: its cars, and what customers ask for. */

let phone: Phone;
let at: string;
beforeEach(async () => {
  phone = await phoneWith({ appType: "car_showroom", connector: { kind: "showroom" } });
  at = `apps/${phone.app.id}/content`;
});

const CAR = { make: "Toyota", model: "Land Cruiser", year: "2024", price: "250000", description: "One owner" };

describe("315 the showroom's cars from the phone", () => {
  it("lists what the app has, in the person's language", async () => {
    const menu = await phone.call("GET", at);
    expect(menu.body.items.map((i: { id: string }) => i.id)).toEqual(["vehicles", "rentals", "test-drives", "cars-offered", "showroom-inquiries", "showroom-settings", "stories"]);
    expect(menu.body.items[0]).toMatchObject({ label: "Cars", group: "content", can_add: true });
    phone = await phoneWith({ appType: "car_showroom", connector: { kind: "showroom" } }, "ar");
    const arabic = await phone.call("GET", `apps/${phone.app.id}/content`);
    for (const text of arabic.body.items.map((i: { label: string }) => i.label)) expect(text).toMatch(/[\u0600-\u06ff]/);
    const form = await phone.call("GET", `apps/${phone.app.id}/content/vehicles/form`);
    // No key of the dictionary shown as itself.
    expect(textsOf(form.body).filter((x) => /^showroom\./.test(x))).toEqual([]);
  });

  it("adds a car with photos, shows it in full, changes and deletes it", async () => {
    const [a, b] = [await phone.picture(), await phone.picture()];
    const made = await phone.save("vehicles", CAR, { pictures: { photos: { added: [a, b] } } });
    expect(made.status).toBe(201);
    const id = made.body.id;
    const car = (await phone.call("GET", `${at}/vehicles/items/${id}`)).body;
    expect(car).toMatchObject({ title: "Toyota Land Cruiser 2024", can_edit: true, can_delete: true });
    expect(car.image_urls).toHaveLength(2);
    expect(car.sections.find((s: { title: string }) => s.title === "Description").text).toBe("One owner");
    // The photos on their way are gone once they are the car's.
    expect([...world.blobs.keys()].filter((k) => k.startsWith("owner-pictures/"))).toEqual([]);

    const form = (await phone.call("GET", `${at}/vehicles/form`, { query: { item: id } })).body;
    const [first, second] = form.pictures.photos;
    expect(form.values).toMatchObject({ make: "Toyota", price: "250000.00" });
    expect((await phone.save("vehicles", { colour: "White" }, { item: id, pictures: { photos: { kept: [second.id] } } })).status).toBe(200);
    const saved = (await world.store.getShowroomVehicle(phone.app.id, Number(id)))!;
    expect(saved).toMatchObject({ colour: "White", model: "Land Cruiser", priceCents: 25_000_000, active: true });
    expect(saved.photos).toEqual([second.id]);
    expect(first.id).not.toBe(second.id);

    expect((await phone.call("DELETE", `${at}/vehicles/items/${id}`)).status).toBe(204);
    expect((await phone.call("GET", `${at}/vehicles/items/${id}`)).status).toBe(404);
    expect((await phone.call("DELETE", `${at}/vehicles/items/${id}`)).status).toBe(404);
  });

  it("says the dashboard's own message by the field that is wrong", async () => {
    const refused = await phone.save("vehicles", { ...CAR, make: "", price: "a lot" });
    expect(refused.status).toBe(400);
    expect(refused.body.errors).toMatchObject({ make: "Enter the make, like Toyota.", price: "Enter a price, like 150 or 150.50." });
    expect(await world.store.listShowroomVehicles(phone.app.id)).toEqual([]);
  });

  it("finds, filters and orders them, and marks one sold", async () => {
    await phone.save("vehicles", CAR);
    await phone.save("vehicles", { ...CAR, make: "Kia", model: "Rio", listing: "rent", daily: "100", price: "" });
    const list = (query = {}) => phone.call("GET", `${at}/vehicles`, { query }).then((r) => r.body.items.map((i: { title: string }) => i.title));
    expect(await list({ q: "cruiser" })).toEqual(["Toyota Land Cruiser 2024"]);
    expect(await list({ filter: "rent" })).toEqual(["Kia Rio 2024"]);
    const [one, two] = (await phone.call("GET", `${at}/vehicles`)).body.items;
    expect((await phone.call("POST", `${at}/vehicles/items/${two.id}/move`, { body: { step: "up" } })).status).toBe(204);
    expect(await list()).toEqual([two.title, one.title]);
    const sold = await phone.call("POST", `${at}/vehicles/items/${one.id}/actions/sold`, { body: {} });
    expect(sold.body.item.status.label).toBe("Sold");
    // A button its page doesn't show isn't answered.
    expect((await phone.call("POST", `${at}/vehicles/items/${one.id}/actions/rented`, { body: {} })).status).toBe(404);
  });

  it("answers an inquiry and confirms a test drive", async () => {
    const contact = { name: "Omar", phone: "+201001234567", email: null };
    const vehicle = { make: "Kia", model: "Rio", year: 2024, photo: null };
    const i = await world.store.createShowroomInquiry({ appId: phone.app.id, vehicleId: null, userId: null, kind: "question", status: "new", message: "Is it available?", contact, vehicle: null, reply: null, repliedAt: null, lang: "en", createdAt: NOW } as never);
    const list = (await phone.call("GET", `${at}/showroom-inquiries`)).body;
    expect(list.items[0]).toMatchObject({ title: "Omar", subtitle: "Is it available?", waiting: true });
    const answered = await phone.call("POST", `${at}/showroom-inquiries/items/${i.id}/actions/answer`, { body: { values: { reply: "Yes" } } });
    expect(answered.body).toMatchObject({ message: "Your answer was sent.", item: { status: { label: "Answered" } } });
    expect((await phone.call("POST", `${at}/showroom-inquiries/items/${i.id}/actions/answer`, { body: { values: { reply: "" } } })).body.errors.reply).toBe("Write your answer.");
    const d = await world.store.createShowroomTestDrive({ appId: phone.app.id, vehicleId: 1, userId: null, status: "requested", startsAt: NOW, minutes: 30, contact, note: "Morning", vehicle, reply: null, lang: "en", createdAt: NOW } as never, () => null);
    const id = (d as { testDrive: { id: number } }).testDrive.id;
    const page = (await phone.call("GET", `${at}/test-drives/items/${id}`)).body;
    expect(textsOf(page)).toEqual(expect.arrayContaining(["Omar", "+201001234567", "Morning"]));
    expect((await phone.call("POST", `${at}/test-drives/items/${id}/actions/confirm`, { body: { values: { reply: "See you" } } })).body.item.status.label).toBe("Confirmed");
  });

  it("saves the showroom's settings as one page", async () => {
    const form = (await phone.call("GET", `${at}/showroom-settings/form`)).body;
    const body = { values: { ...form.values, name: "Cairo Cars", closed_5: "on" } };
    expect((await phone.call("PUT", `${at}/showroom-settings`, { body })).status).toBe(200);
    expect(await world.store.getShowroomSettings(phone.app.id)).toMatchObject({ name: "Cairo Cars", closedDays: [5] });
  });

  it("keeps each to their own: another's app, a role without it, another type", async () => {
    expect((await phone.call("GET", `${at}/hotels`)).status).toBe(404);
    expect((await phone.call("GET", "apps/00000000-0000-4000-8000-000000000000/content/vehicles")).status).toBe(404);
    expect((await phone.call("POST", `apps/${phone.app.id}/content-pictures`, { body: { content: Buffer.from("<svg/>").toString("base64") } })).status).toBe(400);
    const id = await phone.picture();
    expect((await phone.save("vehicles", CAR, { pictures: { photos: { added: [id.replace(/.$/, (x) => (x === "0" ? "1" : "0"))] } } })).body.message).toBe("A photo didn't arrive. Add it again.");
    expect(await purgeWaitingPictures(new Date(NOW.getTime() + 3 * 86_400_000))).toBe(1);
  });
});
