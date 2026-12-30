import { NextResponse } from "next/server";
import { agencyRunBy } from "@/lib/agencies/access";
import { chooseBusiness, getCurrentUser } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { appUrl } from "@/lib/env";
import { isPrefetch, nothingAhead } from "@/lib/prefetch";

/**
 * 92.3 "Your own apps" in the agency's dashboard: the agency's own account in
 * the regular dashboard, even when the last account opened was a client's.
 * It only chooses among the person's own businesses, so a link from
 * anywhere can do no more than that. 317.9 Only a click does: the panel open
 * in one tab read this link ahead, and a client's dashboard open in another
 * went back to the agency's own account by itself.
 */
export async function GET(request: Request): Promise<Response> {
  if (isPrefetch(request)) return nothingAhead();
  const user = await getCurrentUser();
  const target = new URL(user ? "/dashboard" : "/sign-in", appUrl());
  if (user) {
    const run = await agencyRunBy(await getStore(), user);
    if (run) await chooseBusiness(run.business.client.id);
  }
  const response = NextResponse.redirect(target, 303);
  response.headers.set("cache-control", "no-store");
  return response;
}
