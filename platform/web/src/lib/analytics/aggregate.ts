import type { DataStore } from "../data/store";
import { addDays, dayOf, dayRange } from "./days";
import { purgeRawEvents } from "./retention";
import { MAX_EVENT_AGE_DAYS, MAX_KEYS_PER_DAY, RAW_RETENTION_DAYS, type AnalyticsDailyRow, type AnalyticsEventRow } from "./types";

/** 44 The returns counted for each cohort of first opens: the day after, a week and 30 days later. */
export const RETENTION_DAYS = [1, 7, 30] as const;

type AnalyticsStore = Pick<
  DataStore,
  | "listAnalyticsEvents"
  | "countAnalyticsActive"
  | "countAnalyticsReturning"
  | "saveAnalyticsDaily"
  | "listAnalyticsDaily"
  | "listAnalyticsEventDays"
  | "listAnalyticsAppIds"
  | "purgeAnalyticsEvents"
>;

function topRows(metric: AnalyticsDailyRow["metric"], counts: Map<string, { value: number; label: string | null }>): AnalyticsDailyRow[] {
  return [...counts.entries()]
    .sort((a, b) => b[1].value - a[1].value || a[0].localeCompare(b[0]))
    .slice(0, MAX_KEYS_PER_DAY)
    .map(([key, { value, label }]) => ({ metric, key, label, value }));
}

function bump(map: Map<string, { value: number; label: string | null }>, key: string, by = 1, label: string | null = null) {
  const entry = map.get(key);
  if (entry) {
    entry.value += by;
    if (label) entry.label = label;
  } else map.set(key, { value: by, label });
}

/**
 * The totals of one day from its raw events (pure, so it is tested on its
 * own). Splits (platform, system, version, country, language) count each
 * install once a day, with what it last sent that day; screens, items and
 * actions count events.
 */
export function totalsOfDay(events: readonly AnalyticsEventRow[]): AnalyticsDailyRow[] {
  const sorted = [...events].sort((a, b) => a.at.getTime() - b.at.getTime());
  const installs = new Set<string>();
  const firstOpens = new Set<string>();
  const latest = new Map<string, AnalyticsEventRow>();
  let sessions = 0;
  const screens = new Map<string, { value: number; label: string | null }>();
  const items = new Map<string, { value: number; label: string | null }>();
  const screenshots = new Map<string, { value: number; label: string | null }>();
  const counts = new Map<string, { value: number; label: string | null }>();
  const value = new Map<string, { value: number; label: string | null }>();
  const pushOpens = new Map<string, { installs: Set<string>; label: string | null }>();
  // 86.2 Where people come from.
  const stores = new Map<string, { value: number; label: string | null }>();
  const linkSources = new Map<string, { value: number; label: string | null }>();
  const campaigns = new Map<string, { value: number; label: string | null }>();
  const referrers = new Map<string, { value: number; label: string | null }>();

  for (const event of sorted) {
    installs.add(event.installId);
    latest.set(event.installId, event);
    bump(counts, event.type);
    switch (event.type) {
      case "app_open":
        sessions += 1;
        if (event.firstOpen && !firstOpens.has(event.installId)) {
          firstOpens.add(event.installId);
          bump(stores, event.source ?? "unknown");
        }
        break;
      case "link_open":
        bump(linkSources, event.source ?? "link");
        if (event.campaign) bump(campaigns, event.campaign);
        if (event.referrer) bump(referrers, event.referrer);
        break;
      case "screen_view":
        if (event.screen) bump(screens, event.screen);
        break;
      case "item_view":
        if (event.itemKind && event.itemId) bump(items, `${event.itemKind}:${event.itemId}`, 1, event.title);
        break;
      case "screenshot":
        // 62 By the lesson open when it was taken; elsewhere in the app as one.
        bump(screenshots, event.itemKind && event.itemId ? `${event.itemKind}:${event.itemId}` : "other", 1, event.title);
        break;
      case "purchase_click":
        if (event.amountCents !== null && event.currency) bump(value, event.currency, event.amountCents);
        break;
      case "push_open": {
        const key = event.notificationId ? `id:${event.notificationId}` : `type:${event.pushType ?? "other"}`;
        const entry = pushOpens.get(key) ?? { installs: new Set<string>(), label: event.pushType };
        entry.installs.add(event.installId);
        pushOpens.set(key, entry);
        break;
      }
      default:
        break;
    }
  }

  const split = (metric: AnalyticsDailyRow["metric"], of: (e: AnalyticsEventRow) => string | null) => {
    const map = new Map<string, { value: number; label: string | null }>();
    for (const event of latest.values()) bump(map, of(event) ?? "unknown");
    return topRows(metric, map);
  };

  const rows: AnalyticsDailyRow[] = [
    { metric: "installs", key: "", label: null, value: firstOpens.size },
    { metric: "active", key: "", label: null, value: installs.size },
    { metric: "sessions", key: "", label: null, value: sessions },
    ...split("platform", (e) => e.platform),
    ...split("os", (e) => e.osVersion),
    ...split("version", (e) => e.appVersion),
    ...split("country", (e) => e.country),
    ...split("language", (e) => e.language),
    ...topRows("screen", screens),
    ...topRows("item", items),
    ...topRows("screenshot", screenshots),
    ...topRows("event", counts),
    ...topRows("checkout_value", value),
    ...topRows("install_store", stores),
    ...topRows("link_source", linkSources),
    ...topRows("utm_campaign", campaigns),
    ...topRows("utm_source", referrers),
  ];
  for (const [key, entry] of pushOpens) rows.push({ metric: "push_open", key, label: entry.label, value: entry.installs.size });
  return rows;
}

