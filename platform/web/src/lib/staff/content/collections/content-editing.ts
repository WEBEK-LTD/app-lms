import { createHash } from "node:crypto";
import { ENGINES } from "../../../app/kinds";
import { getBlobStore } from "../../../blobs";
import type { FormState } from "../../../forms";
import { field } from "../../../owner/content/build";
import type { Field, Option, Picture, Sent } from "../../../owner/content/types";
import type { StaffContext } from "../../api/http";
import type { AdminContent } from "../types";
import type { Words } from "../build";
import { kindNameFor } from "../../../marketing-lang";

/**
 * 326 What the phone's editors of emails and of the website's pages share:
 * the whole form handed to an action, pictures that are an address or an
 * upload, and undo and redo (the website keeps those in the browser).
 */

export const LANG_WORDS: Words = { en: ["English", "الإنجليزية", "İngilizce"], ar: ["Arabic", "العربية", "Arapça"], tr: ["Turkish", "التركية", "Türkçe"] };

/** An app type's name in the person's language. */
export const typeName = (c: AdminContent, id: string): string => (id === "travel" ? c.w("Travel", "السفر", "Seyahat") : kindNameFor(c.lang, ENGINES[id as keyof typeof ENGINES]?.name ?? id));

/** An action that answers `{ ok, error }` in the form the phone reads. */
export type Answer = { ok: true } | { ok: false; error: string; errors?: Partial<Record<string, string>> };
export const said = (answer: Answer, message: string): FormState => {
  if (answer.ok) return { ok: true, message };
  const errors = Object.fromEntries(Object.entries(answer.errors ?? {}).filter((e): e is [string, string] => Boolean(e[1])));
  return { message: answer.error, ...(Object.keys(errors).length ? { errors } : {}) };
};

/** A field that isn't shown, sent back as it was. */
export const hidden = (c: AdminContent, name: string): Field => field.text(name, c.w("Version", "النسخة", "Sürüm"), { when: { field: `${name}.shown`, is: ["yes"] } });

// ---- The whole form in one piece ----

export interface Carried {
  values: Record<string, string>;
  rows: Record<string, Record<string, string>[]>;
  many: Record<string, string[]>;
  kept: Record<string, string[]>;
}

/** All that was sent, for an action that takes an object: its rows and what stays of its pictures are in no browser's form. */
export function carry(sent: Sent, form: FormData): void {
  const { values, rows, many } = sent;
  form.set("carried", JSON.stringify({ values, rows, many, kept: Object.fromEntries(Object.entries(sent.pictures).map(([name, p]) => [name, p.kept])) } satisfies Carried));
  for (const [name, p] of Object.entries(sent.pictures)) for (const file of p.added) form.append(`added.${name}`, file);
}
export const carried = (form: FormData): Carried => JSON.parse(String(form.get("carried") ?? '{"values":{},"rows":{},"many":{},"kept":{}}')) as Carried;

// ---- A picture: its address, a photo of the phone or a file ----

const absolute = (c: AdminContent, src: string) => (src.startsWith("/") ? c.link(src) : src);
export const shownPicture = (c: AdminContent, src: string | null | undefined): Picture[] => (src ? [{ id: src, url: absolute(c, src) }] : []);
export const pictureUrl = (c: AdminContent, src: string | null | undefined): string | null => (src && /^(https?:\/\/|\/)/.test(src) ? absolute(c, src) : null);

export function pictureFields(c: AdminContent, name: string, label: string, accept: string[], hint: string): Field[] {
  return [
    field.pictures(name, label, 1, { hint }),
    field.url(`${name}.address`, c.w(`${label}: its address`, `${label}: رابطها`, `${label}: adresi`), { hint: c.w("Instead of a photo: an https address.", "بدل الصورة: رابط يبدأ بـ https.", "Fotoğraf yerine: https ile başlayan bir adres.") }),
    field.file(`${name}.file`, c.w(`${label}: a file`, `${label}: ملف`, `${label}: dosya`), { accept, max: 5, hint: c.w("Instead of a photo: a file as it is.", "بدل الصورة: ملف يُرفع كما هو.", "Fotoğraf yerine: olduğu gibi bir dosya.") }),
  ];
}

