import { addStudentAction, deleteCohortAction, gradeSubmissionAction, saveCohortAction, setStudentCohortAction } from "@/app/actions/courses";
import { localParts } from "../../../courses/builder";
import { classLearners, coursePoints, leaderboard } from "../../../courses/gamification";
import { rubricResult } from "../../../courses/grading";
import { assignmentDueAt, certificateCode, certificateUrl, courseItems, findAssignment, learningStart } from "../../../courses/learning";
import { AT_RISK_DAYS, atRisk, courseReport, type StudentProgress } from "../../../courses/report";
import type { DataStore } from "../../../data/store";
import type { AssignmentStatus, AssignmentSubmission, Course, CourseEnrollment } from "../../../data/types";
import { day, fact, field, idOf, joined, person, saves, section } from "../build";
import type { Collection, Content, Detail, Line, Row, Status, Tone } from "../types";
import { cohortField } from "./learn-courses";
import { courseOf, hasCourses, openFile, parentCourse, setupOf, usersOf, zoneDay, zoneOf, zoneTime } from "./learn-kit";

/** 315 A course's students and how far each got, their cohorts, what they handed in, and the points. */

const cohortName = (course: Course, id: number | null | undefined) => (course.cohorts ?? []).find((x) => x.id === id)?.name ?? null;
const sourceOf = (c: Content, source: CourseEnrollment["source"]) => c.t(source === "paid" ? "courses.paid" : source === "manual" ? "courses.addedByYou" : "common.free");
const statusOf = (c: Content, r: StudentProgress): Status =>
  r.completedAt ? { label: c.t("lms.completionRate"), tone: "good" } : atRisk(r, c.now) ? { label: c.t("lms.atRiskCount"), tone: "warn" } : { label: `${r.percent}%`, tone: "info" };

const studentRow = (c: Content, course: Course, r: StudentProgress): Row => ({
  id: String(r.userId),
  title: r.name,
  subtitle: r.phone ?? r.email,
  status: statusOf(c, r),
  meta: [`${r.percent}%`, c.t("courses.lessonsDone", { done: r.lessonsDone, total: r.lessons }), cohortName(course, r.cohortId), r.lastActivity ? `${c.t("courses.lastActivity")}: ${day(c, r.lastActivity)}` : c.t("courses.notStarted")],
  filters: [...(atRisk(r, c.now) ? ["at_risk"] : []), ...(r.completedAt ? ["finished"] : []), ...(r.cohortId ? [`cohort_${r.cohortId}`] : [])],
  words: [r.email],
});

/** The course's report of one student: the reads it makes, for them alone. */
async function reportOf(c: Content, course: Course, userId: number): Promise<StudentProgress | null> {
  const { store } = c;
  const only = {
    listCourseEnrollments: (q: Parameters<DataStore["listCourseEnrollments"]>[0]) => store.listCourseEnrollments({ ...q, userId }),
    listQuizAttempts: (q: Parameters<DataStore["listQuizAttempts"]>[0]) => store.listQuizAttempts({ ...q, userId }),
    listAssignmentSubmissions: (q: Parameters<DataStore["listAssignmentSubmissions"]>[0]) => store.listAssignmentSubmissions({ ...q, userId }),
    listLessonProgress: (q: Parameters<DataStore["listLessonProgress"]>[0]) => store.listLessonProgress(q),
    getHostedUser: (appId: string, id: number) => store.getHostedUser(appId, id),
  };
  return (await courseReport(only as unknown as DataStore, c.app, course))[0] ?? null;
}

