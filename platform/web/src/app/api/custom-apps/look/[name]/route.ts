import { getBlobStore } from "@/lib/blobs";
import { LOOK_IMAGE_NAME, lookImageKey } from "@/lib/custom-apps/editor";

/**
 * GET /api/custom-apps/look/<name>: a logo a client put in Studio for an app
 * built from a custom app (`<app>_<file>`, kept in its app's folder; a
 * name from before, at the top). Public, as the app shows it to everyone.
 */
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: RouteContext<"/api/custom-apps/look/[name]">): Promise<Response> {
  const { name } = await params;
  if (!LOOK_IMAGE_NAME.test(name)) return new Response("Not found.", { status: 404 });
  const file = await getBlobStore().get(lookImageKey(name));
  if (!file) return new Response("Not found.", { status: 404 });
  return new Response(new Uint8Array(file.data), {
    headers: {
      "content-type": file.contentType,
      "content-length": String(file.data.length),
      // The name is new for every upload: the file never changes.
      "cache-control": "public, max-age=31536000, immutable",
      "content-security-policy": "default-src 'none'; sandbox",
      "x-content-type-options": "nosniff",
      "access-control-allow-origin": "*",
    },
  });
}
