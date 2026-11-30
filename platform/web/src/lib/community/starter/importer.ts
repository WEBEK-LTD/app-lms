import { createHash } from "node:crypto";
import { STARTER_COURSES, STARTER_LANGS, STARTER_QUESTIONS, STARTER_TUTORIALS, type StarterCourse, type StarterLang, type StarterQuestion, type StarterTutorial } from "@/content/community-starter";
import * as academy from "../academy/service";
import { academyEnvFor } from "../api/academy-routes";
import type { CommunityContext } from "../api/http";
import { qaHooksFor } from "../api/qa-hooks";
import { withQa } from "../qa/hooks";
import * as qa from "../qa/service";
import { qaStore } from "../qa/service";

import type { StarterRecord } from "./store";

/**
 * Yallapp Community's starter content (src/content/community-starter),
 * imported by an admin from the Community admin. Each item and language has
 * a stable key; community_starter_items keeps which record it became and
 * the version it was, so importing again creates what's missing, updates
 * only its own records whose data changed, and leaves everything else —
 * every member's question, answer, tutorial and course — untouched. The
 * records are the admin's who imports (the Yallapp Team), official.
 */

export type StarterKind = "question" | "tutorial" | "course";
export type StarterAction = "create" | "update" | "unchanged";

export interface StarterPreviewItem {
  key: string;
  kind: StarterKind;
  lang: StarterLang;
  title: string;
  action: StarterAction;
}

export interface StarterResult {
  created: number;
  updated: number;
  unchanged: number;
  items: StarterPreviewItem[];
}

const hashOf = (value: unknown) => createHash("sha256").update(JSON.stringify(value)).digest("hex");

/** Screenshots ship in public/community/starter; tutorial and lesson pages show them by their full address. */
function withImages(ctx: CommunityContext, markdown: string): string {
  return markdown.replaceAll("](/community/starter/", `](${ctx.deps.yallappUrl.replace(/\/$/, "")}/community/starter/`);
}
/** A cover is an https address (tutorials and courses refuse others); none on a local http server. */
function imageUrl(ctx: CommunityContext, path: string | null): string | null {
  const base = ctx.deps.yallappUrl.replace(/\/$/, "");
  return path && base.startsWith("https://") ? `${base}${path}` : null;
}

interface Planned {
  key: string;
  kind: StarterKind;
  lang: StarterLang;
  title: string;
  hash: string;
  run(existing: StarterRecord | undefined, admin: string): Promise<{ targetId: string; extra?: StarterRecord[] }>;
}

function plan(ctx: CommunityContext, records: Map<string, StarterRecord>): Planned[] {
  const out: Planned[] = [];
  for (const q of STARTER_QUESTIONS) for (const lang of STARTER_LANGS) out.push(questionPlan(ctx, q, lang, records));
  for (const t of STARTER_TUTORIALS) for (const lang of STARTER_LANGS) out.push(tutorialPlan(ctx, t, lang));
  for (const c of STARTER_COURSES) for (const lang of STARTER_LANGS) out.push(coursePlan(ctx, c, lang, records));
  return out;
}

function questionPlan(ctx: CommunityContext, q: StarterQuestion, lang: StarterLang, records: Map<string, StarterRecord>): Planned {
  const data = { section: q.section, tags: q.tags, title: q.title[lang], body: q.body[lang], answer: withImages(ctx, q.answer[lang]) };
  const answerKey = `a:${q.key}:${lang}`;
  return {
    key: `q:${q.key}:${lang}`,
    kind: "question",
    lang,
    title: data.title,
    hash: hashOf(data),
    async run(existing, admin) {
      const question = existing ? await qaStore().getQuestion(existing.targetId) : null;
      const answerRecord = records.get(answerKey);
      if (question && question.status !== "removed") {
        await qa.editQuestion(question.authorId, question.id, { title: data.title, body: data.body, section: data.section, tags: data.tags, lang }, ctx.now);
        const answer = answerRecord ? await qaStore().getAnswer(answerRecord.targetId) : null;
        if (answer && answer.status !== "removed") {
          await qa.editAnswer(answer.authorId, answer.id, { body: data.answer, lang }, ctx.now);
          return { targetId: question.id };
        }
        const made = await qa.answerQuestion(admin, question.id, { body: data.answer, official: true, lang }, ctx.now);
        return { targetId: question.id, extra: [{ tenant: ctx.store.tenant, itemKey: answerKey, kind: "answer", targetId: made.id, hash: hashOf(data.answer), importedAt: ctx.now }] };
      }
      const asked = await qa.askQuestion(admin, { section: data.section, title: data.title, body: data.body, tags: data.tags, language: lang, lang }, ctx.now);
      const made = await qa.answerQuestion(admin, asked.id, { body: data.answer, official: true, lang }, ctx.now);
      return { targetId: asked.id, extra: [{ tenant: ctx.store.tenant, itemKey: answerKey, kind: "answer", targetId: made.id, hash: hashOf(data.answer), importedAt: ctx.now }] };
    },
  };
}

function tutorialPlan(ctx: CommunityContext, t: StarterTutorial, lang: StarterLang): Planned {
  const data = { section: t.section, level: t.level, tags: t.tags, title: t.title[lang], summary: t.summary[lang], body: withImages(ctx, t.body[lang]), cover: imageUrl(ctx, t.cover) };
  return {
    key: `t:${t.key}:${lang}`,
    kind: "tutorial",
    lang,
    title: data.title,
    hash: hashOf(data),
    async run(existing, admin) {
      const found = existing ? await qaStore().getTutorial(existing.targetId) : null;
      if (found && found.status !== "removed") {
        await qa.editTutorial(found.authorId, found.id, { title: data.title, summary: data.summary, body: data.body, section: data.section, tags: data.tags }, ctx.now);
        await qaStore().updateTutorial(found.id, { level: data.level, coverUrl: data.cover, updatedAt: ctx.now });
        return { targetId: found.id };
      }
      const made = await qa.publishTutorial(admin, { title: data.title, summary: data.summary, kind: "article", section: data.section, level: data.level, language: lang, body: data.body, coverUrl: data.cover, tags: data.tags, official: true }, ctx.now);
      return { targetId: made.id };
    },
  };
}

