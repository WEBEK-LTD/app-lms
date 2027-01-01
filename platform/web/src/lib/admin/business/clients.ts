import type { AppFact, ClientFact, PaymentFact, ProductDayCounts } from "../../data/business-types";
import type { Agency, ClientMilestone, License, ProductDay } from "../../data/types";
import { addDays } from "../../analytics/days";
import { clientAccountState } from "../../license/status";
import { currentPlanId, trialTime } from "../../billing/plan-change";
import { planName, type Plan, type PlanInfo } from "../../plans";
import { getPlans } from "../../settings/platform";
import { inDays, type Period } from "../../site-analytics/period";
import { firstsByClient, FUNNEL, FUNNEL_LABEL, median, sourceLabel, type FunnelStep } from "../product";
import { countryLabel, demoIdOf, HOURS, inSlots, languageLabel, rhythm, share, slotsOf, tally, teamDay, WEEKDAYS, type CsvTable, type Reading, type Slots } from "./common";
import { isMoneyIn } from "./sales";

/**
 * 300 Admin › Analytics › Clients: the accounts made in the period (when,
 * from where, how far they got), where every account stands now, and the
 * plans kept and lost from the daily snapshots. The demo account is never
 * counted; a deleted account is in none of them (only its payments are kept).
 */

const DAY_MS = 86_400_000;

/** Where an account stands: its best app decides, and a plan that runs says whether money was ever paid for it. */
export type ClientState = "paying" | "trial" | "given" | "ended" | "waiting" | "suspended";
export const CLIENT_STATE: Record<ClientState, { name: string; note: string }> = {
  paying: { name: "Plan running, paid for", note: "Paid at least once" },
  trial: { name: "On the free trial", note: "Nothing paid yet: Stripe charges the plan when it ends" },
  given: { name: "Plan running, never paid", note: "Given by our team, or a coupon paid it in full" },
  ended: { name: "Plan ended", note: "Had one, none runs now" },
  waiting: { name: "Never had a plan", note: "Signed up, still building or left" },
  suspended: { name: "Suspended", note: "Stopped by our team" },
};
export const CLIENT_STATES = Object.keys(CLIENT_STATE) as ClientState[];

/** The last sign-in, by how long ago. */
export const SEEN = [
  { key: "week", name: "In the last 7 days", days: 7 },
  { key: "month", name: "8 to 30 days ago", days: 30 },
  { key: "quarter", name: "31 to 90 days ago", days: 90 },
  { key: "older", name: "More than 90 days ago", days: Infinity },
  { key: "never", name: "No sign-in kept", days: null },
] as const;

export interface GroupRow {
  key: string;
  name: string;
  /** Accounts made in the period. */
  clients: number;
  /** Of them, with a build that worked, and who paid, by now. */
  ready: number;
  paid: number;
}

export interface ClientsReport {
  total: number;
  slots: Slots;
  signUps: number;
  signUpsBefore: number;
  bySlot: number[];
  bySlotBefore: number[] | null;
  hours: number[];
  weekdays: number[];
  byCountry: GroupRow[];
  byLanguage: GroupRow[];
  bySource: GroupRow[];
  byCampaign: GroupRow[];
  /** Accounts an agency made or brought, against those who came on their own. */
  fromAgencies: { now: number; before: number };
  states: { key: ClientState; count: number; agencies: number }[];
  running: { key: string; name: string; count: number; paid: number }[];
  steps: { key: "signed_up" | FunnelStep; name: string; now: number; before: number }[];
  times: { key: FunnelStep; name: string; days: number | null; clients: number; before: number | null }[];
  /** Null without a snapshot in the period. */
  kept: { from: string; to: string; atStart: number; atEnd: number; gained: number; lost: number; churn: number | null; before: { gained: number; lost: number; churn: number | null } | null; days: { day: string; active: number; expired: number }[] } | null;
  appsEach: { key: string; name: string; count: number }[];
  manyApps: { id: string; name: string; apps: number; running: number }[];
  seen: { key: string; name: string; count: number; running: number }[];
  /** Running, paid for, and not signed in for 30 days: the ones to call. */
  quiet: { id: string; name: string; lastSignInAt: Date | null }[];
  agencies: { id: string; name: string; status: string; clients: number; running: number; joined: number }[];
}

export interface ClientsFacts {
  clients: ClientFact[];
  apps: AppFact[];
  licences: License[];
  payments: PaymentFact[];
  milestones: ClientMilestone[];
  /** Every day's counts, and the whole snapshots at the ends of the two periods. */
  days: ProductDayCounts[];
  ends: ProductDay[];
  agencies: Pick<Agency, "id" | "name" | "status">[];
  plans: Record<Plan, PlanInfo>;
  demoId: string | null;
}

