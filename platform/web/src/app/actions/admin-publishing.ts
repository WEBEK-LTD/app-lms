"use server";

import { revalidatePath } from "next/cache";
import { recordAudit } from "@/lib/admin/audit";
import { appLabel } from "@/lib/app/label";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { ensureDownloadSlug } from "@/lib/download-page/slug";
import { encryptionKey } from "@/lib/env";
import type { PublishingRequest, PublishingStatus, PublishingStore, RejectionReason } from "@/lib/data/types";
import type { FormState } from "@/lib/forms";
import { notifyPublishingStatus } from "@/lib/publishing/service";
import { changePlayKey } from "@/lib/publishing/play-connect";
import { playWait, sentByHand } from "@/lib/publishing/play-uploads";
import { iosSideEnded } from "@/lib/publishing/review-mode";
import { isMoreStore, PUBLISHING_STATUS_LABEL, requestStores, STORE_TITLE, trackChangeProblems, trackOf } from "@/lib/publishing/steps";
import { noteMilestones } from "@/lib/milestones/record";
import { sampleTotal } from "@/lib/samples/lists";

const ID = /^[0-9a-f-]{36}$/i;

async function requestFrom(formData: FormData) {
  const admin = await requireAdmin("publishing.manage");
  const store = await getStore();
  const appId = String(formData.get("appId") ?? "");
  const request = ID.test(appId) ? await store.getPublishingRequest(appId) : null;
  return { admin, store, request };
}

/**
 * The team moves one store's publishing to a new status, with a note to the
 * client and, once live, the store link. A new status is recorded in the
 * history and emailed to the client (the "Publishing status changed" email).
 */
export async function updatePublishingTrackAction(_: FormState, formData: FormData): Promise<FormState> {
  const { admin, store, request } = await requestFrom(formData);
  const asked = String(formData.get("store") ?? "");
  // 35, 36, 42 Also Galaxy Store, AppGallery and Xiaomi GetApps, when the request covers them.
  const which: PublishingStore = asked === "ios" || isMoreStore(asked) ? asked : "android";
  const values = {
    status: String(formData.get("status") ?? ""),
    note: String(formData.get("note") ?? "").trim(),
    storeUrl: String(formData.get("storeUrl") ?? "").trim(),
    rejection: String(formData.get("rejection") ?? ""),
  };
  if (!request || request.mode !== "managed") return { message: "This app's publishing request isn't open any more.", values };
  if (!requestStores(request).includes(which)) return { message: `The client no longer wants the app on ${STORE_TITLE[which]}.`, values };
  const errors = trackChangeProblems(which, values);
  if (Object.keys(errors).length) return { errors, values };
  // 110.2 Nothing goes to the stores while the app has sample entries.
  if (["submitted", "in_review", "live"].includes(values.status) && values.status !== trackOf(request, which).status) {
    const subject = await store.getAppById(request.appId);
    const left = subject ? await sampleTotal(store, subject) : 0;
    if (left > 0) return { message: `This app still has ${left} sample entries. The client removes them, or edits them to make them theirs, before it goes to the stores.`, values };
  }

  const now = new Date();
  const before = trackOf(request, which);
  const status = values.status as PublishingStatus;
  const changed = status !== before.status;
  // 88.3 The reason only goes with "rejected"; what the store last said stays.
  const rejection = status === "rejected" && values.rejection ? (values.rejection as RejectionReason) : null;
  const track = { ...before, status, note: values.note || null, storeUrl: values.storeUrl || null, rejection, updatedAt: changed ? now : before.updatedAt };
  if (!changed && track.note === before.note && track.storeUrl === before.storeUrl && rejection === (before.rejection ?? null)) return { ok: true, message: "Nothing changed.", values };
  const next: PublishingRequest = { ...request, [which]: track, updatedAt: now };
  await store.savePublishingRequest(next);
  if (changed) await store.addPublishingEvent({ appId: request.appId, store: which, status, note: track.note, actorEmail: admin.email, at: now });
  // 78 Submitted or live for the first time.
  if (changed) await noteMilestones(store, request.clientId, now);

  const app = await store.getAppById(request.appId);
  // 259 Live on the App Store: the iPhone's reviewer sign-in has done its job and turns off now.
  const reviewerOff = changed && which === "ios" && status === "live" && app ? iosSideEnded(app) : null;
  if (app && reviewerOff) await store.updateApp(app.id, { hostedSettings: reviewerOff }, now);
  // 262 Live on a store: the app's download page opens at its address (given now if it had none).
  if (app && status === "live") await ensureDownloadSlug(store, app, now);
  await recordAudit({
    actor: admin,
    action: "publishing.status",
    target: { type: "app", id: request.appId },
    clientId: request.clientId,
    summary: changed
      ? `${STORE_TITLE[which]}: ${PUBLISHING_STATUS_LABEL[before.status]} → ${PUBLISHING_STATUS_LABEL[status]} (${appLabel(app)})${reviewerOff ? "; iPhone reviewer sign-in turned off" : ""}`
      : `${STORE_TITLE[which]}: changed the note or store link (${appLabel(app)})`,
    before,
    after: track,
  });
  // Only a new status is emailed; a corrected note or link shows on the dashboard.
  if (changed) await notifyPublishingStatus(store, next, which);
  revalidatePath("/admin/publishing");
  revalidatePath("/dashboard/publishing");
  return {
    ok: true,
    message: changed ? `${STORE_TITLE[which]} is now “${PUBLISHING_STATUS_LABEL[status]}”. The client has been emailed.` : "Saved.",
    values,
  };
}

