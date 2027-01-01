import { openedFile, phoneWith, textsOf, uploadedFile, world, type Phone } from "./owner-content-kit";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { openFile, openLink } from "@/lib/owner/content/collections/learn-kit";
import type { Course, CourseSetup } from "@/lib/data/types";
import { NOW } from "./helpers";

/** 315 An academy in Yallapp Business: its courses with all that is in them, students, grades, bundles, paths and settings. */

const ACADEMY = { appType: "lms", connector: { kind: "courses" } } as const;
let phone: Phone;
let at: string;
const start = async (language: "en" | "ar" | "tr" = "en") => {
  phone = await phoneWith(ACADEMY as never, language);
  at = `apps/${phone.app.id}/content`;
};
beforeEach(() => start());

const setup = async (): Promise<CourseSetup> => (await world.store.getAppById(phone.app.id))!.courseSetup!;
const get = async (path: string, query: Record<string, string> = {}) => (await phone.call("GET", `${at}/${path}`, { query })).body;
const act = (path: string, action: string, values: Record<string, string> = {}, parent?: string) => phone.call("POST", `${at}/${path}/actions/${action}`, { body: { values, ...(parent ? { parent } : {}) } });
const remove = (path: string, parent?: string) => phone.call("DELETE", `${at}/${path}`, { query: parent ? { parent } : {} });
const newCourse = async (title: string, more: Record<string, unknown> = {}) => String((await phone.save("courses", { title, ...more })).body.id);
const newSection = async (course: string, title = "Start") => String((await phone.save("course-sections", { title }, { parent: course })).body.id);
const settings = async (id: string, values: Record<string, string>) => phone.call("PUT", `${at}/${id}`, { body: { values: { ...(await get(`${id}/form`)).values, ...values } } });
const student = async (name: string, number: string) => (await world.store.createHostedUser({ appId: phone.app.id, phone: number, name, email: null, city: null, now: NOW }))!;
const course = async (id: string): Promise<Course> => (await setup()).courses.find((c) => String(c.id) === id)!;

