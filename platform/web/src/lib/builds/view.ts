import { failureExplanation, noMacRunner } from "./failures";
import type { ArtifactKind, Build, BuildPlatform, BuildStatus, StageKey } from "../data/types";
import { bumpPatch } from "../semver";

/**
 * How builds read on the Builds & downloads page, the admin and in emails:
 * plain words for each state, when a build counts as stalled, and why a
 * file can't be downloaded. Pure functions, so they're unit tested.
 */

/** A queued build the pipeline hasn't taken in this long is stalled (it checks every hour, or at once). */
export const QUEUED_STALL_MS = 24 * 60 * 60 * 1000;
/**
 * A running build that reported nothing for this long is stalled (the jobs time out after 60 and 90 minutes).
 * 196 Three hours, not six (the Android and iPhone jobs take 2½ hours at most): a build whose result
 * the platform failed to receive waited six hours on "building" before Try again came back.
 */
export const BUILDING_STALL_MS = 3 * 60 * 60 * 1000;

/** What says whether a build moves; `release` for one that waits for a Mac (314). */
type Moving = Pick<Build, "status" | "createdAt" | "updatedAt"> & Partial<Pick<Build, "release">>;

/** 314 GitHub had no Mac for this iPhone app, and it's back in the queue (lib/builds/mac-wait.ts). */
export function waitsForMac(build: Pick<Build, "status"> & Partial<Pick<Build, "release">>): boolean {
  return build.status === "queued" && Boolean(build.release?.macWait);
}

/** Since when a queued build waits: 314 since it last went back to the queue, when it did. */
export function queuedSince(build: Moving): Date {
  return waitsForMac(build) ? new Date(build.release!.macWait!.last) : build.createdAt;
}

/** True when a queued or building build stopped moving: it no longer blocks a new build. */
export function isStalled(build: Moving, now: Date): boolean {
  if (build.status === "queued") return now.getTime() - queuedSince(build).getTime() > QUEUED_STALL_MS;
  if (build.status === "building") return now.getTime() - build.updatedAt.getTime() > BUILDING_STALL_MS;
  return false;
}

/** Queued or building, and not stalled: the app's next build waits for it. */
export function isInProgress(build: Moving | null | undefined, now: Date): boolean {
  return Boolean(build && (build.status === "queued" || build.status === "building") && !isStalled(build, now));
}

/** Whether the app's next build has to wait for this one: 314 not for an iPhone app waiting for a Mac, which makes room. */
export function blocksNext(build: Moving | null | undefined, now: Date): boolean {
  return isInProgress(build, now) && !waitsForMac(build!);
}

/** 314 One sentence for an iPhone app waiting for a Mac, in words app owners know. */
export const WAITS_FOR_MAC = "The iPhone app is waiting for its turn to be built. It keeps trying by itself until it's done, so there's nothing you need to do; we email you then.";

/** What a stalled build says once it's closed. */
export const STALLED_MESSAGE = "This build stopped without finishing, so nothing was published. Start it again with Try again.";

/** Short labels, the same everywhere. */
export const BUILD_STATUS_LABEL: Record<BuildStatus, string> = {
  queued: "Waiting to start",
  building: "Building",
  ready: "Ready",
  failed: "Didn't finish",
};

/** One sentence under the label. */
export function statusExplanation(build: Moving, now: Date): string {
  if (isStalled(build, now)) {
    return "This build is taking much longer than usual and has probably stopped. You can start it again; our team has been told.";
  }
  switch (build.status) {
    case "queued":
      if (waitsForMac(build)) return WAITS_FOR_MAC;
      return "Your build is in the queue and starts within a few minutes. This page shows each step as it runs.";
    case "building":
      return "Your apps are being built and signed. It usually takes 15 to 45 minutes; we email you when it's done.";
    case "ready":
      return "Your files are ready to download below.";
    case "failed":
      return "Nothing was published from this build.";
  }
}

const STAGE_FAILED: Partial<Record<StageKey, string>> = {
  android: "The Android app couldn't be built.",
  ios: "The iOS app couldn't be built.",
  upload_play: "The upload to Google Play didn't work.",
  upload_testflight: "The upload to TestFlight didn't work.",
  upload_galaxy: "The upload to Galaxy Store didn't work.",
  upload_appgallery: "The upload to AppGallery didn't work.",
  upload_xiaomi: "The upload to Xiaomi GetApps didn't work.",
};

/** Why a build didn't finish, in plain words: 87.2 the diagnosed cause and what to do, else the pipeline's message, or what its stages say. */
export function failureReason(build: Pick<Build, "message" | "stages" | "failure">): string {
  const explained = failureExplanation(build);
  if (explained) return explained.text;
  const message = build.message?.trim();
  if (message) return message;
  for (const stage of ["android", "ios", "upload_play", "upload_testflight", "upload_galaxy", "upload_appgallery", "upload_xiaomi"] as const) {
    if (build.stages[stage] === "failed") return STAGE_FAILED[stage]!;
  }
  return "The build didn't finish.";
}

