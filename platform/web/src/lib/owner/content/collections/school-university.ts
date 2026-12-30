import {
  decideRegistrationAction,
  deleteCourseAction,
  deleteDepartmentAction,
  deleteFacultyAction,
  deleteProgramAction,
  deleteSectionAction,
  deleteTermAction,
  importCoursesAction,
  importUniStudentsAction,
  officeAddSectionAction,
  officeDropSectionAction,
  publishSectionAction,
  saveCourseAction,
  saveDepartmentAction,
  saveFacultyAction,
  saveProgramAction,
  saveSectionAction,
  saveSectionGradesAction,
  saveTermAction,
  saveUniStudentAction,
} from "@/app/actions/university";
import type { DashKey } from "@/i18n/dashboard";
import type { SchoolPerson, UniCourse, UniEnrolmentStatus, UniMeeting, UniRegistrationStatus, UniSection, UniTerm } from "../../../data/types";
import { hmacSha256 } from "../../../crypto/tokens";
import { signingSecret } from "../../../env";
import { addProblemMessage } from "../../../university/flow";
import { COURSES_CSV_EXAMPLE, meetingsText, planText, STUDENTS_CSV_EXAMPLE, UNI_LIMITS } from "../../../university/forms";
import { academicRecord, registrationView, seatsTaken, termsOf, uniData, type UniData } from "../../../university/records";
import { gpaOf, gradeOf, holdsSeat } from "../../../university/rules";
import { loadUniSettings, registrationTerm } from "../../../university/settings";
import { transcriptCode, transcriptPdfUrl } from "../../../university/transcript";
import { count, day, dayTime, fact, field, idOf, joined, saves } from "../build";
import type { Collection, Content, Detail, Field, Tone } from "../types";
import { byId, importPage, named, names, SCHOOL_PAGE, settingsOf, span, todayOf, weekday, withEmpty } from "./school-common";

/** 315 A school that is a university: faculties and departments, programs, courses, terms with their sections, registration, grades and transcripts. */

/** In the menu once the school is a university (or has begun to be one). */
const isUniversity = async (c: Content) => (await loadUniSettings(c.store, c.app.id)).enabled || (await c.store.listUniFaculties(c.app.id)).length > 0 || (await c.store.listUniTerms(c.app.id)).length > 0;
const UNI_PAGE = { ...SCHOOL_PAGE, group: "content", shown: isUniversity } as const;

const credits = (value: number) => (Number.isInteger(value) ? String(value) : value.toFixed(1));
const gpa = (value: number | null) => (value === null ? "—" : value.toFixed(2));

// ——— Faculties and departments ———

const unitFields = (c: Content): Field[] => [field.text("name", c.t("university.name"), { required: true, max: UNI_LIMITS.name }), field.text("code", c.t("university.codeOptional"), { max: UNI_LIMITS.code })];

const faculties: Collection = {
  ...UNI_PAGE,
  id: "uni-faculties",
  icon: "apartment",
  label: (c) => c.t("university.tabStructure"),
  addLabel: (c) => c.t("university.addFaculty"),
  empty: (c) => c.t("university.noFaculties"),
  list: async (c) => {
    const [all, departments] = await Promise.all([c.store.listUniFaculties(c.app.id), c.store.listUniDepartments(c.app.id)]);
    return all.map((f) => ({ id: String(f.id), title: f.name, subtitle: joined(c, [f.code, c.t("university.departmentsCount", { count: departments.filter((d) => d.facultyId === f.id).length })]) }));
  },
  detail: async (c, id) => {
    const f = (await c.store.listUniFaculties(c.app.id)).find((x) => x.id === idOf(id));
    if (!f) return null;
    const departments = (await c.store.listUniDepartments(c.app.id)).filter((d) => d.facultyId === f.id);
    return {
      title: f.name,
      subtitle: f.code,
      sections: [{ title: null, facts: [fact(c.t("phoneSchool.code"), f.code, "code")] }, { title: c.t("university.departments"), lines: departments.map((d) => ({ title: d.name, detail: d.code })) }],
      children: [{ collection: "uni-departments", label: c.t("university.departments"), count: departments.length }],
      deleteText: c.t("university.deleteFaculty", { name: f.name }),
    };
  },
  form: async (c, id) => {
    const f = id === null ? null : (await c.store.listUniFaculties(c.app.id)).find((x) => x.id === idOf(id));
    return f === undefined ? null : { values: { name: f?.name ?? "", code: f?.code ?? "" }, fields: unitFields(c) };
  },
  save: { action: saves(saveFacultyAction) },
  remove: { action: deleteFacultyAction },
};

