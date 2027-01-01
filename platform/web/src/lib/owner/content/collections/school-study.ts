import { addSchoolAssessmentAction, addSchoolHomeworkAction, deleteSchoolAssessmentAction, deleteSchoolHomeworkAction, deleteSchoolPeriodAction, saveSchoolAttendanceAction, saveSchoolPeriodAction, saveSchoolScoresAction } from "@/app/actions/school";
import { deleteSchoolExamAction, publishSchoolExamsAction, saveSchoolExamAction } from "@/app/actions/school-calendar";
import type { DashKey } from "@/i18n/dashboard";
import type { SchoolAssessmentKind, SchoolAttendance, SchoolAttendanceStatus, SchoolClass, SchoolExam } from "../../../data/types";
import { SCHOOL_ASSESSMENT_KINDS, SCHOOL_ATTENDANCE_STATUSES } from "../../../data/types";
import { addDays, isDate } from "../../../bookings/time";
import { CALENDAR_LIMITS, examFormValues } from "../../../school/calendar-forms";
import { periodFormValues, SCHOOL_LIMITS } from "../../../school/forms";
import { trimScore } from "../../../school/flow";
import { classGradebook, gradebookCsv, reportPeriod, type Gradebook, type Period, type ReportRow } from "../../../school/report-cards";
import { isoWeekday } from "../../../school/service";
import { count, day, dayTime, fact, field, idOf, joined, options, saves, section } from "../build";
import type { Collection, Content, Detail, Form, Status } from "../types";
import { activeStudents, audienceLabel, audienceOptions, fileFact, monthName, monthsBack, named, names, SCHOOL_PAGE, settingsOf, span, todayOf, weekday, WEEKDAYS, withEmpty } from "./school-common";
import { csvFile, sheetFact, slug } from "./papers";

/** 315 A school's week and work: the timetable, attendance, homework, exams, quizzes and their scores, the exams' timetable and report cards. */

const classFilters = async (c: Content) => (c.parent ? [] : named(await c.store.listSchoolClasses(c.app.id)));
const classOf = async (c: Content, id: string | null) => (await c.store.listSchoolClasses(c.app.id)).find((k) => k.id === idOf(id)) ?? null;

// ——— The timetable ———

const timetable: Collection = {
  ...SCHOOL_PAGE,
  id: "timetable",
  icon: "calendar_month",
  group: "content",
  label: (c) => c.t("school.timetable"),
  addLabel: (c) => c.t("school.addLesson"),
  empty: (c) => c.t("school.noLessons"),
  // Of one class: its days; of the school: its classes.
  filters: async (c) => (c.parent ? WEEKDAYS.map((key, i) => ({ value: `day${i + 1}`, label: c.t(key) })) : classFilters(c)),
  list: async (c) => {
    const [periods, classes, subjects, teachers] = await Promise.all([
      c.store.listSchoolPeriods(c.app.id, idOf(c.parent) ? { classId: idOf(c.parent)! } : undefined),
      c.store.listSchoolClasses(c.app.id),
      c.store.listSchoolSubjects(c.app.id),
      c.store.listSchoolPeople(c.app.id, { role: "teacher" }),
    ]);
    const [klass, subject, teacher] = [names(classes), names(subjects), names(teachers)];
    const order = new Map(classes.map((k, i) => [k.id, i]));
    return [...periods]
      .sort((a, b) => (order.get(a.classId) ?? 0) - (order.get(b.classId) ?? 0) || a.weekday - b.weekday || a.startMinute - b.startMinute)
      .map((p) => ({
        id: String(p.id),
        title: subject.get(p.subjectId) ?? "—",
        subtitle: joined(c, [weekday(c, p.weekday), span(p.startMinute, p.endMinute)]),
        meta: [c.parent ? null : klass.get(p.classId), p.teacherId ? teacher.get(p.teacherId) : null, p.room ? c.t("school.roomIs", { room: p.room }) : null],
        filters: [String(p.classId), `day${p.weekday}`],
      }));
  },
  detail: async (c, id) => {
    const p = (await c.store.listSchoolPeriods(c.app.id)).find((x) => x.id === idOf(id));
    if (!p) return null;
    const [klass, subjects, teacher] = await Promise.all([classOf(c, String(p.classId)), c.store.listSchoolSubjects(c.app.id), p.teacherId ? c.store.getSchoolPerson(c.app.id, p.teacherId) : null]);
    return {
      title: names(subjects).get(p.subjectId) ?? "—",
      subtitle: klass?.name ?? null,
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("school.class"), klass?.name),
            fact(c.t("school.day"), weekday(c, p.weekday)),
            fact(c.t("phoneSchool.hours"), span(p.startMinute, p.endMinute)),
            fact(c.t("school.teacher"), teacher?.name),
            fact(c.t("phoneSchool.room"), p.room),
          ],
        },
      ],
      deleteText: c.t("school.deleteLesson"),
    };
  },
  form: async (c, id) => {
    const p = id === null ? null : (await c.store.listSchoolPeriods(c.app.id)).find((x) => x.id === idOf(id));
    if (p === undefined) return null;
    const [classes, subjects, teachers] = await Promise.all([c.store.listSchoolClasses(c.app.id), c.store.listSchoolSubjects(c.app.id), c.store.listSchoolPeople(c.app.id, { role: "teacher" })]);
    return {
      values: { ...periodFormValues(p), classId: c.parent ?? (classes.length === 1 ? String(classes[0]!.id) : "") },
      fields: [
        ...(p ? [] : [field.select("classId", c.t("school.class"), withEmpty(c.t("school.choose"), named(classes)), { required: true })]),
        field.select(
          "weekday",
          c.t("school.day"),
          WEEKDAYS.map((key, i) => ({ value: String(i + 1), label: c.t(key) })),
        ),
        field.time("start", c.t("school.starts"), { required: true }),
        field.time("end", c.t("school.ends"), { required: true }),
        field.select("subjectId", c.t("school.subject"), withEmpty(c.t("school.choose"), named(subjects)), { required: true }),
        field.select("teacherId", c.t("school.teacher"), withEmpty(c.t("school.none"), named(teachers.filter((x) => x.active || x.id === p?.teacherId)))),
        field.text("room", c.t("school.room"), { max: SCHOOL_LIMITS.room }),
      ],
    };
  },
  save: {
    action: saves(saveSchoolPeriodAction),
    // A lesson stays in its class.
    data: async (c, _sent, id, data) => {
      const p = id ? (await c.store.listSchoolPeriods(c.app.id)).find((x) => x.id === idOf(id)) : undefined;
      if (p) data.set("classId", String(p.classId));
    },
  },
  remove: { action: deleteSchoolPeriodAction },
};

