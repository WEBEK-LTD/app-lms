import { addStudentsAction, deleteCourseAction, saveCourseAction } from "@/app/actions/courses";
import { reviewCourseAction, setCourseTeacherAction } from "@/app/actions/teachers";
import { itemMeta, itemTitle } from "@/app/dashboard/courses/[id]/items";
import { centsToDecimal } from "../../../catalog/money";
import { ratingSummary } from "../../../courses/community";
import { courseInsights } from "../../../courses/insights";
import { assignmentsOf, topicItems } from "../../../courses/learning";
import { assignmentSummaries, courseReport, courseReportCsv, quizSummaries, type StudentProgress } from "../../../courses/report";
import { lessonsOf } from "../../../courses/setup";
import type { Course } from "../../../data/types";
import { courseStage, isTeachersApp, type CourseStage } from "../../../teachers/service";
import { count, fact, field, joined, pictures, price, saves, section } from "../build";
import type { Action, Collection, Content, Detail, Line, Row, Runs, Status, Tone } from "../types";
import { boxes, courseOf, hasCourses, onePicture, parentCourse, sampleMark, sendBoxes, setupOf, ticked, webLink, zoneDay, zoneOf } from "./learn-kit";
import { csvFile, samplesIn, samplesOut, sheetFact, slug } from "./papers";

/** 315 An academy's courses, as Dashboard › Courses has them, and (105.3) its teachers' courses to review. */

const STAGE: Record<CourseStage, Tone> = { draft: "neutral", in_review: "warn", returned: "info", published: "good", hidden: "neutral" };
const stageOf = (c: Content, course: Course): Status => ({ label: c.tk(`teachers.stage_${courseStage(course)}`), tone: STAGE[courseStage(course)] });
export const coursePrice = (c: Content, course: Pick<Course, "priceCents">) => (course.priceCents ? price(c, course.priceCents, setupOf(c).currency)! : c.t("common.free"));

const teachersOf = async (c: Content) => (isTeachersApp(c.app) ? await c.store.listTeachers(c.app.id) : []);

async function rowsOf(c: Content, courses: readonly Course[]): Promise<Row[]> {
  const [enrollments, teachers] = await Promise.all([c.store.listCourseEnrollments({ appId: c.app.id }), teachersOf(c)]);
  const names = new Map(teachers.map((x) => [x.id, x.name]));
  const students = new Map<number, number>();
  for (const e of enrollments) students.set(e.courseId, (students.get(e.courseId) ?? 0) + 1);
  const categories = new Map(setupOf(c).categories.map((x) => [x.id, x.name]));
  return courses.map((course) => {
    const stage = courseStage(course);
    return {
      id: String(course.id),
      title: course.title,
      subtitle: c.t("courses.courseLine", { price: coursePrice(c, course), lessons: lessonsOf(course).length, students: students.get(course.id) ?? 0 }),
      image: c.asset(course.imageAssetId),
      status: stageOf(c, course),
      meta: [(course.teacherId ? names.get(course.teacherId) : null) ?? course.instructorName, course.level, sampleMark(c, course)],
      waiting: stage === "in_review",
      filters: [stage === "published" || stage === "in_review" ? stage : "other", ...course.categoryIds.map((id) => `category_${id}`), ...(stage === "returned" ? ["returned"] : [])],
      words: [course.description, ...course.categoryIds.map((id) => categories.get(id))],
    };
  });
}

/** What a teacher's course waits for: published, or sent back with what to change. */
const reviewActions = (c: Content, course: Course): Action[] =>
  isTeachersApp(c.app) && course.teacherId && courseStage(course) === "in_review"
    ? [
        { id: "publish", label: c.t("teachers.publish"), tone: "primary" },
        { id: "send-back", label: c.t("teachers.sendBack"), fields: [field.long("note", c.t("teachers.sendBackNote"), { required: true, max: 500 })] },
      ]
    : [];
const reviewActs: Collection["acts"] = {
  publish: { action: saves(reviewCourseAction), data: (_c, id, _v, data) => (data.set("courseId", id), data.set("decision", "publish")) },
  "send-back": { action: saves(reviewCourseAction), data: (_c, id, _v, data) => (data.set("courseId", id), data.set("decision", "return")) },
};

