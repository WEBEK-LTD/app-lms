import { limitByIp, pluginDownloadUrl, toResponse } from "@/lib/api";
import { getStore } from "@/lib/data";
import { noContent } from "@/lib/http";
import { yallaExamsUpdate } from "@/lib/license/service";
import { RATE_LIMITS } from "@/lib/rate-limit";

/** Download links in update answers stay valid long enough for WordPress's update cycle. */
const DOWNLOAD_TTL_SECONDS = 24 * 60 * 60;

/**
 * 251 GET /api/v1/plugin/yalla-exams/info (docs/api/platform.yaml: getYallaExamsUpdate):
 * Yalla Exams' update check, as /plugin/yalla-lms/info answers Yalla LMS,
 * for a site with an active Yalla Exams code. A rate-limited caller gets
 * 204, which the WordPress updater already handles.
 */
export async function GET(request: Request): Promise<Response> {
  const store = await getStore();
  if (await limitByIp(store, request, RATE_LIMITS.updateIp)) return noContent();
  return toResponse(await yallaExamsUpdate(store, new URL(request.url).searchParams, new Date(), (release) => pluginDownloadUrl(release, DOWNLOAD_TTL_SECONDS)));
}