export async function readClients({ store, period, now }: Reading): Promise<ClientsFacts> {
  const [demoId, clients, apps, licences, payments, milestones, days, agencies, plans] = await Promise.all([
    demoIdOf(store),
    store.listClientFacts(),
    store.listAppFacts(),
    store.listLicenses(),
    store.listPaymentFacts({ startedSince: now }),
    store.listMilestones({ kinds: ["signed_up", ...FUNNEL] }),
    // From the day before: how it stood when the period before began.
    store.listProductDayCounts({ from: addDays(period.before.from, -1), to: period.to }),
    store.listAgencies(),
    getPlans(store),
  ]);
  const ends = [snapshotEnds(days, period.from, period.to), snapshotEnds(days, period.before.from, period.before.to)].flatMap((e) => (e ? [e.first, e.last] : []));
  return { clients, apps, licences, payments, milestones, days, ends: await store.listProductDaysOn([...new Set(ends)]), agencies, plans, demoId };
}

/** The snapshots these days begin and end with: the day before says how it stood at the start. Null with less than two. */
export function snapshotEnds(days: readonly { day: string }[], from: string, to: string): { first: string; last: string } | null {
  const inside = days.map((d) => d.day).filter((d) => d >= from && d <= to).sort();
  const eve = addDays(from, -1);
  const first = days.some((d) => d.day === eve) ? eve : inside[0];
  const last = inside.at(-1);
  return first && last && first !== last ? { first, last } : null;
}

/** Who still has a plan running from the first snapshot to the last, who lost it and who got one. */
export function plansKept(ends: readonly ProductDay[], at: { first: string; last: string } | null) {
  const first = ends.find((d) => d.day === at?.first);
  const last = ends.find((d) => d.day === at?.last);
  if (!first || !last) return null;
  const start = new Set(first.activeClientIds);
  const end = new Set(last.activeClientIds);
  const lost = [...start].filter((id) => !end.has(id)).length;
  return { from: first.day, to: last.day, atStart: start.size, atEnd: end.size, gained: [...end].filter((id) => !start.has(id)).length, lost, churn: share(lost, start.size) };
}

