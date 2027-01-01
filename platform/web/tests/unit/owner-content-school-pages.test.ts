import { add, at, openSchool, phone, school } from "./owner-content-school-kit";
import { textsOf, world } from "./owner-content-kit";
import { beforeEach, describe, expect, it } from "vitest";
import { dashboardMessages } from "@/i18n/dashboard";
import { flattenMessages } from "@/i18n/format";
import { SCHOOL } from "@/lib/owner/content/collections/school";
import { NOW } from "./helpers";

/** 315 Every page of a school with something in it, opened as the phone opens them: lists, entries, their own entries and forms, in Arabic and Turkish. */

/** A university too, with one of everything. */
async function everything() {
  const { klass, subject, teacher, omar, parent } = await school();
  const id = phone.app.id;
  const s = world.store;
  await phone.save("university-settings", { enabled: "on" });
  await phone.save("checkin-settings", { on: "on", methods: "qr" });
  await add("timetable", { weekday: "1", start: "08:30", end: "09:15", subjectId: subject, teacherId: teacher, room: "12" }, { parent: klass });
  await phone.save("attendance", { [`status-${omar}`]: "late" }, { item: klass });
  const homework = await add("homework", { subjectId: subject, title: "H-1", dueOn: "2026-10-20" }, { parent: klass });
  await s.saveSchoolSubmission({ appId: id, homeworkId: Number(homework), studentId: Number(omar), text: "T-1", file: null, submittedAt: NOW, late: true, mark: "9", feedback: "F-1", markedAt: NOW });
  const exam = await add("grades", { classId: klass, subjectId: subject, title: "A-1", date: "2026-10-10", maxScore: "20" });
  await phone.save("grades", { [`score-${omar}`]: "18" }, { item: exam });
  await add("exams", { for: `class:${klass}`, subjectId: subject, date: "2026-11-02", room: "R-1" });
  await add("school-calendar", { title: "E-1", startsOn: "2026-10-20" });
  const kind = await add("behaviour-categories", { name: "C-1", kind: "positive", points: "3" });
  await add("behaviour", { categoryId: kind }, { parent: omar });
  await add("slips", { title: "S-1", dueOn: "2026-10-18" });
  await s.createSchoolExcuse({ appId: id, studentId: Number(omar), parentId: Number(parent), startsOn: "2026-10-01", endsOn: "2026-10-02", reason: "X-1", file: null, status: "accepted", answer: "ok-1", answeredBy: "N-1", answeredAt: NOW, createdAt: NOW, updatedAt: NOW });
  await s.createSchoolLeave({ appId: id, personId: Number(teacher), kind: "annual", startsOn: "2026-10-13", endsOn: "2026-10-14", note: null, file: null, status: "pending", answer: null, answeredBy: null, answeredAt: null, createdAt: NOW, updatedAt: NOW });
  await add("school-news", { title: "W-1", body: "B-1" });
  await phone.save("fees", { to: `class:${klass}`, title: "Fee-1", amount: "4500" });
  await add("pickup-people", { name: "P-1" }, { parent: omar });
  await add("pickup-notes", { name: "P-2" }, { parent: omar });
  const course = (await phone.call("GET", `${at}/syllabus`)).body.items[0].id;
  const unit = await add("syllabus-units", { title: "U-1" }, { parent: course });
  await add("syllabus-topics", { title: "L-1", startsOn: "2026-10-04", endsOn: "2026-10-08" }, { parent: unit });
  await add("report-templates", { kind: "student", ready: "on" });
  const fields = [{ id: "f1", label: "Q-1", type: "rating" as const, options: [], required: true }];
  await s.createSchoolReport({ appId: id, kind: "student", templateId: null, templateName: "RT-1", fields, answers: { f1: 4 }, teacherId: Number(teacher), teacherName: "Mona Adel", studentId: Number(omar), classId: Number(klass), subjectId: Number(subject), periodFrom: "2026-09-01", periodTo: "2026-10-01", status: "approved", comments: [{ by: "teacher", name: "Mona Adel", text: "K-1", at: NOW.toISOString() }], sentAt: NOW, readAt: null, reviewedAt: NOW, sharedAt: null, createdAt: NOW, updatedAt: NOW });
  const route = await add("bus-routes", { name: "BR-1", plate: "123", capacity: "20", driverId: teacher });
  const stop = await add("bus-stops", { name: "BS-1", lat: "30.04", lng: "31.23", morning: "07:10" }, { parent: route });
  await phone.save("bus-riders", { [`student-${omar}`]: "on", stopId: stop }, { parent: route });
  const { run } = await s.startSchoolBusRun({ appId: id, routeId: Number(route), trip: "morning", date: "2026-10-12", status: "running", startedAt: NOW, endedAt: null, startedBy: Number(teacher), lat: 30.04, lng: 31.23, locatedAt: NOW, passedStopIds: [Number(stop)], toldStopIds: [] });
  await s.saveSchoolBusMark({ appId: id, runId: run.id, studentId: Number(omar), status: "off", boardedAt: NOW, offAt: NOW, markedBy: Number(teacher), updatedAt: NOW });
  const book = await add("library-books", { title: "LB-1", author: "LA-1", isbn: "9780156012195", codes: "LC-1\nLC-2" });
  await add("library-loans", { who: "1023", copy: "LC-1" });
  await s.createSchoolBookHold({ appId: id, bookId: Number(book), personId: Number(omar), status: "waiting", copyId: null, readyAt: null, expiresAt: null, createdAt: NOW, updatedAt: NOW });
  await phone.save("salaries", { monthly: "5000", currency: "EGP" }, { item: teacher, rows: { allowances: [{ name: "AL-1", amount: "500" }] } });
  await phone.save("salary-settings", { absenceOn: "on" });
  const advance = await add("salary-advances", { amount: "1000", instalment: "250", startsMonth: "2026-10" }, { parent: teacher });
  await add("advance-repayments", { amount: "100" }, { parent: advance });
  await phone.call("POST", `${at}/salary-months/items/2026-10/actions/make`, { body: { values: {} } });
  const sheet = String((await s.listSchoolPayslips(id))[0]!.id);
  await add("payslip-lines", { kind: "deduction", label: "PL-1", amount: "50" }, { parent: sheet });
  await add("payslip-payments", { amount: "100" }, { parent: sheet });
  const faculty = await add("uni-faculties", { name: "UF-1", code: "ENG" });
  const department = await add("uni-departments", { name: "UD-1" }, { parent: faculty });
  const taught = await add("uni-courses", { code: "CS101", title: "UC-1", departmentId: department });
  const program = await add("uni-programs", { name: "UP-1", degree: "BSc", departmentId: department, creditsRequired: "120", plan: "1 CS101" });
  const term = await add("uni-terms", { name: "UT-1", academicYear: "2026/2027", startsOn: "2026-10-01", endsOn: "2027-01-20", registrationOpens: "2026-09-20", registrationCloses: "2026-10-20", dropUntil: "2026-10-30" });
  const section = await add("uni-sections", { courseId: taught, lecturerId: teacher, meetings: "1 09:00-10:30 B2" }, { parent: term });
  await phone.save("uni-students", { programId: program, advisorId: teacher }, { item: omar });
  await phone.call("POST", `${at}/uni-registrations/items/${term}_${omar}/actions/add`, { body: { values: { sectionId: section } } });
  await phone.call("POST", `${at}/uni-sections/items/${section}/actions/grades`, { body: { values: { [`mark_${omar}`]: "92" } } });
  await phone.call("POST", `${at}/uni-sections/items/${section}/actions/publish`, { body: { values: {} } });
}

