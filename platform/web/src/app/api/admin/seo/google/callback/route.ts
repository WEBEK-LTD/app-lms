import { NextResponse } from "next/server";
import { recordAudit } from "@/lib/admin/audit";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { appUrl, encryptionKey, sessionSecret } from "@/lib/env";
import { readOAuthState } from "@/lib/hosted/connectors/partner-apps";
import { encryptSetting } from "@/lib/settings/platform";
import { exchangeCode, gscClient, gscRedirectUri, listProperties, pickProperty } from "@/lib/seo-bot/gsc";
import { GSC_PHONE, gscPhonePage, gscPhonePerson } from "@/lib/seo-bot/gsc-phone";
import { saveGscSetting } from "@/lib/seo-bot/settings";
import { siteUrl } from "@/lib/seo";

/**
 * 269 GET /api/admin/seo/google/callback: Google sends the team member back
 * with `?code=&state=` (or `?error=`). The state must be this team member's,
 * signed by this server and fresh; the code is swapped for a refresh token,
 * stored encrypted, and the site's Search Console property is found.
 */
export const dynamic = "force-dynamic";

const onPage = (note: string) => NextResponse.redirect(new URL(`/admin/seo/settings?note=${note}`, appUrl()), 303);

export async function GET(request: Request): Promise<Response> {
  const query = new URL(request.url).searchParams;
  const state = readOAuthState(query.get("state") ?? "", sessionSecret(), new Date());
  // 326 Begun in Yallapp Business: the phone's browser has no session, the state's own word says who (lib/seo-bot/gsc-phone.ts).
  const phone = state?.platform === GSC_PHONE;
  const admin = phone ? await gscPhonePerson(await getStore(), state.appId) : await requireAdmin("seo.manage");
  if (!admin) return gscPhonePage("failed");
  const done = (note: string) => (phone ? gscPhonePage(note === "gsc_connected" ? "ok" : note === "gsc_no_property" ? "none" : "failed") : onPage(note));
  if (!state || (!phone && (state.platform !== "seo-gsc" || state.appId !== admin.id))) return done("gsc_state");
  if (query.get("error")) return done("gsc_denied");
  const code = query.get("code");
  const client = gscClient();
  if (!client) return done("gsc_unset");
  if (!code || code.length > 2000) return done("gsc_failed");
  try {
    const tokens = await exchangeCode(client, gscRedirectUri(appUrl()), code);
    const property = pickProperty(await listProperties(tokens.accessToken), siteUrl());
    const now = new Date();
    const store = await getStore();
    await saveGscSetting(
      store,
      {
        refreshTokenEncrypted: encryptSetting("seoGsc", tokens.refreshToken, encryptionKey()),
        property,
        connectedBy: admin.email,
        connectedAt: now.toISOString(),
        lastError: property ? null : "The Google account can't read the site's Search Console property.",
      },
      admin.email,
      now,
    );
    await recordAudit({ actor: admin, action: "seo.gsc_connect", target: { type: "seo", id: "gsc" }, summary: property ? `Search Console connected (${property})` : "Search Console connected, without the site's property", after: { property } });
    return done(property ? "gsc_connected" : "gsc_no_property");
  } catch (error) {
    console.error("[seo] search console", error instanceof Error ? error.message : String(error));
    return done("gsc_failed");
  }
}
