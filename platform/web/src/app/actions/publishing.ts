"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { recordStaffChange } from "@/lib/admin/audit";
import { isSetupComplete, queueBuild } from "@/lib/app/setup";
import { assetUrl } from "@/lib/assets";
import { clientFor, mayUseDashboard, type ClientContext } from "@/lib/auth/session";
import { startPipeline } from "@/lib/builds/dispatch";
import { keyContext } from "@/lib/builds/signing";
import { decrypt, encrypt } from "@/lib/crypto/encryption";
import { getStore } from "@/lib/data";
import type { DataStore } from "@/lib/data/store";
import { DEFAULT_HOSTED_SETTINGS, type App, type PublishingRequest } from "@/lib/data/types";
import { parseDownloadTexts } from "@/lib/download-page/page";
import { DOWNLOAD_LANGS } from "@/lib/download-page/words";
import { encryptionKey } from "@/lib/env";
import { appPlanActive } from "@/lib/license/status";
import type { FormState } from "@/lib/forms";
import { encryptReviewAccount, parseReviewAccountForm, reviewSignInKind } from "@/lib/publishing/review-account";
import { checkPlayKey, PLAY_CHECK_TEXT } from "@/lib/publishing/play-auto";
import { choosePublishingMode, notifyPublishingTeam } from "@/lib/publishing/service";
import { APP_STORE_CATEGORIES, applyChecklist, checklistProgress, PLAY_CATEGORIES } from "@/lib/publishing/steps";
import { sampleTotal, samplesBlockedMessage } from "@/lib/samples/lists";
import { googlePlayKeySchema } from "@/lib/validation";

/** The dashboard's current app, for an active client (or our team managing them). */
async function requireApp(): Promise<ClientContext & { app: App }> {
  const context = await clientFor("settings");
  if (!context) redirect("/sign-in");
  if (!mayUseDashboard(context)) redirect("/pending");
  if (!context.app) redirect("/dashboard/app-type");
  return context as ClientContext & { app: App };
}

const PAGE = "/dashboard/publishing";

/**
 * Marks the request ready when every step is done and the listing is
 * complete (and tells the team the first time), or not ready again when a
 * step was unticked. Saves it.
 */
async function saveWithReadiness(store: DataStore, context: ClientContext & { app: App }, request: PublishingRequest, now: Date): Promise<PublishingRequest> {
  const app = (await store.getAppById(context.app.id)) ?? context.app;
  // 110.2 Not ready for the stores while sample entries are left.
  const complete = checklistProgress(request, app).complete && (await sampleTotal(store, app)) === 0;
  const becameReady = complete && request.readyAt === null;
  const next: PublishingRequest = { ...request, readyAt: complete ? (request.readyAt ?? now) : null, updatedAt: now };
  await store.savePublishingRequest(next);
  // 187 Only an app with a paid plan: without one, the team hears of it once the plan is paid.
  if (becameReady && next.mode === "managed" && (await appPlanActive(store, app, now))) {
    await notifyPublishingTeam(store, { user: context.user, client: context.client, app, event: "finished the publishing checklist" });
  }
  return next;
}

/** "I'll publish it myself" or "Publish it for me", for the current app (138 every plan includes it). */
export async function choosePublishingModeAction(formData: FormData): Promise<void> {
  const context = await requireApp();
  const mode = formData.get("mode");
  if (mode !== "self" && mode !== "managed") redirect(PAGE);
  const store = await getStore();
  const now = new Date();
  // 19 The same as choosing in the setup's Publishing step.
  await choosePublishingMode(store, context, mode, now);

  // That may have completed the setup: the first build starts, as when the last setup step is saved.
  const app = (await store.getAppById(context.app.id))!;
  if (mode === "managed" && isSetupComplete(app, context.license?.plan ?? null) && (await store.listBuildsByApp(app.id, 1)).length === 0) {
    const result = await queueBuild(store, { client: context.client, app, license: context.license, versionName: "1.0.0" }, now, assetUrl);
    if (result.ok) await startPipeline();
  }
  revalidatePath("/dashboard", "layout");
  redirect(`${PAGE}?chosen=${mode}`);
}

