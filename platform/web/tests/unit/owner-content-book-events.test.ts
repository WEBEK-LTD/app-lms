import { openedFile, phoneWith, textsOf, world, type Phone } from "./owner-content-kit";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sha256Hex } from "@/lib/crypto/tokens";
import { NOW } from "./helpers";

/** 315 Events & tickets and charities in Yallapp Business: events with their tickets and people, campaigns and who gave. */

let phone: Phone;
let at: string;
const get = (path: string, query?: Record<string, string>) => phone.call("GET", `${at}/${path}`, query ? { query } : {}).then((r) => (expect(r.status, path).toBe(200), r.body));
const act = (path: string, action: string, values: Record<string, string> = {}, parent?: string) => phone.call("POST", `${at}/${path}/actions/${action}`, { body: { values, ...(parent ? { parent } : {}) } });
const settings = async (id: string, values: Record<string, string>) => phone.call("PUT", `${at}/${id}`, { body: { values: { ...(await get(`${id}/form`)).values, ...values } } });
const texts = (body: unknown) => textsOf(body).join("\n");
const ids = (body: { actions: { id: string }[] }) => body.actions.map((a) => a.id);
const open = async (kind: "events" | "campaigns", language: "en" | "ar" | "tr" = "en") => {
  phone = await phoneWith({ appType: kind === "events" ? "events" : "donations", connector: { kind } } as Parameters<typeof phoneWith>[0], language);
  at = `apps/${phone.app.id}/content`;
};

const KEY = /^[a-z][A-Za-z]*\.[a-zA-Z_.]+$/;
const ARABIC = /[\u0600-\u06ff]/;
function speaks(language: string, page: { fields?: { name: string; label: string }[]; sections?: { title: string | null; facts: { label: string }[] }[]; actions?: { label: string; fields: { label: string }[] }[] }) {
  // A field's own name isn't shown.
  for (const text of textsOf({ ...page, fields: (page.fields ?? []).map((f) => ({ ...f, name: "" })), values: null })) {
    expect(text).not.toMatch(KEY);
    expect(text).not.toMatch(/<\/?[a-z]+>|\{[a-z]+\}/i);
  }
  if (language !== "ar") return;
  const labels = [...(page.fields ?? []), ...(page.sections ?? []).flatMap((s) => [...(s.title ? [{ label: s.title }] : []), ...s.facts]), ...(page.actions ?? []).flatMap((a) => [a, ...a.fields])];
  for (const { label } of labels) expect(label).toMatch(ARABIC);
}

const EVENT = { title: "Jazz Night", description: "<p>Doors at <b>eight</b>.</p><p>Bring a friend.</p>", category: "Concerts", organiser: "City Hall", startAt: "2027-03-01T20:30", endAt: "2027-03-01T23:00", venueName: "Main Hall", venueAddress: "Moda Cd. 120", "place.lat": "40.98", "place.lng": "29.02", onlineUrl: "https://live.test/jazz", capacity: "100" };