/** The picture's address after the form: a new upload, an address typed, the one it had, or none. `upload` is the website's own. */
export async function pictureOf(form: FormData, name: string, before: string, upload: (file: File) => Promise<{ ok: true; src: string } | { ok: false; error: string }>): Promise<{ ok: true; src: string } | { ok: false; error: string }> {
  const sent = carried(form);
  const file = [form.get(`added.${name}`), form.get(`${name}.file`)].find((f): f is File => f instanceof File && f.size > 0);
  if (file) return upload(file);
  const typed = (sent.values[`${name}.address`] ?? "").trim();
  if (typed !== before) return { ok: true, src: typed };
  return { ok: true, src: sent.kept[name]?.length ? before : "" };
}

// ---- Numbers, as the website's sliders keep them ----

export function wholeIn(values: Record<string, string>, name: string, min: number, max: number, errors: Record<string, string>): number | undefined {
  const text = (values[name] ?? "").trim();
  if (!text) return undefined;
  const n = Number(text);
  if (Number.isInteger(n) && n >= min && n <= max) return n;
  errors[name] = `From ${min} to ${max}.`;
  return undefined;
}

export const pick = (value: string, label: string): Option => ({ value, label });

// ---- Undo and redo ----

const STEPS = 20;
const BYTES = 3_000_000;
interface Steps {
  /** The document they belong to, as it is now: another change meanwhile (on the website, by someone else) drops them. */
  now: string;
  past: string[];
  future: string[];
}

/** The same text for the same document, whatever order its keys came in. */
export function stable(value: unknown): string {
  return JSON.stringify(value, (_key, v: unknown) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v)) ?? "null";
}
export const hashOf = (value: unknown): string => createHash("sha256").update(stable(value)).digest("hex").slice(0, 24);

/** Beside the phone's uploads, whose daily job deletes them after a day (lib/owner/content/pictures.ts). */
const keyOf = (who: StaffContext, doc: string, daysAgo = 0) => `owner-pictures/${new Date(who.deps.now.getTime() - daysAgo * 86_400_000).toISOString().slice(0, 10).replace(/-/g, "")}/team-${who.user.id}/steps-${hashOf(doc)}`;

async function stepsOf(who: StaffContext, doc: string, current: unknown): Promise<Steps> {
  const store = getBlobStore();
  const found = (await store.get(keyOf(who, doc)).catch(() => null)) ?? (await store.get(keyOf(who, doc, 1)).catch(() => null));
  const steps = found ? (JSON.parse(Buffer.from(found.data).toString("utf8")) as Steps) : null;
  return steps && steps.now === hashOf(current) ? steps : { now: hashOf(current), past: [], future: [] };
}

async function keep(who: StaffContext, doc: string, steps: Steps): Promise<void> {
  const past = steps.past.slice(-STEPS);
  while (past.length && past.reduce((n, s) => n + s.length, 0) > BYTES) past.shift();
  await getBlobStore()
    .put(keyOf(who, doc), Buffer.from(JSON.stringify({ ...steps, past } satisfies Steps)), "application/json")
    .catch(() => undefined);
}

/** Runs a change of a document and keeps what it was, to undo. */
export async function changing<A extends Answer>(who: StaffContext, doc: string, read: () => Promise<unknown>, run: () => Promise<A>): Promise<A> {
  const before = await read();
  const steps = await stepsOf(who, doc, before);
  const answer = await run();
  if (!answer.ok) return answer;
  const after = await read();
  if (stable(after) !== stable(before)) await keep(who, doc, { now: hashOf(after), past: [...steps.past, stable(before)], future: [] });
  return answer;
}

export async function canStep(who: StaffContext, doc: string, current: unknown): Promise<{ undo: boolean; redo: boolean }> {
  const steps = await stepsOf(who, doc, current);
  return { undo: steps.past.length > 0, redo: steps.future.length > 0 };
}

/** One step back or forward: `save` writes the document as it was. */
export async function stepping(who: StaffContext, doc: string, way: "undo" | "redo", read: () => Promise<unknown>, save: (value: unknown) => Promise<Answer>): Promise<FormState> {
  const current = await read();
  const steps = await stepsOf(who, doc, current);
  const text = (way === "undo" ? steps.past : steps.future).at(-1);
  if (text === undefined) return { message: way === "undo" ? "There is nothing to undo." : "There is nothing to redo." };
  const answer = await save(JSON.parse(text));
  if (!answer.ok) return said(answer, "");
  const now = hashOf(await read());
  const here = stable(current);
  await keep(who, doc, way === "undo" ? { now, past: steps.past.slice(0, -1), future: [...steps.future, here] } : { now, past: [...steps.past, here], future: steps.future.slice(0, -1) });
  return { ok: true, message: way === "undo" ? "The last change is undone." : "The change is back." };
}
