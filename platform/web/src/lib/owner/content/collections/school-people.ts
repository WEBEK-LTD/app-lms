import { deleteSchoolClassAction, deleteSchoolPersonAction, deleteSchoolSubjectAction, answerLeaveAction, importSchoolPeopleAction, saveSchoolClassAction, saveSchoolPersonAction, saveSchoolSubjectAction } from "@/app/actions/school";
import { addPickupPersonAction, deletePickupNoteAction, removePickupPersonAction, savePickupNoteAction } from "@/app/actions/school-parent";
import { removeSamplesAction } from "@/app/actions/samples";
import type { DashKey } from "@/i18n/dashboard";
import type { SchoolExcuseStatus, SchoolLeaveKind, SchoolLeaveStatus, SchoolPerson, SchoolRole } from "../../../data/types";
import { SCHOOL_ROLES } from "../../../data/types";
import { mediaLink } from "../../../media/files";
import { checkinBoard, type CheckinState } from "../../../school/checkin";
import { classFormValues, PEOPLE_CSV_EXAMPLE, personFormValues, SCHOOL_LIMITS } from "../../../school/forms";
import { PARENT_LIMITS, slipFor } from "../../../school/parent";
import { classProgress } from "../../../school/syllabus";
import { daysBetween, STAFF_LIMITS, workFormValues } from "../../../school/staff";
import { count, day, dayTime, fact, field, idOf, joined, saves } from "../build";
import type { Collection, Content, Field, Line, Tone } from "../types";
import { activeStudents, byId, dayBoxes, fileFact, importPage, named, names, REPORT_PERIODS, SCHOOL_PAGE, settingsOf, span, todayOf, weekday, withEmpty } from "./school-common";
import { samplesIn, samplesOut } from "./papers";

/** 315 A school's classes and subjects, its students, parents, teachers and staff with who belongs to whom, who picks a child up, and leave requests. */

export const ROLE_KEYS: Record<SchoolRole, DashKey> = { student: "school.students", parent: "school.parents", teacher: "school.teachers", staff: "school.staff" };
const ROLE_ONE: Record<SchoolRole, DashKey> = { student: "phoneSchool.isStudent", parent: "phoneSchool.isParent", teacher: "phoneSchool.isTeacher", staff: "phoneSchool.isStaff" };
export const STATE_KEYS: Record<CheckinState, DashKey> = { not_yet: "school.stateNotYet", in: "school.stateIn", left: "school.stateLeft", absent: "school.stateAbsent", excused: "school.stateExcused", leave: "school.stateLeave", off: "school.stateOff" };
export const STATE_TONES: Record<CheckinState, Tone> = { not_yet: "neutral", in: "good", left: "info", absent: "bad", excused: "warn", leave: "warn", off: "neutral" };
export const EXCUSE_KEYS: Record<SchoolExcuseStatus, DashKey> = { pending: "parents.pending", accepted: "parents.accepted", declined: "parents.declinedStatus", cancelled: "parents.cancelled" };
export const EXCUSE_TONES: Record<SchoolExcuseStatus, Tone> = { pending: "warn", accepted: "good", declined: "bad", cancelled: "neutral" };

/** "Sunday, Monday · 07:30–15:00"; null without their own hours. */
export const workLine = (c: Content, person: SchoolPerson): string | null =>
  person.workHours ? joined(c, [[...person.workHours.days].sort((a, b) => a - b).map((d) => weekday(c, d)).join(", "), span(person.workHours.startMinute, person.workHours.endMinute)]) : null;

// ——— Classes and subjects ———

