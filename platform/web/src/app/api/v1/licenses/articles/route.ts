import { storeAndLimit } from "@/lib/api";
import { assetUrl } from "@/lib/assets";
import { appUrl } from "@/lib/env";
import { json, readJson } from "@/lib/http";
import { parseSiteArticlesRequest, siteArticles } from "@/lib/license/site-articles";
import { RATE_LIMITS } from "@/lib/rate-limit";

/** 242.9 POST /api/v1/licenses/articles (docs/api/platform.yaml: siteArticles) */
export async function POST(request: Request): Promise<Response> {
  const { store, limited } = await storeAndLimit(request, RATE_LIMITS.siteArticlesIp);
  if (limited) return limited;
  const parsed = parseSiteArticlesRequest(await readJson(request));
  if (!parsed.ok) return json(parsed.result.body, parsed.result.status);
  const result = await siteArticles(store, parsed.value, { baseUrl: appUrl(), assetUrl, now: new Date() });
  const retry = "retry_after_seconds" in result.body ? result.body.retry_after_seconds : undefined;
  return json(result.body, result.status, retry ? { "retry-after": String(retry) } : {});
}
