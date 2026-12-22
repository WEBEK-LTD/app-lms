"use server";

import { revalidatePath } from "next/cache";
import { recordAudit } from "@/lib/admin/audit";
import { appLabel } from "@/lib/app/label";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { ensureDownloadSlug } from "@/lib/download-page/slug";
import type { PublishingRequest, PublishingStatus, PublishingStore, RejectionReason } from "@/lib/data/types";
import type { FormState } from "@/lib/forms";
import { notifyPublishingStatus } from "@/lib/publishing/service";
import { iosSideEnded } from "@/lib/publishing/review-mode";
import { isMoreStore, PUBLISHING_STATUS_LABEL, requestStores, STORE_TITLE, trackChangeProblems, trackOf } from "@/lib/publishing/steps";
import { checkPlayAccess } from "@/lib/publishing/play-auto";
import { packageHolder } from "@/lib/publishing/play-shared";
import { sharedPlayAccess } from "@/lib/publishing/play-shared-env";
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

/** 283.11 What Google said about Yallapp's account on the client's app, and what the team does next. */
const SHARED_PLAY_TEXT = {
  ok: "Connected. Every new build of this app now goes to Google Play by itself.",
  no_access: "Google says the account has no access to this app yet. Invite it in the client's Play Console (Users and permissions) with the three permissions, then check again. Google can take a while to apply them.",
  not_found: "Google Play doesn't know this package yet. Send the first release by hand in the client's Play Console, then check again.",
  api_off: "The Google Play Android Developer API is off in Yallapp's Google Cloud project. Turn it on, then check again.",
  unreachable: "Google couldn't be reached just now, or didn't sign Yallapp's account in. Check again in a few minutes.",
} as const;

/**
 * 283.11 Connects an app our team publishes to Yallapp's own Google Play
 * account, once Google says the account opens this very package; or
 * disconnects it. From then on its builds go to Google Play by themselves.
 */
export async function connectSharedPlayAction(_: FormState, formData: FormData): Promise<FormState> {
  const { admin, store, request } = await requestFrom(formData);
  const app = request ? await store.getAppById(request.appId) : null;
  if (!request || !app || request.mode !== "managed" || app.publishingMode !== "managed") return { message: "This app's publishing request isn't open any more." };
  const now = new Date();
  const before = request.android.shared ?? null;
  const save = async (shared: PublishingRequest["android"]["shared"], summary: string) => {
    // Read again: Google took its time, and the client or a colleague may have saved something since.
    const latest = (await store.getPublishingRequest(request.appId)) ?? request;
    await store.savePublishingRequest({ ...latest, android: { ...latest.android, shared }, updatedAt: now });
    await recordAudit({ actor: admin, action: "publishing.status", target: { type: "app", id: request.appId }, clientId: request.clientId, summary: `${summary} (${appLabel(app)})`, before, after: shared ?? null });
    revalidatePath("/admin/publishing");
    revalidatePath("/dashboard/publishing");
  };
  if (formData.get("intent") === "disconnect") {
    if (before) await save(null, "Google Play: disconnected Yallapp's account");
    return { ok: true, message: "Disconnected. The team uploads this app's updates by hand." };
  }
  const access = sharedPlayAccess(store);
  if (!access) return { message: "Yallapp's Google Play account isn't set up on this server yet (LAUNCH-CHECKLIST 7z8b)." };
  if (!app.androidPackage) return { message: "This app has no Android package name yet." };
  // The account opens every client's app that invited it: a package name written on a second app must not borrow the first one's yes.
  const holder = packageHolder(await store.listApps(), app);
  if (holder) return { message: `Another app here has the same package name, ${app.androidPackage}: ${appLabel(holder)}. Settle whose it is and change the other one first.` };
  let check: keyof typeof SHARED_PLAY_TEXT;
  try {
    check = await checkPlayAccess(fetch, await access.token(), app.androidPackage, access.api);
  } catch (error) {
    console.error("[google-play] Yallapp's account couldn't sign in:", error instanceof Error ? error.message : error);
    check = "unreachable";
  }
  if (check !== "ok") return { message: SHARED_PLAY_TEXT[check] };
  await save({ packageName: app.androidPackage, account: access.account, at: now.toISOString() }, "Google Play: connected Yallapp's account");
  return { ok: true, message: SHARED_PLAY_TEXT.ok };
}
