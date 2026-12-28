import { addDays, dayOf, daysBetween, isDay } from "../analytics/days";

/**
 * 300 The period every page of Admin › Analytics shows, from its address
 * (`p`, or `from` and `to`), and the one before it, as long, to compare with.
 * Days and hours are the team's, Cairo's, wherever the visitor was.
 */
export const REPORT_ZONE = "Africa/Cairo";
export const REPORT_ZONE_NAME = "Cairo time";

export const PERIODS = [
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "7", label: "7 days" },
  { key: "30", label: "30 days" },
  { key: "90", label: "90 days" },
  { key: "month", label: "This month" },
  { key: "last-month", label: "Last month" },
  { key: "365", label: "12 months" },
] as const;
export type PeriodKey = (typeof PERIODS)[number]["key"] | "custom";

/** The longest period: what is kept (RAW_MONTHS in ./types). */
const MAX_DAYS = 760;

export interface Period {
  key: PeriodKey;
  /** YYYY-MM-DD, both included. */
  from: string;
  to: string;
  days: number;
  /** The period before it, as long. */
  before: { from: string; to: string };
  /** "30 days", or the two dates. */
  label: string;
  /** "vs the 30 days before". */
  against: string;
  today: string;
}

export type Params = Record<string, string | string[] | undefined>;

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export function dayLabel(day: string, year = false): string {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(year ? { year: "numeric" } : {}), timeZone: "UTC" });
}

export function periodFrom(params: Params, now: Date): Period {
  const today = dayOf(now, REPORT_ZONE);
  let key: PeriodKey = PERIODS.find((p) => p.key === one(params.p))?.key ?? "30";
  let from = addDays(today, -29);
  let to = today;
  const askedFrom = one(params.from);
  const askedTo = one(params.to);
  if (isDay(askedFrom) && isDay(askedTo)) {
    key = "custom";
    [from, to] = askedFrom <= askedTo ? [askedFrom, askedTo] : [askedTo, askedFrom];
    if (to > today) to = today;
    if (from > to) from = to;
    if (daysBetween(from, to) > MAX_DAYS) from = addDays(to, 1 - MAX_DAYS);
  } else if (key === "today") from = today;
  else if (key === "yesterday") from = to = addDays(today, -1);
  else if (key === "month") from = `${today.slice(0, 7)}-01`;
  else if (key === "last-month") {
    to = addDays(`${today.slice(0, 7)}-01`, -1);
    from = `${to.slice(0, 7)}-01`;
  } else from = addDays(today, 1 - Number(key));
  const days = daysBetween(from, to);
  const before = { from: addDays(from, -days), to: addDays(from, -1) };
  const named = PERIODS.find((p) => p.key === key)?.label;
  return {
    key,
    from,
    to,
    days,
    before,
    label: named ?? `${dayLabel(from, true)} – ${dayLabel(to, true)}`,
    against: days === 1 ? `vs ${dayLabel(before.from)}` : `vs the ${days} days before`,
    today,
  };
}

/** Whether a moment falls in these days (Cairo's). */
export function inDays(at: Date | null | undefined, days: { from: string; to: string }): boolean {
  if (!at) return false;
  const day = dayOf(at, REPORT_ZONE);
  return day >= days.from && day <= days.to;
}

/** A moment safely before the first day, for the store's `since` reads (the zone's offset included). */
export function sinceOf(day: string): Date {
  return new Date(Date.parse(`${day}T00:00:00Z`) - 86_400_000);
}

/** The hour of a moment, 0 to 23, Cairo's. */
const HOUR = new Intl.DateTimeFormat("en-GB", { timeZone: REPORT_ZONE, hour: "2-digit", hourCycle: "h23" });
export function hourOf(at: Date): number {
  return Number(HOUR.format(at));
}

/** The query that keeps the period (and the filters given) in a link. */
export function periodQuery(period: Period, more: Record<string, string | null | undefined> = {}): string {
  const query = new URLSearchParams();
  if (period.key === "custom") {
    query.set("from", period.from);
    query.set("to", period.to);
  } else if (period.key !== "30") query.set("p", period.key);
  for (const [name, value] of Object.entries(more)) if (value) query.set(name, value);
  const text = query.toString();
  return text ? `?${text}` : "";
}

/** The change from the period before, in percent; null when there was nothing to compare with. */
export function change(now: number, before: number): number | null {
  return before > 0 ? Math.round(((now - before) / before) * 100) : null;
}

/** "1h 04m", "3m 12s", "45s". */
export function duration(seconds: number): string {
  const s = Math.round(seconds);
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`;
  return `${Math.floor(s / 3600)}h ${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}m`;
}

export function percent(part: number, whole: number): string {
  if (!whole) return "0%";
  const value = (part / whole) * 100;
  return `${value > 0 && value < 10 ? Math.round(value * 10) / 10 : Math.round(value)}%`;
}

export const count = (n: number) => n.toLocaleString("en-US");
