import { appString, builtInString } from "../../i18n/app-strings";
import { parseIcu, type IcuNode } from "../../i18n/icu";
import type { ScreenSample } from "../../studio/screen-sample";

/**
 * 295.13 What a screen's sample is written with: the app's own words by
 * their key (every one of mobile/lib/l10n, lib/i18n/app-strings.json), the
 * sample's own (a pupil's name, a question) in the three languages of
 * Yallapp's templates, and days counted from today.
 */
export type SampleLang = "en" | "ar" | "tr";

export interface Say {
  lang: SampleLang;
  /** The app's own word, with what it is about filled in. */
  w: (key: string, about?: Record<string, string | number>) => string;
  /** The sample's own. */
  t: (en: string, ar: string, tr: string) => string;
  /** "Sun 28 Dec", that many days from today; it stays on one line. */
  date: (days: number) => string;
  /** The same, of a school's days: Sunday to Thursday. */
  schoolDate: (days: number) => string;
  /** "28" and "Sun", of a school's days. */
  schoolDay: (days: number) => [string, string];
  /** The names of a school's week, short. */
  schoolWeek: () => string[];
  /** This month, for `kind: "month"`. */
  month: () => { name: string; weekdays: string[]; first: number; days: number; on: number };
}

export type Samples = Record<string, (say: Say) => ScreenSample>;

const LOCALE: Record<SampleLang, string> = { en: "en-GB", ar: "ar-EG-u-nu-latn", tr: "tr-TR" };
/** The first column of a month: Sunday, and Monday in Turkish. */
const WEEK_FROM: Record<SampleLang, number> = { en: 0, ar: 0, tr: 1 };
const DAY = 86_400_000;

function filled(nodes: readonly IcuNode[], about: Record<string, string | number>, lang: SampleLang): string {
  return nodes
    .map((n) => {
      if (typeof n === "string") return n;
      const value = about[n.name];
      if (n.kind === "arg") return value === undefined ? "" : String(value);
      const key = n.kind === "plural" ? (n.options[`=${value}`] ? `=${value}` : new Intl.PluralRules(lang).select(Number(value))) : String(value);
      return filled(n.options[key] ?? n.options.other ?? [], about, lang);
    })
    .join("");
}

/** The app's word for `key`, as the app fills it in; what it hasn't: nothing (tests/unit/phase295-screen-samples.test.ts). */
export function appWord(key: string, about: Record<string, string | number>, lang: SampleLang): string {
  const entry = appString(key);
  const text = entry ? (builtInString(entry, lang) ?? entry.en) : "";
  return text.includes("{") ? filled(parseIcu(text), about, lang) : text;
}

export function sayIn(lang: SampleLang, now: Date): Say {
  const format = (options: Intl.DateTimeFormatOptions) => {
    const f = new Intl.DateTimeFormat(LOCALE[lang], { ...options, timeZone: "UTC" });
    return (d: Date) => f.format(d);
  };
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const at = (days: number) => new Date(today + days * DAY);
  /** The day that many school days from today; today itself, or the next one a school is open. */
  const school = (days: number): Date => {
    const open = (d: Date) => d.getUTCDay() < 5;
    let d = at(0);
    while (!open(d)) d = new Date(d.getTime() + DAY);
    for (let left = Math.abs(days); left > 0; ) {
      d = new Date(d.getTime() + Math.sign(days) * DAY);
      if (open(d)) left--;
    }
    return d;
  };
  const parts = format({ weekday: "short", day: "numeric", month: "short" });
  const full = (d: Date) => parts(d).replaceAll(" ", "\u00a0");
  const weekday = format({ weekday: "short" });
  const letter = format({ weekday: lang === "ar" ? "short" : "narrow" });
  // 4 January 1970 was a Sunday.
  const week = (from: number, count: number, name: (d: Date) => string) => Array.from({ length: count }, (_, i) => name(new Date((3 + from + i) * DAY)));
  return {
    lang,
    w: (key, about = {}) => appWord(key, about, lang),
    t: (en, ar, tr) => ({ en, ar, tr })[lang],
    date: (days) => full(at(days)),
    schoolDate: (days) => full(school(days)),
    schoolDay: (days) => [String(school(days).getUTCDate()), weekday(school(days))],
    schoolWeek: () => week(0, 5, weekday),
    month: () => {
      const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
      return {
        name: format({ month: "long", year: "numeric" })(start),
        weekdays: week(WEEK_FROM[lang], 7, letter),
        first: (start.getUTCDay() - WEEK_FROM[lang] + 7) % 7,
        days: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0)).getUTCDate(),
        on: now.getUTCDate(),
      };
    },
  };
}
