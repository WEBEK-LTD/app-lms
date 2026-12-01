import { limitByIp, toResponse } from "@/lib/api";
import { getStore } from "@/lib/data";
import { appUrl } from "@/lib/env";
import { errorResponse, noContent } from "@/lib/http";
import { yallaLmsTemplatePhotosAccess } from "@/lib/license/service";
import { templatePhotosEntry, templatePhotosSlug, templatePhotosUrl } from "@/lib/license/template-photos";
import { RATE_LIMITS } from "@/lib/rate-limit";

/**
 * GET /api/v1/plugin/yalla-lms/template-photos/{slug}.zip (docs/api/platform.yaml:
 * getYallaLmsTemplatePhotos): a Yalla LMS starter template's photos, for a site
 * with an active Yalla LMS code (license_key and site_url, as /plugin/yalla-lms/info
 * takes them). Answers 302 to the zip's static file (named by its sha256), which
 * the plugin follows and checks against the hash it ships
 * (lms-plugin/includes/demo/templates/photos-manifest.php).
 */
export async function GET(request: Request, { params }: { params: Promise<{ file: string }> }): Promise<Response> {
  const { file } = await params;
  const slug = templatePhotosSlug(file);
  const entry = slug ? templatePhotosEntry(slug) : null;
  if (!entry) return errorResponse(404, "not_found", "There is no such template.");
  const store = await getStore();
  if (await limitByIp(store, request, RATE_LIMITS.updateIp)) return noContent();
  const access = await yallaLmsTemplatePhotosAccess(store, new URL(request.url).searchParams, new Date());
  if (access.status !== 200) return toResponse(access);
  return new Response(null, {
    status: 302,
    headers: { location: templatePhotosUrl(entry, appUrl()), "x-content-sha256": entry.sha256, "cache-control": "private, no-store" },
  });
}
