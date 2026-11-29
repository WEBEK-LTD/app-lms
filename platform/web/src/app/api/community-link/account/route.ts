import { NextResponse } from "next/server";
import { endSession, stopManaging } from "@/lib/auth/session";
import { appUrl } from "@/lib/env";

/**
 * 231 POST /api/community-link/account, from yallapp.com.tr/link-community:
 * - "switch" ("Not you? Use another account"): signs this browser out of
 *   Yallapp, then opens the sign-in, which comes back to the same request;
 * - "stop": our team member stops working in a client's account from the
 *   admin, and the page shows their own account again.
 * Only from Yallapp's own page (its Origin).
 */
export async function POST(request: Request): Promise<Response> {
  const origin = request.headers.get("origin");
  if (origin !== new URL(appUrl()).origin) return new NextResponse("Forbidden", { status: 403 });
  const form = await request.formData();
  const signin = form.get("mode") === "signin";
  const value = String(form.get(signin ? "request" : "state") ?? "");
  const back = form.get("return") === "app" ? "app" : "web";
  const query = signin ? `mode=signin&request=${encodeURIComponent(value)}` : `state=${encodeURIComponent(value)}&return=${back}`;
  if (form.get("decision") === "stop") {
    await stopManaging();
    return NextResponse.redirect(new URL(`/link-community?${query}`, appUrl()), 303);
  }
  await endSession();
  return NextResponse.redirect(new URL(`/api/community-link/sign-in?${query}`, appUrl()), 303);
}
