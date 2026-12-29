import { MEDIA_ASSET_PREFIX } from "../assets";
import { getBlobStore } from "../blobs";
import type { DataStore } from "../data/store";
import { isPrivateAsset } from "../data/types";
import { isMediaId } from "../media/files";

/**
 * 306 A shop's own picture as PDFKit can draw it (JPEG or PNG only, and the
 * uploads may be WebP, AVIF, HEIC or SVG, at any size): asked of the site's
 * own picture service (Netlify Image CDN) by the picture's path here, never
 * by an outside address. When it doesn't answer, an upload that is already a
 * JPEG or a PNG is drawn as it is; anything else is left out of the page.
 */

/** Reads a picture of this website, resized, as JPEG or PNG; null when it can't. */
export type PictureService = (path: string, width: number, format: "jpg" | "png") => Promise<Buffer | null>;

const MOST_BYTES = 6 * 1024 * 1024;
const WAIT_MS = 6000;

/** The site's own picture service. */
export function sitePictures(baseUrl: string, fetcher: typeof fetch = fetch): PictureService {
  const read = async (url: string) => {
    try {
      const response = await fetcher(url, { signal: AbortSignal.timeout(WAIT_MS) });
      if (!response.ok) return null;
      const data = Buffer.from(await response.arrayBuffer());
      return drawable(data) ? data : null;
    } catch {
      return null;
    }
  };
  return async (path, width, format) => {
    // The website's own files (a gift card's art) are ready to print as they are.
    if (/\.jpg$/.test(path)) return read(`${baseUrl}${path}`);
    return read(`${baseUrl}/.netlify/images?url=${encodeURIComponent(path)}&w=${width}&fm=${format}&q=82`);
  };
}

/** A JPEG or a PNG, by its first bytes, of a size worth embedding. */
function drawable(data: Buffer): boolean {
  if (data.length < 8 || data.length > MOST_BYTES) return false;
  return (data[0] === 0xff && data[1] === 0xd8) || data.readUInt32BE(0) === 0x89504e47;
}

/** An uploaded picture ("<uuid>") or one from the Media library ("media:<id>"), `width` wide. */
export async function printPicture(store: DataStore, service: PictureService | undefined, assetId: string | null, width: number, format: "jpg" | "png" = "jpg"): Promise<Buffer | null> {
  if (!assetId) return null;
  if (assetId.startsWith(MEDIA_ASSET_PREFIX)) {
    const id = assetId.slice(MEDIA_ASSET_PREFIX.length);
    return isMediaId(id) ? ((await service?.(`/m/${id}`, width, format)) ?? null) : null;
  }
  const drawn = await service?.(`/api/v1/assets/${encodeURIComponent(assetId)}`, width, format);
  if (drawn) return drawn;
  const asset = await store.getAsset(assetId);
  if (!asset || isPrivateAsset(asset.kind)) return null;
  const file = await getBlobStore().get(asset.blobKey);
  return file && drawable(file.data) ? file.data : null;
}