const yes = (c: Content, on: boolean | undefined) => c.t(on ? "common.yes" : "common.no");

async function courseDetail(c: Content, id: string): Promise<Detail | null> {
  const course = courseOf(c, id);
  if (!course) return null;
  const setup = setupOf(c);
  const [enrollments, submissions, ratings, teachers, zone] = await Promise.all([
    c.store.listCourseEnrollments({ appId: c.app.id, courseId: course.id }),
    c.store.listAssignmentSubmissions({ appId: c.app.id, courseId: course.id }),
    c.store.countCourseRatings(c.app.id),
    teachersOf(c),
    zoneOf(c),
  ]);
  const titles = new Map(setup.courses.map((x) => [x.id, x.title]));
  const rating = ratingSummary(ratings, course.id);
  const lessons = lessonsOf(course).length;
  const teaching = teachers.filter((x) => x.status === "active" || x.status === "suspended");
  const cohorts = course.cohorts ?? [];
  const complete = { lessons: "learning.completeLessons", quizzes: "learning.completeQuizzes", all: "learning.completeAll" } as const;
  return {
    title: course.title,
    subtitle: c.t("courses.courseLine", { price: coursePrice(c, course), lessons, students: enrollments.length }),
    images: [c.asset(course.imageAssetId)],
    status: stageOf(c, course),
    link: webLink(c, "course", course.id),
    sections: [
      { title: c.t("teachers.sendBackNote"), text: courseStage(course) === "returned" ? course.reviewNote : null },
      { title: c.t("common.description"), text: course.description },
      {
        title: c.t("courses.details"),
        facts: [
          fact(c.t("common.price"), coursePrice(c, course)),
          isTeachersApp(c.app) && fact(c.t("teachers.courseTeacher"), teachers.find((x) => x.id === course.teacherId)?.name ?? c.t("teachers.theAcademy")),
          fact(c.t("courses.instructor"), course.instructorName),
          fact(c.t("courses.level"), course.level),
          fact(c.t("courses.categories"), setup.categories.filter((x) => course.categoryIds.includes(x.id)).map((x) => x.name).join(", ")),
          fact(c.t("community.reviews"), rating.rating === null ? null : c.t("community.average", { rating: count(c, rating.rating), count: rating.count })),
          fact(c.t("phoneLearn.madeOn"), zoneDay(c, course.createdAt, zone)),
          course.sample === true && fact(c.t("samples.badge"), "✓"),
          enrollments.length > 0 && sheetFact(c, `students-${slug(course.title, "course")}.csv`, "students"),
        ],
      },
      {
        title: c.t("courses.formAccess"),
        facts: [
          fact(c.t("courses.visible"), yes(c, course.active && !course.teacherStage)),
          fact(c.t("courses.accessDays"), course.accessDays ?? null),
          fact(c.t("courses.restart"), yes(c, course.canRestart !== false)),
          fact(c.t("lms.sequential"), yes(c, course.sequential)),
          fact(c.t("learning.prerequisites"), (course.prerequisites ?? []).flatMap((x) => titles.get(x) ?? []).join(", ")),
        ],
      },
      {
        title: c.t("courses.formFinish"),
        facts: [
          fact(c.t("courses.certificate"), yes(c, course.certificate)),
          fact(c.t("lms.certificateSigner"), course.certificateSigner),
          fact(c.t("learning.completeWhen"), c.t(complete[course.completeWhen ?? "all"])),
          fact(c.t("learning.minFinalScore"), course.minFinalScore ?? null),
        ],
      },
      ...course.topics.map((topic) => ({
        title: topic.title,
        lines: topicItems(topic).map((it): Line => ({ title: itemTitle(it), detail: joined(c, [c.tk(`manage.kind_${it.kind}`), itemMeta(it, c.t, zone)]) })),
        ...(topicItems(topic).length ? {} : { text: c.t("courses.sectionItems", { count: 0 }) }),
      })),
    ],
    children: [
      { collection: "course-sections", label: c.t("courses.curriculum"), count: course.topics.length },
      { collection: "course-students", label: c.t("courses.students"), count: enrollments.length },
      { collection: "course-submissions", label: c.t("lms.assignmentsTitle"), count: submissions.filter((s) => assignmentsOf(course).some((a) => a.id === s.assignmentId)).length },
      { collection: "course-report", label: c.t("lms.insights"), count: enrollments.length },
      ...(setup.gamification ? [{ collection: "course-leaderboard", label: c.t("learning.leaderboard"), count: enrollments.length }] : []),
      { collection: "course-cohorts", label: c.t("lms.cohorts"), count: cohorts.length },
      { collection: "course-bank", label: c.t("lms.bankTitle"), count: (course.questionBank ?? []).length },
    ],
    actions: [
      ...reviewActions(c, course),
      { id: "students", label: c.t("lms.addStudents"), fields: [field.long("phones", c.t("lms.addStudents"), { required: true, hint: c.t("lms.addStudentsHint") }), ...cohortField(c, course)] },
      ...(isTeachersApp(c.app)
        ? [
            {
              id: "teacher",
              label: c.t("teachers.courseTeacher"),
              fields: [field.select("teacherId", c.t("teachers.courseTeacher"), [{ value: "", label: c.t("teachers.theAcademy") }, ...teaching.map((x) => ({ value: String(x.id), label: x.name }))], { hint: c.t("teachers.courseTeacherIntro") })],
              values: { teacherId: course.teacherId ? String(course.teacherId) : "" },
            },
          ]
        : []),
    ],
    deleteText: c.t("manage.deleteCourseNote"),
  };
}