const classes: Collection = {
  ...SCHOOL_PAGE,
  id: "school-classes",
  icon: "school",
  group: "content",
  label: (c) => c.t("school.classes"),
  addLabel: (c) => c.t("school.addClass"),
  empty: (c) => c.t("school.noClasses"),
  filters: async (c) => [...new Set((await c.store.listSchoolClasses(c.app.id)).map((k) => k.grade).filter((g): g is string => Boolean(g)))].map((g) => ({ value: g, label: g })),
  list: async (c) => {
    const [all, students, teachers] = await Promise.all([c.store.listSchoolClasses(c.app.id), activeStudents(c), c.store.listSchoolPeople(c.app.id, { role: "teacher" })]);
    const teacher = names(teachers);
    return all.map((k) => ({
      id: String(k.id),
      title: k.name,
      subtitle: joined(c, [k.grade, c.t("school.studentCount", { count: students.filter((s) => s.classId === k.id).length })]),
      meta: [k.homeroomTeacherId ? c.t("school.classTeacherIs", { name: teacher.get(k.homeroomTeacherId) ?? "—" }) : null],
      filters: k.grade ? [k.grade] : [],
    }));
  },
  detail: async (c, id) => {
    const k = (await c.store.listSchoolClasses(c.app.id)).find((x) => x.id === idOf(id));
    if (!k) return null;
    const [students, teachers, subjects, periods, homework, assessments, marks, progress] = await Promise.all([
      activeStudents(c, k.id),
      c.store.listSchoolPeople(c.app.id, { role: "teacher" }),
      c.store.listSchoolSubjects(c.app.id),
      c.store.listSchoolPeriods(c.app.id, { classId: k.id }),
      c.store.listSchoolHomework(c.app.id, { classId: k.id }),
      c.store.listSchoolAssessments(c.app.id, { classId: k.id }),
      c.store.listSchoolAttendance(c.app.id, { classId: k.id }),
      classProgress(c.store, c.app, k, await todayOf(c)),
    ]);
    const teacher = names(teachers);
    const subject = names(subjects);
    return {
      title: k.name,
      subtitle: k.grade,
      sections: [
        {
          title: null,
          facts: [fact(c.t("phoneSchool.grade"), k.grade), fact(c.t("school.classTeacher"), k.homeroomTeacherId ? teacher.get(k.homeroomTeacherId) : null), fact(c.t("school.students"), count(c, students.length))],
        },
        { title: c.t("school.students"), lines: students.map((s) => ({ title: s.name, detail: s.code ? c.t("school.codeIs", { code: s.code }) : null })) },
        {
          title: c.t("school.weekOf", { name: k.name }),
          lines: [...periods]
            .sort((a, b) => a.weekday - b.weekday || a.startMinute - b.startMinute)
            .map((p) => ({ title: joined(c, [weekday(c, p.weekday), subject.get(p.subjectId)]), detail: joined(c, [p.teacherId ? teacher.get(p.teacherId) : null, p.room ? c.t("school.roomIs", { room: p.room }) : null]), amount: span(p.startMinute, p.endMinute) })),
        },
      ],
      children: [
        { collection: "timetable", label: c.t("school.timetable"), count: periods.length },
        { collection: "attendance-days", label: c.t("school.attendance"), count: new Set(marks.map((m) => m.date)).size },
        { collection: "homework", label: c.t("school.homework"), count: homework.length },
        { collection: "grades", label: c.t("school.grades"), count: assessments.length },
        { collection: "report-cards", label: c.t("lms.reportCards"), count: students.length },
        { collection: "syllabus-progress", label: c.t("reports.progress"), count: progress.subjects.length },
      ],
      deleteText: c.t("school.deleteClass", { name: k.name }),
    };
  },
  form: async (c, id) => {
    const k = id === null ? null : ((await c.store.listSchoolClasses(c.app.id)).find((x) => x.id === idOf(id)) ?? null);
    if (id !== null && !k) return null;
    const teachers = (await c.store.listSchoolPeople(c.app.id, { role: "teacher" })).filter((p) => p.active || p.id === k?.homeroomTeacherId);
    return {
      values: classFormValues(k),
      fields: [
        field.text("name", c.t("school.className"), { required: true, max: SCHOOL_LIMITS.className, hint: c.t("school.classNameExample") }),
        field.text("grade", c.t("school.grade"), { max: SCHOOL_LIMITS.grade, hint: c.t("school.gradeHint") }),
        field.select("homeroomTeacherId", c.t("school.classTeacher"), withEmpty(c.t("school.none"), named(teachers))),
      ],
    };
  },
  save: { action: saves(saveSchoolClassAction) },
  remove: { action: deleteSchoolClassAction },
};

