import { storeAndLimit, toResponse } from "@/lib/api";
import { siteRestBaseFinder } from "@/lib/app/api-check";
import { readJson } from "@/lib/http";
import { checkLicense, parseSiteInfo, yallaLicense } from "@/lib/license/service";
import { RATE_LIMITS } from "@/lib/rate-limit";

/** POST /api/v1/licenses/check (docs/api/platform.yaml: checkLicense) */
export async function POST(request: Request): Promise<Response> {
  const { store, limited } = await storeAndLimit(request, RATE_LIMITS.licenseIp);
  if (limited) return limited;
  const parsed = parseSiteInfo(await readJson(request));
  if (!parsed.ok) return toResponse(parsed.result);
  // 237 Yalla LMS and 238 the Yalla theme: an app's code (its license) or an account's own code.
  if (parsed.value.product) return toResponse(await yallaLicense(store, parsed.value, new Date(), "check"));
  return toResponse(await checkLicense(store, parsed.value, new Date(), siteRestBaseFinder));
}
