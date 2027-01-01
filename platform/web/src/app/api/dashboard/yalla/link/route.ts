import { NextResponse } from "next/server";
import { contextCan, getClientContext } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { appUrl, signingSecret } from "@/lib/env";
import { hitRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { accountYalla } from "@/lib/yalla/access";
import { yallaCatalog } from "@/lib/yalla/catalog";
import { yallaDownloadUrl } from "@/lib/yalla/download";
import { YALLA_PAGE } from "@/lib/yalla/notify";
import { holdingOf, isYallaProduct } from "@/lib/yalla/types";

/**
 * 251 GET /api/dashboard/yalla/link?product=…: a Download button on
 * Dashboard › Plugins & themes. For whoever may open the page, when the
 * account has the product now: a 303 to its newest release, signed at this
 * moment for 5 minutes, for this account and this file (so a page left open
 * never hands out an old link, and no link is in the page).
 */
export async function GET(request: Request): Promise<Response> {
  const context = await getClientContext();
  if (!context) return NextResponse.redirect(new URL("/sign-in", appUrl()), 303);
  const back = (query: string) => NextResponse.redirect(new URL(`${YALLA_PAGE}${query}`, appUrl()), 303);
  if (!contextCan(context, "billing") || context.client.status === "suspended") return back("?download=failed");
  const product = new URL(request.url).searchParams.get("product");
  if (!isYallaProduct(product)) return back("");
  const store = await getStore();
  const now = new Date();
  const [account, catalog] = await Promise.all([accountYalla(store, context.client, now), yallaCatalog(store)]);
  const release = catalog.latest[product];
  if (!release || (!holdingOf(account.owned, product) && !holdingOf(account.included, product))) return back("?download=failed");
  const actor = context.staff ?? context.member ?? context.user;
  if (!(await hitRateLimit(store, RATE_LIMITS.yallaDownloadUser, actor.id, now)).allowed) return back("?download=limit");
  return new Response(null, { status: 303, headers: { location: yallaDownloadUrl(appUrl(), context.client.id, release.id, signingSecret(), now), "cache-control": "no-store" } });
}
