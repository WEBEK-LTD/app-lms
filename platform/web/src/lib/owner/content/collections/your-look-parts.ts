
import { localDateTimeValue, readLocalDateTime } from "../../../events/forms";
import type { Pickable } from "../../../hosted/pages/pickable";
import { appLanguageName } from "../../../i18n/language-names";
import { contentRows } from "../../../i18n/translations";
import { iconLabel } from "../../../pages/icon-labels";
import { PAGE_ICONS } from "../../../pages/icons";
import { LOCALES } from "../../../i18n/locales";
import { actionProblem, screenName, SOURCE_NAMES } from "../../../pages/sources";
import type { Action as Tap, ItemSource, LayoutContent } from "../../../pages/types";
import { saveTranslationsAction } from "@/app/actions/translations";
import { field } from "../build";
import type { Act, Action, Content, Fact, Field, FormValues, Line, Option, Section } from "../types";
import { runs, sends, withUndo, type Design, type Typed } from "./your-look-kit";

/**
 * 326 The pieces the forms of a page's blocks, the tabs and the side menu
 * are made of (app/dashboard/pages/controls.tsx and block-settings.tsx): each
 * knows its fields, what is saved in them and how they are read back.
 */

/** A block, one of its entries, a tab: read and written by field names. */
export type Item = Record<string, unknown>;

export interface Part {
  fields: Field[];
  values: (x: Item) => Record<string, string>;
  rows?: (x: Item) => Record<string, Record<string, string>[]>;
  /** What changes in it: the rest of it stays (its translations, what only Studio sets). */
  read: (typed: Typed, x: Item) => Item;
}

/** What a part's choices come from. */
export interface Env {
  c: Content;
  d: Design;
  pickable: Pickable;
}

const text = (v: unknown): string => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "");
const list = (v: unknown): Item[] => (Array.isArray(v) ? (v as Item[]) : []);

/** Several parts as one. */
export function joinedParts(parts: readonly (Part | null | false)[]): Part {
  const kept = parts.filter((p): p is Part => Boolean(p));
  return {
    fields: kept.flatMap((p) => p.fields),
    values: (x) => Object.assign({}, ...kept.map((p) => p.values(x))) as Record<string, string>,
    rows: (x) => Object.assign({}, ...kept.map((p) => p.rows?.(x) ?? {})) as Record<string, Record<string, string>[]>,
    read: (typed, x) => Object.assign({}, ...kept.map((p) => p.read(typed, x))) as Item,
  };
}

/** The first field starts a section of the form. */
export const inSection = (title: string, part: Part): Part => ({ ...part, fields: part.fields.map((f, i) => (i ? f : { ...f, section: title })) });

type More = { hint?: string; required?: boolean; max?: number; long?: boolean };

export const words = (name: string, label: string, { long, ...more }: More = {}): Part => ({
  fields: [(long ? field.long : field.text)(name, label, more)],
  values: (x) => ({ [name]: text(x[name]) }),
  read: ({ values }) => ({ [name]: values[name] ?? "" }),
});

export const select = (name: string, label: string, options: Option[], def: string, { hint, out = (v) => v, of = text }: { hint?: string; out?: (v: string) => unknown; of?: (v: unknown) => string } = {}): Part => ({
  fields: [field.select(name, label, options, hint ? { hint } : {})],
  values: (x) => ({ [name]: of(x[name]) || def }),
  read: ({ values }) => ({ [name]: out(values[name] || def) }),
});

export const toggle = (name: string, label: string, def = false): Part => ({
  fields: [field.switch(name, label)],
  values: (x) => ({ [name]: (x[name] === undefined ? def : x[name]) === true ? "on" : "" }),
  read: ({ values }) => ({ [name]: values[name] === "on" }),
});

/** A number, or null when it is left empty; `12,5` is 12.5. */
export const number = (name: string, label: string, more: Omit<More, "long"> & { whole?: boolean } = {}): Part => {
  const { whole, ...rest } = more;
  return {
    fields: [(whole ? field.whole : field.decimal)(name, label, rest)],
    values: (x) => ({ [name]: text(x[name]) }),
    read: ({ values }) => ({ [name]: values[name]?.trim() ? Number(values[name].trim().replace(",", ".")) : null }),
  };
};

