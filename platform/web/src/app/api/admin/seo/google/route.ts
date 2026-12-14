import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { appUrl, sessionSecret } from "@/lib/env";
import { signOAuthState } from "@/lib/hosted/connectors/partner-apps";
import { gscAuthUrl, gscClient, gscRedirectUri } from "@/lib/seo-bot/gsc";

/**
 * 269 GET /api/admin/seo/google: Admin › SEO's "Connect Search Console" sends
 * the team member to Google's sign-in (read-only Search Console, offline
 * access). The `state` names this team member, signed, for 10 minutes.
 */
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  const admin = await requireAdmin("seo.manage");
  const client = gscClient();
  if (!client) return NextResponse.redirect(new URL("/admin/seo/settings?note=gsc_unset", appUrl()), 303);
  const state = signOAuthState({ platform: "seo-gsc", appId: admin.id }, sessionSecret(), new Date());
  return NextResponse.redirect(gscAuthUrl(client, gscRedirectUri(appUrl()), state), 303);
}
