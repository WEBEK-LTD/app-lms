import type { DataStore } from "../../data/store";
import type { CatalogCurrency } from "../../data/types";
import { countryName } from "../../account/country";
import { csvCell } from "../../analytics/csv";
import { dayOf, dayRange } from "../../analytics/days";
import { centsToDecimal } from "../../catalog/money";
import { demoClientId } from "../../demo/apps";
import { hourOf, REPORT_ZONE, type Period } from "../../site-analytics/period";

/**
 * 300 What the business pages of Admin › Analytics share: a period cut into
 * days (or months when it is long), the hours and weekdays, counting by a
 * name, and their CSV. Pure functions over lean rows (data/business-types.ts);
 * days and hours are the team's, Cairo's, as on every page of the section.
 */

export interface Days {
  from: string;
  to: string;
}

/** Longer than this, a chart shows months: a column a day would be too thin to read. */
export const LONGEST_BY_DAY = 92;

export interface Slots {
  by: "day" | "month";
  /** YYYY-MM-DD or YYYY-MM, oldest first. */
  keys: string[];
  /** What each is called: "12 Dec", "Dec 2026". */
  names: string[];
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const monthName = (month: string) => `${MONTHS[Number(month.slice(5, 7)) - 1]} ${month.slice(0, 4)}`;
const dayName = (day: string) => `${Number(day.slice(8, 10))} ${MONTHS[Number(day.slice(5, 7)) - 1]}`;

/** The days of these dates, or the months of a long period; `by` keeps the period before cut as the period is. */
export function slotsOf(days: Days, by?: Slots["by"]): Slots {
  const all = dayRange(days.from, days.to);
  if ((by ?? (all.length > LONGEST_BY_DAY ? "month" : "day")) === "day") return { by: "day", keys: all, names: all.map(dayName) };
  const keys = [...new Set(all.map((d) => d.slice(0, 7)))];
  return { by: "month", keys, names: keys.map(monthName) };
}

/** The slot of a day (YYYY-MM-DD). */
const slotOf = (slots: Slots, day: string) => (slots.by === "day" ? day : day.slice(0, 7));

/** Totals by slot, zeros included: `rows` are already the period's. */
export function inSlots<T>(rows: readonly T[], slots: Slots, day: (row: T) => string | null, value: (row: T) => number = () => 1): number[] {
  const index = new Map(slots.keys.map((k, i) => [k, i]));
  const sums = slots.keys.map(() => 0);
  for (const row of rows) {
    const at = day(row);
    const i = at === null ? undefined : index.get(slotOf(slots, at));
    if (i !== undefined) sums[i] = sums[i]! + value(row);
  }
  return sums;
}

/** The team's day now: the one a chart shows as not over yet. */
export const todayThere = () => dayOf(new Date(), REPORT_ZONE);

/** The team's day of a moment. */
export const teamDay = (at: Date) => dayOf(at, REPORT_ZONE);

export const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
export const WEEKDAY_SHORT = WEEKDAYS.map((d) => d.slice(0, 3));
/** 0 (Monday) to 6 (Sunday), of the team's day. */
export function weekdayOf(at: Date): number {
  return (new Date(`${teamDay(at)}T00:00:00Z`).getUTCDay() + 6) % 7;
}

export const HOURS = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, "0")}:00`);

/** How many (or how much) at each hour of the day and on each weekday. */
export function rhythm<T>(rows: readonly T[], at: (row: T) => Date, value: (row: T) => number = () => 1): { hours: number[]; weekdays: number[] } {
  const hours = HOURS.map(() => 0);
  const weekdays = WEEKDAYS.map(() => 0);
  for (const row of rows) {
    const when = at(row);
    hours[hourOf(when)]! += value(row);
    weekdays[weekdayOf(when)]! += value(row);
  }
  return { hours, weekdays };
}

export interface Tally {
  key: string;
  count: number;
}

/** Rows by a name, most first. */
export function tally<T>(rows: readonly T[], key: (row: T) => string, value: (row: T) => number = () => 1): Tally[] {
  const sums = new Map<string, number>();
  for (const row of rows) sums.set(key(row), (sums.get(key(row)) ?? 0) + value(row));
  return [...sums].map(([k, count]) => ({ key: k, count })).sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));
}

export function groupBy<T>(rows: readonly T[], key: (row: T) => string): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const row of rows) {
    const list = groups.get(key(row));
    if (list) list.push(row);
    else groups.set(key(row), [row]);
  }
  return groups;
}

/** A country's name in English; "Not known" without one. */
export function countryLabel(code: string | null | undefined): string {
  return code && code !== "unknown" ? countryName(code, "en") : "Not known";
}

const LANGUAGES = new Intl.DisplayNames(["en"], { type: "language" });
export function languageLabel(code: string | null | undefined, unknown = "Not known"): string {
  if (!code || code === "unknown") return unknown;
  try {
    return LANGUAGES.of(code) ?? code;
  } catch {
    return code;
  }
}

/** Percent with one decimal; null of nothing. */
export function share(part: number, whole: number): number | null {
  return whole > 0 ? Math.round((part / whole) * 1000) / 10 : null;
}
export const shareText = (value: number | null) => (value === null ? "–" : `${value}%`);
/** A share of a whole there may have been none of: "–" then, never a 0% nobody measured. */
export const shareOf = (part: number, whole: number) => shareText(share(part, whole));

/**
 * The moment `now`, and the demo account, whose apps and payments are ours and never counted.
 * A page and its CSV read the same way.
 */
export interface Reading {
  store: DataStore;
  period: Period;
  now: Date;
}
export const demoIdOf = (store: DataStore) => demoClientId(store);

// The CSV --------------------------------------------------------------------

/** One table of a page's CSV: every row of it, also those a long list leaves out on the page. */
export interface CsvTable {
  title: string;
  head: string[];
  rows: (string | number | null)[][];
}

/** Money in a CSV: the amount in units ("1234.50") in its own column, its currency in another. */
export const csvMoney = (cents: number, currency: string) => centsToDecimal(cents, currency as CatalogCurrency);

/** What a page's CSV is called. */
export const businessCsvName = (name: string, period: Period) => `yallapp-analytics-${name}-${period.from}-to-${period.to}.csv`;

/** A page's tables one after the other, each under its title, with an empty line between them; what period it is, first. */
export function businessCsv(page: string, period: Period, tables: CsvTable[]): string {
  const lines = [[page], ["From", period.from], ["To", period.to], ["Compared with", `${period.before.from} to ${period.before.to}`], ["Days and hours", REPORT_ZONE]].map((row) => row.map(csvCell).join(","));
  for (const table of tables) {
    lines.push("", csvCell(table.title), table.head.map(csvCell).join(","));
    if (table.rows.length === 0) lines.push("Nothing in this period");
    for (const row of table.rows) lines.push(row.map(csvCell).join(","));
  }
  // The mark tells a spreadsheet the names are UTF-8 (Arabic ones).
  return `\ufeff${lines.join("\r\n")}\r\n`;
}
