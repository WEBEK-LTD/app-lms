import { phoneWith, world, type Phone } from "./owner-content-kit";
import { beforeEach, describe, expect, it } from "vitest";
import type { ListingInput } from "@/lib/data/types";
import { arabic, factOf, noKeys, saveSettings, sectionOf } from "./owner-content-stay-checks";
import { NOW } from "./helpers";

/** 315 A real estate office in Yallapp Business: its homes, the inquiries about them, the office. */

const HOMES = { appType: "real_estate", connector: { kind: "listings" } } as const;
let phone: Phone;
let at: string;
beforeEach(async () => {
  phone = await phoneWith(HOMES);
  at = `apps/${phone.app.id}/content`;
});
const get = async (path: string, query: Record<string, string> = {}) => (await phone.call("GET", path ? `${at}/${path}` : at, { query })).body;
const act = (path: string, action: string, values: Record<string, string> = {}) => phone.call("POST", `${at}/${path}/actions/${action}`, { body: { values } });

const HOME = { title: "Sea view apartment", type: "apartment", price: "4250000", currency: "EGP", city: "Cairo", district: "Maadi", address: "9 Road 14", "place.lat": "29.96", "place.lng": "31.25", area: "180", bedrooms: "3", bathrooms: "2", floor: "-1", yearBuilt: "2015", furnished: "yes", features: "Elevator\nGarden", videoUrl: "https://video.test/tour.mp4", reference: "NH-1042", description: "Quiet street.\n\nTwo balconies.", negotiable: "on" };
const listing = (appId: string, patch: Partial<ListingInput> = {}): ListingInput => ({ appId, reference: null, title: "Villa", description: "", purpose: "sale", type: "villa", priceCents: 100_00, currency: "EGP", pricePeriod: null, negotiable: false, city: "Giza", district: null, address: null, latitude: null, longitude: null, area: null, bedrooms: null, bathrooms: null, floor: null, yearBuilt: null, furnished: null, features: [], videoUrl: null, imageAssetIds: [], featured: false, status: "published", publishedAt: NOW, ...patch });

async function inquiry(appId: string, listingId: number) {
  const user = (await world.store.createHostedUser({ appId, phone: "+201001234567", name: "Mona Adel", email: "mona@mail.test", city: null, now: NOW }))!;
  const made = await world.store.createListingInquiry({ appId, listingId, userId: user.id, status: "open", createdAt: NOW, updatedAt: NOW });
  await world.store.addListingInquiryMessage({ appId, inquiryId: made.id, from: "user", text: "Is it still available?\nI can visit on Friday.", createdAt: NOW });
  return made;
}

