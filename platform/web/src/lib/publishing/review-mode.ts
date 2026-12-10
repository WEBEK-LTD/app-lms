import type { App, Build, ReviewMode, ReviewModeSide } from "../data/types";
import { passwordSignIn } from "../hosted/sign-in-methods";
import { reviewCodeWho, reviewSignInKind } from "./review-account";

/**
 * 259 Reviewer sign-in: the store reviewers' own button on the app's
 * sign-in screen, "Sign in as reviewer", which signs in the store review
 * account (the fixed review number or email of App sign-in) with no number
 * and no code (`POST /auth/review`). Reviewers often typed the code where a
 * password goes, or waited for an SMS that never comes.
 *
 * 1. The team turns it on per app in the admin (Admin › Clients › the app ›
 *    Store review): off, iPhone only, Android only or both. Never the owner.
 * 2. Only apps whose sign-in Yallapp runs (`reviewSignInKind` "code") with
 *    the review number or email and its code set, and never a demo app.
 *    WordPress sites and own APIs keep their own accounts (the button would
 *    give their password away).
 * 3. Older versions on the stores never show it: each platform keeps the
 *    newest build number Yallapp had made for it when the team turned it on
 *    (`fromBuild`), and only builds numbered that or later show the button.
 * 4. It turns itself off REVIEW_MODE_DAYS after it was turned on, and the
 *    iPhone side as soon as App Store Connect says the version was approved
 *    (lib/publishing/review.ts, apps our team publishes).
 */

export const REVIEW_MODE_DAYS = 14;

export type ReviewPlatform = "ios" | "android";
export const REVIEW_PLATFORMS: readonly ReviewPlatform[] = ["ios", "android"];

/** The admin's four choices. */
export const REVIEW_MODE_CHOICES = ["off", "ios", "android", "both"] as const;
export type ReviewModeChoice = (typeof REVIEW_MODE_CHOICES)[number];

export const REVIEW_MODE_CHOICE_LABEL: Record<ReviewModeChoice, string> = {
  off: "Off",
  ios: "iPhone only",
  android: "Android only",
  both: "iPhone and Android",
};

export const PLATFORM_LABEL: Record<ReviewPlatform, string> = { ios: "iPhone", android: "Android" };

type ReviewApp = Pick<App, "backend" | "connector" | "demo" | "hostedSettings"> & { section?: App["section"] };

/** Whether the app can have reviewer sign-in: Yallapp runs its sign-in, the review number or email has its code, and it isn't a demo. */
export function reviewModeAllowed(app: ReviewApp): boolean {
  return !app.demo && reviewSignInKind(app) === "code" && reviewCodeWho(app) !== null;
}

/** The platform's side while it's on (turned on, not ended, and the app can have it); else null. */
export function reviewModeSide(app: ReviewApp, platform: ReviewPlatform, now: Date): ReviewModeSide | null {
  const side = app.hostedSettings?.reviewMode?.[platform] ?? null;
  if (!side || !reviewModeAllowed(app)) return null;
  return Date.parse(side.until) > now.getTime() ? side : null;
}

/** The choice as it stands: sides that ended count as off. */
export function reviewModeChoice(app: ReviewApp, now: Date): ReviewModeChoice {
  const ios = reviewModeSide(app, "ios", now) !== null;
  const android = reviewModeSide(app, "android", now) !== null;
  return ios && android ? "both" : ios ? "ios" : android ? "android" : "off";
}

export function platformsOf(choice: ReviewModeChoice): ReviewPlatform[] {
  return choice === "both" ? ["ios", "android"] : choice === "off" ? [] : [choice];
}

/**
 * The newest build number Yallapp made for the platform: the customers'
 * app's builds (not a courier, vendor or staff app's) whose platform's file
 * was made. 0 when there is none.
 */
export function newestBuildFor(builds: readonly Pick<Build, "variant" | "versionCode" | "stages">[], platform: ReviewPlatform): number {
  return builds.filter((b) => (b.variant ?? "app") === "app" && b.stages[platform] === "done").reduce((max, b) => Math.max(max, b.versionCode), 0);
}

/**
 * The app's reviewer sign-in after the team's choice: each platform chosen
 * starts again from now (the newest build at this moment, 14 days); the
 * others are off. Null when both are off.
 */
