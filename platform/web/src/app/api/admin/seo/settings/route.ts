import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { seoSettingsFile } from "@/lib/seo-bot/settings-file";

/**
 * 280 GET /api/admin/seo/settings: every SEO setting as a JSON file (Admin ›
 * SEO › Settings › Export and import): the website's settings and the bot's
 * own, never Search Console's connection or anyone's own email choice.
 */
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  await requireAdmin("seo.manage");
  const file = await seoSettingsFile(await getStore(), new Date());
  return new Response(file.text, {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="${file.name}"`,
      "cache-control": "no-store",
    },
  });
}
