import type { AppFact, ClientFact, CrashRuns, UsageByApp, UsageByDay, UsageByKey } from "../../data/business-types";
import { addDays } from "../../analytics/days";
import { screenName } from "../../analytics/screens";
import type { AnalyticsEventType, AnalyticsMetric } from "../../analytics/types";
import { kindOf } from "../../app/kinds";
import type { AutoKind } from "../../hosted/auto-notifications";
import type { Period } from "../../site-analytics/period";
import { countryLabel, csvMoney, demoIdOf, groupBy, inSlots, languageLabel, share, slotsOf, tally, teamDay, type CsvTable, type Reading, type Slots } from "./common";

/**
 * 300 Admin › Analytics › App users: what the people of every client's app
 * do, all apps together, from each app's daily totals (`analytics_daily`),
 * added up by the database. An app counts phones, not people, and each day on
 * its own: the same phone on two days, or in two apps, is counted twice. So a
 * sum over days is never called people: it is an average a day, or the 30
 * days' own count each app keeps.
 */

/** The daily totals read by day, and the ones read by what they are split by. */
const BY_DAY = ["installs", "active", "sessions", "push_sent", "auto_pushed", "push_open", "ret_d1", "ret_d7", "ret_d30"] as const satisfies readonly AnalyticsMetric[];
const BY_KEY = ["platform", "os", "version", "country", "language", "screen", "event", "checkout_value", "install_store", "link_source", "utm_campaign", "auto_sent", "auto_pushed"] as const satisfies readonly AnalyticsMetric[];
const BY_APP = ["installs", "active", "sessions"] as const satisfies readonly AnalyticsMetric[];

/** What people do in the apps, in the order they go through it. An open and a screen have their own tables. */
export const ACTION_LABEL: Partial<Record<AnalyticsEventType, string>> = {
  item_view: "Looked at a course, product or other item",
  search: "Searched",
  add_to_cart: "Added to the cart",
  enroll: "Pressed Enrol",
  book: "Pressed Book",
  ticket: "Pressed Get tickets",
  donate: "Pressed Donate",
  purchase_click: "Started a purchase",
  share: "Shared something",
  link_open: "Opened the app from a link",
  screenshot: "Took a screenshot of protected content (iPhone)",
};

const AUTO_LABEL: Record<AutoKind, string> = {
  new_lesson: "New lesson",
  appointment_confirmed: "Appointment confirmed",
  appointment_reminder: "Appointment reminder",
  class_soon: "Class soon",
  event_soon: "Event soon",
  membership_ending: "Membership ending",
  cart_left: "Cart left",
  study_reminder: "Study reminder",
  order_update: "Order update",
  live_class_soon: "Live class soon",
  assignment_graded: "Assignment graded",
  back_in_stock: "Back in stock",
};
const INSTALLED_FROM: Record<string, string> = { google_play: "Google Play", app_store: "App Store", galaxy_store: "Galaxy Store", appgallery: "AppGallery", testflight: "TestFlight", other: "Somewhere else", unknown: "Not known" };
const LINK_LABEL: Record<string, string> = { link: "A link", qr: "A QR code" };

export interface UsageTotals {
  installs: number;
  opens: number;
  /** Phones active a day, on average over the days. */
  activeADay: number;
  /** Each app's phones active in the 30 days up to its last counted day, added up; null when none was counted then. */
  active30: number | null;
  purchases: number;
  /** Phones the notifications we send reached, and the phones that opened one (a website's own too). */
  notified: number;
  opened: number;
  runs: number;
  crashFree: number | null;
}

export interface KeyRow {
  key: string;
  name: string;
  count: number;
  /** How many apps have it. */
  apps: number;
}

