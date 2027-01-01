import { act, add, at, item, list, openSchool, phone, remove, school } from "./owner-content-school-kit";
import { openedFile, textsOf, uploadedFile, world } from "./owner-content-kit";
import { beforeEach, describe, expect, it } from "vitest";
import { SCHOOL } from "@/lib/owner/content/collections/school";
import { NOW } from "./helpers";

/** 315 A school in Yallapp Business: classes, people and their families, the week, attendance, homework and grades. */

beforeEach(() => openSchool());

describe("315 a school from the phone", () => {
  it("has a menu in the person's language, and every form in it without a key left", async () => {
    const menu = await phone.call("GET", at, { query: { v: "2" } });
    const ids = menu.body.items.map((i: { id: string }) => i.id);
    expect(ids).toEqual(expect.arrayContaining(["school-classes", "school-people", "timetable", "attendance", "homework", "grades", "exams", "report-cards", "school-calendar", "checkin", "school-news", "fees", "behaviour", "slips", "excuses", "syllabus", "teacher-reports", "bus-routes", "library-books", "salaries", "school-settings", "university-settings"]));
    // A school that isn't a university has only its switch.
    expect(ids.filter((i: string) => i.startsWith("uni-"))).toEqual([]);
    for (const language of ["ar", "tr"] as const) {
      await openSchool(language);
      await world.store.saveUniSettings(phone.app.id, { enabled: true, scale: [], currentTermId: null, waitlist: false });
      const own = new Set(SCHOOL.map((x) => x.id));
      const items = ((await phone.call("GET", at, { query: { v: "2" } })).body.items as { id: string; label: string; single: boolean; can_add: boolean }[]).filter((i) => own.has(i.id));
      expect(items.length).toBeGreaterThan(50);
      expect(items.map((i) => i.label).filter((label, n, all) => all.indexOf(label) !== n)).toEqual([]);
      for (const i of items) {
        if (language === "ar") expect(i.label).toMatch(/[\u0600-\u06ff]/);
        const page = i.single ? null : await phone.call("GET", `${at}/${i.id}`);
        const form = i.single || i.can_add ? await phone.call("GET", `${at}/${i.id}/form`) : null;
        if (page) expect(page.status, i.id).toBe(200);
        if (form) expect(form.status, i.id).toBe(200);
        expect(textsOf([page?.body, form?.body]).filter((x) => /^[a-z][A-Za-z]*\.[a-zA-Z_0-9]+$/.test(x))).toEqual([]);
        if (language === "ar" && form) for (const f of form.body.fields as { label: string; name: string }[]) if (f.name !== "scale") expect(f.label, `${i.id}.${f.name}`).toMatch(/[\u0600-\u06ff]/);
      }
    }
  });

  it("adds a class, changes it and deletes it", async () => {
    const { klass, teacher } = await school();
    expect((await list("school-classes")).items[0]).toMatchObject({ title: "Grade 5 A", subtitle: "Grade 5 · 2 students", meta: ["Class teacher: Mona Adel"] });
    const page = await item("school-classes", klass);
    expect(textsOf(page)).toEqual(expect.arrayContaining(["Omar Hassan", "Lina Samy", "Mona Adel"]));
    expect(page.children.map((x: { collection: string }) => x.collection)).toEqual(["timetable", "attendance-days", "homework", "grades", "report-cards", "syllabus-progress"]);
    expect((await phone.save("school-classes", { name: "Grade 5 B" }, { item: klass })).status).toBe(200);
    expect((await world.store.listSchoolClasses(phone.app.id))[0]).toMatchObject({ name: "Grade 5 B", grade: "Grade 5", homeroomTeacherId: Number(teacher) });
    expect((await phone.save("school-classes", { name: "" })).body.errors.name).toBe("Name the class, like Grade 5 A.");
    expect((await remove("school-classes", klass)).status).toBe(204);
    expect(await world.store.listSchoolClasses(phone.app.id)).toEqual([]);
    expect((await phone.call("GET", `${at}/school-classes/items/${klass}`)).status).toBe(404);
  });

  it("keeps people with their families, changes one and makes them inactive", async () => {
    const { omar, parent, teacher, klass } = await school();
    expect((await list("school-people", { filter: "student" })).items.map((i: { title: string }) => i.title).sort()).toEqual(["Lina Samy", "Omar Hassan"]);
    expect((await list("school-people", { q: "1023" })).items[0]).toMatchObject({ title: "Omar Hassan", meta: ["Student", "Grade 5 A", "Parents: Hassan Ali"] });
    const student = await item("school-people", omar);
    expect(student).toMatchObject({ title: "Omar Hassan", subtitle: "Student · Grade 5 A", can_edit: true, can_delete: true });
    expect(textsOf(student)).toEqual(expect.arrayContaining(["Hassan Ali", "+201007654321", "1023"]));
    expect(textsOf(await item("school-people", parent))).toEqual(expect.arrayContaining(["Omar Hassan"]));
    expect(textsOf(await item("school-people", teacher))).toEqual(expect.arrayContaining(["Head of maths", "Monday · 07:30–14:00"]));
    expect((await phone.save("school-people", { active: "" }, { item: omar })).status).toBe(200);
    expect(await world.store.getSchoolPerson(phone.app.id, Number(omar))).toMatchObject({ active: false, name: "Omar Hassan", classId: Number(klass), code: "1023" });
    // Changing a teacher keeps their hours, and a parent their children.
    expect((await phone.save("school-people", { duties: "Gate duty" }, { item: teacher })).status).toBe(200);
    expect(await world.store.getSchoolPerson(phone.app.id, Number(teacher))).toMatchObject({ duties: "Gate duty", workHours: { days: [1], startMinute: 450, endMinute: 840 }, active: true });
    expect((await phone.save("school-people", { name: "Hassan A." }, { item: parent })).status).toBe(200);
    expect(await world.store.listSchoolFamily(phone.app.id, { parentId: Number(parent) })).toHaveLength(1);
    expect((await phone.save("school-people", { name: "No number" })).body.errors.phone).toMatch(/^Enter the mobile number/);
    expect((await phone.save("school-people", { role: "parent", name: "Lost", phone: "+201007654399", children: "9999" })).body.message).toBe("Saved, but there's no student with the code or name 9999.");
    expect((await remove("school-people", omar)).status).toBe(204);
    expect(await world.store.getSchoolPerson(phone.app.id, Number(omar))).toBeNull();
  });

  it("lists who may pick a child up, and a one-day note", async () => {
    const { omar } = await school();
    const id = await add("pickup-people", { name: "Samia", relation: "Grandmother", phone: "+201009998887" }, { parent: omar });
    expect(textsOf(await item("pickup-people", id, omar))).toEqual(expect.arrayContaining(["Samia", "Grandmother", "+201009998887"]));
    const day = await add("pickup-notes", { name: "Uncle Ali", note: "After football" }, { parent: omar });
    expect(day).toBe("2026-10-12");
    expect(textsOf(await item("school-people", omar))).toEqual(expect.arrayContaining(["Samia", "Uncle Ali"]));
    expect((await list("checkin", { filter: "pickup" })).items).toHaveLength(1);
    expect((await remove("pickup-notes", day, omar)).status).toBe(204);
    expect((await remove("pickup-people", id, omar)).status).toBe(204);
    expect((await world.store.getSchoolPickup(phone.app.id, Number(omar)))!.people).toEqual([]);
  });

  it("writes the timetable of a class", async () => {
    const { klass, subject, teacher } = await school();
    const id = await add("timetable", { weekday: "2", start: "08:30", end: "09:15", subjectId: subject, teacherId: teacher, room: "12" }, { parent: klass });
    expect((await list("timetable", { parent: klass, filter: "day2" })).items[0]).toMatchObject({ title: "Mathematics", subtitle: "Tuesday · 08:30–09:15", meta: ["Mona Adel", "Room 12"] });
    expect((await list("timetable", { filter: klass })).items).toHaveLength(1);
    expect((await phone.save("timetable", { room: "14" }, { item: id })).status).toBe(200);
    expect((await world.store.listSchoolPeriods(phone.app.id))[0]).toMatchObject({ classId: Number(klass), weekday: 2, room: "14", startMinute: 510 });
    expect((await phone.save("timetable", { classId: klass, start: "10:00", end: "09:00", subjectId: subject })).body.errors.end).toBe("The lesson ends after it starts.");
    expect((await remove("timetable", id)).status).toBe(204);
    expect(await world.store.listSchoolPeriods(phone.app.id)).toEqual([]);
  });

  it("takes a class's attendance for today and a day before, a choice for each student", async () => {
    const { klass, omar, lina } = await school();
    expect((await list("attendance")).items[0]).toMatchObject({ title: "Grade 5 A", status: { label: "Not taken yet" } });
    const form = (await phone.call("GET", `${at}/attendance/form`, { query: { item: klass } })).body;
    expect(form.fields.map((f: { name: string }) => f.name).sort()).toEqual([`note-${lina}`, `note-${omar}`, `status-${lina}`, `status-${omar}`].sort());
    expect(form.values[`status-${omar}`]).toBe("present");
    expect((await phone.save("attendance", { [`status-${omar}`]: "absent", [`note-${omar}`]: "Flu" }, { item: klass })).body.message).toMatch(/^Saved/);
    expect(await world.store.listSchoolAttendance(phone.app.id, { from: "2026-10-12", to: "2026-10-12" })).toEqual(expect.arrayContaining([expect.objectContaining({ studentId: Number(omar), status: "absent", note: "Flu" }), expect.objectContaining({ studentId: Number(lina), status: "present" })]));
    expect((await list("attendance", { filter: "taken" })).items[0].meta).toEqual(["Present 1 · Absent 1"]);
    // Another day of the same class.
    expect((await phone.save("attendance-days", { [`status-${lina}`]: "late" }, { item: "2026-10-08", parent: klass })).status).toBe(200);
    expect(await world.store.listSchoolAttendance(phone.app.id, { studentId: Number(lina), from: "2026-10-08", to: "2026-10-08" })).toMatchObject([{ status: "late" }]);
    expect((await list("attendance-days", { parent: klass, filter: "taken" })).items.map((i: { id: string }) => i.id)).toEqual(["2026-10-12", "2026-10-08"]);
    expect((await phone.call("GET", `${at}/attendance-days/items/2027-01-01`, { query: { parent: klass } })).status).toBe(404);
  });

  it("gives homework and shows what each student handed in", async () => {
    const { klass, subject, omar } = await school();
    const id = await add("homework", { subjectId: subject, title: "Page 12", text: "Questions 1 to 5", dueOn: "2026-10-20" }, { parent: klass });
    await world.store.saveSchoolSubmission({ appId: phone.app.id, homeworkId: Number(id), studentId: Number(omar), text: "My answers", file: { fileId: "11111111-1111-4111-8111-111111111111", name: "page.pdf", kind: "pdf" }, submittedAt: NOW, late: false, mark: "9/10", feedback: "Good", markedAt: NOW });
    // The list says how many; who and what is on its page.
    const row = (await list("homework")).items[0];
    expect(row).toMatchObject({ title: "Page 12", subtitle: "Grade 5 A · Mathematics" });
    expect(row.meta).toEqual(expect.arrayContaining(["1 of 2 handed in", "1 marked"]));
    expect(JSON.stringify(row)).not.toContain("Omar");
    const page = await item("homework", id);
    expect(page.can_edit).toBe(false);
    const omars = page.sections.flatMap((s: { lines: { title: string }[] }) => s.lines).find((l: { title: string }) => l.title === "Omar Hassan");
    expect(omars.amount).toBe("9/10");
    expect(omars.detail).toContain("My answers");
    expect(textsOf(page)).toEqual(expect.arrayContaining(["https://yallapp.test/m/11111111-1111-4111-8111-111111111111"]));
    expect((await phone.save("homework", { classId: klass, subjectId: subject, title: "Late", dueOn: "2026-10-01" })).body.errors.dueOn).toBe("The due date is today or later.");
    expect((await remove("homework", id)).status).toBe(204);
    expect(await world.store.listSchoolHomework(phone.app.id)).toEqual([]);
  });

  it("adds an exam's scores, one box for each student, and makes report cards of them", async () => {
    const { klass, subject, omar, lina } = await school();
    const id = await add("grades", { classId: klass, subjectId: subject, title: "Midterm", date: "2026-10-10", maxScore: "20" });
    const form = (await phone.call("GET", `${at}/grades/form`, { query: { item: id } })).body;
    expect(form.fields.map((f: { label: string; unit: string }) => [f.label, f.unit]).sort()).toEqual([["Lina Samy", "/ 20"], ["Omar Hassan", "/ 20"]]);
    expect((await phone.save("grades", { [`score-${omar}`]: "30" }, { item: id })).body.errors[`score-${omar}`]).toBe("A score is from 0 to 20.");
    expect((await phone.save("grades", { [`score-${omar}`]: "18", [`score-${lina}`]: "" }, { item: id })).status).toBe(200);
    expect(await world.store.listSchoolScores(phone.app.id, { assessmentId: Number(id) })).toMatchObject([{ studentId: Number(omar), score: 18 }]);
    expect(textsOf(await item("grades", id))).toEqual(expect.arrayContaining(["18 / 20"]));
    const cards = await list("report-cards");
    expect(cards.items.find((i: { id: string }) => i.id === omar)).toMatchObject({ subtitle: "Overall 90% · 0 present · 0 absent · 0 late", meta: ["Grade 5 A", "Mathematics 90%"] });
    expect(textsOf(await item("report-cards", omar))).toEqual(expect.arrayContaining(["Midterm 18/20", "90%"]));
    // 326 The class's whole gradebook of the period, and its spreadsheet.
    const book = await item("gradebook", "page");
    expect(book.sections[0].table.rows.find((r: { cells: string[] }) => r.cells[0] === "Omar Hassan").cells.slice(1, 3)).toEqual(["90%", "90%"]);
    const sheet = await openedFile(phone, "gradebook/items/page/files/csv", { "pick.klass": klass });
    expect(sheet.name).toMatch(/^grades-grade-5-a-.*\.csv$/);
    expect(sheet.text).toContain("Omar Hassan");
    expect((await list("report-card-periods", { parent: omar })).items).toHaveLength(13);
    expect(textsOf(await item("report-card-periods", "2026-09", omar))).toEqual(expect.arrayContaining(["—"]));
    expect((await remove("grades", id)).status).toBe(204);
  });

  it("drafts the exams' timetable and publishes it", async () => {
    const { klass, subject } = await school();
    const one = await add("exams", { for: `class:${klass}`, subjectId: subject, date: "2026-11-02", room: "Hall", notes: "Chapters 1 to 3" });
    await add("exams", { for: "grade:Grade 5", subjectId: subject, date: "2026-11-05" });
    const page = await item("exams", one);
    expect(page).toMatchObject({ title: "Mathematics", status: { label: "Draft" } });
    expect(page.actions.map((a: { id: string }) => a.id)).toEqual(["publish", "publishAll"]);
    expect((await act("exams", one, "publish")).body.item.status.label).toBe("Published");
    expect((await world.store.listSchoolExams(phone.app.id, { published: false })).length).toBe(1);
    expect((await phone.save("exams", { room: "Hall 2" }, { item: one })).status).toBe(200);
    expect(await world.store.getSchoolExam(phone.app.id, Number(one))).toMatchObject({ room: "Hall 2", notes: "Chapters 1 to 3", published: true });
    expect((await remove("exams", one)).status).toBe(204);
  });

  it("keeps the subjects: added, renamed, one name once", async () => {
    const id = await add("school-subjects", { name: "Science" });
    expect((await phone.save("school-subjects", { name: "Science" })).body.errors.name).toBe("You already have a subject with this name.");
    expect((await phone.save("school-subjects", { name: "Biology" }, { item: id })).status).toBe(200);
    expect(await world.store.listSchoolSubjects(phone.app.id)).toMatchObject([{ name: "Biology" }]);
    expect((await remove("school-subjects", id)).status).toBe(204);
  });

  it("answers a leave request", async () => {
    const { teacher } = await school();
    const leave = await world.store.createSchoolLeave({ appId: phone.app.id, personId: Number(teacher), kind: "sick", startsOn: "2026-10-13", endsOn: "2026-10-14", note: "Flu", file: null, status: "pending", answer: null, answeredBy: null, answeredAt: null, createdAt: NOW, updatedAt: NOW });
    expect((await list("leave-requests")).items[0]).toMatchObject({ title: "Mona Adel", waiting: true });
    expect((await act("leave-requests", String(leave.id), "refuse", { note: "" })).body.errors.note).toBe("Write why it is refused.");
    expect((await act("leave-requests", String(leave.id), "approve", { note: "Get well" })).body).toMatchObject({ message: "Approved. They were told in the app.", item: { status: { label: "Approved" }, actions: [] } });
    expect(await world.store.getSchoolLeave(phone.app.id, leave.id)).toMatchObject({ status: "approved", answer: "Get well" });
  });

  it("takes people from the rows of a sheet, and says what it couldn't take", async () => {
    await add("school-classes", { name: "Grade 5 A" });
    const rows = "role,name,phone,email,class,code,children\nstudent,Omar Hassan,+201001234567,,Grade 5 A,1023,\nparent,Hassan Ali,+201007654321,,,,1023\nstudent,Nobody,+201009990000,,Grade 9,,";
    const done = await phone.save("people-import", { rows });
    expect(done.status, JSON.stringify(done.body)).toBe(200);
    expect(done.body.message).toBe("Imported: 2 added, 0 updated.\nLine 4: there's no class named Grade 9.");
    expect((await world.store.listSchoolPeople(phone.app.id)).map((p) => p.name).sort()).toEqual(["Hassan Ali", "Omar Hassan"]);
    expect((await phone.save("people-import", { rows: "" })).body.errors.rows).toMatch(/^Paste the rows first/);
    expect((await phone.save("people-import", { rows: "a,b\n1,2" })).body.errors.rows).toBe("The file needs the columns role, name, and phone or email.");
    // 326 Or from the sheet's own file.
    const file = async (text: string) => phone.save("people-import", { file: await uploadedFile(phone, "people.csv", text) });
    expect((await file("role,name,phone,email,class,code,children\nstudent,Lina Samy,+201001234568,,Grade 5 A,1024,")).body.message).toBe("Imported: 1 added, 0 updated.");
    expect((await file("a,b\n1,2")).body.errors.file).toBe("The file needs the columns role, name, and phone or email.");
  });

  it("has the school's own card payments", async () => {
    expect((await phone.call("GET", at, { query: { v: "2" } })).body.items.map((i: { id: string }) => i.id)).toContain("card-gateway");
    expect((await list("card-gateway")).items.length).toBeGreaterThan(0);
  });

  it("keeps each to their own: another school's class, a person of another app", async () => {
    const { klass, omar } = await school();
    const other = "00000000-0000-4000-8000-0000000000aa";
    const theirs = await world.store.saveSchoolClass({ appId: other, id: null, name: "Theirs", grade: null, homeroomTeacherId: null }, NOW);
    const person = await world.store.createSchoolPerson({ appId: other, role: "student", name: "Not yours", phone: "+201000000001", email: null, classId: null, code: null, photoAssetId: null, active: true }, NOW);
    const id = (person as { person: { id: number } }).person.id;
    for (const [collection, one] of [["school-classes", theirs!.id], ["attendance", theirs!.id], ["school-people", id], ["report-cards", id]] as const) {
      expect((await phone.call("GET", `${at}/${collection}/items/${one}`)).status, collection).toBe(404);
      expect((await phone.call("GET", `${at}/${collection}/form`, { query: { item: String(one) } })).status, collection).toBe(404);
    }
    expect((await remove("school-people", String(id))).status).toBe(404);
    expect((await list("attendance-days", { parent: String(theirs!.id) })).items).toEqual([]);
    expect((await phone.call("GET", `${at}/pickup-people/form`, { query: { parent: String(id) } })).status).toBe(404);
    expect(await item("school-classes", klass)).toMatchObject({ title: "Grade 5 A" });
    expect(await item("school-people", omar)).toMatchObject({ title: "Omar Hassan" });
  });
});
