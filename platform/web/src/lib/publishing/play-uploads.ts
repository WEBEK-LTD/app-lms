import type { App, Build, PublishingRequest } from "../data/types";

/**
 * 283.11 The versions of the apps our team publishes ("Publish it for me")
 * that need its hands on Google Play. The client only presses Build. With a
 * Google Play key (283.9) the version goes there by itself; without one, or
 * when the upload fails, nothing reaches Google Play unless somebody on the
 * team sends it. Each finished version that waits is listed in Admin ›
 * Publishing until the team marks it sent, and emailed to the team
 * (service.ts `notePlayUpload`).
 */

/** "skipped": made without a key. "failed": the upload didn't work. "draft": there as a draft, the app's first release still to send by hand. */
export type PlayWait = "skipped" | "failed" | "draft";

/** Our team works on this app's Google Play: ours to publish, and the client's account already open to us. */
export function teamSendsPlay(app: Pick<App, "publishingMode">, request: Pick<PublishingRequest, "mode" | "android"> | null): boolean {
  return app.publishingMode === "managed" && request?.mode === "managed" && request.android.status !== "waiting_client";
}

/** Why a finished version isn't on Google Play yet; null: it is, or this build has no Android app (or no file of it any more). */
export function playWait(build: Pick<Build, "status" | "stages" | "artifacts" | "release">): PlayWait | null {
  if (build.status !== "ready" || build.stages.android !== "done") return null;
  if (build.release?.play?.status === "draft") return "draft";
  const upload = build.stages.upload_play;
  return (upload === "skipped" || upload === "failed") && build.artifacts.some((file) => file.kind === "aab") ? upload : null;
}

/** What waits now, from the app's builds (newest first): the newest Android version of the app and of each of its other apps (its courier's…), while it isn't on Google Play. */
export function versionsWaiting(builds: readonly Build[]): { build: Build; wait: PlayWait }[] {
  const seen = new Set<string>();
  const waiting: { build: Build; wait: PlayWait }[] = [];
  for (const build of builds) {
    const variant = build.variant ?? "app";
    if (build.status !== "ready" || build.stages.android !== "done" || seen.has(variant)) continue;
    seen.add(variant);
    const wait = playWait(build);
    if (wait) waiting.push({ build, wait });
  }
  return waiting;
}

/** What the build job says when the upload fails or lands as a draft (build/scripts/android.sh, word for word). */
export const PLAY_NOTES = [
  "Your Android app is ready, but the upload to Google Play didn't work. Google Play needs the first version uploaded by hand in Play Console; after that, uploads are automatic. Download the App Bundle below and see the Google Play guide.",
  "Your new version is on Google Play as a draft: Google wants an app's first release sent by hand in Play Console. Our team has been told; after that first one, every update goes out by itself.",
];

/** What the client reads instead, once our team was told (a known text of the builds area). */
export const TEAM_NOTE = "Your Android app is ready. Our team has been told and uploads this version to Google Play for you: nothing for you to do.";

function without(message: string | null, notes: readonly string[]): string {
  return notes.reduce((text, note) => text.replace(note, ""), message ?? "").replace(/ {2,}/g, " ").trim();
}

/** The build once our team was told to upload it: its client reads that, not what to do about the upload. */
export function toldTeam(build: Pick<Build, "message" | "failure">): Pick<Build, "message" | "failure"> {
  const rest = without(build.message, [...PLAY_NOTES, TEAM_NOTE]);
  const failure = build.failure ?? null;
  return { message: rest ? `${TEAM_NOTE} ${rest}` : TEAM_NOTE, failure: failure?.stage === "upload_play" ? { ...failure, team: true } : failure };
}

/** The build once our team sent the version to Google's review by hand: it reads as uploaded everywhere, to the client too. */
export function sentByHand(build: Pick<Build, "stages" | "release" | "message" | "failure">): Pick<Build, "stages" | "release" | "message" | "failure"> {
  const release = build.release ?? { androidRollout: 1, iosPhased: false };
  return {
    stages: { ...build.stages, upload_play: "done" },
    // Where the owner wants it (Builds › how updates go out): internal testing, else production.
    release: { ...release, play: { track: release.androidRollout === null ? "internal" : "production", status: "completed" } },
    message: without(build.message, [...PLAY_NOTES, TEAM_NOTE]) || null,
    failure: build.failure?.stage === "upload_play" ? null : (build.failure ?? null),
  };
}
