import { act, add, at, item, list, openSchool, phone, remove, school } from "./owner-content-school-kit";
import { openedFile, PASSWORD, textsOf, world } from "./owner-content-kit";
import { beforeEach, describe, expect, it } from "vitest";
import { hashPassword } from "@/lib/auth/password";
import { NOW } from "./helpers";

/** 315 A school's money and a university in Yallapp Business: fees, salaries as written down by hand, faculties to transcripts. */

beforeEach(() => openSchool());

const ids = (body: { items: { id: string }[] }) => body.items.map((i) => i.id);
const actionsOf = (body: { actions: { id: string }[] }) => body.actions.map((a) => a.id);

describe("315 a school's money from the phone", () => {
  it("asks a class for a fee, marks one paid with its receipt and cancels the other", async () => {
    const { klass, omar, lina } = await school();
    expect((await phone.save("fees", { to: `class:${klass}`, title: "First term", amount: "4500", dueOn: "2026-11-01" })).body.message).toBe("Added for 2 student(s). Their families were told in the app.");
    const all = await world.store.listSchoolFees(phone.app.id);
    expect(all.map((f) => f.amountCents)).toEqual([450000, 450000]);
    const [omars, linas] = [all.find((f) => f.studentId === Number(omar))!, all.find((f) => f.studentId === Number(lina))!];
    expect((await list("fees", { filter: "due", q: "omar" })).items).toMatchObject([{ id: String(omars.id), subtitle: "Omar Hassan · Grade 5 A" }]);
    expect(actionsOf(await item("fees", String(omars.id)))).toEqual(["paid", "cancel"]);
    const paid = (await act("fees", String(omars.id), "paid")).body.item;
    const saved = (await world.store.getSchoolFee(phone.app.id, omars.id))!;
    expect(saved).toMatchObject({ status: "paid", paidBy: "office" });
    expect(paid).toMatchObject({ status: { label: "Paid" }, actions: [], can_edit: false, can_delete: false });
    expect(paid.link).toContain(saved.receiptCode);
    expect((await act("fees", String(linas.id), "cancel")).status).toBe(200);
    expect((await world.store.getSchoolFee(phone.app.id, linas.id))!.status).toBe("cancelled");
    expect(ids(await list("fees", { parent: lina }))).toEqual([String(linas.id)]);
    expect((await phone.save("fees", { to: "", title: "", amount: "a lot" })).body.errors).toMatchObject({ to: "Choose a student or a class.", amount: "Enter an amount, like 4500 or 4500.50." });
  });

  it("sets a salary, gives an advance and takes it back", async () => {
    const { teacher, omar } = await school();
    expect(ids(await list("salaries"))).toEqual([teacher]);
    expect((await phone.call("GET", `${at}/salaries/items/${omar}`)).status).toBe(404);
    expect((await phone.save("salaries", { monthly: "5000", currency: "EGP", note: "Since 2024" }, { item: teacher, rows: { allowances: [{ name: "Transport", amount: "500" }] } })).status).toBe(200);
    expect(await world.store.getSchoolSalary(phone.app.id, Number(teacher))).toMatchObject({ monthlyCents: 500000, allowances: [{ name: "Transport", cents: 50000 }], note: "Since 2024" });
    // Saved again as the form gives it: nothing is lost.
    expect((await phone.save("salaries", {}, { item: teacher })).status).toBe(200);
    expect((await world.store.getSchoolSalary(phone.app.id, Number(teacher)))!.allowances).toHaveLength(1);
    const advance = await add("salary-advances", { amount: "1000", instalment: "250", startsMonth: "2026-10" }, { parent: teacher, pictures: { receipt: { added: [await phone.picture()] } } });
    const given = (await world.store.getSchoolSalaryAdvance(phone.app.id, Number(advance)))!;
    expect(given).toMatchObject({ amountCents: 100000, instalmentCents: 25000, given: { method: "cash", paidOn: "2026-10-12", receiptAssetId: expect.any(String) } });
    // The receipt is the dashboard's to show: no address of it here.
    expect(JSON.stringify(await item("salary-advances", advance, teacher))).not.toContain(given.given.receiptAssetId);
    // 326 It opens as a file, for whoever may see the salaries.
    expect((await item("salary-advances", advance, teacher)).sections.flatMap((s: { facts: object[] }) => s.facts)).toContainEqual({ label: "Receipt", value: "Receipt.png", kind: "file", file: "receipt" });
    expect(await openedFile(phone, `salary-advances/items/${advance}/files/receipt`, { parent: teacher })).toMatchObject({ status: 200, name: "Receipt.png", type: "image/png" });
    expect((await phone.save("salary-advances", { instalment: "500" }, { item: advance, parent: teacher })).status).toBe(200);
    expect((await world.store.getSchoolSalaryAdvance(phone.app.id, Number(advance)))!.instalmentCents).toBe(50000);
    expect((await phone.save("advance-repayments", { amount: "5000" }, { parent: advance })).body.errors.amount).toMatch(/^That is more than is left/);
    await add("advance-repayments", { amount: "400", method: "bank" }, { parent: advance });
    const page = await item("salary-advances", advance, teacher);
    expect(page.can_delete).toBe(false);
    expect((await world.store.getSchoolSalaryAdvance(phone.app.id, Number(advance)))!.repayments).toMatchObject([{ cents: 40000, method: "bank" }]);
    expect((await act("salaries", teacher, "remove")).status).toBe(200);
    expect(await world.store.getSchoolSalary(phone.app.id, Number(teacher))).toBeNull();
  });

  it("makes a month's payslips, answers a line, pays it and locks the month", async () => {
    const { teacher } = await school();
    await phone.save("salaries", { monthly: "5000", currency: "EGP" }, { item: teacher });
    await add("salary-advances", { amount: "1000", instalment: "250", startsMonth: "2026-10" }, { parent: teacher });
    expect((await list("salary-months")).items).toHaveLength(25);
    expect(actionsOf(await item("salary-months", "2026-10"))).toEqual(["make"]);
    expect((await act("salary-months", "2026-10", "make")).body.message).toMatch(/^Made 1/);
    const [sheet] = await world.store.listSchoolPayslips(phone.app.id);
    const id = String(sheet!.id);
    expect(ids(await list("payslips", { parent: "2026-10" }))).toEqual([id]);
    expect(ids(await list("payslips", { parent: teacher }))).toEqual([id]);
    const bonus = await add("payslip-lines", { kind: "bonus", label: "Exam supervision", amount: "300" }, { parent: id });
    expect((await act("payslip-lines", bonus, "accept", { amount: "350" }, id)).status).toBe(200);
    const advance = sheet!.lines.find((l) => l.source === "advance")!;
    expect((await act("payslip-lines", advance.id, "accept", { amount: "200" }, id)).status).toBe(200);
    expect((await act("payslips", id, "note", { note: "Well done" })).status).toBe(200);
    expect((await world.store.getSchoolPayslip(phone.app.id, sheet!.id))!).toMatchObject({ netCents: 500000 + 35000 - 20000, note: "Well done", status: "draft" });
    const payment = await add("payslip-payments", { amount: "1000" }, { parent: id });
    expect(await world.store.getSchoolPayslip(phone.app.id, sheet!.id)).toMatchObject({ status: "final", paidCents: 100000 });
    const page = await item("payslips", id);
    expect(page).toMatchObject({ can_delete: false, actions: [], status: { label: "Partly paid" } });
    expect(textsOf(page)).toEqual(expect.arrayContaining(["Exam supervision", "Well done"]));
    const pdf = await openedFile(phone, `payslips/items/${id}/files/pdf`);
    expect(pdf).toMatchObject({ status: 200, type: "application/pdf", name: expect.stringMatching(/\.pdf$/) });
    expect(pdf.text.startsWith("%PDF")).toBe(true);
    expect(await openedFile(phone, "salary-months/items/2026-10/files/csv")).toMatchObject({ name: "salaries-2026-10.csv", text: expect.stringContaining("Mona Adel") });
    expect((await remove("payslip-payments", payment, id)).status).toBe(204);
    expect((await world.store.getSchoolPayslip(phone.app.id, sheet!.id))!.paidCents).toBe(0);
    expect((await act("salary-months", "2026-10", "lock")).status).toBe(200);
    expect((await item("salary-months", "2026-10")).status.label).toBe("Locked");
    expect((await act("salary-months", "2026-10", "reopen")).status).toBe(200);
    expect((await item("payslips", id)).can_delete).toBe(true);
    expect((await remove("payslips", id)).status).toBe(204);
    expect(await world.store.listSchoolPayslips(phone.app.id)).toEqual([]);
    expect((await phone.save("salary-settings", { absenceOn: "on", absenceDays: "0.5" })).status).toBe(200);
    expect((await world.store.getSchoolSettings(phone.app.id))!.salaries).toMatchObject({ absence: { on: true, days: 0.5 }, lateness: { on: false, every: 3 } });
  });

  it("keeps salaries to those given them, and the school's pages to the ones of its settings", async () => {
    const { teacher } = await school();
    const { id: userId } = await world.store.createUser({ email: "office@school.test", name: "Office", passwordHash: await hashPassword(PASSWORD), now: NOW });
    const works = (areas: string[]) => world.store.saveTeamMember({ clientId: phone.client.id, userId, role: "staff", areas, appIds: null, addedBy: "leyla@shop.test", createdAt: NOW, updatedAt: NOW });
    await works(["orders"]);
    const token = (await phone.call("POST", "auth/sign-in", { body: { email: "office@school.test", password: PASSWORD, device: { name: "Pixel 8", platform: "android", app_version: "1.1.0" } } })).body.access_token;
    expect(token).toBeTruthy();
    expect((await phone.call("GET", at, { token })).body.items).toEqual([]);
    expect((await phone.call("GET", `${at}/salaries/items/${teacher}`, { token })).status).toBe(403);
    await works(["salaries"]);
    expect((await phone.call("GET", at, { token })).body.items.map((i: { id: string }) => i.id)).toEqual(["salaries", "salary-months", "payslips", "salary-settings"]);
    expect((await phone.call("GET", `${at}/salaries/items/${teacher}`, { token })).status).toBe(200);
    expect((await phone.call("GET", `${at}/school-people`, { token })).status).toBe(403);
  });
});

