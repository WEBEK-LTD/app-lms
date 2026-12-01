import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";

/**
 * Yalla LMS's starter-template photos: one zip per template, built by
 * lms-plugin/bin/build-template-photos.sh and kept in
 * platform/web/yalla-lms-template-photos/ with its manifest.json. They are
 * served only to sites with an active Yalla LMS licence, so they live outside
 * public/ (next.config.ts traces them into the server bundle).
 */
export const TEMPLATE_PHOTOS_DIR = "yalla-lms-template-photos";

export interface TemplatePhotosEntry {
  slug: string;
  file: string;
  sha256: string;
  size: number;
  photos: number;
}

const SLUG = /^[a-z0-9-]{1,40}$/;

/** The slug in a request's last path part ("business.zip"), or null when it isn't one. */
export function templatePhotosSlug(part: string): string | null {
  const match = /^(.+)\.zip$/.exec(part);
  return match && SLUG.test(match[1]!) ? match[1]! : null;
}

/** The manifest, read from the given folder (tests pass their own). */
export async function templatePhotosManifest(dir = path.join(process.cwd(), TEMPLATE_PHOTOS_DIR)): Promise<TemplatePhotosEntry[]> {
  const raw = JSON.parse(await readFile(path.join(dir, "manifest.json"), "utf8")) as unknown;
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (e): e is TemplatePhotosEntry =>
      !!e && typeof e === "object" && typeof e.slug === "string" && SLUG.test(e.slug) && typeof e.file === "string" && /^yalla-lms-template-photos-[a-z0-9-]+\.zip$/.test(e.file),
  );
}

/** A template's zip and its manifest entry, or null for an unknown slug. */
export async function templatePhotosZip(slug: string, dir = path.join(process.cwd(), TEMPLATE_PHOTOS_DIR)): Promise<{ entry: TemplatePhotosEntry; data: Buffer } | null> {
  const entry = (await templatePhotosManifest(dir)).find((e) => e.slug === slug);
  if (!entry) return null;
  return { entry, data: await readFile(path.join(dir, entry.file)) };
}