export const place = (name: string, label: string, hint?: string): Part => ({
  fields: [field.place(name, label, hint ? { hint } : {})],
  values: (x) => ({ [`${name}.lat`]: x.latitude === 0 && x.longitude === 0 ? "" : text(x.latitude), [`${name}.lng`]: x.latitude === 0 && x.longitude === 0 ? "" : text(x.longitude) }),
  read: ({ values }) => {
    const one = (v: string | undefined) => (v?.trim() ? Number(v.trim().replace(",", ".")) : null);
    return { latitude: one(values[`${name}.lat`]), longitude: one(values[`${name}.lng`]) };
  },
});

/** An address of a picture: typed, or one of those of "Choose from Media" (design-pictures), which wins. */
export const picture = (env: Env, name: string, label: string, { hint, required = false }: { hint?: string; required?: boolean } = {}): Part => ({
  fields: [field.url(name, label, { ...(hint ? { hint } : {}), ...(required ? { required } : {}) }), field.find(`${name}_media`, env.c.t("media.chooseFrom"), { collection: "design-pictures" })],
  values: (x) => ({ [name]: text(x[name]), [`${name}_media`]: "" }),
  read: ({ values }) => {
    const url = (values[`${name}_media`] || values[name] || "").trim();
    return { [name]: url || (required ? "" : null) };
  },
});

export const ownIcon = (env: Env): Part => {
  const part = picture(env, "icon_url", env.c.t("pages.ownIcon"), { hint: env.c.t("pages.ownIconHint") });
  return { ...part, read: (typed, x) => ({ icon_url: part.read(typed, x).icon_url ?? undefined }) };
};

export const icon = (env: Env, optional = false): Part => {
  const { c } = env;
  const named = (value: string): Option => ({ value, label: iconLabel(value, (key) => c.t(key)) });
  const part = (now: string): Field => field.select("icon", c.t("pages.icon"), [...(optional ? [{ value: "", label: c.t("pages.noIcon") }] : []), ...(now && !(PAGE_ICONS as readonly string[]).includes(now) ? [named(now)] : []), ...PAGE_ICONS.map(named)]);
  return {
    fields: [part("")],
    values: (x) => ({ icon: text(x.icon) }),
    read: ({ values }, x) => ({ icon: values.icon || (optional ? null : text(x.icon) || "star") }),
  };
};

// ——— What happens on tap ———

const entrySources = (d: Design): ItemSource[] => d.sources.filter((s) => s !== "posts" && s !== "courses");

/** What a tap does, in the fields `<name>_…` (ActionEditor of the dashboard's editor). */
export function tap(env: Env, name: string, label: string, optional = true): Part {
  const { c, d, pickable } = env;
  const at = (part: string) => `${name}_${part}`;
  const only = (...kinds: string[]) => ({ when: { field: at("type"), is: kinds } });
  const courses = d.sources.includes("courses");
  const entries = entrySources(d);
  const listed = entries.filter((s) => pickable.items[s]?.length);
  const fields: (Field | false)[] = [
    field.select(at("type"), label, [
      ...(optional ? [{ value: "", label: c.t("pages.nothing") }] : []),
      { value: "page", label: c.t("pages.opensPage") },
      { value: "screen", label: c.t("pages.opensScreen") },
      ...(courses ? [{ value: "course", label: c.t("pages.opensCourse") }] : []),
      { value: "url", label: c.t("pages.opensUrl") },
      { value: "sign_out", label: c.t("pages.signsOut") },
      ...(entries.length ? [{ value: "item", label: c.t("pages.opensEntry") }] : []),
    ]),
    field.select(at("page"), c.t("pages.page"), d.draft.pages.map((p) => ({ value: p.slug, label: p.title || p.slug })), only("page")),
    field.select(at("screen"), c.t("pages.screen"), d.screens.filter((s) => !s.alias).map((s) => ({ value: s.value, label: c.k(s.label) })), only("screen")),
    courses && (pickable.items.courses?.length ? field.find(at("course"), c.t("pages.course"), { collection: "design-entries", filter: "courses" }, only("course")) : field.whole(at("course"), c.t("pages.courseId"), { hint: c.t("pages.courseIdHint"), ...only("course") })),
    field.url(at("url"), c.t("pages.webAddress"), only("url")),
    field.switch(at("browser"), c.t("pages.browser"), only("url")),
    entries.length > 0 && (listed.length ? field.find(at("entry"), c.t("phoneLook.entry"), { collection: "design-entries" }, only("item")) : field.select(at("source"), c.t("pages.kind"), entries.map((s) => ({ value: s, label: c.k(SOURCE_NAMES[s]) })), only("item"))),
    entries.length > 0 && !listed.length && field.text(at("id"), c.t("pages.entryId"), { max: 64, ...only("item") }),
  ];
  return {
    fields: fields.filter((f): f is Field => Boolean(f)),
    values: (x) => {
      const a = x[name] as Tap | null | undefined;
      const entry = a?.type === "item" && a.item ? `${a.item.source}:${a.item.id}` : "";
      return {
        [at("type")]: a?.type ?? "",
        [at("page")]: a?.page_slug ?? "",
        [at("screen")]: a?.screen ?? "",
        ...(courses ? { [at("course")]: pickable.items.courses?.length ? (a?.course_id ? `courses:${a.course_id}` : "") : text(a?.course_id) } : {}),
        [at("url")]: a?.url ?? "",
        [at("browser")]: a?.open_in === "browser" ? "on" : "",
        ...(!entries.length ? {} : listed.length ? { [at("entry")]: entry } : { [at("source")]: a?.item?.source ?? entries[0]!, [at("id")]: a?.item?.id ?? "" }),
      };
    },
    read: ({ values }, x) => {
      const before = x[name] as Tap | null | undefined;
      const now = tapOf((part) => (values[at(part)] ?? "").trim(), entries[0]);
      // What only Studio sets for the same target stays (a category of the shop, how a web page shows).
      const same = before && now && before.type === now.type && before.screen === now.screen && before.url === now.url && before.open_in === (now.open_in ?? before.open_in) && before.type !== "item";
      return { [name]: same ? { ...before, ...now } : now };
    },
  };
}