const subjects: Collection = {
  ...SCHOOL_PAGE,
  id: "school-subjects",
  icon: "menu_book",
  group: "content",
  label: (c) => c.t("school.subjects"),
  addLabel: (c) => c.t("school.addSubject"),
  empty: (c) => c.t("school.noSubjects"),
  list: async (c) => (await c.store.listSchoolSubjects(c.app.id)).map((s) => ({ id: String(s.id), title: s.name })),
  detail: async (c, id) => {
    const s = (await c.store.listSchoolSubjects(c.app.id)).find((x) => x.id === idOf(id));
    if (!s) return null;
    const [periods, all, people] = await Promise.all([c.store.listSchoolPeriods(c.app.id), c.store.listSchoolClasses(c.app.id), c.store.listSchoolPeople(c.app.id, { role: "teacher" })]);
    const teacher = names(people);
    // Who teaches it where, from the timetable.
    const lines = all.flatMap((k): Line[] => {
      const own = periods.filter((p) => p.classId === k.id && p.subjectId === s.id);
      return own.length ? [{ title: k.name, detail: [...new Set(own.map((p) => (p.teacherId ? (teacher.get(p.teacherId) ?? null) : null)).filter(Boolean))].join(", ") || null, amount: c.t("phoneSchool.lessonsAWeek", { count: own.length }) }] : [];
    });
    return { title: s.name, sections: [{ title: c.t("school.timetable"), lines }], deleteText: c.t("school.deleteSubject", { name: s.name }) };
  },
  form: async (c, id) => {
    const s = id === null ? null : (await c.store.listSchoolSubjects(c.app.id)).find((x) => x.id === idOf(id));
    if (s === undefined) return null;
    return { values: { name: s?.name ?? "" }, fields: [field.text("name", c.t("school.subjectName"), { required: true, max: SCHOOL_LIMITS.subjectName, hint: c.t("school.subjectExample") })] };
  },
  save: { action: saves(saveSchoolSubjectAction) },
  remove: { action: deleteSchoolSubjectAction },
};

// ——— People ———

