import { dashboardMessages } from "@/i18n/dashboard";
import type { AppFact, BuildFact, ClientFact, PublishingFact } from "../../data/business-types";
import type { ClientMilestone, FailureCode, License, PublishingStatus, PublishingStore, StageKey } from "../../data/types";
import { kindOf } from "../../app/kinds";
import { appState } from "../../license/status";
import { designCatalog } from "../../pages/designs/catalog";
import { PUBLISHING_STATUSES, STORE_TITLE } from "../../publishing/steps";
import { switchGroups } from "../../switches";
import { inDays, sinceOf, type Period } from "../../site-analytics/period";
import { median, stageLabel } from "../product";
import { demoIdOf, HOURS, inSlots, rhythm, share, slotsOf, tally, teamDay, WEEKDAYS, type CsvTable, type Reading, type Slots } from "./common";

/**
 * 300 Admin › Analytics › Apps: the apps clients have (their kinds, what they
 * run on, their templates), their builds in the period, and where the ones
 * our team publishes stand in each store. Demo apps and their builds aren't
 * counted; neither are deleted apps, whose builds stay in.
 */

const TEMPLATE_LOOK = { classic: "Classic look", bold: "Bold look", minimal: "Minimal look" } as const;
const VARIANT_LABEL = { app: "The app itself", courier: "Couriers' or drivers' app", vendor: "Vendors' app", staff: "Staff app" } as const;

/** What the diagnosis of a failed build found, for our team. */
export const FAILURE_LABEL: Record<FailureCode, string> = {
  icon: "The app's icon",
  firebase_android: "Firebase file for another package name",
  firebase_ios: "Firebase file for another bundle ID",
  android_signing: "Android upload key's password",
  ios_signing: "No Apple certificate or profile",
  apple_key: "App Store Connect key refused",
  apple_agreement: "An Apple agreement to accept",
  version_used: "Version already in the store",
  play_permission: "No permission in Play Console",
  play_app_missing: "App not in Play Console yet",
  infrastructure: "Our build machine",
  ios_bundle_id_taken: "Bundle ID belongs to someone else",
  ios_certificates_full: "Too many Apple certificates",
  ios_app_missing: "App not in App Store Connect yet",
  ios_no_mac_runner: "No machine free for the iPhone app",
  unknown: "Not known",
};

export interface AppsRow {
  key: string;
  name: string;
  /** Apps there are now. */
  apps: number;
  /** Of them, made in the period, and with a plan running now. */
  added: number;
  running: number;
}

export interface OutcomeRow {
  key: string;
  name: string;
  done: number;
  failed: number;
  /** Percent of the finished ones. */
  rate: number | null;
}

export interface BuildCounts {
  total: number;
  worked: number;
  failed: number;
  open: number;
  rate: number | null;
  /** Middle minutes from the start to the end of the ones that worked, and from being asked for to the start. */
  minutes: number | null;
  waited: number | null;
  apps: number;
}

export interface AppsReport {
  total: number;
  added: number;
  addedBefore: number;
  slots: Slots;
  bySlot: number[];
  bySlotBefore: number[] | null;
  states: { key: string; name: string; count: number }[];
  byKind: AppsRow[];
  byWebsite: AppsRow[];
  bySection: AppsRow[];
  byTemplate: AppsRow[];
  builds: BuildCounts;
  buildsBefore: BuildCounts;
  worked: number[];
  failed: number[];
  hours: number[];
  weekdays: number[];
  /** Each stage a build goes through. */
  stages: OutcomeRow[];
  failedAt: { key: string; name: string; count: number }[];
  causes: { key: string; name: string; count: number }[];
  startedBy: OutcomeRow[];
  variants: OutcomeRow[];
  failing: { id: string; name: string; clientId: string; builds: number; failed: number }[];
  /** The apps our team publishes, by store and where they stand. */
  stores: { key: PublishingStore; name: string; counts: Record<PublishingStatus, number>; total: number }[];
  publishers: { key: "managed" | "self" | "none"; name: string; apps: number; sent: number }[];
  /** Apps our team marked live in at least one store: now, and for the first time in the period. */
  live: { now: number; since: number; before: number };
}

export interface AppsFacts {
  apps: AppFact[];
  clients: ClientFact[];
  licences: Pick<License, "appId" | "expiresAt">[];
  builds: BuildFact[];
  publishing: PublishingFact[];
  live: Pick<ClientMilestone, "clientId" | "appId" | "ref" | "at">[];
  /** Ready-made designs' names by id. */
  designs: Map<string, string>;
  demoId: string | null;
}

