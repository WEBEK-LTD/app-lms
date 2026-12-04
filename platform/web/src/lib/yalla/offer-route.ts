import "server-only";
import { limitByIp } from "../api";
import { displayCurrencyFor } from "../billing/prices";
import { getStore } from "../data";
import { appUrl } from "../env";
import { json } from "../http";
import { yallaClientOfCode } from "../license/service";
import { RATE_LIMITS } from "../rate-limit";
import { yallappBilling } from "../settings/platform";
import { accountYalla } from "./access";
import { yallaCatalog } from "./catalog";
import { yallaOffer, yallaOfferBody } from "./offer";

/**
 * 238 GET /api/v1/plugin/yalla-lms/offer (251 and /plugin/yalla-exams/offer,
 * the same answer): the items on sale with their prices, for the plugins
 * and the theme to show what can be bought. With a `license_key` (a `YLMS-`
 * code), what the account owns or its plan includes, and each item's
 * discount by the plan's rule; nothing else about the account. An unknown
 * code gets the list prices, as without one.
 */
export async function yallaOfferResponse(request: Request): Promise<Response> {
  const store = await getStore();
  const limited = await limitByIp(store, request, RATE_LIMITS.yallaCodeIp);
  if (limited) return limited;
  const code = new URL(request.url).searchParams.get("license_key")?.trim() ?? "";
  const now = new Date();
  const client = code ? await yallaClientOfCode(store, code) : null;
  const [account, catalog, billing] = await Promise.all([client ? accountYalla(store, client, now) : null, yallaCatalog(store), yallappBilling(store)]);
  const offer = yallaOffer(account, catalog.prices, displayCurrencyFor(client?.country ?? null), billing.egpPerUsd, { items: catalog.items, billing: catalog.billing, bundle: catalog.bundle });
  const base = appUrl().replace(/\/+$/, "");
  return json(yallaOfferBody(offer, (item) => `${base}/dashboard/yalla?buy=${item}`), 200, { "cache-control": "private, no-store" });
}
