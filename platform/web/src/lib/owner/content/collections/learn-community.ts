import { answerQuestionAction, deleteAnswerAction, deleteQuestionAction, removeReviewReplyAction, replyReviewAction, setAnswerHiddenAction, setQuestionHiddenAction, setQuestionPinnedAction, setReviewHiddenAction } from "@/app/actions/course-community";
import { COMMUNITY_TEXT_MAX, questionFilter, type QuestionFilter } from "../../../courses/community";
import { findLesson } from "../../../courses/setup";
import type { CourseAnswer, CourseQuestion, CourseReview } from "../../../data/types";
import { notFound } from "../../http";
import { fact, field, idOf, joined, person, saves } from "../build";
import type { Collection, Content, Status } from "../types";
import { hasCourses, setupOf, usersOf, zoneOf, zoneTime } from "./learn-kit";

/** 315 What students ask in the courses and say of them (63), as Dashboard › Courses › Questions and Reviews have it. */

const courseTitle = (c: Content, id: number) => setupOf(c).courses.find((x) => x.id === id)?.title ?? c.t("community.deletedCourse");

// Questions

const questionStatus = (c: Content, q: CourseQuestion): Status =>
  q.hidden ? { label: c.t("community.hiddenBadge"), tone: "neutral" } : q.status === "open" ? { label: c.t("community.waiting"), tone: "warn" } : { label: c.t("community.answered"), tone: "good" };

const questionOf = async (c: Content, id: string | null) => (idOf(id) ? c.store.getCourseQuestion(c.app.id, idOf(id)!) : null);

const hideAct = (hidden: "0" | "1", action: (data: FormData) => Promise<void>): NonNullable<Collection["acts"]>[string] => ({ action, data: (_c, _id, _v, data) => data.set("hidden", hidden) });

export const courseQuestions: Collection = {
  id: "course-questions",
  icon: "chat",
  group: "requests",
  permission: "messages",
  has: hasCourses,
  label: (c) => c.t("community.questions"),
  empty: (c) => c.t("community.noQuestions"),
  filters: (c) => [
    { value: "open", label: c.t("community.waiting") },
    { value: "answered", label: c.t("community.answered") },
    { value: "hidden", label: c.t("community.hidden") },
  ],
  pages: async (c, q) => {
    const [{ items, total }, zone] = await Promise.all([c.store.listCourseQuestions({ appId: c.app.id, ...questionFilter((q.filter as QuestionFilter | null) ?? "all"), order: "updated", offset: (q.page - 1) * q.perPage, limit: q.perPage }), zoneOf(c)]);
    const users = await usersOf(c, items.map((x) => x.userId));
    return {
      total,
      rows: items.map((x) => {
        const lesson = x.lessonId ? findLesson(setupOf(c), x.lessonId) : null;
        return {
          id: String(x.id),
          title: joined(c, [users.get(x.userId)?.name ?? c.t("community.student"), courseTitle(c, x.courseId)]),
          subtitle: x.text,
          status: questionStatus(c, x),
          meta: [lesson && c.t("learning.inLesson", { lesson: lesson.lesson.title }), c.t("community.answers", { count: x.answerCount }), zoneTime(c, x.updatedAt, zone), x.pinned && c.t("learning.pinned")],
          waiting: x.status === "open" && !x.hidden,
        };
      }),
    };
  },
  detail: async (c, id) => {
    const q = await questionOf(c, id);
    if (!q) return null;
    const [answers, zone] = await Promise.all([c.store.listCourseAnswers(c.app.id, q.id), zoneOf(c)]);
    const users = await usersOf(c, [q.userId, ...answers.map((a) => a.userId)]);
    const asker = users.get(q.userId);
    const lesson = q.lessonId ? findLesson(setupOf(c), q.lessonId) : null;
    return {
      title: asker?.name ?? c.t("community.student"),
      subtitle: c.t("community.inCourse", { course: courseTitle(c, q.courseId) }),
      status: questionStatus(c, q),
      sections: [
        { title: c.t("learning.theQuestion"), text: q.text },
        {
          title: c.t("community.answers", { count: answers.length }),
          lines: answers.map((a) => ({ title: joined(c, [answerer(c, a, users), zoneTime(c, a.createdAt, zone), a.hidden && c.t("community.hiddenBadge")]), detail: a.text })),
        },
        {
          title: c.t("courses.details"),
          facts: [
            ...person(c, asker ?? { name: c.t("community.student") }, c.k("Name")),
            lesson && fact(c.t("manage.kind_lesson"), lesson.lesson.title),
            fact(c.t("learning.askedOn"), zoneTime(c, q.createdAt, zone)),
            q.pinned && fact(c.t("learning.pinned"), "✓"),
            q.hidden && fact(c.t("community.hidden"), c.t("community.questionHidden")),
          ],
        },
      ],
      actions: [
        { id: "answer", label: c.t("community.send"), tone: "primary", fields: [field.long("text", c.t("community.yourAnswer"), { required: true, max: COMMUNITY_TEXT_MAX, hint: c.t("community.answerHint") })] },
        q.pinned ? { id: "unpin", label: c.t("learning.unpin") } : { id: "pin", label: c.t("learning.pin") },
        q.hidden ? { id: "show", label: c.t("community.showQuestion") } : { id: "hide", label: c.t("community.hideQuestion") },
      ],
      children: answers.length ? [{ collection: "question-answers", label: c.t("phoneLearn.manageAnswers"), count: answers.length }] : [],
    };
  },
  remove: { action: deleteQuestionAction },
  acts: {
    answer: { action: saves(answerQuestionAction) },
    pin: { action: setQuestionPinnedAction, data: (_c, _id, _v, data) => data.set("pinned", "1") },
    unpin: { action: setQuestionPinnedAction, data: (_c, _id, _v, data) => data.set("pinned", "0") },
    hide: hideAct("1", setQuestionHiddenAction),
    show: hideAct("0", setQuestionHiddenAction),
  },
};

