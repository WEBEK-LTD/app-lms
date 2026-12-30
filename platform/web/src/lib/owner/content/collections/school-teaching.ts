import {
  addTemplateFieldAction,
  changeTemplateFieldAction,
  deleteReportTemplateAction,
  deleteSyllabusTopicAction,
  deleteSyllabusUnitAction,
  importSyllabusAction,
  markTopicAction,
  moveSyllabusAction,
  reviewTeacherReportAction,
  saveReportTemplateAction,
  saveSyllabusTopicAction,
  saveSyllabusUnitAction,
  shareTeacherReportAction,
  unmarkTopicAction,
} from "@/app/actions/school-reports";
import type { DashKey } from "@/i18n/dashboard";
import type { SchoolReport, SchoolReportField, SchoolReportKind, SchoolReportStatus } from "../../../data/types";
import { SCHOOL_REPORT_FIELD_TYPES, SCHOOL_REPORT_KINDS } from "../../../data/types";
import type { OwnerContext } from "../../http";
import { schoolDirectory } from "../../../school/service";
import { classProgress, schoolGrades, schoolProgress, SYLLABUS_CSV_EXAMPLE, SYLLABUS_LIMITS, type ProgressStatus, type SubjectProgress } from "../../../school/syllabus";
import { markReportRead, REPORT_LIMITS, reportAbout, suggestedTemplate } from "../../../school/teacher-reports";
import { count, day, dayTime, fact, field, idOf, joined, saves } from "../build";
import type { Collection, Content, Status, Tone } from "../types";
import { importPage, names, packed, SCHOOL_PAGE, settingsOf, todayOf, unpacked } from "./school-common";

/** 315 What a school plans and hears of its teaching: the syllabus, where each class is in it, the teachers' reports and the templates they are written on. */

// ——— The syllabus: a subject of a grade, its units, their lessons ———

/** `<subject>-<grade>`: a grade is known by its name. */
const courseId = (subjectId: number, grade: string) => `${subjectId}-${packed(grade)}`;
async function courseOf(c: Content, id: string | null) {
  const [, subjectId, grade] = /^(\d+)-([\w-]+)$/.exec(id ?? "") ?? [];
  if (!subjectId || !grade) return null;
  const [subjects, classes] = await Promise.all([c.store.listSchoolSubjects(c.app.id), c.store.listSchoolClasses(c.app.id)]);
  const subject = subjects.find((s) => s.id === Number(subjectId));
  const name = schoolGrades(classes).find((g) => g === unpacked(grade));
  return subject && name !== undefined ? { subject, grade: name } : null;
}
const planned = (c: Content, t: { startsOn: string; endsOn: string }) => c.t("reports.plannedDays", { from: day(c, t.startsOn)!, to: day(c, t.endsOn)! });
const unitOf = async (c: Content, id: string | null) => (await c.store.listSchoolSyllabusUnits(c.app.id)).find((u) => u.id === idOf(id)) ?? null;

const syllabus: Collection = {
  ...SCHOOL_PAGE,
  id: "syllabus",
  icon: "list_alt",
  group: "content",
  label: (c) => c.t("reports.syllabus"),
  empty: (c) => c.t("phoneSchool.syllabusEmpty"),
  filters: async (c) => schoolGrades(await c.store.listSchoolClasses(c.app.id)).map((g) => ({ value: packed(g), label: g })),
  list: async (c) => {
    const [classes, subjects, units] = await Promise.all([c.store.listSchoolClasses(c.app.id), c.store.listSchoolSubjects(c.app.id), c.store.listSchoolSyllabusUnits(c.app.id)]);
    const topics = await c.store.listSchoolSyllabusTopics(c.app.id, { unitIds: units.map((u) => u.id) });
    return schoolGrades(classes).flatMap((grade) =>
      subjects.map((s) => {
        const own = units.filter((u) => u.subjectId === s.id && u.grade === grade);
        const lessons = topics.filter((t) => own.some((u) => u.id === t.unitId)).length;
        return { id: courseId(s.id, grade), title: s.name, subtitle: grade, meta: [`${c.t("reports.statUnits")}: ${count(c, own.length)}`, `${c.t("reports.statTopics")}: ${count(c, lessons)}`], filters: [packed(grade)] };
      }),
    );
  },
  detail: async (c, id) => {
    const found = await courseOf(c, id);
    if (!found) return null;
    const units = await c.store.listSchoolSyllabusUnits(c.app.id, { subjectId: found.subject.id, grade: found.grade });
    const topics = await c.store.listSchoolSyllabusTopics(c.app.id, { unitIds: units.map((u) => u.id) });
    return {
      title: found.subject.name,
      subtitle: found.grade,
      sections: units.length
        ? units.map((u, i) => ({ title: c.t("reports.unitLine", { n: i + 1, title: u.title }), lines: topics.filter((t) => t.unitId === u.id).map((t) => ({ title: t.title, detail: planned(c, t) })) }))
        : [{ title: null, text: c.t("reports.noUnits") }],
      children: [{ collection: "syllabus-units", label: c.t("reports.statUnits"), count: units.length }],
    };
  },
};

