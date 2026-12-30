import { isLifetimeEnd } from "../billing/periods";
import type { ClientRow } from "../data/store";
import type { Build, PlanPayment } from "../data/types";
import { kindOf } from "../app/kinds";
import { clientAccountState, type AccountState } from "../license/status";

/**
 * The clients' command centre (Admin › Clients): every client in a group by
 * what the team does next, the most urgent first, with one signal and the
 * renewal bar of each row; the revenue of the last 12 months and the
 * renewals of the next 14 days. Pure: the page reads the store and gives
 * the rows, the payments and the time.
 */

const DAY = 86_400_000;

/** Renewals at most this many days away go to "Renew soon". */
export const RENEW_SOON_DAYS = 30;

export type ClientGroupId = "waiting" | "renew" | "expired" | "suspended" | "live";

/** Most urgent first. */
export const GROUP_ORDER: readonly ClientGroupId[] = ["waiting", "renew", "expired", "suspended", "live"];

export const GROUP_TITLE: Record<ClientGroupId, string> = {
  waiting: "Waiting to activate",
  renew: "Renew soon",
  expired: "Expired",
  suspended: "Suspended",
  live: "Live and healthy",
};

export type Tone = "info" | "warn" | "bad" | "ok" | "muted";

export const GROUP_TONE: Record<ClientGroupId, Tone> = { waiting: "info", renew: "warn", expired: "bad", suspended: "muted", live: "ok" };

/** The one thing a row says beside its plan. */
export interface Signal {
  kind: "build-failed" | "building" | "waiting" | "seen" | "never-seen" | "build-ready";
  text: string;
  tone: Tone;
}

/** What a row needs to show and sort by. */
export interface ClientHealth {
  group: ClientGroupId;
  state: AccountState;
  /** The license end that matters: the soonest still to come (renew, live), the latest that passed (expired). Null without one. */
  end: Date | null;
  lifetime: boolean;
  /** Whole days to `end` (negative once passed). */
  daysLeft: number | null;
  /** 0..1, how much of the current period is used; 0 without a plan. */
  used: number;
  due: string;
  dueTone: Tone;
  signal: Signal;
  /** "Activate", "Renew" or "Manage": the row's one action. */
  action: "Activate" | "Renew" | "Manage";
  apps: number;
  studio: boolean;
}

function daysBetween(from: Date, to: Date): number {
  return Math.ceil((to.getTime() - from.getTime()) / DAY);
}

/** "today", "1 day ago", "3 days ago", "2 h ago". */
export function ago(date: Date, now: Date): string {
  const ms = now.getTime() - date.getTime();
  if (ms < 0) return "just now";
  const hours = Math.floor(ms / 3_600_000);
  if (hours < 1) return "just now";
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(ms / DAY);
  return days === 1 ? "1 day ago" : `${days} days ago`;
}

export function shortDate(date: Date): string {
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
}

/** The account's apps (not the license kept before the first app). */
export function appsOf(row: ClientRow) {
  return row.apps.filter((e) => e.app);
}

function latestBuild(row: ClientRow): Build | null {
  return row.apps.reduce<Build | null>((latest, e) => (e.latestBuild && (!latest || e.latestBuild.createdAt > latest.createdAt) ? e.latestBuild : latest), null);
}

function signalOf(row: ClientRow, group: ClientGroupId, now: Date): Signal {
  const build = latestBuild(row);
  if (build?.status === "failed") return { kind: "build-failed", text: "Last build failed", tone: "bad" };
  if (build && (build.status === "building" || build.status === "queued")) return { kind: "building", text: `Building ${build.versionName}`, tone: "info" };
  if (group === "waiting") return { kind: "waiting", text: `Waiting since ${shortDate(row.client.createdAt)}`, tone: "info" };
  if (group === "live" && build?.status === "ready") return { kind: "build-ready", text: `Build ${build.versionName} ready`, tone: "ok" };
  const seen = row.user.lastSignInAt;
  if (!seen) return { kind: "never-seen", text: "Hasn't signed in yet", tone: "muted" };
  return { kind: "seen", text: `Last seen ${ago(seen, now)}`, tone: "muted" };
}