describe("315 a real estate office from the phone", () => {
  it("lists what it has, and says all of it in Arabic", async () => {
    const menu = await get("");
    expect(menu.items.map((i: { id: string }) => i.id)).toEqual(["listings", "listing-inquiries", "listing-office", "stories"]);
    phone = await phoneWith(HOMES, "ar");
    at = `apps/${phone.app.id}/content`;
    const home = await world.store.createListing(listing(phone.app.id, { purpose: "rent", pricePeriod: "month", address: "شارع 9", area: 120, latitude: 30, longitude: 31, furnished: false, videoUrl: "https://video.test/a.mp4", features: ["مصعد"] }), NOW);
    const i = await inquiry(phone.app.id, home.id);
    for (const path of ["", "listings", "listings/form", `listings/items/${home.id}`, "listing-inquiries", `listing-inquiries/items/${i.id}`, "listing-office/form"]) arabic(await get(path));
  });

  it("adds a home with photos, shows it in full, changes its fields and photos", async () => {
    const [a, b] = [await phone.picture(), await phone.picture()];
    const made = await phone.save("listings", HOME, { pictures: { images: { added: [a, b] } } });
    expect(made.status).toBe(201);
    const id = Number(made.body.id);
    expect(await world.store.getListing(phone.app.id, id)).toMatchObject({ status: "published", priceCents: 4_250_000_00, latitude: 29.96, longitude: 31.25, floor: -1, furnished: true, features: ["Elevator", "Garden"], negotiable: true, pricePeriod: null });
    const item = await get(`listings/items/${id}`);
    noKeys(item);
    expect(item).toMatchObject({ title: "Sea view apartment", status: { label: "Published" }, link: `https://yallapp.test/a/${phone.app.id}/listing/${id}`, can_edit: true, can_delete: false });
    expect(item.image_urls).toHaveLength(2);
    expect(sectionOf(item, "Description")!.text).toBe("Quiet street.\n\nTwo balconies.");
    expect(sectionOf(item, "Location")!.facts).toEqual(expect.arrayContaining([{ label: "Address", value: "9 Road 14", kind: "map" }, { label: "Place on the map", value: "29.96, 31.25", kind: "map" }]));
    expect(sectionOf(item, "Details")!.facts).toEqual(expect.arrayContaining([{ label: "Area (m²)", value: "180", kind: "text" }, { label: "Floor", value: "-1", kind: "text" }, { label: "Furnished", value: "Yes", kind: "text" }, { label: "Video address", value: "https://video.test/tour.mp4", kind: "link" }]));
    expect(sectionOf(item, "Features")!.lines.map((l) => l.title)).toEqual(["Elevator", "Garden"]);

    // The photos in another order, one more after them; the rest stays as it was.
    const form = await get("listings/form", { item: String(id) });
    expect(form.values.price).toBe("4250000");
    expect(form.fields.map((f: { name: string }) => f.name)).not.toContain("intent");
    const [first, second] = form.pictures.images.map((p: { id: string }) => p.id);
    expect((await phone.save("listings", { purpose: "rent", period: "year", price: "300000" }, { item: String(id), pictures: { images: { kept: [second, first], added: [await phone.picture()] } } })).status).toBe(200);
    const saved = (await world.store.getListing(phone.app.id, id))!;
    expect(saved).toMatchObject({ purpose: "rent", pricePeriod: "year", priceCents: 300_000_00, reference: "NH-1042", bedrooms: 3, status: "published", latitude: 29.96 });
    expect(saved.imageAssetIds.slice(0, 2)).toEqual([second, first]);
    expect(saved.imageAssetIds).toHaveLength(3);
    expect((await get("listings", { filter: "rent" })).items[0].subtitle).toContain("/ year");
  });

  it("takes photos already in the app's Media", async () => {
    const id = "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee";
    await world.store.createMediaFile({ id, appId: phone.app.id, kind: "image", name: "Garden.jpg", contentType: "image/jpeg", extension: "jpg", sizeBytes: 100, status: "ready", public: true, createdAt: NOW, updatedAt: NOW } as never);
    const made = await phone.save("listings", { ...HOME, [`media_${id}`]: "on" }, { pictures: { images: { added: [await phone.picture()] } } });
    const saved = (await world.store.getListing(phone.app.id, Number(made.body.id)))!;
    expect(saved.imageAssetIds).toHaveLength(2);
    expect(saved.imageAssetIds[1]).toBe(`media:${id}`);
    // Changed later, they stay.
    expect((await phone.save("listings", { title: "New" }, { item: made.body.id })).status).toBe(200);
    expect((await world.store.getListing(phone.app.id, Number(made.body.id)))!.imageAssetIds).toEqual(saved.imageAssetIds);
  });

  it("says the dashboard's own message by the field that is wrong", async () => {
    const refused = await phone.save("listings", { ...HOME, title: "", type: "", "place.lng": "", yearBuilt: "12" });
    expect(refused.status).toBe(400);
    expect(refused.body.errors).toMatchObject({ title: "Enter a title.", type: "Choose the property type.", "place.lng": "Enter both the latitude and the longitude, or neither." });
    expect(await world.store.listListings(phone.app.id)).toEqual([]);
  });

  it("saves a draft, publishes, archives and features it", async () => {
    const id = (await phone.save("listings", { ...HOME, intent: "draft" })).body.id;
    const draft = await get(`listings/items/${id}`);
    expect(draft).toMatchObject({ status: { label: "Draft" }, link: null });
    expect(draft.actions.map((a: { id: string }) => a.id)).toEqual(["published", "archived", "feature"]);
    expect((await act(`listings/items/${id}`, "published")).body.item.status.label).toBe("Published");
    expect((await act(`listings/items/${id}`, "feature")).body.item.actions.at(-1).id).toBe("unfeature");
    expect(await world.store.getListing(phone.app.id, Number(id))).toMatchObject({ status: "published", featured: true });
    expect((await act(`listings/items/${id}`, "archived")).body.item.status.label).toBe("Archived");
    expect((await get("listings", { filter: "archived" })).total).toBe(1);
    expect((await act(`listings/items/${id}`, "archived")).status).toBe(404);
    // The dashboard archives a home, it never deletes one.
    expect((await phone.call("DELETE", `${at}/listings/items/${id}`)).status).toBe(404);
  });

  it("reads a pasted description without its tags", async () => {
    const home = await world.store.createListing(listing(phone.app.id, { description: "<p>Bright <strong>rooms</strong></p><ul><li>Pool</li></ul>" }), NOW);
    const text = sectionOf(await get(`listings/items/${home.id}`), "Description")!.text!;
    expect(text).toContain("Bright rooms");
    expect(text).not.toMatch(/[<>]/);
  });

  it("answers, closes and opens an inquiry again", async () => {
    const home = await world.store.createListing(listing(phone.app.id), NOW);
    const i = await inquiry(phone.app.id, home.id);
    expect((await get("listing-inquiries")).items[0]).toMatchObject({ title: "Mona Adel", subtitle: "Is it still available?\nI can visit on Friday.", waiting: true });
    expect((await get("listing-inquiries", { q: "friday" })).total).toBe(1);
    expect((await get("listing-inquiries", { q: "pool" })).total).toBe(0);
    const item = await get(`listing-inquiries/items/${i.id}`);
    noKeys(item);
    expect(sectionOf(item, "Messages")!.lines[0]!.detail).toBe("Is it still available?\nI can visit on Friday.");
    expect(sectionOf(item, "Contact")!.facts).toEqual(expect.arrayContaining([{ label: "Phone", value: "+201001234567", kind: "phone" }]));
    expect(factOf(item, "Title")).toBe("Villa");
    // Opened: read, as on its page.
    expect(await world.store.countUnreadListingInquiries(phone.app.id)).toBe(0);

    const replied = await act(`listing-inquiries/items/${i.id}`, "reply", { message: "Yes, come on Friday." });
    expect(replied.body.message).toBe("Reply sent. It's in their app inbox.");
    expect((await world.store.listListingInquiryMessages(phone.app.id, i.id)).map((m) => [m.from, m.text])).toEqual([["user", "Is it still available?\nI can visit on Friday."], ["office", "Yes, come on Friday."]]);
    expect((await act(`listing-inquiries/items/${i.id}`, "reply", { message: "" })).body.errors).toEqual({ message: "Write your reply." });
    expect((await act(`listing-inquiries/items/${i.id}`, "close")).body.item.status.label).toBe("Closed");
    expect((await get("listing-inquiries", { filter: "open" })).total).toBe(0);
    expect((await act(`listing-inquiries/items/${i.id}`, "reopen")).body.item.status.label).toBe("Open");
  });

  it("saves the office", async () => {
    expect((await saveSettings(phone, "listing-office", { contactName: "Nile Homes", contactPhone: "+20 100 123 4567", areaUnit: "ft2", currency: "EGP", messages: "" })).body.message).toBe("Office settings saved.");
    expect(await world.store.getListingSettings(phone.app.id)).toEqual({ currency: "EGP", areaUnit: "ft2", contactName: "Nile Homes", contactPhone: "+201001234567", contactWhatsapp: null, contactEmail: null, messages: false });
    expect((await saveSettings(phone, "listing-office", { contactPhone: "123" })).body.errors).toEqual({ contactPhone: "Use the international format, like +20 100 123 4567." });
  });

  it("never shows or changes another app's", async () => {
    const other = "00000000-0000-4000-8000-000000000001";
    const home = await world.store.createListing(listing(other), NOW);
    const i = await inquiry(other, home.id);
    expect((await phone.call("GET", `${at}/listings/items/${home.id}`)).status).toBe(404);
    expect((await phone.save("listings", { title: "Mine" }, { item: String(home.id) })).status).toBe(404);
    expect((await act(`listings/items/${home.id}`, "archived")).status).toBe(404);
    expect((await phone.call("GET", `${at}/listing-inquiries/items/${i.id}`)).status).toBe(404);
    expect(await world.store.countUnreadListingInquiries(other)).toBe(1);
    expect(await world.store.getListing(other, home.id)).toMatchObject({ title: "Villa", status: "published" });
  });
});