const syllabusUnits: Collection = {
  ...SCHOOL_PAGE,
  id: "syllabus-units",
  icon: "menu_book",
  group: "content",
  parent: "syllabus",
  label: (c) => c.t("reports.statUnits"),
  addLabel: (c) => c.t("reports.addUnit"),
  empty: (c) => c.t("reports.noUnits"),
  list: async (c) => {
    const found = await courseOf(c, c.parent);
    if (!found) return [];
    const units = await c.store.listSchoolSyllabusUnits(c.app.id, { subjectId: found.subject.id, grade: found.grade });
    const topics = await c.store.listSchoolSyllabusTopics(c.app.id, { unitIds: units.map((u) => u.id) });
    return units.map((u) => ({ id: String(u.id), title: u.title, subtitle: `${c.t("reports.statTopics")}: ${count(c, topics.filter((t) => t.unitId === u.id).length)}` }));
  },
  detail: async (c, id) => {
    const unit = await unitOf(c, id);
    if (!unit) return null;
    const [topics, subjects] = await Promise.all([c.store.listSchoolSyllabusTopics(c.app.id, { unitIds: [unit.id] }), c.store.listSchoolSubjects(c.app.id)]);
    return {
      title: unit.title,
      subtitle: c.t("reports.syllabusOf", { subject: names(subjects).get(unit.subjectId) ?? "—", grade: unit.grade }),
      sections: [{ title: c.t("reports.statTopics"), text: topics.length ? null : c.t("reports.noTopics"), lines: topics.map((t) => ({ title: t.title, detail: planned(c, t) })) }],
      children: [{ collection: "syllabus-topics", label: c.t("reports.statTopics"), count: topics.length }],
      deleteText: c.t("reports.deleteUnit", { title: unit.title }),
    };
  },
  form: async (c, id) => {
    const unit = id === null ? null : await unitOf(c, id);
    if (id === null ? !(await courseOf(c, c.parent)) : !unit) return null;
    return { values: { title: unit?.title ?? "" }, fields: [field.text("title", c.t("reports.unitTitle"), { required: true, max: SYLLABUS_LIMITS.title, hint: c.t("reports.unitExample") })] };
  },
  save: {
    action: saves(saveSyllabusUnitAction),
    data: async (c, _sent, id, data) => {
      const [unit, course] = [id ? await unitOf(c, id) : null, await courseOf(c, c.parent)];
      data.set("subjectId", String(unit?.subjectId ?? course?.subject.id ?? ""));
      data.set("grade", unit?.grade ?? course?.grade ?? "");
    },
  },
  remove: { action: deleteSyllabusUnitAction },
  move: {
    action: moveSyllabusAction,
    data: (_c, _id, step, data) => {
      data.set("kind", "unit");
      data.set("by", step);
    },
  },
};

const topicOf = async (c: Content, id: string | null) => (idOf(id) ? ((await c.store.listSchoolSyllabusTopics(c.app.id, { ids: [idOf(id)!] }))[0] ?? null) : null);