function tapOf(value: (part: string) => string, source: ItemSource | undefined): Tap | null {
  const type = value("type") as Tap["type"] | "";
  switch (type) {
    case "page":
      return { type, page_slug: value("page") };
    case "screen":
      return { type, screen: value("screen") as Tap["screen"] };
    case "course":
      return { type, course_id: Number(value("course").replace(/^courses:/, "").replace(/\D/g, "")) || null };
    case "url":
      return { type, url: value("url"), open_in: value("browser") === "on" ? "browser" : "in_app" };
    case "sign_out":
      return { type };
    case "item": {
      const [from, ...id] = value("entry").split(":");
      return { type, item: value("entry") ? { source: from as ItemSource, id: id.join(":") } : { source: (value("source") || source) as ItemSource, id: value("id") } };
    }
    default:
      return null;
  }
}

/** What a tap does, in words; `problem` when this app doesn't have it. */
export function tapWords(c: Content, d: Design, a: Tap | null | undefined, pickable?: Pickable): { text: string; problem: string | null } | null {
  if (!a) return null;
  const problem = actionProblem(a, d.screens, d.sources);
  const named = (source: ItemSource, id: string) => pickable?.items[source]?.find((e) => e.id === id)?.title || id;
  const said =
    a.type === "page"
      ? `${c.t("pages.opensPage")}: ${d.draft.pages.find((p) => p.slug === a.page_slug)?.title ?? a.page_slug ?? ""}`
      : a.type === "screen"
        ? `${c.t("pages.opensScreen")}: ${c.k(d.screens.find((s) => s.value === a.screen)?.label ?? screenName(a.screen ?? ""))}`
        : a.type === "course"
          ? `${c.t("pages.opensCourse")}: ${named("courses", String(a.course_id ?? ""))}`
          : a.type === "url"
            ? `${c.t("pages.opensUrl")}: ${a.url ?? ""}`
            : a.type === "sign_out"
              ? c.t("pages.signsOut")
              : `${c.t("pages.opensEntry")}: ${a.item ? `${c.k(SOURCE_NAMES[a.item.source])}, ${named(a.item.source, a.item.id)}` : ""}`;
  return { text: said, problem: problem ? c.k(problem) : null };
}

