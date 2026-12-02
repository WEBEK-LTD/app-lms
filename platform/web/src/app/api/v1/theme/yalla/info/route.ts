import { limitByIp, pluginDownloadUrl, toResponse } from "@/lib/api";
import { getStore } from "@/lib/data";
import { noContent } from "@/lib/http";
import { yallaThemeUpdate } from "@/lib/license/service";
import { RATE_LIMITS } from "@/lib/rate-limit";

/** Download links in update answers stay valid long enough for WordPress's update cycle. */
const DOWNLOAD_TTL_SECONDS = 24 * 60 * 60;

/**
 * 238 GET /api/v1/theme/yalla/info (docs/api/platform.yaml: getYallaThemeUpdate):
 * the Yalla theme's update check, the same answer as /plugin/yalla-lms/info
 * gives Yalla LMS, for a site whose code has the theme (license_key, site_url,
 * version). A rate-limited caller gets 204, which WordPress already handles.
 */
export async function GET(request: Request): Promise<Response> {
  const store = await getStore();
  if (await limitByIp(store, request, RATE_LIMITS.yallaCodeIp)) return noContent();
  return toResponse(await yallaThemeUpdate(store, new URL(request.url).searchParams, new Date(), (release) => pluginDownloadUrl(release, DOWNLOAD_TTL_SECONDS)));
}