const people: Collection = {
  ...SCHOOL_PAGE,
  id: "school-people",
  icon: "groups",
  group: "content",
  label: (c) => c.t("school.people"),
  addLabel: (c) => c.t("phoneSchool.addPerson"),
  empty: (c) => c.t("school.noPeople"),
  head: (c) => samplesIn(c, "school"),
  filters: (c) => [...SCHOOL_ROLES.map((r) => ({ value: r, label: c.t(ROLE_KEYS[r]) })), { value: "app", label: c.t("school.usesApp") }, { value: "inactive", label: c.t("school.inactive") }],
  list: async (c) => {
    const [all, klasses, family] = await Promise.all([c.store.listSchoolPeople(c.app.id), c.store.listSchoolClasses(c.app.id), c.store.listSchoolFamily(c.app.id, {})]);
    const klass = names(klasses);
    const person = byId(all);
    const childrenOf = new Map<number, string[]>();
    const parentsOf = new Map<number, string[]>();
    for (const l of family) {
      const [p, s] = [person.get(l.parentId), person.get(l.studentId)];
      if (!p || !s) continue;
      childrenOf.set(p.id, [...(childrenOf.get(p.id) ?? []), s.name]);
      parentsOf.set(s.id, [...(parentsOf.get(s.id) ?? []), p.name]);
    }
    const line = (p: SchoolPerson) => {
      const related = p.role === "parent" ? childrenOf.get(p.id) : p.role === "student" ? parentsOf.get(p.id) : undefined;
      return related ? c.t(p.role === "parent" ? "school.childrenAre" : "school.parentsAre", { names: related.join(", ") }) : null;
    };
    return SCHOOL_ROLES.flatMap((role) => all.filter((p) => p.role === role)).map((p) => ({
      id: String(p.id),
      title: p.name,
      subtitle: joined(c, [p.phone, p.email, p.code ? c.t("school.codeIs", { code: p.code }) : null]),
      status: p.active ? (p.userId !== null ? { label: c.t("school.usesApp"), tone: "good" as const } : null) : { label: c.t("school.inactive"), tone: "neutral" as const },
      meta: [c.t(ROLE_ONE[p.role]), p.classId ? klass.get(p.classId) : null, p.jobTitle, p.department, line(p)],
      filters: [p.role, ...(p.userId !== null ? ["app"] : []), ...(p.active ? [] : ["inactive"])],
    }));
  },
  detail: async (c, id) => {
    const p = idOf(id) ? await c.store.getSchoolPerson(c.app.id, idOf(id)!) : null;
    if (!p) return null;
    const student = p.role === "student";
    const works = p.role === "teacher" || p.role === "staff";
    const [settings, klasses, family, today] = await Promise.all([
      settingsOf(c),
      c.store.listSchoolClasses(c.app.id),
      student ? c.store.listSchoolFamily(c.app.id, { studentId: p.id }) : p.role === "parent" ? c.store.listSchoolFamily(c.app.id, { parentId: p.id }) : [],
      todayOf(c),
    ]);
    const klass = names(klasses);
    const related = family.length ? await c.store.listSchoolPeople(c.app.id, { ids: family.map((l) => (student ? l.parentId : l.studentId)) }) : [];
    const board = p.active && p.role !== "parent" ? (await checkinBoard(c.store, c.app, today, c.now)).find((b) => b.person.id === p.id) : undefined;
    const loans = p.role === "parent" ? [] : await c.store.listSchoolBookLoans(c.app.id, { personId: p.id, limit: 500 });
    return {
      title: p.name,
      subtitle: joined(c, [c.t(ROLE_ONE[p.role]), p.classId ? klass.get(p.classId) : null]),
      images: [c.asset(p.photoAssetId)],
      status: p.active ? (p.userId !== null ? { label: c.t("school.usesApp"), tone: "good" } : null) : { label: c.t("school.inactive"), tone: "neutral" },
      sections: [
        {
          title: null,
          facts: [
            fact(c.k("Phone"), p.phone, "phone"),
            fact(c.k("Email"), p.email, "email"),
            student && fact(c.t("school.class"), p.classId ? klass.get(p.classId) : c.t("school.noClass")),
            fact(c.t("phoneSchool.studentCode"), p.code, "code"),
            works && fact(c.t("phoneSchool.job"), p.jobTitle ?? c.t("school.noJob")),
            fact(c.t("university.department"), p.department),
            fact(c.t("school.workDays"), workLine(c, p)),
            board && fact(c.t("school.checkin"), c.t("school.todayIs", { state: c.t(STATE_KEYS[board.state]) })),
            fact(c.t("phoneSchool.addedOn"), day(c, p.createdAt)),
          ],
        },
        { title: c.t("phoneSchool.duties"), text: p.duties ?? null },
        {
          title: c.t(student ? "school.parents" : "school.children"),
          lines: related.map((r) => ({ title: r.name, detail: joined(c, student ? [r.phone, r.email] : [r.classId ? klass.get(r.classId) : null, r.code ? c.t("school.codeIs", { code: r.code }) : null]) })),
        },
        // The numbers to touch: the parents' of a student, as their page lists them.
        ...(student && related.length ? [{ title: null, facts: related.map((r) => (r.phone ? fact(r.name, r.phone, "phone") : fact(r.name, r.email, "email"))) }] : []),
        ...(student ? await studentSections(c, p, settings.timezone, byId(related), today) : []),
      ],
      children: [
        ...(student
          ? [
              { collection: "pickup-people", label: c.t("parents.pickup"), count: (await c.store.getSchoolPickup(c.app.id, p.id))?.people.length ?? 0 },
              { collection: "pickup-notes", label: c.t("parents.pickupNotes"), count: (await c.store.listSchoolPickupNotes(c.app.id, { studentId: p.id, from: today })).length },
              { collection: "excuses", label: c.t("parents.excuses"), count: (await c.store.listSchoolExcuses(c.app.id, { studentId: p.id })).length },
              { collection: "teacher-reports", label: c.t("reports.inbox"), count: (await c.store.listSchoolReports(c.app.id, { studentId: p.id, statuses: ["sent", "returned", "approved"] })).length },
              ...(p.classId ? [{ collection: "report-card-periods", label: c.t("lms.reportCard"), count: REPORT_PERIODS }] : []),
              { collection: "behaviour", label: c.t("schoolLife.behaviour"), count: (await c.store.listSchoolBehaviour(c.app.id, { studentId: p.id })).length },
              { collection: "fees", label: c.t("school.fees"), count: (await c.store.listSchoolFees(c.app.id, { studentId: p.id })).length },
            ]
          : []),
        ...(works ? [{ collection: "leave-requests", label: c.t("school.leaveRequests"), count: (await c.store.listSchoolLeave(c.app.id, { personId: p.id })).length }] : []),
        ...(p.role === "parent" ? [] : [{ collection: "checkin-days", label: c.t("phoneSchool.checkinDays"), count: (await c.store.listSchoolCheckins(c.app.id, { personId: p.id })).length }, { collection: "library-loans", label: c.t("library.personHistory"), count: loans.length }]),
      ],
      actions: await sampleActions(c, p.id),
      deleteText: c.t("school.deletePerson", { name: p.name }),
    };
  },
  form: async (c, id) => {
    const p = id === null ? null : idOf(id) ? await c.store.getSchoolPerson(c.app.id, idOf(id)!) : null;
    if (id !== null && !p) return null;
    const klasses = await c.store.listSchoolClasses(c.app.id);
    const family = p?.role === "parent" ? await c.store.listSchoolFamily(c.app.id, { parentId: p.id }) : [];
    const children = family.length ? await c.store.listSchoolPeople(c.app.id, { ids: family.map((l) => l.studentId) }) : [];
    // A new person's fields follow their role; one there keeps theirs.
    const only = (roles: SchoolRole[], fields: Field[]): Field[] => (p ? (roles.includes(p.role) ? fields : []) : fields.map((f) => ({ ...f, when: { field: "role", is: roles } })));
    const t = c.t;
    return {
      values: { ...personFormValues(p), ...workFormValues(p), children: children.map((s) => s.code ?? s.name).join(", ") },
      fields: [
        ...(p ? [] : [field.select("role", t("phoneSchool.role"), SCHOOL_ROLES.map((r) => ({ value: r, label: t(ROLE_ONE[r]) })), { required: true })]),
        field.text("name", t("school.name"), { required: true, max: SCHOOL_LIMITS.personName }),
        field.phone("phone", t("school.phone"), { hint: t("school.phoneHint") }),
        field.email("email", t("school.emailOptional")),
        ...only(["student"], [field.select("classId", t("school.class"), withEmpty(t("school.noClass"), named(klasses))), field.text("code", t("school.studentCode"), { max: SCHOOL_LIMITS.code, hint: t("school.studentCodeHint") })]),
        ...only(["parent"], [field.text("children", t("school.children"), { hint: t("school.childrenHint") })]),
        ...only(
          ["teacher", "staff"],
          [
            field.text("jobTitle", t("school.jobTitle"), { max: STAFF_LIMITS.jobTitle, hint: t("school.jobExample") }),
            field.text("department", t("school.department"), { max: STAFF_LIMITS.department, hint: t("school.departmentHint") }),
            { ...dayBoxes(c, "workDays", "workDay", t("school.workDays")), hint: t("school.workHint") },
            field.time("workStart", t("school.workStart")),
            field.time("workEnd", t("school.workEnd")),
            field.long("duties", t("school.duties"), { max: STAFF_LIMITS.duties, hint: t("school.dutiesHint") }),
          ],
        ),
        ...(p ? [field.switch("active", t("school.active"))] : []),
      ],
    };
  },
  save: {
    action: saves(saveSchoolPersonAction),
    data: (_c, sent, id, data) => {
      // The parser takes a missing box as ticked: an unticked one is said.
      if (id) data.set("active", sent.values.active ?? "");
    },
  },
  remove: { action: deleteSchoolPersonAction },
  acts: { ...samplesOut("school"), removeSamples: { action: removeSamplesAction, data: (_c, _id, _v, data) => data.set("list", "school") } },
};