async function studentDetail(c: Content, id: string): Promise<Detail | null> {
  const course = courseOf(c, c.parent);
  const userId = idOf(id);
  const r = course && userId ? await reportOf(c, course, userId) : null;
  if (!course || !r) return null;
  const query = { appId: c.app.id, userId: r.userId, courseId: course.id };
  const [progress, attempts, zone] = await Promise.all([c.store.listLessonProgress(query), c.store.listQuizAttempts(query), zoneOf(c)]);
  const seen = new Map(progress.map((p) => [p.lessonId, p]));
  const lessons = courseItems(course).flatMap((it): Line[] => {
    if (it.kind !== "lesson") return [];
    const p = seen.get(it.id);
    return [{ title: it.lesson.title, detail: p?.completedAt ? c.t("courses.finishedOn", { date: zoneDay(c, p.completedAt, zone)! }) : p ? c.t("phoneLearn.openedOn", { date: zoneDay(c, p.updatedAt, zone)! }) : c.t("courses.notStarted") }];
  });
  const grade = (a: StudentProgress["assignments"][number]) =>
    a.status === "graded" ? c.t("lms.scoreBadge", { score: a.score ?? 0, max: a.maxPoints }) : a.status === "submitted" ? c.t("lms.waitingGrade") : a.status === "returned" ? c.t("lms.sentBack") : c.t("lms.notHandedIn");
  const cohorts = cohortField(c, course);
  return {
    title: r.name,
    subtitle: course.title,
    status: statusOf(c, r),
    // 90.1 The certificate's own page, once they earned it.
    link: r.completedAt && course.certificate ? certificateUrl(c.owner.deps.baseUrl, c.app.id, certificateCode(c.owner.deps.signingSecret, c.app.id, r.userId, course.id)) : null,
    sections: [
      { title: c.t("courses.student"), facts: person(c, r, c.k("Name")) },
      {
        title: c.t("courses.progress"),
        facts: [
          fact(c.t("courses.progress"), `${r.percent}%`),
          fact(c.t("courses.statLessons"), c.t("courses.lessonsDone", { done: r.lessonsDone, total: r.lessons })),
          fact(c.t("courses.lastActivity"), zoneTime(c, r.lastActivity, zone) ?? c.t("courses.notStarted")),
          atRisk(r, c.now) && fact(c.t("lms.atRiskCount"), c.t("lms.atRisk", { days: AT_RISK_DAYS })),
          r.completedAt && fact(c.t("lms.completionRate"), c.t("courses.finishedOn", { date: zoneDay(c, r.completedAt, zone)! })),
          r.completedAt && fact(c.t("manage.tabCertificate"), c.t(course.certificate ? "common.yes" : "common.no")),
          fact(c.t("courses.enrolled"), `${zoneTime(c, r.enrolledAt, zone)} · ${sourceOf(c, r.source)}`),
          fact(c.t("lms.cohort"), cohortName(course, r.cohortId)),
          r.accessEndsAt && fact(c.t("courses.formAccess"), c.t("courses.accessEndsOn", { date: zoneDay(c, r.accessEndsAt, zone)! })),
        ],
      },
      {
        title: c.t("courses.quizResults"),
        lines: r.quizzes.map((q) => ({
          title: q.title,
          detail: [
            q.best === null ? c.t("courses.notTaken") : q.passed ? c.t("courses.passedScore", { score: q.best }) : c.t("courses.failedScore", { score: q.best }),
            ...attempts.filter((a) => a.quizId === q.quizId && a.submittedAt).map((a) => `${zoneTime(c, a.submittedAt, zone)}: ${a.scorePercent ?? 0}%`),
          ].join("\n"),
        })),
      },
      { title: c.t("lms.assignmentGrades"), lines: r.assignments.map((a) => ({ title: a.title, detail: grade(a) })) },
      { title: c.t("courses.statLessons"), lines: lessons },
    ],
    actions: cohorts.length ? [{ id: "cohort", label: c.t("phoneLearn.moveToCohort"), fields: cohorts, values: { cohortId: r.cohortId ? String(r.cohortId) : "" } }] : [],
    canEdit: false,
  };
}

export const courseStudents: Collection = {
  id: "course-students",
  icon: "people",
  group: "content",
  permission: "catalog",
  parent: "courses",
  has: hasCourses,
  label: (c) => c.t("courses.students"),
  addLabel: (c) => c.t("courses.addStudent"),
  empty: (c) => c.t("courses.noStudents"),
  filters: (c) => [
    { value: "at_risk", label: c.t("lms.atRiskCount") },
    { value: "finished", label: c.t("lms.completionRate") },
    ...(courseOf(c, c.parent)?.cohorts ?? []).map((x) => ({ value: `cohort_${x.id}`, label: x.name })),
  ],
  list: async (c) => {
    const course = parentCourse(c);
    return (await courseReport(c.store, c.app, course)).map((r) => studentRow(c, course, r));
  },
  detail: studentDetail,
  form: async (c, id) => {
    if (id !== null) return null;
    const course = parentCourse(c);
    return { values: { phone: "", cohortId: "" }, fields: [field.phone("phone", c.k("Phone"), { required: true, hint: c.t("courses.addStudentHint") }), ...cohortField(c, course)] };
  },
  save: { action: saves(addStudentAction), data: (c, _sent, _id, data) => data.set("courseId", c.parent ?? "") },
  acts: { cohort: { action: setStudentCohortAction, data: (c, id, _v, data) => (data.set("courseId", c.parent ?? ""), data.set("userId", id)) } },
};

