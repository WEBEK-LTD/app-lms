import { getBlobStore } from "@/lib/blobs";
import { SITE_IMAGE_NAME, SITE_IMAGE_PREFIX } from "@/lib/site-editor/images";

/**
 * GET /api/site-images/<name>: an image the team added to a page in the
 * site editor (281). Public, like the page it's on; its name is random and
 * never reused, so browsers and caches keep it for a long time.
 */
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: RouteContext<"/api/site-images/[name]">): Promise<Response> {
  const { name } = await params;
  if (!SITE_IMAGE_NAME.test(name)) return new Response("Not found.", { status: 404 });
  const file = await getBlobStore().get(`${SITE_IMAGE_PREFIX}${name}`);
  if (!file) return new Response("Not found.", { status: 404 });
  return new Response(new Uint8Array(file.data), {
    headers: {
      "content-type": file.contentType,
      "content-length": String(file.data.length),
      "cache-control": "public, max-age=31536000, immutable",
      "content-security-policy": "default-src 'none'; sandbox",
      "x-content-type-options": "nosniff",
    },
  });
}