const departments: Collection = {
  ...UNI_PAGE,
  id: "uni-departments",
  icon: "account_tree",
  parent: "uni-faculties",
  label: (c) => c.t("university.departments"),
  addLabel: (c) => c.t("university.addDepartment"),
  list: async (c) => {
    const [all, programs, courses] = await Promise.all([c.store.listUniDepartments(c.app.id), c.store.listUniPrograms(c.app.id), c.store.listUniCourses(c.app.id)]);
    return all
      .filter((d) => d.facultyId === idOf(c.parent))
      .map((d) => ({ id: String(d.id), title: d.name, subtitle: d.code, meta: [`${c.t("university.programs")}: ${count(c, programs.filter((p) => p.departmentId === d.id).length)}`, c.t("university.coursesCount", { count: courses.filter((x) => x.departmentId === d.id).length })] }));
  },
  detail: async (c, id) => {
    const d = (await c.store.listUniDepartments(c.app.id)).find((x) => x.id === idOf(id));
    if (!d) return null;
    const [all, programs, courses] = await Promise.all([c.store.listUniFaculties(c.app.id), c.store.listUniPrograms(c.app.id), c.store.listUniCourses(c.app.id)]);
    return {
      title: d.name,
      subtitle: names(all).get(d.facultyId) ?? null,
      sections: [
        { title: null, facts: [fact(c.t("university.faculty"), names(all).get(d.facultyId)), fact(c.t("phoneSchool.code"), d.code, "code")] },
        { title: c.t("university.programs"), lines: programs.filter((p) => p.departmentId === d.id).map((p) => ({ title: `${p.degree} ${p.name}` })) },
        { title: c.t("university.tabCourses"), lines: courses.filter((x) => x.departmentId === d.id).map((x) => ({ title: `${x.code} ${x.title}`, amount: credits(x.credits) })) },
      ],
      deleteText: c.t("university.deleteDepartment", { name: d.name }),
    };
  },
  form: async (c, id) => {
    const d = id === null ? null : (await c.store.listUniDepartments(c.app.id)).find((x) => x.id === idOf(id));
    if (d === undefined) return null;
    const all = await c.store.listUniFaculties(c.app.id);
    return { values: { name: d?.name ?? "", code: d?.code ?? "", facultyId: d ? String(d.facultyId) : (c.parent ?? "") }, fields: [...unitFields(c), field.select("facultyId", c.t("university.faculty"), withEmpty(c.t("university.choose"), named(all)), { required: true })] };
  },
  save: { action: saves(saveDepartmentAction) },
  remove: { action: deleteDepartmentAction },
};

// ——— Programs and courses ———

const programs: Collection = {
  ...UNI_PAGE,
  id: "uni-programs",
  icon: "workspace_premium",
  label: (c) => c.t("university.tabPrograms"),
  addLabel: (c) => c.t("university.addProgram"),
  empty: (c) => c.t("university.noPrograms"),
  filters: async (c) => named(await c.store.listUniDepartments(c.app.id)),
  list: async (c) => {
    const [all, units, students] = await Promise.all([c.store.listUniPrograms(c.app.id), c.store.listUniDepartments(c.app.id), c.store.listUniStudents(c.app.id)]);
    return all.map((p) => ({
      id: String(p.id),
      title: `${p.degree} ${p.name}`,
      subtitle: names(units).get(p.departmentId) ?? null,
      meta: [
        c.t("university.programFacts", { credits: credits(p.creditsRequired), years: p.years, min: credits(p.minTermCredits), max: credits(p.maxTermCredits) }),
        c.t("university.planCourses", { count: p.plan.length }),
        c.t("university.studentsCount", { count: students.filter((s) => s.programId === p.id).length }),
      ],
      filters: [String(p.departmentId)],
      words: [p.code],
    }));
  },
  detail: async (c, id) => {
    const p = (await c.store.listUniPrograms(c.app.id)).find((x) => x.id === idOf(id));
    if (!p) return null;
    const [units, courses, students] = await Promise.all([c.store.listUniDepartments(c.app.id), c.store.listUniCourses(c.app.id), c.store.listUniStudents(c.app.id, { programId: p.id })]);
    const course = byId(courses);
    const years = [...new Set(p.plan.map((x) => x.year))].sort((a, b) => a - b);
    return {
      title: `${p.degree} ${p.name}`,
      subtitle: names(units).get(p.departmentId) ?? null,
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("phoneSchool.code"), p.code, "code"),
            fact(c.t("university.degree"), p.degree),
            fact(c.t("university.years"), count(c, p.years)),
            fact(c.t("university.creditsRequired"), credits(p.creditsRequired)),
            fact(c.t("university.minTermCredits"), credits(p.minTermCredits)),
            fact(c.t("university.maxTermCredits"), credits(p.maxTermCredits)),
            fact(c.t("university.tabStudents"), count(c, students.length)),
          ],
        },
        ...years.map((year) => ({
          title: `${c.t("university.studyPlan")} · ${c.t("phoneSchool.year", { n: year })}`,
          lines: p.plan.filter((x) => x.year === year).map((x) => ({ title: `${course.get(x.courseId)?.code ?? "?"} ${course.get(x.courseId)?.title ?? ""}`.trim(), detail: x.required ? null : c.t("phoneSchool.elective"), amount: course.has(x.courseId) ? credits(course.get(x.courseId)!.credits) : null })),
        })),
      ],
      deleteText: c.t("university.deleteProgram", { name: p.name }),
    };
  },
  form: async (c, id) => {
    const p = id === null ? null : (await c.store.listUniPrograms(c.app.id)).find((x) => x.id === idOf(id));
    if (p === undefined) return null;
    const [units, all, courses] = await Promise.all([c.store.listUniDepartments(c.app.id), c.store.listUniFaculties(c.app.id), c.store.listUniCourses(c.app.id)]);
    const faculty = names(all);
    return {
      values: {
        name: p?.name ?? "",
        code: p?.code ?? "",
        departmentId: p ? String(p.departmentId) : "",
        degree: p?.degree ?? "",
        years: String(p?.years ?? 4),
        creditsRequired: p ? String(p.creditsRequired) : "",
        minTermCredits: String(p?.minTermCredits ?? 12),
        maxTermCredits: String(p?.maxTermCredits ?? 18),
        plan: p ? planText(p.plan, byId(courses)) : "",
      },
      fields: [
        field.text("name", c.t("university.programName"), { required: true, max: UNI_LIMITS.name }),
        field.text("code", c.t("university.codeOptional"), { max: UNI_LIMITS.code }),
        field.select("departmentId", c.t("university.department"), withEmpty(c.t("university.choose"), units.map((d) => ({ value: String(d.id), label: joined(c, [d.name, faculty.get(d.facultyId)]) }))), { required: true }),
        field.text("degree", c.t("university.degree"), { required: true, max: UNI_LIMITS.degree, hint: c.t("university.degreeHint") }),
        field.whole("years", c.t("university.years"), { required: true }),
        field.decimal("creditsRequired", c.t("university.creditsRequired"), { required: true }),
        field.decimal("minTermCredits", c.t("university.minTermCredits"), { required: true }),
        field.decimal("maxTermCredits", c.t("university.maxTermCredits"), { required: true }),
        field.long("plan", c.t("university.studyPlan"), { hint: c.t("university.studyPlanHint") }),
      ],
    };
  },
  save: { action: saves(saveProgramAction) },
  remove: { action: deleteProgramAction },
};

