import { createSign } from "node:crypto";
import type { PushProvider } from "../data/types";
import { federatedAccessToken, WIF_SUBJECTS, type Federation } from "../google/federation";
// 136.21 Direct APNs (see the marked hook in sendPush).
import { sendApnsPush, type ApnsCredentials, type ApnsTarget, type ApnsTransport } from "./apns";

/**
 * Firebase Cloud Messaging (HTTP v1) with the client's service account, as
 * the plugin's Push_Service does: the same message shape, so the app handles
 * pushes from either the same way. 36 Tokens from Huawei phones without
 * Google Play go through Huawei Push Kit (server API v1) with the app's ID
 * and app secret, when the client saved them. 136 An app in Yallapp's
 * Firebase has no key: its account is `federated` (Yallapp's project and
 * push sender), and the token comes through Workload Identity Federation
 * (lib/google/federation.ts).
 */

export interface ServiceAccount {
  project_id: string;
  client_email: string;
  private_key: string;
  /** 36 Huawei Push Kit, for "hms" tokens; without it those tokens are skipped. */
  hms?: HmsCredentials | null;
  /**
   * 136 Yallapp's Firebase: `project_id` is Yallapp's project, `client_email`
   * its push sender, `private_key` empty; the access token comes through
   * Workload Identity Federation, never a key.
   */
  federated?: boolean;
  /** 136.21 The client's APNs key, for "apns" tokens (lib/hosted/apns.ts); without it those tokens are skipped. */
  apns?: ApnsCredentials | null;
}

/** 36 Huawei Push Kit: the app ID and app secret from AppGallery Connect. */
export interface HmsCredentials {
  app_id: string;
  app_secret: string;
}

/** A device token and the service it's from (a bare string is a Firebase token). */
export type PushTarget = string | { token: string; provider?: PushProvider | null; /** 136.21 The registering app's role, for an "apns" token's bundle ID. */ role?: string | null };

/** The service account fields FCM needs, or null when the JSON isn't one. */
export function parseServiceAccount(json: string): ServiceAccount | null {
  try {
    const value = JSON.parse(json) as Partial<ServiceAccount> & { type?: string };
    if (
      typeof value.project_id === "string" &&
      typeof value.client_email === "string" &&
      typeof value.private_key === "string" &&
      value.private_key.includes("PRIVATE KEY")
    ) {
      return { project_id: value.project_id, client_email: value.client_email, private_key: value.private_key };
    }
  } catch {
    // Not JSON.
  }
  return null;
}

export interface PushMessage {
  title: string;
  body: string;
  data: Record<string, string>;
  /** 85.2 A picture shown with it (Android; iPhones show it in the app's inbox). */
  image?: string | null;
  /** 136.40 Android only delivers it to this app's package (`android.restricted_package_name`): a shared project's other apps never get it. */
  restrictedPackage?: string | null;
  /** 207 Android: data only (`yb_title`, `yb_body` in the data), for an app that shows its pushes itself (Yallapp Business's ringtones). */
  dataOnly?: boolean;
  /** 207 iOS: the sound bundled in the app, "default" (the default when missing), or null for none. */
  apnsSound?: string | null;
  /** 207 iOS: time-sensitive (shown at once, through a Focus that allows it). */
  timeSensitive?: boolean;
  /** 214 iOS: also wakes the app in the background (`content-available`), for its widget. */
  contentAvailable?: boolean;  /** 214 iOS: a Live Activity's push (FCM's `apns.live_activity_token`) instead of a notification. */
  liveActivity?: LiveActivityPush | null;
}

/** 214 What a Live Activity push says (ActivityKit's `aps`): start one, update it or end it. */
export interface LiveActivityPush {
  /** The activity's token, or the app's push-to-start token for "start" (hex). */
  token: string;
  event: "start" | "update" | "end";
  /** Seconds since 1970. */
  timestamp: number;
  contentState: Record<string, unknown>;
  /** "start": the ActivityAttributes type and its fields. */
  attributesType?: string;
  attributes?: Record<string, unknown>;
  /** "start": what the phone shows (and says) as it starts, and 305 its sound: without one iOS plays the phone's own. */
  alert?: { title: string; body: string; sound?: string } | null;
  /** "end": when it leaves the lock screen (seconds since 1970). */
  dismissalDate?: number;
}

