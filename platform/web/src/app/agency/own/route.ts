import { NextResponse } from "next/server";
import { agencyRunBy } from "@/lib/agencies/access";
import { chooseBusiness, getCurrentUser } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { appUrl } from "@/lib/env";

/**
 * 92.3 "Your own apps" in the agency's dashboard: the agency's own account in
 * the regular dashboard, even when the last account opened was a client's.
 * It only chooses among the person's own businesses, so a link from
 * anywhere can do no more than that.
 */
export async function GET(): Promise<Response> {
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
