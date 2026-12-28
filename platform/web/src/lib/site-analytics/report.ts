import { dayRange } from "../analytics/days";
import type { DataStore } from "../data/store";
import { CLICK_NAMES } from "./clicks";
import { FILTER_PARAMS, type FilterParam } from "./filters";
import { dayLabel, type Params, type Period } from "./period";
import { AREA_NAMES, CHANNEL_NAMES, CHANNELS, DEVICE_NAMES, DEVICES, SITE_AREAS, type Channel, type Device, type SiteArea, type SpeedRow, type VisitFilter, type VisitGroup, type VisitKey, type VisitTotals } from "./types";

/** 300 What the website's pages of Admin › Analytics read: the filters in their address, and the sums for the period and the one before. */

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)?.trim() || undefined;
const among = <T extends string>(value: string | undefined, all: readonly T[]) => all.find((v) => v === value);

export type { FilterParam };
export type FilterValues = Partial<Record<FilterParam, string>>;

export function filterValues(params: Params): FilterValues {
  const values: FilterValues = {};
  for (const name of FILTER_PARAMS) {
    const value = one(params[name])?.slice(0, 160);
    if (value) values[name] = value;
  }
  // Anything but our own words is dropped, so the page never says it shows what it doesn't.
  if (!among(values.area, SITE_AREAS) || values.area === "website") delete values.area;
  if (values.channel && !among(values.channel, CHANNELS)) delete values.channel;
  if (values.device && !among(values.device, DEVICES)) delete values.device;
  if (values.country && values.country !== "-" && !/^[A-Z]{2}$/.test(values.country)) delete values.country;
  return values;
}

export function filterOf(values: FilterValues): VisitFilter {
  return {
    area: (values.area as SiteArea | undefined) ?? "website",
    country: values.country,
    city: values.city,
    channel: values.channel as Channel | undefined,
    source: values.source,
    campaign: values.campaign,
    device: values.device as Device | undefined,
    os: values.os,
    browser: values.browser,
    language: values.lang,
    path: values.page,
  };
}

const regions = new Intl.DisplayNames(["en"], { type: "region" });
const languages = new Intl.DisplayNames(["en"], { type: "language" });

export function countryName(code: string | null): string {
  if (!code || code === "-") return "Not known";
  try {
    return regions.of(code) ?? code;
  } catch {
    return code;
  }
}

export function languageName(code: string | null): string {
  if (!code || code === "-") return "Not said";
  try {
    return languages.of(code) ?? code;
  } catch {
    return code;
  }
}

/** A group's value in words. */
export function nameOf(key: VisitKey, value: string | null): string {
  if (key === "country") return countryName(value);
  if (key === "language") return languageName(value);
  if (key === "area") return AREA_NAMES[value as SiteArea] ?? value ?? "";
  if (key === "channel") return CHANNEL_NAMES[value as Channel] ?? value ?? "";
  if (key === "device") return DEVICE_NAMES[value as Device] ?? value ?? "";
  if (key === "day" && value) return dayLabel(value, true);
  if (key === "hour" && value !== null) return hourName(Number(value));
  if (key === "signedIn") return value === "1" ? "Signed in to an account" : "Not signed in";
  if (value === null || value === "") return key === "city" ? "City not known" : "Not said";
  return value;
}

/** A filter of the address, in words. */
export function filterName(param: FilterParam, value: string): string {
  if (param === "page") return value;
  if (param === "lang") return languageName(value);
  return nameOf(param, value === "-" ? null : value);
}

/** "09:00". */
export const hourName = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

export const clickName = (name: string) => CLICK_NAMES[name] ?? name;

export interface Compared extends VisitGroup {
  /** Visitors in the period before; 0 when it had none. */
  before: number;
}

/** Visits by one of their values, with the period before beside each. */
export async function breakdown(store: Pick<DataStore, "siteGroups">, period: Period, key: VisitKey, filter: VisitFilter, limit = 200): Promise<Compared[]> {
  const now = await store.siteGroups(period, [key], filter, { limit });
  if (now.length === 0) return [];
  const before = new Map((await store.siteGroups(period.before, [key], filter, { limit: 2000 })).map((g) => [g.key, g.visitors]));
  return now.map((g) => ({ ...g, before: before.get(g.key) ?? 0 }));
}

