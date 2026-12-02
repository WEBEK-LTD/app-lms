import { limitByIp } from "@/lib/api";
import { displayCurrencyFor } from "@/lib/billing/prices";
import { getStore } from "@/lib/data";
import { appUrl } from "@/lib/env";
import { json } from "@/lib/http";
import { yallaClientOfCode } from "@/lib/license/service";
import { RATE_LIMITS } from "@/lib/rate-limit";
import { platformSetting, yallappBilling } from "@/lib/settings/platform";
import { accountYalla } from "@/lib/yalla/access";
import { yallaOffer, yallaOfferBody } from "@/lib/yalla/offer";
import { yallaPricesOf } from "@/lib/yalla/prices";

/**
 * 238 GET /api/v1/plugin/yalla-lms/offer (docs/api/platform.yaml: getYallaOffer):
 * Yalla LMS, the theme and the bundle with their yearly prices, for the
 * plugin and the theme to show what can be bought. With a `license_key` (a
 * `YLMS-` code), the account's discount and what it owns or its plan
 * includes; nothing else about the account. An unknown code gets the list
 * prices, as without one.
 */
export async function GET(request: Request): Promise<Response> {
  const store = await getStore();
  const limited = await limitByIp(store, request, RATE_LIMITS.yallaCodeIp);
  if (limited) return limited;
  const code = new URL(request.url).searchParams.get("license_key")?.trim() ?? "";
  const now = new Date();
  const client = code ? await yallaClientOfCode(store, code) : null;
  const [account, prices, billing] = await Promise.all([client ? accountYalla(store, client, now) : null, platformSetting(store, "yallaProducts"), yallappBilling(store)]);
  const offer = yallaOffer(account, yallaPricesOf(prices?.value), displayCurrencyFor(client?.country ?? null), billing.egpPerUsd);
  const base = appUrl().replace(/\/+$/, "");
  return json(yallaOfferBody(offer, (item) => `${base}/dashboard/yalla?buy=${item}`), 200, { "cache-control": "private, no-store" });
}
