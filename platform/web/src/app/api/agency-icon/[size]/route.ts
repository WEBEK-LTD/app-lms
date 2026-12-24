import { brandOfRequest } from "@/lib/agencies/address";
import { agencyIconPng } from "@/lib/agencies/icon";
import { getStore } from "@/lib/data";
import { readPublicFile } from "@/lib/demo/public-file";
import { agencyAddressDomain } from "@/lib/env";

/**
 * GET /api/agency-icon/<size>: 297.4 the icon a browser asks an agency's
 * address for by itself, `/favicon.ico` where it can't use a page's SVG one
 * (Safari) and `/apple-touch-icon.png` for a phone's home screen; the proxy
 * sends both here. The agency's under white label, else ours. Each address
 * has its own icon at the same path, so only the browser keeps it.
 */
export const dynamic = "force-dynamic";

/** Our own file at each size, a picture of the one asked for. */
const OURS = new Map([
  ["48", "favicon-48x48.png"],
  ["180", "apple-touch-icon.png"],
]);

export async function GET(request: Request, { params }: RouteContext<"/api/agency-icon/[size]">): Promise<Response> {
  const { size } = await params;
  const ours = OURS.get(size);
  if (!ours) return new Response("Not found.", { status: 404 });
  const brand = await brandOfRequest(await getStore(), request.headers, agencyAddressDomain());
  const icon = brand ? await agencyIconPng(brand, Number(size), size === "180" ? "square" : "round") : new Uint8Array(await readPublicFile(ours));
  return new Response(icon, { headers: { "content-type": "image/png", "cache-control": "private, max-age=86400", "x-content-type-options": "nosniff" } });
}