/** 214 The `aps` of a Live Activity push. */
export function liveActivityAps(live: LiveActivityPush): Record<string, unknown> {
  return {
    timestamp: live.timestamp,
    event: live.event,
    "content-state": live.contentState,
    ...(live.attributesType ? { "attributes-type": live.attributesType, attributes: live.attributes ?? {} } : {}),
    ...(live.alert ? { alert: { title: live.alert.title, body: live.alert.body, ...(live.alert.sound ? { sound: live.alert.sound } : {}) } } : {}),
    ...(live.dismissalDate !== undefined ? { "dismissal-date": live.dismissalDate } : {}),
  };
}

/** 207 The `aps` of a push: its sound and, when asked, time-sensitive. */
export function apsOf(message: Pick<PushMessage, "apnsSound" | "timeSensitive" | "contentAvailable">): Record<string, string | number> {
  const sound = message.apnsSound === undefined ? "default" : message.apnsSound;
  return {
    ...(sound ? { sound } : {}),
    // 214 Through Focus once the app has the entitlement (iOS treats it as active until then), first among the app's notifications.
    ...(message.timeSensitive ? { "interruption-level": "time-sensitive", "relevance-score": 1 } : {}),
    ...(message.contentAvailable ? { "content-available": 1 } : {}),
  };
}

/** 207 The FCM v1 message for one token. */
export function fcmMessage(deviceToken: string, message: PushMessage) {
  const android = { priority: "high", ...(message.restrictedPackage ? { restricted_package_name: message.restrictedPackage } : {}) };
  if (message.liveActivity) {
    return { token: deviceToken, apns: { live_activity_token: message.liveActivity.token, headers: { "apns-priority": "10" }, payload: { aps: liveActivityAps(message.liveActivity) } } };
  }
  if (message.dataOnly) return { token: deviceToken, data: { ...message.data, yb_title: message.title, yb_body: message.body }, android };
  return {
    token: deviceToken,
    notification: { title: message.title, body: message.body, ...(message.image ? { image: message.image } : {}) },
    data: message.data,
    android,
    apns: { payload: { aps: apsOf(message) } },
  };
}

export interface PushResult {
  sent: number;
  /** Tokens Firebase says no longer exist; the caller forgets them. */
  invalidTokens: string[];
}

type Fetch = typeof fetch;

const MESSAGING_SCOPE = "https://www.googleapis.com/auth/firebase.messaging";
/** FCM's address for a client's own Firebase. */
const FCM_URL = "https://fcm.googleapis.com";

/** 136 How a federated account signs in: the federation given (tests), else the server's (lib/google/federation-env.ts). */
export interface PushOptions {
  fetcher?: Fetch;
  now?: Date;
  federation?: Federation;
}

/** 136 The server's federation with Google; null when Yallapp's Firebase isn't set up here. */
async function serverFederation(): Promise<Federation | null> {
  const { federationFromEnv } = await import("../google/federation-env");
  return federationFromEnv()?.federation ?? null;
}

/** 136 A federated account's token, through Workload Identity Federation as the push sender, and FCM's address. */
async function federatedToken(account: ServiceAccount, fetcher: Fetch, now: Date, scope: string, federation?: Federation): Promise<{ token: string; fcm: string }> {
  const chosen = federation ?? (await serverFederation());
  if (!chosen) throw new Error("Yallapp's Firebase isn't set up on this server (GOOGLE_WIF_PROVIDER).");
  const token = await federatedAccessToken(chosen, { serviceAccount: account.client_email, subject: WIF_SUBJECTS.push, scopes: [scope], fetcher, now });
  return { token, fcm: chosen.endpoints.fcm };
}

function signedAssertion(account: ServiceAccount, nowSeconds: number, scope: string): string {
  const header = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" })).toString("base64url");
  const claims = Buffer.from(
    JSON.stringify({
      iss: account.client_email,
      scope,
      aud: "https://oauth2.googleapis.com/token",
      iat: nowSeconds,
      exp: nowSeconds + 3600,
    }),
  ).toString("base64url");
  const signature = createSign("RSA-SHA256").update(`${header}.${claims}`).sign(account.private_key, "base64url");
  return `${header}.${claims}.${signature}`;
}