const syllabusTopics: Collection = {
  ...SCHOOL_PAGE,
  id: "syllabus-topics",
  icon: "list_alt",
  group: "content",
  parent: "syllabus-units",
  label: (c) => c.t("reports.statTopics"),
  addLabel: (c) => c.t("reports.addTopic"),
  empty: (c) => c.t("reports.noTopics"),
  list: async (c) => {
    const unit = await unitOf(c, c.parent);
    return unit ? (await c.store.listSchoolSyllabusTopics(c.app.id, { unitIds: [unit.id] })).map((t) => ({ id: String(t.id), title: t.title, subtitle: planned(c, t) })) : [];
  },
  detail: async (c, id) => {
    const topic = await topicOf(c, id);
    if (!topic) return null;
    const [unit, classes, done] = await Promise.all([unitOf(c, String(topic.unitId)), c.store.listSchoolClasses(c.app.id), c.store.listSchoolTopicProgress(c.app.id, { topicIds: [topic.id] })]);
    return {
      title: topic.title,
      subtitle: unit?.title ?? null,
      sections: [
        { title: null, facts: [fact(c.t("reports.plannedFrom"), day(c, topic.startsOn)), fact(c.t("reports.plannedTo"), day(c, topic.endsOn))] },
        { title: c.t("reports.covered"), lines: done.map((p) => ({ title: names(classes).get(p.classId) ?? "—", detail: joined(c, [c.t("reports.coveredOn", { date: day(c, p.coveredOn)! }), p.note]) })) },
      ],
      deleteText: c.t("reports.deleteTopic", { title: topic.title }),
    };
  },
  form: async (c, id) => {
    const topic = id === null ? null : await topicOf(c, id);
    if (id === null ? !(await unitOf(c, c.parent)) : !topic) return null;
    return {
      values: { title: topic?.title ?? "", startsOn: topic?.startsOn ?? "", endsOn: topic?.endsOn ?? "" },
      fields: [
        field.text("title", c.t("reports.topicTitle"), { required: true, max: SYLLABUS_LIMITS.title, hint: c.t("reports.topicExample") }),
        field.date("startsOn", c.t("reports.plannedFrom"), { required: true }),
        field.date("endsOn", c.t("reports.plannedTo"), { required: true, hint: c.t("reports.plannedHint") }),
      ],
    };
  },
  save: { action: saves(saveSyllabusTopicAction), data: async (c, _sent, id, data) => data.set("unitId", String((id ? await topicOf(c, id) : null)?.unitId ?? c.parent ?? "")) },
  remove: { action: deleteSyllabusTopicAction },
  move: {
    action: moveSyllabusAction,
    data: (_c, _id, step, data) => {
      data.set("kind", "topic");
      data.set("by", step);
    },
  },
};

// ——— Progress ———

const PROGRESS: Record<ProgressStatus, { key: DashKey; tone: Tone }> = { behind: { key: "reports.behind", tone: "bad" }, on_plan: { key: "reports.onPlan", tone: "good" }, ahead: { key: "reports.ahead", tone: "info" } };
const progressStatus = (c: Content, p: SubjectProgress): Status => ({ label: p.status === "behind" ? c.t("reports.behindBy", { count: p.behindBy }) : c.t(PROGRESS[p.status].key), tone: PROGRESS[p.status].tone });

/** `<class>-<subject>`. */
async function progressOf(c: Content, id: string | null) {
  const [, classId, subjectId] = /^(\d+)-(\d+)$/.exec(id ?? "") ?? [];
  const klass = classId ? (await c.store.listSchoolClasses(c.app.id)).find((k) => k.id === Number(classId)) : undefined;
  const progress = klass ? (await classProgress(c.store, c.app, klass, await todayOf(c), [Number(subjectId)])).subjects[0] : undefined;
  return klass && progress ? { klass, progress } : null;
}