/** The cohort students join, when the course has some. */
export const cohortField = (c: Content, course: Course) =>
  (course.cohorts ?? []).length ? [field.select("cohortId", c.t("lms.cohort"), [{ value: "", label: c.t("lms.noCohort") }, ...course.cohorts!.map((x) => ({ value: String(x.id), label: x.name }))])] : [];

/** Some of the numbers may not have signed in yet: the others were added all the same, so it's said and not refused. */
const addMany: Runs = async (data) => {
  const state = await addStudentsAction({}, data);
  return state.message && state.values && !state.errors ? { ok: true, message: state.message } : state;
};

export const courses: Collection = {
  id: "courses",
  icon: "school",
  group: "content",
  permission: "catalog",
  has: hasCourses,
  label: (c) => c.t("courses.title"),
  addLabel: (c) => c.t("courses.addCourse"),
  empty: (c) => c.t("manage.noCoursesTitle"),
  head: (c) => samplesIn(c, "courses"),
  filters: (c) => [
    { value: "published", label: c.t("courses.statPublished") },
    ...(isTeachersApp(c.app) ? [{ value: "in_review", label: c.t("teachers.stage_in_review") }] : []),
    { value: "other", label: c.t("courses.statNotPublished") },
    ...setupOf(c).categories.map((x) => ({ value: `category_${x.id}`, label: x.name })),
  ],
  // The newest first, as the dashboard's list opens.
  list: (c) => rowsOf(c, [...setupOf(c).courses].sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0) || b.id - a.id)),
  detail: courseDetail,
  files: {
    students: async (c, id) => {
      const course = courseOf(c, id);
      return course ? csvFile(`students-${slug(course.title, "course")}.csv`, courseReportCsv(course, await courseReport(c.store, c.app, course), c.k)) : null;
    },
  },
  form: async (c, id) => {
    const course = id === null ? null : courseOf(c, id);
    if (id !== null && !course) return null;
    const setup = setupOf(c);
    const others = setup.courses.filter((x) => x.id !== course?.id);
    return {
      values: {
        title: course?.title ?? "",
        description: course?.description ?? "",
        price: course?.priceCents ? centsToDecimal(course.priceCents) : "",
        instructor: course?.instructorName ?? "",
        level: course?.level ?? "",
        active: !course || course.active ? "on" : "",
        restart: course?.canRestart === false ? "" : "on",
        certificate: course?.certificate ? "on" : "",
        certificateSigner: course?.certificateSigner ?? "",
        accessDays: course?.accessDays ? String(course.accessDays) : "",
        sequential: course?.sequential ? "on" : "",
        completeWhen: course?.completeWhen ?? "all",
        minFinalScore: course?.minFinalScore ? String(course.minFinalScore) : "",
        ...ticked("categoryIds", course?.categoryIds),
        ...ticked("prerequisiteIds", course?.prerequisites),
      },
      pictures: { image: pictures(c, course?.imageAssetId ? [course.imageAssetId] : []) },
      fields: [
        ...section(c.t("courses.formAbout"), [
          field.text("title", c.t("common.title"), { required: true, max: 120 }),
          field.long("description", c.t("common.description"), { max: 5000 }),
          field.pictures("image", c.t("courses.coverImage"), 1, { hint: c.t("courses.imageHint") }),
          setup.categories.length > 0 && field.checks("categoryIds", c.t("courses.categories"), boxes("categoryIds", setup.categories.map((x) => ({ id: x.id, label: x.name })))),
        ]),
        ...section(c.t("courses.formSelling"), [
          field.money("price", c.t("common.price"), { unit: setup.currency, hint: c.t("courses.priceHint") }),
          field.text("instructor", c.t("courses.instructor"), { max: 80 }),
          field.text("level", c.t("courses.level"), { max: 40, hint: c.t("courses.levelPlaceholder") }),
        ]),
        ...section(c.t("courses.formFinish"), [
          field.switch("certificate", c.t("courses.certificate"), { hint: c.t("courses.certificateHint") }),
          field.text("certificateSigner", c.t("lms.certificateSigner"), { max: 80, hint: c.t("lms.certificateSignerHint") }),
          field.switch("sequential", c.t("lms.sequential"), { hint: c.t("lms.sequentialHint") }),
          field.select("completeWhen", c.t("learning.completeWhen"), [
            { value: "lessons", label: c.t("learning.completeLessons") },
            { value: "quizzes", label: c.t("learning.completeQuizzes") },
            { value: "all", label: c.t("learning.completeAll") },
          ]),
          field.whole("minFinalScore", c.t("learning.minFinalScore"), { hint: c.t("learning.minFinalScoreHint") }),
          others.length > 0 && field.checks("prerequisites", c.t("learning.prerequisites"), boxes("prerequisiteIds", others.map((x) => ({ id: x.id, label: x.title }))), { hint: c.t("learning.prerequisitesHint") }),
        ]),
        ...section(c.t("courses.formAccess"), [
          field.whole("accessDays", c.t("courses.accessDays"), { hint: c.t("courses.accessDaysHint") }),
          field.switch("restart", c.t("courses.restart"), { hint: c.t("courses.restartHint") }),
          field.switch("active", c.t("courses.visible")),
        ]),
      ],
    };
  },
  save: {
    action: saves(saveCourseAction),
    data: (c, sent, id, data) => {
      onePicture(sent, data, courseOf(c, id)?.imageAssetId, "image", "removeImage");
      sendBoxes(sent, data, "categoryIds");
      sendBoxes(sent, data, "prerequisiteIds");
    },
  },
  remove: { action: deleteCourseAction },
  acts: {
    ...samplesOut("courses"),
    ...reviewActs,
    students: { action: addMany, data: (_c, id, _v, data) => data.set("courseId", id) },
    teacher: { action: setCourseTeacherAction, data: (_c, id, _v, data) => data.set("courseId", id) },
  },
};

