import { appLabel } from "../app/label";
import { isLifetimeEnd } from "../billing/periods";
import { trialTime } from "../billing/plan-change";
import type { App, AppError, Build, Client, License, PlanPayment } from "../data/types";
import { appState } from "../license/status";
import { MOVE_MAX_ATTEMPTS } from "../apps/move";

/**
 * What a client's page in the admin says, for the website's page
 * (app/admin/clients/[id]) and 326 the same page in Yallapp Business
 * (lib/staff/content/collections/clients*.ts). Pure.
 */

/** What a client action did, by the `done` its page goes back with. */
export const DONE: Record<string, string> = {
  // 132.112–132.115 Apps moved and copied, plans moved.
  moved: "The app moved into this account. Both accounts were emailed and the move is in both audit logs.",
  "plan-moved": "The plan moved. Both accounts were emailed and the move is in both audit logs.",
  copied: "The app was copied into this account. It starts without a plan, like a new app.",
  "copied-media": "The app was copied into this account, but some Media files couldn't be copied: the audit log names them.",
  // 125 VIP
  manager: "Account manager saved.",
  call: "Call saved.",
  // 51 Storage packs added or removed by the team.
  "storage-added": "Storage pack added.",
  "storage-removed": "Storage pack removed.",
  "storage-removed-renews": "Storage pack removed. The plan renews on its own with this pack in its price, so it's charged and given again with the next period: to end it, stop that renewal under Payments.",
  "storage-refused": "The storage pack wasn't changed: check the pack and the date.",
  activated: "Activated. The license key was emailed to the client.",
  renewed: "Saved. The client was emailed the new date.",
  suspended: "Suspended. The plugin now reports the license as suspended.",
  reinstated: "Reinstated.",
  regenerated: "New license key created. The old key no longer works.",
  released: "The license was released from its website.",
  hosted: "The app now uses the hosted API. The client chooses where its content comes from on their Website step; its next build signs customers in through Yallapp.",
  "wordpress-ready": "The app now gets its content from the client's new WordPress site. The client was emailed and sees a notice on their dashboard.",
  unhosted: "The app no longer uses the hosted API. The client chooses a website on their Website step.",
  rerun: "The build is queued again.",
  "signed-out": "The app user was signed out of every device.",
  "user-deleted": "The app user was deleted with their devices and notifications.",
  "license-sent": "The activation email was sent again.",
  "password-sent": "A password link was emailed to the client.",
};

export const RERUN_FAILED: Record<string, string> = {
  setup_incomplete: "The build can't run: the app setup isn't complete.",
  license_inactive: "The build can't run: the app's plan isn't active.",
  build_running: "The build can't run: another build is in progress.",
  version_too_low: "The build can't run: a newer version was built since.",
  invalid_config: "The build can't run: some app details aren't valid.",
  // 110.2
  samples: "The build can't run: the app still has sample entries. The client removes them, or edits them to make them theirs, before it goes to the stores.",
};

/** 132.112 Why a request to move an app (or its plan) isn't waiting any more, by its page's `closed`. */
export const MOVE_CLOSED: Record<string, string> = {
  cancelled: "The request was cancelled: the code no longer works.",
  expired: "The code expired after 15 minutes. Send a new one.",
  attempts: `The request was closed after ${MOVE_MAX_ATTEMPTS} wrong codes. Send a new one.`,
  closed: "This request isn't waiting any more (approved, declined, cancelled or expired).",
};

export type AppStanding = "suspended" | "needs-you" | "expired" | "building" | "moved" | "no-plan" | "live";
export const APP_STANDING: Record<AppStanding, { label: string; tone: "ok" | "info" | "bad" | "muted" }> = {
  suspended: { label: "Suspended", tone: "muted" },
  "needs-you": { label: "Needs you", tone: "bad" },
  expired: { label: "Expired", tone: "bad" },
  building: { label: "Building", tone: "info" },
  moved: { label: "Moved", tone: "muted" },
  "no-plan": { label: "No plan yet", tone: "muted" },
  live: { label: "Live", tone: "ok" },
};

/** What an app's tile says: needs us, building, live, or not running. */
export function appStanding(app: App, license: License | null, build: Pick<Build, "status"> | null, client: Pick<Client, "status">, now: Date): AppStanding {
  const state = appState(client, license, now);
  if (state === "suspended") return "suspended";
  if (build?.status === "failed") return "needs-you";
  if (state === "expired") return "expired";
  if (build?.status === "building" || build?.status === "queued") return "building";
  if (state === "pending") return app.movedAt ? "moved" : "no-plan";
  return "live";
}

export type ClientNeed = { kind: "build-failed" | "waits-plan" | "plan-ended" | "waits-wordpress"; app: string } | { kind: "errors"; count: number };