/** 113.7 The course's students by their points. */
export const courseLeaderboard: Collection = {
  id: "course-leaderboard",
  icon: "trophy",
  group: "content",
  permission: "catalog",
  parent: "courses",
  has: hasCourses,
  label: (c) => c.t("learning.leaderboard"),
  empty: (c) => c.t("courses.noStudents"),
  filters: (c) => (courseOf(c, c.parent)?.cohorts ?? []).map((x) => ({ value: `cohort_${x.id}`, label: x.name })),
  list: async (c) => {
    const course = parentCourse(c);
    const [enrollments, learners, zone] = await Promise.all([c.store.listCourseEnrollments({ appId: c.app.id, courseId: course.id }), classLearners(c.store, c.app.id, course.id), zoneOf(c)]);
    const users = await usersOf(c, enrollments.map((e) => e.userId));
    const cohort = new Map(enrollments.map((e) => [e.userId, e.cohortId]));
    return leaderboard([...users.values()].map((user) => ({ user, points: coursePoints(course, learners.get(user.id) ?? { progress: new Map(), attempts: [], submissions: [] }, zone) }))).map((r) => ({
      id: String(r.userId),
      title: `${r.rank}. ${users.get(r.userId)!.name}`,
      subtitle: c.t("learning.points", { count: r.points }),
      filters: cohort.get(r.userId) ? [`cohort_${cohort.get(r.userId)}`] : [],
    }));
  },
  detail: studentDetail,
};

/** 112.5 Students who start together. */
export const courseCohorts: Collection = {
  id: "course-cohorts",
  icon: "groups",
  group: "content",
  permission: "catalog",
  parent: "courses",
  has: hasCourses,
  label: (c) => c.t("lms.cohorts"),
  addLabel: (c) => c.t("lms.addCohort"),
  empty: (c) => c.t("lms.cohortsIntro"),
  list: async (c) => {
    const course = parentCourse(c);
    const [enrollments, zone] = await Promise.all([c.store.listCourseEnrollments({ appId: c.app.id, courseId: course.id }), zoneOf(c)]);
    return (course.cohorts ?? []).map((x) => ({ id: String(x.id), title: x.name, subtitle: c.t("lms.cohortLine", { date: zoneDay(c, x.startsAt, zone)!, count: enrollments.filter((e) => e.cohortId === x.id).length }) }));
  },
  detail: async (c, id) => {
    const course = courseOf(c, c.parent);
    const cohort = course?.cohorts?.find((x) => String(x.id) === id);
    if (!course || !cohort) return null;
    const [enrollments, zone] = await Promise.all([c.store.listCourseEnrollments({ appId: c.app.id, courseId: course.id }), zoneOf(c)]);
    const users = await usersOf(c, enrollments.filter((e) => e.cohortId === cohort.id).map((e) => e.userId));
    return {
      title: cohort.name,
      subtitle: course.title,
      sections: [
        { title: c.t("courses.details"), facts: [fact(c.t("lms.cohortStarts"), zoneDay(c, cohort.startsAt, zone))] },
        { title: c.t("courses.students"), lines: [...users.values()].map((u) => ({ title: u.name, detail: u.phone ?? u.email })) },
      ],
    };
  },
  form: async (c, id) => {
    const cohort = id === null ? null : parentCourse(c).cohorts?.find((x) => String(x.id) === id);
    if (id !== null && !cohort) return null;
    return {
      values: { name: cohort?.name ?? "", startsOn: localParts(cohort?.startsAt, await zoneOf(c)).date },
      fields: section(c.t("lms.cohort"), [field.text("name", c.t("lms.cohortName"), { required: true, max: 60, hint: c.t("lms.cohortPlaceholder") }), field.date("startsOn", c.t("lms.cohortStarts"), { required: true })]),
    };
  },
  save: { action: saves(saveCohortAction), data: (c, _sent, _id, data) => data.set("courseId", c.parent ?? "") },
  remove: { action: deleteCohortAction, data: (c, id, data) => (data.set("courseId", c.parent ?? ""), data.set("cohortId", id)) },
};

