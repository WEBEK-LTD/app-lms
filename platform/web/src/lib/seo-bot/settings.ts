import type { DataStore } from "../data/store";
import { clearPlatformSettingsCache, platformSetting } from "../settings/platform";
import { defaultCompetitors } from "./fetcher";
import { DEFAULT_SPEED_PAGES } from "./speed";
import type { SeoBotSetting, SeoGscSetting } from "./types";

/** 269 Admin › SEO's settings (platform settings `seoBot` and `seoGsc`), read fresh: the admin and the bot need what was saved a moment ago. */

export const DEFAULT_MAX_CHANGES = 30;
export const DEFAULT_PAGE_BUDGET = 12;
export const MAX_PAGE_BUDGET = 30;
export const MAX_COMPETITORS = 15;
/** 277 Our own pages read for the links check a run: every page of the sitemap (about 600 with the three languages). */
export const DEFAULT_LINK_PAGES = 1000;
export const MAX_LINK_PAGES = 2000;

export function defaultSeoBotSetting(): SeoBotSetting {
  return {
    paused: false,
    competitors: defaultCompetitors(),
    suggestions: false,
    maxChanges: DEFAULT_MAX_CHANGES,
    pageBudget: DEFAULT_PAGE_BUDGET,
    linkPages: DEFAULT_LINK_PAGES,
    speedPages: DEFAULT_SPEED_PAGES,
    weeklyEmail: true,
    reportOptOut: [],
  };
}

export async function seoBotSetting(store: DataStore): Promise<SeoBotSetting> {
  const saved = await platformSetting(store, "seoBot", { fresh: true });
  return { ...defaultSeoBotSetting(), ...(saved?.value ?? {}) };
}

export async function saveSeoBotSetting(store: DataStore, value: SeoBotSetting, by: string, now: Date): Promise<void> {
  await store.setPlatformSetting("seoBot", value, by, now);
  clearPlatformSettingsCache();
}

export async function gscSetting(store: DataStore): Promise<SeoGscSetting | null> {
  return (await platformSetting(store, "seoGsc", { fresh: true }))?.value ?? null;
}

export async function saveGscSetting(store: DataStore, value: SeoGscSetting | null, by: string, now: Date): Promise<void> {
  await store.setPlatformSetting("seoGsc", value, by, now);
  clearPlatformSettingsCache();
}
