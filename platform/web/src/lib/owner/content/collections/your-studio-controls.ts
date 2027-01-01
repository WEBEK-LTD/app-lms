import { freeFont } from "../../../fonts/catalog";
import { appLanguageName } from "../../../i18n/language-names";
import { iconLabel } from "../../../pages/icon-labels";
import { PAGE_ICONS } from "../../../pages/icons";
import { hasPlaceholder, translationState } from "../../../pages/template-translations";
import type { Translations } from "../../../pages/types";
import { field, section } from "../build";
import type { Content, Field, Option, Picture, Sent } from "../types";
import { keep, wrong } from "./your-studio-draft";

/**
 * 326 The inspector's controls for the phone: each one knows its field, what
 * it starts with and how it changes the element. A value left as it was
 * shown changes nothing, so an element keeps what its template gave it.
 */

/** What was sent, by the names a part of the form has. */
export class Answers {
  constructor(
    readonly c: Content,
    private readonly sent: Sent,
    private readonly prefix = "",
  ) {}
  name(name: string): string {
    return this.prefix + name;
  }
  text(name: string): string {
    return (this.sent.values[this.name(name)] ?? "").trim();
  }
  on(name: string): boolean {
    return this.sent.values[this.name(name)] === "on";
  }
  rows(name: string): Record<string, string>[] {
    return this.sent.rows[this.name(name)] ?? [];
  }
  many(name: string): string[] {
    return this.sent.many[this.name(name)] ?? [];
  }
  picture(name: string): { kept: string[]; added: File[] } {
    return this.sent.pictures[this.name(name)] ?? { kept: [], added: [] };
  }
  under(key: string): Answers {
    return new Answers(this.c, this.sent, `${this.prefix}${key}.`);
  }
}

export interface Control<T> {
  fields: (t: T) => Field[];
  values?: (t: T) => Record<string, string>;
  rows?: (t: T) => Record<string, Record<string, string>[]>;
  pictures?: (t: T) => Record<string, Picture[]>;
  apply?: (t: T, v: Answers) => T | Promise<T>;
}

export interface Shown {
  fields: Field[];
  values: Record<string, string>;
  rows: Record<string, Record<string, string>[]>;
  pictures: Record<string, Picture[]>;
}

/** The form of some controls, over what they change. */
export function formOf<T>(t: T, controls: readonly Control<T>[]): Shown {
  return {
    fields: controls.flatMap((x) => x.fields(t)),
    values: Object.assign({}, ...controls.map((x) => x.values?.(t) ?? {})) as Shown["values"],
    rows: Object.assign({}, ...controls.map((x) => x.rows?.(t) ?? {})) as Shown["rows"],
    pictures: Object.assign({}, ...controls.map((x) => x.pictures?.(t) ?? {})) as Shown["pictures"],
  };
}

export async function applied<T>(t: T, controls: readonly Control<T>[], v: Answers): Promise<T> {
  let out = t;
  for (const control of controls) out = (await control.apply?.(out, v)) ?? out;
  return out;
}

/** The first field starts a section of the form. */
export function titled<T>(title: string, controls: readonly (Control<T> | null | false)[]): Control<T>[] {
  const kept = controls.filter((x): x is Control<T> => Boolean(x));
  return kept.map((x, i) => (i === 0 ? { ...x, fields: (t) => section(title, x.fields(t)) } : x));
}

/** Shown only while another field has one of these values. */
export const when = <T>(name: string, is: readonly string[], controls: readonly (Control<T> | null | false)[]): Control<T>[] => controls.filter((x): x is Control<T> => Boolean(x)).map((x) => ({ ...x, fields: (t) => x.fields(t).map((f) => (f.when ? f : { ...f, when: { field: name, is: [...is] } })) }));