export function clientsReport(facts: ClientsFacts, period: Period, now: Date): ClientsReport {
  const { demoId } = facts;
  const clients = facts.clients.filter((c) => c.id !== demoId);
  const made = clients.filter((c) => inDays(c.createdAt, period));
  const madeBefore = clients.filter((c) => inDays(c.createdAt, period.before));
  const steps = firstsByClient(facts.milestones);
  const firstsOf = (id: string) => steps.get(id)?.firsts ?? {};
  const sourceOf = (id: string) => steps.get(id)?.source ?? null;

  const apps = facts.apps.filter((a) => !a.demo && a.clientId !== demoId);
  const appsOf = new Map(tally(apps, (a) => a.clientId).map((t) => [t.key, t.count]));
  const licencesOf = new Map<string, License[]>();
  for (const l of facts.licences) licencesOf.set(l.clientId, [...(licencesOf.get(l.clientId) ?? []), l]);
  // Paid for by the client or by their agency: from its balance too, whose money came in before.
  const paidPlans = facts.payments.filter((p) => p.purpose === "plan" && (isMoneyIn(p) || (p.status === "paid" && p.method === "agency_balance" && p.amountCents > 0)));
  const payers = new Set(paidPlans.map((p) => p.clientId));
  const paidApps = new Set(paidPlans.map((p) => `${p.clientId}:${p.appId ?? ""}`));

  // 320 In its free trial: nothing was paid, and the plan runs no longer than the trial.
  const trialUntil = new Map(facts.payments.flatMap((p) => (p.trialDays && p.status === "paid" && p.paidAt ? [[p.clientId, trialTime(p)!.until.getTime()] as const] : [])));
  const onTrial = (c: ClientFact) => trialUntil.has(c.id) && (licencesOf.get(c.id) ?? []).every((l) => l.expiresAt.getTime() <= trialUntil.get(c.id)!);
  const stateOf = (c: ClientFact): ClientState => {
    const state = clientAccountState(c, licencesOf.get(c.id) ?? [], now);
    return state === "suspended" ? "suspended" : state === "active" ? (payers.has(c.id) ? "paying" : onTrial(c) ? "trial" : "given") : state === "expired" ? "ended" : "waiting";
  };
  const states = new Map(clients.map((c) => [c.id, stateOf(c)]));
  const runs = (id: string) => states.get(id) === "paying" || states.get(id) === "trial" || states.get(id) === "given";

  const slots = slotsOf(period);
  const day = (c: ClientFact) => teamDay(c.createdAt);
  const { hours, weekdays } = rhythm(made, (c) => c.createdAt);

  const groups = (key: (c: ClientFact) => string | null, name: (key: string) => string = (k) => k): GroupRow[] => {
    const rows = new Map<string, GroupRow>();
    for (const c of made) {
      const k = key(c);
      if (k === null) continue;
      const row = rows.get(k) ?? { key: k, name: name(k), clients: 0, ready: 0, paid: 0 };
      const firsts = firstsOf(c.id);
      rows.set(k, { ...row, clients: row.clients + 1, ready: row.ready + (firsts.build_ready ? 1 : 0), paid: row.paid + (firsts.paid ? 1 : 0) });
    }
    return [...rows.values()].sort((a, b) => b.clients - a.clients || a.name.localeCompare(b.name));
  };

  const reached = (list: ClientFact[], step: FunnelStep) => list.filter((c) => firstsOf(c.id)[step]).length;
  const spans = (list: ClientFact[], step: FunnelStep) => list.flatMap((c) => { const at = firstsOf(c.id)[step]; return at ? [Math.max(0, at.getTime() - c.createdAt.getTime()) / DAY_MS] : []; });
  const oneDecimal = (value: number | null) => (value === null ? null : Math.round(value * 10) / 10);

  const running = new Map<string, { count: number; paid: number }>();
  for (const l of facts.licences) {
    if (l.expiresAt.getTime() <= now.getTime() || !runs(l.clientId)) continue;
    const plan = currentPlanId(l, now);
    const row = running.get(plan) ?? { count: 0, paid: 0 };
    running.set(plan, { count: row.count + 1, paid: row.paid + (paidApps.has(`${l.clientId}:${l.appId ?? ""}`) || paidApps.has(`${l.clientId}:`) ? 1 : 0) });
  }

  const seenOf = (c: ClientFact) => {
    if (!c.lastSignInAt) return "never";
    const ago = (now.getTime() - c.lastSignInAt.getTime()) / DAY_MS;
    return SEEN.find((s) => s.days !== null && ago <= s.days)!.key;
  };
  const kept = plansKept(facts.ends, snapshotEnds(facts.days, period.from, period.to));
  const keptBefore = plansKept(facts.ends, snapshotEnds(facts.days, period.before.from, period.before.to));
  const each = (c: ClientFact) => { const n = appsOf.get(c.id) ?? 0; return n > 5 ? "6" : String(n); };
  const eachName = (n: string) => (n === "0" ? "No app yet" : n === "1" ? "1 app" : n === "6" ? "6 apps or more" : `${n} apps`);
  const runningApps = tally(facts.licences.filter((l) => l.appId && l.expiresAt.getTime() > now.getTime()), (l) => l.clientId);

  return {
    total: clients.length,
    slots,
    signUps: made.length,
    signUpsBefore: madeBefore.length,
    bySlot: inSlots(made, slots, day),
    bySlotBefore: slots.by === "day" ? inSlots(madeBefore, slotsOf(period.before, "day"), day) : null,
    hours,
    weekdays,
    byCountry: groups((c) => c.country ?? "unknown", countryLabel),
    byLanguage: groups((c) => c.language ?? "unknown", (k) => languageLabel(k, "Not chosen (English)")),
    bySource: groups((c) => sourceLabel(sourceOf(c.id))),
    byCampaign: groups((c) => sourceOf(c.id)?.utmCampaign || null),
    fromAgencies: { now: made.filter((c) => c.agencyId).length, before: madeBefore.filter((c) => c.agencyId).length },
    states: CLIENT_STATES.map((key) => ({ key, count: clients.filter((c) => states.get(c.id) === key).length, agencies: clients.filter((c) => c.agencyId && states.get(c.id) === key).length })),
    running: [...running].map(([key, row]) => ({ key, name: planName(key as Plan, facts.plans), ...row })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    steps: [{ key: "signed_up" as const, name: "Signed up", now: made.length, before: madeBefore.length }, ...FUNNEL.map((step) => ({ key: step, name: FUNNEL_LABEL[step], now: reached(made, step), before: reached(madeBefore, step) }))],
    times: FUNNEL.map((step) => ({ key: step, name: FUNNEL_LABEL[step], days: oneDecimal(median(spans(made, step))), clients: spans(made, step).length, before: oneDecimal(median(spans(madeBefore, step))) })),
    kept: kept ? { ...kept, before: keptBefore ? { gained: keptBefore.gained, lost: keptBefore.lost, churn: keptBefore.churn } : null, days: facts.days.filter((d) => d.day >= period.from && d.day <= period.to).map((d) => ({ day: d.day, active: d.active, expired: d.expired })) } : null,
    appsEach: tally(clients, each).map((t) => ({ ...t, name: eachName(t.key) })).sort((a, b) => a.key.localeCompare(b.key)),
    manyApps: clients
      .map((c) => ({ id: c.id, name: c.name, apps: appsOf.get(c.id) ?? 0, running: runningApps.find((t) => t.key === c.id)?.count ?? 0 }))
      .filter((c) => c.apps > 1)
      .sort((a, b) => b.apps - a.apps || b.running - a.running || a.name.localeCompare(b.name)),
    seen: SEEN.map((s) => { const list = clients.filter((c) => seenOf(c) === s.key); return { key: s.key, name: s.name, count: list.length, running: list.filter((c) => runs(c.id)).length }; }),
    quiet: clients
      .filter((c) => states.get(c.id) === "paying" && (!c.lastSignInAt || now.getTime() - c.lastSignInAt.getTime() > 30 * DAY_MS))
      .map((c) => ({ id: c.id, name: c.name, lastSignInAt: c.lastSignInAt }))
      .sort((a, b) => (a.lastSignInAt?.getTime() ?? 0) - (b.lastSignInAt?.getTime() ?? 0)),
    agencies: facts.agencies
      .map((a) => { const own = clients.filter((c) => c.agencyId === a.id); return { id: a.id, name: a.name, status: a.status, clients: own.length, running: own.filter((c) => runs(c.id)).length, joined: own.filter((c) => inDays(c.createdAt, period)).length }; })
      .sort((a, b) => b.clients - a.clients || a.name.localeCompare(b.name)),
  };
}

// The CSV --------------------------------------------------------------------

export function clientsTables(r: ClientsReport): CsvTable[] {
  const group = (title: string, first: string, rows: GroupRow[]): CsvTable => ({ title, head: [first, "New accounts", "A build worked", "Paid"], rows: rows.map((x) => [x.name, x.clients, x.ready, x.paid]) });
  return [
    { title: "New accounts", head: ["Measure", "This period", "Before"], rows: [["New accounts", r.signUps, r.signUpsBefore], ["Of them, an agency's clients", r.fromAgencies.now, r.fromAgencies.before]] },
    { title: r.slots.by === "day" ? "New accounts by day" : "New accounts by month", head: [r.slots.by === "day" ? "Day" : "Month", "New accounts"], rows: r.slots.keys.map((k, i) => [k, r.bySlot[i]!]) },
    { title: "New accounts by hour", head: ["Hour", "New accounts"], rows: HOURS.map((h, i) => [h, r.hours[i]!]) },
    { title: "New accounts by weekday", head: ["Weekday", "New accounts"], rows: WEEKDAYS.map((d, i) => [d, r.weekdays[i]!]) },
    group("Countries", "Country", r.byCountry),
    group("Dashboard languages", "Language", r.byLanguage),
    group("Where they came from", "Source", r.bySource),
    group("Campaigns", "Campaign", r.byCampaign),
    { title: "How far the new accounts got", head: ["Step", "Reached", "Reached, period before"], rows: r.steps.map((s) => [s.name, s.now, s.before]) },
    { title: "Days from sign-up to each step (the middle one)", head: ["Step", "Days", "Accounts", "Days, period before"], rows: r.times.map((t) => [t.name, t.days, t.clients, t.before]) },
    { title: "Accounts now", head: ["State", "Accounts", "Of them, agencies' clients"], rows: r.states.map((s) => [CLIENT_STATE[s.key].name, s.count, s.agencies]) },
    { title: "Plans running now", head: ["Plan", "Apps", "Paid for"], rows: r.running.map((p) => [p.name, p.count, p.paid]) },
    { title: "Accounts with a plan running", head: ["Measure", "Value"], rows: r.kept ? [["At the start", r.kept.atStart], ["Gained", r.kept.gained], ["Lost", r.kept.lost], ["At the end", r.kept.atEnd], ["Lost, %", r.kept.churn]] : [] },
    { title: "Accounts with a plan running, by day (UTC)", head: ["Day", "Running", "Ended"], rows: r.kept?.days.map((d) => [d.day, d.active, d.expired]) ?? [] },
    { title: "Apps each account has", head: ["Apps", "Accounts"], rows: r.appsEach.map((x) => [x.name, x.count]) },
    { title: "Clients with several apps", head: ["Client", "Apps", "Plans running"], rows: r.manyApps.map((x) => [x.name, x.apps, x.running]) },
    { title: "Last sign-in", head: ["When", "Accounts", "With a plan running"], rows: r.seen.map((s) => [s.name, s.count, s.running]) },
    { title: "Paying clients who haven't signed in for 30 days", head: ["Client", "Last sign-in (UTC)"], rows: r.quiet.map((c) => [c.name, c.lastSignInAt?.toISOString() ?? "Never"]) },
    { title: "Agencies", head: ["Agency", "State", "Clients", "With a plan running", "Joined in this period"], rows: r.agencies.map((a) => [a.name, a.status, a.clients, a.running, a.joined]) },
  ];
}