// ——— Attendance ———

const MARK_KEYS: Record<SchoolAttendanceStatus, DashKey> = { present: "school.present", absent: "school.absent", late: "school.late", excused: "school.excused" };
/** "Present 20 · Absent 2"; without the ones nobody has. */
const marksLine = (c: Content, rows: readonly Pick<SchoolAttendance, "status">[]): string =>
  joined(
    c,
    SCHOOL_ATTENDANCE_STATUSES.map((s) => {
      const n = rows.filter((r) => r.status === s).length;
      return n ? `${c.t(MARK_KEYS[s])} ${count(c, n)}` : null;
    }),
  );
const taken = (c: Content, rows: readonly unknown[]): Status => (rows.length ? { label: c.t("phoneSchool.taken"), tone: "good" } : { label: c.t("phoneSchool.notTaken"), tone: "warn" });

/** A class's day as the register shows it, and a form with each of its students. */
async function classDay(c: Content, klass: SchoolClass, date: string): Promise<{ detail: Detail; form: Form }> {
  const [students, rows, people, { timezone }] = await Promise.all([activeStudents(c, klass.id), c.store.listSchoolAttendance(c.app.id, { classId: klass.id, from: date, to: date }), c.store.listSchoolPeople(c.app.id, { role: "teacher" }), settingsOf(c)]);
  const mark = new Map(rows.map((r) => [r.studentId, r]));
  const last = [...rows].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())[0];
  return {
    detail: {
      title: klass.name,
      subtitle: day(c, date),
      status: taken(c, rows),
      sections: [
        {
          title: null,
          text: rows.length ? null : c.t("school.notTaken"),
          facts: [
            ...(rows.length ? SCHOOL_ATTENDANCE_STATUSES.map((s) => fact(c.t(MARK_KEYS[s]), count(c, rows.filter((r) => r.status === s).length))) : []),
            last && fact(c.t("phoneSchool.takenBy"), joined(c, [last.takenBy ? (names(people).get(last.takenBy) ?? "—") : c.t("school.fromSchool"), dayTime(c, last.updatedAt, timezone)])),
          ],
        },
        { title: c.t("school.students"), lines: students.map((s) => ({ title: s.name, detail: mark.get(s.id)?.note, amount: mark.has(s.id) ? c.t(MARK_KEYS[mark.get(s.id)!.status]) : "—" })) },
      ],
      canEdit: students.length > 0,
    },
    form: {
      values: Object.fromEntries(students.flatMap((s) => [[`status-${s.id}`, mark.get(s.id)?.status ?? "present"], [`note-${s.id}`, mark.get(s.id)?.note ?? ""]])),
      fields: students.flatMap((s) =>
        section(s.name, [
          field.select(`status-${s.id}`, s.name, SCHOOL_ATTENDANCE_STATUSES.map((value) => ({ value, label: c.t(MARK_KEYS[value]) }))),
          field.text(`note-${s.id}`, c.t("school.note"), { max: 300 }),
        ]),
      ),
    },
  };
}

