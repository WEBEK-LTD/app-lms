import { limitByIp, pluginDownloadUrl, toResponse } from "@/lib/api";
import { getStore } from "@/lib/data";
import { errorResponse, noContent } from "@/lib/http";
import { yallaTemplateUpdate } from "@/lib/license/service";
import { RATE_LIMITS } from "@/lib/rate-limit";
import { templateOfSlug } from "@/lib/yalla/templates";

/** Download links in update answers stay valid long enough for WordPress's update cycle. */
const DOWNLOAD_TTL_SECONDS = 24 * 60 * 60;

/**
 * 321 GET /api/v1/theme/{slug}/info (docs/api/platform.yaml: getYallaTemplateUpdate):
 * a template's update check (lib/yalla/templates.ts), as /theme/yalla/info
 * answers the Yalla theme, for a site whose code has that template; 404 for
 * a name that isn't one. A rate-limited caller gets 204, which WordPress's updater already handles.
 */
export async function GET(request: Request, { params }: RouteContext<"/api/v1/theme/[slug]/info">): Promise<Response> {
  const store = await getStore();
  if (await limitByIp(store, request, RATE_LIMITS.updateIp)) return noContent();
  const template = templateOfSlug((await params).slug);
  if (!template) return errorResponse(404, "not_found", "There is no theme of this name.");
  return toResponse(await yallaTemplateUpdate(store, template, new URL(request.url).searchParams, new Date(), (release) => pluginDownloadUrl(release, DOWNLOAD_TTL_SECONDS)));
}