function coursePlan(ctx: CommunityContext, c: StarterCourse, lang: StarterLang, records: Map<string, StarterRecord>): Planned {
  const lessons = c.lessons.map((l) => ({ key: l.key, title: l.title[lang], body: withImages(ctx, l.body[lang]) }));
  const quiz = c.quiz.map((q) => ({ prompt: q.prompt[lang], options: q.options.map((o) => o[lang]), answer: q.answer }));
  const data = { level: c.level, title: c.title[lang], summary: c.summary[lang], cover: imageUrl(ctx, c.cover), lessons, quiz };
  return {
    key: `course:${c.key}:${lang}`,
    kind: "course",
    lang,
    title: data.title,
    hash: hashOf(data),
    async run(existing) {
      const env = academyEnvFor(ctx);
      const found = existing ? await env.store.getCourse(existing.targetId) : null;
      const input = { title: data.title, summary: data.summary, coverUrl: data.cover, level: data.level, language: lang };
      // Free until an admin sets a price (the website's checkout).
      const course = found ? await academy.updateCourse(env, found.id, input) : await academy.createCourse(env, { ...input, free: true });
      const extra: StarterRecord[] = [];
      let last: string | null = null;
      for (const [position, l] of lessons.entries()) {
        const lessonKey = `lesson:${c.key}:${l.key}:${lang}`;
        const mapped = records.get(lessonKey);
        const lesson = mapped ? await env.store.getLesson(mapped.targetId) : null;
        const input = { title: l.title, kind: "article", body: l.body, position };
        let lessonId: string;
        if (lesson && lesson.courseId === course.id) {
          await academy.updateLesson(env, lesson.id, input);
          lessonId = lesson.id;
        } else {
          const before = new Set((await env.store.listLessons([course.id])).map((x) => x.id));
          const after = await academy.addLesson(env, course.id, input);
          lessonId = after.lessons.find((x) => !before.has(x.id))!.id;
        }
        extra.push({ tenant: ctx.store.tenant, itemKey: lessonKey, kind: "lesson", targetId: lessonId, hash: hashOf(l), importedAt: ctx.now });
        last = lessonId;
      }
      if (last) await academy.setQuiz(env, last, quiz);
      if (!found) await academy.updateCourse(env, course.id, { status: "published" });
      return { targetId: course.id, extra };
    },
  };
}

async function recordsOf(ctx: CommunityContext): Promise<Map<string, StarterRecord>> {
  return new Map((await ctx.store.qa.starter.listStarter(ctx.store.tenant)).map((r) => [r.itemKey, r]));
}

/** What an import would do, item by item; changes nothing. */
export async function previewStarter(ctx: CommunityContext): Promise<StarterResult> {
  const records = await recordsOf(ctx);
  const items = plan(ctx, records).map((p): StarterPreviewItem => {
    const had = records.get(p.key);
    return { key: p.key, kind: p.kind, lang: p.lang, title: p.title, action: !had ? "create" : had.hash === p.hash ? "unchanged" : "update" };
  });
  return summarize(items);
}

function summarize(items: StarterPreviewItem[]): StarterResult {
  const count = (a: StarterAction) => items.filter((i) => i.action === a).length;
  return { created: count("create"), updated: count("update"), unchanged: count("unchanged"), items };
}

/**
 * Imports the starter content as `adminId` (a Community admin on Yallapp's
 * team: the routes check). Creates what's missing, updates its own items
 * whose data changed, skips the rest.
 */
export async function importStarter(ctx: CommunityContext, adminId: string): Promise<StarterResult> {
  // The team's official content earns nobody points.
  const full = { member: null, session: null, lang: "en", params: {}, query: new URLSearchParams(), json: () => ({}), ...ctx } as CommunityContext;
  return withQa(ctx.store.qa, { ...qaHooksFor(full), noPoints: true }, async () => {
    const records = await recordsOf(ctx);
    const items: StarterPreviewItem[] = [];
    for (const p of plan(ctx, records)) {
      const had = records.get(p.key);
      // A record of ours that was deleted since is made again; one unchanged is left alone.
      const stillThere = had ? await exists(ctx, p.kind, had.targetId) : false;
      if (had && stillThere && had.hash === p.hash) {
        items.push({ key: p.key, kind: p.kind, lang: p.lang, title: p.title, action: "unchanged" });
        continue;
      }
      const done = await p.run(stillThere ? had : undefined, adminId);
      for (const r of [{ tenant: ctx.store.tenant, itemKey: p.key, kind: p.kind, targetId: done.targetId, hash: p.hash, importedAt: ctx.now }, ...(done.extra ?? [])]) {
        await ctx.store.qa.starter.saveStarter(r);
        records.set(r.itemKey, r);
      }
      items.push({ key: p.key, kind: p.kind, lang: p.lang, title: p.title, action: had && stillThere ? "update" : "create" });
    }
    return summarize(items);
  });
}

async function exists(ctx: CommunityContext, kind: StarterKind, id: string): Promise<boolean> {
  if (kind === "question") return ((await qaStore().getQuestion(id))?.status ?? "removed") !== "removed";
  if (kind === "tutorial") return ((await qaStore().getTutorial(id))?.status ?? "removed") !== "removed";
  return !!(await ctx.store.qa.academy.getCourse(id));
}
