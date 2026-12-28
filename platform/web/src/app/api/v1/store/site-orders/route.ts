import { storeAndLimit } from "@/lib/api";
import { json, readJson } from "@/lib/http";
import { pushNewSiteOrder } from "@/lib/owner/push";
import { pushOwnerSafely } from "@/lib/owner/push-env";
import { RATE_LIMITS } from "@/lib/rate-limit";
import { receiveSiteOrders } from "@/lib/site-orders/receive";

/** 272 POST /api/v1/store/site-orders (docs/api/platform.yaml: sendSiteOrders) */
export async function POST(request: Request): Promise<Response> {
  const { store, limited } = await storeAndLimit(request, RATE_LIMITS.siteOrdersIp);
  if (limited) return limited;
  // 50 orders of 50 lines each; 306 with their products (the plugin sends some 700 KB at a time, or one order alone).
  const result = await receiveSiteOrders(store, await readJson(request, 4 * 1_048_576), {
    now: new Date(),
    notify: (app, order) => pushOwnerSafely((deps) => pushNewSiteOrder(deps, app, order), store),
  });
  return json(result.body, result.status);
}
