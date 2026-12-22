import type { App, PublishingRequest } from "../data/types";
import { yallappPlayAccount } from "../env";

/**
 * 283.11 Yallapp's own Google Play account, for "Publish it for me" (the
 * owner's decision, 22 Dec 2026): one service account of ours, which the
 * team invites in the client's Play Console when it sends the first release
 * by hand. After that every build is uploaded and sent to Google's review by
 * itself, and the client makes no key. "I'll publish it myself" keeps the
 * client's own key.
 *
 * One account reaches many clients, so:
 * - it has no key: the platform signs in through Workload Identity
 *   Federation (lib/google/federation.ts), and its token never leaves the
 *   platform (lib/publishing/play-relay.ts sends a build's calls on);
 * - it is used for an app only once the team checked it with Google for that
 *   very package name (`PublishingTrack.shared`). A package name changed
 *   later stops it until the team checks again;
 * - Google saying yes isn't enough when another app here has the same package
 *   name (packageHolder): the yes may be for that other client's invitation.
 */
export type SharedPlayApp = Pick<App, "googlePlayKeyEncrypted" | "publishingMode" | "androidPackage">;

/** The app's updates go up with Yallapp's account: ours to publish, no key of its own, and this package checked with the account set now. */
export function sharedPlayOn(app: SharedPlayApp, request: Pick<PublishingRequest, "mode" | "android"> | null, account: string | null = yallappPlayAccount()): boolean {
  const shared = request?.android.shared;
  return Boolean(
    account &&
      shared &&
      app.publishingMode === "managed" &&
      request?.mode === "managed" &&
      !app.googlePlayKeyEncrypted &&
      app.androidPackage &&
      shared.packageName === app.androidPackage &&
      shared.account === account,
  );
}

/** Another app here with this app's package name: only one of them can be the one on Google Play, so neither is connected until the other is changed. */
export function packageHolder<T extends Pick<App, "id" | "androidPackage">>(apps: T[], app: Pick<App, "id" | "androidPackage">): T | null {
  const name = app.androidPackage?.toLowerCase();
  return name ? (apps.find((other) => other.id !== app.id && other.androidPackage?.toLowerCase() === name) ?? null) : null;
}