/** The class's register can be taken from a year ago to today. */
const dayOf = async (c: Content, date: string): Promise<string | null> => {
  const today = await todayOf(c);
  return isDate(date) && date <= today && date >= addDays(today, -366) ? date : null;
};

const attendance: Collection = {
  ...SCHOOL_PAGE,
  id: "attendance",
  icon: "task_alt",
  group: "content",
  label: (c) => c.t("school.attendance"),
  empty: (c) => c.t("school.noClasses"),
  filters: (c) => [
    { value: "not_taken", label: c.t("phoneSchool.notTaken") },
    { value: "taken", label: c.t("phoneSchool.taken") },
  ],
  list: async (c) => {
    const today = await todayOf(c);
    const [classes, students, rows] = await Promise.all([c.store.listSchoolClasses(c.app.id), activeStudents(c), c.store.listSchoolAttendance(c.app.id, { from: today, to: today })]);
    return classes.map((k) => {
      const own = rows.filter((r) => r.classId === k.id);
      return {
        id: String(k.id),
        title: k.name,
        subtitle: joined(c, [day(c, today), c.t("school.studentCount", { count: students.filter((s) => s.classId === k.id).length })]),
        status: taken(c, own),
        meta: [marksLine(c, own)],
        filters: [own.length ? "taken" : "not_taken"],
      };
    });
  },
  detail: async (c, id) => {
    const klass = await classOf(c, id);
    if (!klass) return null;
    const days = new Set((await c.store.listSchoolAttendance(c.app.id, { classId: klass.id })).map((r) => r.date));
    return { ...(await classDay(c, klass, await todayOf(c))).detail, children: [{ collection: "attendance-days", label: c.t("phoneSchool.otherDays"), count: days.size }] };
  },
  form: async (c, id) => {
    const klass = await classOf(c, id);
    return klass ? (await classDay(c, klass, await todayOf(c))).form : null;
  },
  save: {
    action: saves(saveSchoolAttendanceAction),
    data: async (c, _sent, id, data) => {
      data.set("classId", id ?? "");
      data.set("date", await todayOf(c));
    },
  },
};

const attendanceDays: Collection = {
  ...SCHOOL_PAGE,
  id: "attendance-days",
  icon: "task_alt",
  group: "content",
  parent: "attendance",
  label: (c) => c.t("school.attendance"),
  filters: (c) => [
    { value: "taken", label: c.t("phoneSchool.taken") },
    { value: "not_taken", label: c.t("phoneSchool.notTaken") },
  ],
  list: async (c) => {
    const klass = await classOf(c, c.parent);
    if (!klass) return [];
    const today = await todayOf(c);
    const rows = await c.store.listSchoolAttendance(c.app.id, { classId: klass.id, from: addDays(today, -366), to: today });
    const byDay = new Map<string, SchoolAttendance[]>();
    for (const r of rows) byDay.set(r.date, [...(byDay.get(r.date) ?? []), r]);
    return Array.from({ length: 367 }, (_, i) => addDays(today, -i)).map((date) => {
      const own = byDay.get(date) ?? [];
      return { id: date, title: day(c, date)!, subtitle: weekday(c, isoWeekday(date)), status: taken(c, own), meta: [marksLine(c, own)], filters: [own.length ? "taken" : "not_taken"], words: [date] };
    });
  },
  detail: async (c, id) => {
    const [klass, date] = [await classOf(c, c.parent), await dayOf(c, id)];
    return klass && date ? (await classDay(c, klass, date)).detail : null;
  },
  form: async (c, id) => {
    const [klass, date] = [await classOf(c, c.parent), id ? await dayOf(c, id) : null];
    return klass && date ? (await classDay(c, klass, date)).form : null;
  },
  save: {
    action: saves(saveSchoolAttendanceAction),
    data: (c, _sent, id, data) => {
      data.set("classId", c.parent ?? "");
      data.set("date", id ?? "");
    },
  },
};

// ——— Homework ———

