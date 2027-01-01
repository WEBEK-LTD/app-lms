import { phoneWith, textsOf, world, type Phone } from "./owner-content-kit";
import { describe, expect, it } from "vitest";
import { BOOK } from "@/lib/owner/content/collections/book";
import { bookingSetup } from "@/lib/bookings/setup";
import { DEFAULT_BOOKING_RULES, type App, type AppVertical, type BookingSetup } from "@/lib/data/types";
import { NOW, days } from "./helpers";

/** 315 Bookings in Yallapp Business: a salon's, a clinic's and a gym's services, team, classes, plans and members. */

const WEEK = [[], ...Array.from({ length: 5 }, () => [{ start: "09:00", end: "17:00" }]), []];
const SETUP: BookingSetup = {
  rules: { ...DEFAULT_BOOKING_RULES, timezone: "Europe/Istanbul", currency: "TRY" },
  categories: [{ id: 1, name: "Group" }],
  services: [
    { id: 2, categoryId: 1, name: "Yoga", description: "Slow and calm", durationMinutes: 60, priceCents: 15000, imageAssetId: "00000000-0000-4000-8000-0000000000aa", color: "#1D6B48", active: true },
    { id: 3, categoryId: null, name: "Spin", description: "", durationMinutes: 45, priceCents: 0, imageAssetId: null, color: null, active: false },
  ],
  staff: [{ id: 4, name: "Selin", title: "Trainer", imageAssetId: null, serviceIds: [2, 3], hours: WEEK, daysOff: ["2026-12-31"], active: true, specialties: ["Yoga"], languages: ["Turkish"], bio: "Ten years of teaching." }],
  intakeFields: [
    { id: "goal", label: "Your goal", type: "text", options: [], required: true },
    { id: "level", label: "Your level", type: "choice", options: ["New", "Expert"], required: false },
  ],
  classTemplates: [{ id: 5, serviceId: 2, staffId: 4, weekday: 1, time: "18:00", durationMinutes: 60, capacity: 2, active: true }],
  membershipPlans: [
    { id: 6, name: "Monthly", description: "Every class", priceCents: 150000, period: "month", credits: null, active: true },
    { id: 7, name: "Five", description: "", priceCents: 60000, period: "pack", credits: 5, active: true },
  ],
  membershipRequired: false,
  nextId: 20,
};

let phone: Phone;
let at: string;
async function open(vertical: AppVertical | null, setup: BookingSetup | null = SETUP, language: "en" | "ar" | "tr" = "en") {
  phone = await phoneWith({ appType: "booking", vertical, connector: { kind: "bookings" }, ...(setup ? { bookingSetup: structuredClone(setup) } : {}) } as Partial<App> & Pick<App, "appType">, language);
  at = `apps/${phone.app.id}/content`;
}
const get = (path: string, query?: Record<string, string>) => phone.call("GET", `${at}/${path}`, query ? { query } : {}).then((r) => (expect(r.status, path).toBe(200), r.body));
const act = (path: string, action: string, values: Record<string, string> = {}, parent?: string) => phone.call("POST", `${at}/${path}/actions/${action}`, { body: { values, ...(parent ? { parent } : {}) } });
/** A page of settings, its values changed. */
const settings = async (id: string, values: Record<string, string>) => phone.call("PUT", `${at}/${id}`, { body: { values: { ...(await get(`${id}/form`)).values, ...values } } });
const saved = async () => bookingSetup((await world.store.getAppById(phone.app.id))!);
const texts = (body: unknown) => textsOf(body).join("\n");
/** Only this area's: every app type has more (stories). */
const mine = (i: { id: string }) => BOOK.some((x) => x.id === i.id);
const KEY = /^[a-z][A-Za-z]*\.[a-zA-Z_.]+$/;

/** A class on Monday at 18:00 with one person in it, and a member. */
async function gymDay() {
  const user = (await world.store.createHostedUser({ appId: phone.app.id, phone: "+905551112233", name: "Deniz", email: "deniz@mail.test", city: null, now: NOW }))!;
  const session = (await world.store.createClassSession({ appId: phone.app.id, templateId: 5, serviceId: 2, staffId: 4, serviceName: "Yoga", staffName: "Selin", startAt: new Date(Date.now() + 3 * 86_400_000), endAt: new Date(Date.now() + 3 * 86_400_000 + 3_600_000), capacity: 2, bookedCount: 0, status: "scheduled", createdAt: NOW, updatedAt: NOW }))!;
  const membership = await world.store.createMembership({ appId: phone.app.id, userId: user.id, planId: 7, planName: "Five", period: "pack", creditsLeft: 5, status: "active", startsAt: days(-10), endsAt: null, orderId: null, createdAt: NOW, updatedAt: NOW });
  const booked = await world.store.bookClass({ appId: phone.app.id, sessionId: session.id, userId: user.id, customerName: "Deniz", customerPhone: user.phone, customerEmail: user.email, membershipRequired: true, now: NOW } as never);
  expect(booked).toMatchObject({ ok: true });
  return { user, session, membership };
}

