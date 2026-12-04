import { newId, randomToken, sha256Hex } from "../crypto/tokens";
import type { DataStore } from "../data/store";
import { normalizeSiteUrl } from "../license/site-url";
import { ensureYallaCode, revealYallaCode } from "./codes";
import { isYallaProduct, type YallaProduct } from "./types";

/**
 * 251 "Connect with my Yallapp account" for Yalla LMS and Yalla Exams: the
 * plugin opens /connect/yalla-lms (or /connect/yalla-exams) with its site,
 * its admin page to come back to and a state; the account's owner approves
 * it there; Yallapp sends the browser back with a one-time grant (10
 * minutes) that the plugin exchanges, once, for the account's code with
 * POST /licenses/claim. The code itself never goes through the browser.
 */

export const CONNECT_PRODUCTS = { "yalla-lms": "yalla_lms", "yalla-exams": "yalla_exams" } as const satisfies Record<string, YallaProduct>;
export type ConnectSlug = keyof typeof CONNECT_PRODUCTS;
export const GRANT_TTL_MS = 10 * 60 * 1000;

export function isConnectSlug(value: unknown): value is ConnectSlug {
  return value === "yalla-lms" || value === "yalla-exams";
}

export interface ConnectRequest {
  slug: ConnectSlug;
  product: YallaProduct;
  /** The site as the licence API keeps it (normalized). */
  siteUrl: string;
  /** The site's address as sent, for the page. */
  siteRaw: string;
  /** The plugin's admin page on that site. */
  returnUrl: string;
  state: string;
}

function hostOf(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (url.username || url.password) return null;
    return url.hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
}

/**
 * A connect page's request, checked: the site an http(s) address, the
 * page to go back to on the same site (never anywhere else, so the page
 * can't send a grant to another host), and a state of 8–64 letters.
 */
export function parseConnectRequest(slug: unknown, params: { site?: unknown; return?: unknown; state?: unknown }): ConnectRequest | null {
  if (!isConnectSlug(slug)) return null;
  const siteRaw = typeof params.site === "string" ? params.site.trim() : "";
  const returnUrl = typeof params.return === "string" ? params.return.trim() : "";
  const state = typeof params.state === "string" ? params.state : "";
  if (!siteRaw || siteRaw.length > 500 || !returnUrl || returnUrl.length > 1000 || !/^[A-Za-z0-9_-]{8,64}$/.test(state)) return null;
  const siteUrl = normalizeSiteUrl(siteRaw);
  const siteHost = hostOf(siteRaw);
  const backHost = hostOf(returnUrl);
  if (!siteUrl || !siteHost || !backHost || siteHost !== backHost) return null;
  return { slug, product: CONNECT_PRODUCTS[slug], siteUrl, siteRaw, returnUrl, state };
}

/** The connect page's own address, for coming back to it after signing in. */
export function connectPath(request: Pick<ConnectRequest, "slug" | "siteRaw" | "returnUrl" | "state">): string {
  return `/connect/${request.slug}?${new URLSearchParams({ site: request.siteRaw, return: request.returnUrl, state: request.state }).toString()}`;
}

/** Makes a one-time grant for the account and site; returns where to send the browser (the plugin's page, with the grant and the state). */
export async function approveConnect(store: DataStore, clientId: string, request: ConnectRequest, now: Date): Promise<string> {
  const token = randomToken(24);
  await store.createYallaGrant({ id: newId(), tokenHash: sha256Hex(token), clientId, product: request.product, siteUrl: request.siteUrl, expiresAt: new Date(now.getTime() + GRANT_TTL_MS), usedAt: null, createdAt: now });
  const back = new URL(request.returnUrl);
  back.searchParams.set("yallapp_grant", token);
  back.searchParams.set("state", request.state);
  return back.toString();
}

export type ClaimResult = { status: 200; body: { license_key: string; product: YallaProduct } } | { status: 400 | 403; body: { code: "invalid_request" | "license_not_for_site"; message: string } };

/**
 * POST /licenses/claim: a grant, once, for the product and site it was
 * given for, answers the account's own code (made now when the account has
 * none). Anything else (unknown, used, expired, another product or site)
 * answers the same 403.
 */
export async function claimYallaGrant(store: DataStore, body: unknown, now: Date, encryptionKey: Buffer): Promise<ClaimResult> {
  const input = body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : {};
  const grant = typeof input.grant === "string" ? input.grant.trim() : "";
  const siteUrl = typeof input.site_url === "string" ? normalizeSiteUrl(input.site_url) : null;
  if (!grant || grant.length > 200 || !isYallaProduct(input.product) || !siteUrl) {
    return { status: 400, body: { code: "invalid_request", message: "Send grant, product (yalla_lms or yalla_exams) and site_url." } };
  }
  const refused = { status: 403 as const, body: { code: "license_not_for_site" as const, message: "This connection expired or was used already. Connect again from the plugin." } };
  const taken = await store.takeYallaGrant(sha256Hex(grant), now);
  if (!taken || taken.product !== input.product || taken.siteUrl !== siteUrl) return refused;
  const code = await ensureYallaCode(store, taken.clientId, encryptionKey, now);
  if (code.status !== "active") return refused;
  return { status: 200, body: { license_key: revealYallaCode(code, encryptionKey), product: taken.product } };
}