/** 105.3 Teachers' courses waiting for the academy, and those sent back. */
export const coursesToReview: Collection = {
  id: "courses-to-review",
  icon: "task",
  group: "requests",
  permission: "catalog",
  has: isTeachersApp,
  label: (c) => c.t("teachers.review"),
  empty: (c) => c.t("teachers.noReview"),
  filters: (c) => [
    { value: "in_review", label: c.t("teachers.stage_in_review") },
    { value: "returned", label: c.t("teachers.stage_returned") },
  ],
  list: async (c) => {
    const of = (stage: CourseStage) => setupOf(c).courses.filter((x) => x.teacherId && courseStage(x) === stage);
    const notes = new Map(of("returned").map((x) => [String(x.id), x.reviewNote]));
    return (await rowsOf(c, [...of("in_review"), ...of("returned")])).map((r) => ({ ...r, meta: [...(r.meta ?? []), notes.get(r.id) && c.t("teachers.reviewNote", { note: notes.get(r.id)! })] }));
  },
  detail: async (c, id) => {
    const course = courseOf(c, id);
    // Once published it stays the page of the course, without the review's buttons.
    return course?.teacherId ? courseDetail(c, id) : null;
  },
  acts: reviewActs,
};

const PARTS = ["glance", "lessons", "assignments", "quizzes"] as const;