/**
 * Where a client stands. `periodStart` gives when the current period of an
 * app began (its last plan payment), for the renewal bar; without one the
 * license's last change is used.
 */
export function clientHealth(row: ClientRow, now: Date, periodStart: (appId: string | null) => Date | null = () => null): ClientHealth {
  const licenses = row.apps.flatMap((e) => (e.license ? [e.license] : []));
  const state = clientAccountState(row.client, licenses, now);
  const apps = appsOf(row);
  const studio = apps.some((e) => e.app!.section === "studio");
  const upcoming = licenses.filter((l) => l.expiresAt.getTime() > now.getTime()).sort((a, b) => a.expiresAt.getTime() - b.expiresAt.getTime());
  const ended = licenses.filter((l) => l.expiresAt.getTime() <= now.getTime()).sort((a, b) => b.expiresAt.getTime() - a.expiresAt.getTime());
  const soonest = upcoming.find((l) => !isLifetimeEnd(l.expiresAt)) ?? null;

  let group: ClientGroupId;
  if (state === "suspended") group = "suspended";
  else if (state === "pending") group = "waiting";
  else if (state === "expired") group = "expired";
  // Active: an app of the account renews soon, or one already ended while another runs.
  else if (ended.length || (soonest && daysBetween(now, soonest.expiresAt) <= RENEW_SOON_DAYS)) group = "renew";
  else group = "live";

  const license = group === "expired" ? (ended[0] ?? null) : group === "renew" && ended.length ? ended[0]! : (soonest ?? upcoming[0] ?? ended[0] ?? null);
  const end = license?.expiresAt ?? null;
  const lifetime = end ? isLifetimeEnd(end) : false;
  const daysLeft = end && !lifetime ? daysBetween(now, end) : null;

  let used = 0;
  if (license && !lifetime && end) {
    const start = periodStart(license.appId) ?? license.updatedAt ?? license.createdAt;
    const span = end.getTime() - Math.min(start.getTime(), now.getTime());
    used = span <= 0 ? 1 : Math.min(1, Math.max(0, (now.getTime() - Math.min(start.getTime(), now.getTime())) / span));
    if (end.getTime() <= now.getTime()) used = 1;
  }

  let due: string;
  let dueTone: Tone = "muted";
  if (group === "waiting") {
    due = `Asked ${ago(row.client.createdAt, now)}`;
    dueTone = "info";
  } else if (group === "suspended") {
    due = "Suspended";
  } else if (!end) {
    due = "No plan yet";
  } else if (lifetime) {
    due = "For life";
  } else if (daysLeft !== null && daysLeft <= 0) {
    const gone = -daysLeft;
    due = gone === 0 ? "Ended today" : gone === 1 ? "Ended 1 day ago" : `Ended ${gone} days ago`;
    dueTone = "bad";
  } else if (group === "renew") {
    due = daysLeft === 1 ? "1 day left" : `${daysLeft} days left`;
    dueTone = "warn";
  } else {
    due = `Renews ${shortDate(end)}`;
  }

  return {
    group,
    state,
    end,
    lifetime,
    daysLeft,
    used: group === "waiting" ? 0 : used,
    due,
    dueTone,
    signal: signalOf(row, group, now),
    action: group === "waiting" ? "Activate" : group === "renew" || group === "expired" ? "Renew" : "Manage",
    apps: apps.length,
    studio,
  };
}

/** "No apps", "1 app", "3 apps": the list shows how many, never their names. */
export function appCountLabel(count: number): string {
  return count === 0 ? "No apps yet" : count === 1 ? "1 app" : `${count} apps`;
}