describe("315 the academy's courses from the phone", () => {
  it("lists what the app has in the person's language, every form without a missing word", async () => {
    const ids = ["courses", "course-categories", "course-bundles", "learning-paths", "course-coupons", "assignments-handed-in", "course-questions", "course-reviews", "course-currency", "course-points", "course-downloads"];
    expect((await phone.call("GET", at)).body.items.map((i: { id: string }) => i.id).filter((id: string) => id !== "stories")).toEqual(ids);
    for (const language of ["ar", "tr"] as const) {
      await start(language);
      const menu = (await phone.call("GET", at)).body.items;
      if (language === "ar") for (const i of menu) expect(i.label).toMatch(/[\u0600-\u06ff]/);
      const c = await newCourse("دورة");
      const s = await newSection(c);
      await phone.save("section-items", { lesson_title: "درس", lesson_text: "نص" }, { parent: s });
      const forms = [...menu.filter((i: { can_add: boolean; single: boolean }) => i.can_add || i.single).map((i: { id: string }) => [i.id, {}]), ...["course-sections", "course-bank", "course-students", "course-cohorts"].map((x) => [x, { parent: c }]), ["section-items", { parent: s }]];
      for (const [id, query] of forms.filter(([id]) => id !== "stories")) {
        const form = await get(`${id}/form`, query);
        expect(form.fields?.length, id).toBeGreaterThan(0);
        const texts = textsOf(form);
        expect(texts.filter((x) => /^[a-z][A-Za-z]*\.[a-zA-Z_]+$/.test(x)), id).toEqual([]);
        if (language === "ar") for (const f of form.fields) for (const label of [f.label, ...(f.fields ?? []).map((x: { label: string }) => x.label), ...(f.section ? [f.section] : [])]) if (label !== "دورة") expect(label, `${id} ${f.name}`).toMatch(/[\u0600-\u06ff]/);
      }
    }
  });

  it("adds a course with its cover, shows it in full, changes it without losing a thing, deletes it", async () => {
    await phone.save("course-categories", { name: "Design" });
    const first = await newCourse("Basics");
    const category = (await setup()).categories[0]!.id;
    const cover = await phone.picture();
    const made = await phone.save(
      "courses",
      { title: "Logo design", description: "Draw logos.\nTwo lines.", price: "450", instructor: "Sara", level: "Beginner", certificate: "on", certificateSigner: "Dr. Adel", accessDays: "90", sequential: "on", completeWhen: "quizzes", minFinalScore: "60", [`categoryIds_${category}`]: "on", [`prerequisiteIds_${first}`]: "on" },
      { pictures: { image: { added: [cover] } } },
    );
    expect(made.status).toBe(201);
    const id = made.body.id;
    const saved = await course(id);
    expect(saved).toMatchObject({ title: "Logo design", priceCents: 45_000, certificate: true, accessDays: 90, sequential: true, completeWhen: "quizzes", minFinalScore: 60, categoryIds: [category], prerequisites: [Number(first)], active: true, canRestart: true });
    expect(saved.imageAssetId).toBeTruthy();

    const page = await get(`courses/items/${id}`);
    expect(page).toMatchObject({ title: "Logo design", can_edit: true, can_delete: true, status: { label: "Published" }, link: `https://yallapp.test/a/${phone.app.id}/course/${id}` });
    expect(page.image_urls).toHaveLength(1);
    expect(textsOf(page)).toEqual(expect.arrayContaining(["Draw logos.\nTwo lines.", "Sara", "Beginner", "Design", "Dr. Adel", "Basics", "90", "60", "Every lesson, and pass every quiz"]));
    expect(page.children.map((x: { collection: string }) => x.collection)).toEqual(["course-sections", "course-students", "course-submissions", "course-report", "course-cohorts", "course-bank"]);

    // A lesson and a cohort stay when the course's own form is saved; the cover goes when it was taken away.
    const s = await newSection(id);
    await phone.save("section-items", { kind: "lesson", lesson_title: "Hello", lesson_text: "Hi" }, { parent: s });
    expect((await phone.save("courses", { title: "Logo design 2", restart: "", active: "" }, { item: id, pictures: { image: { kept: [] } } })).body.message).toBe("Saved “Logo design 2”.");
    expect(await course(id)).toMatchObject({ title: "Logo design 2", description: "Draw logos.\nTwo lines.", imageAssetId: null, active: false, canRestart: false, prerequisites: [Number(first)], topics: [{ title: "Start", lessons: [{ title: "Hello" }] }] });

    const list = (query = {}) => get("courses", query).then((r) => r.items.map((i: { title: string }) => i.title));
    expect(await list({ filter: "other" })).toEqual(["Logo design 2"]);
    expect(await list({ filter: `category_${category}` })).toEqual(["Logo design 2"]);
    expect(await list({ q: "basic" })).toEqual(["Basics"]);

    const refused = await phone.save("courses", { title: "", price: "much" });
    expect(refused.body.errors).toMatchObject({ title: "Enter a title of up to 120 characters.", price: "Enter a price, like 450, or leave it empty for a free course." });
    // A course can't wait for one that waits for it.
    expect((await phone.save("courses", { [`prerequisiteIds_${id}`]: "on" }, { item: first })).body.errors).toEqual({ prerequisites: "A course you chose needs this course first." });
    expect((await remove(`courses/items/${id}`)).status).toBe(204);
    expect((await phone.call("GET", `${at}/courses/items/${id}`)).status).toBe(404);
  });

  it("fills a section with a lesson, a quiz, an assignment and a live class, in the owner's order", async () => {
    const c = await newCourse("Logos");
    const s = await newSection(c, "One");
    // A quiz comes after a lesson.
    expect((await get("section-items/form", { parent: s })).fields[0].options.map((o: { value: string }) => o.value)).toEqual(["lesson", "assignment", "live"]);
    const add = (kind: string, values: Record<string, string>, rows: Record<string, unknown[]> = {}) => phone.save("section-items", { kind, ...Object.fromEntries(Object.entries(values).map(([n, v]) => [`${kind}_${n}`, v])) }, { parent: s, rows: Object.fromEntries(Object.entries(rows).map(([n, v]) => [`${kind}_${n}`, v])) });
    const refused = await add("lesson", { title: "" });
    expect(refused.status).toBe(400);
    expect(refused.body.errors).toMatchObject({ lesson_title: "Enter a title of up to 120 characters.", lesson_text: "Add a video address or some text." });

    const lesson = (await add("lesson", { title: "Lines", videoUrl: "https://www.youtube.com/watch?v=abc", text: "First\n\nSecond", duration: "12", dripDays: "3", preview: "on" }, { attachments: [{ name: "Sheet", url: "https://files.test/sheet.pdf" }] })).body.id;
    const questions = [
      { question: "The largest planet?", answers: "- Mars\n* Jupiter" },
      { question: "The capital of France?", answers: "= Paris" },
    ];
    const quiz = (await add("quiz", { title: "Check", passPercent: "80", timeLimit: "10", showAnswers: "on", exam: "on", closesOn: "2027-06-01", closesTime: "18:00" }, { questions })).body.id;
    const task = (await add("assignment", { title: "Draw one", instructions: "Draw it.", dueDays: "7", attemptsAllowed: "2" }, { rubric: [{ criterion: "Shape", levels: "Good | 10\nWeak | 3" }] })).body.id;
    const live = (await add("live", { title: "Meet", date: "2027-05-01", time: "19:00", duration: "45", meetingUrl: "https://meet.test/x", notes: "Bring a pen" })).body.id;

    const topic = (await course(c)).topics[0]!;
    expect(topic.lessons[0]).toMatchObject({ title: "Lines", text: "First\n\nSecond", durationMinutes: 12, dripDays: 3, preview: true, attachments: [{ name: "Sheet", url: "https://files.test/sheet.pdf" }] });
    expect(topic.quizzes![0]).toMatchObject({ passPercent: 80, timeLimitMinutes: 10, showAnswers: true, shuffle: false, exam: { closesAt: expect.any(String) }, questions: [{ type: "single_choice", options: [{ text: "Mars", correct: false }, { text: "Jupiter", correct: true }] }, { type: "short_answer", accepted: ["Paris"] }] });
    expect(topic.assignments![0]).toMatchObject({ maxPoints: 10, attemptsAllowed: 2, rubric: [{ title: "Shape", levels: [{ label: "Good", points: 10 }, { label: "Weak", points: 3 }] }] });
    expect(topic.live![0]).toMatchObject({ meetingUrl: "https://meet.test/x", durationMinutes: 45 });

    const seen = async (id: string) => textsOf(await get(`section-items/items/${id}`, { parent: s }));
    expect(await seen(lesson)).toEqual(expect.arrayContaining(["First\n\nSecond", "https://www.youtube.com/watch?v=abc", "Sheet", "https://files.test/sheet.pdf", "12"]));
    expect(await seen(quiz)).toEqual(expect.arrayContaining(["The largest planet?", "– Mars\n✓ Jupiter", "✓ Paris", "80"]));
    expect(await seen(task)).toEqual(expect.arrayContaining(["Draw it.", "Shape", "Good · 10\nWeak · 3"]));
    expect(await seen(live)).toEqual(expect.arrayContaining(["https://meet.test/x", "Bring a pen", "45"]));

    // Each saved again as it is keeps every part of it; then one thing changed.
    const before = structuredClone(topic);
    for (const id of [lesson, quiz, task, live]) expect((await phone.save("section-items", {}, { item: id, parent: s })).status).toBe(200);
    expect((await course(c)).topics[0]).toEqual(before);
    const form = await get("section-items/form", { item: quiz, parent: s });
    expect(form.rows.questions).toEqual(questions);
    await phone.save("section-items", { title: "Check 2", exam: "" }, { item: quiz, parent: s });
    expect((await course(c)).topics[0]!.quizzes![0]).toMatchObject({ title: "Check 2", questions: before.quizzes![0]!.questions });
    expect((await course(c)).topics[0]!.quizzes![0]!.exam).toBeUndefined();
    expect((await phone.save("section-items", {}, { item: quiz, parent: s, rows: { questions: [{ question: "Alone?", answers: "- one" }] } })).body.errors.questions).toContain("needs at least two answers");

    const order = () => get("section-items", { parent: s }).then((r) => r.items.map((i: { id: string }) => i.id));
    expect((await phone.call("POST", `${at}/section-items/items/${live}/move`, { body: { step: "up", parent: s } })).status).toBe(204);
    expect(await order()).toEqual([lesson, quiz, live, task]);
    expect((await remove(`section-items/items/${quiz}`, s)).status).toBe(204);
    expect(await order()).toEqual([lesson, live, task]);
    // In the course's own page, whole.
    expect(textsOf(await get(`courses/items/${c}`))).toEqual(expect.arrayContaining(["One", "Lines", "Draw one", "Meet"]));
  });

  it("chooses a lesson's video and files from the Media library", async () => {
    const file = { appId: phone.app.id, sizeBytes: 9, status: "ready", public: false, source: "library", createdAt: NOW, updatedAt: NOW } as const;
    const [video, pdf] = ["11111111-1111-4111-8111-111111111111", "22222222-2222-4222-8222-222222222222"];
    await world.store.createMediaFile({ ...file, id: video, name: "intro.mp4", kind: "video", contentType: "video/mp4", storageKey: `${phone.app.id}/${video}.mp4` } as never);
    await world.store.createMediaFile({ ...file, id: pdf, name: "notes.pdf", kind: "pdf", contentType: "application/pdf", storageKey: `${phone.app.id}/${pdf}.pdf` } as never);
    const s = await newSection(await newCourse("Logos"));
    const form = await get("section-items/form", { parent: s });
    const link = form.fields.find((f: { name: string }) => f.name === "lesson_video").options.find((o: { label: string }) => o.label === "intro.mp4").value;
    const sheet = form.fields.find((f: { name: string }) => f.name === "lesson_attachments").fields.find((f: { name: string }) => f.name === "file").options[1].value;
    const id = (await phone.save("section-items", { lesson_title: "Intro", lesson_video: link }, { parent: s, rows: { lesson_attachments: [{ name: "Notes", file: sheet }] } })).body.id;
    expect((await setup()).courses[0]!.topics[0]!.lessons[0]).toMatchObject({ videoUrl: link, attachments: [{ name: "Notes", url: sheet }] });
    const again = await get("section-items/form", { item: id, parent: s });
    expect(again.values).toMatchObject({ video: link, videoUrl: "" });
    expect(again.rows.attachments).toEqual([{ name: "Notes", url: "", file: sheet }]);
  });

  it("opens a private file (a student's PDF, a lesson's video) by a signed link, a public one by its own", async () => {
    const id = "22222222-2222-4222-8222-222222222222";
    const link = vi.fn(() => ({ url: "https://media.test/signed", expiresAt: NOW }));
    const file = { id, kind: "pdf", status: "ready", public: false, storageKey: `x/${id}.pdf` };
    const c = { app: phone.app, store: { getMediaFile: async () => file }, owner: { deps: { media: { link } } } } as never;
    expect(await openFile(c, id)).toBe("https://media.test/signed");
    file.public = true;
    expect(await openFile(c, id)).toContain(`/m/${id}`);
    expect(await openLink(c, "https://files.test/a.pdf")).toBe("https://files.test/a.pdf");
  });

  it("brings courses in from a file, checked first, and takes the samples out at once", async () => {
    const check = async (table: string) => phone.call("POST", `${at}/courses-import/actions/check`, { body: { values: { link: "", table } } });
    expect((await phone.call("GET", at, { query: { v: "2" } })).body.items.map((i: { id: string }) => i.id)).toContain("courses-import");
    expect((await check("title,price\nDrawing,50")).body.shows[0].text).toBe("Rows that can be imported: 1 of 1.");
    const done = await settings("courses-import", { file: await uploadedFile(phone, "courses.csv", "title,price\nDrawing,50\nPainting,70") });
    expect(done.body.message).toMatch(/^Imported: 2 added/);
    expect((await setup()).courses.map((x) => x.title)).toEqual(expect.arrayContaining(["Drawing", "Painting"]));
    expect((await get("courses")).head ?? []).toEqual([]);
    const app = (await world.store.getAppById(phone.app.id))!;
    await world.store.updateApp(app.id, { courseSetup: { ...app.courseSetup!, courses: app.courseSetup!.courses.map((x) => (x.title === "Painting" ? { ...x, sample: true } : x)) } } as never, NOW);
    const [note] = (await get("courses")).head;
    expect(note).toMatchObject({ tone: "info", actions: [{ id: "samples_out", tone: "danger" }] });
    expect((await act("courses", "samples_out")).status).toBe(200);
    expect((await setup()).courses.map((x) => x.title)).toEqual(["Drawing"]);
  });

  it("renames, orders and deletes sections, and keeps the question bank", async () => {
    const c = await newCourse("Logos");
    const [a, b] = [await newSection(c, "One"), await newSection(c, "Two")];
    await phone.save("course-sections", { title: "First" }, { item: a, parent: c });
    expect((await phone.save("course-sections", { title: "" }, { parent: c })).body.errors.title).toBe("Enter a title of up to 120 characters.");
    await phone.call("POST", `${at}/course-sections/items/${b}/move`, { body: { step: "up", parent: c } });
    expect((await course(c)).topics.map((t) => t.title)).toEqual(["Two", "First"]);
    expect((await get(`course-sections/items/${a}`, { parent: c })).children).toEqual([{ collection: "section-items", label: "What is in the section", count: 0, icon: expect.any(String) }]);
    expect((await remove(`course-sections/items/${b}`, c)).status).toBe(204);
    expect((await course(c)).topics.map((t) => t.title)).toEqual(["First"]);

    const one = (await phone.save("course-bank", { question: "2 + 2?", answers: "* 4\n- 5" }, { parent: c })).body.id;
    await phone.save("course-bank", { question: "3 + 3?", answers: "= 6" }, { parent: c });
    await phone.save("course-bank", { question: "2 + 3?", answers: "* 5\n- 4" }, { item: one, parent: c });
    expect((await course(c)).questionBank).toMatchObject([{ text: "2 + 3?" }, { text: "3 + 3?", accepted: ["6"] }]);
    expect((await phone.save("course-bank", { question: "Alone?", answers: "* 1" }, { parent: c })).body.errors.answers).toContain("needs at least two answers");
    await remove(`course-bank/items/${one}`, c);
    expect((await course(c)).questionBank).toMatchObject([{ text: "3 + 3?" }]);
  });

  it("adds students, one or many, into a cohort, and shows how far each got", async () => {
    const c = await newCourse("Logos", { certificate: "on" });
    const s = await newSection(c);
    const lesson = (await phone.save("section-items", { lesson_title: "Lines", lesson_text: "Hi" }, { parent: s })).body.id;
    const cohort = (await phone.save("course-cohorts", { name: "October", startsOn: "2027-10-01" }, { parent: c })).body.id;
    await phone.save("course-cohorts", { name: "October group" }, { item: cohort, parent: c });
    expect((await course(c)).cohorts).toMatchObject([{ name: "October group" }]);
    expect((await phone.save("course-students", { phone: "12" }, { parent: c })).body.errors.phone).toBe("Enter the student's mobile number.");
    expect((await phone.save("course-students", { phone: "+201001234567" }, { parent: c })).body.errors.phone).toBe("No one with this number has signed in to your app yet.");
    const [omar, mona] = [await student("Omar", "+201001234567"), await student("Mona", "+201001234568")];
    expect((await phone.save("course-students", { phone: "+201001234567", cohortId: cohort }, { parent: c })).body).toEqual({ id: String(omar.id), message: "Omar can now open this course." });
    const many = await act(`courses/items/${c}`, "students", { phones: "+201001234567\n+201001234568\n+201001234569" });
    expect(many.body.message).toBe("Added 1, already enrolled 1. Not signed in to your app yet: +201001234569.");

    await world.store.saveLessonProgress({ appId: phone.app.id, userId: omar.id, courseId: Number(c), lessonId: Number(lesson), positionSeconds: 0, completedAt: NOW, updatedAt: NOW });
    const list = await get("course-students", { parent: c });
    expect(list.items.map((i: { title: string; status: { label: string } }) => [i.title, i.status.label])).toEqual([["Omar", "Finished"], ["Mona", "0%"]]);
    expect((await get("course-students", { parent: c, filter: `cohort_${cohort}` })).items).toHaveLength(1);
    const page = await get(`course-students/items/${omar.id}`, { parent: c });
    expect(page.link).toContain(`/a/${phone.app.id}/certificate/${omar.id}-${c}-`);
    expect(textsOf(page)).toEqual(expect.arrayContaining(["+201001234567", "100%", "October group", "Lines"]));
    await act(`course-students/items/${mona.id}`, "cohort", { cohortId: cohort }, c);
    expect((await world.store.listCourseEnrollments({ appId: phone.app.id, courseId: Number(c), userId: mona.id }))[0]!.cohortId).toBe(Number(cohort));
    expect(textsOf(await get(`course-cohorts/items/${cohort}`, { parent: c }))).toEqual(expect.arrayContaining(["Omar", "Mona"]));

    const glance = await get("course-report/items/glance", { parent: c });
    const sheet = await openedFile(phone, `courses/items/${c}/files/students`);
    expect(sheet.name).toBe("students-logos.csv");
    expect(sheet.text).toMatch(/Omar[\s\S]*Mona|Mona[\s\S]*Omar/);
    expect(textsOf(glance)).toEqual(expect.arrayContaining(["Finished", "50%"]));
    expect((await get("course-report", { parent: c })).items.map((i: { id: string }) => i.id)).toEqual(["glance", "lessons"]);
    await settings("course-points", { gamification: "on" });
    expect((await get(`courses/items/${c}`)).children.map((x: { collection: string }) => x.collection)).toContain("course-leaderboard");
    expect((await get("course-leaderboard", { parent: c })).items[0]).toMatchObject({ title: "1. Omar", subtitle: "10 points" });
    await remove(`course-cohorts/items/${cohort}`, c);
    expect((await course(c)).cohorts).toEqual([]);
  });

  it("grades what was handed in, with a score or a rubric, or sends it back", async () => {
    const c = await newCourse("Logos");
    const s = await newSection(c);
    const plain = (await phone.save("section-items", { kind: "assignment", assignment_title: "Draw one", assignment_instructions: "Draw it.", assignment_maxPoints: "20" }, { parent: s })).body.id;
    const withRubric = (await phone.save("section-items", { kind: "assignment", assignment_title: "Draw two", assignment_instructions: "Again." }, { parent: s, rows: { assignment_rubric: [{ criterion: "Shape", levels: "- Good | 10\n- Weak | 3" }] } })).body.id;
    const omar = await student("Omar", "+201001234567");
    await world.store.enrollInCourse({ appId: phone.app.id, userId: omar.id, courseId: Number(c), source: "manual", enrolledAt: NOW });
    const handIn = (assignmentId: string, text: string) => world.store.saveAssignmentSubmission({ appId: phone.app.id, userId: omar.id, courseId: Number(c), assignmentId: Number(assignmentId), text, file: null, status: "submitted", score: null, feedback: null, submittedAt: NOW, gradedAt: null, gradedBy: null });
    await handIn(plain, "My first logo");
    await handIn(withRubric, "My second");
    const list = await get("assignments-handed-in");
    expect(list.items).toHaveLength(2);
    expect(list.items[0]).toMatchObject({ waiting: true, status: { label: "To grade" }, subtitle: "Omar · Logos" });
    const of = (title: string) => list.items.find((i: { title: string }) => i.title === title).id;
    const page = await get(`assignments-handed-in/items/${of("Draw one")}`);
    expect(textsOf(page)).toEqual(expect.arrayContaining(["My first logo", "+201001234567", "Draw it."]));
    expect((await act(`assignments-handed-in/items/${of("Draw one")}`, "grade", { score: "25" })).body.errors.score).toBe("Enter a score from 0 to 20.");
    const graded = await act(`assignments-handed-in/items/${of("Draw one")}`, "grade", { score: "18", feedback: "Lovely" });
    expect(graded.body).toMatchObject({ message: "Graded. The student can see it in the app.", item: { status: { label: "18/20" } } });
    expect((await act(`course-submissions/items/${of("Draw two")}`, "grade", { "rubric-1": "2" }, c)).body.item.status.label).toBe("3/10");
    expect((await act(`course-submissions/items/${of("Draw two")}`, "return", { feedback: "" }, c)).body.errors.feedback).toBe("Tell the student what to change.");
    expect((await act(`course-submissions/items/${of("Draw two")}`, "return", { feedback: "Bigger" }, c)).body.item.status.label).toBe("Sent back");
    expect(await world.store.getAssignmentSubmission(phone.app.id, Number(of("Draw two")))).toMatchObject({ status: "returned", feedback: "Bigger" });
    expect(textsOf(await get(`course-students/items/${omar.id}`, { parent: c }))).toEqual(expect.arrayContaining(["18/20", "Sent back"]));
  });

  it("keeps each entry to its own app and course", async () => {
    const [a, b] = [await newCourse("A one"), await newCourse("B one")];
    const s = await newSection(a);
    expect((await phone.call("GET", `${at}/course-sections/items/${s}`, { query: { parent: b } })).status).toBe(404);
    expect((await phone.call("GET", `${at}/course-sections`, { query: { parent: "999" } })).status).toBe(404);
    expect((await phone.call("GET", `${at}/course-sections`)).status).toBe(404);
    const first = phone;
    const kept = world.store;
    const path = `apps/${phone.app.id}/content/courses/items/${a}`;
    const other = { ...first.app, id: "33333333-3333-4333-8333-333333333333", courseSetup: null };
    await kept.createApp(other as never);
    expect((await first.call("GET", path)).status).toBe(200);
    expect((await first.call("GET", path.replace(first.app.id, other.id))).status).toBe(404);
  });
});

