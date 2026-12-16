import type { App, Build, BuildStages } from "../data/types";

/**
 * 283 The Google Play key (a Google Cloud service account's JSON key) is how
 * every build reaches Google Play when the client publishes the app
 * themselves. Without it the Android job builds the app and skips the upload
 * (build/scripts/android.sh: the secrets have no `google_play`), so the
 * client is told why on the build, and before it on Builds' checks. Not for
 * an app our team publishes ("Publish it for me", publishingMode "managed"):
 * the team uploads through the client's invitation, with no key.
 */

/** The build's words when Google Play was skipped for lack of a key (a known text of the builds area). */
export const NO_PLAY_KEY_MESSAGE =
  "Your Android app is ready, but it wasn't uploaded to Google Play: this app has no Google Play key. Add it in App setup › Publishing, where the steps are explained, or choose “Publish it for me”.";

/** The app publishes itself (not "Publish it for me") and has no Google Play key saved. */
export function missesPlayKey(app: Pick<App, "googlePlayKeyEncrypted" | "publishingMode">): boolean {
  return !app.googlePlayKeyEncrypted && app.publishingMode !== "managed";
}

/**
 * A finished build whose Android app was made but whose Google Play upload
 * was skipped although the plan uploads for the client: for lack of a key,
 * when the app has none and isn't published by our team.
 */
export function skippedForNoPlayKey(
  build: Pick<Build, "autoPublish">,
  stages: Pick<BuildStages, "android" | "upload_play">,
  app: Pick<App, "googlePlayKeyEncrypted" | "publishingMode">,
): boolean {
  return build.autoPublish && stages.android === "done" && stages.upload_play === "skipped" && missesPlayKey(app);
}

/** The build's message with the no-key words first (once), then what the pipeline said. */
export function withNoPlayKeyMessage(message: string | null | undefined): string {
  const rest = message?.trim() ?? "";
  if (rest.includes(NO_PLAY_KEY_MESSAGE)) return rest;
  return rest ? `${NO_PLAY_KEY_MESSAGE} ${rest}` : NO_PLAY_KEY_MESSAGE;
}