/**
 * Counts one day: its totals, the installs active over the 7 and 30 days
 * that end with it, and the returns of the cohorts that first opened the
 * app 1, 7 and 30 days before (written on the cohort's day). A finished day
 * is marked as counted.
 */
export async function aggregateDay(store: AnalyticsStore, appId: string, day: string, now: Date, zone = "UTC"): Promise<void> {
  const finished = day < dayOf(now, zone);
  // 98.1 Today: events that come while it is counted mark it changed again.
  if (!finished) await store.saveAnalyticsDaily(appId, day, [{ metric: "dirty", key: "", label: null, value: 0 }]);
  const events = await store.listAnalyticsEvents(appId, day);
  const rows = totalsOfDay(events);
  const [week, month] = await Promise.all([
    store.countAnalyticsActive(appId, addDays(day, -6), day),
    store.countAnalyticsActive(appId, addDays(day, -29), day),
  ]);
  rows.push({ metric: "active_7", key: "", label: null, value: week }, { metric: "active_30", key: "", label: null, value: month });
  if (finished) rows.push({ metric: "done", key: "", label: null, value: Math.floor(now.getTime() / 1000) }, { metric: "dirty", key: "", label: null, value: 0 });
  else rows.push({ metric: "counted", key: "", label: null, value: Math.floor(now.getTime() / 1000) });
  await store.saveAnalyticsDaily(appId, day, rows);
  for (const n of RETENTION_DAYS) {
    const cohort = addDays(day, -n);
    // The cohort's first opens are still in the raw events (kept 90 days).
    if (cohort < addDays(dayOf(now, zone), -RAW_RETENTION_DAYS + 1)) continue;
    const returned = await store.countAnalyticsReturning(appId, cohort, day);
    await store.saveAnalyticsDaily(appId, cohort, [{ metric: `ret_d${n}`, key: "", label: null, value: returned }]);
  }
}

/**
 * The finished days an app's totals still need: those of the last week
 * (events come up to 7 days late) and any older day with raw events, never
 * counted or with late events since they were; plus `also` (a report's
 * last days, for their weekly and monthly users) while their raw events
 * are kept.
 */
