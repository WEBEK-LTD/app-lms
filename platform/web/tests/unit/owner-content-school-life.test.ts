import { act, add, at, item, list, openSchool, phone, remove, school } from "./owner-content-school-kit";
import { openedFile, textsOf, world } from "./owner-content-kit";
import { beforeEach, describe, expect, it } from "vitest";
import { NOW } from "./helpers";

/** 315 A school's days in Yallapp Business: calendar, check-in, behaviour, slips, excuses, news, the syllabus, reports, buses, the library and the settings. */

beforeEach(() => openSchool());

const ids = (body: { items: { id: string }[] }) => body.items.map((i) => i.id);
const actionsOf = (body: { actions: { id: string }[] }) => body.actions.map((a) => a.id);

describe("315 a school's days from the phone", () => {
  it("puts an event on the calendar, changes it and deletes it", async () => {
    const { klass } = await school();
    const id = await add("school-calendar", { title: "Science fair", startsOn: "2026-10-20", starts: "10:00", ends: "12:00", place: "Hall", for: `class:${klass}`, notes: "Bring a project" });
    expect((await list("school-calendar", { filter: "upcoming" })).items[0]).toMatchObject({ title: "Science fair", meta: ["Hall", "Class Grade 5 A", "Bring a project"] });
    expect((await phone.save("school-calendar", { kind: "holiday", title: "Mid-term break", starts: "", ends: "", endsOn: "2026-10-22" }, { item: id })).status).toBe(200);
    expect(await world.store.getSchoolEvent(phone.app.id, Number(id))).toMatchObject({ kind: "holiday", endsOn: "2026-10-22", startMinute: null, place: "Hall", classId: Number(klass) });
    expect((await phone.save("school-calendar", { title: "" })).body.errors.title).toBeTruthy();
    expect((await remove("school-calendar", id)).status).toBe(204);
    expect(await world.store.listSchoolEvents(phone.app.id)).toEqual([]);
  });

  it("turns check-in on, shows the day's board and corrects a day with a reason", async () => {
    const { omar } = await school();
    expect((await phone.save("checkin-settings", { on: "on", methods: "qr", parentAlerts: "on" })).status).toBe(200);
    expect((await world.store.getSchoolSettings(phone.app.id))!.checkin).toMatchObject({ on: true, methods: "qr", parentAlerts: true });
    const board = await list("checkin", { filter: "student" });
    expect(board.items).toHaveLength(2);
    const id = `${omar}_2026-10-12`;
    const page = await item("checkin", id);
    expect(actionsOf(page)).toEqual(["correct"]);
    expect((await act("checkin", id, "correct", { mark: "present", inTime: "", reason: "Forgot" })).body.errors.inTime).toBe("Enter the time they came in.");
    const done = await act("checkin", id, "correct", { mark: "present", inTime: "07:40", outTime: "", reason: "Forgot the phone" });
    expect(done.body.message).toBe("Corrected. The reason is kept on the day's record.");
    expect(textsOf(done.body.item)).toEqual(expect.arrayContaining(["In 07:40 · office", "Came in — → 07:40"]));
    expect(await world.store.getSchoolCheckin(phone.app.id, Number(omar), "2026-10-12")).toMatchObject({ inMethod: "office", corrections: [{ reason: "Forgot the phone" }] });
    // The same day from their own page, and in the month's report.
    expect(ids(await list("checkin-days", { parent: omar }))).toContain(id);
    expect(textsOf(await item("checkin-report", `${omar}_2026-10`))).toEqual(expect.arrayContaining(["In 07:40 · office"]));
    expect((await list("checkin-report", { q: "omar" })).items).toHaveLength(1);
    // 326 The month as a table and a spreadsheet, for everyone or one kind of them.
    const month = await item("checkin-sheet", "page");
    expect(month.sections[0].table.rows.map((r: { cells: string[] }) => r.cells[0])).toEqual(expect.arrayContaining(["Omar Hassan", "Mona Adel"]));
    const sheet = await openedFile(phone, "checkin-sheet/items/page/files/csv", { "pick.role": "student" });
    expect(sheet.name).toBe("check-ins-2026-10-student.csv");
    expect(sheet.text).toContain("Omar Hassan");
    expect(sheet.text).not.toContain("Mona Adel");
    // Another day's board.
    const day = await item("checkin-dates", "2026-10-11");
    expect(day.children).toEqual([{ collection: "checkin", label: "Everyone on this day", count: 3, icon: expect.any(String) }]);
    expect(ids(await list("checkin", { parent: "2026-10-11" }))).toContain(`${omar}_2026-10-11`);
    expect((await phone.call("GET", `${at}/checkin/items/${omar}_2026-10-13`)).status).toBe(404);
  });

  it("shows the gate's codes and makes new ones", async () => {
    await phone.save("checkin-settings", { on: "on", methods: "qr" });
    const before = await item("checkin-gate", "gate");
    const codes = (body: { sections: { lines: { title: string }[] }[] }) => body.sections.flatMap((s) => s.lines.map((l) => l.title));
    expect(codes(before)).toHaveLength(20);
    expect(codes(before)[0]).toMatch(/^\d{3} \d{3}$/);
    const key = (await world.store.getSchoolSettings(phone.app.id))!.checkin!.gateKey;
    const after = await act("checkin-gate", "gate", "newCodes");
    expect(after.status).toBe(200);
    expect((await world.store.getSchoolSettings(phone.app.id))!.checkin!.gateKey).toBe(key + 1);
    expect(codes(after.body.item)[0]).not.toBe(codes(before)[0]);
  });

  it("writes a merit, keeps the categories and reports on a period", async () => {
    const { omar } = await school();
    const category = await add("behaviour-categories", { name: "Helping others", kind: "positive", points: "3" });
    const id = await add("behaviour", { categoryId: category, note: "Carried the books" }, { parent: omar });
    expect((await list("behaviour", { filter: "positive" })).items[0]).toMatchObject({ title: "Omar Hassan", subtitle: "Helping others", status: { label: "+3", tone: "good" } });
    expect(textsOf(await item("behaviour", id))).toEqual(expect.arrayContaining(["Carried the books", "Grade 5 A"]));
    const report = await item("behaviour-report", "term");
    expect(report.sections.find((s: { title: string }) => s.title === "By class").lines).toEqual([expect.objectContaining({ title: "Grade 5 A", amount: "+3" })]);
    expect((await list("behaviour-report")).items).toHaveLength(13);
    expect((await phone.save("behaviour-categories", { points: "5" }, { item: category })).status).toBe(200);
    expect((await world.store.listSchoolBehaviourCategories(phone.app.id)).find((c) => c.id === Number(category))).toMatchObject({ name: "Helping others", points: 5 });
    expect((await phone.save("behaviour", { studentId: "", categoryId: "" })).body.errors).toMatchObject({ studentId: "Choose a student.", categoryId: "Choose one of the school's categories." });
    expect((await remove("behaviour", id)).status).toBe(204);
    expect((await remove("behaviour-categories", category)).status).toBe(204);
    expect((await phone.save("behaviour-settings", { behaviourAlerts: "negative" })).status).toBe(200);
    expect((await world.store.getSchoolSettings(phone.app.id))!.behaviourAlerts).toBe("negative");
  });

  it("sends a slip, shows who answered and deletes it", async () => {
    const { klass, omar, parent } = await school();
    const id = await add("slips", { title: "Museum trip", details: "By bus", dueOn: "2026-10-18", audience: `class:${klass}`, feeNote: "150 at the office" });
    await world.store.saveSchoolSlipAnswer({ appId: phone.app.id, slipId: Number(id), studentId: Number(omar), answer: "yes", signedName: "Hassan Ali", parentId: Number(parent), answeredAt: NOW });
    expect((await list("slips", { filter: "open" })).items[0]).toMatchObject({ title: "Museum trip", meta: ["Yes 1 · No 0 · Not yet 1", "Fee: 150 at the office"] });
    const page = await item("slips", id);
    expect(page.sections.find((s: { title: string }) => s.title === "Signed yes (1)").lines[0].title).toBe("Omar Hassan");
    expect(page.sections.find((s: { title: string }) => s.title === "Not answered (1)").lines[0].title).toBe("Lina Samy");
    expect((await phone.save("slips", { title: "Science museum" }, { item: id })).status).toBe(200);
    expect(await world.store.getSchoolSlip(phone.app.id, Number(id))).toMatchObject({ title: "Science museum", details: "By bus", feeNote: "150 at the office", classId: Number(klass) });
    expect((await remove("slips", id)).status).toBe(204);
    expect(await world.store.listSchoolSlips(phone.app.id)).toEqual([]);
  });

  it("accepts an excuse, or declines it with a reason", async () => {
    const { omar, parent } = await school();
    const e = await world.store.createSchoolExcuse({ appId: phone.app.id, studentId: Number(omar), parentId: Number(parent), startsOn: "2026-10-12", endsOn: "2026-10-13", reason: "Fever", file: { fileId: "11111111-1111-4111-8111-111111111111", name: "note.jpg", kind: "image" }, status: "pending", answer: null, answeredBy: null, answeredAt: null, createdAt: NOW, updatedAt: NOW });
    expect((await list("excuses")).items[0]).toMatchObject({ title: "Omar Hassan", waiting: true });
    const page = await item("excuses", String(e.id));
    expect(page.image_urls).toEqual(["https://yallapp.test/m/11111111-1111-4111-8111-111111111111"]);
    expect(textsOf(page)).toEqual(expect.arrayContaining(["Fever", "Hassan Ali", "+201007654321"]));
    expect((await act("excuses", String(e.id), "decline")).body.errors.note).toBe("Write why it is declined.");
    expect((await act("excuses", String(e.id), "accept", { note: "" })).body.item.status.label).toBe("Accepted");
    expect(await world.store.getSchoolExcuse(phone.app.id, e.id)).toMatchObject({ status: "accepted" });
    expect((await act("excuses", String(e.id), "accept")).status).toBe(404);
  });

  it("posts news to a class, and removes the samples", async () => {
    const { klass } = await school();
    const id = await add("school-news", { to: `class:${klass}`, title: "Books day", body: "Bring your favourite book." });
    expect(await item("school-news", id)).toMatchObject({ title: "Books day", subtitle: "Whole class: Grade 5 A", can_edit: false });
    const sample = await world.store.createSchoolAnnouncement({ appId: phone.app.id, audience: "school", classId: null, studentId: null, title: "Welcome", body: "Hello", teacherId: null, sample: true, createdAt: NOW });
    expect((await item("school-news", String(sample.id))).status.label).toBe("Sample");
    expect((await act("school-news", String(sample.id), "removeSamples")).status).toBe(200);
    expect((await world.store.listSchoolAnnouncements(phone.app.id)).map((a) => a.title)).toEqual(["Books day"]);
    expect((await phone.save("school-news", { title: "", body: "" })).body.errors).toMatchObject({ title: "Give it a title.", body: "Write the news." });
    expect((await remove("school-news", id)).status).toBe(204);
  });

  it("writes the syllabus and marks what a class covered", async () => {
    const { klass, subject } = await school();
    const course = (await list("syllabus")).items[0].id;
    const unit = await add("syllabus-units", { title: "Fractions" }, { parent: course });
    const second = await add("syllabus-units", { title: "Shapes" }, { parent: course });
    expect((await phone.call("POST", `${at}/syllabus-units/items/${second}/move`, { body: { step: "up", parent: course } })).status).toBe(204);
    expect(ids(await list("syllabus-units", { parent: course }))).toEqual([second, unit]);
    const topic = await add("syllabus-topics", { title: "Adding fractions", startsOn: "2026-10-04", endsOn: "2026-10-08" }, { parent: unit });
    const later = await add("syllabus-topics", { title: "Subtracting", startsOn: "2026-10-11", endsOn: "2026-10-15" }, { parent: unit });
    expect((await phone.call("POST", `${at}/syllabus-topics/items/${later}/move`, { body: { step: "up", parent: unit } })).status).toBe(204);
    expect(ids(await list("syllabus-topics", { parent: unit }))).toEqual([later, topic]);
    expect((await phone.save("syllabus-topics", { title: "Adding" }, { item: topic })).status).toBe(200);
    expect((await phone.save("syllabus-units", { title: "Fractions I" }, { item: unit })).status).toBe(200);
    expect(textsOf(await item("syllabus", course))).toEqual(expect.arrayContaining(["Unit 2: Fractions I", "Adding"]));
    const progress = (await list("syllabus-progress")).items[0];
    expect(progress).toMatchObject({ id: `${klass}-${subject}`, status: { label: "Behind the plan by 1 lesson", tone: "bad" } });
    expect((await act("progress-topics", topic, "mark", { coveredOn: "2026-10-09", note: "Twice" }, progress.id)).status).toBe(200);
    expect(await world.store.listSchoolTopicProgress(phone.app.id, { classId: Number(klass) })).toMatchObject([{ topicId: Number(topic), coveredOn: "2026-10-09", note: "Twice" }]);
    expect((await act("progress-topics", topic, "unmark", {}, progress.id)).status).toBe(200);
    expect(await world.store.listSchoolTopicProgress(phone.app.id, { classId: Number(klass) })).toEqual([]);
    expect((await remove("syllabus-topics", topic, unit)).status).toBe(204);
    expect((await remove("syllabus-units", unit, course)).status).toBe(204);
    expect((await phone.save("syllabus-import", { rows: "grade,subject,unit,topic,from,to\nGrade 5,Mathematics,Numbers,Counting,2026-10-04,2026-10-08" })).body.message).toBe("Imported: 1 added, 0 updated.");
  });

  it("makes a report template with its fields, ready-made ones in the person's language", async () => {
    const id = await add("report-templates", { name: "End of term", kind: "student" });
    const one = await add("report-fields", { label: "Behaviour", type: "rating", required: "on" }, { parent: id });
    const two = await add("report-fields", { label: "Level", type: "choice", options: "Good\nWeak" }, { parent: id });
    expect((await phone.call("POST", `${at}/report-fields/items/${two}/move`, { body: { step: "up", parent: id } })).status).toBe(204);
    expect((await world.store.getSchoolReportTemplate(phone.app.id, Number(id)))!.fields).toMatchObject([{ id: two, options: ["Good", "Weak"] }, { id: one, type: "rating", required: true }]);
    expect((await phone.save("report-templates", { name: "Term report" }, { item: id })).status).toBe(200);
    expect(await world.store.getSchoolReportTemplate(phone.app.id, Number(id))).toMatchObject({ name: "Term report", kind: "student", fields: [{ id: two }, { id: one }] });
    expect((await remove("report-fields", two, id)).status).toBe(204);
    expect((await world.store.getSchoolReportTemplate(phone.app.id, Number(id)))!.fields).toHaveLength(1);
    expect((await remove("report-templates", id)).status).toBe(204);
    await openSchool("ar");
    const ready = await add("report-templates", { kind: "class", ready: "on" });
    const made = (await world.store.getSchoolReportTemplate(phone.app.id, Number(ready)))!;
    expect(made.name).toBe("تقرير فصل");
    expect(made.fields.map((f) => f.type)).toEqual(["text", "rating", "text", "text"]);
    for (const f of made.fields) expect(f.label).toMatch(/[\u0600-\u06ff]/);
  });

  it("reads a teacher's report, sends it back, approves it and shares it", async () => {
    const { teacher, omar, klass } = await school();
    const fields = [{ id: "f1", label: "Behaviour", type: "rating" as const, options: [], required: true }];
    const report = { appId: phone.app.id, kind: "student" as const, templateId: null, templateName: "End of term", fields, answers: { f1: 4 }, teacherId: Number(teacher), teacherName: "Mona Adel", studentId: Number(omar), classId: Number(klass), subjectId: null, periodFrom: null, periodTo: null, comments: [], sentAt: NOW, readAt: null, reviewedAt: null, sharedAt: null, createdAt: NOW, updatedAt: NOW };
    const r = await world.store.createSchoolReport({ ...report, status: "sent" });
    const draft = await world.store.createSchoolReport({ ...report, status: "draft" });
    expect(ids(await list("teacher-reports"))).toEqual([String(r.id)]);
    expect((await phone.call("GET", `${at}/teacher-reports/items/${draft.id}`)).status).toBe(404);
    const page = await item("teacher-reports", String(r.id));
    expect(textsOf(page)).toEqual(expect.arrayContaining(["★★★★ 4 out of 5"]));
    expect((await world.store.getSchoolReport(phone.app.id, r.id))!.readAt).toEqual(NOW);
    expect(actionsOf(page)).toEqual(["approve", "return", "comment"]);
    expect((await act("teacher-reports", String(r.id), "return")).body.errors.text).toBe("Write what the teacher should change.");
    const approved = (await act("teacher-reports", String(r.id), "approve", { text: "Thank you" })).body;
    expect(approved.item.status.label).toBe("Approved");
    expect(actionsOf(approved.item)).toEqual(["return", "comment", "share"]);
    expect(actionsOf((await act("teacher-reports", String(r.id), "share")).body.item)).toContain("unshare");
    expect((await world.store.getSchoolReport(phone.app.id, r.id))!).toMatchObject({ status: "approved", comments: [{ text: "Thank you" }], sharedAt: NOW });
  });

  it("runs a bus route: its stops in order, the students on them and its trips", async () => {
    const { teacher, omar, lina, klass } = await school();
    const route = await add("bus-routes", { name: "Route 1", plate: "abc 123", capacity: "1", driverId: teacher });
    const first = await add("bus-stops", { name: "Nile Street", lat: "30.04", lng: "31.23", morning: "07:10", afternoon: "14:30" }, { parent: route });
    const second = await add("bus-stops", { name: "Square", lat: "30.05", lng: "31.24", morning: "07:20" }, { parent: route });
    expect((await phone.save("bus-stops", { name: "Nowhere", morning: "07:30" }, { parent: route })).body.errors.lat).toMatch(/^Paste the stop's place/);
    expect((await phone.call("POST", `${at}/bus-stops/items/${second}/move`, { body: { step: "up", parent: route } })).status).toBe(204);
    expect(ids(await list("bus-stops", { parent: route }))).toEqual([second, first]);
    expect((await phone.save("bus-stops", { name: "Nile Street corner" }, { item: first })).status).toBe(200);
    expect((await world.store.listSchoolBusStops(phone.app.id)).find((s) => s.id === Number(first))).toMatchObject({ name: "Nile Street corner", lat: 30.04, lng: 31.23, afternoonMinute: 870 });
    // The students of a class, ticked together; no more than the seats.
    const form = (await phone.call("GET", `${at}/bus-riders/form`, { query: { parent: route } })).body;
    expect(form.fields.find((f: { name: string }) => f.name === `students-${klass}`).options.map((o: { value: string }) => o.value).sort()).toEqual([`student-${omar}`, `student-${lina}`].sort());
    expect((await phone.save("bus-riders", { [`student-${omar}`]: "on", [`student-${lina}`]: "on", stopId: first }, { parent: route })).body.message).toMatch(/^This bus has 1 seats/);
    expect((await phone.save("bus-riders", { [`student-${omar}`]: "on", stopId: first }, { parent: route })).status).toBe(201);
    expect((await list("bus-riders", { parent: route })).items[0]).toMatchObject({ title: "Omar Hassan", meta: ["Morning: Nile Street corner", "Afternoon: Nile Street corner"] });
    expect((await act("bus-riders", omar, "afternoon", {}, route)).body.item.actions).toHaveLength(1);
    expect(await world.store.listSchoolBusRiders(phone.app.id, { routeId: Number(route) })).toMatchObject([{ trip: "morning" }]);
    const { run } = await world.store.startSchoolBusRun({ appId: phone.app.id, routeId: Number(route), trip: "morning", date: "2026-10-12", status: "running", startedAt: NOW, endedAt: null, startedBy: Number(teacher), lat: 30.041, lng: 31.231, locatedAt: NOW, passedStopIds: [Number(second)], toldStopIds: [] });
    await world.store.saveSchoolBusMark({ appId: phone.app.id, runId: run.id, studentId: Number(omar), status: "boarded", boardedAt: NOW, offAt: null, markedBy: Number(teacher), updatedAt: NOW });
    expect((await list("bus-trips", { filter: "running" })).items[0]).toMatchObject({ title: "Route 1 · Morning", status: { label: "On a trip now" } });
    const trip = await item("bus-trips", String(run.id));
    expect(trip.sections[0].facts).toEqual(expect.arrayContaining([expect.objectContaining({ kind: "map", value: "30.041,31.231" }), expect.objectContaining({ label: "On the bus", value: "1" })]));
    expect((await phone.save("bus-routes", { capacity: "20", active: "" }, { item: route })).status).toBe(200);
    expect(await world.store.getSchoolBusRoute(phone.app.id, Number(route))).toMatchObject({ capacity: 20, active: false, driverId: Number(teacher) });
    expect((await phone.save("bus-settings", { nearBy: "distance", nearMeters: "800" })).status).toBe(200);
    expect((await world.store.getSchoolSettings(phone.app.id))!.bus).toEqual({ nearBy: "distance", nearMeters: 800, nearMinutes: 5 });
    expect((await remove("bus-stops", first, route)).status).toBe(204);
    expect((await remove("bus-routes", route)).status).toBe(204);
    expect(await world.store.listSchoolBusRoutes(phone.app.id)).toEqual([]);
  });

  it("keeps the library: a book with its cover and copies, lent and returned", async () => {
    await school();
    const book = await add("library-books", { title: "The Little Prince", author: "Saint-Exupéry", category: "Stories", codes: "LP-1\nLP-2" }, { pictures: { cover: { added: [await phone.picture()] } } });
    const page = await item("library-books", book);
    expect(page.image_urls).toHaveLength(1);
    expect(page.children).toMatchObject([{ collection: "library-copies", count: 2 }, { collection: "library-book-loans", count: 0 }]);
    // Saving without touching the cover keeps it; taking it off removes it.
    const cover = (await world.store.getSchoolBook(phone.app.id, Number(book)))!.coverAssetId;
    expect((await phone.save("library-books", { shelf: "A3" }, { item: book })).status).toBe(200);
    expect(await world.store.getSchoolBook(phone.app.id, Number(book))).toMatchObject({ shelf: "A3", coverAssetId: cover, category: "Stories" });
    const copy = await add("library-copies", { codes: "LP-3" }, { parent: book });
    expect((await phone.save("library-loans", { who: "1023", copy: "nothing" })).body.errors.copy).toBe("No copy has this code.");
    const loan = await add("library-loans", { who: "1023", copy: "lp-3" });
    expect((await list("library-loans", { filter: "out" })).items[0]).toMatchObject({ title: "The Little Prince", subtitle: "Omar Hassan · 1023" });
    expect((await item("library-copies", copy, book)).can_delete).toBe(false);
    expect((await act("library-loans", loan, "returned")).body.item.actions).toEqual([]);
    expect((await world.store.listSchoolBookLoans(phone.app.id))[0]!.returnedAt).toEqual(NOW);
    // 326 Brought back to the desk: by the copy's own code.
    await add("library-loans", { who: "1023", copy: "LP-1" });
    const back = (copy: string) => phone.call("POST", `${at}/library-loans/actions/return`, { body: { values: { copy } } });
    expect((await back("nothing")).body.errors.copy).toBeTruthy();
    expect((await back("lp-1")).status).toBe(200);
    expect((await world.store.listSchoolBookLoans(phone.app.id)).every((l) => l.returnedAt)).toBe(true);
    const person = (await world.store.listSchoolPeople(phone.app.id, { role: "student" }))[0]!;
    await world.store.createSchoolBookHold({ appId: phone.app.id, bookId: Number(book), personId: person.id, status: "waiting", copyId: null, readyAt: null, expiresAt: null, createdAt: NOW, updatedAt: NOW });
    expect((await list("library-holds")).items[0]).toMatchObject({ title: "The Little Prince", subtitle: person.name });
    expect((await remove("library-copies", copy, book)).status).toBe(204);
    expect((await phone.save("library-books", {}, { item: book, pictures: { cover: { kept: [], added: [] } } })).status).toBe(200);
    expect((await world.store.getSchoolBook(phone.app.id, Number(book)))!.coverAssetId).toBeNull();
    expect((await phone.save("library-settings", { loanDays: "7" })).status).toBe(200);
    expect((await world.store.getSchoolSettings(phone.app.id))!.library).toMatchObject({ loanDays: 7, holdDays: 3 });
    expect((await phone.save("library-import", { rows: "title,author,copies\nKalila and Dimna,Ibn al-Muqaffa,2" })).body.message).toBe("Added 1 books and 2 copies.");
    expect((await remove("library-books", book)).status).toBe(204);
    expect(await world.store.getSchoolBook(phone.app.id, Number(book))).toBeNull();
  });

  it("saves the school's own settings and its messages, each leaving the other's", async () => {
    expect((await phone.save("school-settings", { timezone: "Asia/Riyadh", currency: "SAR", termName: "First term", termStarts: "2026-09-01", termEnds: "2026-12-20", absenceAlerts: "" })).status).toBe(200);
    expect((await phone.save("school-messages", { with: "parents", startedBy: "both", hoursOn: "on", day1: "on", attachments: "on" })).status).toBe(200);
    expect(await world.store.getSchoolSettings(phone.app.id)).toMatchObject({ timezone: "Asia/Riyadh", currency: "SAR", term: { name: "First term" }, absenceAlerts: false, messages: { with: "parents", startedBy: "both", attachments: true, classBroadcast: false } });
    expect((await phone.save("school-settings", { timezone: "Nowhere" })).body.errors.timezone).toBe("Choose a time zone.");
  });
});