/** "Remove all samples", on an entry that is one. */
async function sampleActions(c: Content, personId: number) {
  const sample = (await c.store.getSchoolSettings(c.app.id))?.sampleSchool;
  return sample?.personIds.includes(personId) ? [{ id: "removeSamples", label: c.t("samples.removeAll"), tone: "danger" as const, confirm: c.t("samples.askTitle") }] : [];
}

/** Their recent excuses, and the slips not answered yet. */
async function studentSections(c: Content, student: SchoolPerson, timeZone: string, parents: ReadonlyMap<number, SchoolPerson>, today: string) {
  const [excuses, slips, klasses, pickup, notes] = await Promise.all([
    c.store.listSchoolExcuses(c.app.id, { studentId: student.id }),
    c.store.listSchoolSlips(c.app.id, { from: today }),
    c.store.listSchoolClasses(c.app.id),
    c.store.getSchoolPickup(c.app.id, student.id),
    c.store.listSchoolPickupNotes(c.app.id, { studentId: student.id, from: today }),
  ]);
  const answers = slips.length ? await c.store.listSchoolSlipAnswers(c.app.id, { slipIds: slips.map((s) => s.id), studentIds: [student.id] }) : [];
  const waiting = slips.filter((s) => slipFor(s, student, byId(klasses)) && !answers.some((a) => a.slipId === s.id));
  return [
    { title: c.t("parents.pickup"), lines: (pickup?.people ?? []).map((x) => ({ title: x.name, detail: joined(c, [x.relation, x.phone]), image: x.photo ? mediaLink(c.owner.deps.baseUrl, x.photo.fileId) : null })) },
    { title: c.t("parents.pickupNotes"), lines: notes.map((n) => ({ title: joined(c, [n.name, n.relation]), detail: joined(c, [n.phone, n.note, n.writtenBy ? c.t("parents.writtenBy", { by: n.writtenBy }) : null]), amount: day(c, n.date) })) },
    { title: c.t("parents.slipsWaiting"), lines: waiting.map((s) => ({ title: s.title, detail: c.t("parents.dueLine", { date: day(c, s.dueOn)! }) })) },
    {
      title: c.t("parents.recentExcuses"),
      lines: excuses.slice(0, 20).map((e) => ({
        title: c.t("parents.excuseLine", { from: day(c, e.startsOn)!, to: day(c, e.endsOn)!, days: daysBetween(e.startsOn, e.endsOn) }),
        detail: joined(c, [e.reason, c.t("parents.sentBy", { name: (e.parentId !== null ? parents.get(e.parentId)?.name : null) ?? "—", date: dayTime(c, e.createdAt, timeZone)! })]),
        amount: c.t(EXCUSE_KEYS[e.status]),
      })),
    },
  ];
}

