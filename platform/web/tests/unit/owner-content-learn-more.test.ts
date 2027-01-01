import { phoneWith, textsOf, world, type Phone } from "./owner-content-kit";
import { describe, expect, it, vi } from "vitest";
import { breakingMessage, readable } from "@/lib/owner/content/collections/learn-articles";
import type { Course } from "@/lib/data/types";
import { NOW } from "./helpers";

/** 315 In Yallapp Business: students' questions and reviews, an academy's teachers, and the articles of news apps and WordPress sites. */

let phone: Phone;
let at: string;
const COURSES = { appType: "lms", connector: { kind: "courses" } };
const start = async (app: object, language: "en" | "ar" | "tr" = "en") => {
  phone = await phoneWith(app as never, language);
  at = `apps/${phone.app.id}/content`;
};
const get = async (path: string, query: Record<string, string> = {}) => (await phone.call("GET", `${at}/${path}`, { query })).body;
const act = (path: string, action: string, values: Record<string, string> = {}, parent?: string) => phone.call("POST", `${at}/${path}/actions/${action}`, { body: { values, ...(parent ? { parent } : {}) } });
const remove = (path: string, parent?: string) => phone.call("DELETE", `${at}/${path}`, { query: parent ? { parent } : {} });
const menu = async () => (await phone.call("GET", at)).body.items as { id: string; label: string; can_add: boolean; single: boolean }[];
const student = async (name = "Omar", number = "+201001234567") => (await world.store.createHostedUser({ appId: phone.app.id, phone: number, name, email: null, city: null, now: NOW }))!;
const setupOf = async () => (await world.store.getAppById(phone.app.id))!.courseSetup!;
const missing = (body: unknown) => textsOf(body).filter((x) => /^[a-z][A-Za-z]*\.[a-zA-Z_]+$/.test(x));
const COURSE: Course = { id: 1, title: "Logos", description: "", imageAssetId: null, priceCents: 10_000, categoryIds: [], instructorName: null, level: null, topics: [{ id: 2, title: "One", lessons: [{ id: 3, title: "Lines", videoUrl: null, text: "Hi", durationMinutes: null, preview: false }] }], active: true, createdAt: NOW.toISOString() };
const withCourses = (courses: Course[], more: object = {}) => world.store.updateApp(phone.app.id, { courseSetup: { currency: "TRY", categories: [], courses, nextId: 50, ...more } }, NOW);