export interface AppUsersReport {
  now: UsageTotals;
  before: UsageTotals;
  /** Apps with at least one phone active in the period, of the apps there are. */
  appsUsed: number;
  apps: number;
  slots: Slots;
  opens: { now: number[]; before: number[] | null };
  installs: { now: number[]; before: number[] | null };
  /** Phones active: each day's, or a month's average a day. */
  active: { now: number[]; before: number[] | null };
  /** How many of the phones that first opened an app came back 1, 7 and 30 days later. */
  returning: { days: number; installs: number; returned: number; rate: number | null }[];
  busiest: { id: string; name: string; clientId: string; client: string; opens: number; installs: number; activeADay: number; runs: number; crashFree: number | null }[];
  byKind: { key: string; name: string; apps: number; opens: number; installs: number }[];
  platforms: KeyRow[];
  systems: KeyRow[];
  versions: KeyRow[];
  countries: KeyRow[];
  languages: KeyRow[];
  screens: KeyRow[];
  actions: { key: string; name: string; now: number; before: number }[];
  purchaseValue: { currency: string; cents: number }[];
  installedFrom: KeyRow[];
  links: KeyRow[];
  campaigns: KeyRow[];
  notices: { sent: number[]; opened: number[] };
  /** Reached: phones, by what sent it. */
  reached: { byHand: number; automatic: number };
  automatic: { key: string; name: string; people: number; phones: number }[];
  crashes: { runs: number[]; crashed: number[]; free: (number | null)[] };
  crashing: { id: string; name: string; clientId: string; runs: number; crashed: number; crashFree: number | null }[];
}

export interface AppUsersFacts {
  apps: AppFact[];
  clients: ClientFact[];
  byDay: UsageByDay[];
  byKey: UsageByKey[];
  actionsBefore: UsageByKey[];
  byApp: UsageByApp[];
  active30: { now: UsageByApp[]; before: UsageByApp[] };
  crashDays: CrashRuns[];
  crashApps: CrashRuns[];
  demoId: string | null;
}

/** Few runs say nothing about how often an app crashes. */
export const CRASH_RUNS_MIN = 50;

export async function readAppUsers({ store, period }: Reading): Promise<AppUsersFacts> {
  const [demoId, apps, clients] = await Promise.all([demoIdOf(store), store.listAppFacts(), store.listClientFacts()]);
  const appIds = apps.filter((a) => !a.demo && a.clientId !== demoId).map((a) => a.id);
  const { before } = period;
  // An app nobody opened that day has no count of it: its last one within a week stands for it.
  const lastWeek = (days: { from: string; to: string }) => ({ appIds, from: addDays(days.to, -6), to: days.to, metric: "active_30" as const });
  const [byDay, byKey, actionsBefore, byApp, now30, before30, crashDays, crashApps] = await Promise.all([
    store.sumUsageByDay({ appIds, from: before.from, to: period.to, metrics: [...BY_DAY] }),
    store.sumUsageByKey({ appIds, from: period.from, to: period.to, metrics: [...BY_KEY] }),
    store.sumUsageByKey({ appIds, from: before.from, to: before.to, metrics: ["event"] }),
    store.sumUsageByApp({ appIds, from: period.from, to: period.to, metrics: [...BY_APP] }),
    store.latestUsageByApp(lastWeek(period)),
    store.latestUsageByApp(lastWeek(before)),
    store.sumCrashRuns({ appIds, from: before.from, to: period.to, by: "day" }),
    store.sumCrashRuns({ appIds, from: period.from, to: period.to, by: "app" }),
  ]);
  return { apps, clients, byDay, byKey, actionsBefore, byApp, active30: { now: now30, before: before30 }, crashDays, crashApps, demoId };
}

/** Percent of runs without a crash, never rounded up to 100 when one crashed. */
export function crashFree(runs: number, crashed: number): number | null {
  if (runs <= 0) return null;
  const value = Math.round((1 - crashed / runs) * 10_000) / 100;
  return crashed > 0 ? Math.min(99.99, Math.max(0, value)) : value;
}

const total = <T>(rows: readonly T[], value: (row: T) => number) => rows.reduce((n, r) => n + value(r), 0);