export async function daysToCount(
  store: Pick<DataStore, "listAnalyticsDaily" | "listAnalyticsEventDays">,
  appId: string,
  now: Date,
  also: string[] = [],
  zone = "UTC",
): Promise<string[]> {
  const today = dayOf(now, zone);
  const oldest = addDays(today, -RAW_RETENTION_DAYS + 1);
  const yesterday = addDays(today, -1);
  const [rows, eventDays] = await Promise.all([store.listAnalyticsDaily(appId, oldest, yesterday, ["done", "dirty"]), store.listAnalyticsEventDays(appId, oldest)]);
  const done = new Set(rows.filter((r) => r.metric === "done" && r.value > 0).map((r) => r.day));
  const dirty = new Set(rows.filter((r) => r.metric === "dirty" && r.value > 0).map((r) => r.day));
  const candidates = new Set([...dayRange(addDays(today, -MAX_EVENT_AGE_DAYS - 1), yesterday), ...eventDays, ...also.filter((day) => day >= oldest)]);
  return [...candidates].filter((day) => day < today && (!done.has(day) || dirty.has(day))).sort();
}

/**
 * Brings an app's totals up to date before a report: the finished days that
 * need it (so the report is right even before the nightly count ran) and
 * today so far, 98.1 when it has new events since it was last counted (its
 * counting is about ten queries; opening Today again reads it as it is).
 */
export async function refreshAnalytics(store: AnalyticsStore, appId: string, now: Date, also: string[] = [], zone = "UTC"): Promise<void> {
  for (const day of await daysToCount(store, appId, now, also, zone)) await aggregateDay(store, appId, day, now, zone);
  const today = dayOf(now, zone);
  const marks = await store.listAnalyticsDaily(appId, today, today, ["counted", "dirty"]);
  const counted = marks.some((r) => r.metric === "counted" && r.value > 0);
  const changed = marks.some((r) => r.metric === "dirty" && r.value > 0);
  if (counted && !changed) return;
  await aggregateDay(store, appId, today, now, zone);
}

/**
 * 92.15 The same for a page that shows a number of its own from the totals
 * (a notification's opens, the versions in use) and not the report: only the
 * days with visits that came since they were counted, today's included. A
 * day nobody opened the app has none of these numbers, so it's left to the
 * report, which counts it for its weekly and monthly users: counting a new
 * app's empty week too made its first opening about ninety queries, not
 * thirteen.
 */
export async function refreshVisitedDays(store: AnalyticsStore, appId: string, now: Date, zone = "UTC"): Promise<void> {
  const today = dayOf(now, zone);
  const visited = (await store.listAnalyticsEventDays(appId, addDays(today, -RAW_RETENTION_DAYS + 1))).filter((day) => day <= today);
  if (visited.length === 0) return;
  const marks = await store.listAnalyticsDaily(appId, visited[0]!, today, ["done", "counted", "dirty"]);
  const marked = (day: string, metric: "done" | "counted" | "dirty") => marks.some((r) => r.day === day && r.metric === metric && r.value > 0);
  for (const day of visited) if (!marked(day, day < today ? "done" : "counted") || marked(day, "dirty")) await aggregateDay(store, appId, day, now, zone);
}

/**
 * The nightly count (POST /api/internal/daily): every app with events in the
 * last week gets its finished days counted, then raw events older than 90
 * days (72: 40 before) are deleted in batches. Stops before `budgetMs`; what is left is counted when
 * the owner opens Analytics, or the next night.
 */
export async function runAnalyticsNightly(
  store: AnalyticsStore,
  now: Date,
  budgetMs = 15_000,
  /** 47 Each app's time zone (lib/analytics/zone.ts); UTC without it. */
  zoneOf: (appId: string) => Promise<string> = async () => "UTC",
): Promise<{ apps: number; days: number; purged: number; finished: boolean }> {
  const started = Date.now();
  const today = dayOf(now);
  const appIds = await store.listAnalyticsAppIds(addDays(today, -MAX_EVENT_AGE_DAYS - 1));
  let apps = 0;
  let days = 0;
  let finished = true;
  for (const appId of appIds) {
    if (Date.now() - started > budgetMs) {
      finished = false;
      break;
    }
    const zone = await zoneOf(appId);
    const due = await daysToCount(store, appId, now, [], zone);
    for (const day of due) await aggregateDay(store, appId, day, now, zone);
    apps += 1;
    days += due.length;
  }
  // 72 Raw events older than 90 days, in batches within what is left of the budget.
  const raw = await purgeRawEvents(store, addDays(today, -RAW_RETENTION_DAYS + 1), started + budgetMs);
  return { apps, days, purged: raw.deleted, finished: finished && raw.finished };
}