export function chosenReviewMode(choice: ReviewModeChoice, builds: readonly Pick<Build, "variant" | "versionCode" | "stages">[], now: Date, by: string): ReviewMode | null {
  const platforms = platformsOf(choice);
  if (!platforms.length) return null;
  const until = new Date(now.getTime() + REVIEW_MODE_DAYS * 86_400_000).toISOString();
  const mode: ReviewMode = {};
  for (const platform of platforms) mode[platform] = { fromBuild: newestBuildFor(builds, platform), until, since: now.toISOString(), by };
  return mode;
}

/** The mode without one platform's side; null when nothing is left. */
export function withoutSide(mode: ReviewMode | null | undefined, platform: ReviewPlatform): ReviewMode | null {
  const other: ReviewPlatform = platform === "ios" ? "android" : "ios";
  const left = mode?.[other] ?? null;
  return left ? { [other]: left } : null;
}

/** `Config.auth.review_sign_in` for the platform asking, while it's on: the first build that shows the button, and when it ends. */
export function reviewSignInConfig(app: ReviewApp, platform: ReviewPlatform, now: Date): { from_build: number; until: string } | null {
  const side = reviewModeSide(app, platform, now);
  return side ? { from_build: side.fromBuild, until: side.until } : null;
}

/**
 * The words for the store reviewers, in English, for an app Yallapp signs
 * people in to (App Store review notes, Google Play's App access): the
 * reviewer button while it's on for the platform, with the number and code
 * should it be missing; else how to type the number and the code, and that
 * nothing is sent. Null when the app has no review number or email with a
 * code (or keeps its own accounts).
 */
export function reviewSignInNotes(app: ReviewApp, platform: ReviewPlatform, now: Date): string | null {
  if (reviewSignInKind(app) !== "code") return null;
  const who = reviewCodeWho(app);
  const code = app.hostedSettings?.reviewCode ?? null;
  if (!who || !code) return null;
  const byEmail = who !== app.hostedSettings?.reviewPhone;
  // 118 A Studio app whose number (or address) signs in with a password: the code is that password.
  const passwords = passwordSignIn(app);
  const typed = passwords?.by.includes(byEmail ? "email" : "phone")
    ? `Enter ${who} on the sign-in screen with the password ${code}, then tap Sign in.`
    : `Enter ${who} on the sign-in screen and tap Continue (or Send code), then type the code ${code} on the next screen.`;
  const nothingSent = `No ${byEmail ? "email" : "SMS"} is sent to this review ${byEmail ? "address" : "number"}, so don't wait for one; the code is fixed.`;
  if (reviewModeSide(app, platform, now)) {
    return `Tap 'Sign in as reviewer' on the sign-in screen; no number or code is needed.\n\nIf that button isn't there: ${typed} ${nothingSent}`;
  }
  return `${typed} ${nothingSent}`;
}

/** App Store Connect's states of a version Apple approved: waiting to be released, or on the store. */
export const APPLE_APPROVED_STATES: ReadonlySet<string> = new Set([
  "ACCEPTED",
  "PENDING_APPLE_RELEASE",
  "PENDING_DEVELOPER_RELEASE",
  "PROCESSING_FOR_APP_STORE",
  "PROCESSING_FOR_DISTRIBUTION",
  "READY_FOR_SALE",
  "READY_FOR_DISTRIBUTION",
]);

/**
 * Whether App Store Connect's newest version is an approved one of a build
 * that shows the button: its version string is one of the app's iPhone
 * builds numbered `fromBuild` or later. The version already on the store
 * before (an older build) never counts.
 */
export function approvedSinceOn(
  side: Pick<ReviewModeSide, "fromBuild">,
  reading: { state: string; version: string },
  builds: readonly Pick<Build, "variant" | "versionCode" | "versionName" | "stages">[],
): boolean {
  if (!APPLE_APPROVED_STATES.has(reading.state) || !reading.version) return false;
  return builds.some((b) => (b.variant ?? "app") === "app" && b.stages.ios === "done" && b.versionCode >= side.fromBuild && b.versionName === reading.version);
}

/** The iPhone side off now (Apple approved the version): the app's settings to save, or null when it wasn't on. */
export function iosSideEnded(app: Pick<App, "hostedSettings">): App["hostedSettings"] | null {
  const settings = app.hostedSettings;
  if (!settings?.reviewMode?.ios) return null;
  return { ...settings, reviewMode: withoutSide(settings.reviewMode, "ios") };
}
