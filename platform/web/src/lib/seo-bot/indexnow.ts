import { randomBytes } from "node:crypto";
import type { DataStore } from "../data/store";
import { INDEXNOW_KEY, INDEXNOW_LOG, settingsFromRows, type IndexNowLogEntry, type SeoIndexNowSetting } from "./site-settings";

/**
 * 280 IndexNow: Bing, Yandex and the other engines that read it are told at
 * once when a page of ours changes, instead of waiting for their next crawl.
 * Off until switched on in Admin › SEO › Settings; its key is served at
 * /<key>.txt (next.config.ts sends that address to app/api/indexnow/[key]).
 * A submit is always background work, after the answer has gone: it never
 * holds a request, and a failure is only logged.
 */

export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
/** At most this many addresses a submit (IndexNow takes 10,000). */
export const INDEXNOW_MAX_URLS = 1000;
const LOG_KEEP = 20;
const TIMEOUT_MS = 8000;

export function newIndexNowKey(): string {
  return randomBytes(16).toString("hex");
}

/** Whether the site's address is one IndexNow can check: a public https one. */
export function indexNowReachable(base: string): boolean {
  try {
    const u = new URL(base);
    return u.protocol === "https:" && !/^(localhost|127\.|10\.|192\.168\.)|\.local$|\.localhost$/i.test(u.hostname);
  } catch {
    return false;
  }
}

/** The key file's text when `key` (from /<key>.txt) is the site's switched-on key; null otherwise. */
export function indexNowKeyText(setting: SeoIndexNowSetting, key: string): string | null {
  const asked = key.toLowerCase();
  return setting.enabled && setting.key && INDEXNOW_KEY.test(asked) && asked === setting.key ? setting.key : null;
}

/** The request IndexNow reads: our host, the key and where it is, and the changed addresses (ours only, once each). */
export function indexNowBody(base: string, key: string, urls: readonly string[]): { host: string; key: string; keyLocation: string; urlList: string[] } {
  const origin = new URL(base).origin;
  const urlList = [...new Set(urls.map((u) => (u.startsWith("/") ? `${origin}${u === "/" ? "" : u}` : u)).filter((u) => u === origin || u.startsWith(`${origin}/`)))].slice(0, INDEXNOW_MAX_URLS);
  return { host: new URL(base).host, key, keyLocation: `${origin}/${key}.txt`, urlList };
}

async function addLog(store: DataStore, entry: IndexNowLogEntry, now: Date): Promise<void> {
  const rows = await store.listSeoSettings();
  const row = rows.find((r) => r.section === INDEXNOW_LOG);
  const log = Array.isArray(row?.value) ? (row.value as IndexNowLogEntry[]) : [];
  await store.saveSeoSetting({ section: INDEXNOW_LOG, value: [entry, ...log].slice(0, LOG_KEEP), previous: null, updatedAt: now, updatedBy: entry.by });
}

/** IndexNow's last submits, newest first. */
export async function indexNowLog(store: DataStore): Promise<IndexNowLogEntry[]> {
  const row = (await store.listSeoSettings()).find((r) => r.section === INDEXNOW_LOG);
  return Array.isArray(row?.value) ? (row.value as IndexNowLogEntry[]) : [];
}

/**
 * Tells IndexNow about changed addresses (paths of the site, or full
 * addresses of it), when it is switched on and the site has a public https
 * address. Logged (the last 20). Null when nothing was sent.
 */
export async function submitIndexNow(
  deps: { store: DataStore; base: string; fetch?: typeof fetch; now?: () => Date },
  urls: readonly string[],
  by: string,
): Promise<IndexNowLogEntry | null> {
  if (!urls.length || !indexNowReachable(deps.base)) return null;
  const setting = settingsFromRows(await deps.store.listSeoSettings()).indexnow;
  if (!setting.enabled || !setting.key) return null;
  const body = indexNowBody(deps.base, setting.key, urls);
  if (!body.urlList.length) return null;
  const now = deps.now ?? (() => new Date());
  let entry: IndexNowLogEntry;
  try {
    const response = await (deps.fetch ?? fetch)(INDEXNOW_ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    await response.body?.cancel().catch(() => undefined);
    // 200 and 202 are taken; 403 is a key IndexNow couldn't read, 422 an address not ours.
    const ok = response.status === 200 || response.status === 202;
    entry = { at: now().toISOString(), urls: body.urlList.length, status: response.status, error: ok ? null : `IndexNow answered ${response.status}`, by };
  } catch (error) {
    entry = { at: now().toISOString(), urls: body.urlList.length, status: 0, error: (error instanceof Error ? error.message : String(error)).slice(0, 200), by };
  }
  await addLog(deps.store, entry, now()).catch(() => undefined);
  return entry;
}