/** What a person reads of an answer: not the IDs, names and values the phone works with. */
const HIDDEN = new Set(["id", "name", "type", "kind", "tone", "icon", "group", "collection", "values", "is", "field"]);
const shown = (body: unknown): string[] =>
  textsOf(JSON.parse(JSON.stringify(body, (key, value) => (HIDDEN.has(key) ? undefined : value && typeof value === "object" && "value" in value && "label" in value && !("kind" in value) ? { label: value.label } : value))));
/** The test's own names that are also examples in the dashboard. */
const OURS = ["Grade 5 A", "Mathematics", "Grade 5"];

/** Opens a list, its first entries with their forms, and what belongs to each of them. */
async function crawl(collection: string, parent: string | null, seen: Map<string, unknown[]>, depth = 0): Promise<void> {
  const query: Record<string, string> = parent ? { parent } : {};
  const list = await phone.call("GET", `${at}/${collection}`, { query });
  expect(list.status, `${collection} of ${parent}`).toBe(200);
  const bodies = seen.get(collection) ?? [];
  seen.set(collection, bodies);
  bodies.push(list.body);
  for (const f of list.body.filters as { value: string }[]) expect((await phone.call("GET", `${at}/${collection}`, { query: { ...query, filter: f.value } })).status, `${collection}?${f.value}`).toBe(200);
  if (list.body.add_label) {
    const form = await phone.call("GET", `${at}/${collection}/form`, { query });
    expect(form.status, `${collection}: new`).toBe(200);
    bodies.push(form.body);
  }
  for (const row of list.body.items.slice(0, 3) as { id: string }[]) {
    const page = await phone.call("GET", `${at}/${collection}/items/${encodeURIComponent(row.id)}`, { query });
    expect(page.status, `${collection}/${row.id} of ${parent}`).toBe(200);
    bodies.push(page.body);
    if (page.body.can_edit) {
      const form = await phone.call("GET", `${at}/${collection}/form`, { query: { ...query, item: row.id } });
      expect(form.status, `${collection}/${row.id}: form`).toBe(200);
      bodies.push(form.body);
    }
    if (depth < 3) for (const child of page.body.children as { collection: string }[]) await crawl(child.collection, row.id, seen, depth + 1);
  }
}