describe("315 the academy's catalog and settings from the phone", () => {
  it("adds, renames, orders and deletes categories", async () => {
    const [a, b] = [(await phone.save("course-categories", { name: "Design" })).body.id, (await phone.save("course-categories", { name: "Languages" })).body.id];
    await phone.save("course-categories", { name: "Drawing" }, { item: a });
    await phone.call("POST", `${at}/course-categories/items/${b}/move`, { body: { step: "up" } });
    expect((await setup()).categories.map((x) => x.name)).toEqual(["Languages", "Drawing"]);
    expect((await phone.save("course-categories", { name: "" })).body.errors.name).toBe("Enter a name of up to 60 characters.");
    await remove(`course-categories/items/${b}`);
    expect((await setup()).categories.map((x) => x.name)).toEqual(["Drawing"]);
  });

  it("sells courses together, and puts them on a path in the order given", async () => {
    const [a, b, c] = [await newCourse("Basics", { price: "100" }), await newCourse("Logos", { price: "200" }), await newCourse("Posters")];
    expect((await phone.save("course-bundles", { title: "All", price: "250", [`courseIds_${a}`]: "on" })).body.errors.courseIds).toBe("Choose at least two courses.");
    const picture = await phone.picture();
    const bundle = (await phone.save("course-bundles", { title: "All", description: "Both", price: "250", [`courseIds_${a}`]: "on", [`courseIds_${b}`]: "on" }, { pictures: { image: { added: [picture] } } })).body.id;
    const page = await get(`course-bundles/items/${bundle}`);
    expect(page.image_urls).toHaveLength(1);
    expect(textsOf(page)).toEqual(expect.arrayContaining(["Both", "Basics", "Logos"]));
    await phone.save("course-bundles", { active: "", [`courseIds_${c}`]: "on" }, { item: bundle });
    expect((await setup()).bundles![0]).toMatchObject({ title: "All", active: false, priceCents: 25_000, courseIds: [a, b, c].map(Number), imageAssetId: expect.any(String) });
    await remove(`course-bundles/items/${bundle}`);
    expect((await setup()).bundles).toEqual([]);

    const path = (await phone.save("learning-paths", { title: "Designer" }, { rows: { courseIds: [{ course: a, place: "2" }, { course: b, place: "1" }, { course: c, place: "" }] } })).body.id;
    expect((await setup()).paths![0]).toMatchObject({ title: "Designer", courseIds: [b, a, c].map(Number), inOrder: true, active: true });
    expect(textsOf(await get(`learning-paths/items/${path}`))).toEqual(expect.arrayContaining(["1. Logos", "2. Basics", "3. Posters"]));
    await phone.save("learning-paths", { inOrder: "" }, { item: path });
    expect((await setup()).paths![0]).toMatchObject({ courseIds: [b, a, c].map(Number), inOrder: false });
    expect((await phone.save("learning-paths", { title: "One" }, { rows: { courseIds: [{ course: a, place: "" }] } })).body.errors.courseIds).toBe("Choose 2 to 30 courses.");
    await remove(`learning-paths/items/${path}`);
    expect((await setup()).paths).toEqual([]);
  });

  it("makes coupons, changes them, turns them off and on", async () => {
    const id = (await phone.save("course-coupons", { code: "spring10", value: "10", maxUses: "5", public: "on" })).body.id;
    const one = async () => (await world.store.listCatalogCoupons(phone.app.id))[0]!;
    expect(await one()).toMatchObject({ code: "SPRING10", kind: "percent", value: 10, maxUses: 5, public: true });
    await phone.save("course-coupons", { kind: "amount", value: "50", endsOn: "2030-01-01" }, { item: id });
    expect(await one()).toMatchObject({ kind: "amount", value: 5000, maxUses: 5 });
    expect((await act(`course-coupons/items/${id}`, "off")).body.item.status.label).toBe("Off");
    expect((await act(`course-coupons/items/${id}`, "on")).body.item.status.label).toBe("Active");
    expect((await phone.save("course-coupons", { code: "x", value: "0" })).body.errors).toMatchObject({ value: "Enter a percentage from 1 to 100." });
    await remove(`course-coupons/items/${id}`);
    expect(await world.store.listCatalogCoupons(phone.app.id)).toEqual([]);
  });

  it("saves the currency, points and offline downloads, each alone", async () => {
    await newCourse("Basics", { price: "100" });
    expect((await settings("course-currency", { currency: "EGP" })).status).toBe(200);
    expect((await settings("course-points", { gamification: "on" })).body.message).toBe("Points and badges are on in your app.");
    expect(await setup()).toMatchObject({ currency: "EGP", gamification: true, courses: [{ title: "Basics" }] });
    expect((await settings("course-downloads", { downloads: "off" })).status).toBe(200);
    expect((await world.store.getAppById(phone.app.id))!.hostedSettings!.offlineDownloads).toBe(false);
    expect((await settings("course-currency", { currency: "nope" })).body.errors.currency).toBe("Choose a currency.");
  });
});
