import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { STARTER_COURSES, STARTER_LANGS, STARTER_QUESTIONS, STARTER_TUTORIALS, type Localized } from "@/content/community-starter";

/**
 * The starter content's rules: every language says the same with the same
 * screenshots, links only to /docs guides that exist, screenshots that
 * exist, Western digits, no emoji, and keys that never repeat.
 */
const docs = readFileSync(new URL("../../src/content/docs.ts", import.meta.url), "utf8");
const DOC_SLUGS = new Set([...docs.matchAll(/slug: "([a-z0-9-]+)"/g)].map((m) => m[1]!));
const PUBLIC = new URL("../../public", import.meta.url).pathname;

const texts = (l: Localized) => STARTER_LANGS.map((lang) => l[lang]);
const images = (md: string) => [...md.matchAll(/!\[[^\]]*\]\((\/community\/starter\/[^)]+)\)/g)].map((m) => m[1]!);
const all: { where: string; text: Localized }[] = [
  ...STARTER_QUESTIONS.flatMap((q) => [{ where: `q:${q.key}:title`, text: q.title }, { where: `q:${q.key}:body`, text: q.body }, { where: `q:${q.key}:answer`, text: q.answer }]),
  ...STARTER_TUTORIALS.flatMap((t) => [{ where: `t:${t.key}:title`, text: t.title }, { where: `t:${t.key}:summary`, text: t.summary }, { where: `t:${t.key}:body`, text: t.body }]),
  ...STARTER_COURSES.flatMap((c) => [{ where: `c:${c.key}:title`, text: c.title }, { where: `c:${c.key}:summary`, text: c.summary }, ...c.lessons.flatMap((l) => [{ where: `l:${c.key}:${l.key}:title`, text: l.title }, { where: `l:${c.key}:${l.key}:body`, text: l.body }]), ...c.quiz.flatMap((q, i) => [{ where: `c:${c.key}:quiz${i}`, text: q.prompt }, ...q.options.map((o, j) => ({ where: `c:${c.key}:quiz${i}:${j}`, text: o }))])]),
];

describe("starter content", () => {
  it("has about 30 questions, 15–20 tutorials and 3–4 courses with a quiz each", () => {
    expect(STARTER_QUESTIONS.length).toBeGreaterThanOrEqual(28);
    expect(STARTER_TUTORIALS.length).toBeGreaterThanOrEqual(15);
    expect(STARTER_TUTORIALS.length).toBeLessThanOrEqual(20);
    expect(STARTER_COURSES.length).toBeGreaterThanOrEqual(3);
    for (const c of STARTER_COURSES) {
      expect(c.quiz.length, c.key).toBeGreaterThanOrEqual(3);
      for (const q of c.quiz) expect(q.answer >= 0 && q.answer < q.options.length, c.key).toBe(true);
    }
  });

  it("never repeats a key", () => {
    for (const keys of [STARTER_QUESTIONS.map((q) => q.key), STARTER_TUTORIALS.map((t) => t.key), STARTER_COURSES.map((c) => c.key), ...STARTER_COURSES.map((c) => c.lessons.map((l) => l.key))]) expect(new Set(keys).size).toBe(keys.length);
  });

  it("is written in every language, with the same screenshots in each", () => {
    for (const { where, text } of all) {
      for (const t of texts(text)) expect(t.trim().length, where).toBeGreaterThan(0);
      const [en, ...rest] = texts(text).map(images);
      for (const other of rest) expect(other, where).toEqual(en);
    }
  });

  it("links only to /docs guides and screenshots that exist", () => {
    for (const { where, text } of all)
      for (const t of texts(text)) {
        for (const [, slug] of t.matchAll(/\]\(\/docs\/([a-z0-9-]+)/g)) expect(DOC_SLUGS.has(slug!), `${where}: /docs/${slug}`).toBe(true);
        for (const img of images(t)) expect(existsSync(`${PUBLIC}${img}`), `${where}: ${img}`).toBe(true);
      }
    for (const cover of [...STARTER_TUTORIALS.map((t) => t.cover), ...STARTER_COURSES.map((c) => c.cover)]) if (cover) expect(existsSync(`${PUBLIC}${cover}`), cover).toBe(true);
  });

  it("uses Western digits, no emoji, and no 'AI' wording", () => {
    for (const { where, text } of all)
      for (const t of texts(text)) {
        expect(t, where).not.toMatch(/[٠-٩۰-۹]/);
        expect(t, where).not.toMatch(/\p{Extended_Pictographic}/u);
        expect(t, where).not.toMatch(/\bAI\b|artificial intelligence|الذكاء الاصطناعي|yapay zeka/i);
      }
  });
});