export function appUsersReport(facts: AppUsersFacts, period: Period, now: Date): AppUsersReport {
  const apps = facts.apps.filter((a) => !a.demo && a.clientId !== facts.demoId);
  const appById = new Map(apps.map((a) => [a.id, a]));
  const clientName = new Map(facts.clients.map((c) => [c.id, c.name]));
  const { before } = period;
  const slots = slotsOf(period);
  const slotsBefore = slots.by === "day" ? slotsOf(before, "day") : null;
  const daysOf = (days: { from: string; to: string }) => slotsOf(days, "day").keys.length;
  const metric = (m: AnalyticsMetric) => facts.byDay.filter((r) => r.metric === m);
  const within = <T extends { day: string }>(rows: readonly T[], days: { from: string; to: string }) => rows.filter((r) => r.day >= days.from && r.day <= days.to);
  const sumIn = (m: AnalyticsMetric, days: { from: string; to: string }) => total(within(metric(m), days), (r) => r.value);
  const over = (rows: readonly { day: string; value: number }[], cut: Slots) => inSlots(rows, cut, (r) => r.day, (r) => r.value);
  const both = (m: AnalyticsMetric) => ({ now: over(metric(m), slots), before: slotsBefore ? over(metric(m), slotsBefore) : null });

  const events = (rows: readonly UsageByKey[]) => new Map(rows.filter((r) => r.metric === "event").map((r) => [r.key, r.value]));
  const did = events(facts.byKey);
  const didBefore = events(facts.actionsBefore);
  const crashIn = (days: { from: string; to: string }) => facts.crashDays.filter((r) => r.key >= days.from && r.key <= days.to);
  const totals = (days: { from: string; to: string }, active30: UsageByApp[], done: Map<string, number>): UsageTotals => {
    const runs = total(crashIn(days), (r) => r.sessions);
    return {
      installs: sumIn("installs", days),
      opens: sumIn("sessions", days),
      activeADay: Math.round(sumIn("active", days) / daysOf(days)),
      active30: active30.length ? total(active30, (r) => r.value) : null,
      purchases: done.get("purchase_click") ?? 0,
      notified: sumIn("push_sent", days) + sumIn("auto_pushed", days),
      opened: sumIn("push_open", days),
      runs,
      crashFree: crashFree(runs, total(crashIn(days), (r) => r.crashed)),
    };
  };

  // A month's sum of phones active each day would read as people: its average a day instead.
  const active = both("active");
  const daysIn = slotsOf(period, "day").keys;
  if (slots.by === "month") active.now = active.now.map((n, i) => Math.round(n / Math.max(1, daysIn.filter((d) => d.startsWith(slots.keys[i]!)).length)));

  const keyed = (m: AnalyticsMetric, name: (key: string) => string, merge = false): KeyRow[] => {
    const rows = facts.byKey.filter((r) => r.metric === m).map((r) => ({ key: r.key, name: name(r.key), count: r.value, apps: r.apps }));
    // Two keys with one name (the web tabs of many apps) are one row; how many apps have them can't be told then: the most any has.
    if (merge) return [...groupBy(rows, (r) => r.name)].map(([label, same]) => ({ key: label, name: label, count: total(same, (r) => r.count), apps: Math.max(...same.map((r) => r.apps)) })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
    return rows;
  };

  const today = teamDay(now);
  const installsBy = new Map(metric("installs").map((r) => [r.day, r.value]));
  const returning = ([1, 7, 30] as const).map((days) => {
    // Only the days whose return day is over: the others' phones may still come back.
    const cohorts = daysIn.filter((d) => addDays(d, days) < today && (installsBy.get(d) ?? 0) > 0);
    const back = new Map(metric(`ret_d${days}`).map((r) => [r.day, r.value]));
    const installs = total(cohorts, (d) => installsBy.get(d) ?? 0);
    const returned = total(cohorts, (d) => back.get(d) ?? 0);
    return { days, installs, returned, rate: share(returned, installs) };
  });

  const valueOf = new Map(facts.byApp.map((r) => [`${r.appId} ${r.metric}`, r.value]));
  const appValue = (id: string, m: AnalyticsMetric) => valueOf.get(`${id} ${m}`) ?? 0;
  const crashesOf = new Map(facts.crashApps.map((r) => [r.key, r]));
  const used = apps.filter((a) => appValue(a.id, "active") > 0);
  const kinds = groupBy(used, (a) => kindOf(a).name);
  const crashBySlot = (value: (r: CrashRuns) => number) => inSlots(facts.crashDays, slots, (r) => r.key, value);
  const runs = crashBySlot((r) => r.sessions);
  const crashed = crashBySlot((r) => r.crashed);
  const auto = (m: "auto_sent" | "auto_pushed") => new Map(facts.byKey.filter((r) => r.metric === m).map((r) => [r.key, r.value]));
  const people = auto("auto_sent");
  const phones = auto("auto_pushed");
  const nameOf = (id: string) => appById.get(id)?.name || "Untitled app";
  const reachedDays = [...metric("push_sent"), ...metric("auto_pushed")];

  return {
    now: totals(period, facts.active30.now, did),
    before: totals(before, facts.active30.before, didBefore),
    appsUsed: used.length,
    apps: apps.length,
    slots,
    opens: both("sessions"),
    installs: both("installs"),
    active,
    returning,
    busiest: used
      .map((a) => {
        const crash = crashesOf.get(a.id);
        return { id: a.id, name: nameOf(a.id), clientId: a.clientId, client: clientName.get(a.clientId) ?? "", opens: appValue(a.id, "sessions"), installs: appValue(a.id, "installs"), activeADay: Math.round((appValue(a.id, "active") / daysOf(period)) * 10) / 10, runs: crash?.sessions ?? 0, crashFree: crashFree(crash?.sessions ?? 0, crash?.crashed ?? 0) };
      })
      .sort((a, b) => b.opens - a.opens || a.name.localeCompare(b.name)),
    byKind: [...kinds]
      .map(([name, list]) => ({ key: name, name, apps: list.length, opens: total(list, (a) => appValue(a.id, "sessions")), installs: total(list, (a) => appValue(a.id, "installs")) }))
      .sort((a, b) => b.opens - a.opens || a.name.localeCompare(b.name)),
    platforms: keyed("platform", (k) => (k === "ios" ? "iPhone" : k === "android" ? "Android" : k === "unknown" ? "Not known" : k)),
    systems: keyed("os", (k) => (k === "unknown" ? "Not known" : k)),
    versions: keyed("version", (k) => (k === "unknown" ? "Not known" : k)),
    countries: keyed("country", (k) => countryLabel(k === "unknown" ? k : k.toUpperCase()), true),
    languages: keyed("language", (k) => languageLabel(k), true),
    screens: keyed("screen", (k) => screenName(k), true),
    actions: (Object.keys(ACTION_LABEL) as AnalyticsEventType[]).map((key) => ({ key, name: ACTION_LABEL[key]!, now: did.get(key) ?? 0, before: didBefore.get(key) ?? 0 })).filter((a) => a.now + a.before > 0),
    purchaseValue: facts.byKey.filter((r) => r.metric === "checkout_value" && r.value > 0).map((r) => ({ currency: r.key, cents: r.value })),
    installedFrom: keyed("install_store", (k) => INSTALLED_FROM[k] ?? k),
    links: keyed("link_source", (k) => LINK_LABEL[k] ?? k),
    campaigns: keyed("utm_campaign", (k) => k),
    notices: { sent: over(reachedDays, slots), opened: over(metric("push_open"), slots) },
    reached: { byHand: sumIn("push_sent", period), automatic: sumIn("auto_pushed", period) },
    automatic: tally([...people].map(([key, n]) => ({ key, n })), (r) => r.key, (r) => r.n).map((t) => ({ key: t.key, name: AUTO_LABEL[t.key as AutoKind] ?? t.key, people: t.count, phones: phones.get(t.key) ?? 0 })),
    crashes: { runs, crashed, free: runs.map((n, i) => crashFree(n, crashed[i]!)) },
    crashing: facts.crashApps
      .filter((r) => r.crashed > 0 && r.sessions >= CRASH_RUNS_MIN && appById.has(r.key))
      .map((r) => ({ id: r.key, name: nameOf(r.key), clientId: appById.get(r.key)!.clientId, runs: r.sessions, crashed: r.crashed, crashFree: crashFree(r.sessions, r.crashed) }))
      .sort((a, b) => a.crashFree! - b.crashFree! || b.crashed - a.crashed),
  };
}

// The CSV --------------------------------------------------------------------

export function appUsersTables(r: AppUsersReport): CsvTable[] {
  const keyed = (title: string, first: string, what: string, rows: KeyRow[], apps = true): CsvTable => ({ title, head: [first, what, ...(apps ? ["Apps"] : [])], rows: rows.map((x) => [x.name, x.count, ...(apps ? [x.apps] : [])]) });
  const slot = r.slots.by === "day" ? "Day" : "Month";
  const measure = (name: string, value: (t: UsageTotals) => number | null): (string | number | null)[] => [name, value(r.now), value(r.before)];
  return [
    {
      title: "All apps together",
      head: ["Measure", "This period", "Before"],
      rows: [
        measure("App opens", (t) => t.opens),
        measure("Phones active a day, on average", (t) => t.activeADay),
        measure("Phones active in the last 30 days, each app apart", (t) => t.active30),
        measure("First opens (installs)", (t) => t.installs),
        measure("Purchases started", (t) => t.purchases),
        measure("Phones our notifications reached", (t) => t.notified),
        measure("Notifications opened", (t) => t.opened),
        measure("App runs counted for crashes", (t) => t.runs),
        measure("Runs without a crash, %", (t) => t.crashFree),
      ],
    },
    { title: `By ${slot.toLowerCase()} (each app's own days)`, head: [slot, "App opens", r.slots.by === "day" ? "Phones active" : "Phones active a day, on average", "First opens", "Phones notified", "Notifications opened"], rows: r.slots.keys.map((k, i) => [k, r.opens.now[i]!, r.active.now[i]!, r.installs.now[i]!, r.notices.sent[i]!, r.notices.opened[i]!]) },
    { title: "Phones that came back", head: ["Days after the first open", "First opens", "Came back", "%"], rows: r.returning.map((x) => [x.days, x.installs, x.returned, x.rate]) },
    { title: "Apps", head: ["App", "Client", "App opens", "First opens", "Phones active a day", "Runs", "Runs without a crash, %"], rows: r.busiest.map((a) => [a.name, a.client, a.opens, a.installs, a.activeADay, a.runs, a.crashFree]) },
    { title: "Kinds of app", head: ["Kind", "Apps in use", "App opens", "First opens"], rows: r.byKind.map((k) => [k.name, k.apps, k.opens, k.installs]) },
    keyed("Phones", "Phone", "Active days", r.platforms),
    keyed("Systems", "System", "Active days", r.systems),
    keyed("App versions", "Version", "Active days", r.versions),
    keyed("Countries", "Country", "Active days", r.countries, false),
    keyed("Languages", "Language", "Active days", r.languages, false),
    keyed("Screens", "Screen", "Views", r.screens, false),
    { title: "What people do", head: ["Action", "Times", "Times, period before"], rows: r.actions.map((a) => [a.name, a.now, a.before]) },
    { title: "Price of the purchases started", head: ["Currency", "Amount"], rows: r.purchaseValue.map((v) => [v.currency, csvMoney(v.cents, v.currency)]) },
    keyed("Where installs came from", "Store", "First opens", r.installedFrom),
    keyed("Links that opened an app", "How", "Times", r.links),
    keyed("Campaigns on those links", "Campaign", "Times", r.campaigns),
    { title: "Automatic notifications", head: ["Kind", "People", "Phones reached"], rows: r.automatic.map((a) => [a.name, a.people, a.phones]) },
    { title: `Crashes by ${slot.toLowerCase()} (UTC)`, head: [slot, "Runs", "Runs that crashed", "Without a crash, %"], rows: r.slots.keys.map((k, i) => [k, r.crashes.runs[i]!, r.crashes.crashed[i]!, r.crashes.free[i]!]) },
    { title: `Apps that crash most (from ${CRASH_RUNS_MIN} runs)`, head: ["App", "Runs", "Runs that crashed", "Without a crash, %"], rows: r.crashing.map((c) => [c.name, c.runs, c.crashed, c.crashFree]) },
  ];
}
