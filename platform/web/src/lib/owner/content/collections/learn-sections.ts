import { addTopicAction, deleteItemAction, deleteTopicAction, moveItemAction, moveTopicAction, renameTopicAction, saveAssignmentAction, saveLessonAction, saveLiveAction, saveQuestionBankAction, saveQuizAction } from "@/app/actions/courses";
import { itemMeta, itemTitle, lessonValues, quizValues } from "@/app/dashboard/courses/[id]/items";
import { ASSIGNMENT_LIMITS, assignmentValues, LIVE_LIMITS, liveValues, RUBRIC_LIMITS } from "../../../courses/builder";
import { liveStatus, QUIZ_LIMITS, topicItems, type TopicItem } from "../../../courses/learning";
import { questionsText } from "../../../courses/quizzes";
import type { Course, CourseAttachment, CourseQuizQuestion, CourseTopic, RubricCriterion } from "../../../data/types";
import { notFound } from "../../http";
import { fact, field, joined, section } from "../build";
import type { Collection, Content, Detail, Fact, Field, FormValues, Line, Option, Runs, Sent, Section, Status } from "../types";
import { courseOf, hasCourses, mediaOptions, openLink, parentCourse, topicOf, zoneDay, zoneOf, zoneTime } from "./learn-kit";

/** 315 A course's sections, what is in each (lessons, quizzes, assignments, live classes in one order) and its question bank. */

const itemsOf = (topic: CourseTopic) => topicItems(topic);

// Sections

/** Added, or renamed when it's there: the dashboard has an action for each. */
const saveTopic: Runs = (data) => (data.get("topicId") ? renameTopicAction({}, data) : addTopicAction({}, data));

const ownTopic = (c: Content, id: string) => {
  const found = topicOf(c, id);
  return found && (!c.parent || String(found.course.id) === c.parent) ? found : null;
};

export const courseSections: Collection = {
  id: "course-sections",
  icon: "list",
  group: "content",
  permission: "catalog",
  parent: "courses",
  has: hasCourses,
  label: (c) => c.t("courses.curriculum"),
  addLabel: (c) => c.t("courses.addSectionTitle"),
  empty: (c) => c.t("manage.noSections"),
  list: async (c) => parentCourse(c).topics.map((topic) => ({ id: String(topic.id), title: topic.title, subtitle: c.t("courses.sectionItems", { count: itemsOf(topic).length }), words: itemsOf(topic).map(itemTitle) })),
  detail: async (c, id) => {
    const found = ownTopic(c, id);
    if (!found) return null;
    const { course, topic } = found;
    const zone = await zoneOf(c);
    const items = itemsOf(topic);
    return {
      title: topic.title,
      subtitle: course.title,
      sections: [{ title: c.t("courses.sectionItems", { count: items.length }), lines: items.map((it): Line => ({ title: itemTitle(it), detail: joined(c, [c.tk(`manage.kind_${it.kind}`), itemMeta(it, c.t, zone)]) })) }],
      children: [{ collection: "section-items", label: c.t("phoneLearn.inSection"), count: items.length }],
      deleteText: c.t("manage.deleteSectionConfirm", { name: topic.title, count: items.length }),
    };
  },
  form: async (c, id) => {
    const found = id === null ? null : ownTopic(c, id);
    if (id !== null && !found) return null;
    return { values: { title: found?.topic.title ?? "" }, fields: [field.text("title", c.t("lms.sectionName"), { required: true, max: 120, hint: c.t("courses.addSectionHint") })] };
  },
  save: {
    action: saveTopic,
    data: (c, _sent, id, data) => {
      data.set("courseId", String(id === null ? parentCourse(c).id : ownTopic(c, id)!.course.id));
      if (id) data.set("topicId", id);
    },
  },
  remove: { action: deleteTopicAction, data: (c, id, data) => (data.set("courseId", String(ownTopic(c, id)?.course.id ?? "")), data.set("topicId", id)) },
  move: { action: moveTopicAction, data: (c, id, _step, data) => (data.set("courseId", String(ownTopic(c, id)?.course.id ?? "")), data.set("topicId", id)) },
};

// Questions as the phone writes them: the question, and its answers each on a line with the dashboard's own marks