export interface ClientGlance {
  /** Paid payments, without free trials. */
  paid: PlanPayment[];
  paidTotal: Record<string, number>;
  firstPaid: Date | null;
  onTrial: boolean;
  /** The license that ends next, and what its plan was paid last time. */
  upcoming: License | null;
  lastPaid: PlanPayment | null;
  forLife: boolean;
  /** The app users of the apps on the hosted API; null when none is. */
  users: { total: number; apps: number } | null;
  /** What waits for the team. */
  needs: ClientNeed[];
}

/** The client at a glance, from what their page reads. `users`: each app's users, null where its website keeps them. */
export function clientGlance(
  input: { client: Pick<Client, "status">; apps: App[]; licenses: License[]; payments: PlanPayment[]; errors: Pick<AppError, "id">[]; users: Map<string, number | null>; builds: Map<string, Pick<Build, "status"> | null> },
  now: Date,
): ClientGlance {
  const { client, apps, licenses } = input;
  // 320 Not a free trial, which paid nothing.
  const paid = input.payments.filter((p) => p.status === "paid" && !p.trialDays);
  const onTrial = !paid.some((p) => !p.purpose || p.purpose === "plan") && input.payments.some((p) => p.status === "paid" && p.trialDays && trialTime(p)!.until.getTime() > now.getTime());
  const paidTotal: Record<string, number> = {};
  for (const p of paid) paidTotal[p.currency] = (paidTotal[p.currency] ?? 0) + p.amountCents;
  const firstPaid = paid.reduce<Date | null>((first, p) => {
    const at = p.paidAt ?? p.createdAt;
    return !first || at < first ? at : first;
  }, null);
  const upcoming = licenses.filter((l) => l.expiresAt.getTime() > now.getTime() && !isLifetimeEnd(l.expiresAt)).sort((a, b) => a.expiresAt.getTime() - b.expiresAt.getTime())[0] ?? null;
  const lastPaid = upcoming ? (paid.filter((p) => p.appId === upcoming.appId && (!p.purpose || p.purpose === "plan")).sort((a, b) => (b.paidAt ?? b.createdAt).getTime() - (a.paidAt ?? a.createdAt).getTime())[0] ?? null) : null;
  const counted = [...input.users.values()].filter((v): v is number => v !== null);
  const needs: ClientNeed[] = [];
  for (const a of apps.filter((x) => !x.movedAt)) {
    const app = appLabel(a);
    if (input.builds.get(a.id)?.status === "failed") needs.push({ kind: "build-failed", app });
    const state = appState(client, licenses.find((l) => l.appId === a.id) ?? null, now);
    if (state === "pending" && client.status !== "suspended") needs.push({ kind: "waits-plan", app });
    if (state === "expired") needs.push({ kind: "plan-ended", app });
    if (a.backend === "setup_requested") needs.push({ kind: "waits-wordpress", app });
  }
  if (input.errors.length) needs.push({ kind: "errors", count: input.errors.length });
  return { paid, paidTotal, firstPaid, onTrial, upcoming, lastPaid, forLife: licenses.some((l) => isLifetimeEnd(l.expiresAt)), users: counted.length ? { total: counted.reduce((n, v) => n + v, 0), apps: counted.length } : null, needs };
}

/** 132.114 What a copy of an app takes and what it never takes. */
export const COPIED = [
  "The design, the Studio project, its pages and screens",
  "Products, categories, options and add-ons",
  "Courses with their sections, lessons, quizzes and certificates' settings",
  "Services, events and their tickets' definitions, listings, articles",
  "Food menus and restaurants' menus, delivery zones and slots, card messages",
  "Coupons' definitions (counts start at zero)",
  "Media, fonts, languages and settings",
];
export const NOT_COPIED = [
  "Secrets: payment gateway keys, signing keys, push credentials, API tokens",
  "Customers and users, members, students and their progress",
  "Orders, bookings, payments and messages",
  "Builds and store listings",
  "The plan or license: the copy starts the way a new app starts",
];

/** 73 What a button of Deleted apps did, by its page's `done`. */
export const DELETED_APP_DONE: Record<string, { tone: "success" | "warn"; text: string }> = {
  restored: { tone: "success", text: "The app is back, as it was: its owner sees it in their dashboard, and its API and license work again." },
  purged: { tone: "success", text: "The app was deleted for good: its rows, its Media files, its build folders and the images only it used." },
  not_waiting: { tone: "warn", text: "That app isn't waiting any more: it was restored or deleted meanwhile." },
  failed: { tone: "warn", text: "Its files couldn't be deleted (the media server didn't answer), so nothing was deleted. Try again later; the daily job does too." },
  confirm: { tone: "warn", text: "Tick the box to confirm, then press Delete now." },
};