/** Initials for the avatar: "Hana Mostafa" → "HM". */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  const first = Array.from(words[0]!)[0] ?? "";
  const last = words.length > 1 ? (Array.from(words[words.length - 1]!)[0] ?? "") : (Array.from(words[0]!)[1] ?? "");
  return (first + last).toUpperCase();
}

/** One of five soft tiles for an avatar, the same for a client every time. */
export function avatarTone(id: string): 1 | 2 | 3 | 4 | 5 {
  let sum = 0;
  for (const c of id) sum = (sum * 31 + c.charCodeAt(0)) >>> 0;
  return ((sum % 5) + 1) as 1 | 2 | 3 | 4 | 5;
}

export interface GroupedRow {
  row: ClientRow;
  health: ClientHealth;
}

export interface ClientGroup {
  id: ClientGroupId;
  title: string;
  tone: Tone;
  items: GroupedRow[];
}

function urgency(a: GroupedRow, b: GroupedRow, group: ClientGroupId): number {
  const t = (d: Date | null, fallback: number) => (d ? d.getTime() : fallback);
  switch (group) {
    // The longest waiting first.
    case "waiting":
      return a.row.client.createdAt.getTime() - b.row.client.createdAt.getTime();
    // The soonest end first (an app already ended comes before).
    case "renew":
      return t(a.health.end, Infinity) - t(b.health.end, Infinity);
    // Ended most recently first: the easiest to win back.
    case "expired":
      return t(b.health.end, 0) - t(a.health.end, 0);
    case "live": {
      // A failed build needs us first, then the soonest renewal.
      const bad = Number(b.health.signal.tone === "bad") - Number(a.health.signal.tone === "bad");
      return bad || t(a.health.end, Infinity) - t(b.health.end, Infinity);
    }
    default:
      return a.row.user.name.localeCompare(b.row.user.name);
  }
}

/** The clients in groups by what to do next, most urgent group first, each sorted by urgency; empty groups left out. */
export function groupClients(rows: readonly ClientRow[], now: Date, periodStart?: (clientId: string, appId: string | null) => Date | null): ClientGroup[] {
  const byGroup = new Map<ClientGroupId, GroupedRow[]>();
  for (const row of rows) {
    const health = clientHealth(row, now, periodStart ? (appId) => periodStart(row.client.id, appId) : undefined);
    const list = byGroup.get(health.group) ?? [];
    list.push({ row, health });
    byGroup.set(health.group, list);
  }
  return GROUP_ORDER.flatMap((id) => {
    const items = byGroup.get(id);
    if (!items?.length) return [];
    items.sort((a, b) => urgency(a, b, id));
    return [{ id, title: GROUP_TITLE[id], tone: GROUP_TONE[id], items }];
  });
}

/** The list's filters (Admin › Clients). */
export interface ClientFilters {
  plan?: string;
  type?: string;
  country?: string;
  family?: "studio" | "regular";
}

export function filterClients(rows: readonly ClientRow[], filters: ClientFilters): ClientRow[] {
  return rows.filter((row) => {
    const apps = appsOf(row);
    if (filters.plan && !row.apps.some((e) => e.license?.plan === filters.plan)) return false;
    if (filters.type && !apps.some((e) => kindOf(e.app!).id === filters.type)) return false;
    if (filters.country && (row.client.country ?? "").toUpperCase() !== filters.country.toUpperCase()) return false;
    if (filters.family === "studio" && !apps.some((e) => e.app!.section === "studio")) return false;
    if (filters.family === "regular" && !apps.some((e) => e.app!.section !== "studio")) return false;
    return true;
  });
}

/** A plan payment's date of payment, for a paid one. */
function paidOn(p: PlanPayment): Date | null {
  return p.status === "paid" ? (p.paidAt ?? p.createdAt) : null;
}

export interface RevenueMonth {
  /** "2026-03". */
  key: string;
  /** "Mar". */
  label: string;
  cents: Record<string, number>;
}

export interface Revenue {
  months: RevenueMonth[];
  totals: Record<string, number>;
  /** The currency the bars show: the one most payments were made in. */
  main: string | null;
}

