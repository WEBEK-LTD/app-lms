import { acceptedLang } from "@/lib/owner/lang";
import { BUSINESS_APP_PLAY_URL, BUSINESS_APP_STORE_URL } from "@/lib/business-app";
import { deviceOf } from "@/lib/download-page/device";
import { appUrl } from "@/lib/env";
import { DEFAULT_LANG, langFromCookie } from "@/i18n/config";
import { localePath } from "@/i18n/paths";

export const dynamic = "force-dynamic";

/**
 * 203.5 One address to share for Yallapp Business, /business: an iPhone or
 * iPad goes to the App Store, an Android phone to Google Play. A computer
 * or a link's preview gets the home page's Yallapp Business section, with
 * both buttons, in the language chosen on the site, else the browser's.
 */
export function GET(request: Request): Response {
  const { headers } = request;
  const device = deviceOf(headers.get("user-agent"));
  const lang = langFromCookie(headers.get("cookie")) ?? acceptedLang(headers.get("accept-language")) ?? DEFAULT_LANG;
  const section = `${appUrl()}${localePath(lang, "/#business-app-title")}`;
  const target = device === "ios" ? BUSINESS_APP_STORE_URL : device === "android" ? BUSINESS_APP_PLAY_URL : section;
  return new Response(null, { status: 302, headers: { location: target, "cache-control": "no-store", vary: "User-Agent" } });
}