const syllabusProgress: Collection = {
  ...SCHOOL_PAGE,
  id: "syllabus-progress",
  icon: "monitoring",
  group: "content",
  label: (c) => c.t("reports.progress"),
  empty: (c) => c.t("phoneSchool.progressEmpty"),
  filters: (c) => (Object.keys(PROGRESS) as ProgressStatus[]).map((s) => ({ value: s, label: c.t(PROGRESS[s].key) })),
  list: async (c) =>
    (await schoolProgress(c.store, c.app, await todayOf(c)))
      .filter((r) => !c.parent || r.klass.id === idOf(c.parent))
      .map(({ klass, progress: p }) => ({
        id: `${klass.id}-${p.subject.id}`,
        title: `${klass.name} · ${p.subject.name}`,
        subtitle: c.t("reports.coveredOf", { covered: p.covered, total: p.total, percent: p.percent }),
        status: progressStatus(c, p),
        meta: [`${c.t("reports.plan")}: ${c.t("reports.planPercent", { percent: p.plannedPercent })}`],
        filters: [p.status],
      })),
  detail: async (c, id) => {
    const found = await progressOf(c, id);
    if (!found) return null;
    const { klass, progress: p } = found;
    const teacher = names(await c.store.listSchoolPeople(c.app.id, { role: "teacher" }));
    return {
      title: `${klass.name} · ${p.subject.name}`,
      subtitle: c.t("reports.progressLine", { covered: p.covered, total: p.total, percent: p.percent, planned: p.plannedPercent }),
      status: progressStatus(c, p),
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("reports.covered"), c.t("reports.coveredOf", { covered: p.covered, total: p.total, percent: p.percent })),
            fact(c.t("reports.plan"), c.t("reports.planPercent", { percent: p.plannedPercent })),
            fact(c.t("phoneSchool.planNow"), p.planned?.title),
            fact(c.t("phoneSchool.lastCovered"), p.lastCovered ? joined(c, [p.lastCovered.topic.title, day(c, p.lastCovered.coveredOn)]) : null),
          ],
        },
        ...p.units.map((u) => ({
          title: u.unit.title,
          lines: u.topics.map((x) => ({
            title: x.topic.title,
            detail: joined(c, [planned(c, x.topic), x.covered ? c.t("reports.coveredOn", { date: day(c, x.covered.coveredOn)! }) : x.due ? c.t("reports.notCoveredDue") : null, x.covered?.teacherId ? teacher.get(x.covered.teacherId) : null, x.covered?.note]),
            amount: x.covered ? c.t("reports.coveredBadge") : null,
          })),
        })),
      ],
      children: [{ collection: "progress-topics", label: c.t("phoneSchool.markLessons"), count: p.total }],
    };
  },
};