/** The client's checklist: which steps are done, and who creates the Firebase project. */
export async function savePublishingChecklistAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireApp();
  const store = await getStore();
  const request = await store.getPublishingRequest(context.app.id);
  if (!request || request.mode !== "managed") return { message: "Choose “Publish it for me” first." };
  const now = new Date();
  const firebaseBy = formData.get("firebaseBy") === "team" ? "team" : "client";
  const saved = await saveWithReadiness(
    store,
    context,
    { ...request, firebaseBy, checklist: applyChecklist(request.checklist, formData.getAll("done").map(String), now) },
    now,
  );
  await recordStaffChange(context, "Saved the publishing checklist", { checklist: request.checklist, firebaseBy: request.firebaseBy }, { checklist: saved.checklist, firebaseBy });
  revalidatePath(PAGE);
  const app = (await store.getAppById(context.app.id)) ?? context.app;
  const samples = await sampleTotal(store, app);
  return {
    ok: true,
    message: saved.readyAt
      ? "Saved. Everything is ready: our team takes it from here."
      : samples > 0 && checklistProgress(saved, app).complete
        ? samplesBlockedMessage(samples)
        : "Saved. Tick the other steps when they're done.",
  };
}

const TEXT_MAX = 2000;

/** The listing details the setup doesn't ask for: categories, content rating notes, notes for the reviewers. */
export async function savePublishingListingAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireApp();
  const store = await getStore();
  const request = await store.getPublishingRequest(context.app.id);
  if (!request || request.mode !== "managed") return { message: "Choose “Publish it for me” first." };
  const values = {
    playCategory: String(formData.get("playCategory") ?? ""),
    appStoreCategory: String(formData.get("appStoreCategory") ?? ""),
    contentRatingNotes: String(formData.get("contentRatingNotes") ?? "").trim(),
    reviewNotes: String(formData.get("reviewNotes") ?? "").trim(),
  };
  const errors: Record<string, string> = {};
  if (!(PLAY_CATEGORIES as readonly string[]).includes(values.playCategory)) errors.playCategory = "Choose a Google Play category.";
  if (!(APP_STORE_CATEGORIES as readonly string[]).includes(values.appStoreCategory)) errors.appStoreCategory = "Choose an App Store category.";
  if (!values.contentRatingNotes) errors.contentRatingNotes = "Tell us a little about what's in your app, even “Courses only, nothing for adults”.";
  if (values.contentRatingNotes.length > TEXT_MAX) errors.contentRatingNotes = "Keep it under 2,000 characters.";
  if (values.reviewNotes.length > TEXT_MAX) errors.reviewNotes = "Keep it under 2,000 characters.";
  if (Object.keys(errors).length) return { errors, values };
  const now = new Date();
  const listing = { ...values, reviewNotes: values.reviewNotes || null };
  const saved = await saveWithReadiness(store, context, { ...request, listing }, now);
  await recordStaffChange(context, "Saved the publishing listing details", request.listing, listing);
  revalidatePath(PAGE);
  return { ok: true, message: saved.readyAt ? "Saved. Everything is ready: our team takes it from here." : "Saved.", values };
}

/**
 * 102 The account the store reviewers sign in with, for apps on a WordPress
 * site or their own API (apps whose sign-in Yallapp runs use App sign-in's
 * fixed review number or email). The password is kept encrypted and never
 * sent back to the form.
 */
export async function saveReviewAccountAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireApp();
  const app = context.app;
  const values = {
    username: String(formData.get("username") ?? ""),
    password: String(formData.get("password") ?? ""),
    notes: String(formData.get("notes") ?? ""),
  };
  const shown = { username: values.username, notes: values.notes };
  if (reviewSignInKind(app) !== "account") return { message: "Your app signs people in with a code: set the review number or email on App sign-in.", values: shown };
  const saved = app.hostedSettings?.reviewAccount ?? null;
  const parsed = parseReviewAccountForm(values, saved !== null);
  if (!parsed.ok) return { errors: parsed.errors, values: shown };
  const now = new Date();
  const key = encryptionKey();
  const account = parsed.value.password === null && saved
    ? { ...saved, username: parsed.value.username, notes: parsed.value.notes, savedAt: now.toISOString() }
    : encryptReviewAccount(app.id, { username: parsed.value.username, password: parsed.value.password ?? "", notes: parsed.value.notes }, key, now);
  const store = await getStore();
  await store.updateApp(app.id, { hostedSettings: { ...DEFAULT_HOSTED_SETTINGS, ...(app.hostedSettings ?? {}), reviewAccount: account } }, now);
  // The audit log keeps who and when, never the password.
  await recordStaffChange(context, "Saved the store review account", saved ? { username: saved.username } : null, { username: account.username, passwordChanged: parsed.value.password !== null });
  revalidatePath(PAGE);
  return { ok: true, message: "Saved. Enter it in Google Play Console and App Store Connect as the steps say.", values: shown };
}