describe("315 events from the phone", () => {
  beforeEach(() => open("events"));

  const person = async () => (await world.store.createHostedUser({ appId: phone.app.id, phone: "+905551112233", name: "Deniz", email: "deniz@mail.test", city: null, now: NOW }))!;
  /** A published event with a free and a paid ticket type, and one ticket of the paid one. */
  async function sold() {
    const id = (await phone.save("events", { ...EVENT, publish: "on" })).body.id as string;
    await phone.save("ticket-types", { name: "Student", price: "" }, { parent: id });
    const type = (await phone.save("ticket-types", { name: "Standard", price: "150", capacity: "40", maxPerOrder: "4", saleEndsAt: "2027-02-28T18:00" }, { parent: id })).body.id as string;
    const user = await person();
    const claim = await world.store.claimTickets({ appId: phone.app.id, eventId: Number(id), ticketTypeId: Number(type), userId: user.id, orderId: null, tickets: [{ code: "K7QM4XP2HD9W", holderName: "Deniz K" }], priceCents: 15000, status: "valid", holdUntil: null, now: NOW } as never);
    expect(claim).toMatchObject({ ok: true });
    return { id, type, user };
  }

  it("adds one with its photos, shows it in full, changes it and tells its people", async () => {
    const [a, b] = [await phone.picture(), await phone.picture()];
    const made = await phone.save("events", EVENT, { pictures: { images: { added: [a, b] } } });
    expect(made).toMatchObject({ status: 201, body: { message: "Saved." } });
    const id = made.body.id as string;
    const event = (await world.store.getEvent(phone.app.id, Number(id)))!;
    expect(event).toMatchObject({ title: "Jazz Night", status: "draft", latitude: 40.98, longitude: 29.02, capacity: 100, onlineUrl: "https://live.test/jazz" });
    // The organiser's clock is Istanbul's.
    expect(event.startAt.toISOString()).toBe("2027-03-01T17:30:00.000Z");
    const page = await get(`events/items/${id}`);
    expect(page).toMatchObject({ title: "Jazz Night", status: { label: "Draft" }, link: null, can_edit: true, can_delete: true });
    expect(page.image_urls).toHaveLength(2);
    expect(page.sections.find((s: { title: string }) => s.title === "Description").text).toBe("Doors at eight.\n\nBring a friend.");
    expect(page.sections.find((s: { title: string }) => s.title === "Where").facts).toEqual([
      { label: "Venue", value: "Main Hall", kind: "text" },
      { label: "Address", value: "Moda Cd. 120", kind: "map" },
      { label: "Map position", value: "40.98, 29.02", kind: "map" },
      { label: "Online link", value: "https://live.test/jazz", kind: "link" },
    ]);

    const form = await get("events/form", { item: id });
    expect(form.values).toMatchObject({ startAt: "2027-03-01T20:30", "place.lat": "40.98", description: EVENT.description });
    const second = form.pictures.images[1].id;
    expect((await phone.save("events", { capacity: "", publish: "on" }, { item: id, pictures: { images: { kept: [second] } } })).status).toBe(200);
    expect(await world.store.getEvent(phone.app.id, Number(id))).toMatchObject({ status: "published", capacity: null, imageAssetIds: [second], venueAddress: "Moda Cd. 120" });
    expect((await get("events/form", { item: id })).fields.map((f: { name: string }) => f.name)).not.toContain("publish");
    expect((await get(`events/items/${id}`)).link).toBe(`https://yallapp.test/a/${phone.app.id}/event/${id}`);

    expect((await phone.save("events", { ...EVENT, title: "", endAt: "2027-03-01T19:00", "place.lat": "95" })).body.errors).toMatchObject({ title: "Enter a title.", endAt: "It must end after it starts.", place: "Enter a latitude between -90 and 90, like 40.9837." });
    expect((await phone.call("DELETE", `${at}/events/items/${id}`)).status).toBe(204);
    expect((await phone.call("GET", `${at}/events/items/${id}`)).status).toBe(404);
    expect(await world.store.listEvents(phone.app.id)).toEqual([]);
  });

  it("sells ticket types and shows every ticket with whose it is", async () => {
    const { id, type } = await sold();
    const types = await get("ticket-types", { parent: id });
    expect(types.items.map((i: { title: string; subtitle: string }) => [i.title, i.subtitle.replace(/\s/g, " ")])).toEqual([["Student", "Free · 0 taken · 99 left"], ["Standard", expect.stringMatching(/150.* · 1 taken · 39 left/)]]);
    const standard = await get(`ticket-types/items/${type}`, { parent: id });
    expect(texts(standard)).toMatch(/How many\n40[\s\S]*Taken\n1[\s\S]*Places left\n39[\s\S]*Most per person\n4[\s\S]*Feb 28, 2027/);
    expect((await phone.save("ticket-types", { name: "", price: "0.5" }, { parent: id })).body.errors).toEqual({ name: "Name the ticket, like Standard or Student.", price: "Paid tickets cost at least 1.00." });
    expect((await phone.save("ticket-types", { price: "200" }, { item: type, parent: id })).status).toBe(200);
    expect((await world.store.listTicketTypes(phone.app.id, Number(id)))[1]).toMatchObject({ priceCents: 20000, capacity: 40, maxPerOrder: 4, name: "Standard" });
    const kept = await phone.call("DELETE", `${at}/ticket-types/items/${type}`, { query: { parent: id } });
    expect(kept).toMatchObject({ status: 409, body: { message: "People have tickets of this type, so it can't be deleted." } });

    const page = await get(`events/items/${id}`);
    expect(page).toMatchObject({ can_delete: false, children: [{ collection: "ticket-types", count: 2 }, { collection: "attendees", count: 1 }] });
    expect(ids(page)).toEqual(["cancelled"]);
    expect((await phone.call("DELETE", `${at}/events/items/${id}`))).toMatchObject({ status: 409, body: { message: "People have tickets to this event: cancel it instead." } });

    expect((await get("attendees", { parent: id })).items).toMatchObject([{ id: "K7QM4XP2HD9W", title: "Deniz K", status: { label: "Valid" }, meta: ["K7QM-4XP2-HD9W", "Deniz"] }]);
    // 326 The same people as a spreadsheet, as the event's page exports them.
    expect(page.sections.flatMap((s: { facts: object[] }) => s.facts)).toContainEqual({ label: "Download CSV", value: "attendees-jazz-night.csv", kind: "file", file: "attendees" });
    const sheet = await openedFile(phone, `events/items/${id}/files/attendees`);
    expect(sheet).toMatchObject({ status: 200, name: "attendees-jazz-night.csv", type: "text/csv" });
    expect(sheet.text).toMatch(/Deniz K[\s\S]*deniz@mail\.test/);
    expect((await openedFile(phone, "events/items/999/files/attendees")).status).toBe(404);
    const ticket = await get("attendees/items/K7QM4XP2HD9W", { parent: id });
    expect(texts(ticket)).toMatch(/Standard[\s\S]*K7QM-4XP2-HD9W[\s\S]*150[\s\S]*\+905551112233[\s\S]*deniz@mail\.test/);
    // The tickets of another event aren't this one's.
    expect((await phone.call("GET", `${at}/attendees/items/K7QM4XP2HD9W`, { query: { parent: "999" } })).status).toBe(404);
    const off = await act("attendees/items/K7QM4XP2HD9W", "cancel", {}, id);
    expect(off.body.item).toMatchObject({ status: { label: "Cancelled" }, actions: [] });
    expect((await world.store.getTicketByCode(phone.app.id, "K7QM4XP2HD9W"))!.status).toBe("cancelled");
    expect((await phone.call("DELETE", `${at}/ticket-types/items/${type}`, { query: { parent: id } })).status).toBe(204);
  });

  it("publishes, unpublishes and cancels, and says who was told", async () => {
    const draft = (await phone.save("events", EVENT)).body.id as string;
    expect(ids(await get(`events/items/${draft}`))).toEqual(["published"]);
    expect(ids((await act(`events/items/${draft}`, "published")).body.item)).toEqual(["draft", "cancelled"]);
    expect((await act(`events/items/${draft}`, "draft")).body.item.status.label).toBe("Draft");
    const { id } = await sold();
    expect((await phone.save("events", { startAt: "2027-03-01T21:00" }, { item: id })).body.message).toBe("Saved. 1 ticket holder was told about the change.");
    const off = await act(`events/items/${id}`, "cancelled");
    expect(off.body).toMatchObject({ message: "The event is cancelled, with its tickets. 1 ticket holder was told.", item: { status: { label: "Cancelled" }, actions: [], can_delete: false } });
    expect(await world.store.getEvent(phone.app.id, Number(id))).toMatchObject({ status: "cancelled" });
    expect((await get("events", { filter: "draft" })).items).toHaveLength(1);
    expect((await get("events", { q: "moda" })).items).toHaveLength(2);
  });

  it("saves the event settings, and keeps another app's events apart", async () => {
    const saved = await settings("event-settings", { currency: "AED", timeZone: "Asia/Dubai", showMap: "", allowCancel: "on", allowCancelHours: "48" });
    expect(saved).toMatchObject({ status: 200, body: { message: "Saved. The app shows it the next time it opens." } });
    expect(await world.store.getEventSettings(phone.app.id)).toEqual({ currency: "AED", timeZone: "Asia/Dubai", showMap: false, allowCancelHours: 48 });
    await settings("event-settings", { allowCancel: "" });
    expect((await world.store.getEventSettings(phone.app.id))!.allowCancelHours).toBeNull();
    const { id } = await sold();
    const other = "00000000-0000-4000-8000-0000000000bb";
    await world.store.createApp({ ...phone.app, id: other });
    for (const [path, query] of [[`events/items/${id}`], ["attendees/items/K7QM4XP2HD9W", { parent: id }], ["ticket-types/form", { parent: id }]] as const) expect((await phone.call("GET", `apps/${other}/content/${path}`, query ? { query } : {})).status, path).toBe(404);
    expect((await phone.call("GET", `apps/${other}/content/ticket-types`, { query: { parent: id } })).body.items).toEqual([]);
    expect((await phone.call("GET", `${at}/campaigns`)).status).toBe(404);
  });

  it("speaks Arabic and Turkish", async () => {
    for (const language of ["ar", "tr"] as const) {
      await open("events", language);
      const { id, type } = await sold();
      const pages = [await get("events/form"), await get("events/form", { item: id }), await get(`events/items/${id}`), await get("ticket-types/form", { parent: id }), await get(`ticket-types/items/${type}`, { parent: id }), await get("attendees/items/K7QM4XP2HD9W", { parent: id }), await get("event-settings/form")];
      for (const page of pages) speaks(language, page);
    }
  });
});