const progressTopics: Collection = {
  ...SCHOOL_PAGE,
  id: "progress-topics",
  icon: "task_alt",
  group: "content",
  parent: "syllabus-progress",
  label: (c) => c.t("reports.statTopics"),
  empty: (c) => c.t("reports.noTopics"),
  filters: (c) => [
    { value: "due", label: c.t("phoneSchool.dueLessons") },
    { value: "open", label: c.t("phoneSchool.notCovered") },
    { value: "covered", label: c.t("reports.coveredBadge") },
  ],
  list: async (c) =>
    ((await progressOf(c, c.parent))?.progress.units ?? []).flatMap((u) =>
      u.topics.map((x) => ({
        id: String(x.topic.id),
        title: x.topic.title,
        subtitle: u.unit.title,
        status: x.covered ? { label: c.t("reports.coveredBadge"), tone: "good" as const } : x.due ? { label: c.t("phoneSchool.notCovered"), tone: "bad" as const } : null,
        meta: [planned(c, x.topic), x.covered ? c.t("reports.coveredOn", { date: day(c, x.covered.coveredOn)! }) : null, x.covered?.note],
        filters: [x.covered ? "covered" : "open", ...(x.due && !x.covered ? ["due"] : [])],
      })),
    ),
  detail: async (c, id) => {
    const found = await progressOf(c, c.parent);
    const at = found?.progress.units.flatMap((u) => u.topics.map((x) => ({ ...x, unit: u.unit }))).find((x) => x.topic.id === idOf(id));
    if (!found || !at) return null;
    const teacher = at.covered?.teacherId ? await c.store.getSchoolPerson(c.app.id, at.covered.teacherId) : null;
    return {
      title: at.topic.title,
      subtitle: joined(c, [found.klass.name, found.progress.subject.name, at.unit.title]),
      status: at.covered ? { label: c.t("reports.coveredBadge"), tone: "good" } : at.due ? { label: c.t("phoneSchool.notCovered"), tone: "bad" } : null,
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("phoneSchool.plannedDays"), planned(c, at.topic)),
            fact(c.t("reports.coveredDay"), day(c, at.covered?.coveredOn)),
            fact(c.t("school.teacher"), teacher?.name ?? (at.covered ? c.t("school.fromSchool") : null)),
            fact(c.t("school.note"), at.covered?.note),
          ],
        },
      ],
      actions: at.covered
        ? [{ id: "unmark", label: c.t("reports.unmark") }]
        : [
            {
              id: "mark",
              label: c.t("reports.markCovered"),
              tone: "primary",
              fields: [field.date("coveredOn", c.t("reports.coveredDay")), field.text("note", c.t("reports.noteOptional"), { max: SYLLABUS_LIMITS.note })],
              values: { coveredOn: await todayOf(c), note: "" },
            },
          ],
    };
  },
  acts: Object.fromEntries(
    (["mark", "unmark"] as const).map((what) => [
      what,
      {
        action: what === "mark" ? saves(markTopicAction) : unmarkTopicAction,
        data: (c: Content, id: string, _v: unknown, data: FormData) => {
          data.set("classId", (c.parent ?? "").split("-")[0]!);
          data.set("topicId", id);
        },
      },
    ]),
  ),
};

// ——— Teachers' reports ———

const REPORT_KEYS: Record<SchoolReportStatus, DashKey> = { draft: "reports.statusDraft", sent: "reports.statusSent", returned: "reports.statusReturned", approved: "reports.statusApproved" };
const REPORT_TONES: Record<SchoolReportStatus, Tone> = { draft: "neutral", sent: "info", returned: "warn", approved: "good" };
const SHOWN: SchoolReportStatus[] = ["sent", "returned", "approved"];
const answerText = (c: Content, f: SchoolReportField, value: string | number | undefined) => (value === undefined || value === "" ? "—" : f.type === "rating" ? `${"★".repeat(Number(value))} ${c.t("reports.ratingOf", { value: Number(value) })}` : String(value));