async function accessToken(account: ServiceAccount, fetcher: Fetch, now: Date, scope = MESSAGING_SCOPE): Promise<{ token: string; expiresIn: number }> {
  const response = await fetcher("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: signedAssertion(account, Math.floor(now.getTime() / 1000), scope),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  const body = (await response.json().catch(() => ({}))) as { access_token?: string; expires_in?: number };
  if (!response.ok || !body.access_token) throw new Error(`Google sign-in for push failed (HTTP ${response.status}).`);
  return { token: body.access_token, expiresIn: typeof body.expires_in === "number" ? body.expires_in : 3600 };
}

/** 105.9 Access tokens by account and scope, kept until a minute before they expire (one per warm server). */
const accessTokens = new Map<string, { token: string; until: number }>();

/** 105.9 An access token of the service account for other Google APIs (the Realtime Database), reused while it lasts. */
export async function googleAccessToken(account: ServiceAccount, scope: string, options: PushOptions = {}): Promise<string> {
  const now = options.now ?? new Date();
  // 136 Yallapp's push sender only sends: no other API is open to it (taxi's live database stays own Firebase only).
  if (account.federated) throw new Error("Yallapp's Firebase only sends pushes.");
  const key = `${account.client_email}\n${scope}`;
  const kept = accessTokens.get(key);
  if (kept && kept.until > now.getTime()) return kept.token;
  const { token, expiresIn } = await accessToken(account, options.fetcher ?? fetch, now, scope);
  accessTokens.set(key, { token, until: now.getTime() + (expiresIn - 60) * 1000 });
  return token;
}

/** 80.1 Whether Google accepts the Firebase service account: a token for sending is asked for, nothing is sent. Throws why not. */
export async function checkFirebaseAccount(account: ServiceAccount, options: PushOptions = {}): Promise<void> {
  // 136 Yallapp's Firebase: the push sender signs in through Workload Identity Federation.
  if (account.federated) {
    await federatedToken(account, options.fetcher ?? fetch, options.now ?? new Date(), MESSAGING_SCOPE, options.federation);
    return;
  }
  await accessToken(account, options.fetcher ?? fetch, options.now ?? new Date());
}

/** 80.1 Whether Huawei accepts the Push Kit app ID and secret, the same way. Throws why not. */
export async function checkHmsCredentials(credentials: HmsCredentials, options: { fetcher?: Fetch } = {}): Promise<void> {
  await hmsAccessToken(credentials, options.fetcher ?? fetch);
}

/** The target of a hosted device: a Firebase token as it is, a Huawei token with its provider. */
export function pushTarget(device: { pushToken: string | null; pushProvider?: PushProvider | null; appRole?: string | null }): PushTarget {
  const token = device.pushToken ?? "";
  // 136.21 An APNs device token, with the role of its app (the bundle ID it goes to).
  if (device.pushProvider === "apns") return { token, provider: "apns", role: device.appRole ?? null };
  return device.pushProvider === "hms" ? { token, provider: "hms" } : token;
}

/**
 * Sends one message to each token: Firebase tokens through FCM, 36 Huawei
 * tokens through Push Kit (only when the account has Push Kit credentials).
 */
export async function sendPush(
  account: ServiceAccount,
  targets: PushTarget[],
  message: PushMessage,
  options: PushOptions & { apnsTransport?: ApnsTransport } = {},
): Promise<PushResult> {
  const result: PushResult = { sent: 0, invalidTokens: [] };
  const fetcher = options.fetcher ?? fetch;
  const tokens: string[] = [];
  const hmsTokens: string[] = [];
  const apnsTargets: ApnsTarget[] = [];
  for (const target of targets) {
    const token = typeof target === "string" ? target : target.token;
    if (!token) continue;
    if (typeof target !== "string" && target.provider === "hms") hmsTokens.push(token);
    // 136.21 APNs tokens never go to FCM: to Apple with the client's key, or nowhere.
    else if (typeof target !== "string" && target.provider === "apns") apnsTargets.push({ token, role: target.role ?? null });
    else tokens.push(token);
  }
  // ---- 136.21 Direct APNs hook (lib/hosted/apns.ts): keep this block as it is when merging. ----
  if (apnsTargets.length > 0 && account.apns) {
    const apns = await sendApnsPush(account.apns, apnsTargets, message, { transport: options.apnsTransport, now: options.now });
    result.sent += apns.sent;
    result.invalidTokens.push(...apns.invalidTokens);
  }
  // ---- end of the direct APNs hook ----
  if (hmsTokens.length > 0 && account.hms) {
    const hms = await sendHmsPush(account.hms, hmsTokens, message, { fetcher });
    result.sent += hms.sent;
    result.invalidTokens.push(...hms.invalidTokens);
  }
  if (tokens.length === 0) return result;
  // 136 Yallapp's Firebase signs in without a key; a client's own with its service account, as before.
  const { token, fcm } = account.federated
    ? await federatedToken(account, fetcher, options.now ?? new Date(), MESSAGING_SCOPE, options.federation)
    : { token: (await accessToken(account, fetcher, options.now ?? new Date())).token, fcm: FCM_URL };
  const url = `${fcm}/v1/projects/${encodeURIComponent(account.project_id)}/messages:send`;
  for (const deviceToken of tokens) {
    const response = await fetcher(url, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify({ message: fcmMessage(deviceToken, message) }),
      signal: AbortSignal.timeout(10_000),
    });
    if (response.ok) {
      result.sent += 1;
    } else if (response.status === 404 || (await response.text().catch(() => "")).includes("UNREGISTERED")) {
      result.invalidTokens.push(deviceToken);
    }
  }
  return result;
}

