import { indexNowKeyText } from "@/lib/seo-bot/indexnow";
import { seoSiteSettings } from "@/lib/seo-bot/site-cache";

/**
 * 280 GET /<key>.txt (next.config.ts sends it here): IndexNow's key file,
 * the key as plain text, while IndexNow is switched on in Admin › SEO ›
 * Settings and the key is the site's; "not found" otherwise.
 */
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: RouteContext<"/api/indexnow/[key]">): Promise<Response> {
  const { key } = await params;
  const text = indexNowKeyText((await seoSiteSettings()).indexnow, key);
  if (!text) return new Response("Not found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
  return new Response(text, { status: 200, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=300" } });
}