// 112.5 What students handed in: of every course, or of one

const GRADED: Record<AssignmentStatus, { key: "lms.waitingGrade" | "lms.sentBack" | "lms.graded"; tone: Tone }> = { submitted: { key: "lms.waitingGrade", tone: "warn" }, returned: { key: "lms.sentBack", tone: "info" }, graded: { key: "lms.graded", tone: "good" } };

async function dueOf(c: Content, course: Course, enrollments: CourseEnrollment[], s: AssignmentSubmission) {
  const assignment = findAssignment(setupOf(c), s.assignmentId)!.assignment;
  const enrolled = enrollments.find((e) => e.courseId === course.id && e.userId === s.userId);
  // Due dates count from the first day of the student's cohort.
  const due = assignmentDueAt(assignment, enrolled ? learningStart(course, enrolled) : null);
  return { due, late: due !== null && s.submittedAt.getTime() > due.getTime() };
}

const submissionStatus = (c: Content, s: AssignmentSubmission, max: number): Status => ({ label: s.status === "graded" ? c.t("lms.scoreBadge", { score: s.score ?? 0, max }) : c.t(GRADED[s.status].key), tone: GRADED[s.status].tone });

async function submissionRows(c: Content, course: Course | null): Promise<Row[]> {
  const setup = setupOf(c);
  const query = { appId: c.app.id, ...(course ? { courseId: course.id } : {}) };
  const [all, enrollments, zone] = await Promise.all([c.store.listAssignmentSubmissions(query), c.store.listCourseEnrollments(query), zoneOf(c)]);
  const known = all.flatMap((s) => {
    const found = findAssignment(setup, s.assignmentId);
    return found ? [{ s, ...found }] : [];
  });
  const users = await usersOf(c, known.map((x) => x.s.userId));
  // The ones waiting come first, the oldest of them on top; the others newest first.
  const waiting = known.filter((x) => x.s.status === "submitted").reverse();
  return Promise.all(
    [...waiting, ...known.filter((x) => x.s.status !== "submitted")].map(async ({ s, course: of, assignment }) => ({
      id: String(s.id),
      title: assignment.title,
      subtitle: joined(c, [users.get(s.userId)?.name ?? c.t("courses.deletedAccount"), course ? null : of.title]),
      status: submissionStatus(c, s, assignment.maxPoints),
      meta: [
        c.t("lms.handedInOn", { time: zoneTime(c, s.submittedAt, zone)! }),
        (await dueOf(c, of, enrollments, s)).late && c.t("lms.late"),
        (assignment.attemptsAllowed ?? 1) > 1 && c.t("learning.tryOf", { attempt: s.attempt, count: assignment.attemptsAllowed! }),
      ],
      waiting: s.status === "submitted",
      filters: [s.status],
      words: [users.get(s.userId)?.phone, users.get(s.userId)?.email, s.text],
    })),
  );
}