const homework: Collection = {
  ...SCHOOL_PAGE,
  id: "homework",
  icon: "assignment",
  group: "content",
  label: (c) => c.t("school.homework"),
  addLabel: (c) => c.t("school.giveHomework"),
  empty: (c) => c.t("school.noHomework"),
  filters: async (c) => [{ value: "due", label: c.t("phoneSchool.stillDue") }, ...(c.parent ? (await c.store.listSchoolSubjects(c.app.id)).map((s) => ({ value: `subject${s.id}`, label: s.name })) : await classFilters(c))],
  list: async (c) => {
    const [all, classes, subjects, people, today] = await Promise.all([
      c.store.listSchoolHomework(c.app.id, idOf(c.parent) ? { classId: idOf(c.parent)! } : undefined),
      c.store.listSchoolClasses(c.app.id),
      c.store.listSchoolSubjects(c.app.id),
      c.store.listSchoolPeople(c.app.id),
      todayOf(c),
    ]);
    const submissions = all.length ? await c.store.listSchoolSubmissions(c.app.id, { homeworkIds: all.map((h) => h.id) }) : [];
    const [klass, subject, person] = [names(classes), names(subjects), names(people)];
    return all.map((h) => {
      const own = submissions.filter((s) => s.homeworkId === h.id);
      const students = people.filter((p) => p.role === "student" && p.active && p.classId === h.classId).length;
      return {
        id: String(h.id),
        title: h.title,
        subtitle: joined(c, [klass.get(h.classId), subject.get(h.subjectId)]),
        meta: [
          c.t("school.dueOn", { date: day(c, h.dueOn)! }),
          h.teacherId ? person.get(h.teacherId) : c.t("school.fromSchool"),
          c.t("school.handedIn", { done: own.filter((s) => s.submittedAt !== null).length, total: students }),
          c.t("school.marked", { count: own.filter((s) => s.mark !== null).length }),
        ],
        filters: [String(h.classId), `subject${h.subjectId}`, ...(h.dueOn >= today ? ["due"] : [])],
        words: [h.text],
      };
    });
  },
  detail: async (c, id) => {
    const h = idOf(id) ? await c.store.getSchoolHomework(c.app.id, idOf(id)!) : null;
    if (!h) return null;
    const [klass, subjects, teacher, students, submissions, { timezone }] = await Promise.all([
      classOf(c, String(h.classId)),
      c.store.listSchoolSubjects(c.app.id),
      h.teacherId ? c.store.getSchoolPerson(c.app.id, h.teacherId) : null,
      activeStudents(c, h.classId),
      c.store.listSchoolSubmissions(c.app.id, { homeworkId: h.id }),
      settingsOf(c),
    ]);
    const given = new Map(submissions.map((s) => [s.studentId, s]));
    // Who handed in and has left the class since is still said.
    const gone = submissions.filter((s) => !students.some((p) => p.id === s.studentId)).map((s) => s.studentId);
    const all = [...students, ...(gone.length ? await c.store.listSchoolPeople(c.app.id, { ids: gone }) : [])];
    return {
      title: h.title,
      subtitle: joined(c, [klass?.name, names(subjects).get(h.subjectId)]),
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("school.due"), day(c, h.dueOn)),
            fact(c.t("school.teacher"), teacher?.name ?? c.t("school.fromSchool")),
            fact(c.t("phoneSchool.givenOn"), dayTime(c, h.createdAt, timezone)),
            fact(c.t("school.statHandedIn"), c.t("school.handedIn", { done: submissions.filter((s) => s.submittedAt !== null).length, total: students.length })),
            fact(c.t("school.statMarked"), c.t("school.marked", { count: submissions.filter((s) => s.mark !== null).length })),
            ...h.files.map((f) => fileFact(c, c.t("phoneSchool.file"), f)),
          ],
        },
        { title: c.t("phoneSchool.instructions"), text: h.text },
        {
          title: c.t("school.students"),
          lines: all.map((p) => {
            const s = given.get(p.id);
            const at = s?.submittedAt ? c.t("phoneSchool.handedInOn", { date: dayTime(c, s.submittedAt, timezone)! }) : c.t("phoneSchool.notHandedIn");
            return { title: p.name, detail: [joined(c, [at, s?.late && c.t("phoneSchool.lateWork")]), s?.text, s?.feedback ? c.t("phoneSchool.feedback", { text: s.feedback }) : null].filter(Boolean).join("\n"), amount: s?.mark };
          }),
        },
        { title: c.t("phoneSchool.filesHandedIn"), facts: all.map((p) => fileFact(c, p.name, given.get(p.id)?.file)) },
      ],
      canEdit: false,
      deleteText: c.t("school.deleteHomework", { title: h.title }),
    };
  },
  form: async (c, id) => {
    if (id !== null) return null;
    const [classes, subjects] = await Promise.all([c.store.listSchoolClasses(c.app.id), c.store.listSchoolSubjects(c.app.id)]);
    return {
      values: { classId: c.parent ?? "", subjectId: "", dueOn: "", title: "", text: "" },
      fields: [
        field.select("classId", c.t("school.class"), withEmpty(c.t("school.choose"), named(classes)), { required: true }),
        field.select("subjectId", c.t("school.subject"), withEmpty(c.t("school.choose"), named(subjects)), { required: true }),
        field.date("dueOn", c.t("school.due"), { required: true }),
        field.text("title", c.t("school.title"), { required: true, max: SCHOOL_LIMITS.homeworkTitle }),
        field.long("text", c.t("school.instructions"), { max: SCHOOL_LIMITS.text }),
      ],
    };
  },
  save: { action: saves(addSchoolHomeworkAction) },
  remove: { action: deleteSchoolHomeworkAction },
};