const answerer = (c: Content, a: CourseAnswer, users: Map<number, { name: string }>) => (a.userId === null ? c.t("community.you") : (users.get(a.userId)?.name ?? c.t("community.student")));

/** The action names the question `id` and its answer `answerId`. */
const forAnswer = (c: Content, id: string, data: FormData) => {
  data.set("id", c.parent ?? "");
  data.set("answerId", id);
};

export const questionAnswers: Collection = {
  id: "question-answers",
  icon: "chat",
  group: "requests",
  permission: "messages",
  parent: "course-questions",
  has: hasCourses,
  label: (c) => c.t("phoneLearn.manageAnswers"),
  list: async (c) => {
    const q = await questionOf(c, c.parent);
    if (!q) throw notFound();
    const [answers, zone] = await Promise.all([c.store.listCourseAnswers(c.app.id, q.id), zoneOf(c)]);
    const users = await usersOf(c, answers.map((a) => a.userId));
    return answers.map((a) => ({ id: String(a.id), title: answerer(c, a, users), subtitle: a.text, meta: [zoneTime(c, a.createdAt, zone)], status: a.hidden ? { label: c.t("community.hiddenBadge"), tone: "neutral" as const } : null }));
  },
  detail: async (c, id) => {
    const q = await questionOf(c, c.parent);
    const a = q ? (await c.store.listCourseAnswers(c.app.id, q.id)).find((x) => String(x.id) === id) : null;
    if (!q || !a) return null;
    const users = await usersOf(c, [a.userId]);
    return {
      title: answerer(c, a, users),
      subtitle: zoneTime(c, a.createdAt, await zoneOf(c)),
      status: a.hidden ? { label: c.t("community.hiddenBadge"), tone: "neutral" } : null,
      sections: [
        { title: c.t("phoneLearn.answer"), text: a.text },
        { title: c.t("learning.theQuestion"), text: q.text },
      ],
      actions: a.userId === null ? [] : [a.hidden ? { id: "show", label: c.t("phoneLearn.showAnswer") } : { id: "hide", label: c.t("phoneLearn.hideAnswer") }],
    };
  },
  remove: { action: deleteAnswerAction, data: forAnswer },
  acts: {
    hide: { action: setAnswerHiddenAction, data: (c, id, _v, data) => (forAnswer(c, id, data), data.set("hidden", "1")) },
    show: { action: setAnswerHiddenAction, data: (c, id, _v, data) => (forAnswer(c, id, data), data.set("hidden", "0")) },
  },
};