describe("315 questions and reviews of courses from the phone", () => {
  it("answers, pins, hides and deletes a question, and hides or deletes a student's answer", async () => {
    await start(COURSES);
    await withCourses([COURSE]);
    const [omar, mona] = [await student(), await student("Mona", "+201001234568")];
    const q = await world.store.createCourseQuestion({ appId: phone.app.id, courseId: 1, userId: omar.id, text: "Which pen?\nSoft?", status: "open", createdAt: NOW, updatedAt: NOW, lessonId: 3 });
    const a = await world.store.addCourseAnswer({ appId: phone.app.id, questionId: q.id, userId: mona.id, text: "Any pen", createdAt: NOW }, "open");
    const list = await get("course-questions", { filter: "open" });
    expect(list).toMatchObject({ total: 1, items: [{ title: "Omar · Logos", subtitle: "Which pen?\nSoft?", waiting: true }] });
    const item = `course-questions/items/${q.id}`;
    const page = await get(item);
    expect(textsOf(page)).toEqual(expect.arrayContaining(["Which pen?\nSoft?", "Any pen", "Lines", "+201001234567"]));
    expect((await act(item, "answer", { text: " " })).body.errors.text).toBe("Write your answer.");
    const answered = (await act(item, "answer", { text: "A soft one" })).body;
    expect(answered).toMatchObject({ message: "Your answer is in the app. The student was told.", item: { status: { label: "Answered" } } });
    expect(answered.item.children).toEqual([{ collection: "question-answers", label: "Hide or delete answers", count: 2, icon: expect.any(String) }]);
    expect((await act(item, "pin")).body.item.actions.map((x: { id: string }) => x.id)).toEqual(["answer", "unpin", "hide"]);
    expect((await act(item, "hide")).body.item.status.label).toBe("Hidden from others");
    expect(await world.store.getCourseQuestion(phone.app.id, q.id)).toMatchObject({ pinned: true, hidden: true, status: "answered" });
    expect((await get("course-questions", { filter: "hidden" })).total).toBe(1);

    const parent = String(q.id);
    const answers = (await get("question-answers", { parent })).items;
    expect(answers).toHaveLength(2);
    await act(`question-answers/items/${a.id}`, "hide", {}, parent);
    expect((await world.store.listCourseAnswers(phone.app.id, q.id))[0]).toMatchObject({ hidden: true });
    // The business's own can't be hidden, only deleted.
    const own = answers.find((x: { id: string }) => x.id !== String(a.id)).id;
    expect((await get(`question-answers/items/${own}`, { parent })).actions).toEqual([]);
    expect((await remove(`question-answers/items/${own}`, parent)).status).toBe(204);
    expect(await world.store.listCourseAnswers(phone.app.id, q.id)).toHaveLength(1);
    expect((await remove(item)).status).toBe(204);
    expect((await phone.call("GET", `${at}/${item}`)).status).toBe(404);
  });

  it("replies to a review, takes the reply away, hides it and shows it again", async () => {
    await start(COURSES);
    await withCourses([COURSE]);
    const omar = await student();
    const r = await world.store.saveCourseReview({ appId: phone.app.id, courseId: 1, userId: omar.id, rating: 4, text: "Clear and short", now: NOW });
    const item = `course-reviews/items/${r.id}`;
    expect((await get("course-reviews", { filter: "unreplied" })).items[0]).toMatchObject({ title: "Omar ★★★★☆", subtitle: "Clear and short" });
    expect((await act(item, "reply", { text: "Thank you" })).body.item.actions.map((x: { id: string }) => x.id)).toEqual(["reply", "remove-reply", "hide"]);
    expect(textsOf(await get(item))).toEqual(expect.arrayContaining(["Clear and short", "Thank you", "Omar"]));
    await act(item, "remove-reply");
    await act(item, "hide");
    expect(await world.store.getCourseReview(phone.app.id, r.id)).toMatchObject({ replyText: null, hidden: true });
    await act(item, "show");
    expect((await get("courses/items/1")).sections.flatMap((s: { facts: { value: string }[] }) => s.facts.map((f) => f.value))).toContain("4 out of 5 from 1 review");
  });
});

