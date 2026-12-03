import { storeAndLimit, toResponse } from "@/lib/api";
import { sendTemplate } from "@/lib/email/send";
import { appUrl } from "@/lib/env";
import { siteRestBaseFinder } from "@/lib/app/api-check";
import { readJson } from "@/lib/http";
import { activateLicense, parseSiteInfo, yallaLicense } from "@/lib/license/service";
import { RATE_LIMITS } from "@/lib/rate-limit";

/** POST /api/v1/licenses/activate (docs/api/platform.yaml: activateLicense) */
export async function POST(request: Request): Promise<Response> {
  const { store, limited } = await storeAndLimit(request, RATE_LIMITS.licenseIp);
  if (limited) return limited;
  const parsed = parseSiteInfo(await readJson(request));
  if (!parsed.ok) return toResponse(parsed.result);
  // 237 Yalla LMS and 238 the Yalla theme: an app's code (its license) or an account's own code.
  if (parsed.value.product) return toResponse(await yallaLicense(store, parsed.value, new Date(), "activate"));
  // 19 An app waiting for the WordPress site our team set up moves to it, and its owner is emailed.
  return toResponse(await activateLicense(store, parsed.value, new Date(), { mail: sendTemplate, baseUrl: appUrl(), findRestBase: siteRestBaseFinder }));
}