// ——— Exams, quizzes and assignments with their scores ———

const KIND_KEYS: Record<SchoolAssessmentKind, DashKey> = { exam: "school.exam", quiz: "school.quiz", assignment: "school.assignment" };

const grades: Collection = {
  ...SCHOOL_PAGE,
  id: "grades",
  icon: "workspace_premium",
  group: "content",
  label: (c) => c.t("school.grades"),
  addLabel: (c) => c.t("school.addAssessment"),
  empty: (c) => c.t("school.noAssessments"),
  filters: async (c) => [...options(c, "school.", SCHOOL_ASSESSMENT_KINDS), ...(await classFilters(c))],
  list: async (c) => {
    const [all, classes, subjects, people] = await Promise.all([
      c.store.listSchoolAssessments(c.app.id, idOf(c.parent) ? { classId: idOf(c.parent)! } : undefined),
      c.store.listSchoolClasses(c.app.id),
      c.store.listSchoolSubjects(c.app.id),
      c.store.listSchoolPeople(c.app.id, { role: "teacher" }),
    ]);
    const scored = await Promise.all(all.map(async (a) => (await c.store.listSchoolScores(c.app.id, { assessmentId: a.id })).length));
    const [klass, subject, teacher] = [names(classes), names(subjects), names(people)];
    return all.map((a, i) => ({
      id: String(a.id),
      title: a.title,
      subtitle: joined(c, [klass.get(a.classId), subject.get(a.subjectId)]),
      status: { label: c.t(KIND_KEYS[a.kind]), tone: "neutral" as const },
      meta: [day(c, a.date), c.t("school.outOf", { max: trimScore(a.maxScore) }), c.t("school.scoredCount", { count: scored[i]! })],
      filters: [a.kind, String(a.classId)],
      words: [a.teacherId ? teacher.get(a.teacherId) : null],
    }));
  },
  detail: async (c, id) => {
    const a = idOf(id) ? await c.store.getSchoolAssessment(c.app.id, idOf(id)!) : null;
    if (!a) return null;
    const [klass, subjects, teacher, students, scores] = await Promise.all([
      classOf(c, String(a.classId)),
      c.store.listSchoolSubjects(c.app.id),
      a.teacherId ? c.store.getSchoolPerson(c.app.id, a.teacherId) : null,
      activeStudents(c, a.classId),
      c.store.listSchoolScores(c.app.id, { assessmentId: a.id }),
    ]);
    const scoreOf = new Map(scores.map((s) => [s.studentId, s]));
    return {
      title: a.title,
      subtitle: joined(c, [klass?.name, names(subjects).get(a.subjectId)]),
      status: { label: c.t(KIND_KEYS[a.kind]), tone: "neutral" },
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("school.date"), day(c, a.date)),
            fact(c.t("school.fullMark"), trimScore(a.maxScore)),
            fact(c.t("school.teacher"), teacher?.name ?? c.t("school.fromSchool")),
            fact(c.t("school.statScores"), `${count(c, scores.length)} / ${count(c, students.length)}`),
          ],
        },
        { title: c.t("lms.scores"), lines: students.map((s) => ({ title: s.name, detail: scoreOf.get(s.id)?.note, amount: scoreOf.has(s.id) ? `${trimScore(scoreOf.get(s.id)!.score)} / ${trimScore(a.maxScore)}` : "—" })) },
      ],
      canEdit: students.length > 0,
      deleteText: c.t("school.deleteAssessment", { title: a.title }),
    };
  },
  // A new one is described; one there takes its scores, a box for each student.
  form: async (c, id) => {
    if (id !== null) {
      const a = idOf(id) ? await c.store.getSchoolAssessment(c.app.id, idOf(id)!) : null;
      if (!a) return null;
      const [students, scores] = await Promise.all([activeStudents(c, a.classId), c.store.listSchoolScores(c.app.id, { assessmentId: a.id })]);
      const scoreOf = new Map(scores.map((s) => [s.studentId, s.score]));
      return {
        values: Object.fromEntries(students.map((s) => [`score-${s.id}`, scoreOf.has(s.id) ? trimScore(scoreOf.get(s.id)!) : ""])),
        fields: section(
          c.t("lms.scores"),
          students.map((s) => field.decimal(`score-${s.id}`, s.name, { unit: `/ ${trimScore(a.maxScore)}` })),
        ),
      };
    }
    const [classes, subjects] = await Promise.all([c.store.listSchoolClasses(c.app.id), c.store.listSchoolSubjects(c.app.id)]);
    return {
      values: { classId: c.parent ?? "", kind: "exam", subjectId: "", title: "", date: "", maxScore: "100" },
      fields: [
        field.select("classId", c.t("school.class"), withEmpty(c.t("school.choose"), named(classes)), { required: true }),
        field.select("kind", c.t("school.kind"), options(c, "school.", SCHOOL_ASSESSMENT_KINDS)),
        field.select("subjectId", c.t("school.subject"), withEmpty(c.t("school.choose"), named(subjects)), { required: true }),
        field.text("title", c.t("school.title"), { required: true, max: SCHOOL_LIMITS.title }),
        field.date("date", c.t("school.date"), { required: true }),
        field.decimal("maxScore", c.t("school.fullMark"), { required: true }),
      ],
    };
  },
  save: { action: (data) => (data.get("id") ? saveSchoolScoresAction({}, data) : addSchoolAssessmentAction({}, data)) },
  remove: { action: deleteSchoolAssessmentAction },
};

