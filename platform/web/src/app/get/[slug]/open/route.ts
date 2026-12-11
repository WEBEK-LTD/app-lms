import { getStore } from "@/lib/data";
import { deviceOf, loadDownloadPage, storeFor } from "@/lib/download-page/page";
import { SLUG_PATTERN } from "@/lib/download-page/slug";
import { appUrl } from "@/lib/env";

export const dynamic = "force-dynamic";

/**
 * 262 The address the download page's QR code opens, `/get/<slug>/open`:
 * an iPhone or iPad goes to the App Store, an Android phone to Google Play,
 * each only when the app is live there; anything else (a computer, a phone
 * whose store doesn't have the app yet, an address with no page) gets the
 * page.
 */
export async function GET(request: Request, { params }: RouteContext<"/get/[slug]/open">): Promise<Response> {
  const { slug } = await params;
  const page = SLUG_PATTERN.test(slug) ? await loadDownloadPage(await getStore(), slug) : null;
  const store = page ? storeFor(deviceOf(request.headers.get("user-agent")), page.links) : null;
  const target = store ?? `${appUrl()}/get/${SLUG_PATTERN.test(slug) ? slug : ""}`;
  return new Response(null, { status: 302, headers: { location: target, "cache-control": "no-store", vary: "User-Agent" } });
}