/** The team's own notes on a request: never shown to the client. */
export async function savePublishingTeamNotesAction(_: FormState, formData: FormData): Promise<FormState> {
  const { admin, store, request } = await requestFrom(formData);
  const teamNotes = String(formData.get("teamNotes") ?? "").trim();
  if (!request) return { message: "This app's publishing request couldn't be found.", values: { teamNotes } };
  if (teamNotes.length > 5000) return { errors: { teamNotes: "Keep the notes under 5,000 characters." }, values: { teamNotes } };
  await store.savePublishingRequest({ ...request, teamNotes: teamNotes || null, updatedAt: new Date() });
  const app = await store.getAppById(request.appId);
  await recordAudit({
    actor: admin,
    action: "publishing.notes",
    target: { type: "app", id: request.appId },
    clientId: request.clientId,
    summary: `Saved the publishing notes (${appLabel(app)})`,
    before: { teamNotes: request.teamNotes },
    after: { teamNotes: teamNotes || null },
  });
  revalidatePath("/admin/publishing");
  return { ok: true, message: "Notes saved.", values: { teamNotes } };
}

/**
 * 283.9 The Google Play key of an app our team publishes, made for that app
 * only: saved after Google checked it, checked again, or removed. With it
 * every new version goes to Google Play by itself.
 */
export async function connectPlayForAppAction(_: FormState, formData: FormData): Promise<FormState> {
  const { admin, store, request } = await requestFrom(formData);
  const app = request ? await store.getAppById(request.appId) : null;
  if (!request || !app || request.mode !== "managed") return { message: "This app's publishing request isn't open any more." };
  const { result, change, answered } = await changePlayKey({ store, key: encryptionKey(), now: new Date(), fetcher: fetch }, app, formData);
  if (change) {
    await recordAudit({ actor: admin, action: "publishing.status", target: { type: "app", id: app.id }, clientId: request.clientId, summary: `${change.summary} (${appLabel(app)})`, before: change.before, after: change.after });
  }
  if (change || answered) {
    revalidatePath("/admin/publishing");
    revalidatePath("/dashboard", "layout");
  }
  return result;
}

/** 283.11 The team sent this version to Google's review by hand: it leaves the list, and the build reads as uploaded, to the client too. */
export async function markPlaySentAction(_: FormState, formData: FormData): Promise<FormState> {
  const { admin, store, request } = await requestFrom(formData);
  const buildId = String(formData.get("buildId") ?? "");
  const app = request ? await store.getAppById(request.appId) : null;
  const build = ID.test(buildId) ? await store.getBuild(buildId) : null;
  if (!request || !app || request.mode !== "managed" || !build || build.appId !== app.id || !playWait(build)) return { message: "This version isn't waiting any more. Open the page again." };
  const now = new Date();
  const sent = sentByHand(build);
  await store.updateBuild(build.id, sent, now);
  await recordAudit({
    actor: admin,
    action: "publishing.status",
    target: { type: "app", id: app.id },
    clientId: request.clientId,
    summary: `Google Play: sent version ${build.versionName} by hand (${appLabel(app)})`,
    before: { build: build.number, upload: build.stages.upload_play, play: build.release?.play ?? null },
    after: { build: build.number, upload: sent.stages.upload_play, play: sent.release?.play ?? null },
  });
  // 78 It may be the client's first upload to a store.
  await noteMilestones(store, request.clientId, now);
  revalidatePath("/admin/publishing");
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: `Version ${build.versionName} is marked as sent.` };
}