const teacherReports: Collection = {
  ...SCHOOL_PAGE,
  id: "teacher-reports",
  icon: "mail",
  group: "requests",
  label: (c) => c.t("reports.inbox"),
  empty: (c) => c.t("reports.noReports"),
  filters: (c) => [
    { value: "sent", label: c.t("reports.toReview") },
    { value: "returned", label: c.t("reports.statusReturned") },
    { value: "approved", label: c.t("reports.statusApproved") },
  ],
  list: async (c) => {
    const [dir, all] = await Promise.all([schoolDirectory(c.store, c.app.id), c.store.listSchoolReports(c.app.id, { statuses: SHOWN, ...(idOf(c.parent) ? { studentId: idOf(c.parent)! } : {}) })]);
    // The oldest waiting first, then the others as they changed; drafts stay the teachers' own.
    const waiting = all.filter((r) => r.status === "sent").sort((a, b) => (a.sentAt?.getTime() ?? 0) - (b.sentAt?.getTime() ?? 0));
    return [...waiting, ...all.filter((r) => r.status !== "sent")].map((r) => ({
      id: String(r.id),
      title: r.templateName,
      subtitle: reportAbout(r, dir),
      status: { label: c.t(REPORT_KEYS[r.status]), tone: REPORT_TONES[r.status] },
      meta: [r.status === "sent" && r.readAt === null && c.t("reports.new"), r.teacherName, r.subjectId !== null && dir.subjects.get(r.subjectId)?.name, r.sentAt && day(c, r.sentAt), r.sharedAt && c.t("reports.sharedBadge")],
      waiting: r.status === "sent",
      filters: [r.status],
    }));
  },
  detail: async (c, id) => {
    const r = idOf(id) ? await c.store.getSchoolReport(c.app.id, idOf(id)!) : null;
    if (!r || r.status === "draft") return null;
    // Opening it marks it read for the teacher, as the dashboard's page does.
    await markReportRead(c.store, c.app, r, c.now);
    const [dir, { timezone }] = await Promise.all([schoolDirectory(c.store, c.app.id), settingsOf(c)]);
    const others = r.studentId !== null ? (await c.store.listSchoolReports(c.app.id, { studentId: r.studentId, statuses: SHOWN })).filter((x) => x.id !== r.id) : [];
    return {
      title: r.templateName,
      subtitle: reportAbout(r, dir),
      status: { label: c.t(REPORT_KEYS[r.status]), tone: REPORT_TONES[r.status] },
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("school.teacher"), r.teacherName),
            fact(c.t("school.subject"), r.subjectId !== null ? dir.subjects.get(r.subjectId)?.name : null),
            fact(c.t("lms.periodLabel"), r.periodFrom && r.periodTo ? c.t("lms.period", { from: day(c, r.periodFrom)!, to: day(c, r.periodTo)! }) : null),
            fact(c.t("phoneSchool.sentAt"), dayTime(c, r.sentAt, timezone)),
            fact(c.t("reports.sharedBadge"), dayTime(c, r.sharedAt, timezone)),
          ],
        },
        ...r.fields.map((f) => ({ title: f.label, text: answerText(c, f, r.answers[f.id]) })),
        { title: c.t("reports.comments"), lines: r.comments.map((x) => ({ title: x.by === "school" ? c.t("reports.fromSchool") : c.t("reports.fromTeacher", { name: x.name }), detail: `${x.text}\n${dayTime(c, x.at, timezone)}` })) },
        ...(r.studentId !== null ? [{ title: c.t("reports.historyOf", { name: dir.people.get(r.studentId)?.name ?? "—" }), lines: others.map((x) => ({ title: x.templateName, detail: joined(c, [x.teacherName, day(c, x.sentAt)]), amount: c.t(REPORT_KEYS[x.status]) })) }] : []),
      ],
      actions: reviewActions(c, r),
    };
  },
  acts: {
    approve: { action: saves(reviewTeacherReportAction), data: (_c, _id, _v, data) => data.set("action", "approve") },
    return: { action: saves(reviewTeacherReportAction), data: (_c, _id, _v, data) => data.set("action", "return") },
    comment: { action: saves(reviewTeacherReportAction), data: (_c, _id, _v, data) => data.set("action", "comment") },
    share: { action: shareTeacherReportAction, data: (_c, _id, _v, data) => data.set("share", "1") },
    unshare: { action: shareTeacherReportAction, data: (_c, _id, _v, data) => data.set("share", "0") },
  },
};

const reviewActions = (c: Content, r: SchoolReport) => {
  const text = (label: DashKey, required: boolean) => [field.long("text", c.t(label), { required, max: REPORT_LIMITS.comment })];
  return [
    ...(r.status === "sent" ? [{ id: "approve", label: c.t("reports.doApprove"), tone: "primary" as const, fields: text("phoneSchool.commentOptional", false) }] : []),
    ...(r.status === "sent" || r.status === "approved" ? [{ id: "return", label: c.t("phoneSchool.sendBack"), fields: text("phoneSchool.whatToChange", true) }] : []),
    { id: "comment", label: c.t("phoneSchool.writeComment"), fields: text("reports.yourComment", true) },
    ...(r.kind === "student" && r.status === "approved" ? [r.sharedAt ? { id: "unshare", label: c.t("reports.unshare") } : { id: "share", label: c.t("reports.share"), confirm: c.t("reports.shareIntro") }] : []),
  ];
};

// ——— Templates ———

