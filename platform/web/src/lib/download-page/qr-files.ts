import { getStore } from "../data";
import { appUrl } from "../env";
import { FORWARDED_HOST, trustedForwardedHost } from "../forwarded-host";
import { errorResponse } from "../http";
import { encodeQr, qrSvgPath } from "../qr";
import { qrPng } from "../qr-png";
import { downloadUrls } from "./page";
import { SLUG_PATTERN } from "./slug";

/** 262 The QR code's SVG file: black on white, 1024 pixels a side, with its quiet zone. */
export function qrSvgFile(value: string): string {
  const { path, side } = qrSvgPath(encodeQr(value));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 ${side} ${side}" shape-rendering="crispEdges"><rect width="${side}" height="${side}" fill="#FFFFFF"/><path d="${path}" fill="#000000"/></svg>`;
}

/**
 * 262 The download page's QR code as a file (`/get/<slug>/qr.svg`,
 * `qr.png`), for the owner to print: it opens `/get/<slug>/open`. Served
 * while the app has its page's address (also before it's live, to print
 * ahead), never for a demo app. 92.9b Asked at an agency's address (Publishing
 * links there for a white-labelled agency's client's app), the code opens the
 * page at that address; the answer varies with our proxy's host header.
 */
export async function qrFile(slug: string, kind: "svg" | "png", requestHeaders?: Headers): Promise<Response> {
  const app = SLUG_PATTERN.test(slug) ? await (await getStore()).getAppByDownloadSlug(slug) : null;
  if (!app || app.demo || app.movedAt) return errorResponse(404, "not_found", "Not found.");
  const at = requestHeaders ? trustedForwardedHost(requestHeaders) : null;
  const value = downloadUrls(at && !at.startsWith("community.") ? `https://${at}` : appUrl(), slug).open;
  const headers = {
    "cache-control": "public, max-age=3600",
    vary: FORWARDED_HOST,
    "netlify-vary": `header=${FORWARDED_HOST}`,
    "content-disposition": `inline; filename="${slug}-qr.${kind}"`,
    "x-content-type-options": "nosniff",
  };
  if (kind === "svg") return new Response(qrSvgFile(value), { headers: { ...headers, "content-type": "image/svg+xml; charset=utf-8", "content-security-policy": "default-src 'none'; sandbox" } });
  return new Response(new Uint8Array(qrPng(encodeQr(value))), { headers: { ...headers, "content-type": "image/png" } });
}