// ——— Who picks a child up ———

const studentOf = async (c: Content): Promise<SchoolPerson | null> => {
  const found = idOf(c.parent) ? await c.store.getSchoolPerson(c.app.id, idOf(c.parent)!) : null;
  return found?.role === "student" ? found : null;
};

const pickupPeople: Collection = {
  ...SCHOOL_PAGE,
  id: "pickup-people",
  icon: "groups",
  group: "content",
  parent: "school-people",
  label: (c) => c.t("parents.pickup"),
  addLabel: (c) => c.t("parents.addPerson"),
  empty: (c) => c.t("parents.noPickup"),
  list: async (c) => {
    const student = await studentOf(c);
    const pickup = student ? await c.store.getSchoolPickup(c.app.id, student.id) : null;
    return (pickup?.people ?? []).map((p, i) => ({ id: String(i), title: p.name, subtitle: joined(c, [p.relation, p.phone]), image: p.photo ? mediaLink(c.owner.deps.baseUrl, p.photo.fileId) : null }));
  },
  detail: async (c, id) => {
    const student = await studentOf(c);
    const pickup = student ? await c.store.getSchoolPickup(c.app.id, student.id) : null;
    const p = /^\d{1,3}$/.test(id) ? pickup?.people[Number(id)] : undefined;
    if (!p || !pickup) return null;
    return {
      title: p.name,
      subtitle: student!.name,
      images: [p.photo ? mediaLink(c.owner.deps.baseUrl, p.photo.fileId) : null],
      sections: [
        { title: null, facts: [fact(c.t("phoneSchool.relation"), p.relation), fact(c.k("Phone"), p.phone, "phone")] },
        { title: null, text: c.t("parents.updatedBy", { by: pickup.updatedBy ?? "—", date: dayTime(c, pickup.updatedAt, (await settingsOf(c)).timezone)! }) },
      ],
      canEdit: false,
      deleteText: c.t("parents.removePerson", { name: p.name }),
    };
  },
  form: async (c, id) =>
    id !== null || !(await studentOf(c))
      ? null
      : {
          values: { name: "", relation: "", phone: "" },
          fields: [
            field.text("name", c.t("parents.personName"), { required: true, max: PARENT_LIMITS.name }),
            field.text("relation", c.t("parents.relation"), { max: PARENT_LIMITS.relation, hint: c.t("parents.relationExample") }),
            field.phone("phone", c.t("parents.phoneOptional"), { max: PARENT_LIMITS.phone }),
          ],
        },
  save: { action: saves(addPickupPersonAction), data: (c, _sent, _id, data) => data.set("studentId", c.parent ?? "") },
  remove: {
    action: removePickupPersonAction,
    data: (c, id, data) => {
      data.set("studentId", c.parent ?? "");
      data.set("index", id);
    },
  },
};