/** The names of what is chosen in the `find` fields of a form, and choices this app no longer has, added to their options. */
export function named(env: Env, fields: Field[], values: Record<string, string>, rows: Record<string, Record<string, string>[]>): Field[] {
  const { c, d, pickable } = env;
  const entry = (id: string): Option | null => {
    const [source, ...rest] = id.split(":");
    const found = pickable.items[source as ItemSource]?.find((e) => e.id === rest.join(":"));
    return found ? { value: id, label: found.title || found.id } : { value: id, label: rest.join(":") };
  };
  const one = (f: Field, used: string[]): Field => {
    const now = [...new Set(used.filter(Boolean))];
    if (f.type === "find" && f.from?.collection === "design-entries") return { ...f, options: now.map(entry).filter((o): o is Option => o !== null) };
    if (f.type !== "select") return f;
    const missing = now.filter((v) => !f.options?.some((o) => o.value === v));
    if (!missing.length) return f;
    const label = (v: string) => (f.name.endsWith("_screen") ? c.t("pages.notInApp", { screen: c.k(d.screens.find((s) => s.value === v)?.label ?? screenName(v)) }) : f.name.endsWith("icon") ? iconLabel(v, (key) => c.t(key)) : v in SOURCE_NAMES ? c.k(SOURCE_NAMES[v as ItemSource]) : v);
    return { ...f, options: [...missing.map((value) => ({ value, label: label(value) })), ...(f.options ?? [])] };
  };
  return fields.map((f) => (f.type === "rows" ? { ...f, fields: f.fields!.map((inner) => one(inner, (rows[f.name] ?? []).map((r) => r[inner.name] ?? ""))) } : one(f, [values[f.name] ?? ""])));
}

/** A list inside a block (slides, links, questions…): each entry with its own parts, moved, removed or added. */
export function entries(name: string, label: string, hint: string, max: number, part: Part, made: (taken: Item[]) => Item = () => ({})): Part {
  return {
    fields: [field.rows(name, label, part.fields, max, { hint })],
    values: () => ({}),
    rows: (x) => ({ [name]: list(x[name]).map((e, i) => ({ id: String(i), ...part.values(e) })) }),
    read: ({ rows }, x) => {
      const before = list(x[name]);
      const out: Item[] = [];
      for (const row of rows[name] ?? []) {
        // One that was there keeps what this form doesn't show.
        const old = row.id !== undefined ? before[Number(row.id)] : undefined;
        const base = old ?? made([...before, ...out]);
        out.push({ ...base, ...part.read({ values: row, rows: {}, many: {} }, base) });
      }
      return { [name]: out };
    },
  };
}

/** A day and a time in the app's time zone; `of`: where it is kept, when that isn't the thing itself. */
export const moment = (env: Env, name: string, label: string, { hint, key = name, of = (x) => x }: { hint?: string; key?: string; of?: (x: Item) => Item | null } = {}): Part => ({
  fields: [field.datetime(name, label, hint ? { hint } : {})],
  values: (x) => {
    const at = text(of(x)?.[key]);
    return { [name]: at && !Number.isNaN(Date.parse(at)) ? localDateTimeValue(new Date(at), env.d.zone) : "" };
  },
  read: ({ values }) => ({ [key]: iso(values[name], env.d.zone) }),
});
export const iso = (value: string | undefined, zone: string): string | null => readLocalDateTime(value ?? "", zone)?.toISOString().replace(/\.\d{3}Z$/, "Z") ?? null;

/** The form of a part with what is saved in `x`. */
export function formWith(env: Env, part: Part, x: Item): { fields: Field[] } & FormValues {
  const values = part.values(x);
  const rows = part.rows?.(x) ?? {};
  return { fields: named(env, part.fields, values, rows), values, rows };
}

// ——— As it reads ———

const shown = (f: Field, values: Record<string, string>) => !f.when || f.when.is.includes(values[f.when.field] ?? "");

