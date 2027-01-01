import { formatCents } from "../../catalog/money";
import type { FormState } from "../../forms";
import { dots } from "../../i18n/sums";
import { LANG_INFO } from "@/i18n/config";
import type { Base, Content, Fact, Field, FieldType, Option, Picture, Sent } from "./types";

/** 315 Short ways to describe an entry's form and facts (collections/). */

type More = Omit<Field, "name" | "type" | "label">;
const of = (type: FieldType) => (name: string, label: string, more: More = {}): Field => ({ name, type, label, ...more });

export const field = {
  text: of("text"),
  long: of("long"),
  whole: of("whole"),
  decimal: of("decimal"),
  money: of("money"),
  url: of("url"),
  phone: of("phone"),
  email: of("email"),
  date: of("date"),
  time: of("time"),
  datetime: of("datetime"),
  colour: of("colour"),
  switch: of("switch"),
  select: (name: string, label: string, options: Option[], more: More = {}): Field => ({ name, type: "select", label, options, ...more }),
  /** Several boxes under one title; each option's value is its own name in the dashboard's form. */
  checks: (name: string, label: string, options: Option[], more: More = {}): Field => ({ name, type: "checks", label, options, ...more }),
  /** A latitude and a longitude (`lat` and `lng`, or `<name>.lat` and `<name>.lng`), chosen on the phone or typed. */
  place: (name: string, label: string, more: More = {}): Field => ({ name, type: "place", label, ...more }),
  pictures: (name: string, label: string, max: number, more: More = {}): Field => ({ name, type: "pictures", label, max, ...more }),
  /** 326 Never filled in: `hint` says whether one is saved. */
  secret: of("secret"),
  /** 326 A file (`accept`, `max` in MB). */
  file: of("file"),
  /** 326 Words between the fields. */
  info: (name: string, label: string, more: More = {}): Field => ({ name, type: "info", label, ...more }),
  /** 326 An entry of another collection, searched for; `options` names the one that is chosen. */
  find: (name: string, label: string, from: Field["from"], more: More = {}): Field => ({ name, type: "find", label, from, ...more }),
  /** 326 Several boxes of one name; the action reads `getAll(name)`, the value is a JSON list. */
  many: (name: string, label: string, options: Option[], more: More = {}): Field => ({ name, type: "many", label, options, ...more }),
  rows: (name: string, label: string, fields: Field[], max: number, more: More = {}): Field => ({ name, type: "rows", label, fields, max, ...more }),
};

/** The first field after it starts a section of the form. */
export function section(title: string, fields: (Field | null | false)[]): Field[] {
  const kept = fields.filter((f): f is Field => Boolean(f));
  return kept.map((f, i) => (i === 0 ? { ...f, section: title } : f));
}

/** Options whose words are the dashboard's `<prefix><value>` keys. */
export const options = (c: Content, prefix: string, values: readonly string[]): Option[] => values.map((value) => ({ value, label: c.tk(`${prefix}${value}`) }));

/** One of the dashboard's form actions (`useActionState`), given only the form. */
export const saves = (action: (previous: FormState, data: FormData) => Promise<FormState>): ((data: FormData) => Promise<FormState>) => (data) => action({}, data);

export const pictures = (c: Base, ids: readonly string[] | null | undefined): Picture[] => (ids ?? []).map((id) => ({ id, url: c.asset(id) }));

/** Photos for the actions that keep what isn't ticked to be removed (`removePhoto_<id>`), new ones under `name`. */
export function removedPhotos(sent: Sent, data: FormData, before: readonly string[], name = "photos"): void {
  const p = sent.pictures[name] ?? { kept: [], added: [] };
  for (const id of before) if (!p.kept.includes(id)) data.set(`removePhoto_${id}`, "on");
  for (const file of p.added) data.append(name, file);
}

/** Photos for the actions that keep the order sent (`imageOrder`), new ones under `images`. */
export function orderedPhotos(sent: Sent, data: FormData, name = "images"): void {
  const p = sent.pictures[name] ?? { kept: [], added: [] };
  for (const id of p.kept) data.append("imageOrder", id);
  for (const file of p.added) data.append("images", file);
}

export const price = (c: Base, cents: number | null | undefined, currency: string): string | null => (cents === null || cents === undefined ? null : formatCents(cents, currency as Parameters<typeof formatCents>[1], c.lang));

export const day = (c: Base, at: Date | string | null | undefined): string | null => {
  if (!at) return null;
  const d = typeof at === "string" ? new Date(at) : at;
  return Number.isNaN(d.getTime()) ? String(at) : new Intl.DateTimeFormat(LANG_INFO[c.lang].intl, { dateStyle: "medium", timeZone: "UTC" }).format(d);
};

export const dayTime = (c: Base, at: Date | string | null | undefined, timeZone = "UTC"): string | null => {
  if (!at) return null;
  const d = typeof at === "string" ? new Date(at) : at;
  return Number.isNaN(d.getTime()) ? String(at) : new Intl.DateTimeFormat(LANG_INFO[c.lang].intl, { dateStyle: "medium", timeStyle: "short", timeZone }).format(d);
};

export const count = (c: Base, n: number): string => n.toLocaleString(LANG_INFO[c.lang].intl);

/** A fact when there is one. */
export const fact = (label: string, value: string | number | null | undefined, kind?: Fact["kind"]): Fact | null => (value === null || value === undefined || value === "" ? null : { label, value: String(value), ...(kind ? { kind } : {}) });

/** Who sent it: their name, and a phone number and an address that a touch uses. */
export const person = (c: Base, who: { name?: string | null; phone?: string | null; email?: string | null } | null | undefined, label: string): (Fact | null)[] => [fact(label, who?.name), fact(c.k("Phone"), who?.phone, "phone"), fact(c.k("Email"), who?.email, "email")];

export const joined = (c: Base, parts: (string | null | undefined | false)[]): string => dots(c.lang, parts.filter((p): p is string => Boolean(p)));

export const idOf = (id: string | null | undefined): number | null => {
  const n = Number(id);
  return id && /^\d+$/.test(id) && Number.isSafeInteger(n) && n > 0 ? n : null;
};

/** A text of the dashboard's dictionary without the tags its page draws (bold, a link), as plain words. */
export const wordsOnly = (text: string): string =>
  text
    .split("<")
    .map((part, i) => (i === 0 ? part : part.slice(part.indexOf(">") + 1)))
    .join("");