// Reviews

const stars = (n: number) => "★".repeat(n) + "☆".repeat(5 - n);
const reviewStatus = (c: Content, r: CourseReview): Status | null => (r.hidden ? { label: c.t("community.hiddenBadge"), tone: "neutral" } : r.replyText ? { label: c.t("community.answered"), tone: "good" } : null);

export const courseReviews: Collection = {
  id: "course-reviews",
  icon: "star",
  group: "requests",
  permission: "catalog",
  has: hasCourses,
  label: (c) => c.t("community.reviews"),
  empty: (c) => c.t("community.noReviews"),
  filters: (c) => [
    { value: "unreplied", label: c.t("community.withoutReply") },
    { value: "hidden", label: c.t("community.hidden") },
  ],
  pages: async (c, q) => {
    const which = q.filter === "hidden" ? { hidden: true } : q.filter === "unreplied" ? { hidden: false, unreplied: true } : {};
    const [{ items, total }, zone] = await Promise.all([c.store.listCourseReviews({ appId: c.app.id, ...which, offset: (q.page - 1) * q.perPage, limit: q.perPage }), zoneOf(c)]);
    const users = await usersOf(c, items.map((r) => r.userId));
    return {
      total,
      rows: items.map((r) => ({
        id: String(r.id),
        title: `${users.get(r.userId)?.name ?? c.t("community.student")} ${stars(r.rating)}`,
        subtitle: r.text,
        status: reviewStatus(c, r),
        meta: [courseTitle(c, r.courseId), zoneTime(c, r.createdAt, zone)],
      })),
    };
  },
  detail: async (c, id) => {
    const r = idOf(id) ? await c.store.getCourseReview(c.app.id, idOf(id)!) : null;
    if (!r) return null;
    const [user, zone] = await Promise.all([c.store.getHostedUser(c.app.id, r.userId), zoneOf(c)]);
    return {
      title: user?.name ?? c.t("community.student"),
      subtitle: c.t("community.inCourse", { course: courseTitle(c, r.courseId) }),
      status: reviewStatus(c, r),
      sections: [
        { title: stars(r.rating), text: r.text || c.t("community.rating", { rating: r.rating }) },
        { title: c.t("community.replyFrom"), text: r.replyText, facts: [r.replyText ? fact(c.t("phoneLearn.repliedOn"), zoneTime(c, r.replyAt, zone)) : null] },
        { title: c.t("courses.details"), facts: [...person(c, user, c.k("Name")), fact(c.t("common.date"), zoneTime(c, r.createdAt, zone))] },
      ],
      actions: [
        { id: "reply", label: c.t(r.replyText ? "community.changeReply" : "community.reply"), tone: "primary", fields: [field.long("text", c.t("community.yourReply"), { required: true, max: COMMUNITY_TEXT_MAX, hint: c.t("community.replyHint") })], values: { text: r.replyText ?? "" } },
        ...(r.replyText ? [{ id: "remove-reply", label: c.t("community.removeReply"), tone: "danger" as const }] : []),
        r.hidden ? { id: "show", label: c.t("phoneLearn.showReview") } : { id: "hide", label: c.t("phoneLearn.hideReview") },
      ],
    };
  },
  acts: {
    reply: { action: saves(replyReviewAction) },
    "remove-reply": { action: removeReviewReplyAction },
    hide: hideAct("1", setReviewHiddenAction),
    show: hideAct("0", setReviewHiddenAction),
  },
};
