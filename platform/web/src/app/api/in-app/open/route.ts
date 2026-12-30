import { NextResponse } from "next/server";
import { chooseApp, chooseBusiness, startSession, stopManaging } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { appUrl, secureCookies, signingSecret } from "@/lib/env";
import { errorResponse, ipFromHeaders } from "@/lib/http";
import { IN_APP_COOKIE } from "@/lib/in-app/paths";
import { openTicket } from "@/lib/in-app/open";
import { TICKET_HEADER } from "@/lib/in-app/ticket";
import { getStaffStore } from "@/lib/staff/store/server";

/**
 * 315 GET /api/in-app/open, from Yallapp Business only (the ticket comes in a
 * header, which no page or link can send): signs the app's own browser in for
 * that phone and goes to the page. The session ends when the phone signs out.
 */
export async function GET(request: Request): Promise<Response> {
  const now = new Date();
  const store = await getStore();
  const opened = await openTicket({ store, staff: await getStaffStore(), signingSecret: signingSecret(), now, ip: ipFromHeaders(request.headers) }, request.headers.get(TICKET_HEADER));
  if (!opened) return errorResponse(401, "invalid_token", "Open the page again.");
  await startSession(opened.user, now, { side: opened.side, id: opened.deviceId });
  await stopManaging();
  if (opened.clientId) await chooseBusiness(opened.clientId);
  if (opened.appId) await chooseApp(opened.appId);
  const response = NextResponse.redirect(new URL(opened.path, appUrl()), 303);
  response.cookies.set(IN_APP_COOKIE, "1", { httpOnly: true, secure: secureCookies(), sameSite: "lax", path: "/" });
  response.headers.set("cache-control", "no-store");
  response.headers.set("referrer-policy", "no-referrer");
  return response;
}