const TEMPLATE_KIND: Record<SchoolReportKind, DashKey> = { student: "reports.studentTemplates", class: "reports.classTemplates" };
const TYPE_KEYS: Record<SchoolReportField["type"], DashKey> = { text: "reports.typeText", choice: "reports.typeChoice", rating: "reports.typeRating" };
const fieldLine = (c: Content, f: SchoolReportField) => joined(c, [c.t(TYPE_KEYS[f.type]), f.options.join(" / ") || null, f.required && c.t("reports.required")]);

/** The dashboard's ready-made template, in the person's language: added by its own actions, a field at a time. */
async function addReadyMade(data: FormData, owner: OwnerContext) {
  const kind = String(data.get("kind") ?? "") as SchoolReportKind;
  if (!SCHOOL_REPORT_KINDS.includes(kind)) return saveReportTemplateAction({}, data);
  const t = owner.t;
  const ready = suggestedTemplate(
    kind,
    kind === "student"
      ? { name: t("reports.suggestedStudent"), labels: [t("reports.fieldLevel"), t("reports.fieldBehaviour"), t("reports.fieldAttendance"), t("reports.fieldStrengths"), t("reports.fieldNext")] }
      : { name: t("reports.suggestedClass"), labels: [t("reports.fieldSummary"), t("reports.fieldClassLevel"), t("reports.fieldWorked"), t("reports.fieldClassNext")] },
  );
  if (!String(data.get("name") ?? "").trim()) data.set("name", ready.name);
  const appId = String(data.get("app"));
  const { store } = owner.deps;
  const there = new Set((await store.listSchoolReportTemplates(appId)).map((x) => x.id));
  const state = await saveReportTemplateAction({}, data);
  const made = state.ok ? (await store.listSchoolReportTemplates(appId)).find((x) => !there.has(x.id)) : undefined;
  if (!made) return state;
  for (const f of ready.fields) {
    const row = new FormData();
    row.set("id", String(made.id));
    row.set("label", f.label);
    row.set("type", f.type);
    row.set("options", f.options.join("\n"));
    if (f.required) row.set("required", "on");
    await addTemplateFieldAction({}, row);
  }
  return { ok: true, message: "Saved." };
}

const reportTemplates: Collection = {
  ...SCHOOL_PAGE,
  id: "report-templates",
  icon: "content_paste",
  group: "content",
  label: (c) => c.t("reports.templates"),
  addLabel: (c) => c.t("reports.addTemplate"),
  empty: (c) => c.t("reports.noTemplates"),
  filters: (c) => SCHOOL_REPORT_KINDS.map((k) => ({ value: k, label: c.t(TEMPLATE_KIND[k]) })),
  list: async (c) => (await c.store.listSchoolReportTemplates(c.app.id)).map((x) => ({ id: String(x.id), title: x.name, subtitle: joined(c, [c.t(TEMPLATE_KIND[x.kind]), c.t("reports.fieldCount", { count: x.fields.length })]), filters: [x.kind] })),
  detail: async (c, id) => {
    const x = idOf(id) ? await c.store.getSchoolReportTemplate(c.app.id, idOf(id)!) : null;
    if (!x) return null;
    return {
      title: x.name,
      subtitle: c.t(TEMPLATE_KIND[x.kind]),
      sections: [{ title: c.t("phoneSchool.fields"), text: x.fields.length ? null : c.t("reports.noFields"), lines: x.fields.map((f) => ({ title: f.label, detail: fieldLine(c, f) })) }],
      children: [{ collection: "report-fields", label: c.t("phoneSchool.fields"), count: x.fields.length }],
      deleteText: c.t("reports.deleteTemplate", { name: x.name }),
    };
  },
  form: async (c, id) => {
    const x = id === null ? null : idOf(id) ? await c.store.getSchoolReportTemplate(c.app.id, idOf(id)!) : null;
    if (id !== null && !x) return null;
    return {
      values: { kind: x?.kind ?? "student", ready: "", name: x?.name ?? "" },
      fields: [
        ...(x ? [] : [field.select("kind", c.t("school.kind"), SCHOOL_REPORT_KINDS.map((k) => ({ value: k, label: c.t(TEMPLATE_KIND[k]) }))), field.switch("ready", c.t("phoneSchool.readyMade"), { hint: c.t("phoneSchool.readyMadeHint") })]),
        field.text("name", c.t("reports.templateName"), { max: REPORT_LIMITS.templateName, hint: c.t("reports.templateNameExample") }),
      ],
    };
  },
  save: {
    action: (data, owner) => (data.get("ready") === "on" ? addReadyMade(data, owner) : saveReportTemplateAction({}, data)),
    data: async (c, _sent, id, data) => {
      data.set("app", c.app.id);
      const x = idOf(id) ? await c.store.getSchoolReportTemplate(c.app.id, idOf(id)!) : null;
      if (x) data.set("kind", x.kind);
    },
  },
  remove: { action: deleteReportTemplateAction },
};

