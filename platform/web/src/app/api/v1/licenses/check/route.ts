import { storeAndLimit, toResponse } from "@/lib/api";
import { readJson } from "@/lib/http";
import { checkLicense, parseSiteInfo, YALLA_LMS_PRODUCT, yallaLmsLicense } from "@/lib/license/service";
import { RATE_LIMITS } from "@/lib/rate-limit";

/** POST /api/v1/licenses/check (docs/api/platform.yaml: checkLicense) */
export async function POST(request: Request): Promise<Response> {
  const { store, limited } = await storeAndLimit(request, RATE_LIMITS.licenseIp);
  if (limited) return limited;
  const parsed = parseSiteInfo(await readJson(request));
  if (!parsed.ok) return toResponse(parsed.result);
  // 237 Yalla LMS: the same license, answered for its plugin.
  if (parsed.value.product === YALLA_LMS_PRODUCT) return toResponse(await yallaLmsLicense(store, parsed.value, new Date(), "check"));
  return toResponse(await checkLicense(store, parsed.value, new Date()));
}