const courses: Collection = {
  ...UNI_PAGE,
  id: "uni-courses",
  icon: "menu_book",
  label: (c) => c.t("phoneSchool.uniCourses"),
  addLabel: (c) => c.t("university.addCourse"),
  empty: (c) => c.t("university.noCourses"),
  filters: async (c) => named(await c.store.listUniDepartments(c.app.id)),
  list: async (c) => {
    const [all, units] = await Promise.all([c.store.listUniCourses(c.app.id), c.store.listUniDepartments(c.app.id)]);
    return all.map((x) => ({
      id: String(x.id),
      title: `${x.code} ${x.title}`,
      subtitle: joined(c, [c.t("university.creditsIs", { credits: credits(x.credits) }), x.departmentId ? names(units).get(x.departmentId) : null]),
      meta: [x.prerequisites.length ? c.t("university.prerequisitesAre", { codes: x.prerequisites.join(", ") }) : null],
      filters: x.departmentId ? [String(x.departmentId)] : [],
    }));
  },
  detail: async (c, id) => {
    const x = (await c.store.listUniCourses(c.app.id)).find((k) => k.id === idOf(id));
    if (!x) return null;
    const [units, sections, terms] = await Promise.all([c.store.listUniDepartments(c.app.id), c.store.listUniSections(c.app.id, { courseId: x.id }), c.store.listUniTerms(c.app.id)]);
    return {
      title: `${x.code} ${x.title}`,
      subtitle: x.departmentId ? names(units).get(x.departmentId) : null,
      sections: [
        { title: null, facts: [fact(c.t("university.courseCode"), x.code, "code"), fact(c.t("university.credits"), credits(x.credits)), fact(c.t("university.department"), x.departmentId ? names(units).get(x.departmentId) : null), fact(c.t("phoneSchool.before"), x.prerequisites.join(", "))] },
        { title: c.t("common.description"), text: x.description },
        { title: c.t("phoneSchool.sections"), lines: sections.map((s) => ({ title: `${x.code}-${s.code}`, detail: names(terms).get(s.termId) })) },
      ],
      deleteText: c.t("university.deleteCourse", { code: x.code }),
    };
  },
  form: async (c, id) => {
    const x = id === null ? null : (await c.store.listUniCourses(c.app.id)).find((k) => k.id === idOf(id));
    if (x === undefined) return null;
    const units = await c.store.listUniDepartments(c.app.id);
    return {
      values: { code: x?.code ?? "", title: x?.title ?? "", credits: String(x?.credits ?? 3), departmentId: x?.departmentId ? String(x.departmentId) : "", prerequisites: x?.prerequisites.join(", ") ?? "", description: x?.description ?? "" },
      fields: [
        field.text("code", c.t("university.courseCode"), { required: true, max: UNI_LIMITS.code }),
        field.text("title", c.t("university.courseTitle"), { required: true, max: UNI_LIMITS.title }),
        field.decimal("credits", c.t("university.credits"), { required: true }),
        field.select("departmentId", c.t("university.department"), withEmpty(c.t("university.none"), named(units))),
        field.text("prerequisites", c.t("university.prerequisites"), { hint: c.t("university.prerequisitesHint") }),
        field.long("description", c.t("university.descriptionOptional"), { max: UNI_LIMITS.description }),
      ],
    };
  },
  save: { action: saves(saveCourseAction) },
  remove: { action: deleteCourseAction },
};

// ——— Students, with their transcripts ———

const programName = (p: { degree: string; name: string } | null | undefined) => (p ? `${p.degree} ${p.name}` : null);

