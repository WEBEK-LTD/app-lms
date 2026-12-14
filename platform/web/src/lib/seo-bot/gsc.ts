import type { Lang } from "@/i18n/config";
import { LANGS } from "@/i18n/config";
import type { SeoGscRow } from "./types";

/**
 * 269 Google Search Console, read-only: the queries people searched for that
 * showed our pages, with clicks, impressions, CTR and position, for the last
 * 28 days. The team connects it once from Admin › SEO › Settings with a
 * Google sign-in (OAuth, scope webmasters.readonly, offline access); the
 * refresh token is stored encrypted. No service account key.
 *
 * Needs SEARCH_CONSOLE_CLIENT_SECRET with SEARCH_CONSOLE_CLIENT_ID (a Google
 * OAuth client of type "Web application"; COMMUNITY_GOOGLE_WEB_CLIENT_ID is
 * used as the ID when that client is the same one), and the redirect
 * address `<APP_URL>/api/admin/seo/google/callback` on that client. Unset:
 * Admin › SEO says Search Console isn't set up, and the bot works without it.
 */

export const GSC_SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const REVOKE_URL = "https://oauth2.googleapis.com/revoke";
const API = "https://www.googleapis.com/webmasters/v3";
const TIMEOUT_MS = 8000;

export type Fetch = (url: string, init?: RequestInit) => Promise<Response>;

export function gscClient(env: Record<string, string | undefined> = process.env): { id: string; secret: string } | null {
  const id = (env.SEARCH_CONSOLE_CLIENT_ID ?? env.COMMUNITY_GOOGLE_WEB_CLIENT_ID)?.trim();
  const secret = env.SEARCH_CONSOLE_CLIENT_SECRET?.trim();
  return id && secret ? { id, secret } : null;
}

export function gscRedirectUri(appUrl: string): string {
  return `${appUrl.replace(/\/+$/, "")}/api/admin/seo/google/callback`;
}

/** Google's sign-in page: read-only Search Console, offline (a refresh token), the consent screen every time so a token always comes. */
export function gscAuthUrl(client: { id: string }, redirectUri: string, state: string): string {
  const q = new URLSearchParams({
    client_id: client.id,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: GSC_SCOPE,
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "false",
    state,
  });
  return `${AUTH_URL}?${q}`;
}

async function postForm(fetcher: Fetch, url: string, form: Record<string, string>): Promise<Record<string, unknown>> {
  const response = await fetcher(url, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(form).toString(),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) throw new Error(`Google answered ${response.status}${typeof data.error === "string" ? ` (${data.error})` : ""}`);
  return data;
}

/** The sign-in's code for a refresh token (and an access token for the first calls). */
export async function exchangeCode(client: { id: string; secret: string }, redirectUri: string, code: string, fetcher: Fetch = fetch): Promise<{ refreshToken: string; accessToken: string }> {
  const data = await postForm(fetcher, TOKEN_URL, { code, client_id: client.id, client_secret: client.secret, redirect_uri: redirectUri, grant_type: "authorization_code" });
  if (typeof data.refresh_token !== "string" || typeof data.access_token !== "string") throw new Error("Google sent no refresh token. Remove Yallapp's access in your Google account and connect again.");
  if (typeof data.scope === "string" && !data.scope.split(" ").includes(GSC_SCOPE)) throw new Error("Search Console access wasn't granted.");
  return { refreshToken: data.refresh_token, accessToken: data.access_token };
}

/** A fresh access token from the refresh token. */
export async function accessToken(client: { id: string; secret: string }, refreshToken: string, fetcher: Fetch = fetch): Promise<string> {
  const data = await postForm(fetcher, TOKEN_URL, { refresh_token: refreshToken, client_id: client.id, client_secret: client.secret, grant_type: "refresh_token" });
  if (typeof data.access_token !== "string") throw new Error("Google sent no access token.");
  return data.access_token;
}

/** Ends Yallapp's access (best effort: disconnecting goes on whatever Google answers). */
export async function revokeToken(token: string, fetcher: Fetch = fetch): Promise<void> {
  try {
    await fetcher(REVOKE_URL, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ token }).toString(), signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch {
    // Google's answer doesn't matter here.
  }
}

/** The Search Console properties the signed-in Google account can read. */
export async function listProperties(token: string, fetcher: Fetch = fetch): Promise<string[]> {
  const response = await fetcher(`${API}/sites`, { headers: { authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`Search Console answered ${response.status}`);
  const data = (await response.json()) as { siteEntry?: { siteUrl?: unknown; permissionLevel?: unknown }[] };
  return (data.siteEntry ?? []).filter((s) => s.permissionLevel !== "siteUnverifiedUser").flatMap((s) => (typeof s.siteUrl === "string" ? [s.siteUrl] : []));
}

/** The property for our site: its domain property first, else the address with or without www. */
export function pickProperty(properties: readonly string[], base: string): string | null {
  let host: string;
  try {
    host = new URL(base).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
  return (
    properties.find((p) => p === `sc-domain:${host}`) ??
    properties.find((p) => {
      try {
        return new URL(p).hostname.replace(/^www\./, "") === host;
      } catch {
        return false;
      }
    }) ??
    null
  );
}

/** Our page an address of the site is, in its language: `/ar/pricing` is /pricing in Arabic. Null for another site's. */
export function pageOfUrl(url: string, base: string): { path: string; lang: Lang } | null {
  let u: URL;
  let b: URL;
  try {
    u = new URL(url);
    b = new URL(base);
  } catch {
    return null;
  }
  if (u.hostname.replace(/^www\./, "") !== b.hostname.replace(/^www\./, "")) return null;
  const path = u.pathname.replace(/\/+$/, "") || "/";
  const first = path.split("/")[1] ?? "";
  if ((LANGS as readonly string[]).includes(first) && first !== "en") return { lang: first as Lang, path: path.slice(first.length + 1) || "/" };
  return { lang: "en", path };
}

/** The last 28 days' queries by page (at most `limit` rows, the most seen first). */
export async function searchAnalytics(token: string, property: string, base: string, now: Date, fetcher: Fetch = fetch, limit = 1000): Promise<SeoGscRow[]> {
  const day = (d: Date) => d.toISOString().slice(0, 10);
  // Search Console's data is about two days behind.
  const end = new Date(now.getTime() - 2 * 86_400_000);
  const start = new Date(end.getTime() - 27 * 86_400_000);
  const response = await fetcher(`${API}/sites/${encodeURIComponent(property)}/searchAnalytics/query`, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({ startDate: day(start), endDate: day(end), dimensions: ["query", "page"], rowLimit: limit, dataState: "final" }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Search Console answered ${response.status}`);
  const data = (await response.json()) as { rows?: { keys?: unknown[]; clicks?: unknown; impressions?: unknown; ctr?: unknown; position?: unknown }[] };
  const rows: SeoGscRow[] = [];
  for (const row of data.rows ?? []) {
    const [query, page] = row.keys ?? [];
    if (typeof query !== "string" || typeof page !== "string") continue;
    const where = pageOfUrl(page, base);
    if (!where) continue;
    rows.push({
      query: query.slice(0, 120),
      path: where.path,
      lang: where.lang,
      clicks: Number(row.clicks) || 0,
      impressions: Number(row.impressions) || 0,
      ctr: Number(row.ctr) || 0,
      position: Math.round((Number(row.position) || 0) * 10) / 10,
    });
  }
  return rows.sort((a, b) => b.impressions - a.impressions || b.clicks - a.clicks);
}
