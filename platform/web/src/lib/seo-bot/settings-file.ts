import "server-only";
import type { DataStore } from "../data/store";
import { seoBotSetting } from "./settings";
import { readSeoSiteSettings } from "./site-cache";
import { exportSettings } from "./site-settings";

/** 280 Every SEO setting as a JSON file: the website's settings and the bot's own, never Search Console's connection or anyone's own email choice. */
export async function seoSettingsFile(store: DataStore, now: Date): Promise<{ name: string; text: string }> {
  const [settings, bot] = await Promise.all([readSeoSiteSettings(store), seoBotSetting(store)]);
  const body = exportSettings(
    settings,
    { maxChanges: bot.maxChanges, pageBudget: bot.pageBudget, linkPages: bot.linkPages, speedPages: bot.speedPages, suggestions: bot.suggestions, weeklyEmail: bot.weeklyEmail, competitors: bot.competitors },
    now,
  );
  return { name: `yallapp-seo-settings-${now.toISOString().slice(0, 10)}.json`, text: `${JSON.stringify(body, null, 2)}\n` };
}