// ——— The exams' timetable ———

const examFor = (c: Content, e: SchoolExam, classes: ReadonlyMap<number, string>) => audienceLabel(c, { audience: e.classId !== null ? "class" : "grade", grade: e.grade, classId: e.classId }, classes);
const examHours = (c: Content, e: SchoolExam) => joined(c, [span(e.startMinute, Math.min(e.startMinute + e.durationMinutes, 1439)), c.t("phoneSchool.minutes", { count: e.durationMinutes })]);
const examStatus = (c: Content, e: SchoolExam): Status => (e.published ? { label: c.t("schoolLife.published"), tone: "good" } : { label: c.t("schoolLife.draft"), tone: "neutral" });

const exams: Collection = {
  ...SCHOOL_PAGE,
  id: "exams",
  icon: "quiz",
  group: "content",
  label: (c) => c.t("phoneSchool.examTimetable"),
  addLabel: (c) => c.t("schoolLife.addExam"),
  empty: (c) => c.t("schoolLife.noExams"),
  filters: (c) => [
    { value: "upcoming", label: c.t("schoolLife.upcomingExams") },
    { value: "draft", label: c.t("schoolLife.draft") },
    { value: "published", label: c.t("schoolLife.published") },
    { value: "past", label: c.t("schoolLife.pastExams") },
  ],
  list: async (c) => {
    const [all, classes, subjects, today] = await Promise.all([c.store.listSchoolExams(c.app.id), c.store.listSchoolClasses(c.app.id), c.store.listSchoolSubjects(c.app.id), todayOf(c)]);
    const [klass, subject] = [names(classes), names(subjects)];
    return [...all.filter((e) => e.date >= today), ...all.filter((e) => e.date < today).reverse()].map((e) => ({
      id: String(e.id),
      title: subject.get(e.subjectId) ?? "—",
      subtitle: joined(c, [examFor(c, e, klass), day(c, e.date)]),
      status: examStatus(c, e),
      meta: [examHours(c, e), e.room ? c.t("schoolLife.roomIs", { room: e.room }) : null, e.notes],
      filters: [e.date >= today ? "upcoming" : "past", e.published ? "published" : "draft"],
    }));
  },
  detail: async (c, id) => {
    const e = idOf(id) ? await c.store.getSchoolExam(c.app.id, idOf(id)!) : null;
    if (!e) return null;
    const [classes, subjects, drafts, { timezone }] = await Promise.all([c.store.listSchoolClasses(c.app.id), c.store.listSchoolSubjects(c.app.id), c.store.listSchoolExams(c.app.id, { published: false }), settingsOf(c)]);
    const subject = names(subjects).get(e.subjectId) ?? "—";
    return {
      title: subject,
      subtitle: joined(c, [examFor(c, e, names(classes)), day(c, e.date)]),
      status: examStatus(c, e),
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("schoolLife.examFor"), examFor(c, e, names(classes))),
            fact(c.t("schoolLife.date"), day(c, e.date)),
            fact(c.t("phoneSchool.hours"), examHours(c, e)),
            fact(c.t("phoneSchool.room"), e.room),
            fact(c.t("schoolLife.published"), dayTime(c, e.publishedAt, timezone)),
          ],
        },
        { title: c.t("phoneSchool.examNotes"), text: e.notes },
      ],
      actions: e.published
        ? []
        : [
            { id: "publish", label: c.t("phoneSchool.publishExam"), tone: "primary", confirm: c.t("schoolLife.publishHint") },
            ...(drafts.length > 1 ? [{ id: "publishAll", label: c.t("schoolLife.publishDrafts", { count: drafts.length }), confirm: c.t("schoolLife.publishHint") }] : []),
          ],
      deleteText: c.t("schoolLife.deleteExam", { subject, date: day(c, e.date)! }),
    };
  },
  form: async (c, id) => {
    const e = id === null ? null : idOf(id) ? await c.store.getSchoolExam(c.app.id, idOf(id)!) : null;
    if (id !== null && !e) return null;
    const [classes, subjects] = await Promise.all([c.store.listSchoolClasses(c.app.id), c.store.listSchoolSubjects(c.app.id)]);
    return {
      values: examFormValues(e),
      fields: [
        field.select("for", c.t("schoolLife.examFor"), withEmpty(c.t("school.choose"), audienceOptions(c, classes)), { required: true }),
        field.select("subjectId", c.t("schoolLife.subject"), withEmpty(c.t("school.choose"), named(subjects)), { required: true }),
        field.date("date", c.t("schoolLife.date"), { required: true }),
        field.time("starts", c.t("schoolLife.examStarts"), { required: true }),
        field.whole("duration", c.t("schoolLife.duration"), { required: true }),
        field.text("room", c.t("schoolLife.room"), { max: CALENDAR_LIMITS.room }),
        field.long("notes", c.t("schoolLife.examNotes"), { max: CALENDAR_LIMITS.examNotes }),
      ],
    };
  },
  save: { action: saves(saveSchoolExamAction) },
  remove: { action: deleteSchoolExamAction },
  acts: { publish: { action: saves(publishSchoolExamsAction), data: (_c, id, _v, data) => data.set("ids", id) }, publishAll: { action: saves(publishSchoolExamsAction) } },
};

