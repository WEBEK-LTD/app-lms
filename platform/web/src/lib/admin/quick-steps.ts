import { isDay } from "../analytics/days";
import { appLabel } from "../app/label";
import { notifyBuildFinished } from "../builds/notify";
import { STALLED_MESSAGE } from "../builds/view";
import type { DataStore } from "../data/store";
import type { AccountManagerCall, Build, PublishingRequest, TeamAlert, User } from "../data/types";
import { recordAudit } from "./audit";

/**
 * 301 The team's short steps, one rule for the admin's pages and for
 * Yallapp Business: closing a build that stopped, an alert done, a call
 * answered, the notes on a publishing request, a review hidden. Each is in
 * the audit log. The caller has checked the role.
 */

type Actor = Pick<User, "id" | "email">;
const UUID = /^[0-9a-f-]{36}$/i;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Closes a queued or building build that never reports back, so the client can start again; they're emailed. Null when it isn't open. */
export async function closeStoppedBuild(store: DataStore, actor: Actor, id: string, now: Date): Promise<Build | null> {
  const build = UUID.test(id) ? await store.getBuild(id) : null;
  if (!build || (build.status !== "queued" && build.status !== "building")) return null;
  const closed = { ...build, status: "failed" as const, message: STALLED_MESSAGE, finishedAt: now, updatedAt: now };
  await store.updateBuild(build.id, { status: "failed", message: STALLED_MESSAGE, finishedAt: now }, now);
  const app = await store.getAppById(build.appId);
  await recordAudit(
    {
      actor,
      action: "build.mark_failed",
      target: { type: "build", id: build.id },
      clientId: build.clientId,
      summary: `Marked build #${build.number} (${build.versionName}) of ${appLabel(app)} as not finished; it was ${build.status}`,
      before: { status: build.status },
      after: { status: "failed" },
    },
    { store, now },
  );
  // The team closed it themselves: only the client is emailed.
  await notifyBuildFinished(store, closed, { team: false }).catch(() => undefined);
  return closed;
}

/** 78.3 Closes an open alert (it opens again if the problem comes back). Null when it isn't open. */
export async function alertDone(store: DataStore, actor: Actor, id: string, now: Date): Promise<TeamAlert | null> {
  const open = UUID.test(id) ? (await store.listTeamAlerts({ open: true, limit: 500 })).find((a) => a.id === id) : undefined;
  if (!open || !(await store.resolveTeamAlert(open.id, actor.email, now))) return null;
  await recordAudit({ actor, action: "alert.resolve", target: { type: "alert", id: open.id }, summary: `Marked done: ${open.title}` }, { store, now });
  return open;
}

export type CallStep = { op: "confirm" } | { op: "cancel" } | { op: "move"; date: string; time: string };

/** 125 A call a client asked for: confirmed, moved to another day and time, or cancelled. */
export async function answerCall(store: DataStore, actor: Actor, id: number, step: CallStep, now: Date): Promise<{ ok: true; call: AccountManagerCall } | { ok: false; error: string }> {
  const gone = { ok: false as const, error: "This call isn't there any more." };
  const call = Number.isSafeInteger(id) && id > 0 ? await store.getAccountManagerCall(id) : null;
  if (!call) return gone;
  let summary: string;
  let patch: Partial<Pick<AccountManagerCall, "status" | "date" | "time">>;
  if (step.op === "confirm") {
    patch = { status: "confirmed" };
    summary = `Confirmed the call on ${call.date} at ${call.time}`;
  } else if (step.op === "cancel") {
    patch = { status: "cancelled" };
    summary = `Cancelled the call on ${call.date} at ${call.time}`;
  } else {
    if (!isDay(step.date) || !TIME.test(step.time)) return { ok: false, error: "Enter the new day and time, like 2026-11-20 and 14:30." };
    patch = { date: step.date, time: step.time, status: "moved" };
    summary = `Moved the call from ${call.date} ${call.time} to ${step.date} ${step.time}`;
  }
  if (!(await store.updateAccountManagerCall(call.id, { ...patch, updatedAt: now }))) return step.op === "move" ? { ok: false, error: "The manager has another call at that time." } : gone;
  await recordAudit({ actor, action: "client.call", target: { type: "client", id: call.clientId }, clientId: call.clientId, summary, before: { date: call.date, time: call.time, status: call.status } }, { store, now });
  return { ok: true, call: { ...call, ...patch, updatedAt: now } };
}

export const TEAM_NOTES_MAX = 5_000;

/** The team's own notes on a publishing request: never shown to the client. */
export async function savePublishingNotes(store: DataStore, actor: Actor, request: PublishingRequest, notes: string, now: Date): Promise<PublishingRequest> {
  const next = { ...request, teamNotes: notes || null, updatedAt: now };
  await store.savePublishingRequest(next);
  const app = await store.getAppById(request.appId);
  await recordAudit(
    {
      actor,
      action: "publishing.notes",
      target: { type: "app", id: request.appId },
      clientId: request.clientId,
      summary: `Saved the publishing notes (${appLabel(app)})`,
      before: { teamNotes: request.teamNotes },
      after: { teamNotes: notes || null },
    },
    { store, now },
  );
  return next;
}

/** Hides a review from the home page, or shows it again; false when it isn't there or is so already. */
export async function hideReview(store: DataStore, actor: Actor, id: string, hidden: boolean, now: Date): Promise<boolean> {
  const review = await store.getSiteReview(id);
  if (!review || review.hidden === hidden) return false;
  await store.saveSiteReview({ ...review, hidden });
  await recordAudit(
    {
      actor,
      action: "review.hide",
      target: { type: "review", id: review.id },
      clientId: review.clientId,
      summary: `${hidden ? "Hid" : "Showed again"} ${review.name}'s review on the home page`,
      before: { hidden: review.hidden },
      after: { hidden },
    },
    { store, now },
  );
  return true;
}