describe("315 how tickets, memberships and donations are paid, from the phone", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("saves the business's own gateway and its other ways", async () => {
    vi.stubGlobal("fetch", async () => Promise.reject(new Error("offline")));
    for (const kind of ["events", "campaigns"] as const) {
      await open(kind);
      await settings(kind === "events" ? "event-settings" : "donation-settings", { currency: "EGP" });
      expect((await get("card-gateway")).items).toMatchObject([{ id: "gateway", status: { label: "Not connected" } }]);
      expect((await phone.save("card-gateway", { provider: "kashier", merchantId: "MID-1234-567", apiKey: "aaaaaaaa-1111-4222-8333-bbbbbbbbbbbb", secretKey: "secret-key-1234567890", sandbox_kashier: "on" }, { item: "gateway" })).status).toBe(200);
      const payment = (await world.store.getAppById(phone.app.id))!.catalogSettings!.payment!;
      expect(payment).toMatchObject({ provider: "kashier", sandbox: true });
      const page = await get("card-gateway/items/gateway");
      // In what these sell in, not the shop's.
      expect(page.sections.flatMap((s: { facts: { value: string }[] }) => s.facts.map((f) => f.value))).toContain("EGP");
      expect(texts(page).includes("Yallapp takes no commission on donations")).toBe(kind === "campaigns");
      expect(texts(page)).not.toContain("secret-key-1234567890");
      expect((await act("card-gateway/items/gateway", "remove")).status).toBe(200);
      expect((await world.store.getAppById(phone.app.id))!.catalogSettings!.payment).toBeNull();
      const ways = await phone.call("GET", `${at}/ways-to-pay/form`);
      expect(ways.status).toBe(kind === "events" ? 200 : 404);
    }
  });
});