describe("315 an academy with many teachers from the phone", () => {
  const TEACHERS = { ...COURSES, vertical: "instructors" };

  it("adds a teacher with a photo, changes, suspends and deletes them", async () => {
    await start(TEACHERS);
    expect((await menu()).map((i) => i.id)).toEqual(expect.arrayContaining(["teachers", "teacher-statements", "courses-to-review", "teacher-applications", "teacher-applications-on"]));
    const refused = await phone.save("teachers", { name: "", share: "120" });
    expect(refused.body.errors).toMatchObject({ name: "Enter the teacher's name.", phone: "Enter the mobile number the teacher signs in with.", share: expect.any(String) });
    const id = (await phone.save("teachers", { name: "Sara", phone: "+201001234567", bio: "Ten years", subjects: "Arabic, Grammar", share: "70" }, { pictures: { photo: { added: [await phone.picture()] } } })).body.id;
    await world.store.updateTeacher(phone.app.id, Number(id), { email: "sara@school.test" }, NOW);
    await withCourses([{ ...COURSE, teacherId: Number(id) }]);
    const page = await get(`teachers/items/${id}`);
    expect(page.image_urls).toHaveLength(1);
    expect(textsOf(page)).toEqual(expect.arrayContaining(["Ten years", "Arabic, Grammar", "70%", "Logos", "sara@school.test"]));
    await phone.save("teachers", { share: "65.5", featured: "on" }, { item: id });
    // What the form doesn't have (the email of someone who signs in by phone) stays.
    expect(await world.store.getTeacher(phone.app.id, Number(id))).toMatchObject({ shareBp: 6550, featured: true, email: "sara@school.test", phone: "+201001234567", photoAssetId: expect.any(String), subjects: ["Arabic", "Grammar"] });
    expect((await act(`teachers/items/${id}`, "suspend")).body.item.status.label).toBe("Suspended");
    expect((await act(`teachers/items/${id}`, "allow")).body.item.status.label).toBe("Teaching");
    await phone.save("teachers", {}, { item: id, pictures: { photo: { kept: [] } } });
    expect((await world.store.getTeacher(phone.app.id, Number(id)))!.photoAssetId).toBeNull();
    expect((await remove(`teachers/items/${id}`)).status).toBe(204);
    expect((await setupOf()).courses[0]).toMatchObject({ teacherId: null, instructorName: "Sara" });
  });

  it("approves or declines who applied, and turns applications on", async () => {
    await start(TEACHERS);
    const apply = (name: string, n: number) => world.store.createTeacher({ appId: phone.app.id, name, phone: `+20100123456${n}`, email: null, userId: null, photoAssetId: null, bio: "I teach", subjects: ["Maths"], status: "applied", shareBp: 0, featured: false }, NOW);
    const ids = [await apply("Sara", 1), await apply("Ali", 2)].map((r) => String((r as { teacher: { id: number } }).teacher.id));
    const list = await get("teacher-applications");
    expect(list.items).toHaveLength(2);
    expect(list.items[0]).toMatchObject({ waiting: true });
    expect((await act(`teacher-applications/items/${ids[0]}`, "approve", { share: "" })).body.errors.share).toContain("0 to 100%");
    expect((await act(`teacher-applications/items/${ids[0]}`, "approve", { share: "60" })).body).toEqual({ message: "Approved. They see the Teacher tab next time they open the app.", item: null });
    await act(`teacher-applications/items/${ids[1]}`, "decline", { note: "Not now" });
    expect(await world.store.getTeacher(phone.app.id, Number(ids[0]))).toMatchObject({ status: "active", shareBp: 6000 });
    expect(await world.store.getTeacher(phone.app.id, Number(ids[1]))).toMatchObject({ status: "declined", note: "Not now" });
    await phone.call("PUT", `${at}/teacher-applications-on`, { body: { values: { on: "on" } } });
    expect((await setupOf()).teachersApply).toBe(true);
    await phone.call("PUT", `${at}/teacher-applications-on`, { body: { values: { on: "" } } });
    expect((await setupOf()).teachersApply).toBe(false);
  });

  it("publishes a teacher's course or sends it back, gives a course to a teacher, and says what each is owed", async () => {
    await start(TEACHERS);
    const id = Number((await phone.save("teachers", { name: "Sara", phone: "+201001234567", share: "70" })).body.id);
    await withCourses([{ ...COURSE, teacherId: id, teacherStage: "in_review", active: false }, { ...COURSE, id: 9, title: "Posters", topics: [] }]);
    expect((await get("courses-to-review")).items).toMatchObject([{ title: "Logos", waiting: true }]);
    const item = "courses-to-review/items/1";
    expect((await get(item)).children.map((x: { collection: string }) => x.collection)).toContain("course-sections");
    expect((await act(item, "send-back", { note: "" })).body.errors.note).toBe("Say what the teacher should change.");
    expect((await act(item, "send-back", { note: "Add a quiz" })).body.item.status.label).toBe("Sent back");
    expect(textsOf(await get("courses/items/1"))).toContain("Add a quiz");
    await withCourses([{ ...COURSE, teacherId: id, teacherStage: "in_review", active: false }, { ...COURSE, id: 9, title: "Posters", topics: [] }]);
    expect((await act("courses/items/1", "publish")).body.message).toBe("Published. Students see it in the app now.");
    await act("courses/items/9", "teacher", { teacherId: String(id) });
    expect((await setupOf()).courses.map((c) => [c.active, c.teacherId, c.teacherStage ?? null])).toEqual([[true, id, null], [true, id, null]]);

    const order = { appId: phone.app.id, statuses: undefined, paidAt: NOW, totalCents: 10_000, refundedCents: 0, lines: [{ productId: 1, title: "Logos", unitCents: 10_000, quantity: 1 }] };
    vi.spyOn(world.store, "listCatalogOrders").mockResolvedValue({ items: [order], total: 1 } as never);
    const month = (await get("teacher-statements")).items;
    expect(month.map((r: { title: string }) => r.title)).toEqual(["Total", "Sara"]);
    expect(textsOf(await get(`teacher-statements/items/${month[1].id}`))).toEqual(expect.arrayContaining(["₺70.00", "₺30.00", "70%", "Logos"]));
    expect(textsOf(await get(`teacher-statements/items/${month[0].id}`))).toEqual(expect.arrayContaining(["₺100.00", "Sara"]));
    const older = (await phone.call("GET", `${at}/teacher-statements`)).body.filters.at(-1).value;
    expect((await get("teacher-statements", { filter: older })).items).toEqual([]);
    expect((await phone.call("GET", `${at}/teacher-statements/items/nope.total`)).status).toBe(404);
  });
});

