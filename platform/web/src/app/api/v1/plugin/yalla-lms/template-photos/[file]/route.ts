import { limitByIp, toResponse } from "@/lib/api";
import { getStore } from "@/lib/data";
import { errorResponse, noContent } from "@/lib/http";
import { yallaLmsTemplatePhotosAccess } from "@/lib/license/service";
import { templatePhotosSlug, templatePhotosZip } from "@/lib/license/template-photos";
import { RATE_LIMITS } from "@/lib/rate-limit";

/**
 * GET /api/v1/plugin/yalla-lms/template-photos/{slug}.zip (docs/api/platform.yaml:
 * getYallaLmsTemplatePhotos): a Yalla LMS starter template's photos, for a site
 * with an active Yalla LMS code (license_key and site_url, as /plugin/yalla-lms/info
 * takes them). The plugin checks the zip against the sha256 it ships
 * (lms-plugin/includes/demo/templates/photos-manifest.php).
 */
export async function GET(request: Request, { params }: { params: Promise<{ file: string }> }): Promise<Response> {
  const { file } = await params;
  const slug = templatePhotosSlug(file);
  if (!slug) return errorResponse(404, "not_found", "There is no such template.");
  const store = await getStore();
  if (await limitByIp(store, request, RATE_LIMITS.updateIp)) return noContent();
  const access = await yallaLmsTemplatePhotosAccess(store, new URL(request.url).searchParams, new Date());
  if (access.status !== 200) return toResponse(access);
  const zip = await templatePhotosZip(slug);
  if (!zip) return errorResponse(404, "not_found", "There is no such template.");
  return new Response(new Uint8Array(zip.data), {
    headers: {
      "content-type": "application/zip",
      "content-length": String(zip.data.length),
      "content-disposition": `attachment; filename="${zip.entry.file}"`,
      "x-content-sha256": zip.entry.sha256,
      "cache-control": "private, no-store",
    },
  });
}