/** 112.5 The course at a glance: new students, who finished, sales, the lessons opened most, assignments and quizzes. */
export const courseReportPages: Collection = {
  id: "course-report",
  icon: "chart",
  group: "content",
  permission: "catalog",
  parent: "courses",
  has: hasCourses,
  label: (c) => c.t("lms.insights"),
  empty: (c) => c.t("courses.noStudents"),
  list: async (c) => {
    const course = parentCourse(c);
    const rows = await courseReport(c.store, c.app, course);
    const found = await Promise.all(PARTS.map(async (part) => ({ part, detail: await reportPart(c, course, rows, part) })));
    return found.flatMap(({ part, detail }) => (detail ? [{ id: part, title: detail.title, subtitle: detail.subtitle }] : []));
  },
  detail: async (c, id) => {
    const course = courseOf(c, c.parent);
    const part = PARTS.find((p) => p === id);
    return course && part ? reportPart(c, course, await courseReport(c.store, c.app, course), part) : null;
  },
};

async function reportPart(c: Content, course: Course, rows: StudentProgress[], part: (typeof PARTS)[number]): Promise<Detail | null> {
  if (!rows.length) return null;
  const setup = setupOf(c);
  if (part === "assignments") {
    const lines = assignmentSummaries(course, rows).map((a) => ({ title: a.title, detail: c.t("lms.assignmentSummary", { handedIn: a.handedIn, waiting: a.waiting, average: a.averagePercent ?? 0 }) }));
    return lines.length ? { title: c.t("lms.assignmentsTitle"), subtitle: course.title, sections: [{ title: null, lines }] } : null;
  }
  if (part === "quizzes") {
    const lines = quizSummaries(course, rows).map((q) => ({ title: q.title, detail: q.took ? c.t("courses.quizSummary", { took: q.took, passed: q.passed, average: q.averageBest ?? 0 }) : c.t("courses.quizNobody") }));
    return lines.length ? { title: c.t("courses.quizzesTitle"), subtitle: course.title, sections: [{ title: null, lines }] } : null;
  }
  const insights = await courseInsights(c.store, c.app, setup, course, rows, c.now);
  if (part === "lessons") {
    const lines = insights.lessons.map((l) => ({ title: l.title, detail: c.t("lms.lessonStats", { started: l.started, completed: l.completed }) }));
    return lines.length ? { title: c.t("lms.topLessons"), subtitle: course.title, sections: [{ title: null, lines }] } : null;
  }
  return {
    title: c.t("lms.insights"),
    subtitle: c.t("courses.progressIntro", { students: rows.length, started: rows.filter((r) => r.lastActivity).length, finished: insights.finished }),
    sections: [
      {
        title: course.title,
        facts: [
          fact(c.t("courses.statStudents"), count(c, insights.students)),
          fact(c.t("lms.newStudents"), count(c, insights.newStudents30)),
          fact(c.t("lms.completionRate"), `${insights.completionRate}%`),
          fact(c.t("lms.averageProgress"), `${insights.averageProgress}%`),
          fact(c.t("lms.atRiskCount"), count(c, insights.atRisk)),
          course.priceCents > 0 && fact(c.t("lms.sales"), count(c, insights.sales)),
          course.priceCents > 0 && fact(c.t("lms.netSales"), price(c, insights.netCents, setup.currency)),
        ],
      },
    ],
  };
}

