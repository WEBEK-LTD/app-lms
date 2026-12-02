import { limitByIp, pluginDownloadUrl, toResponse } from "@/lib/api";
import { getStore } from "@/lib/data";
import { errorResponse } from "@/lib/http";
import { yallaThemeDownload } from "@/lib/license/service";
import { RATE_LIMITS } from "@/lib/rate-limit";

/** The link it leads to is short-lived: the site downloads at once. */
const DOWNLOAD_TTL_SECONDS = 10 * 60;

/**
 * 238 GET /api/v1/theme/yalla/download (docs/api/platform.yaml: downloadYallaTheme):
 * the newest Yalla theme, for a site whose code has the theme (license_key,
 * site_url): 302 to a signed, expiring link to the zip. 403 for a code
 * without the theme on this site (the same answer as an unknown code).
 */
export async function GET(request: Request): Promise<Response> {
  const store = await getStore();
  const limited = await limitByIp(store, request, RATE_LIMITS.yallaCodeIp);
  if (limited) return limited;
  const answer = await yallaThemeDownload(store, new URL(request.url).searchParams, new Date());
  if (answer.status !== 200) return toResponse(answer);
  if (!answer.body) return errorResponse(404, "not_found", "No Yalla theme release is published yet.");
  return new Response(null, { status: 302, headers: { location: pluginDownloadUrl(answer.body, DOWNLOAD_TTL_SECONDS), "cache-control": "private, no-store" } });
}