const pickupNotes: Collection = {
  ...SCHOOL_PAGE,
  id: "pickup-notes",
  icon: "event",
  group: "content",
  parent: "school-people",
  label: (c) => c.t("parents.pickupNotes"),
  addLabel: (c) => c.t("parents.addNote"),
  empty: (c) => c.t("parents.noPickupNotes"),
  list: async (c) => {
    const student = await studentOf(c);
    const notes = student ? await c.store.listSchoolPickupNotes(c.app.id, { studentId: student.id, from: await todayOf(c) }) : [];
    return notes.map((n) => ({ id: n.date, title: joined(c, [n.name, n.relation]), subtitle: joined(c, [n.phone, n.note]), meta: [day(c, n.date), n.writtenBy ? c.t("parents.writtenBy", { by: n.writtenBy }) : null] }));
  },
  detail: async (c, id) => {
    const student = await studentOf(c);
    const n = student ? (await c.store.listSchoolPickupNotes(c.app.id, { studentId: student.id, date: id }))[0] : undefined;
    if (!n) return null;
    return {
      title: n.name,
      subtitle: joined(c, [student!.name, day(c, n.date)]),
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("parents.date"), day(c, n.date)),
            fact(c.t("phoneSchool.relation"), n.relation),
            fact(c.k("Phone"), n.phone, "phone"),
            fact(c.t("school.note"), n.note),
            fact(c.t("phoneSchool.writtenBy"), n.writtenBy ? joined(c, [n.writtenBy, dayTime(c, n.createdAt, (await settingsOf(c)).timezone)]) : null),
          ],
        },
      ],
      canEdit: false,
      deleteText: c.t("parents.removeNote", { date: day(c, n.date)! }),
    };
  },
  form: async (c, id) =>
    id !== null || !(await studentOf(c))
      ? null
      : {
          values: { date: await todayOf(c), name: "", relation: "", phone: "", note: "" },
          fields: [
            field.date("date", c.t("parents.date"), { required: true }),
            field.text("name", c.t("parents.personName"), { required: true, max: PARENT_LIMITS.name }),
            field.text("relation", c.t("parents.relation"), { max: PARENT_LIMITS.relation, hint: c.t("parents.relationExample") }),
            field.phone("phone", c.t("parents.phoneOptional"), { max: PARENT_LIMITS.phone }),
            field.text("note", c.t("parents.noteOptional"), { max: PARENT_LIMITS.note }),
          ],
        },
  save: { action: saves(savePickupNoteAction), data: (c, _sent, _id, data) => data.set("studentId", c.parent ?? "") },
  remove: {
    action: deletePickupNoteAction,
    data: (c, id, data) => {
      data.set("studentId", c.parent ?? "");
      data.set("date", id);
    },
  },
};

// ——— Leave ———

const LEAVE_KIND: Record<SchoolLeaveKind, DashKey> = { sick: "school.leaveSick", annual: "school.leaveAnnual", other: "school.leaveOther" };
const LEAVE_STATUS: Record<SchoolLeaveStatus, DashKey> = { pending: "school.leavePending", approved: "school.leaveApproved", refused: "school.leaveRefused", cancelled: "school.leaveCancelled" };
const LEAVE_TONE: Record<SchoolLeaveStatus, Tone> = { pending: "warn", approved: "good", refused: "bad", cancelled: "neutral" };

