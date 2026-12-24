import { createPrivateKey } from "node:crypto";
import type { App, Build, PlayKeyCheck, PublishingRequest, RolloutState } from "../data/types";
import { googleAccessToken, RolloutError } from "./rollout";

/**
 * 283.7 Google Play's automatic updates, for every app, whoever published it.
 * The first release is sent by hand (by the client, or by our team through
 * the invitation), as Google asks. After it, every build is uploaded and
 * sent to Google's review by itself (build/scripts/android.sh) once the app
 * has its Google Play key (a service account's JSON key, the same one Setup ›
 * Publishing keeps):
 * - "I'll publish it myself": the client connects it on Publishing;
 * - "Publish it for me": our team connects it in Admin › Publishing, with a
 *   key made for that app only (283.9). Until then our team uploads each
 *   version by hand (283.11, lib/publishing/play-uploads.ts).
 *
 * One Yallapp account for every client's app isn't an option: Google's rules
 * for this API forbid publishing other people's apps with it, and refusing a
 * Cloud project several developer accounts share has been reported
 * (https://developers.google.com/android-publisher/api_usage).
 */

/** The app is on Google Play: our team marked it live, or a release went out to production. */
export function onGooglePlay(app: Pick<App, "rollout">, request: Pick<PublishingRequest, "android"> | null): boolean {
  return request?.android.status === "live" || Boolean(app.rollout?.android);
}

/** What the app's saved key still waits for, as Google last answered (when it was checked, or a build used it); null: it works, wasn't asked about, or there is none. */
export function playKeyWait(app: Pick<App, "googlePlayKeyEncrypted" | "rollout">): Exclude<PlayKeyCheck, "ok"> | null {
  return app.googlePlayKeyEncrypted ? (app.rollout?.playKeyWait?.check ?? null) : null;
}

/** The app's release state with Google's answer about its key kept in it; null: nothing new to keep. */
export function withPlayKeyAnswer(rollout: RolloutState | null | undefined, check: PlayKeyCheck, now: Date): RolloutState | null {
  if ((rollout?.playKeyWait?.check ?? "ok") === check) return null;
  return { ...rollout, playKeyWait: check === "ok" ? null : { check, at: now.toISOString() } };
}

/** What a finished build shows about the key: its upload worked, or Google turned it away. null: nothing (no upload, another cause, another of the app's apps). */
export function playKeyAnswer(build: Pick<Build, "stages" | "failure" | "variant">): PlayKeyCheck | null {
  if ((build.variant ?? "app") !== "app") return null;
  if (build.stages.upload_play === "done") return "ok";
  if (build.stages.upload_play !== "failed" || build.failure?.stage !== "upload_play") return null;
  return build.failure.code === "play_permission" ? "no_access" : build.failure.code === "play_app_missing" ? "not_found" : null;
}

/**
 * "on": connected. "waiting": the client's key is saved, but a step is left before it works. "team": our team connects it, the client waits.
 * "connect": on Google Play, for the client to connect now. "first": before the first release is approved, or not known.
 */
export type PlayAutoState = "on" | "waiting" | "team" | "connect" | "first";

export function playAutoState(app: Pick<App, "googlePlayKeyEncrypted" | "publishingMode" | "rollout">, request: Pick<PublishingRequest, "android"> | null): PlayAutoState {
  if (app.googlePlayKeyEncrypted && !playKeyWait(app)) return "on";
  if (app.publishingMode === "managed") return "team";
  if (app.googlePlayKeyEncrypted) return "waiting";
  return onGooglePlay(app, request) ? "connect" : "first";
}

/** What each answer means, in words the client can act on (known texts of the publishing area). */
export const PLAY_CHECK_TEXT: Record<PlayKeyCheck, string> = {
  ok: "Connected. Every new build now goes to Google Play by itself.",
  key_refused: "Google didn't accept this key. Create a new JSON key for the service account (step 3) and upload it.",
  api_off: "The key is saved, but the Google Play Android Developer API is off in its Google Cloud project. Turn it on (step 1), wait a few minutes, then check again.",
  no_access: "The key is saved, but the service account has no access to this app yet. Invite its email in Play Console with the three permissions (step 4), then check again. Google can take a while to apply them.",
  not_found: "The key is saved, but Google Play doesn't know this app yet: its first release has to be sent by hand in Play Console. After that, check again.",
  unreachable: "The key is saved. Google Play couldn't be reached just now to check it: check again in a few minutes.",
};

const TOKEN_HOSTS = new Set(["oauth2.googleapis.com", "accounts.google.com", "www.googleapis.com"]);

/** The key as Google would take it: a readable private key, and Google's own sign-in address (never another server). */
function usable(serviceAccountJson: string): boolean {
  try {
    const account = JSON.parse(serviceAccountJson) as { private_key?: unknown; token_uri?: unknown };
    createPrivateKey(String(account.private_key));
    if (account.token_uri === undefined) return true;
    const url = new URL(String(account.token_uri));
    return url.protocol === "https:" && TOKEN_HOSTS.has(url.hostname);
  } catch {
    return false;
  }
}

/**
 * Asks Google whether the key opens this app: signs in, then opens an edit
 * on it and throws the edit away, so nothing changes on Google Play.
 */
export async function checkPlayKey(fetcher: typeof fetch, serviceAccountJson: string, packageName: string, now: Date): Promise<PlayKeyCheck> {
  if (!usable(serviceAccountJson)) return "key_refused";
  let token: string;
  try {
    token = await googleAccessToken(fetcher, serviceAccountJson, now);
  } catch (error) {
    return error instanceof RolloutError ? "key_refused" : "unreachable";
  }
  const edits = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${encodeURIComponent(packageName)}/edits`;
  const headers = { authorization: `Bearer ${token}`, "content-type": "application/json" };
  try {
    const response = await fetcher(edits, { method: "POST", headers, body: "{}", signal: AbortSignal.timeout(15_000) });
    const text = await response.text().catch(() => "");
    if (response.ok) {
      const id = (JSON.parse(text || "{}") as { id?: string }).id;
      // An edit left open expires by itself; deleting it is only tidier.
      if (id) await fetcher(`${edits}/${encodeURIComponent(id)}`, { method: "DELETE", headers, signal: AbortSignal.timeout(10_000) }).catch(() => undefined);
      return "ok";
    }
    if (response.status === 404) return "not_found";
    if (response.status === 401 || response.status === 403) return /SERVICE_DISABLED|accessNotConfigured/.test(text) ? "api_off" : "no_access";
    return "unreachable";
  } catch {
    return "unreachable";
  }
}
