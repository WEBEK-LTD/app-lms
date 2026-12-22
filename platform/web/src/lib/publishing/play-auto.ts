import { createPrivateKey } from "node:crypto";
import type { App, PublishingRequest } from "../data/types";
import { sharedPlayOn, type SharedPlayApp } from "./play-shared";
import { googleAccessToken, RolloutError } from "./rollout";

/**
 * 283.7 Google Play's automatic updates, for every app, whoever published it.
 * The first release is sent by hand (by the client, or by our team through
 * the invitation), as Google asks. After it, every build is uploaded and
 * sent to Google's review by itself (build/scripts/android.sh) once Google
 * Play is connected:
 * - "I'll publish it myself": by the client, once, with the service
 *   account's JSON key (the same one Setup › Publishing keeps);
 * - "Publish it for me": by our team, with Yallapp's own account (283.11,
 *   lib/publishing/play-shared.ts). The client does nothing.
 * Shown on Publishing.
 */

/** The app is on Google Play: our team marked it live, or a release went out to production. */
export function onGooglePlay(app: Pick<App, "rollout">, request: Pick<PublishingRequest, "android"> | null): boolean {
  return request?.android.status === "live" || Boolean(app.rollout?.android);
}

/**
 * "on": connected with the client's key. "shared": connected with Yallapp's account. "team": our team connects it, the client
 * waits. "connect": on Google Play, for the client to connect now. "first": before the first release is approved, or not known.
 */
export type PlayAutoState = "on" | "shared" | "team" | "connect" | "first";

export function playAutoState(app: SharedPlayApp & Pick<App, "rollout">, request: Pick<PublishingRequest, "mode" | "android"> | null, account?: string | null): PlayAutoState {
  if (app.googlePlayKeyEncrypted) return "on";
  if (app.publishingMode === "managed") return sharedPlayOn(app, request, account) ? "shared" : "team";
  return onGooglePlay(app, request) ? "connect" : "first";
}

export type PlayKeyCheck = "ok" | "key_refused" | "api_off" | "no_access" | "not_found" | "unreachable";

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

/** Asks Google whether the key opens this app: signs in, then checkPlayAccess. */
export async function checkPlayKey(fetcher: typeof fetch, serviceAccountJson: string, packageName: string, now: Date): Promise<PlayKeyCheck> {
  if (!usable(serviceAccountJson)) return "key_refused";
  let token: string;
  try {
    token = await googleAccessToken(fetcher, serviceAccountJson, now);
  } catch (error) {
    return error instanceof RolloutError ? "key_refused" : "unreachable";
  }
  return checkPlayAccess(fetcher, token, packageName);
}

/**
 * Whether this token opens the app on Google Play: opens an edit on it and
 * throws the edit away, so nothing changes there.
 */
export async function checkPlayAccess(fetcher: typeof fetch, token: string, packageName: string, api = "https://androidpublisher.googleapis.com"): Promise<Exclude<PlayKeyCheck, "key_refused">> {
  const edits = `${api}/androidpublisher/v3/applications/${encodeURIComponent(packageName)}/edits`;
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