const answersText = (q: Pick<CourseQuizQuestion, "type" | "options" | "accepted" | "text">) => questionsText({ questions: [q as CourseQuizQuestion] }).split("\n").slice(1).join("\n");
const questionRow = (q: CourseQuizQuestion) => ({ question: q.text, answers: answersText(q) });
/** One question in the format the dashboard's form sends. */
const questionText = (row: Record<string, string>) => `Q: ${(row.question ?? "").replace(/\s+/g, " ").trim()}\n${(row.answers ?? "").trim()}`;
const questionFields = (c: Content): Field[] => [
  field.long("question", c.t("phoneLearn.question"), { required: true, max: QUIZ_LIMITS.text }),
  field.long("answers", c.t("phoneLearn.answers"), { required: true, hint: c.t("phoneLearn.answersHint") }),
];
const questionLine = (q: CourseQuizQuestion): Line => ({ title: q.text, detail: q.type === "short_answer" ? (q.accepted ?? []).map((a) => `✓ ${a}`).join("\n") : q.options.map((o) => `${o.correct ? "✓" : "–"} ${o.text}`).join("\n") });

// What is in a section: one form for the four kinds

type Kind = TopicItem["kind"];
const KINDS: readonly Kind[] = ["lesson", "quiz", "assignment", "live"];

interface Found {
  course: Course;
  topic: CourseTopic;
  item: TopicItem;
}

function itemOf(c: Content, id: string): Found | null {
  for (const course of c.app.courseSetup?.courses ?? [])
    for (const topic of course.topics) {
      const item = itemsOf(topic).find((it) => String(it.id) === id);
      if (item) return !c.parent || c.parent === String(topic.id) ? { course, topic, item } : null;
    }
  return null;
}

function parentTopic(c: Content) {
  const found = topicOf(c, c.parent);
  if (!found) throw notFound();
  return found;
}

const LIBRARY = { video: ["video"], file: ["pdf", "image"] } as const;

/** An address typed, or a file of the Media library chosen by its name (when there are some). */
const addressFields = (c: Content, name: string, choose: string, label: string, files: Option[], hint: string): (Field | false)[] => [
  files.length > 0 && field.select(choose, c.t("courses.chooseMedia"), [{ value: "", label: c.t("phoneLearn.address") }, ...files]),
  field.url(name, label, { hint, ...(files.length ? { when: { field: choose, is: [""] } } : {}) }),
];
const addressValues = (name: string, choose: string, url: string, files: Option[]) => (files.some((f) => f.value === url) ? { [name]: "", [choose]: url } : { [name]: url, [choose]: "" });

const fileFields = (c: Content, name: string, label: string, files: Option[]): Field =>
  field.rows(name, label, [field.text("name", c.t("phoneLearn.fileName"), { max: 120 }), ...addressFields(c, "url", "file", c.t("phoneLearn.fileAddress"), files, c.t("phoneLearn.fileAddressHint")).filter((f): f is Field => Boolean(f))], 10);
const fileRows = (attachments: CourseAttachment[] | undefined, files: Option[]) => (attachments ?? []).map((a) => ({ name: a.name, ...addressValues("url", "file", a.url, files) }));
/** "Name | address" lines, as the dashboard's form sends them. */
const filesText = (rows: Record<string, string>[]) =>
  rows
    .map((r) => ({ name: (r.name ?? "").replaceAll("|", "-").replace(/\s+/g, " ").trim(), url: (r.file || r.url || "").trim() }))
    .filter((r) => r.name || r.url)
    .map((r) => (r.name ? `${r.name} | ${r.url}` : r.url))
    .join("\n");