const CAMPAIGN = { title: "Food parcels", story: "Each parcel feeds a family.\n\nThank you.", summary: "Parcels for families", goal: "5000", min: "20", presets: "50, 100, 200", endsAt: "2027-06-30" };

describe("315 campaigns from the phone", () => {
  beforeEach(() => open("campaigns"));

  /** A paid donation to the campaign. */
  async function give(campaignId: number, email: string, amountCents: number, over: object = {}, paid = true) {
    const user = (await world.store.createHostedUser({ appId: phone.app.id, phone: null, name: email, email: `${campaignId}-${amountCents}-${email}`, city: null, now: NOW }))!;
    const d = await world.store.createDonation({ appId: phone.app.id, campaignId, campaignTitle: "Food parcels", tokenHash: sha256Hex(`${email}${amountCents}`), receiptCode: `receipt-${amountCents}`, userId: user.id, amountCents, currency: "TRY", recurring: "none", anonymous: false, message: null, donorName: "Nour", donorEmail: email, donorPhone: "+201001234567", status: "pending", paymentId: null, createdAt: NOW, paidAt: null, updatedAt: NOW, ...over });
    if (paid) await world.store.payDonation(phone.app.id, d.id, "p", NOW);
    return d;
  }

  it("adds one with a photo, shows it in full, changes and deletes it", async () => {
    const made = await phone.save("campaigns", { ...CAMPAIGN, publish: "on" }, { pictures: { images: { added: [await phone.picture()] } } });
    expect(made).toMatchObject({ status: 201, body: { message: "Published “Food parcels”." } });
    const id = made.body.id as string;
    const page = await get(`campaigns/items/${id}`);
    expect(page).toMatchObject({ title: "Food parcels", status: { label: "Open" }, link: `https://yallapp.test/a/${phone.app.id}/campaign/${id}`, can_delete: true });
    expect(page.image_urls).toHaveLength(1);
    expect(texts(page)).toMatch(/Goal\n.*5,000[\s\S]*Progress\n0%[\s\S]*Jun 30, 2027[\s\S]*50.*100.*200[\s\S]*Parcels for families[\s\S]*Each parcel feeds a family\.\n\nThank you\./);
    expect((await get("campaigns/form", { item: id })).values).toMatchObject({ goal: "5000", min: "20", presets: "50, 100, 200", endsAt: "2027-06-30", allowCustom: "on" });
    expect((await phone.save("campaigns", { goal: "", allowCustom: "" }, { item: id })).body.message).toBe("Saved “Food parcels”.");
    expect(await world.store.getCampaign(phone.app.id, Number(id))).toMatchObject({ goalCents: null, allowCustomAmount: false, presetCents: [5000, 10000, 20000], minCents: 2000, status: "open", imageAssetIds: [expect.any(String)] });
    expect((await phone.save("campaigns", { ...CAMPAIGN, title: "", min: "80" })).body.errors).toEqual({ title: "Enter a title.", presets: "Every suggested amount must be at least the smallest donation." });
    expect((await phone.call("DELETE", `${at}/campaigns/items/${id}`)).status).toBe(204);
    expect(await world.store.listCampaigns(phone.app.id)).toEqual([]);
  });

  it("opens, closes, features it, and writes to its donors", async () => {
    const id = (await phone.save("campaigns", CAMPAIGN)).body.id as string;
    const item = `campaigns/items/${id}`;
    const status = async () => (await world.store.getCampaign(phone.app.id, Number(id)))!;
    expect(ids(await get(item))).toEqual(["open", "feature"]);
    expect(ids((await act(item, "open")).body.item)).toEqual(["update", "closed", "draft", "feature"]);
    expect(ids((await act(item, "closed")).body.item)).toEqual(["update", "open", "draft", "feature"]);
    expect(await status()).toMatchObject({ status: "closed" });
    await act(item, "open");
    await act(item, "feature");
    expect(await status()).toMatchObject({ status: "open", featured: true });
    expect((await act(item, "unfeature")).body.item.actions.at(-1).id).toBe("feature");
    expect((await act(item, "update", { title: "Hello", body: "" })).body.errors).toEqual({ body: "Write the update." });
    expect((await act(item, "update", { title: "Hello", body: "Thanks" })).body.message).toMatch(/^Nobody signed in/);
    await give(Number(id), "nour@mail.test", 10000);
    expect((await act(item, "update", { title: "Hello", body: "Thanks" })).body.message).toBe("Sent to the app inbox of 1 donor.");
    await act(item, "draft");
    expect(await status()).toMatchObject({ status: "draft" });
  });

  it("shows what was raised and by whom; one with donations isn't deleted", async () => {
    const id = Number((await phone.save("campaigns", { ...CAMPAIGN, publish: "on" })).body.id);
    await give(id, "nour@mail.test", 10000, { message: "Good luck" });
    await give(id, "nour@mail.test", 30000, { anonymous: true });
    await give(id, "omar@mail.test", 5000, { donorName: "Omar", donorPhone: null });
    const page = await get(`campaigns/items/${id}`);
    expect(page.can_delete).toBe(false);
    expect(texts(page)).toMatch(/Raised\n.*450[\s\S]*Progress\n9%[\s\S]*Donors\n2/);
    expect(page.sections.at(-1).lines).toHaveLength(3);
    expect(texts(page)).toContain("“Good luck”");
    expect(await phone.call("DELETE", `${at}/campaigns/items/${id}`)).toMatchObject({ status: 409, body: { message: expect.stringMatching(/^This campaign has donations/) } });

    const donors = await get("donors");
    expect(donors.items.map((i: { title: string }) => i.title)).toEqual(["Nour", "Omar"]);
    expect((await get("donors", { q: "omar@" })).total).toBe(1);
    // 326 Who gave to one campaign, those who paid, and everyone, as spreadsheets.
    expect(donors.head[0].facts.map((f: { file: string }) => f.file)).toEqual(["paid", "all"]);
    await give(id, "late@mail.test", 7000, { donorName: "Late" }, false);
    for (const path of [`campaigns/items/${id}/files/donations`, "donors/files/paid"]) {
      const { text } = await openedFile(phone, path);
      expect(text).toContain("omar@mail.test");
      expect(text).not.toContain("late@mail.test");
    }
    expect((await openedFile(phone, "donors/files/all")).text).toContain("late@mail.test");
    const nour = await get(`donors/items/${donors.items[0].id}`);
    expect(texts(nour)).toMatch(/nour@mail\.test[\s\S]*Donations\n2[\s\S]*Food parcels/);
    expect(nour.sections[0].facts).toContainEqual({ label: "Phone", value: "+201001234567", kind: "phone" });
    expect(nour.sections.at(-1).facts).toHaveLength(2);
    expect(nour.sections.at(-1).facts[0]).toMatchObject({ kind: "link", value: expect.stringMatching(/^https:\/\/yallapp\.test\/receipts\/receipt-/) });

    // The currency stays once people gave.
    const form = await get("donation-settings/form");
    expect(form.fields[0].options).toHaveLength(1);
    expect((await settings("donation-settings", { currency: "USD" })).body.errors).toEqual({ currency: "The currency can't change after the first donation." });
    expect((await settings("donation-settings", { iosMode: "off" })).status).toBe(200);
    expect(await world.store.getDonationSettings(phone.app.id)).toEqual({ currency: "TRY", iosMode: "off" });

    const other = "00000000-0000-4000-8000-0000000000bb";
    await world.store.createApp({ ...phone.app, id: other });
    expect((await phone.call("GET", `apps/${other}/content/campaigns/items/${id}`)).status).toBe(404);
    expect((await phone.call("GET", `apps/${other}/content/donors/items/${donors.items[0].id}`)).status).toBe(404);
  });

  it("speaks Arabic and Turkish", async () => {
    for (const language of ["ar", "tr"] as const) {
      await open("campaigns", language);
      const id = (await phone.save("campaigns", { ...CAMPAIGN, publish: "on" })).body.id as string;
      await give(Number(id), "nour@mail.test", 10000);
      const donor = (await get("donors")).items[0].id;
      for (const page of [await get("campaigns/form"), await get(`campaigns/items/${id}`), await get(`donors/items/${donor}`), await get("donation-settings/form")]) speaks(language, page);
    }
  });
});
