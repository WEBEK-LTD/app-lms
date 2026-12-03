import { appLabel } from "../app/label";
import type { ClientRow } from "../data/store";
import type { License } from "../data/types";

/**
 * The admin's search palette (Ctrl K): clients found by name, phone, email,
 * website, app name or part of a license key. Pure: the caller gives the
 * rows and how to read a key. A key is never given back, only its last 4.
 */

export const SEARCH_SCOPES = ["all", "name", "phone", "email", "site", "app", "key"] as const;
export type SearchScope = (typeof SEARCH_SCOPES)[number];
export type SearchField = Exclude<SearchScope, "all">;

export const FIELD_LABEL: Record<SearchField, string> = { name: "Name", phone: "Phone", email: "Email", site: "Website", app: "App", key: "License key" };

export function isSearchScope(value: unknown): value is SearchScope {
  return typeof value === "string" && (SEARCH_SCOPES as readonly string[]).includes(value);
}

/** A key fragment must be this long to be looked for: shorter ones would match nearly every key. */
export const KEY_FRAGMENT_MIN = 4;

export interface SearchHit {
  row: ClientRow;
  field: SearchField;
  /** What matched, as shown ("License key: YALL-…-7Q2K"). */
  matched: string;
  score: number;
}

function hostOf(url: string): string {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** A key as the palette shows it: its last 4 only. */
export function maskKey(last4: string): string {
  return `YALL-…-${last4}`;
}

const alnum = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");
const digits = (s: string) => s.replace(/\D/g, "");

function scoreText(text: string, q: string): number {
  const t = text.toLowerCase();
  if (t === q) return 3;
  if (t.startsWith(q) || t.split(/[\s@.\-/]+/).some((w) => w.startsWith(q))) return 2;
  return t.includes(q) ? 1 : 0;
}

/**
 * The rows matching `query` in `scope`, best first, at most `limit`.
 * `keyOf` reads an app's key (null when it can't be read); it is only
 * asked for when the query looks like part of a key.
 */
export function searchClients(rows: readonly ClientRow[], query: string, scope: SearchScope, keyOf: (license: License) => string | null, limit = 20): SearchHit[] {
  const q = query.trim().toLowerCase().slice(0, 100);
  if (!q) return [];
  const wants = (f: SearchField) => scope === "all" || scope === f;
  const qDigits = digits(q);
  const qKey = alnum(q);
  const hits: SearchHit[] = [];
  for (const row of rows) {
    let best: SearchHit | null = null;
    const offer = (field: SearchField, matched: string, score: number, weight: number) => {
      if (score <= 0) return;
      const total = score * 10 + weight;
      if (!best || total > best.score) best = { row, field, matched: `${FIELD_LABEL[field]}: ${matched}`, score: total };
    };
    if (wants("name")) offer("name", row.user.name, scoreText(row.user.name, q), 6);
    if (wants("email")) offer("email", row.user.email, scoreText(row.user.email, q), 5);
    if (wants("phone") && qDigits.length >= 3) {
      const phone = digits(row.client.whatsapp);
      offer("phone", row.client.whatsapp, phone === qDigits ? 3 : phone.includes(qDigits) ? 2 : 0, 4);
    }
    if (wants("site")) {
      const sites = new Set([row.client.siteUrl, ...row.apps.flatMap((e) => [e.app?.siteUrl ?? "", e.activation ? `https://${e.activation.siteUrl}` : ""])].filter(Boolean).map(hostOf));
      for (const site of sites) offer("site", site, scoreText(site, q), 3);
    }
    if (wants("app")) for (const e of row.apps) if (e.app?.appName) offer("app", appLabel(e.app), scoreText(appLabel(e.app), q), 2);
    if (wants("key") && qKey.length >= KEY_FRAGMENT_MIN) {
      for (const e of row.apps) {
        if (!e.license) continue;
        // The last 4 are stored as they are: no key needs reading for them.
        const fast = alnum(e.license.keyLast4) === qKey;
        const key = fast ? null : keyOf(e.license);
        if (fast || (key && alnum(key).includes(qKey))) offer("key", maskKey(e.license.keyLast4), fast || (key && alnum(key) === qKey) ? 3 : 2, 1);
      }
    }
    if (best) hits.push(best);
  }
  return hits.sort((a, b) => b.score - a.score || a.row.user.name.localeCompare(b.row.user.name)).slice(0, limit);
}