describe("315 bookings from the phone", () => {
  it("lists each kind's own pages in its own words", async () => {
    const menu = async () => (await phone.call("GET", at)).body.items.filter(mine).map((i: { id: string; label: string }) => [i.id, i.label]);
    await open(null, null);
    expect(await menu()).toEqual([["services", "Services"], ["team", "Team"], ["service-categories", "Categories"], ["booking-questions", "Booking questions"], ["booking-rules", "Booking rules"], ["card-gateway", "Card payments"], ["ways-to-pay", "Bank transfer and your own method"]]);
    await open("clinic", null);
    expect(Object.fromEntries(await menu())).toMatchObject({ team: "Doctors", "booking-questions": "Intake form" });
    await open("fitness", null);
    expect(Object.fromEntries(await menu())).toMatchObject({ services: "Classes", team: "Coaches", timetable: "Timetable", classes: "Coming classes", "membership-plans": "Membership plans", members: "Members", "membership-rules": "Rules for booking classes" });
    // A studio of another kind with a timetable has them too.
    await open(null);
    expect(Object.fromEntries(await menu())).toHaveProperty("timetable");
    // From a booking plugin: nothing is kept here.
    phone = await phoneWith({ appType: "booking", connector: null });
    expect((await phone.call("GET", `apps/${phone.app.id}/content`)).body.items.map((i: { id: string }) => i.id)).not.toContain("services");
  });

  it("speaks Arabic and Turkish on every page and form", async () => {
    for (const language of ["ar", "tr"] as const) {
      await open("fitness", SETUP, language);
      const { session, membership } = await gymDay();
      const items = (await phone.call("GET", at)).body.items.filter(mine) as { id: string; label: string; single: boolean }[];
      const pages: Record<string, string> = { services: "2", team: "4", "service-categories": "1", "booking-questions": "level", timetable: "5", "membership-plans": "7", classes: String(session.id), members: String(membership.id) };
      for (const i of items) {
        const forms = i.single ? [await get(`${i.id}/form`)] : i.id === "classes" || i.id === "card-gateway" ? [] : [await get(`${i.id}/form`)];
        const views = i.single || !pages[i.id] ? [] : [await get(i.id), await get(`${i.id}/items/${pages[i.id]}`)];
        for (const text of [i.label, ...[...forms, ...views].flatMap(textsOf)]) {
          expect(text, `${language} ${i.id}`).not.toMatch(KEY);
          expect(text, `${language} ${i.id}`).not.toMatch(/<\/?[a-z]+>|\{[a-z]+\}/i);
        }
        if (language === "ar") {
          for (const f of forms.flatMap((x) => x.fields)) expect(f.label, `${i.id}.${f.name}`).toMatch(/[\u0600-\u06ff]/);
          for (const s of views.flatMap((x) => x.sections ?? [])) for (const label of [s.title, ...s.facts.map((f: { label: string }) => f.label)]) if (label) expect(label, i.id).toMatch(/[\u0600-\u06ff]/);
          for (const a of views.flatMap((x) => x.actions ?? [])) expect(a.label).toMatch(/[\u0600-\u06ff]/);
        }
      }
    }
  });

  it("adds a service, shows it in full, changes and deletes it", async () => {
    await open(null);
    const made = await phone.save("services", { name: "Haircut", duration: "40", price: "250", categoryId: "1", description: "Wash and cut", color: "#112233" });
    expect(made).toMatchObject({ status: 201, body: { id: "20", message: "Added “Haircut”. Choose who provides it under Team." } });
    const yoga = await get("services/items/2");
    expect(yoga).toMatchObject({ title: "Yoga", can_edit: true, can_delete: true, status: { label: "Customers can book it" }, link: `https://yallapp.test/a/${phone.app.id}/service/2` });
    expect(yoga.image_urls).toHaveLength(1);
    expect(texts(yoga)).toMatch(/Group[\s\S]*60[\s\S]*150[\s\S]*#1D6B48[\s\S]*Slow and calm[\s\S]*Selin[\s\S]*Trainer[\s\S]*Monday 18:00/);
    expect((await phone.save("services", { name: "Yoga flow", price: "", active: "" }, { item: "2" })).status).toBe(200);
    // Its photo stays.
    expect((await saved()).services[0]).toMatchObject({ name: "Yoga flow", priceCents: 0, active: false, categoryId: 1, description: "Slow and calm", imageAssetId: SETUP.services[0]!.imageAssetId });
    expect((await get("services", { filter: "hidden" })).items.map((i: { title: string; status: { label: string } }) => [i.title, i.status.label])).toEqual([["Yoga flow", "Timetable only"], ["Spin", "Hidden"]]);
    expect((await phone.save("services", { name: "", duration: "2" })).body.errors).toEqual({ name: "Enter a name of up to 80 characters.", duration: "Enter 5 to 720 minutes." });
    expect((await phone.call("DELETE", `${at}/services/items/3`)).status).toBe(204);
    expect((await saved()).staff[0]!.serviceIds).toEqual([2]);
    expect((await phone.call("DELETE", `${at}/services/items/3`)).status).toBe(404);
    expect((await phone.call("GET", `${at}/services/items/99`)).status).toBe(404);
  });

  it("adds the first own service next to the samples", async () => {
    await open(null, { ...SETUP, services: SETUP.services.map((s) => ({ ...s, sample: true })) });
    expect((await get("services")).items[0].meta).toEqual(["Group", "Sample"]);
    // The dashboard then asks about the samples on its page; the phone opens the new one.
    expect(await phone.save("services", { name: "Haircut" })).toMatchObject({ status: 201, body: { id: "20" } });
    await phone.save("services", {}, { item: "2" });
    expect((await saved()).services[0]!.sample).toBe(false);
  });

  it("brings services in from a table, and takes the samples out at once", async () => {
    await open(null, { ...SETUP, services: SETUP.services.map((s) => ({ ...s, sample: s.id === 3 })) });
    expect((await settings("services-import", { table: "name,price,duration\nHaircut,200,30" })).body.message).toMatch(/^Imported: 1 added/);
    expect((await saved()).services.map((s) => s.name)).toEqual(["Yoga", "Spin", "Haircut"]);
    expect((await get("services")).head[0].actions[0].id).toBe("samples_out");
    expect((await act("services", "samples_out")).status).toBe(200);
    expect((await saved()).services.map((s) => s.name)).toEqual(["Yoga", "Haircut"]);
  });

  it("adds a doctor with their services, week and days off", async () => {
    await open("clinic");
    const form = await get("team/form");
    expect(form.title).toBe("Add a doctor");
    expect(form.values).toMatchObject({ open1: "on", open0: "", start1: "09:00", service_2: "" });
    const made = await phone.save("team", { name: "Dr Nur", title: "Dentist", specialties: "Implants, Children", languages: "Arabic", bio: "Kind.", service_2: "on", open1: "", open6: "on", start6: "10:00", end6: "14:00" }, { rows: { daysOff: [{ date: "2027-01-02" }, { date: "2027-01-01" }] } });
    expect(made.status).toBe(201);
    const nur = (await saved()).staff[1]!;
    expect(nur).toMatchObject({ name: "Dr Nur", title: "Dentist", serviceIds: [2], specialties: ["Implants", "Children"], languages: ["Arabic"], bio: "Kind.", daysOff: ["2027-01-01", "2027-01-02"], active: true });
    expect(nur.hours[1]).toEqual([]);
    expect(nur.hours[6]).toEqual([{ start: "10:00", end: "14:00" }]);
    const page = await get(`team/items/${nur.id}`);
    expect(texts(page)).toMatch(/Dentist[\s\S]*Implants · Children[\s\S]*Arabic[\s\S]*Kind\.[\s\S]*Yoga[\s\S]*Saturday\n10:00–14:00[\s\S]*Jan 1, 2027/);
    // The messages stand by the fields the phone has.
    const refused = await phone.save("team", { service_2: "", ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((d) => [`open${d}`, ""])) }, { item: String(nur.id), rows: { daysOff: [{ date: "soon" }] } });
    expect(refused.body.errors).toEqual({ services: "Choose at least one service.", hours: "Open at least one day.", daysOff: "Write dates like 2026-12-31, one per line." });
    expect((await phone.save("team", { active: "" }, { item: String(nur.id) })).status).toBe(200);
    expect((await saved()).staff[1]).toMatchObject({ active: false, serviceIds: [2], daysOff: ["2027-01-01", "2027-01-02"] });
    expect((await phone.call("DELETE", `${at}/team/items/${nur.id}`)).status).toBe(204);
    expect((await saved()).staff).toHaveLength(1);
  });

  it("adds and deletes categories, and orders the questions", async () => {
    await open("clinic");
    expect((await phone.save("service-categories", { name: "x" })).body.errors.name).toBe("Enter a name of up to 60 characters.");
    expect((await phone.save("service-categories", { name: "Children" })).body).toMatchObject({ id: "20" });
    expect(await get("service-categories/items/1")).toMatchObject({ title: "Group", can_edit: false, can_delete: true });
    expect((await phone.call("GET", `${at}/service-categories/form`, { query: { item: "1" } })).status).toBe(404);
    expect((await phone.call("DELETE", `${at}/service-categories/items/1`)).status).toBe(204);
    expect((await saved()).services[0]!.categoryId).toBeNull();

    expect((await phone.save("booking-questions", { label: "Allergies?", type: "choice", options: "Yes" })).body.errors.options).toBe("Write 2 to 20 options, one per line.");
    expect((await phone.save("booking-questions", { label: "Allergies?", type: "choice", options: "Yes\nNo", required: "on" })).body).toMatchObject({ id: "allergies" });
    const order = async () => (await saved()).intakeFields.map((f) => f.id);
    const move = (id: string, step: string) => phone.call("POST", `${at}/booking-questions/items/${id}/move`, { body: { step } });
    expect((await move("allergies", "up")).status).toBe(204);
    expect(await order()).toEqual(["goal", "allergies", "level"]);
    await move("goal", "down");
    expect(await order()).toEqual(["allergies", "goal", "level"]);
    // The ends stay: nothing is lost by a move too far.
    await move("level", "down");
    await move("allergies", "up");
    expect(await order()).toEqual(["allergies", "goal", "level"]);
    expect(texts(await get("booking-questions/items/allergies"))).toMatch(/One of a list[\s\S]*Must be answered\nYes[\s\S]*No/);
    expect((await phone.save("booking-questions", { required: "" }, { item: "allergies" })).status).toBe(200);
    expect((await saved()).intakeFields[0]).toMatchObject({ id: "allergies", required: false, options: ["Yes", "No"] });
    expect((await phone.call("DELETE", `${at}/booking-questions/items/goal`)).status).toBe(204);
    expect(await order()).toEqual(["allergies", "level"]);
  });

  it("saves the booking rules and whether classes need a membership", async () => {
    await open("fitness");
    const form = await get("booking-rules/form");
    expect(form.fields.find((f: { name: string }) => f.name === "timezone").options.length).toBeGreaterThan(300);
    expect(form.fields.find((f: { name: string }) => f.name === "currency").options).toContainEqual({ value: "EGP", label: "Egyptian Pound · EGP · E£" });
    expect((await settings("booking-rules", { timezone: "Africa/Cairo", currency: "EGP", slotStep: "15", minHoursAhead: "3", maxDaysAhead: "20", cancelHours: "", autoApprove: "on", notes: "" })).body.message).toBe("Booking rules saved. The app uses them now.");
    expect((await saved()).rules).toEqual({ timezone: "Africa/Cairo", currency: "EGP", slotStepMinutes: 15, minMinutesAhead: 180, maxDaysAhead: 20, cancelBeforeMinutes: null, autoApprove: true, notes: false });
    expect((await settings("booking-rules", { maxDaysAhead: "900" })).body.errors).toEqual({ maxDaysAhead: "Enter 1 to 365 days." });
    const rule = (await get("membership-rules/form")).fields[0];
    expect(rule).toMatchObject({ label: "Classes need a membership" });
    expect(rule.hint).toMatch(/^Off: anyone/);
    await settings("membership-rules", { membershipRequired: "on" });
    expect((await saved()).membershipRequired).toBe(true);
  });

  it("runs the timetable: adds a class, its coming weeks, who booked, and cancels one", async () => {
    await open("fitness");
    expect((await phone.save("timetable", { staffId: "" })).body.errors).toEqual({ staffId: "Choose a coach." });
    const made = await phone.save("timetable", { serviceId: "3", staffId: "4", weekday: "3", time: "07:30", duration: "45", capacity: "10" });
    expect(made.body).toMatchObject({ id: "20", message: "Added Spin to the timetable. Its classes for the next 8 weeks are in the app." });
    // Seven once this week's class is over (a Wednesday after 07:30).
    expect((await world.store.listClassSessions({ appId: phone.app.id })).filter((s) => s.templateId === 20).length).toBeGreaterThanOrEqual(7);
    expect((await get("timetable", { filter: "3" })).items).toMatchObject([{ title: "Spin", subtitle: "Wednesday 07:30", meta: ["Selin · 45 min · 10 spots"] }]);
    expect((await get("timetable/items/20")).sections.at(-1).lines.length).toBeGreaterThanOrEqual(7);
    await phone.save("timetable", { active: "" }, { item: "20" });
    expect((await saved()).classTemplates[1]).toMatchObject({ active: false, capacity: 10, time: "07:30" });
    expect((await phone.call("DELETE", `${at}/timetable/items/20`)).status).toBe(204);
    expect((await saved()).classTemplates).toHaveLength(1);

    const { session, membership } = await gymDay();
    const id = String(session.id);
    const page = await get(`classes/items/${id}`);
    expect(page).toMatchObject({ title: "Yoga", status: { label: "1 of 2 booked" }, children: [{ collection: "class-bookings", count: 1 }] });
    expect(page.sections.at(-1)).toMatchObject({ title: "Who's coming (1)", lines: [{ title: "Deniz", detail: "+905551112233 · deniz@mail.test" }] });
    const who = await get("class-bookings", { parent: id });
    const person = await get(`class-bookings/items/${who.items[0].id}`, { parent: id });
    expect(person.sections[0].facts).toEqual(expect.arrayContaining([{ label: "Phone", value: "+905551112233", kind: "phone" }, { label: "Plan", value: "Five", kind: "text" }]));
    // Another class's people aren't answered here.
    expect((await phone.call("GET", `${at}/class-bookings/items/${who.items[0].id}`, { query: { parent: "999" } })).status).toBe(404);
    expect((await world.store.getMembership(phone.app.id, membership.id))!.creditsLeft).toBe(4);
    const off = await act(`classes/items/${id}`, "cancel");
    expect(off.body.item).toMatchObject({ status: { label: "Cancelled" }, actions: [] });
    expect((await world.store.getMembership(phone.app.id, membership.id))!.creditsLeft).toBe(5);
    expect((await act(`classes/items/${id}`, "cancel")).status).toBe(404);
  });

  it("puts each coming class in its week", async () => {
    await open("fitness");
    // NOW is Monday 12 October 2026, 13:00 in Istanbul.
    for (const [i, start] of ["2026-10-12T15:00:00Z", "2026-10-18T20:59:00Z", "2026-10-18T21:00:00Z", "2026-12-06T20:00:00Z"].entries())
      await world.store.createClassSession({ appId: phone.app.id, templateId: 100 + i, serviceId: 2, staffId: 4, serviceName: `C${i}`, staffName: "Selin", startAt: new Date(start), endAt: new Date(start), capacity: 5, bookedCount: 0, status: "scheduled", createdAt: NOW, updatedAt: NOW });
    const list = await get("classes");
    expect(list.filters.map((f: { label: string; count: number }) => [f.label, f.count])).toEqual([["Coming 7 days", 2], ["Week of Mon 19 Oct", 1], ...["26 Oct", "2 Nov", "9 Nov", "16 Nov", "23 Nov"].map((d) => [`Week of Mon ${d}`, 0]), ["Week of Mon 30 Nov", 1]]);
  });

  it("sells plans, takes one off sale and never deletes it", async () => {
    await open("fitness");
    expect((await phone.save("membership-plans", { name: "Pack", period: "pack", price: "0" })).body.errors).toEqual({ price: "Enter a price, like 1500.", credits: "A class pack needs a number of classes." });
    expect((await phone.save("membership-plans", { name: "Year", period: "year", price: "9000", description: "All year" })).body).toMatchObject({ id: "20" });
    const page = await get("membership-plans/items/20");
    expect(page).toMatchObject({ title: "Year", can_delete: false, status: { label: "On sale in the app" } });
    expect(texts(page)).toMatch(/9,000[\s\S]*Yearly[\s\S]*Unlimited classes[\s\S]*All year/);
    await phone.save("membership-plans", { active: "" }, { item: "20" });
    expect((await saved()).membershipPlans[2]).toMatchObject({ active: false, priceCents: 900000, credits: null, description: "All year" });
    expect((await phone.call("DELETE", `${at}/membership-plans/items/20`)).status).toBe(404);
  });

  it("gives a membership, adds classes, freezes, checks in and ends it", async () => {
    await open("fitness");
    const { user } = await gymDay();
    expect((await phone.save("members", { who: "+905559999999", planId: "6" })).body.errors.who).toBe("No one with this number or address has signed in to your app yet.");
    const made = await phone.save("members", { who: "+90 555 111 22 33", planId: "7" });
    expect(made).toMatchObject({ status: 201, body: { message: "Deniz now has “Five”." } });
    const id = made.body.id as string;
    expect((await world.store.getMembership(phone.app.id, Number(id)))!).toMatchObject({ userId: user.id, planId: 7, creditsLeft: 5 });
    const item = `members/items/${id}`;
    // It started now, on the machine's clock: a week ago for the phone's.
    (world.store as unknown as { memberships: Map<number, { startsAt: Date }> }).memberships.get(Number(id))!.startsAt = days(-7);

    const page = await get(item);
    expect(page).toMatchObject({ title: "Deniz", subtitle: "Five", can_edit: false, can_delete: false, status: { label: "Active" } });
    expect(page.actions.map((a: { id: string; label: string }) => [a.id, a.label])).toEqual([["check-in", "Check in"], ["credits", "Add classes"], ["freeze", "Freeze"], ["end", "End membership"]]);
    expect(texts(page)).toMatch(/\+905551112233[\s\S]*deniz@mail\.test[\s\S]*Class pack \(no end date\)[\s\S]*Classes left\n5[\s\S]*added here[\s\S]*Yoga/);
    expect((await get("members", { q: "deniz", filter: "active" })).total).toBe(2);
    expect((await get("members", { q: "five" })).total).toBe(2);
    expect((await get("members", { q: "nobody" })).total).toBe(0);
    expect((await get("members", { filter: "frozen" })).total).toBe(0);

    expect((await act(item, "credits", { credits: "0" })).body.errors.credits).toMatch(/^Enter a number of classes/);
    expect((await act(item, "credits", { credits: "3" })).body).toMatchObject({ message: "Added 3 classes." });
    expect((await act(item, "credits", { credits: "-1" })).body).toMatchObject({ message: "Took away 1 class." });
    expect((await world.store.getMembership(phone.app.id, Number(id)))!.creditsLeft).toBe(7);

    expect((await act(item, "check-in")).body.message).toBe("Welcome in");
    expect((await act(item, "check-in"))).toMatchObject({ status: 409, body: { message: expect.stringMatching(/^Already checked in today at \d\d:\d\d$/) } });

    expect((await act(item, "freeze", { from: "2020-01-01", until: "" })).body.errors.from).toBe("Choose today or a later day.");
    const frozen = await act(item, "freeze", { from: new Date(Date.now() + 5 * 86_400_000).toISOString().slice(0, 10), until: "" });
    expect(frozen.body.message).toBe("The membership is frozen.");
    expect(frozen.body.item.actions.map((a: { id: string }) => a.id)).toContain("unfreeze");
    expect(texts(frozen.body.item)).toContain("Freezes on");
    const free = await act(item, "unfreeze");
    expect(free.body.item.actions.map((a: { id: string }) => a.id)).not.toContain("unfreeze");

    const ended = await act(item, "end");
    expect(ended.body.item).toMatchObject({ status: { label: "Cancelled" }, actions: [] });
    expect((await world.store.getMembership(phone.app.id, Number(id)))!.status).toBe("cancelled");
  });

  it("keeps the door for gyms, and each business to its own", async () => {
    await open(null);
    const { membership, session } = await gymDay();
    expect((await get(`members/items/${membership.id}`)).actions.map((a: { id: string }) => a.id)).not.toContain("check-in");
    const store = world.store;
    const other = { ...phone.app, id: "00000000-0000-4000-8000-0000000000bb", bookingSetup: { ...structuredClone(SETUP), services: [] } };
    await store.createApp(other);
    const theirs = `apps/${other.id}/content`;
    phone.app.id = other.id;
    at = theirs;
    // A second app of the same business: none of the first one's entries.
    for (const path of ["services/items/2", `members/items/${membership.id}`, `classes/items/${session.id}`]) expect((await phone.call("GET", `${theirs}/${path}`)).status, path).toBe(404);
    expect((await phone.call("DELETE", `${theirs}/services/items/2`)).status).toBe(404);
    expect((await phone.call("GET", `${theirs}/events`)).status).toBe(404);
  });
});
