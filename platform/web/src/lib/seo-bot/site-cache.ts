import "server-only";
import { COMPANY } from "../company";
import { getStore } from "../data";
import type { DataStore } from "../data/store";
import { defaultSeoSiteSettings, settingsFromRows, type SeoSiteSettings } from "./site-settings";

/**
 * 280 Admin › SEO › Settings as the public website reads them: all the
 * sections in one query, kept a minute per server instance. A slow or
 * missing database never holds a page: after a short wait the page uses the
 * last copy, or the defaults (the site as it was before these settings), and
 * the read finishes for the next page.
 */

const CACHE_MS = 60_000;
/** How long a page waits for the settings before using the last copy or the defaults. */
export const SETTINGS_WAIT_MS = 250;

let cache: { at: number; settings: SeoSiteSettings } | null = null;
let loading: Promise<SeoSiteSettings> | null = null;

/** The code's own defaults the settings compare with (the profiles a saved list replaces). */
export const SETTING_DEFAULTS = { profiles: COMPANY.profiles };

/** After a save: this instance reads the settings again on its next page. */
export function clearSeoSiteSettingsCache(): void {
  cache = null;
  loading = null;
}

/** The saved settings, read now (for the admin and the bot, which need what was saved a moment ago). */
export async function readSeoSiteSettings(store: DataStore): Promise<SeoSiteSettings> {
  return settingsFromRows(await store.listSeoSettings(), SETTING_DEFAULTS);
}

function load(store: () => Promise<DataStore>, now: number): Promise<SeoSiteSettings> {
  loading ??= (async () => {
    try {
      const settings = await readSeoSiteSettings(await store());
      cache = { at: now, settings };
      return settings;
    } finally {
      loading = null;
    }
  })();
  return loading;
}

/** The settings for a public page: from the cache, the database, the last copy, or the defaults. Never throws. */
export async function seoSiteSettings(options: { store?: () => Promise<DataStore>; now?: number; waitMs?: number } = {}): Promise<SeoSiteSettings> {
  const now = options.now ?? Date.now();
  if (cache && now - cache.at < CACHE_MS) return cache.settings;
  const fallback = cache?.settings ?? defaultSeoSiteSettings();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const read = load(options.store ?? getStore, now);
    read.catch(() => undefined);
    return (await Promise.race([read, new Promise<null>((resolve) => (timer = setTimeout(() => resolve(null), options.waitMs ?? SETTINGS_WAIT_MS)))])) ?? fallback;
  } catch {
    return fallback;
  } finally {
    clearTimeout(timer);
  }
}
