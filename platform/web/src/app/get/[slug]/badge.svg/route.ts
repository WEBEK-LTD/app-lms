import { getStore } from "@/lib/data";
import { badgeSvg } from "@/lib/download-page/badge";
import { SLUG_PATTERN } from "@/lib/download-page/slug";
import { DOWNLOAD_LANGS } from "@/lib/download-page/words";
import type { DownloadPageLang } from "@/lib/data/types";
import { varyByQuery } from "@/lib/geo-vary";
import { errorResponse } from "@/lib/http";
import { storeLinks } from "@/lib/links/fallback";

export const dynamic = "force-dynamic";

/**
 * 262 The badge for the owner's own website (`/get/<slug>/badge.svg`,
 * `?lang=ar` or `tr`): the app's colour and name with "Get the app" and the
 * marks of the stores it's live on. Served while the app has its page's
 * address, so a badge put up before the app is live shows already.
 */
export async function GET(request: Request, { params }: RouteContext<"/get/[slug]/badge.svg">): Promise<Response> {
  const { slug } = await params;
  const store = await getStore();
  const app = SLUG_PATTERN.test(slug) ? await store.getAppByDownloadSlug(slug) : null;
  if (!app || app.demo || app.movedAt) return errorResponse(404, "not_found", "Not found.");
  const asked = new URL(request.url).searchParams.get("lang");
  const lang: DownloadPageLang = (DOWNLOAD_LANGS as readonly (string | null)[]).includes(asked) ? (asked as DownloadPageLang) : "en";
  const links = storeLinks(app, await store.getPublishingRequest(app.id));
  const svg = badgeSvg({ name: app.appName?.trim() || app.storeTitle?.trim() || "App", colour: app.primaryColor, lang, links });
  return new Response(svg, {
    headers: {
      "content-type": "image/svg+xml; charset=utf-8",
      "cache-control": "public, max-age=3600",
      ...varyByQuery("lang"),
      // On other websites: their pages may show it; nothing in it runs.
      "access-control-allow-origin": "*",
      "cross-origin-resource-policy": "cross-origin",
      "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      "x-content-type-options": "nosniff",
    },
  });
}
