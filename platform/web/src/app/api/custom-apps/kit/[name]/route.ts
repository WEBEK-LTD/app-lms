import { getBlobStore } from "@/lib/blobs";
import { KIT_IMAGE_NAME, KIT_IMAGE_PREFIX } from "@/lib/custom-apps/kit";
import { getStore } from "@/lib/data";

/**
 * GET /api/custom-apps/kit/<name>: an image the team put in a custom app's
 * store kit in place of the repository's (Admin › Custom apps › Store kit).
 * Store art, public as the stores show it; only while a kit uses it.
 */
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: RouteContext<"/api/custom-apps/kit/[name]">): Promise<Response> {
  const { name } = await params;
  if (!KIT_IMAGE_NAME.test(name)) return new Response("Not found.", { status: 404 });
  const used = (await (await getStore()).listCustomApps()).some((c) => Object.values(c.kit?.images ?? {}).includes(name));
  if (!used) return new Response("Not found.", { status: 404 });
  const file = await getBlobStore().get(`${KIT_IMAGE_PREFIX}${name}`);
  if (!file) return new Response("Not found.", { status: 404 });
  return new Response(new Uint8Array(file.data), {
    headers: {
      "content-type": file.contentType,
      "content-length": String(file.data.length),
      "cache-control": "public, max-age=300",
      "content-security-policy": "default-src 'none'; sandbox",
      "x-content-type-options": "nosniff",
    },
  });
}