export const NO_VISITS: VisitTotals = { visitors: 0, visits: 0, views: 0, bounces: 0, seconds: 0, signUps: 0, clicks: 0 };

/** Every day of a range, the ones without a visit too. */
export async function byDay(store: Pick<DataStore, "siteGroups">, days: { from: string; to: string }, filter: VisitFilter): Promise<(VisitTotals & { day: string })[]> {
  const groups = new Map((await store.siteGroups(days, ["day"], filter, { order: "key" })).map((g) => [g.key, g]));
  return dayRange(days.from, days.to).map((day) => ({ ...NO_VISITS, ...groups.get(day), day }));
}

export interface HourCell {
  weekday: number;
  hour: number;
  visitors: number;
}

/** Monday first: the week as the team's calendar has it. */
export const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const weekdayOf = (day: string) => (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7;

/**
 * The hours visits began at, by weekday. Someone who came at nine and again at
 * five counts in both hours, so the hours add up to more than the day's visitors.
 */
export async function byHour(store: Pick<DataStore, "siteGroups">, period: Period, filter: VisitFilter): Promise<{ hours: number[]; weekdays: number[]; cells: HourCell[] }> {
  const groups = await store.siteGroups(period, ["day", "hour"], filter, { order: "key" });
  const hours = Array.from({ length: 24 }, () => 0);
  const weekdays = Array.from({ length: 7 }, () => 0);
  const cells = new Map<number, HourCell>();
  for (const g of groups) {
    const weekday = weekdayOf(g.key!);
    const hour = Number(g.key2);
    hours[hour]! += g.visitors;
    const id = weekday * 24 + hour;
    const cell = cells.get(id) ?? { weekday, hour, visitors: 0 };
    cell.visitors += g.visitors;
    cells.set(id, cell);
  }
  for (const d of await store.siteGroups(period, ["day"], filter, { order: "key" })) weekdays[weekdayOf(d.key!)]! += d.visitors;
  return { hours, weekdays, cells: [...cells.values()] };
}

export interface Speed {
  views: number;
  /** The value three visits in four are under: how Google judges a page. */
  lcp: number | null;
  inp: number | null;
  cls: number | null;
  ttfb: number | null;
}

export function percentile75(values: (number | null)[]): number | null {
  const known = values.filter((v): v is number => v !== null).sort((a, b) => a - b);
  return known.length ? known[Math.min(known.length - 1, Math.ceil(known.length * 0.75) - 1)]! : null;
}

export function speedOf(rows: SpeedRow[]): Speed {
  return { views: rows.length, lcp: percentile75(rows.map((r) => r.lcp)), inp: percentile75(rows.map((r) => r.inp)), cls: percentile75(rows.map((r) => r.cls)), ttfb: percentile75(rows.map((r) => r.ttfb)) };
}

/** Google's limits for "good" and for "poor" (web.dev/articles/vitals); `cls` is kept × 1000. */
export const SPEED_LIMITS = { lcp: [2500, 4000], inp: [200, 500], cls: [100, 250], ttfb: [800, 1800] } as const;
export type SpeedMeasure = keyof typeof SPEED_LIMITS;

export function speedRating(measure: SpeedMeasure, value: number | null): "good" | "middling" | "poor" | null {
  if (value === null) return null;
  const [good, poor] = SPEED_LIMITS[measure];
  return value <= good ? "good" : value <= poor ? "middling" : "poor";
}

export function speedText(measure: SpeedMeasure, value: number | null): string {
  if (value === null) return "–";
  if (measure === "cls") return (value / 1000).toFixed(2);
  return value >= 1000 ? `${(value / 1000).toFixed(1)} s` : `${value} ms`;
}

/** Since when visits are counted, when that is inside what the page shows or compares: then the numbers before it are missing, not zero. */
export async function countedSince(store: Pick<DataStore, "firstSiteDay">, period: Period): Promise<string | null> {
  const first = await store.firstSiteDay();
  return first && first > period.before.from ? first : null;
}

