import { photoType } from "../reviews/reviews";

/**
 * 281 Images the team adds in the site editor: PNG, JPEG or WebP (read from
 * the file's first bytes, never its name), up to 5 MB, kept in the site's
 * file storage (lib/blobs.ts) under a random name and served by
 * /api/site-images/<name>.
 */

export const SITE_IMAGE_PREFIX = "site-images/";
export const SITE_IMAGE_BYTES = 5 * 1024 * 1024;
export const SITE_IMAGE_NAME = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|webp)$/;

export function checkSiteImage(size: number, data: Buffer): { ok: true; type: NonNullable<ReturnType<typeof photoType>> } | { ok: false; error: string } {
  if (size <= 0) return { ok: false, error: "Choose an image." };
  if (size > SITE_IMAGE_BYTES) return { ok: false, error: "The image is over 5 MB. Make it smaller." };
  const type = photoType(data);
  return type ? { ok: true, type } : { ok: false, error: "Use a PNG, JPEG or WebP image." };
}