// ——— Report cards ———

const percent = (value: number | null) => (value === null ? "—" : `${value}%`);
const periodLine = (c: Content, p: Period) => (p.term ? c.t("lms.periodTerm", { term: p.term, from: day(c, p.from)!, to: day(c, p.to)! }) : c.t("lms.period", { from: day(c, p.from)!, to: day(c, p.to)! }));

const cardPeriod = async (c: Content, month: string | null): Promise<Period> => {
  const [settings, today] = await Promise.all([settingsOf(c), todayOf(c)]);
  return reportPeriod(settings, month ? { from: `${month}-01`, to: addDays(addDays(`${month}-01`, 31).slice(0, 8) + "01", -1) } : {}, today);
};

/** A student's report card over a period, as the page to print shows it. */
async function reportCard(c: Content, studentId: number | null, month: string | null): Promise<Detail | null> {
  const [student] = studentId ? await c.store.listSchoolPeople(c.app.id, { role: "student", ids: [studentId] }) : [];
  if (!student || student.classId === null) return null;
  const period = await cardPeriod(c, month);
  const [klass, book] = await Promise.all([classOf(c, String(student.classId)), classGradebook(c.store, c.app, student.classId, period, student.id)]);
  const row = book.rows[0];
  if (!row) return null;
  return {
    title: student.name,
    subtitle: joined(c, [klass?.name, periodLine(c, period)]),
    sections: [
      { title: c.t("lms.reportCard"), facts: [fact(c.t("lms.overall"), percent(row.overall)), ...SCHOOL_ATTENDANCE_STATUSES.map((s) => fact(c.t(MARK_KEYS[s]), count(c, row.attendance[s])))] },
      {
        title: c.t("lms.scores"),
        text: row.subjects.length ? null : c.t("lms.noScores"),
        lines: row.subjects.map((s) => ({ title: s.name, detail: s.scores.map((x) => `${x.assessment.title} ${trimScore(x.score)}/${trimScore(x.assessment.maxScore)}`).join(" · ") || "—", amount: percent(s.percent) })),
      },
    ],
  };
}

const cardRow = (c: Content, r: ReportRow, book: Gradebook) => ({
  id: String(r.student.id),
  title: r.student.name,
  subtitle: joined(c, [`${c.t("lms.overall")} ${percent(r.overall)}`, c.t("lms.attendanceCounts", { present: r.attendance.present, absent: r.attendance.absent, late: r.attendance.late })]),
  meta: book.subjects.map((s) => {
    const own = r.subjects.find((x) => x.subjectId === s.id);
    return own && own.percent !== null ? `${s.name} ${percent(own.percent)}` : null;
  }),
});

const reportCards: Collection = {
  ...SCHOOL_PAGE,
  id: "report-cards",
  icon: "description",
  group: "content",
  label: (c) => c.t("lms.reportCards"),
  head: async (c) => (c.parent || !(await c.store.listSchoolClasses(c.app.id)).length ? [] : [{ title: null, facts: [{ label: c.t("school.downloadCsv"), value: c.t("phoneSchool.gradebook"), to: { collection: "gradebook" } }] }]),
  empty: (c) => c.t("lms.noScores"),
  filters: classFilters,
  searches: true,
  // One class at a time, the first one without a choice, as the dashboard's page.
  pages: async (c, q) => {
    const classes = await c.store.listSchoolClasses(c.app.id);
    const klass = classes.find((k) => k.id === idOf(c.parent ?? q.filter)) ?? (c.parent ? null : classes[0]);
    if (!klass) return { rows: [], total: 0 };
    const book = await classGradebook(c.store, c.app, klass.id, await cardPeriod(c, null));
    const rows = book.rows.filter((r) => !q.search || r.student.name.toLowerCase().includes(q.search.toLowerCase()));
    return { total: rows.length, rows: rows.slice((q.page - 1) * q.perPage, q.page * q.perPage).map((r) => ({ ...cardRow(c, r, book), meta: [klass.name, ...cardRow(c, r, book).meta] })) };
  },
  detail: async (c, id) => {
    const card = await reportCard(c, idOf(id), null);
    return card && { ...card, children: [{ collection: "report-card-periods", label: c.t("phoneSchool.byMonth"), count: 12 }] };
  },
};