const students: Collection = {
  ...UNI_PAGE,
  id: "uni-students",
  icon: "groups",
  label: (c) => c.t("phoneSchool.uniStudents"),
  empty: (c) => c.t("university.noStudents"),
  filters: async (c) => [{ value: "none", label: c.t("university.noProgram") }, ...(await c.store.listUniPrograms(c.app.id)).map((p) => ({ value: String(p.id), label: programName(p)! }))],
  list: async (c) => {
    const [people, teachers, all, rows] = await Promise.all([c.store.listSchoolPeople(c.app.id, { role: "student" }), c.store.listSchoolPeople(c.app.id, { role: "teacher" }), c.store.listUniPrograms(c.app.id), c.store.listUniStudents(c.app.id)]);
    const [rowOf, program, teacher] = [new Map(rows.map((r) => [r.studentId, r])), byId(all), names(teachers)];
    return people.map((s) => {
      const r = rowOf.get(s.id);
      const p = r?.programId ? program.get(r.programId) : undefined;
      return {
        id: String(s.id),
        title: s.name,
        subtitle: joined(c, [s.code && c.t("university.codeIs", { code: s.code }), programName(p) ?? c.t("university.noProgram")]),
        meta: [r?.advisorId ? c.t("university.advisorIs", { name: teacher.get(r.advisorId) ?? "—" }) : c.t("university.noAdvisor"), r?.startYear && c.t("university.startedIn", { year: r.startYear })],
        filters: [p ? String(p.id) : "none"],
      };
    });
  },
  detail: async (c, id) => {
    const s = await uniStudent(c, id);
    if (!s) return null;
    const data = await uniData(c.store, c.app.id);
    const [record, enrolments] = await Promise.all([academicRecord(c.store, data, s), c.store.listUniEnrolments(c.app.id, { studentId: s.id })]);
    const advisor = record.uni?.advisorId ? await c.store.getSchoolPerson(c.app.id, record.uni.advisorId) : null;
    const terms = termsOf(record, data);
    return {
      title: s.name,
      subtitle: programName(record.program) ?? c.t("university.noProgram"),
      images: [c.asset(s.photoAssetId)],
      // The transcript as a PDF; its address works for an hour, as the dashboard's.
      link: transcriptPdfUrl(c.owner.deps.baseUrl, c.app.id, transcriptCode(hmacSha256(signingSecret(), "hosted-api"), c.app.id, s.id, c.now)),
      sections: [
        {
          title: null,
          text: c.t("university.cumulative", { gpa: gpa(record.standing.gpa), earned: credits(record.standing.creditsEarned), required: record.program ? credits(record.program.creditsRequired) : "—" }),
          facts: [
            fact(c.t("phoneSchool.studentCode"), s.code, "code"),
            fact(c.t("university.program"), programName(record.program) ?? c.t("university.noProgram")),
            fact(c.t("university.advisor"), advisor?.name ?? c.t("university.noAdvisor")),
            fact(c.t("phoneSchool.startYear"), record.uni?.startYear),
            fact(c.k("Phone"), s.phone, "phone"),
            fact(c.k("Email"), s.email, "email"),
          ],
        },
        ...(terms.length ? [] : [{ title: c.t("university.tabTranscripts"), text: c.t("university.noResults") }]),
        ...terms.map(({ term, rows }) => ({
          title: joined(c, [term.name, term.academicYear, c.t("university.termGpa", { gpa: gpa(gpaOf(rows, data.settings.scale)) })]),
          lines: rows.map((r) => {
            const grade = gradeOf(data.settings.scale, r.grade);
            return { title: `${r.code} ${r.title}`, detail: joined(c, [c.t("university.creditsIs", { credits: credits(r.credits) }), grade?.gpa ? `${c.t("university.points")} ${grade.points.toFixed(2)}` : null]), amount: r.grade };
          }),
        })),
      ],
      children: [{ collection: "uni-student-registrations", label: c.t("university.tabRegistration"), count: new Set(enrolments.map((e) => e.termId)).size }],
      canDelete: false,
    };
  },
  form: async (c, id) => {
    const s = await uniStudent(c, id);
    if (!s) return null;
    const [[row], all, teachers] = await Promise.all([c.store.listUniStudents(c.app.id, { studentIds: [s.id] }), c.store.listUniPrograms(c.app.id), c.store.listSchoolPeople(c.app.id, { role: "teacher" })]);
    return {
      values: { programId: row?.programId ? String(row.programId) : "", advisorId: row?.advisorId ? String(row.advisorId) : "", startYear: row?.startYear ?? "" },
      fields: [
        field.select("programId", c.t("university.program"), withEmpty(c.t("university.none"), all.map((p) => ({ value: String(p.id), label: programName(p)! })))),
        field.select("advisorId", c.t("university.advisor"), withEmpty(c.t("university.none"), named(teachers.filter((p) => p.active || p.id === row?.advisorId)))),
        field.text("startYear", c.t("university.startYear"), { max: UNI_LIMITS.year, hint: "2026/2027" }),
      ],
    };
  },
  save: { action: saves(saveUniStudentAction), data: (_c, _sent, id, data) => data.set("studentId", id ?? "") },
};

