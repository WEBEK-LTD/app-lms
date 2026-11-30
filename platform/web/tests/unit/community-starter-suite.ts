import { describe, expect, it, vi } from "vitest";
import { STARTER_COURSES, STARTER_QUESTIONS, STARTER_TUTORIALS } from "@/content/community-starter";
import type { CommunityDeps } from "@/lib/community/api/http";
import { api, joinWithEmail, makeYallappStaff, testCommunity } from "./community-support";

/**
 * Yallapp Community's starter content: an admin on Yallapp's team imports
 * the official questions with their answers, tutorials and free courses;
 * a second import changes nothing; members' own content is never touched;
 * a changed item updates its own record in place.
 */
type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const PER_LANG = 3;
const TOTAL = (STARTER_QUESTIONS.length + STARTER_TUTORIALS.length + STARTER_COURSES.length) * PER_LANG;

let makeStore: (() => Promise<CommunityDeps["store"]>) | undefined;

async function setup() {
  const c = await testCommunity({ providers: false, store: makeStore ? await makeStore() : undefined });
  const admin = await joinWithEmail(c, "Lina Admin");
  await makeYallappStaff(c, admin.id);
  const member = await joinWithEmail(c, "Nour Member");
  return { c, admin, member };
}

/** The importer's suite, on memory (here) or MySQL (community-starter-mysql.test.ts). */
export function starterSuite(store?: () => Promise<CommunityDeps["store"]>) {
  makeStore = store;
  describeStarter();
}

const describeStarter = () => describe("starter content", () => {
  it("is the team's admins' only, previews, imports once and again without duplicating", async () => {
    const { c, admin, member } = await setup();
    expect((await api(c, "GET", "/admin/starter", { token: member.token })).status).toBe(403);
    expect((await api(c, "POST", "/admin/starter/import", { token: member.token })).status).toBe(403);
    expect((await api(c, "POST", "/admin/starter/import")).status).toBe(401);

    // A member's own question, before and after: never touched.
    await c.deps.store.base.updateMember(member.id, { approvedPosts: 2 });
    const mine = await api<Json>(c, "POST", "/qa/questions", { token: member.token, body: { title: "My own question about my store", body: "Something I want to ask the community here.", section: "stores" } });
    expect(mine.status).toBe(201);

    const preview = await api<Json>(c, "GET", "/admin/starter", { token: admin.token });
    expect(preview.body).toMatchObject({ created: TOTAL, updated: 0, unchanged: 0 });
    expect(preview.body.items[0]).toMatchObject({ key: expect.stringMatching(/^q:/), kind: "question", lang: "en", action: "create" });

    // The import reads its content from the code and writes the database: no HTTP request, to the site itself or elsewhere.
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const first = await api<Json>(c, "POST", "/admin/starter/import", { token: admin.token });
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
    expect(first.status, JSON.stringify(first.body)).toBe(200);
    expect(first.body).toMatchObject({ created: TOTAL, updated: 0 });

    // Every item became one record; each question has one official answer.
    const records = await c.deps.store.qa.starter.listStarter("yallapp");
    expect(records.filter((r) => r.kind === "question")).toHaveLength(STARTER_QUESTIONS.length * PER_LANG);
    expect(records.filter((r) => r.kind === "answer")).toHaveLength(STARTER_QUESTIONS.length * PER_LANG);
    const firstQuestion = records.find((r) => r.itemKey === `q:${STARTER_QUESTIONS[0]!.key}:en`)!;
    const one = await api<Json>(c, "GET", `/qa/questions/${firstQuestion.targetId}`);
    expect(one.body.answers).toMatchObject([{ official: true, author: { id: admin.id } }]);
    expect(records.filter((r) => r.kind === "tutorial")).toHaveLength(STARTER_TUTORIALS.length * PER_LANG);
    expect((await api<Json>(c, "GET", "/tutorials?limit=50")).body.items.every((t: Json) => t.official)).toBe(true);
    const courses = (await api<Json>(c, "GET", "/academy/courses")).body.items;
    expect(courses.length).toBe(STARTER_COURSES.length * PER_LANG);
    expect(courses.every((x: Json) => x.access === "open")).toBe(true);
    const firstCourse = courses.find((x: Json) => x.title === STARTER_COURSES[0]!.title.en);
    const course = (await api<Json>(c, "GET", `/academy/courses/${firstCourse.slug}`)).body;
    expect(course.lessons).toHaveLength(STARTER_COURSES[0]!.lessons.length);
    expect(course.quizzes).toHaveLength(1);

    // The team's official content earns nobody points.
    expect((await c.deps.store.base.getMember(admin.id))!.points).toBe(0);
    const again = await api<Json>(c, "POST", "/admin/starter/import", { token: admin.token });
    expect(again.body).toMatchObject({ created: 0, updated: 0, unchanged: TOTAL });
    expect((await api<Json>(c, "GET", "/academy/courses")).body.items).toHaveLength(courses.length);
    expect((await api<Json>(c, "GET", `/qa/questions/${mine.body.slug}`)).body).toMatchObject({ title: "My own question about my store", author: { id: member.id } });
  });

  it("updates its own records in place when an item changes", async () => {
    const { c, admin } = await setup();
    await api(c, "POST", "/admin/starter/import", { token: admin.token });
    const data = await import("@/content/community-starter");
    const q = data.STARTER_QUESTIONS[0]!;
    const before = q.answer.en;
    q.answer.en = `${before}\n\nUpdated.`;
    try {
      expect((await api<Json>(c, "GET", "/admin/starter", { token: admin.token })).body.items.filter((i: Json) => i.action === "update")).toEqual([expect.objectContaining({ key: `q:${q.key}:en`, action: "update" })]);
      const run = await api<Json>(c, "POST", "/admin/starter/import", { token: admin.token });
      expect(run.body).toMatchObject({ created: 0, updated: 1 });
      const record = (await c.deps.store.qa.starter.listStarter("yallapp")).find((r) => r.itemKey === `q:${q.key}:en`)!;
      const detail = (await api<Json>(c, "GET", `/qa/questions/${record.targetId}`)).body;
      expect(detail.answers).toHaveLength(1);
      expect(detail.answers[0].body).toContain("Updated.");
    } finally {
      q.answer.en = before;
    }
  });
});