describe("315 articles from the phone", () => {
  const NEWS = { appType: "news", connector: { kind: "articles" } };
  const HTML = '<h2>The start</h2><p>First &amp; <strong>bold</strong>.<br>Next line</p><ul><li>One</li><li>Two</li></ul><img src="https://pics.test/a.jpg"><iframe src="https://www.youtube.com/embed/abc"></iframe>';

  it("reads a body whole as text, with its pictures and videos", () => {
    expect(readable(HTML)).toEqual({ text: "The start\n\nFirst & bold.\nNext line\n\n• One\n• Two", images: ["https://pics.test/a.jpg"], videos: ["https://www.youtube.com/embed/abc"] });
    expect(readable("One.\n\nTwo\nthree.").text).toBe("One.\n\nTwo\nthree.");
  });

  it("writes a draft with a picture and sections, edits it without touching its formatting, publishes it as breaking news", async () => {
    await start(NEWS);
    expect((await menu()).map((i) => i.id)).toEqual(expect.arrayContaining(["articles", "article-sections", "article-settings"]));
    const sport = (await phone.save("article-sections", { name: "Sport" })).body.id;
    const city = (await phone.save("article-sections", { name: "City" })).body.id;
    const refused = await phone.save("articles", { title: "" });
    expect(refused.body.errors).toMatchObject({ title: "Enter a title.", body: "Write the article." });
    const id = (await phone.save("articles", { title: "The match", body: HTML, author: "Lina", [`categories_${sport}`]: "on" }, { pictures: { image: { added: [await phone.picture()] } } })).body.id;
    const saved = async () => (await world.store.getArticle(phone.app.id, Number(id)))!;
    expect(await saved()).toMatchObject({ status: "draft", body: HTML, author: "Lina", categoryIds: [Number(sport)], imageAssetId: expect.any(String), publishedAt: null });
    const page = await get(`articles/items/${id}`);
    expect(page.image_urls).toHaveLength(2);
    expect(page.link).toBeNull();
    expect(textsOf(page)).toEqual(expect.arrayContaining(["The start\n\nFirst & bold.\nNext line\n\n• One\n• Two", "https://www.youtube.com/embed/abc", "Sport", "Lina"]));

    // Its own HTML comes back in the form, and goes as it was.
    expect((await get("articles/form", { item: id })).values.body).toBe(HTML);
    await phone.save("articles", { title: "The final", [`categories_${city}`]: "on" }, { item: id });
    expect(await saved()).toMatchObject({ title: "The final", body: HTML, status: "draft", categoryIds: [Number(sport), Number(city)], imageAssetId: expect.any(String) });

    const published = await act(`articles/items/${id}`, "publish", { breaking: "on" });
    expect(published.body.message).toContain("Published. The breaking news was sent to");
    expect(published.body.item).toMatchObject({ status: { label: "Published" }, link: `https://yallapp.test/a/${phone.app.id}/article/${id}` });
    expect((await get("articles/form", { item: id })).fields.map((f: { name: string }) => f.name)).not.toContain("intent");
    expect((await act(`articles/items/${id}`, "top")).body.item.actions.map((x: { id: string }) => x.id)).toEqual(["unpublish", "untop"]);
    expect((await act(`articles/items/${id}`, "unpublish")).body.item.status.label).toBe("Draft");
    // Straight to the app, from the form.
    const now = (await phone.save("articles", { title: "Now", body: "Text", intent: "publish" })).body.id;
    expect(await world.store.getArticle(phone.app.id, Number(now))).toMatchObject({ status: "published" });
    expect((await get("articles", { filter: "published" })).items.map((i: { title: string }) => i.title)).toEqual(["Now"]);

    await phone.call("POST", `${at}/article-sections/items/${city}/move`, { body: { step: "up" } });
    await phone.save("article-sections", { name: "Town" }, { item: city });
    expect((await get("article-sections")).items.map((i: { title: string }) => i.title)).toEqual(["Town", "Sport"]);
    await remove(`article-sections/items/${sport}`);
    expect((await saved()).categoryIds).toEqual([Number(city)]);
    await phone.call("PUT", `${at}/article-settings`, { body: { values: { showAuthor: "", showDates: "on" } } });
    expect(await world.store.getNewsSettings(phone.app.id)).toMatchObject({ showAuthor: false, showDates: true });
    expect((await remove(`articles/items/${id}`)).status).toBe(204);
    expect((await phone.call("GET", `${at}/articles/items/${id}`)).status).toBe(404);
  });

  it("are a WordPress app's too, without breaking news", async () => {
    await start({ appType: "lms", backend: "wordpress", siteUrl: "https://school.test/site" });
    const ids = (await menu()).map((i) => i.id);
    expect(ids).toEqual(expect.arrayContaining(["articles", "course-downloads"]));
    expect(ids).not.toContain("courses");
    expect((await get("articles/form")).fields.map((f: { name: string }) => f.name)).not.toContain("breaking");
    const id = (await phone.save("articles", { title: "News", body: "Text", intent: "publish" })).body.id;
    expect((await get(`articles/items/${id}`)).link).toBe(`https://school.test/site/a/article/y-${id}`);
    expect((await get("course-downloads/form")).fields[0].options.map((o: { value: string }) => o.value)).toEqual(["on", "off", "plugin"]);
  });

  it("says where the breaking news went in Arabic and Turkish", async () => {
    const { knownTranslator } = await import("@/i18n/dashboard");
    for (const status of ["sent to 3 phones", "sent to your readers' inboxes", "not sent: you've sent many notifications in a short time. Try again in an hour"])
      for (const lang of ["ar", "tr"] as const) expect(knownTranslator(lang)(breakingMessage(status))).not.toBe(breakingMessage(status));
  });
});