/**
 * 262 The download page's own headline and words, for each language the
 * owner wrote them in (empty: the store listing's). Every plan.
 */
export async function saveDownloadPageAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireApp();
  const app = context.app;
  const values: Record<string, string> = {};
  for (const lang of DOWNLOAD_LANGS) {
    values[`headline_${lang}`] = String(formData.get(`headline_${lang}`) ?? "");
    values[`words_${lang}`] = String(formData.get(`words_${lang}`) ?? "");
  }
  if (app.demo) return { message: "This is a demo app: it has no download page.", values };
  const parsed = parseDownloadTexts(values);
  if (!parsed.ok) return { errors: parsed.errors, values };
  const store = await getStore();
  const now = new Date();
  await store.updateApp(app.id, { downloadPage: parsed.value }, now);
  await recordStaffChange(context, "Saved the download page's texts", app.downloadPage ?? null, parsed.value);
  revalidatePath(PAGE);
  if (app.downloadSlug) revalidatePath(`/get/${app.downloadSlug}`);
  return { ok: true, message: "Saved. The download page shows your words.", values };
}

/** A service account key is about 2.4 KB. */
const PLAY_KEY_MAX = 20_000;

/**
 * 283.7 Google Play's automatic updates, connected on Publishing whoever
 * published the app: the key is checked with Google, saved encrypted (the
 * same key as Setup › Publishing's), checked again when asked, or removed.
 * A key Google refuses outright isn't saved; one that only waits for a step
 * (the API, the invitation, the first release) is, with what is left to do.
 */
export async function connectPlayAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireApp();
  const app = context.app;
  const store = await getStore();
  const now = new Date();
  const key = encryptionKey();
  const intent = formData.get("intent");
  if (intent === "remove") {
    await store.updateApp(app.id, { googlePlayKeyEncrypted: null, googlePlayClientEmail: null }, now);
    await recordStaffChange(context, "Removed the Google Play key");
    revalidatePath("/", "layout");
    return { ok: true, message: "Removed. New builds no longer go to Google Play by themselves." };
  }
  if (intent === "check") {
    if (!app.googlePlayKeyEncrypted) return { message: "Upload the .json key first." };
    if (!app.androidPackage) return { ok: true, message: PLAY_CHECK_TEXT.not_found };
    const check = await checkPlayKey(fetch, decrypt(app.googlePlayKeyEncrypted, key, keyContext.googlePlay(app.id)), app.androidPackage, now);
    return { ok: check === "ok", message: PLAY_CHECK_TEXT[check] };
  }
  const file = formData.get("googlePlayFile");
  if (!file || typeof file === "string" || file.size === 0) return { errors: { googlePlayFile: "Upload the .json key first." } };
  const parsed = googlePlayKeySchema.safeParse(file.size > PLAY_KEY_MAX ? "" : (await file.text()).trim());
  if (!parsed.success) return { errors: { googlePlayFile: parsed.error.issues[0]?.message ?? "This file can't be used." } };
  const check = app.androidPackage ? await checkPlayKey(fetch, parsed.data.json, app.androidPackage, now) : "not_found";
  if (check === "key_refused") return { errors: { googlePlayFile: PLAY_CHECK_TEXT.key_refused } };
  await store.updateApp(app.id, { googlePlayKeyEncrypted: encrypt(parsed.data.json, key, keyContext.googlePlay(app.id)), googlePlayClientEmail: parsed.data.clientEmail }, now);
  // The audit log keeps whose key it is, never the key.
  await recordStaffChange(context, "Connected Google Play for automatic updates", { serviceAccount: app.googlePlayClientEmail }, { serviceAccount: parsed.data.clientEmail });
  revalidatePath("/", "layout");
  return { ok: check === "ok", message: PLAY_CHECK_TEXT[check] };
}
