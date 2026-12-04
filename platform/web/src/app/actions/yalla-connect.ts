"use server";

import { redirect } from "next/navigation";
import { clientFor } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { hitRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { accountYalla } from "@/lib/yalla/access";
import { approveConnect, connectPath, parseConnectRequest } from "@/lib/yalla/connect";

/**
 * 251 "Connect this site" on /connect/yalla-lms or /connect/yalla-exams: the
 * account's owner (not a team member, not our team) approves a site for a
 * product the account has; the browser goes back to the plugin's page on
 * that site with a one-time grant. Everything is checked again here: the
 * request, the owner, the product and the rate limit.
 */
export async function approveConnectAction(formData: FormData): Promise<void> {
  const request = parseConnectRequest(formData.get("slug"), { site: formData.get("site"), return: formData.get("return"), state: formData.get("state") });
  if (!request) redirect("/dashboard/yalla");
  const context = await clientFor("billing");
  if (!context) redirect(`/api/app-moves/sign-in?to=${encodeURIComponent(connectPath(request))}`);
  const back = connectPath(request);
  if (context.staff || context.member || context.client.status === "suspended") redirect(back);
  const store = await getStore();
  const now = new Date();
  const account = await accountYalla(store, context.client, now);
  if ((!account.owned[request.product] && !account.included[request.product]) || (account.code && account.code.status !== "active")) redirect(back);
  if (!(await hitRateLimit(store, RATE_LIMITS.yallaConnectUser, context.user.id, now)).allowed) redirect(`${back}&limit=1`);
  const target = await approveConnect(store, context.client.id, request, now);
  redirect(target);
}