const templateOf = async (c: Content) => (idOf(c.parent) ? await c.store.getSchoolReportTemplate(c.app.id, idOf(c.parent)!) : null);
/** A field of a template: which one, and what to do with it. */
const changeField = (change: string | null) => (c: Content, id: string, data: FormData) => {
  data.set("id", c.parent ?? "");
  data.set("field", id);
  if (change) data.set("change", change);
};

const reportFields: Collection = {
  ...SCHOOL_PAGE,
  id: "report-fields",
  icon: "list_alt",
  group: "content",
  parent: "report-templates",
  label: (c) => c.t("phoneSchool.fields"),
  addLabel: (c) => c.t("reports.addField"),
  empty: (c) => c.t("reports.noFields"),
  list: async (c) => ((await templateOf(c))?.fields ?? []).map((f) => ({ id: f.id, title: f.label, subtitle: fieldLine(c, f) })),
  detail: async (c, id) => {
    const template = await templateOf(c);
    const f = template?.fields.find((x) => x.id === id);
    if (!template || !f) return null;
    return {
      title: f.label,
      subtitle: template.name,
      sections: [
        { title: null, facts: [fact(c.t("reports.fieldType"), c.t(TYPE_KEYS[f.type])), fact(c.t("reports.mustFill"), c.t(f.required ? "common.yes" : "common.no"))] },
        { title: c.t("phoneSchool.choices"), lines: f.options.map((title) => ({ title })) },
      ],
      canEdit: false,
      deleteText: c.t("phoneSchool.removeField", { label: f.label }),
    };
  },
  form: async (c, id) =>
    id !== null || !(await templateOf(c))
      ? null
      : {
          values: { label: "", type: "text", options: "", required: "" },
          fields: [
            field.text("label", c.t("reports.fieldLabel"), { required: true, max: REPORT_LIMITS.label, hint: c.t("reports.fieldLabelExample") }),
            field.select("type", c.t("reports.fieldType"), SCHOOL_REPORT_FIELD_TYPES.map((value) => ({ value, label: c.t(TYPE_KEYS[value]) }))),
            field.long("options", c.t("phoneSchool.choices"), { required: true, hint: c.t("reports.choicesHint"), when: { field: "type", is: ["choice"] } }),
            field.switch("required", c.t("reports.mustFill")),
          ],
        },
  save: { action: saves(addTemplateFieldAction), data: (c, _sent, _id, data) => data.set("id", c.parent ?? "") },
  remove: { action: changeTemplateFieldAction, data: changeField("remove") },
  move: {
    action: changeTemplateFieldAction,
    data: (c, id, step, data) => {
      changeField(step)(c, id, data);
    },
  },
};

export const SCHOOL_TEACHING: readonly Collection[] = [syllabus, syllabusUnits, syllabusTopics, syllabusProgress, progressTopics, teacherReports, reportTemplates, reportFields];
export const SCHOOL_TEACHING_SETTINGS: readonly Collection[] = [
  { ...importPage({ id: "syllabus-import", icon: "upload", label: "reports.importTitle", intro: "reports.importIntro", example: SYLLABUS_CSV_EXAMPLE, action: importSyllabusAction }), label: (c) => c.t("phoneSchool.importSyllabus") },
];