/**
 * What clients paid Yallapp in the last 12 months (this month included), by
 * month and currency: plans, storage, add-ons and Yalla LMS & theme, every
 * paid plan payment. Currencies are never added together.
 */
export function revenueByMonth(payments: readonly PlanPayment[], now: Date): Revenue {
  const months: RevenueMonth[] = [];
  for (let i = 11; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    months.push({ key: d.toISOString().slice(0, 7), label: d.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" }), cents: {} });
  }
  const index = new Map(months.map((m, i) => [m.key, i]));
  const totals: Record<string, number> = {};
  const count: Record<string, number> = {};
  for (const p of payments) {
    const at = paidOn(p);
    // 300.7 Paid from an agency's balance: the money came in with its top-up, which is counted.
    // 320 A free trial paid nothing.
    if (!at || at.getTime() > now.getTime() || p.method === "agency_balance" || p.trialDays) continue;
    const i = index.get(at.toISOString().slice(0, 7));
    if (i === undefined) continue;
    const month = months[i]!;
    month.cents[p.currency] = (month.cents[p.currency] ?? 0) + p.amountCents;
    totals[p.currency] = (totals[p.currency] ?? 0) + p.amountCents;
    count[p.currency] = (count[p.currency] ?? 0) + 1;
  }
  const main = Object.keys(count).sort((a, b) => count[b]! - count[a]! || totals[b]! - totals[a]!)[0] ?? null;
  return { months, totals, main };
}

/** The last paid plan payment of each app (by client and app), for the amount a renewal is likely to be and the renewal bar. */
export function lastPlanPayments(payments: readonly PlanPayment[]): Map<string, PlanPayment> {
  const last = new Map<string, PlanPayment>();
  for (const p of payments) {
    if (p.status !== "paid" || (p.purpose && p.purpose !== "plan")) continue;
    const key = `${p.clientId}:${p.appId ?? ""}`;
    const at = paidOn(p)!;
    const known = last.get(key);
    if (!known || paidOn(known)!.getTime() < at.getTime()) last.set(key, p);
  }
  return last;
}

export interface RenewalDay {
  date: Date;
  /** "Thu". */
  weekday: string;
  day: number;
  names: string[];
  /** What these renewals were paid last time, by currency. */
  cents: Record<string, number>;
}

/**
 * The next `days` days (today first) with the apps whose plan ends on each,
 * the names of their clients and what those plans were paid last time.
 * Suspended accounts and plans for life are left out.
 */
export function renewalDays(rows: readonly ClientRow[], now: Date, lastPaid: Map<string, PlanPayment>, days = 14): RenewalDay[] {
  const start = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const list: RenewalDay[] = Array.from({ length: days }, (_, i) => {
    const date = new Date(start + i * DAY);
    return { date, weekday: date.toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" }), day: date.getUTCDate(), names: [], cents: {} };
  });
  for (const row of rows) {
    if (row.client.status === "suspended") continue;
    for (const e of row.apps) {
      const l = e.license;
      if (!l || isLifetimeEnd(l.expiresAt) || l.expiresAt.getTime() <= now.getTime()) continue;
      const i = Math.floor((l.expiresAt.getTime() - start) / DAY);
      if (i < 0 || i >= days) continue;
      const day = list[i]!;
      if (!day.names.includes(row.user.name)) day.names.push(row.user.name);
      const paid = lastPaid.get(`${row.client.id}:${l.appId ?? ""}`);
      // 320 A free trial says nothing of what the plan is paid.
      if (paid && !paid.trialDays) day.cents[paid.currency] = (day.cents[paid.currency] ?? 0) + paid.amountCents;
    }
  }
  return list;
}

/** Adds up amounts by currency. */
export function sumCents(parts: readonly Record<string, number>[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const part of parts) for (const [c, v] of Object.entries(part)) out[c] = (out[c] ?? 0) + v;
  return out;
}