export async function readApps({ store, period }: Reading): Promise<AppsFacts> {
  const [demoId, apps, clients, licences, builds, publishing, live, designs] = await Promise.all([
    demoIdOf(store),
    store.listAppFacts(),
    store.listClientFacts(),
    store.listLicenses(),
    store.listBuildFacts(sinceOf(period.before.from)),
    store.listPublishingFacts(),
    store.listMilestones({ kinds: ["store_live"] }),
    designCatalog(store),
  ]);
  return { apps, clients, licences, builds, publishing, live, designs: new Map(designs.map((d) => [d.id, d.name])), demoId };
}

let websites: Map<string, string> | null = null;
/** What an app runs on, as Admin › Switches names it. */
function websiteName(id: string): string {
  websites ??= new Map(switchGroups().find((g) => g.kind === "website")!.items.map((i) => [i.id, i.label]));
  return websites.get(id) ?? id;
}

const STUDIO_WORDS = dashboardMessages("en").studio as Record<string, unknown>;
/** The template an app started from: a ready-made design, a Studio template, or only its look. */
export function templateName(app: Pick<AppFact, "section" | "template" | "design">, designs: Map<string, string>): string {
  if (app.design) {
    const studio = STUDIO_WORDS[`tpl_${app.design}`];
    return designs.get(app.design) ?? (typeof studio === "string" ? studio : app.design);
  }
  return app.section === "studio" ? "No template" : TEMPLATE_LOOK[app.template];
}

/** What had a build made. The client pressing Build, our team doing it for them and a saved change that builds itself are one kind: which it was isn't kept. */
export function startedBy(b: Pick<BuildFact, "byRelease" | "rebuild" | "only">): { key: string; name: string } {
  if (b.byRelease) return { key: "release", name: "A new version of Yallapp's own app" };
  if (b.rebuild) return { key: "rebuild", name: "An earlier version, built again" };
  return b.only ? { key: "only", name: "One platform only, asked for in the dashboard" } : { key: "asked", name: "Asked for in the dashboard, or after a saved change" };
}

const STAGES: StageKey[] = ["android", "ios", "upload_play", "upload_testflight", "app_review", "upload_galaxy", "upload_appgallery", "upload_xiaomi"];
const SENT: StageKey[] = ["upload_play", "upload_testflight", "upload_galaxy", "upload_appgallery", "upload_xiaomi"];

const outcome = (key: string, name: string, done: number, failed: number): OutcomeRow => ({ key, name, done, failed, rate: share(done, done + failed) });

function countsOf(builds: readonly BuildFact[]): BuildCounts {
  const worked = builds.filter((b) => b.status === "ready");
  const failed = builds.filter((b) => b.status === "failed").length;
  const minutes = (list: readonly BuildFact[], from: (b: BuildFact) => Date | null, to: (b: BuildFact) => Date | null) => {
    const value = median(list.flatMap((b) => { const a = from(b); const z = to(b); return a && z ? [Math.max(0, z.getTime() - a.getTime()) / 60_000] : []; }));
    return value === null ? null : Math.round(value);
  };
  return {
    total: builds.length,
    worked: worked.length,
    failed,
    open: builds.length - worked.length - failed,
    rate: share(worked.length, worked.length + failed),
    minutes: minutes(worked, (b) => b.startedAt, (b) => b.finishedAt),
    waited: minutes(builds, (b) => b.createdAt, (b) => b.startedAt),
    apps: new Set(builds.map((b) => b.appId)).size,
  };
}