async function uniStudent(c: Content, id: string | null | undefined): Promise<SchoolPerson | null> {
  const s = idOf(id) ? await c.store.getSchoolPerson(c.app.id, idOf(id)!) : null;
  return s?.role === "student" ? s : null;
}

// ——— Terms and their sections ———

const termOf = async (c: Content, id: string | null) => (await c.store.listUniTerms(c.app.id)).find((t) => t.id === idOf(id)) ?? null;
const sectionName = (s: Pick<UniSection, "code" | "courseId">, courseById: ReadonlyMap<number, UniCourse>) => `${courseById.get(s.courseId)?.code ?? "?"}-${s.code}`;
const meetingLine = (c: Content, m: UniMeeting) => `${weekday(c, m.weekday)} ${span(m.startMinute, m.endMinute)}${m.room ? ` (${m.room})` : ""}`;
const termDates = (c: Content, t: UniTerm) => c.t("university.termFacts", { starts: day(c, t.startsOn)!, ends: day(c, t.endsOn)!, opens: day(c, t.registrationOpens)!, closes: day(c, t.registrationCloses)!, drop: day(c, t.dropUntil)! });

const terms: Collection = {
  ...UNI_PAGE,
  id: "uni-terms",
  icon: "calendar_month",
  label: (c) => c.t("university.tabTerms"),
  addLabel: (c) => c.t("university.addTerm"),
  empty: (c) => c.t("phoneSchool.termsEmpty"),
  list: async (c) => {
    const [all, today] = await Promise.all([c.store.listUniTerms(c.app.id), todayOf(c)]);
    return all.map((t) => ({
      id: String(t.id),
      title: joined(c, [t.name, t.academicYear]),
      subtitle: termDates(c, t),
      status: t.startsOn <= today && today <= t.endsOn ? { label: c.t("phoneSchool.now"), tone: "good" as const } : t.registrationOpens <= today && today <= t.registrationCloses ? { label: c.t("phoneSchool.registering"), tone: "info" as const } : null,
    }));
  },
  detail: async (c, id) => {
    const t = await termOf(c, id);
    if (!t) return null;
    const [sections, all, teachers, registrations] = await Promise.all([c.store.listUniSections(c.app.id, { termId: t.id }), c.store.listUniCourses(c.app.id), c.store.listSchoolPeople(c.app.id, { role: "teacher" }), c.store.listUniRegistrations(c.app.id, { termId: t.id })]);
    const [course, teacher] = [byId(all), names(teachers)];
    return {
      title: joined(c, [t.name, t.academicYear]),
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("university.termStarts"), day(c, t.startsOn)),
            fact(c.t("university.termEnds"), day(c, t.endsOn)),
            fact(c.t("university.registrationOpens"), day(c, t.registrationOpens)),
            fact(c.t("university.registrationCloses"), day(c, t.registrationCloses)),
            fact(c.t("university.dropUntil"), day(c, t.dropUntil)),
          ],
        },
        // The week: each day's lectures by time.
        ...[1, 2, 3, 4, 5, 6, 7].map((d) => ({
          title: weekday(c, d),
          lines: sections
            .flatMap((s) => s.meetings.filter((m) => m.weekday === d).map((m) => ({ s, m })))
            .sort((a, b) => a.m.startMinute - b.m.startMinute || sectionName(a.s, course).localeCompare(sectionName(b.s, course)))
            .map(({ s, m }) => ({ title: sectionName(s, course), detail: joined(c, [s.lecturerId ? teacher.get(s.lecturerId) : null, m.room]), amount: span(m.startMinute, m.endMinute) })),
        })),
      ],
      children: [
        { collection: "uni-sections", label: c.t("phoneSchool.sections"), count: sections.length },
        { collection: "uni-registrations", label: c.t("university.tabRegistration"), count: registrations.length },
      ],
      deleteText: c.t("university.deleteTerm", { name: t.name }),
    };
  },
  form: async (c, id) => {
    const t = id === null ? null : await termOf(c, id);
    if (id !== null && !t) return null;
    return {
      values: { name: t?.name ?? "", academicYear: t?.academicYear ?? "", startsOn: t?.startsOn ?? "", endsOn: t?.endsOn ?? "", registrationOpens: t?.registrationOpens ?? "", registrationCloses: t?.registrationCloses ?? "", dropUntil: t?.dropUntil ?? "" },
      fields: [
        field.text("name", c.t("university.termName"), { required: true, max: 80, hint: c.t("university.termNameExample") }),
        field.text("academicYear", c.t("university.academicYear"), { required: true, max: UNI_LIMITS.year, hint: "2026/2027" }),
        field.date("startsOn", c.t("university.termStarts"), { required: true }),
        field.date("endsOn", c.t("university.termEnds"), { required: true }),
        field.date("registrationOpens", c.t("university.registrationOpens"), { required: true }),
        field.date("registrationCloses", c.t("university.registrationCloses"), { required: true }),
        field.date("dropUntil", c.t("university.dropUntil"), { required: true }),
      ],
    };
  },
  save: { action: saves(saveTermAction) },
  remove: { action: deleteTermAction },
};

