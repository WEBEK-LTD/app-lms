import manifest from "./template-photos-manifest.json";

/**
 * Yalla LMS's starter-template photos: one zip per template, built by
 * lms-plugin/bin/build-template-photos.sh. The zips are static files in
 * public/yalla-lms-files/template-photos/, named by their sha256, so the
 * server function carries none of their bytes; the licence-gated route
 * (GET /api/v1/plugin/yalla-lms/template-photos/{slug}.zip) redirects to one.
 * The hashes are only handed out inside the licensed plugin, and the photos
 * are CC0.
 */
export const TEMPLATE_PHOTOS_PATH = "/yalla-lms-files/template-photos";

export interface TemplatePhotosEntry {
  slug: string;
  file: string;
  sha256: string;
  size: number;
  photos: number;
}

const SLUG = /^[a-z0-9-]{1,40}$/;
const SHA256 = /^[0-9a-f]{64}$/;

/** The manifest build-template-photos.sh wrote (kept beside this file). */
export const TEMPLATE_PHOTOS: readonly TemplatePhotosEntry[] = (manifest as TemplatePhotosEntry[]).filter((e) => SLUG.test(e.slug) && SHA256.test(e.sha256));

/** The slug in a request's last path part ("business.zip"), or null when it isn't one. */
export function templatePhotosSlug(part: string): string | null {
  const match = /^(.+)\.zip$/.exec(part);
  return match && SLUG.test(match[1]!) ? match[1]! : null;
}

/** A template's manifest entry, or null for an unknown slug. */
export function templatePhotosEntry(slug: string): TemplatePhotosEntry | null {
  return TEMPLATE_PHOTOS.find((e) => e.slug === slug) ?? null;
}

/** Where a template's zip is served, on the given site. */
export function templatePhotosUrl(entry: TemplatePhotosEntry, baseUrl: string): string {
  return `${baseUrl.replace(/\/+$/, "")}${TEMPLATE_PHOTOS_PATH}/${entry.sha256}.zip`;
}