export function appsReport(facts: AppsFacts, period: Period, now: Date): AppsReport {
  const { demoId } = facts;
  const isDemo = (a: AppFact) => a.demo || a.clientId === demoId;
  const demos = new Set(facts.apps.filter(isDemo).map((a) => a.id));
  const apps = facts.apps.filter((a) => !isDemo(a));
  const byId = new Map(apps.map((a) => [a.id, a]));
  const clients = new Map(facts.clients.map((c) => [c.id, c]));
  const licences = new Map(facts.licences.filter((l) => l.appId).map((l) => [l.appId!, l]));
  const stateOf = (a: AppFact) => { const client = clients.get(a.clientId); return client ? appState(client, licences.get(a.id) ?? null, now) : "pending"; };
  const states = new Map(apps.map((a) => [a.id, stateOf(a)]));

  const made = apps.filter((a) => inDays(a.createdAt, period));
  const madeBefore = apps.filter((a) => inDays(a.createdAt, period.before));
  const slots = slotsOf(period);
  const madeOn = (a: AppFact) => teamDay(a.createdAt);
  const rows = (key: (a: AppFact) => string, name: (key: string) => string = (k) => k): AppsRow[] => {
    const groups = new Map<string, AppsRow>();
    for (const a of apps) {
      const k = key(a);
      const row = groups.get(k) ?? { key: k, name: name(k), apps: 0, added: 0, running: 0 };
      groups.set(k, { ...row, apps: row.apps + 1, added: row.added + (inDays(a.createdAt, period) ? 1 : 0), running: row.running + (states.get(a.id) === "active" ? 1 : 0) });
    }
    return [...groups.values()].sort((a, b) => b.apps - a.apps || a.name.localeCompare(b.name));
  };

  const all = facts.builds.filter((b) => b.clientId !== demoId && !demos.has(b.appId));
  const builds = all.filter((b) => inDays(b.createdAt, period));
  const failed = builds.filter((b) => b.status === "failed");
  const { hours, weekdays } = rhythm(builds, (b) => b.createdAt);
  const asked = (b: BuildFact) => teamDay(b.createdAt);
  const stoppedAt = (b: BuildFact) => { const stage = Object.entries(b.stages).find(([, s]) => s === "failed")?.[0] ?? b.failure?.stage; return stage ? stageLabel(stage) : "Before a stage"; };
  const outcomes = (key: (b: BuildFact) => string, name: (key: string) => string) =>
    tally(builds, key).map((t) => { const own = builds.filter((b) => key(b) === t.key); return outcome(t.key, name(t.key), own.filter((b) => b.status === "ready").length, own.filter((b) => b.status === "failed").length); });
  const causeNames = new Map(builds.map((b) => { const by = startedBy(b); return [by.key, by.name]; }));

  // Only what our team publishes is followed store by store; a client who publishes on their own tells no one.
  const managed = facts.publishing.filter((p) => p.mode === "managed" && byId.has(p.appId));
  const stores = (Object.keys(STORE_TITLE) as PublishingStore[])
    .map((key) => {
      const counts = Object.fromEntries(PUBLISHING_STATUSES.map((s) => [s, managed.filter((p) => p.stores[key]?.status === s).length])) as Record<PublishingStatus, number>;
      return { key, name: STORE_TITLE[key], counts, total: managed.filter((p) => p.stores[key]).length };
    })
    .filter((s) => s.total > 0);
  const modeOf = new Map(facts.publishing.map((p) => [p.appId, p.mode]));
  const publisher = (a: AppFact) => modeOf.get(a.id) ?? a.publishingMode ?? "none";
  const sent = new Set(builds.filter((b) => SENT.some((s) => b.stages[s] === "done")).map((b) => b.appId));
  const live = facts.live.filter((m) => m.clientId !== demoId && !demos.has(m.ref));

  return {
    total: apps.length,
    added: made.length,
    addedBefore: madeBefore.length,
    slots,
    bySlot: inSlots(made, slots, madeOn),
    bySlotBefore: slots.by === "day" ? inSlots(madeBefore, slotsOf(period.before, "day"), madeOn) : null,
    states: [
      { key: "active", name: "A plan running" },
      { key: "expired", name: "Its plan ended" },
      { key: "pending", name: "Never had a plan" },
      { key: "suspended", name: "Its account is suspended" },
    ].map((s) => ({ ...s, count: apps.filter((a) => states.get(a.id) === s.key).length })),
    byKind: rows((a) => kindOf(a).name),
    byWebsite: rows((a) => a.website, websiteName),
    bySection: rows((a) => (a.section === "studio" ? "Yallapp Studio" : "The App editor")),
    byTemplate: rows((a) => templateName(a, facts.designs)),
    builds: countsOf(builds),
    buildsBefore: countsOf(all.filter((b) => inDays(b.createdAt, period.before))),
    worked: inSlots(builds.filter((b) => b.status === "ready"), slots, asked),
    failed: inSlots(failed, slots, asked),
    hours,
    weekdays,
    stages: STAGES.map((s) => outcome(s, stageLabel(s), builds.filter((b) => b.stages[s] === "done").length, builds.filter((b) => b.stages[s] === "failed").length)).filter((s) => s.done + s.failed > 0),
    failedAt: tally(failed, stoppedAt).map((t) => ({ ...t, name: t.key })),
    causes: tally(failed, (b) => b.failure?.code ?? "unknown").map((t) => ({ ...t, name: FAILURE_LABEL[t.key as FailureCode] ?? t.key })),
    startedBy: outcomes((b) => startedBy(b).key, (k) => causeNames.get(k)!),
    variants: outcomes((b) => b.variant, (k) => VARIANT_LABEL[k as keyof typeof VARIANT_LABEL]),
    failing: tally(failed, (b) => b.appId)
      .map((t) => { const app = byId.get(t.key); const own = builds.filter((b) => b.appId === t.key); return { id: t.key, name: app ? app.name || "Untitled app" : "A deleted app", clientId: own[0]!.clientId, builds: own.length, failed: t.count }; }),
    stores,
    publishers: ([["managed", "Our team, for the client"], ["self", "The client, on their own"], ["none", "Not chosen yet"]] as const).map(([key, name]) => { const own = apps.filter((a) => publisher(a) === key); return { key, name, apps: own.length, sent: own.filter((a) => sent.has(a.id)).length }; }),
    live: {
      now: new Set(managed.filter((p) => Object.values(p.stores).some((s) => s?.status === "live")).map((p) => p.appId)).size,
      since: live.filter((m) => inDays(m.at, period)).length,
      before: live.filter((m) => inDays(m.at, period.before)).length,
    },
  };
}