describe("315 every page of a school", () => {
  beforeEach(() => openSchool());

  it.each(["ar", "tr"] as const)("opens with nothing left in English (%s)", async (language) => {
    await openSchool(language);
    await everything();
    const menu = (await phone.call("GET", at, { query: { v: "2" } })).body.items as { id: string; single: boolean; page?: boolean }[];
    const own = new Set(SCHOOL.map((x) => x.id));
    const seen = new Map<string, unknown[]>();
    for (const m of menu.filter((x) => own.has(x.id))) {
      if (m.single) seen.set(m.id, [(await phone.call("GET", `${at}/${m.id}/form`)).body]);
      else if (m.page) {
        const page = await phone.call("GET", `${at}/${m.id}/items/page`);
        expect(page.status, m.id).toBe(200);
        seen.set(m.id, [page.body]);
      } else await crawl(m.id, null, seen);
    }
    // Reached from another page, not from the menu.
    for (const id of ["gradebook", "checkin-sheet"]) {
      const page = await phone.call("GET", `${at}/${id}/items/page`);
      expect(page.status, id).toBe(200);
      seen.set(id, [page.body]);
    }
    // Every collection of a school was opened, and had something in it.
    expect([...own].filter((id) => !seen.has(id))).toEqual([]);
    for (const m of [...seen].filter(([, bodies]) => (bodies as { items?: unknown[] }[]).every((b) => b.items?.length === 0))) expect(m[0]).toBe("");
    const english = flattenMessages(dashboardMessages("en"));
    const theirs = flattenMessages(dashboardMessages(language));
    // The dashboard's English words that are other words in this language, but for the ones that are the same in another sense ("Name").
    const same = new Set(theirs.values());
    const words = new Set([...english].filter(([key, text]) => theirs.get(key) !== text && !same.has(text)).map(([, text]) => text));
    for (const [collection, bodies] of seen) {
      const texts = shown(bodies);
      expect(texts.filter((x) => /^[a-z][A-Za-z]*\.[a-zA-Z_0-9]+$/.test(x)), collection).toEqual([]);
      expect(texts.filter((x) => words.has(x) && !OURS.includes(x)), collection).toEqual([]);
      expect(texts.filter((x) => /undefined|NaN|\[object|Invalid Date/.test(x)), collection).toEqual([]);
    }
  });
});