async function submissionDetail(c: Content, id: string): Promise<Detail | null> {
  const s = idOf(id) ? await c.store.getAssignmentSubmission(c.app.id, idOf(id)!) : null;
  const found = s ? findAssignment(setupOf(c), s.assignmentId) : null;
  if (!s || !found || (c.parent && c.parent !== String(found.course.id))) return null;
  const { course, assignment: a } = found;
  const [user, enrollments, zone] = await Promise.all([c.store.getHostedUser(c.app.id, s.userId), c.store.listCourseEnrollments({ appId: c.app.id, courseId: course.id, userId: s.userId }), zoneOf(c)]);
  const { due, late } = await dueOf(c, course, enrollments, s);
  const file = s.file ? await openFile(c, s.file.fileId) : null;
  const rubric = a.rubric ?? [];
  const feedback = field.long("feedback", c.t("lms.feedback"), { max: 5000, hint: c.t("lms.feedbackHint") });
  return {
    title: a.title,
    subtitle: joined(c, [user?.name ?? c.t("courses.deletedAccount"), course.title]),
    images: s.file?.kind === "image" ? [file] : [],
    status: submissionStatus(c, s, a.maxPoints),
    sections: [
      { title: c.t("courses.student"), facts: person(c, user ?? { name: c.t("courses.deletedAccount") }, c.k("Name")) },
      { title: c.t("phoneLearn.handedIn"), text: s.text },
      {
        title: c.t("courses.details"),
        facts: [
          s.file && fact(s.file.name, file, "link"),
          fact(c.t("phoneLearn.handedInAt"), zoneTime(c, s.submittedAt, zone)),
          fact(c.t("phoneLearn.due"), due ? joined(c, [zoneTime(c, due, zone), late && c.t("lms.late")]) : null),
          (a.attemptsAllowed ?? 1) > 1 && fact(c.t("learning.attemptsAllowed"), c.t("learning.tryOf", { attempt: s.attempt, count: a.attemptsAllowed! })),
        ],
      },
      { title: c.t("lms.instructions"), text: a.instructions },
      {
        title: c.t("lms.grade"),
        facts: [
          s.status === "graded" && fact(c.t("lms.grade"), c.t("lms.scoreBadge", { score: s.score ?? 0, max: a.maxPoints })),
          fact(c.t("lms.feedback"), s.feedback),
          s.gradedBy && s.gradedAt ? fact(c.t("phoneLearn.gradedBy"), joined(c, [s.gradedBy, zoneTime(c, s.gradedAt, zone)])) : null,
        ],
        lines: s.status === "graded" ? (rubricResult(a.rubric, s.rubric) ?? []).map((r) => ({ title: r.title, detail: c.t("learning.levelResult", { level: r.level_label ?? "—", points: r.points, max: r.max_points }) })) : [],
      },
    ],
    actions: [
      {
        id: "grade",
        label: c.t(s.status === "submitted" ? "lms.grade" : "lms.changeGrade"),
        tone: "primary",
        fields: [
          ...(rubric.length
            ? rubric.map((r, i) => field.select(`rubric-${r.id}`, r.title, [{ value: "", label: "—" }, ...r.levels.map((l) => ({ value: String(l.id), label: c.t("learning.levelPoints", { level: l.label, points: l.points }) }))], i === rubric.length - 1 ? { hint: c.t("learning.rubricScoreHint", { max: a.maxPoints }) } : {}))
            : [field.whole("score", c.t("lms.scoreOf", { max: a.maxPoints }), { required: true })]),
          feedback,
        ],
        values: { score: s.score === null ? "" : String(s.score), feedback: s.feedback ?? "", ...Object.fromEntries(Object.entries(s.rubric ?? {}).map(([criterion, level]) => [`rubric-${criterion}`, String(level)])) },
      },
      { id: "return", label: c.t("lms.sendBack"), fields: [{ ...feedback, required: true }], values: { feedback: s.feedback ?? "" } },
    ],
  };
}

const grade = (outcome: "grade" | "return"): NonNullable<Collection["acts"]>[string] => ({ action: saves(gradeSubmissionAction), data: (_c, id, _v, data) => (data.set("submissionId", id), data.set("outcome", outcome)) });

export const submissions: Collection = {
  id: "assignments-handed-in",
  icon: "task",
  group: "requests",
  permission: "catalog",
  has: hasCourses,
  label: (c) => c.t("lms.assignmentsTitle"),
  empty: (c) => c.t("lms.noSubmissions"),
  filters: (c) => (["submitted", "returned", "graded"] as const).map((s) => ({ value: s, label: c.t(GRADED[s].key) })),
  list: (c) => submissionRows(c, null),
  detail: submissionDetail,
  acts: { grade: grade("grade"), return: grade("return") },
};

export const courseSubmissions: Collection = { ...submissions, id: "course-submissions", group: "content", parent: "courses", list: (c) => submissionRows(c, parentCourse(c)) };