// The CSV --------------------------------------------------------------------

export function appsTables(r: AppsReport, statusName: Record<PublishingStatus, string>): CsvTable[] {
  const rows = (title: string, first: string, list: AppsRow[]): CsvTable => ({ title, head: [first, "Apps now", "Made in this period", "With a plan running"], rows: list.map((x) => [x.name, x.apps, x.added, x.running]) });
  const outcomes = (title: string, first: string, list: OutcomeRow[]): CsvTable => ({ title, head: [first, "Worked", "Failed", "Worked %"], rows: list.map((x) => [x.name, x.done, x.failed, x.rate]) });
  const counts = (title: string, first: string, list: { name: string; count: number }[], what: string): CsvTable => ({ title, head: [first, what], rows: list.map((x) => [x.name, x.count]) });
  const slot = r.slots.by === "day" ? "Day" : "Month";
  return [
    { title: "Apps", head: ["Measure", "This period", "Before"], rows: [["Apps now", r.total, null], ["New apps", r.added, r.addedBefore], ["Went live in a store for the first time", r.live.since, r.live.before]] },
    { title: `New apps by ${slot.toLowerCase()}`, head: [slot, "New apps"], rows: r.slots.keys.map((k, i) => [k, r.bySlot[i]!]) },
    counts("Apps by where their plan stands", "State", r.states, "Apps"),
    rows("Kinds", "Kind", r.byKind),
    rows("What they run on", "Website", r.byWebsite),
    rows("Where they are made", "Editor", r.bySection),
    rows("Templates", "Template", r.byTemplate),
    {
      title: "Builds",
      head: ["Measure", "This period", "Before"],
      rows: [
        ["Builds", r.builds.total, r.buildsBefore.total],
        ["Worked", r.builds.worked, r.buildsBefore.worked],
        ["Failed", r.builds.failed, r.buildsBefore.failed],
        ["Not finished", r.builds.open, r.buildsBefore.open],
        ["Worked, %", r.builds.rate, r.buildsBefore.rate],
        ["Minutes to build (the middle one)", r.builds.minutes, r.buildsBefore.minutes],
        ["Minutes waited for a machine (the middle one)", r.builds.waited, r.buildsBefore.waited],
        ["Apps built", r.builds.apps, r.buildsBefore.apps],
      ],
    },
    { title: `Builds by ${slot.toLowerCase()}`, head: [slot, "Worked", "Failed"], rows: r.slots.keys.map((k, i) => [k, r.worked[i]!, r.failed[i]!]) },
    { title: "Builds by hour", head: ["Hour", "Builds"], rows: HOURS.map((h, i) => [h, r.hours[i]!]) },
    { title: "Builds by weekday", head: ["Weekday", "Builds"], rows: WEEKDAYS.map((d, i) => [d, r.weekdays[i]!]) },
    outcomes("Each stage", "Stage", r.stages),
    counts("Where failed builds stopped", "Stage", r.failedAt, "Failed builds"),
    counts("Why they failed", "Cause", r.causes, "Failed builds"),
    outcomes("What started them", "Started by", r.startedBy),
    outcomes("Which app", "App", r.variants),
    { title: "Apps whose builds failed most", head: ["App", "Builds", "Failed"], rows: r.failing.map((x) => [x.name, x.builds, x.failed]) },
    { title: "Apps our team publishes, by store", head: ["Store", ...PUBLISHING_STATUSES.map((s) => statusName[s])], rows: r.stores.map((s) => [s.name, ...PUBLISHING_STATUSES.map((k) => s.counts[k])]) },
    { title: "Who publishes", head: ["Who", "Apps", "Sent to a store by a build in this period"], rows: r.publishers.map((p) => [p.name, p.apps, p.sent]) },
  ];
}