describe("315 a university from the phone", () => {
  /** A program of a department, a course taught in a term, and a student of the program. */
  async function university() {
    const { teacher, omar, lina } = await school();
    expect((await phone.save("university-settings", { enabled: "on" })).status).toBe(200);
    const faculty = await add("uni-faculties", { name: "Engineering", code: "ENG" });
    const department = await add("uni-departments", { name: "Computing", code: "CS" }, { parent: faculty });
    const course = await add("uni-courses", { code: "cs101", title: "Programming", credits: "3", departmentId: department });
    const program = await add("uni-programs", { name: "Computer science", degree: "BSc", departmentId: department, creditsRequired: "120", plan: "1 CS101" });
    const term = await add("uni-terms", { name: "Fall 2026", academicYear: "2026/2027", startsOn: "2026-10-01", endsOn: "2027-01-20", registrationOpens: "2026-09-20", registrationCloses: "2026-10-20", dropUntil: "2026-10-30" });
    const section = await add("uni-sections", { courseId: course, code: "01", lecturerId: teacher, seats: "30", meetings: "1 09:00-10:30 B2" }, { parent: term });
    return { teacher, omar, lina, faculty, department, course, program, term, section };
  }

  it("shows its pages once the school is one, and keeps each: changed and deleted", async () => {
    const u = await university();
    expect((await phone.call("GET", at, { query: { v: "2" } })).body.items.map((i: { id: string }) => i.id)).toEqual(expect.arrayContaining(["uni-faculties", "uni-programs", "uni-courses", "uni-students", "uni-terms", "uni-registrations", "uni-courses-import"]));
    expect((await item("uni-programs", u.program))).toMatchObject({ title: "BSc Computer science", subtitle: "Computing" });
    expect(textsOf(await item("uni-programs", u.program))).toEqual(expect.arrayContaining(["CS101 Programming"]));
    expect(textsOf(await item("uni-terms", u.term))).toEqual(expect.arrayContaining(["CS101-01", "09:00–10:30"]));
    expect((await phone.save("uni-programs", { years: "5" }, { item: u.program })).status).toBe(200);
    expect((await world.store.listUniPrograms(phone.app.id))[0]).toMatchObject({ years: 5, creditsRequired: 120, plan: [{ courseId: Number(u.course), year: 1, required: true }] });
    expect((await phone.save("uni-sections", { seats: "20" }, { item: u.section })).status).toBe(200);
    expect(await world.store.getUniSection(phone.app.id, Number(u.section))).toMatchObject({ seats: 20, termId: Number(u.term), meetings: [{ weekday: 1, room: "B2" }] });
    expect((await phone.save("uni-courses", { code: "CS101", title: "Again" })).body.errors.code).toBe("Another course has this code.");
    expect((await phone.save("uni-courses-import", { rows: "code,title,credits,department,prerequisites\nCS201,Data structures,3,CS,CS101" })).body.message).toBe("Imported: 1 added, 0 updated.");
    expect((await remove("uni-sections", u.section, u.term)).status).toBe(204);
    expect((await remove("uni-terms", u.term)).status).toBe(204);
    expect((await remove("uni-courses", u.course)).status).toBe(204);
    expect((await remove("uni-programs", u.program)).status).toBe(204);
    expect((await remove("uni-departments", u.department, u.faculty)).status).toBe(204);
    expect((await remove("uni-faculties", u.faculty)).status).toBe(204);
    expect(await world.store.listUniFaculties(phone.app.id)).toEqual([]);
  });

  it("registers a student, answers the registration, grades the section and shows the transcript", async () => {
    const u = await university();
    expect((await phone.save("uni-students", { programId: u.program, advisorId: u.teacher, startYear: "2026/2027" }, { item: u.omar })).status).toBe(200);
    expect(await world.store.listUniStudents(phone.app.id, { studentIds: [Number(u.omar)] })).toMatchObject([{ programId: Number(u.program), advisorId: Number(u.teacher), startYear: "2026/2027" }]);
    const id = `${u.term}_${u.omar}`;
    expect(ids(await list("uni-registrations"))).toEqual(expect.arrayContaining([id, `${u.term}_${u.lina}`]));
    expect(ids(await list("uni-student-registrations", { parent: u.omar }))).toEqual([id]);
    expect((await act("uni-registrations", id, "add", { sectionId: u.section })).body.message).toBe("Added. The student is enrolled.");
    expect(await world.store.listUniEnrolments(phone.app.id, { studentId: Number(u.omar) })).toMatchObject([{ status: "enrolled", sectionId: Number(u.section) }]);
    await world.store.saveUniRegistration({ appId: phone.app.id, termId: Number(u.term), studentId: Number(u.omar), status: "submitted", note: null, submittedAt: NOW, decidedAt: null, decidedBy: null, updatedAt: NOW });
    expect((await list("uni-registrations")).items[0]).toMatchObject({ id, waiting: true });
    expect((await act("uni-registrations", id, "return", { note: "Add one more" })).body.item.status.label).toBe("Sent back");
    // The grades of a section, a mark and a letter for each student.
    const graded = await act("uni-sections", u.section, "grades", { [`mark_${u.omar}`]: "92" }, u.term);
    expect(graded.status, JSON.stringify(graded.body)).toBe(200);
    expect((await world.store.listUniEnrolments(phone.app.id, { studentId: Number(u.omar) }))[0]).toMatchObject({ mark: 92, grade: "A" });
    expect((await act("uni-sections", u.section, "publish", {}, u.term)).body.item.status.label).toBe("Results published");
    const page = await item("uni-students", u.omar);
    expect(textsOf(page)).toEqual(expect.arrayContaining(["CS101 Programming", "A"]));
    expect(page.link).toMatch(/\/a\/.+\/transcript\/.+\/pdf$/);
    expect((await act("uni-registrations", id, "drop", { sectionId: u.section })).status).toBe(200);
    expect((await world.store.listUniEnrolments(phone.app.id, { studentId: Number(u.omar) }))[0]!.status).toBe("dropped");
  });
});