const levelsText = (c: RubricCriterion) => c.levels.map((l) => `${l.label} | ${l.points}`).join("\n");
/** A rubric in the dashboard's format: each criterion, then its levels after a dash. */
const rubricText = (rows: Record<string, string>[]) =>
  rows
    .filter((r) => r.criterion?.trim() || r.levels?.trim())
    .map((r) => [(r.criterion ?? "").replace(/\s+/g, " ").replace(/^\s*-+/, "").trim(), ...(r.levels ?? "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => (l.startsWith("-") ? l : `- ${l}`))].join("\n"))
    .join("\n\n");

interface Library {
  videos: Option[];
  files: Option[];
  zone: string;
}

/** The fields of a kind and what they start with; the names are the dashboard's. */
const FORMS: Record<Kind, (c: Content, lib: Library, item: TopicItem | null) => FormValues & { fields: Field[] }> = {
  lesson: (c, lib, item) => {
    const l = item?.kind === "lesson" ? item.lesson : null;
    const v = l ? lessonValues(l, lib.zone) : { title: "", videoUrl: "", text: "", duration: "", preview: "", dripDays: "", opensOn: "" };
    const { attachments: _lines, videoUrl, ...values } = v as Record<string, string>;
    void _lines;
    return {
      values: { ...values, ...addressValues("videoUrl", "video", videoUrl ?? "", lib.videos) },
      rows: { attachments: fileRows(l?.attachments, lib.files) },
      fields: [
        ...section(c.t("manage.kind_lesson"), [
          field.text("title", c.t("courses.lessonTitle"), { required: true, max: 120 }),
          ...addressFields(c, "videoUrl", "video", c.t("courses.videoAddress"), lib.videos, c.t("courses.videoHint")),
          field.long("text", c.t("courses.text"), { max: 20_000, hint: c.t("courses.lessonTextHint") }),
          field.whole("duration", c.t("courses.minutes")),
          fileFields(c, "attachments", c.t("courses.files"), lib.files),
        ]),
        ...section(c.t("courses.formAccess"), [
          field.switch("preview", c.t("courses.freePreview")),
          field.whole("dripDays", c.t("courses.dripDays"), { hint: c.t("courses.dripDaysHint") }),
          field.date("opensOn", c.t("lms.opensOn"), { hint: c.t("lms.opensOnHint") }),
        ]),
      ],
    };
  },
  quiz: (c, lib, item) => {
    const q = item?.kind === "quiz" ? item.quiz : null;
    const v = q ? quizValues(q, lib.zone) : { title: "", passPercent: "70", attemptsAllowed: "", timeLimit: "", bankPicks: "", shuffle: "", showAnswers: "", exam: "" };
    const { questions: _text, ...values } = v as Record<string, string>;
    void _text;
    const exam = { when: { field: "exam", is: ["on"] } };
    return {
      values: { opensOn: "", opensTime: "", closesOn: "", closesTime: "", resultsAfterClose: "", ...values },
      rows: { questions: (q?.questions ?? []).map(questionRow) },
      fields: [
        ...section(c.t("manage.kind_quiz"), [
          field.text("title", c.t("courses.quizTitle"), { required: true, max: QUIZ_LIMITS.title }),
          field.rows("questions", c.t("courses.questions"), questionFields(c), QUIZ_LIMITS.questions),
          field.whole("bankPicks", c.t("lms.bankPicks"), { hint: c.t("lms.bankPicksHint") }),
          field.whole("passPercent", c.t("courses.passPercent")),
          field.whole("attemptsAllowed", c.t("courses.attempts"), { hint: c.t("courses.attemptsHint") }),
          field.whole("timeLimit", c.t("courses.timeLimit"), { hint: c.t("courses.timeLimitHint") }),
          field.switch("shuffle", c.t("lms.shuffle")),
          field.switch("showAnswers", c.t("lms.showAnswers"), { hint: c.t("lms.showAnswersHint") }),
        ]),
        ...section(c.t("learning.examTitle"), [
          field.switch("exam", c.t("learning.exam"), { hint: c.t("learning.examHint") }),
          field.date("opensOn", c.t("learning.opensOn"), { ...exam, hint: c.t("learning.examTimesHint") }),
          field.time("opensTime", c.t("learning.opensTime"), exam),
          field.date("closesOn", c.t("learning.closesOn"), exam),
          field.time("closesTime", c.t("learning.closesTime"), exam),
          field.switch("resultsAfterClose", c.t("learning.resultsAfterClose"), exam),
        ]),
      ],
    };
  },
  assignment: (c, lib, item) => {
    const a = item?.kind === "assignment" ? item.assignment : null;
    const v = a ? assignmentValues(a, lib.zone) : { title: "", instructions: "", maxPoints: "100", passPoints: "", dueDays: "", dueOn: "", attemptsAllowed: "" };
    const { attachments: _lines, rubric: _text, ...values } = v as Record<string, string>;
    void _lines;
    void _text;
    return {
      values,
      rows: { attachments: fileRows(a?.attachments, lib.files), rubric: (a?.rubric ?? []).map((r) => ({ criterion: r.title, levels: levelsText(r) })) },
      fields: [
        ...section(c.t("manage.kind_assignment"), [
          field.text("title", c.t("lms.assignmentTitle"), { required: true, max: ASSIGNMENT_LIMITS.title }),
          field.long("instructions", c.t("lms.instructions"), { required: true, max: ASSIGNMENT_LIMITS.instructions, hint: c.t("lms.instructionsHint") }),
          fileFields(c, "attachments", c.t("lms.assignmentFiles"), lib.files),
          field.whole("dueDays", c.t("lms.dueDays"), { hint: c.t("lms.dueDaysHint") }),
          field.date("dueOn", c.t("lms.dueOn"), { hint: c.t("lms.dueOnHint") }),
        ]),
        ...section(c.t("lms.grade"), [
          field.whole("maxPoints", c.t("lms.maxPoints")),
          field.whole("passPoints", c.t("lms.passPoints"), { hint: c.t("lms.passPointsHint") }),
          field.whole("attemptsAllowed", c.t("learning.attemptsAllowed"), { hint: c.t("learning.attemptsAllowedHint") }),
          field.rows(
            "rubric",
            c.t("learning.rubric"),
            [field.text("criterion", c.t("phoneLearn.criterion"), { required: true, max: RUBRIC_LIMITS.text }), field.long("levels", c.t("phoneLearn.levels"), { required: true, hint: c.t("phoneLearn.levelsHint") })],
            RUBRIC_LIMITS.criteria,
            { hint: c.t("phoneLearn.rubricHint") },
          ),
        ]),
      ],
    };
  },
  live: (c, lib, item) => {
    const l = item?.kind === "live" ? item.live : null;
    const v: Record<string, string> = l ? liveValues(l, lib.zone) : { title: "", date: "", time: "", duration: "60", meetingUrl: "", notes: "", recordingUrl: "" };
    const { recordingUrl, ...values } = v;
    return {
      values: { ...values, ...addressValues("recordingUrl", "recording", recordingUrl ?? "", lib.videos) },
      fields: section(c.t("manage.kind_live"), [
        field.text("title", c.t("lms.liveTitle"), { required: true, max: LIVE_LIMITS.title }),
        field.date("date", c.t("lms.liveDate"), { required: true }),
        field.time("time", c.t("lms.liveTime", { zone: lib.zone }), { required: true }),
        field.whole("duration", c.t("lms.liveLength")),
        field.url("meetingUrl", c.t("lms.meetingUrl"), { required: true, hint: c.t("lms.meetingUrlHint") }),
        field.long("notes", c.t("lms.liveNotes"), { max: LIVE_LIMITS.notes }),
        ...addressFields(c, "recordingUrl", "recording", c.t("lms.recordingUrl"), lib.videos, c.t("lms.recordingUrlHint")),
      ]),
    };
  },
};

/** In the form of a new entry the four kinds are together, each field under its kind's name (`quiz_title`). */
const under = (kind: Kind, name: string) => `${kind}_${name}`;

const SAVE_ITEM: Record<Kind, (previous: object, data: FormData) => ReturnType<typeof saveLessonAction>> = { lesson: saveLessonAction, quiz: saveQuizAction, assignment: saveAssignmentAction, live: saveLiveAction };

const saveItem: Runs = async (data) => {
  const kind = String(data.get("itemKind")) as Kind;
  const state = await SAVE_ITEM[kind]({}, data);
  // The messages go by the fields of the form that was sent.
  return state.errors && !data.get("id") ? { ...state, errors: Object.fromEntries(Object.entries(state.errors).map(([name, text]) => [under(kind, name), text])) } : state;
};

async function libraryOf(c: Content): Promise<Library> {
  const [videos, files, zone] = await Promise.all([mediaOptions(c, LIBRARY.video), mediaOptions(c, LIBRARY.file), zoneOf(c)]);
  return { videos, files, zone };
}

async function itemDetail(c: Content, { course, topic, item }: Found): Promise<Detail> {
  const zone = await zoneOf(c);
  const files = async (title: string, list: CourseAttachment[] | undefined): Promise<Section> => ({ title, facts: await Promise.all((list ?? []).map(async (a): Promise<Fact> => ({ label: a.name, value: await openLink(c, a.url), kind: "link" }))) });
  const head = { title: itemTitle(item), subtitle: joined(c, [c.tk(`manage.kind_${item.kind}`), topic.title, course.title]), deleteText: c.t("manage.deleteItemNote") };
  const yes = (on: boolean | undefined) => c.t(on ? "common.yes" : "common.no");
  if (item.kind === "lesson") {
    const l = item.lesson;
    const progress = (await c.store.listLessonProgress({ appId: c.app.id, courseId: course.id })).filter((p) => p.lessonId === l.id);
    return {
      ...head,
      sections: [
        {
          title: c.t("courses.details"),
          facts: [
            l.videoUrl ? fact(c.t("courses.video"), await openLink(c, l.videoUrl), "link") : null,
            fact(c.t("courses.minutes"), l.durationMinutes),
            fact(c.t("courses.freePreview"), yes(l.preview)),
            fact(c.t("courses.dripDays"), l.dripDays || null),
            fact(c.t("lms.opensOn"), zoneDay(c, l.opensAt, zone)),
            fact(c.t("courses.students"), c.t("lms.lessonStats", { started: progress.length, completed: progress.filter((p) => p.completedAt).length })),
          ],
        },
        { title: c.t("courses.text"), text: l.text },
        await files(c.t("courses.files"), l.attachments),
      ],
    };
  }
  if (item.kind === "quiz") {
    const q = item.quiz;
    const attempts = (await c.store.listQuizAttempts({ appId: c.app.id, courseId: course.id, quizId: q.id })).filter((a) => a.submittedAt);
    const best = new Map<number, number>();
    for (const a of attempts) best.set(a.userId, Math.max(best.get(a.userId) ?? 0, a.scorePercent ?? 0));
    const passed = new Set(attempts.filter((a) => a.passed).map((a) => a.userId)).size;
    return {
      ...head,
      sections: [
        {
          title: c.t("courses.details"),
          facts: [
            fact(c.t("courses.passPercent"), q.passPercent),
            fact(c.t("courses.attempts"), q.attemptsAllowed ?? c.t("phoneLearn.noLimit")),
            fact(c.t("courses.timeLimit"), q.timeLimitMinutes ?? c.t("phoneLearn.noLimit")),
            fact(c.t("lms.bankPicks"), q.bankPicks || null),
            fact(c.t("lms.shuffle"), yes(q.shuffle)),
            fact(c.t("lms.showAnswers"), yes(q.showAnswers)),
            fact(c.t("courses.quizResults"), best.size ? c.t("courses.quizSummary", { took: best.size, passed, average: Math.round([...best.values()].reduce((sum, n) => sum + n, 0) / best.size) }) : c.t("courses.quizNobody")),
          ],
        },
        ...(q.exam
          ? [
              {
                title: c.t("learning.examTitle"),
                facts: [fact(c.t("learning.opensOn"), zoneTime(c, q.exam.opensAt, zone)), fact(c.t("learning.closesOn"), zoneTime(c, q.exam.closesAt, zone)), fact(c.t("learning.resultsAfterClose"), yes(q.exam.resultsAfterClose))],
              },
            ]
          : []),
        { title: c.t("courses.questions"), lines: q.questions.map(questionLine) },
      ],
    };
  }
  if (item.kind === "assignment") {
    const a = item.assignment;
    const handedIn = await c.store.listAssignmentSubmissions({ appId: c.app.id, courseId: course.id, assignmentId: a.id });
    const graded = handedIn.filter((s) => s.status === "graded" && s.score !== null);
    return {
      ...head,
      sections: [
        { title: c.t("lms.instructions"), text: a.instructions },
        {
          title: c.t("courses.details"),
          facts: [
            fact(c.t("lms.maxPoints"), a.maxPoints),
            fact(c.t("lms.passPoints"), a.passPoints),
            fact(c.t("learning.attemptsAllowed"), a.attemptsAllowed ?? 1),
            fact(c.t("lms.dueDays"), a.dueDays),
            fact(c.t("lms.dueOn"), zoneDay(c, a.dueAt, zone)),
            fact(
              c.t("courses.students"),
              c.t("lms.assignmentSummary", {
                handedIn: handedIn.length,
                waiting: handedIn.filter((s) => s.status === "submitted").length,
                average: graded.length ? Math.round((graded.reduce((sum, s) => sum + s.score! / a.maxPoints, 0) / graded.length) * 100) : 0,
              }),
            ),
          ],
        },
        await files(c.t("lms.assignmentFiles"), a.attachments),
        { title: c.t("learning.rubric"), lines: (a.rubric ?? []).map((r) => ({ title: r.title, detail: r.levels.map((l) => c.t("learning.levelPoints", { level: l.label, points: l.points })).join("\n") })) },
      ],
    };
  }
  const l = item.live;
  const state = liveStatus(l, c.now);
  const status: Status = { label: c.t(state === "live" ? "phoneLearn.liveNow" : state === "upcoming" ? "phoneLearn.liveComing" : "phoneLearn.liveOver"), tone: state === "live" ? "good" : state === "upcoming" ? "info" : "neutral" };
  return {
    ...head,
    status,
    sections: [
      {
        title: c.t("courses.details"),
        facts: [
          fact(c.t("lms.liveDate"), zoneTime(c, l.startsAt, zone)),
          fact(c.t("lms.liveLength"), l.durationMinutes),
          fact(c.t("lms.meetingUrl"), l.meetingUrl, "link"),
          l.recordingUrl ? fact(c.t("lms.recordingUrl"), await openLink(c, l.recordingUrl), "link") : null,
        ],
      },
      { title: c.t("lms.liveNotes"), text: l.notes },
    ],
  };
}

export const sectionItems: Collection = {
  id: "section-items",
  icon: "play",
  group: "content",
  permission: "catalog",
  parent: "course-sections",
  has: hasCourses,
  label: (c) => c.t("phoneLearn.inSection"),
  addLabel: (c) => c.t("phoneLearn.addToSection"),
  empty: (c) => c.t("courses.sectionItems", { count: 0 }),
  list: async (c) => {
    const { topic } = parentTopic(c);
    const zone = await zoneOf(c);
    return itemsOf(topic).map((it) => ({ id: String(it.id), title: itemTitle(it), subtitle: c.tk(`manage.kind_${it.kind}`), meta: [itemMeta(it, c.t, zone)] }));
  },
  detail: async (c, id) => {
    const found = itemOf(c, id);
    return found ? itemDetail(c, found) : null;
  },
  form: async (c, id) => {
    const lib = await libraryOf(c);
    if (id !== null) {
      const found = itemOf(c, id);
      return found ? FORMS[found.item.kind](c, lib, found.item) : null;
    }
    // A quiz comes after a lesson, as the dashboard offers it.
    const kinds = KINDS.filter((k) => k !== "quiz" || parentTopic(c).topic.lessons.length > 0);
    const forms = kinds.map((kind) => ({ kind, form: FORMS[kind](c, lib, null) }));
    const named = <T,>(pick: (form: FormValues) => Record<string, T> | undefined): Record<string, T> => Object.fromEntries(forms.flatMap(({ kind, form }) => Object.entries(pick(form) ?? {}).map(([name, value]) => [under(kind, name), value])));
    return {
      values: { kind: "lesson", ...named((f) => f.values) },
      rows: named((f) => f.rows),
      fields: [
        field.select("kind", c.t("phoneLearn.kind"), kinds.map((k) => ({ value: k, label: c.tk(`manage.kind_${k}`) }))),
        ...forms.flatMap(({ kind, form }) => form.fields.map((f): Field => ({ ...f, name: under(kind, f.name), when: f.when ? { ...f.when, field: under(kind, f.when.field) } : { field: "kind", is: [kind] } }))),
      ],
    };
  },
  save: {
    action: saveItem,
    data: (c, sent, id, data) => {
      const found = id === null ? null : itemOf(c, id)!;
      const kind = found?.item.kind ?? KINDS.find((k) => k === sent.values.kind) ?? "lesson";
      const { course, topic } = found ?? parentTopic(c);
      const name = (n: string) => (found ? n : under(kind, n));
      const values: Sent["values"] = found ? sent.values : Object.fromEntries(Object.entries(sent.values).flatMap(([n, v]) => (n.startsWith(`${kind}_`) ? [[n.slice(kind.length + 1), v]] : [])));
      for (const [n, v] of Object.entries(values)) data.set(n, v);
      const rows = (n: string) => sent.rows[name(n)] ?? [];
      if (kind === "lesson") data.set("videoUrl", values.video || values.videoUrl || "");
      if (kind === "live") data.set("recordingUrl", values.recording || values.recordingUrl || "");
      if (kind === "lesson" || kind === "assignment") data.set("attachments", filesText(rows("attachments")));
      if (kind === "assignment") data.set("rubric", rubricText(rows("rubric")));
      if (kind === "quiz")
        data.set(
          "questions",
          rows("questions")
            .filter((r) => r.question?.trim() || r.answers?.trim())
            .map(questionText)
            .join("\n\n"),
        );
      data.set("itemKind", kind);
      data.set("courseId", String(course.id));
      data.set("topicId", String(topic.id));
    },
  },
  remove: { action: deleteItemAction, data: (c, id, data) => (data.set("courseId", String(itemOf(c, id)?.course.id ?? "")), data.set("itemId", id)) },
  move: {
    action: moveItemAction,
    data: (c, id, _step, data) => {
      const found = itemOf(c, id);
      data.set("courseId", String(found?.course.id ?? ""));
      data.set("topicId", String(found?.topic.id ?? ""));
      data.set("itemId", id);
    },
  },
};

// The question bank, a question at a time; the dashboard's action takes all of them together

const bankOf = (course: Course) => course.questionBank ?? [];
const saveBank: Runs = async (data) => {
  const state = await saveQuestionBankAction({}, data);
  if (state.errors?.bank) return { ...state, errors: { answers: state.errors.bank } };
  return state.ok ? { ok: true } : state;
};
const bankText = (questions: readonly CourseQuizQuestion[]) => questionsText({ questions: [...questions] });

export const courseBank: Collection = {
  id: "course-bank",
  icon: "help",
  group: "content",
  permission: "catalog",
  parent: "courses",
  has: hasCourses,
  label: (c) => c.t("lms.bankTitle"),
  addLabel: (c) => c.t("phoneLearn.addQuestion"),
  empty: (c) => c.t("lms.bankIntro"),
  list: async (c) => bankOf(parentCourse(c)).map((q) => ({ id: String(q.id), title: q.text, subtitle: questionLine(q).detail })),
  detail: async (c, id) => {
    const course = courseOf(c, c.parent);
    const q = course ? bankOf(course).find((x) => String(x.id) === id) : null;
    return q ? { title: q.text, subtitle: joined(c, [c.t("lms.bankTitle"), course!.title]), sections: [{ title: c.t("phoneLearn.answers"), text: questionLine(q).detail }] } : null;
  },
  form: async (c, id) => {
    const q = id === null ? null : bankOf(parentCourse(c)).find((x) => String(x.id) === id);
    if (id !== null && !q) return null;
    return { values: q ? questionRow(q) : { question: "", answers: "" }, fields: questionFields(c) };
  },
  save: {
    action: saveBank,
    data: (c, sent, id, data) => {
      const course = parentCourse(c);
      const text = questionText(sent.values);
      const blocks = bankOf(course).map((q) => (String(q.id) === id ? text : bankText([q])));
      data.set("courseId", String(course.id));
      data.set("bank", [...blocks, ...(id === null ? [text] : [])].join("\n\n"));
    },
  },
  remove: { action: saveBank, data: (c, id, data) => (data.set("courseId", c.parent ?? ""), data.set("bank", bankText(bankOf(parentCourse(c)).filter((q) => String(q.id) !== id)))) },
};