const reportCardPeriods: Collection = {
  ...SCHOOL_PAGE,
  id: "report-card-periods",
  icon: "description",
  group: "content",
  parent: "report-cards",
  label: (c) => c.t("lms.reportCard"),
  list: async (c) => {
    const [student] = idOf(c.parent) ? await c.store.listSchoolPeople(c.app.id, { role: "student", ids: [idOf(c.parent)!] }) : [];
    if (!student || student.classId === null) return [];
    const keys = [null, ...monthsBack(await todayOf(c), 12)];
    return Promise.all(
      keys.map(async (key) => {
        const period = await cardPeriod(c, key);
        const row = (await classGradebook(c.store, c.app, student.classId!, period, student.id)).rows[0];
        return { id: key ?? "term", title: key ? monthName(c, key) : (period.term ?? c.t("phoneSchool.thisYear")), subtitle: c.t("lms.period", { from: day(c, period.from)!, to: day(c, period.to)! }), meta: [row ? `${c.t("lms.overall")} ${percent(row.overall)}` : null] };
      }),
    );
  },
  detail: (c, id) => (id === "term" || /^\d{4}-(0[1-9]|1[0-2])$/.test(id) ? reportCard(c, idOf(c.parent), id === "term" ? null : id) : Promise.resolve(null)),
};

/** A class's gradebook over a period, as a table and as a spreadsheet. */
async function gradebookOf(c: Content) {
  const { klass: id, from, to } = c.picked;
  const [klass, settings, today] = await Promise.all([classOf(c, id ?? null), settingsOf(c), todayOf(c)]);
  if (!klass) return null;
  const period = reportPeriod(settings, { from, to }, today);
  return { klass, period, book: await classGradebook(c.store, c.app, klass.id, period), file: `grades-${slug(klass.name, "class")}-${period.from}-${period.to}.csv` };
}
const gradebook: Collection = {
  ...SCHOOL_PAGE,
  id: "gradebook",
  icon: "description",
  group: "content",
  modern: true,
  listed: false,
  page: true,
  label: (c) => c.t("phoneSchool.gradebook"),
  picks: async (c) => {
    const [classes, settings, today] = await Promise.all([c.store.listSchoolClasses(c.app.id), settingsOf(c), todayOf(c)]);
    const usual = reportPeriod(settings, {}, today);
    return [
      { name: "klass", label: c.t("school.class"), options: named(classes), value: String(classes[0]?.id ?? "") },
      { name: "from", label: c.t("lms.periodFrom"), type: "date", value: usual.from },
      { name: "to", label: c.t("lms.periodTo"), type: "date", value: usual.to },
    ];
  },
  detail: async (c) => {
    const found = await gradebookOf(c);
    if (!found) return { title: c.t("phoneSchool.gradebook"), sections: [{ title: null, text: c.t("school.classesFirst") }] };
    const { klass, period, book, file } = found;
    return {
      title: klass.name,
      subtitle: periodLine(c, period),
      sections: [
        {
          title: c.t("phoneSchool.gradebook"),
          text: book.rows.length ? null : c.t("school.studentsFirst"),
          facts: book.rows.length ? [sheetFact(c, file)] : [],
          table: {
            columns: [{ label: c.t("courses.student") }, ...book.subjects.map((s) => ({ label: s.name, number: true })), { label: c.t("lms.overall"), number: true }, { label: c.t("lms.attendanceShort") }],
            rows: book.rows.map((r) => ({ cells: [r.student.name, ...r.subjects.map((s) => percent(s.percent)), percent(r.overall), c.t("lms.attendanceCounts", { present: r.attendance.present, absent: r.attendance.absent, late: r.attendance.late })], to: { collection: "report-cards", item: String(r.student.id) } })),
          },
        },
      ],
    };
  },
  files: {
    csv: async (c) => {
      const found = await gradebookOf(c);
      return found && csvFile(found.file, gradebookCsv(found.book, c.k));
    },
  },
};

export const SCHOOL_STUDY: readonly Collection[] = [timetable, attendance, attendanceDays, homework, grades, exams, reportCards, reportCardPeriods, gradebook];