/** The version the form suggests: a failed build published nothing, so its version can be tried again. */
export function suggestedVersion(latest: Pick<Build, "status" | "versionName"> | null | undefined): string {
  if (!latest) return "1.0.0";
  return latest.status === "failed" ? latest.versionName : bumpPatch(latest.versionName);
}

/** "8 min", "1 h 5 min": how long a build took (or has been running). */
export function formatDuration(from: Date | null, to: Date | null): string | null {
  if (!from || !to) return null;
  const minutes = Math.max(0, Math.round((to.getTime() - from.getTime()) / 60_000));
  if (minutes < 1) return "under a minute";
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

/** 202 A file whose build's folder left the files host. */
export const FILES_REMOVED = "This build's files were removed from our server. Start a new build to get them again.";

/** Why a file of the latest successful build can't be downloaded; null when it can. */
/** 187 The files that are the app itself (and its store files): downloaded only while the app has a paid plan. The upload key is the owner's either way. */
export function planNeededFor(kind: string): boolean {
  return kind === "apk" || kind === "aab" || kind === "ipa" || kind === "store_assets";
}

/** 320 The files a free trial holds until the plan's first payment: the ones the stores take, and the upload key. The APK stays: it's how the app is tried on a phone. */
export function heldInTrial(kind: string): boolean {
  return kind === "aab" || kind === "ipa" || kind === "store_assets" || kind === "keystore";
}

export function fileUnavailableReason(input: {
  kind: ArtifactKind;
  /** The latest ready build, or null. */
  build: Pick<Build, "artifacts"> | null;
  /** The app has an App Store Connect key saved. */
  hasAppStoreKey: boolean;
  /** The app's plan includes the iOS app (13.1); true when unknown. */
  iosOnPlan?: boolean;
  /** Set when the file exists but links can't be signed. */
  linkProblem: string | null;
  /** 187 The app has a paid plan running now (lib/license/status.ts appPlanActive); left out: as before. */
  planActive?: boolean;
  /** 320 The app's free trial holds the files to publish (lib/billing/trial.ts trialHolds). */
  held?: boolean;
  /** 202 The build's folder was removed from the files host (lib/builds/retention.ts). */
  filesRemoved?: boolean;
}): string | null {
  const { kind, build } = input;
  // 187 No plan, no app to download: the app's files wait for its plan (the upload key stays the owner's).
  if (input.planActive === false && planNeededFor(kind)) return "Choose a plan for this app to download it";
  if (input.held && heldInTrial(kind)) return "Opens with your plan's first payment, after the free trial";
  if (!build) return "Available after your first successful build";
  if (!build.artifacts.some((a) => a.kind === kind)) {
    if (input.filesRemoved) return FILES_REMOVED;
    if (kind === "ipa") {
      if (input.iosOnPlan === false) return "Your plan builds the Android app. Upgrade to get the iOS app";
      return input.hasAppStoreKey
        ? "Not in this build. Start a new build to get the iOS app."
        : "Add your App Store Connect key in App setup › Publishing to get the iOS app";
    }
    if (kind === "store_assets") return "Not in this build. Add an app icon in App setup › Branding, then start a new build.";
    return "Not in this build. Start a new build to get it.";
  }
  return input.linkProblem;
}

/** What each file is for: `autoPublish` when the app's plan has "We publish for you" (13.1). */
export function fileDescription(kind: ArtifactKind, autoPublish: boolean): string {
  switch (kind) {
    case "apk":
      return "Install it directly on an Android phone to test your app";
    case "aab":
      return autoPublish ? "The file for Google Play. On your plan, we upload it for you" : "The file you upload to Google Play";
    case "ipa":
      return autoPublish
        ? "The iOS app. On your plan, we upload it to TestFlight for you"
        : "The iOS app. Upload it to App Store Connect with Apple's Transporter app";
    case "keystore":
      return "The keystore and its passwords. Every future update on Google Play needs this same key.";
    case "store_assets":
      return "Store icons, feature graphic, your screenshots and listing text";
  }
}

/** 142 The one platform a build was started for alone (Builds › Android only / iPhone only); null: both. */
export function buildOnly(build: Pick<Build, "release">): BuildPlatform | null {
  const only = build.release?.only;
  return only === "android" || only === "ios" ? only : null;
}

/**
 * 151 Whether the notice of an iPhone app GitHub had no Mac for offers
 * "iPhone only" on a ready build (the Android app was made): when a build
 * can start now and the app can have its iPhone app. A build of the iPhone
 * app alone that didn't finish has Try again, which makes it alone. 314 It also
 * starts by itself within minutes (lib/builds/mac-wait.ts).
 */
export function iphoneOnlyAgain(build: Pick<Build, "status" | "failure">, input: { canStart: boolean; iosAvailable: boolean }): boolean {
  return noMacRunner(build) && build.status === "ready" && input.canStart && input.iosAvailable;
}