const renamed = (key: string) => (f: Field): Field => ({ ...f, name: `${key}.${f.name}`, ...(f.when ? { when: { ...f.when, field: `${key}.${f.when.field}` } } : {}), ...(f.type === "checks" ? { options: (f.options ?? []).map((o) => ({ ...o, value: `${key}.${o.value}` })) } : {}) });
const under = <V>(key: string, map: Record<string, V>) => Object.fromEntries(Object.entries(map).map(([name, value]) => [`${key}.${name}`, value]));
const empty = (value: object) => Object.values(value).every((v) => v === undefined);

/** Controls of an object inside (`progress`, `surface`), which goes when nothing is left in it. */
export function inside<T extends object, K extends keyof T & string>(key: K, controls: readonly Control<NonNullable<T[K]>>[], start?: NonNullable<T[K]>): Control<T> {
  type Inner = NonNullable<T[K]>;
  const of = (t: T): Inner => t[key] ?? start ?? ({} as Inner);
  const shown = (t: T) => formOf(of(t), controls);
  return {
    fields: (t) => shown(t).fields.map(renamed(key)),
    values: (t) => under(key, shown(t).values),
    rows: (t) => under(key, shown(t).rows),
    pictures: (t) => under(key, shown(t).pictures),
    apply: async (t, v) => {
      const was = of(t);
      const next = await applied(was, controls, v.under(key));
      return next === was ? t : put(t, key, empty(next as object) ? undefined : next);
    },
  };
}

/** An object a switch puts there (a shade, a ticket's edge) with what it starts as, and its own controls while it is on. */
export function optional<T extends object, K extends keyof T & string>(key: K, label: string, start: NonNullable<T[K]>, controls: readonly Control<NonNullable<T[K]>>[], more: Partial<Field> = {}): Control<T>[] {
  const name = `${key}.on`;
  const inner = inside<T, K>(key, controls, start);
  return [
    { fields: () => [field.switch(name, label, more)], values: (t) => ({ [name]: t[key] ? "on" : "" }) },
    {
      ...inner,
      fields: (t) => inner.fields(t).map((f) => (f.when ? f : { ...f, when: { field: name, is: ["on"] } })),
      apply: async (t, v) => {
        if (!v.on(name)) return t[key] === undefined || t[key] === null ? t : put(t, key, undefined);
        return inner.apply!(t[key] ? t : put(t, key, start), v);
      },
    },
  ];
}

/** A value set, or its key taken out. */
export function put<T extends object, K extends keyof T>(t: T, key: K, value: T[K] | undefined): T {
  const next = { ...t };
  if (value === undefined) delete next[key];
  else next[key] = value;
  return next;
}

type KeysOf<T, V> = { [K in keyof T & string]-?: NonNullable<T[K]> extends V ? K : never }[keyof T & string];

/** A number as it is typed: a comma or a point. */
export const numberOf = (text: string): number => Number(text.replace(",", "."));
const shownNumber = (n: number) => String(Math.round(n * 10_000) / 10_000);

export interface NumberMore extends Partial<Field> {
  min: number;
  max: number;
  /** What it shows and means when it isn't set. */
  fallback?: number;
  /** The value is kept as `shown * scale` (milliseconds for seconds). */
  scale?: number;
  whole?: boolean;
  /** Taken out when it is the fallback. */
  drop?: boolean;
}

export interface WordsPlace {
  lang: string;
  main: string;
  languages: readonly string[];
}

const STATES = { own: "studio.textOwn", template: "studio.textYallapp", none: "studio.textFollows", stale: "studio.textFollows" } as const;
const HEX = /^#[0-9a-f]{6}$/i;