const leaveRequests: Collection = {
  ...SCHOOL_PAGE,
  id: "leave-requests",
  icon: "event_busy",
  group: "requests",
  label: (c) => c.t("school.leaveRequests"),
  empty: (c) => c.t("school.noLeave"),
  filters: (c) => (Object.keys(LEAVE_STATUS) as SchoolLeaveStatus[]).map((s) => ({ value: s, label: c.t(LEAVE_STATUS[s]) })),
  list: async (c) => {
    const [leave, all] = await Promise.all([c.store.listSchoolLeave(c.app.id, idOf(c.parent) ? { personId: idOf(c.parent)! } : undefined), c.store.listSchoolPeople(c.app.id)]);
    const person = names(all);
    const waiting = leave.filter((l) => l.status === "pending").sort((a, b) => a.startsOn.localeCompare(b.startsOn) || a.id - b.id);
    return [...waiting, ...leave.filter((l) => l.status !== "pending")].map((l) => ({
      id: String(l.id),
      title: person.get(l.personId) ?? "—",
      subtitle: joined(c, [c.t(LEAVE_KIND[l.kind]), c.t("school.leaveLine", { from: day(c, l.startsOn)!, to: day(c, l.endsOn)!, days: daysBetween(l.startsOn, l.endsOn) })]),
      status: { label: c.t(LEAVE_STATUS[l.status]), tone: LEAVE_TONE[l.status] },
      meta: [l.note],
      waiting: l.status === "pending",
      filters: [l.status],
    }));
  },
  detail: async (c, id) => {
    const l = idOf(id) ? await c.store.getSchoolLeave(c.app.id, idOf(id)!) : null;
    if (!l) return null;
    const [person, { timezone }] = await Promise.all([c.store.getSchoolPerson(c.app.id, l.personId), settingsOf(c)]);
    return {
      title: person?.name ?? "—",
      subtitle: joined(c, [person?.jobTitle, person?.department]),
      images: [l.file?.kind === "image" ? mediaLink(c.owner.deps.baseUrl, l.file.fileId) : null],
      status: { label: c.t(LEAVE_STATUS[l.status]), tone: LEAVE_TONE[l.status] },
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("school.kind"), c.t(LEAVE_KIND[l.kind])),
            fact(c.t("phoneSchool.days"), c.t("school.leaveLine", { from: day(c, l.startsOn)!, to: day(c, l.endsOn)!, days: daysBetween(l.startsOn, l.endsOn) })),
            fact(c.t("phoneSchool.sentAt"), dayTime(c, l.createdAt, timezone)),
            fact(c.k("Phone"), person?.phone, "phone"),
            fileFact(c, c.t("school.leaveDocument"), l.file),
          ],
        },
        { title: c.t("school.note"), text: l.note },
        { title: c.t("phoneSchool.answer"), facts: [fact(c.t(LEAVE_STATUS[l.status]), l.answeredAt ? c.t("school.answeredBy", { by: l.answeredBy ?? "—", date: dayTime(c, l.answeredAt, timezone)! }) : null)], text: l.answer },
      ],
      actions:
        l.status === "pending"
          ? [
              { id: "approve", label: c.t("school.approve"), tone: "primary" as const, fields: [field.long("note", c.t("phoneSchool.noteToThem"), { max: STAFF_LIMITS.answer })] },
              { id: "refuse", label: c.t("school.refuse"), tone: "danger" as const, fields: [field.long("note", c.t("phoneSchool.whyRefused"), { required: true, max: STAFF_LIMITS.answer })] },
            ]
          : [],
    };
  },
  acts: {
    approve: { action: saves(answerLeaveAction), data: (_c, _id, _v, data) => data.set("answer", "approved") },
    refuse: { action: saves(answerLeaveAction), data: (_c, _id, _v, data) => data.set("answer", "refused") },
  },
};

const peopleImport = importPage({ id: "people-import", icon: "upload", label: "school.importTitle", intro: "school.importIntro", example: PEOPLE_CSV_EXAMPLE, action: importSchoolPeopleAction });

export const SCHOOL_PEOPLE: readonly Collection[] = [classes, subjects, people, pickupPeople, pickupNotes, leaveRequests];
export const SCHOOL_PEOPLE_SETTINGS: readonly Collection[] = [{ ...peopleImport, label: (c) => c.t("phoneSchool.importPeople") }];