const sections: Collection = {
  ...UNI_PAGE,
  id: "uni-sections",
  icon: "class",
  parent: "uni-terms",
  label: (c) => c.t("phoneSchool.sections"),
  addLabel: (c) => c.t("university.addSection"),
  empty: (c) => c.t("university.noSections"),
  filters: (c) => [
    { value: "open", label: c.t("phoneSchool.notPublished") },
    { value: "published", label: c.t("university.resultsOut") },
  ],
  list: async (c) => {
    const t = await termOf(c, c.parent);
    if (!t) return [];
    const [own, all, teachers, taken, enrolments] = await Promise.all([c.store.listUniSections(c.app.id, { termId: t.id }), c.store.listUniCourses(c.app.id), c.store.listSchoolPeople(c.app.id, { role: "teacher" }), seatsTaken(c.store, c.app.id, t.id), c.store.listUniEnrolments(c.app.id, { termId: t.id })]);
    const [course, teacher] = [byId(all), names(teachers)];
    return own
      .map((s) => {
        const rows = enrolments.filter((e) => e.sectionId === s.id && holdsSeat(e));
        return {
          id: String(s.id),
          title: `${sectionName(s, course)} ${course.get(s.courseId)?.title ?? ""}`.trim(),
          subtitle: joined(c, [s.lecturerId ? teacher.get(s.lecturerId) : c.t("university.noLecturer"), c.t("university.seatsTaken", { taken: taken.get(s.id) ?? 0, seats: s.seats })]),
          status: s.resultsPublishedAt ? { label: c.t("university.resultsOut"), tone: "good" as const } : null,
          meta: [...s.meetings.map((m) => meetingLine(c, m)), c.t("university.gradedOf", { graded: rows.filter((e) => e.grade !== null).length, count: rows.length })],
          filters: [s.resultsPublishedAt ? "published" : "open"],
        };
      })
      .sort((a, b) => a.title.localeCompare(b.title));
  },
  detail: async (c, id) => {
    const s = idOf(id) ? await c.store.getUniSection(c.app.id, idOf(id)!) : null;
    if (!s) return null;
    const [data, enrolments, people, { timezone }] = await Promise.all([uniData(c.store, c.app.id), c.store.listUniEnrolments(c.app.id, { sectionId: s.id }), c.store.listSchoolPeople(c.app.id), settingsOf(c)]);
    const person = byId(people);
    const by = (e: { studentId: number }) => person.get(e.studentId)?.name ?? "—";
    const enrolled = enrolments.filter((e) => e.status === "enrolled" && person.has(e.studentId)).sort((a, b) => by(a).localeCompare(by(b)));
    const others = enrolments.filter((e) => e.status !== "enrolled").sort((a, b) => a.addedAt.getTime() - b.addedAt.getTime());
    const lecturer = s.lecturerId ? person.get(s.lecturerId) : undefined;
    const scale = data.settings.scale;
    return {
      title: `${sectionName(s, data.courses)} ${data.courses.get(s.courseId)?.title ?? ""}`.trim(),
      subtitle: data.termById.get(s.termId)?.name ?? null,
      status: s.resultsPublishedAt ? { label: c.t("university.resultsOut"), tone: "good" } : null,
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("university.lecturer"), lecturer?.name ?? c.t("university.noLecturer")),
            fact(c.k("Phone"), lecturer?.phone, "phone"),
            fact(c.t("university.seats"), c.t("university.seatsTaken", { taken: enrolments.filter(holdsSeat).length, seats: s.seats })),
            fact(c.t("university.tabResults"), s.resultsPublishedAt ? dayTime(c, s.resultsPublishedAt, timezone) : c.t("phoneSchool.notPublished")),
          ],
        },
        { title: c.t("university.lectures"), lines: s.meetings.map((m) => ({ title: weekday(c, m.weekday), detail: m.room, amount: span(m.startMinute, m.endMinute) })) },
        { title: c.t("university.tabStudents"), text: enrolled.length ? null : c.t("university.noEnrolled"), lines: enrolled.map((e) => ({ title: by(e), detail: joined(c, [person.get(e.studentId)?.code, e.mark !== null && `${e.mark}%`]), amount: e.grade ?? "—" })) },
        { title: c.t("phoneSchool.otherStudents"), lines: others.map((e) => ({ title: by(e), detail: c.t(ENROLMENT[e.status].key) })) },
      ],
      actions: enrolled.length
        ? [
            {
              id: "grades",
              label: c.t("phoneSchool.enterGrades"),
              tone: "primary",
              fields: enrolled.flatMap((e): Field[] => [
                { ...field.decimal(`mark_${e.studentId}`, c.t("university.markFor", { name: by(e) }), { unit: "%" }), section: by(e) },
                field.select(`grade_${e.studentId}`, c.t("university.gradeFor", { name: by(e) }), withEmpty(c.t("university.fromMark"), scale.map((g) => ({ value: g.letter, label: g.letter })))),
              ]),
              values: Object.fromEntries(enrolled.flatMap((e) => [[`mark_${e.studentId}`, e.mark === null ? "" : String(e.mark)], [`grade_${e.studentId}`, e.grade ?? ""]])),
            },
            { id: "publish", label: c.t(s.resultsPublishedAt ? "university.publishAgain" : "university.publish"), confirm: c.t("university.publishHint") },
          ]
        : [],
      deleteText: c.t("university.deleteSection", { name: sectionName(s, data.courses) }),
    };
  },
  form: async (c, id) => {
    const s = id === null ? null : idOf(id) ? await c.store.getUniSection(c.app.id, idOf(id)!) : null;
    if (id === null ? !(await termOf(c, c.parent)) : !s) return null;
    const [all, teachers] = await Promise.all([c.store.listUniCourses(c.app.id), c.store.listSchoolPeople(c.app.id, { role: "teacher" })]);
    return {
      values: { courseId: s ? String(s.courseId) : "", code: s?.code ?? "01", lecturerId: s?.lecturerId ? String(s.lecturerId) : "", seats: String(s?.seats ?? 40), meetings: s ? meetingsText(s.meetings) : "" },
      fields: [
        field.select("courseId", c.t("university.course"), withEmpty(c.t("university.choose"), all.map((x) => ({ value: String(x.id), label: `${x.code} ${x.title}` }))), { required: true }),
        field.text("code", c.t("university.sectionCode"), { required: true, max: UNI_LIMITS.code }),
        field.select("lecturerId", c.t("university.lecturer"), withEmpty(c.t("university.none"), named(teachers.filter((p) => p.active || p.id === s?.lecturerId)))),
        field.whole("seats", c.t("university.seats"), { required: true }),
        field.long("meetings", c.t("university.lectures"), { hint: c.t("university.lecturesHint") }),
      ],
    };
  },
  save: {
    action: saves(saveSectionAction),
    data: async (c, _sent, id, data) => data.set("termId", String((idOf(id) ? await c.store.getUniSection(c.app.id, idOf(id)!) : null)?.termId ?? c.parent ?? "")),
  },
  remove: { action: deleteSectionAction },
  acts: { grades: { action: saves(saveSectionGradesAction), data: (_c, id, _v, data) => data.set("sectionId", id) }, publish: { action: saves(publishSectionAction), data: (_c, id, _v, data) => data.set("sectionId", id) } },
};