// 36 Huawei Push Kit (server API v1)

export const HMS_TOKEN_URL = "https://oauth-login.cloud.huawei.com/oauth2/v3/token";
export const HMS_PUSH_URL = "https://push-api.cloud.huawei.com/v1";
/** Push Kit takes up to 1,000 tokens per request. */
const HMS_BATCH = 1000;

async function hmsAccessToken(credentials: HmsCredentials, fetcher: Fetch): Promise<string> {
  const response = await fetcher(HMS_TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: credentials.app_id, client_secret: credentials.app_secret }),
    signal: AbortSignal.timeout(10_000),
  });
  const body = (await response.json().catch(() => ({}))) as { access_token?: string };
  if (!response.ok || !body.access_token) throw new Error(`Huawei sign-in for push failed (HTTP ${response.status}).`);
  return body.access_token;
}

/**
 * The Push Kit message: a notification that opens the app, with the same
 * `data` as the FCM message (as a JSON string, which Push Kit requires). The
 * app reads it from the notification it was opened from.
 */
export function hmsMessage(tokens: string[], message: PushMessage) {
  return {
    validate_only: false,
    message: {
      data: JSON.stringify(message.data),
      notification: { title: message.title, body: message.body },
      android: {
        urgency: "HIGH",
        notification: { title: message.title, body: message.body, default_sound: true, click_action: { type: 3 }, ...(message.image ? { image: message.image } : {}) },
      },
      token: tokens,
    },
  };
}

/** Tokens Push Kit refused, from a partly successful answer (80100000: the message lists them). */
function illegalTokens(msg: unknown): string[] {
  if (typeof msg !== "string") return [];
  try {
    const parsed = JSON.parse(msg) as { illegal_tokens?: unknown };
    return Array.isArray(parsed.illegal_tokens) ? parsed.illegal_tokens.filter((t): t is string => typeof t === "string") : [];
  } catch {
    return [];
  }
}

/** Sends one message to Huawei tokens, in batches of 1,000. */
export async function sendHmsPush(credentials: HmsCredentials, tokens: string[], message: PushMessage, options: { fetcher?: Fetch } = {}): Promise<PushResult> {
  const result: PushResult = { sent: 0, invalidTokens: [] };
  if (tokens.length === 0) return result;
  const fetcher = options.fetcher ?? fetch;
  const token = await hmsAccessToken(credentials, fetcher);
  const url = `${HMS_PUSH_URL}/${encodeURIComponent(credentials.app_id)}/messages:send`;
  for (let i = 0; i < tokens.length; i += HMS_BATCH) {
    const batch = tokens.slice(i, i + HMS_BATCH);
    const response = await fetcher(url, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json; charset=UTF-8" },
      body: JSON.stringify(hmsMessage(batch, message)),
      signal: AbortSignal.timeout(10_000),
    });
    const body = (await response.json().catch(() => ({}))) as { code?: string; msg?: unknown };
    if (body.code === "80000000") {
      result.sent += batch.length;
    } else if (body.code === "80100000") {
      // Some tokens were refused: the others got it.
      const refused = illegalTokens(body.msg);
      result.sent += batch.length - refused.length;
      result.invalidTokens.push(...refused);
    } else if (body.code === "80300007") {
      // All the tokens are invalid.
      result.invalidTokens.push(...batch);
    }
  }
  return result;
}