/** The controls of one kind of thing; every one of them names a key it has. */
export function controlsOf<T extends object>(c: Content, place: WordsPlace) {
  const same = (t: T, v: Answers, control: Control<T>, name: string) => v.text(name) === (control.values!(t)[name] ?? "").trim();
  const set = <K extends keyof T & string>(t: T, key: K, value: unknown): T => put(t, key, value as T[K] | undefined);

  return {
    number(key: KeysOf<T, number>, label: string, { min, max, fallback, scale = 1, whole, drop, ...more }: NumberMore): Control<T> {
      const range = c.t("phoneStudio.range", { min: shownNumber(min), max: shownNumber(max) });
      const control: Control<T> = {
        fields: () => [field[whole ? "whole" : "decimal"](key, label, { ...more, hint: more.hint ? `${more.hint}\n${range}` : range })],
        values: (t) => {
          const n = (t[key] ?? fallback) as number | undefined;
          return { [key]: n === undefined ? "" : shownNumber(n / scale) };
        },
        apply: (t, v) => {
          if (same(t, v, control, key)) return t;
          const text = v.text(key);
          if (!text) return set(t, key, undefined);
          const n = numberOf(text);
          if (!Number.isFinite(n) || n < min || n > max || (whole && !Number.isInteger(n))) throw wrong(v.name(key), range);
          const value = Math.round(n * scale * 10_000) / 10_000;
          return set(t, key, drop && value === fallback ? undefined : value);
        },
      };
      return control;
    },
    /** `off`: what it is kept as when it is off and `on` when it is on; missing, on is true and off is not kept. */
    flag(key: KeysOf<T, boolean | string>, label: string, { on = true, off, start = false, ...more }: { on?: unknown; off?: unknown; start?: boolean } & Partial<Field> = {}): Control<T> {
      const isOn = (t: T) => (t[key] === undefined || t[key] === null ? start : t[key] === on || (on === undefined && t[key] !== off));
      return {
        fields: () => [field.switch(key, label, more)],
        values: (t) => ({ [key]: isOn(t) ? "on" : "" }),
        apply: (t, v) => (v.on(key) === isOn(t) ? t : set(t, key, v.on(key) ? on : off)),
      };
    },
    /** One of several; `start` is what none means, taken out again when chosen. */
    choose(key: KeysOf<T, string | number>, label: string, options: readonly Option[], { start, keepStart, ...more }: { start?: string; keepStart?: boolean } & Partial<Field> = {}): Control<T> {
      const control: Control<T> = {
        fields: () => [field.select(key, label, [...options], more)],
        values: (t) => ({ [key]: t[key] === undefined || t[key] === null ? (start ?? "") : String(t[key]) }),
        apply: (t, v) => {
          if (same(t, v, control, key)) return t;
          const value = v.text(key);
          if (!value || (value === start && !keepStart)) return set(t, key, undefined);
          if (!options.some((o) => o.value === value)) throw wrong(v.name(key), c.t("phoneStudio.choose"));
          return set(t, key, typeof t[key] === "number" ? Number(value) : value);
        },
      };
      return control;
    },
    colour(key: KeysOf<T, string>, label: string, more: Partial<Field> = {}): Control<T> {
      const control: Control<T> = {
        fields: () => [field.colour(key, label, more)],
        values: (t) => ({ [key]: (t[key] as string | null | undefined) ?? "" }),
        apply: (t, v) => {
          if (same(t, v, control, key)) return t;
          const value = v.text(key);
          if (value && !HEX.test(value)) throw wrong(v.name(key), c.t("phoneStudio.colour"));
          return set(t, key, value ? value.toUpperCase() : undefined);
        },
      };
      return control;
    },
    /** A text that is the same in every language (an address, a code). */
    plain(key: KeysOf<T, string>, label: string, { type = "text", clean = (s) => s, none, ...more }: { type?: "text" | "url" | "long"; clean?: (text: string) => string; none?: null } & Partial<Omit<Field, "type">> = {}): Control<T> {
      const control: Control<T> = {
        fields: () => [field[type](key, label, more)],
        values: (t) => ({ [key]: (t[key] as string | null | undefined) ?? "" }),
        apply: (t, v) => (same(t, v, control, key) ? t : set(t, key, clean(v.text(key)) || none)),
      };
      return control;
    },
    /** A text in the language chosen above the page: the main one's is its own, another's a translation. */
    words(key: KeysOf<T, string>, label: string, { long, max, hint, none, ...more }: { long?: boolean; max: number; hint?: string; none?: null } & Partial<Field>): Control<T> {
      const { lang, main, languages } = place;
      const other = lang !== main;
      const own = (t: T) => (t[key] as string | null | undefined) ?? "";
      const translations = (t: T) => (t as { translations?: Translations }).translations;
      const read = (t: T) => (other ? (translations(t)?.[lang]?.[key] ?? "") : own(t));
      const control: Control<T> = {
        fields: (t) => {
          // What the app shows of it in each language is said under it.
          const text = own(t);
          const shown = other ? read(t) || text : text;
          const words = { appName: c.app.appName ?? undefined };
          const states = text.trim() ? (other ? [lang] : languages.filter((l) => l !== main)).map((l) => c.t(STATES[translationState({ translations: translations(t), [key]: text }, key, l, words)], { lang: appLanguageName(l, c.lang) })) : [];
          const said = [hint, other && text ? c.t("phoneStudio.mainText", { text }) : null, hasPlaceholder(shown, words) ? c.t("studio.textPlaceholder") : null, ...states].filter(Boolean).join("\n");
          return [field[long ? "long" : "text"](key, label, { max, ...more, ...(said ? { hint: said } : {}) })];
        },
        values: (t) => ({ [key]: read(t) }),
        apply: (t, v) => {
          const text = v.text(key);
          if (text === read(t).trim()) return t;
          if (!other) return set(t, key, text || none);
          const { [key]: _old, ...rest } = translations(t)?.[lang] ?? {};
          void _old;
          return { ...t, translations: { ...translations(t), [lang]: text ? { ...rest, [key]: text } : rest } };
        },
      };
      return control;
    },
    icon(key: KeysOf<T, string>, label: string, { optional: may = true, start, ...more }: { optional?: boolean; start?: string } & Partial<Field> = {}): Control<T> {
      const iconOf = (t: T) => (t[key] as string | null | undefined) ?? start ?? "";
      const control: Control<T> = {
        fields: (t) => {
          const options = iconOptions(c, may);
          return [field.select(key, label, options.some((o) => o.value === iconOf(t)) ? options : [{ value: iconOf(t), label: iconOf(t) }, ...options], more)];
        },
        values: (t) => ({ [key]: iconOf(t) }),
        apply: (t, v) => (same(t, v, control, key) ? t : set(t, key, v.text(key) || (may ? undefined : t[key]))),
      };
      return control;
    },
    /** A picture: a new one of the phone, one of the app's own or Yallapp's, or none. */
    photo(key: KeysOf<T, string>, label: string, { required, kind = "image", ...more }: { required?: boolean; kind?: "image" | "video" } & Partial<Field> = {}): Control<T> {
      const pick = `${key}.pick`;
      const from = field.find(pick, c.t(kind === "video" ? "phoneStudio.pickVideo" : "phoneStudio.pickPicture"), { collection: "studio-pictures", picks: { kind } }, { options: [], ...(more.when ? { when: more.when } : {}), hint: c.t(kind === "video" ? "phoneStudio.pickVideoHint" : "phoneStudio.pickPictureHint") });
      const url = (t: T) => (t[key] as string | null | undefined) || null;
      if (kind === "video") {
        const plain = this.plain(key, label, { type: "url", none: null, ...(more as Partial<Omit<Field, "type">>) });
        return {
          fields: (t) => [...plain.fields(t), from],
          values: (t) => ({ ...plain.values!(t), [pick]: "" }),
          apply: async (t, v) => {
            const chosen = v.text(pick) ? await keep.chosen(v.text(pick)) : null;
            return chosen ? set(t, key, chosen) : plain.apply!(t, v);
          },
        };
      }
      return {
        fields: () => [field.pictures(key, label, 1, more), from],
        values: () => ({ [pick]: "" }),
        pictures: (t) => ({ [key]: url(t) ? [{ id: "now", url: shownUrl(c, url(t)!) }] : [] }),
        apply: async (t, v) => {
          const { kept, added } = v.picture(key);
          if (added[0]) return set(t, key, await keep.picture(c, added[0]));
          const chosen = v.text(pick) ? await keep.chosen(v.text(pick)) : null;
          if (chosen) return set(t, key, chosen);
          if (kept.length || !url(t)) return t;
          if (required) throw wrong(v.name(key), c.t("phoneStudio.needsPicture"));
          return set(t, key, null);
        },
      };
    },
    /** One of the free fonts, or the project's own; none is the app's. */
    font(key: KeysOf<T, string>, label: string, more: Partial<Field> = {}): Control<T> {
      const control: Control<T> = {
        fields: (t) => [field.find(key, label, { collection: "app-fonts" }, { options: t[key] ? [{ value: String(t[key]), label: freeFont(String(t[key]))?.family ?? String(t[key]) }] : [], hint: c.t("phoneStudio.fontNone"), ...more })],
        values: (t) => ({ [key]: (t[key] as string | null | undefined) ?? "" }),
        apply: (t, v) => (same(t, v, control, key) ? t : set(t, key, v.text(key) || undefined)),
      };
      return control;
    },
    /** The parts a thing leaves out (`hide`), asked as the parts it shows. */
    shows(key: keyof T & string, label: string, parts: readonly Option[], more: Partial<Field> = {}): Control<T> {
      const hidden = (t: T) => (t[key] as readonly string[] | undefined) ?? [];
      const name = (part: string) => `${key}.${part}`;
      return {
        fields: () => [field.checks(key, label, parts.map((p) => ({ value: name(p.value), label: p.label })), more)],
        values: (t) => Object.fromEntries(parts.map((p) => [name(p.value), hidden(t).includes(p.value) ? "" : "on"])),
        apply: (t, v) => {
          const hide = [...hidden(t).filter((p) => !parts.some((x) => x.value === p) || !v.on(name(p))), ...parts.map((p) => p.value).filter((p) => !v.on(name(p)) && !hidden(t).includes(p))];
          return hide.join() === hidden(t).join() ? t : set(t, key, hide);
        },
      };
    },
    /** Words in every language of the app at once, by language (`{ en, ar }`). */
    texts(key: keyof T & string, label: (language: string) => string, { max, long, languages, ...more }: { max: number; long?: boolean; languages: readonly string[] } & Partial<Field>): Control<T> {
      const of = (t: T) => (t[key] as Record<string, string> | undefined) ?? {};
      const name = (lang: string) => `${key}.${lang}`;
      return {
        fields: () => languages.map((l) => field[long ? "long" : "text"](name(l), label(appLanguageName(l, c.lang)), { max, ...more })),
        values: (t) => Object.fromEntries(languages.map((l) => [name(l), of(t)[l] ?? ""])),
        apply: (t, v) => {
          if (languages.every((l) => v.text(name(l)) === (of(t)[l] ?? "").trim())) return t;
          const next = { ...of(t) };
          for (const l of languages) {
            if (v.text(name(l))) next[l] = v.text(name(l));
            else delete next[l];
          }
          return set(t, key, next);
        },
      };
    },
    info(name: string, text: string, more: Partial<Field> = {}): Control<T> {
      return { fields: () => [field.info(name, text, more)] };
    },
  };
}

export const iconOptions = (c: Content, optional_ = true): Option[] => [...(optional_ ? [{ value: "", label: c.t("studio.none") }] : []), ...PAGE_ICONS.map((name) => ({ value: name as string, label: iconLabel(name, (key) => c.t(key)) }))];

/** A page's picture as the phone can open it. */
export const shownUrl = (c: Content, url: string | null | undefined): string | null => (!url ? null : url.startsWith("/") ? c.link(url) : url);