// ——— Registration ———

const REGISTRATION: Record<UniRegistrationStatus, { key: DashKey; tone: Tone }> = {
  draft: { key: "university.statusDraft", tone: "neutral" },
  submitted: { key: "university.statusSubmitted", tone: "warn" },
  approved: { key: "university.statusApproved", tone: "good" },
  returned: { key: "university.statusReturned", tone: "bad" },
};
const ENROLMENT: Record<UniEnrolmentStatus, { key: DashKey }> = { pending: { key: "university.enrolPending" }, enrolled: { key: "university.enrolEnrolled" }, waitlisted: { key: "university.enrolWaitlisted" }, dropped: { key: "university.enrolDropped" } };

/** `<term>_<student>`: a student's registration in a term. Listed for a term (the one open now without a choice), or for a student in every term. */
const registrationsOf = (whose: "term" | "student"): Omit<Collection, "id"> => ({
  ...UNI_PAGE,
  icon: "how_to_reg",
  group: "requests",
  label: (c) => c.t("university.tabRegistration"),
  empty: (c) => c.t("university.noStudents"),
  filters: (c) => (Object.keys(REGISTRATION) as UniRegistrationStatus[]).map((s) => ({ value: s, label: c.t(REGISTRATION[s].key) })),
  list: async (c) => {
    const [data, people, today] = await Promise.all([uniData(c.store, c.app.id), c.store.listSchoolPeople(c.app.id, { role: "student" }), todayOf(c)]);
    const asked = idOf(c.parent);
    const which = whose === "student" ? data.terms : [asked ? data.termById.get(asked) : registrationTerm(data.terms, data.settings, today)].filter((t): t is UniTerm => Boolean(t));
    const theirs = people.filter((p) => (whose === "student" ? p.id === asked : p.active));
    const rows = (
      await Promise.all(
        which.map(async (t) => {
          const [sent, enrolments] = await Promise.all([c.store.listUniRegistrations(c.app.id, { termId: t.id }), c.store.listUniEnrolments(c.app.id, { termId: t.id })]);
          const status = new Map(sent.map((r) => [r.studentId, r.status]));
          return theirs.map((s) => {
            const own = enrolments.filter((e) => e.studentId === s.id && holdsSeat(e));
            const state = status.get(s.id) ?? "draft";
            return {
              id: `${t.id}_${s.id}`,
              title: s.name,
              subtitle: joined(c, [t.name, s.code, c.t("university.creditsIs", { credits: credits(own.reduce((sum, e) => sum + (data.courses.get(e.courseId)?.credits ?? 0), 0)) })]),
              status: { label: c.t(REGISTRATION[state].key), tone: REGISTRATION[state].tone },
              meta: [own.map((e) => data.courses.get(e.courseId)?.code).filter(Boolean).join(", ") || null],
              waiting: state === "submitted",
              filters: [state],
            };
          });
        }),
      )
    ).flat();
    return [...rows.filter((r) => r.waiting), ...rows.filter((r) => !r.waiting)];
  },
  detail: async (c, id) => {
    const [data, today] = [await uniData(c.store, c.app.id), await todayOf(c)];
    const [termId, studentId] = id.split("_");
    const [term, student] = [data.termById.get(idOf(termId) ?? 0), await uniStudent(c, studentId)];
    return term && student ? registrationDetail(c, data, term, student, today) : null;
  },
  acts: Object.fromEntries(
    (
      [
        ["approve", saves(decideRegistrationAction), "approve"],
        ["return", saves(decideRegistrationAction), "return"],
        ["add", saves(officeAddSectionAction), null],
        ["drop", officeDropSectionAction, null],
      ] as const
    ).map(([name, action, decision]) => [
      name,
      {
        action,
        data: (_c: Content, id: string, _v: unknown, data: FormData) => {
          const [termId, studentId] = id.split("_");
          data.set("termId", termId ?? "");
          data.set("studentId", studentId ?? "");
          if (decision) data.set("decision", decision);
        },
      },
    ]),
  ),
});
const registrations: Collection = { ...registrationsOf("term"), id: "uni-registrations" };
const studentRegistrations: Collection = { ...registrationsOf("student"), id: "uni-student-registrations", parent: "uni-students" };