/** A saved part as its page shows it: each setting in words, each entry of its lists as a line. */
export function read(env: Env, part: Part, x: Item): Section[] {
  const { c } = env;
  const { fields, values, rows = {} } = formWith(env, part, x);
  const out: Section[] = [];
  const said = (f: Field, all: Record<string, string>): string => {
    const v = all[f.name] ?? "";
    if (f.type === "switch") return v === "on" ? c.t("phoneLook.yes") : "";
    if (f.type === "place") return all[`${f.name}.lat`] ? `${all[`${f.name}.lat`]}, ${all[`${f.name}.lng`]}` : "";
    if (f.type === "datetime") return v.replace("T", " ");
    if (f.type === "many") return v ? (JSON.parse(v) as string[]).map((one) => f.options?.find((o) => o.value === one)?.label ?? one).join(c.lang === "ar" ? "، " : ", ") : "";
    if (f.type === "info" || f.type === "file" || f.type === "secret") return "";
    if (!v) return "";
    return f.type === "select" || f.type === "find" ? (f.options?.find((o) => o.value === v)?.label ?? v) : v;
  };
  for (const f of fields) {
    if (f.section || !out.length) out.push({ title: f.section ?? null, facts: [] });
    if (!shown(f, values)) continue;
    if (f.type === "rows") {
      out.push({
        title: f.label,
        lines: (rows[f.name] ?? []).map((row, i): Line => {
          const texts = f.fields!.filter((inner) => shown(inner, row) && !["url", "select", "switch", "find"].includes(inner.type)).map((inner) => said(inner, row)).filter(Boolean);
          const rest = f.fields!.filter((inner) => shown(inner, row) && ["select", "url", "switch", "find"].includes(inner.type) && !/image|photo|icon_url/.test(inner.name)).map((inner) => (said(inner, row) ? `${inner.label}: ${said(inner, row)}` : "")).filter(Boolean);
          const image = ["image_url", "photo_url", "icon_url"].map((n) => row[n]).find(Boolean) ?? null;
          return { title: texts[0] || String(i + 1), detail: [...texts.slice(1), ...rest].join("\n") || null, image };
        }),
      });
      out.push({ title: null, facts: [] });
      continue;
    }
    const value = said(f, values);
    if (value) out.at(-1)!.facts!.push({ label: f.label, value, ...(f.type === "url" && /^https:/.test(value) ? { kind: "link" as const } : {}) } satisfies Fact);
  }
  return out.filter((s) => s.facts?.length || s.lines?.length);
}

// ——— Its texts in the app's other languages ———

const WHERE = /^(Slide|Link|Quote|Question|Person|Number|Field|Card|Photo) (\d+) (.+)$/;

/** 56 "Home › block 2 › heading": each part in the dashboard's language when its words are known. */
export function whereIn(c: Content, where: string, from = 0): string {
  return where
    .split(" › ")
    .slice(from)
    .map((part) => {
      const entry = WHERE.exec(part);
      const words = entry ? `${c.k(entry[1]!)} ${entry[2]} ${c.k(entry[3]!)}` : c.k(part);
      return words.charAt(0).toUpperCase() + words.slice(1);
    })
    .join(" › ");
}

/**
 * "Edit texts in" of the dashboard's editor: a button for each of the app's
 * other languages, with every text of one thing in it. `has`: which rows of
 * the Languages page are its own; `from`: how much of where they are goes
 * without saying here.
 */
export function textsIn(c: Content, draft: LayoutContent, has: (rowId: string) => boolean, from: number): Action[] {
  const def = draft.languages.default;
  return draft.languages.available
    .filter((lang) => lang !== def)
    .flatMap((lang) => {
      const rows = contentRows(draft, lang).filter((r) => has(r.id));
      if (!rows.length) return [];
      const language = appLanguageName(lang, c.lang);
      const values = Object.fromEntries(rows.map((r) => [r.id, r.value]));
      return [
        {
          id: `texts-${lang}`,
          label: c.t("phoneLook.textsIn", { language }),
          fields: rows.map((r, i) => (r.source.length > 60 || r.html ? field.long : field.text)(r.id, whereIn(c, r.where, from), { hint: [r.source, r.builtin && !r.value ? c.t("phoneLook.nowShows", { text: r.builtin }) : null].filter(Boolean).join("\n"), ...(i ? {} : { section: language }) })),
          values,
        } satisfies Action,
      ];
    });
}

/** One of the Languages page's answers, as a form's. */
export const textActs: Record<string, Act> = Object.fromEntries(
  LOCALES.map(({ code }) => [
    `texts-${code}`,
    {
      ...sends,
      action: runs((x) =>
        withUndo(x, async () => {
          const r = await saveTranslationsAction(code, x.typed.values);
          return r.ok ? { ok: true, message: r.message } : { ok: false, message: r.errors.map(x.c.k).join("\n") };
        }),
      ),
    } satisfies Act,
  ]),
);


