import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { seoBotSetting } from "@/lib/seo-bot/settings";
import { readSeoSiteSettings } from "@/lib/seo-bot/site-cache";
import { exportSettings } from "@/lib/seo-bot/site-settings";

/**
 * 280 GET /api/admin/seo/settings: every SEO setting as a JSON file (Admin ›
 * SEO › Settings › Export and import): the website's settings and the bot's
 * own, never Search Console's connection or anyone's own email choice.
 */
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  await requireAdmin("seo.manage");
  const store = await getStore();
  const now = new Date();
  const [settings, bot] = await Promise.all([readSeoSiteSettings(store), seoBotSetting(store)]);
  const body = exportSettings(
    settings,
    { maxChanges: bot.maxChanges, pageBudget: bot.pageBudget, linkPages: bot.linkPages, speedPages: bot.speedPages, suggestions: bot.suggestions, weeklyEmail: bot.weeklyEmail, competitors: bot.competitors },
    now,
  );
  return new Response(`${JSON.stringify(body, null, 2)}\n`, {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="yallapp-seo-settings-${now.toISOString().slice(0, 10)}.json"`,
      "cache-control": "no-store",
    },
  });
}