describe("315 the pages of learning and news in Arabic and Turkish", () => {
  it("have no missing word, and no English one", async () => {
    for (const language of ["ar", "tr"] as const) {
      await start({ ...COURSES, vertical: "instructors" }, language);
      const t = (await world.store.createTeacher({ appId: phone.app.id, name: "سارة", phone: "+201001234569", email: null, userId: null, photoAssetId: null, bio: "نص", subjects: ["نص"], status: "active", shareBp: 5000, featured: true }, NOW)) as { teacher: { id: number } };
      const omar = await student("عمر");
      await withCourses(
        [{ ...COURSE, title: "دورة", description: "نص", teacherId: t.teacher.id, certificate: true, accessDays: 30, cohorts: [{ id: 20, name: "دفعة", startsAt: NOW.toISOString() }], questionBank: [{ id: 1001, text: "سؤال", type: "short_answer", options: [], accepted: ["نص"] }], topics: [{ id: 2, title: "قسم", lessons: [{ id: 3, title: "درس", videoUrl: null, text: "نص", durationMinutes: 5, preview: true }], quizzes: [{ id: 4, title: "اختبار", passPercent: 50, attemptsAllowed: null, timeLimitMinutes: null, questions: [{ id: 1, text: "سؤال", type: "short_answer", options: [], accepted: ["نص"] }] }], assignments: [{ id: 5, title: "واجب", instructions: "نص", dueDays: 3, maxPoints: 10, passPoints: null }], live: [{ id: 6, title: "حصة", startsAt: NOW.toISOString(), durationMinutes: 30, meetingUrl: "https://meet.test/x", notes: "نص" }] }] }],
        { gamification: true, categories: [{ id: 30, name: "تصنيف" }], bundles: [{ id: 31, title: "باقة", description: "نص", imageAssetId: null, courseIds: [1], priceCents: 100, active: true, createdAt: NOW.toISOString() }], paths: [{ id: 32, title: "مسار", description: "نص", courseIds: [1], inOrder: true, active: true }] },
      );
      await world.store.enrollInCourse({ appId: phone.app.id, userId: omar.id, courseId: 1, source: "manual", enrolledAt: NOW, cohortId: 20 });
      const handed = await world.store.saveAssignmentSubmission({ appId: phone.app.id, userId: omar.id, courseId: 1, assignmentId: 5, text: "نص", file: null, status: "submitted", score: null, feedback: null, submittedAt: NOW, gradedAt: null, gradedBy: null });
      const q = await world.store.createCourseQuestion({ appId: phone.app.id, courseId: 1, userId: omar.id, text: "نص", status: "open", createdAt: NOW, updatedAt: NOW });
      const r = await world.store.saveCourseReview({ appId: phone.app.id, courseId: 1, userId: omar.id, rating: 4, text: "نص", now: NOW });
      const pages: [string, string | null, string | null][] = [
        ["courses", null, "1"], ["course-sections", "1", "2"], ["section-items", "2", "3"], ["section-items", "2", "4"], ["section-items", "2", "5"], ["section-items", "2", "6"], ["course-bank", "1", "1001"],
        ["course-students", "1", String(omar.id)], ["course-leaderboard", "1", String(omar.id)], ["course-cohorts", "1", "20"], ["course-submissions", "1", String(handed.id)], ["assignments-handed-in", null, String(handed.id)], ["course-report", "1", "glance"], ["course-report", "1", "quizzes"],
        ["course-categories", null, "30"], ["course-bundles", null, "31"], ["learning-paths", null, "32"], ["teachers", null, String(t.teacher.id)], ["teacher-statements", null, null], ["course-questions", null, String(q.id)], ["course-reviews", null, String(r.id)], ["courses-to-review", null, "1"], ["teacher-applications", null, null], ["course-coupons", null, null],
      ];
      for (const [id, parent, item] of pages) {
        const query: Record<string, string> = parent ? { parent } : {};
        const list = await get(id, query);
        expect(list.items, id).toBeDefined();
        const page = item ? await get(`${id}/items/${item}`, query) : null;
        if (item) expect(page.title, `${id} ${item}`).toBeTruthy();
        expect(missing([list, page]), id).toEqual([]);
        if (language !== "ar" || !page) continue;
        const words = [list.label, list.empty, ...list.filters.map((f: { label: string }) => f.label), ...page.sections.flatMap((s: { title: string | null; facts: { label: string }[] }) => [s.title, ...s.facts.map((f) => f.label)]), ...page.actions.map((a: { label: string }) => a.label), ...page.children.map((x: { label: string }) => x.label), page.status?.label];
        for (const w of words.filter((x) => x && /[A-Za-z]{2}/.test(x) && !/[\u0600-\u06ff]/.test(x))) expect(w, id).toBe("");
      }
      for (const i of (await menu()).filter((x) => (x.can_add || x.single) && x.id !== "stories")) expect(missing(await get(`${i.id}/form`)), i.id).toEqual([]);
    }
  });
});
