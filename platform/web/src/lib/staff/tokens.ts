import { hmacSha256, randomToken, safeEqual, sha256Hex } from "../crypto/tokens";
import { REFRESH_TTL_DAYS } from "../owner/tokens";

/**
 * 301 The team's tokens in Yallapp Business, as the owners' (lib/owner/tokens.ts)
 * but signed with a key and written with a prefix of their own: neither
 * opens the other's paths. `ys1.<device id>.<expires>.<signature>`; the
 * device, the person and their role are read back on every request.
 */

const ACCESS_TTL_SECONDS = 10 * 60;
const REFRESH_PREFIX = "ysr1_";
const ACCESS = /^ys1\.([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.(\d{1,12})\.([A-Za-z0-9_-]{43})$/;

const keyOf = (signingSecret: string) => hmacSha256(signingSecret, "staff-access-token");

export function createStaffAccess(deviceId: string, signingSecret: string, now: Date): { token: string; expiresAt: Date } {
  const expires = Math.floor(now.getTime() / 1000) + ACCESS_TTL_SECONDS;
  const payload = `ys1.${deviceId.toLowerCase()}.${expires}`;
  return { token: `${payload}.${hmacSha256(keyOf(signingSecret), `staff:${payload}`)}`, expiresAt: new Date(expires * 1000) };
}

export function readStaffAccess(token: string | null | undefined, signingSecret: string, now: Date): string | null {
  const match = ACCESS.exec((token ?? "").trim());
  if (!match) return null;
  const [, deviceId, expires, signature] = match as unknown as [string, string, string, string];
  if (!safeEqual(signature, hmacSha256(keyOf(signingSecret), `staff:ys1.${deviceId}.${expires}`))) return null;
  return Number(expires) * 1000 > now.getTime() ? deviceId : null;
}

/**
 * An attachment's link for the phone's browser, which has no session: for one
 * attachment, one device and 5 minutes. The device, its person and the
 * mailbox are still checked when it's opened.
 */
const FILE_TTL_SECONDS = 5 * 60;
const FILE = /^yf1\.([0-9a-f-]{36})\.([0-9a-f-]{36})\.([A-Za-z0-9_-]{1,60})\.(\d{1,12})\.([A-Za-z0-9_-]{43})$/;
const fileKey = (signingSecret: string) => hmacSha256(signingSecret, "staff-file-link");

export function createFileToken(deviceId: string, messageId: string, part: string, signingSecret: string, now: Date): string {
  const payload = `yf1.${deviceId}.${messageId}.${Buffer.from(part).toString("base64url")}.${Math.floor(now.getTime() / 1000) + FILE_TTL_SECONDS}`;
  return `${payload}.${hmacSha256(fileKey(signingSecret), payload)}`;
}

export function readFileToken(token: string | null, signingSecret: string, now: Date): { deviceId: string; messageId: string; part: string } | null {
  const match = FILE.exec(token ?? "");
  if (!match) return null;
  const [, deviceId, messageId, part, expires, signature] = match as unknown as [string, string, string, string, string, string];
  if (!safeEqual(signature, hmacSha256(fileKey(signingSecret), `yf1.${deviceId}.${messageId}.${part}.${expires}`)) || Number(expires) * 1000 <= now.getTime()) return null;
  return { deviceId, messageId, part: Buffer.from(part, "base64url").toString() };
}

export function staffRefreshHash(token: unknown): string | null {
  return typeof token === "string" && token.startsWith(REFRESH_PREFIX) && token.length <= 100 ? sha256Hex(token) : null;
}

export function newStaffRefresh(now: Date): { token: string; hash: string; expiresAt: Date } {
  const token = `${REFRESH_PREFIX}${randomToken(32)}`;
  return { token, hash: sha256Hex(token), expiresAt: new Date(now.getTime() + REFRESH_TTL_DAYS * 86_400_000) };
}
