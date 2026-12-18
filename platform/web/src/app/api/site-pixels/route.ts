import { getStore } from "@/lib/data";
import { json } from "@/lib/http";
import { NO_PIXELS, publicPixels } from "@/lib/ads/pixels";
import { platformSetting } from "@/lib/settings/platform";

/**
 * 287 GET /api/site-pixels: the website's ad pixel IDs (admin Settings › Ads & pixels), which the
 * cookie banner and the pixels read (components/site-pixels.tsx). Public: every page that loads a
 * pixel shows its ID anyway. Cached for five minutes by browsers and the CDN; without the database
 * (a build, an outage) there are none, so no banner shows and nothing loads.
 */
// Read per request (the CDN caches it): built once, it would keep the IDs of the build's time.
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  try {
    const setting = await platformSetting(await getStore(), "adPixels");
    return json(publicPixels(setting?.value), 200, { "cache-control": "public, max-age=300, s-maxage=300, stale-while-revalidate=300", "x-robots-tag": "noindex" });
  } catch (error) {
    console.error("[site-pixels] the setting couldn't be read", error);
    return json(NO_PIXELS, 200, { "cache-control": "public, max-age=60" });
  }
}