async function registrationDetail(c: Content, data: UniData, term: UniTerm, student: SchoolPerson, today: string): Promise<Detail> {
  const record = await academicRecord(c.store, data, student);
  const [view, advisor, { timezone }] = await Promise.all([registrationView(c.store, data, record, term, today), record.uni?.advisorId ? c.store.getSchoolPerson(c.app.id, record.uni.advisorId) : null, settingsOf(c)]);
  const state = view.registration?.status ?? "draft";
  const mine = view.mine.map((r) => ({ value: String(r.section.id), label: `${r.course.code}-${r.section.code} ${r.course.title}` }));
  // What each section offered would run into, as the dashboard's list says it.
  const offered = view.offered
    .filter((o) => !view.mine.some((m) => m.section.id === o.section.id))
    .map((o) => ({ value: String(o.section.id), label: joined(c, [`${o.course.code}-${o.section.code} ${o.course.title}`, c.t("university.seatsLeft", { count: o.left }), ...o.check.problems.map((p) => c.k(addProblemMessage(p.code, p.detail)))]) }));
  const note = field.long("note", c.t("university.noteOptional"), { max: UNI_LIMITS.note });
  return {
    title: student.name,
    subtitle: joined(c, [term.name, programName(record.program) ?? c.t("university.noProgram")]),
    status: { label: c.t(REGISTRATION[state].key), tone: REGISTRATION[state].tone },
    sections: [
      {
        title: null,
        facts: [
          fact(c.t("university.credits"), c.t("university.creditsRange", { credits: credits(view.credits), min: credits(view.limits.min), max: credits(view.limits.max) })),
          fact(c.t("university.advisor"), advisor?.name ?? c.t("university.noAdvisor")),
          fact(c.t("phoneSchool.sentAt"), dayTime(c, view.registration?.submittedAt, timezone)),
          fact(c.t("phoneSchool.answeredAt"), dayTime(c, view.registration?.decidedAt, timezone)),
          fact(c.t("school.note"), view.registration?.note),
          fact(c.t("phoneSchool.registrationDays"), c.t("university.windowIs", { opens: day(c, term.registrationOpens)!, closes: day(c, term.registrationCloses)!, drop: day(c, term.dropUntil)! })),
        ],
      },
      {
        title: c.t("phoneSchool.sections"),
        text: view.mine.length ? null : c.t("university.noSectionsYet"),
        lines: view.mine.map((r) => ({ title: `${r.course.code}-${r.section.code} ${r.course.title}`, detail: joined(c, [c.t(ENROLMENT[r.enrolment.status].key), ...r.section.meetings.map((m) => meetingLine(c, m))]), amount: credits(r.course.credits) })),
      },
    ],
    actions: [
      ...(state === "submitted" ? [{ id: "approve", label: c.t("university.approve"), tone: "primary" as const, fields: [note] }, { id: "return", label: c.t("university.sendBack"), fields: [note] }] : []),
      ...(offered.length ? [{ id: "add", label: c.t("university.addToSection"), fields: [field.select("sectionId", c.t("university.section"), withEmpty(c.t("university.choose"), offered), { required: true }), field.switch("override", c.t("university.override"), { hint: c.t("university.overrideHint") })] }] : []),
      ...(mine.length ? [{ id: "drop", label: c.t("phoneSchool.dropSection"), tone: "danger" as const, fields: [field.select("sectionId", c.t("university.section"), mine, { required: true })], values: { sectionId: mine[0]!.value } }] : []),
    ],
  };
}

export const SCHOOL_UNIVERSITY: readonly Collection[] = [faculties, departments, programs, courses, students, terms, sections, registrations, studentRegistrations];
export const SCHOOL_UNIVERSITY_SETTINGS: readonly Collection[] = [
  importPage({ id: "uni-courses-import", icon: "upload", label: "university.importCourses", intro: "university.importCoursesIntro", example: COURSES_CSV_EXAMPLE, action: importCoursesAction, shown: isUniversity }),
  importPage({ id: "uni-students-import", icon: "upload", label: "university.importStudents", intro: "university.importStudentsIntro", example: STUDENTS_CSV_EXAMPLE, action: importUniStudentsAction, shown: isUniversity }),
];
