import { inflateRawSync } from "node:zlib";
import { isWebsite, perTemplate, type YallaTemplate } from "../yalla/templates";

/**
 * 239 What a release .zip must be before it's offered to sites: a plain zip
 * (no ZIP64, nothing encrypted) whose every entry sits in the product's own
 * folder (yallapp/, yalla-lms/ or the theme's yalla/), with the product's
 * main file declaring the version the team typed. Only the central directory
 * and the main file's first bytes are read; nothing else is unpacked.
 */

export type ReleaseProduct = "yallapp" | "yalla_lms" | "yalla_theme" | "yalla_exams" | "yalla_seasons" | "yalla_editor" | "yalla_store" | YallaTemplate;

/** Each product's folder in its zip, and the file whose header holds its version (as WordPress reads it). */
export const RELEASE_LAYOUT: Record<ReleaseProduct, { folder: string; main: string }> = {
  yallapp: { folder: "yallapp", main: "yallapp/yallapp.php" },
  yalla_lms: { folder: "yalla-lms", main: "yalla-lms/yalla-lms.php" },
  yalla_theme: { folder: "yalla", main: "yalla/style.css" },
  // 251 Yalla Exams, a plugin like Yalla LMS.
  yalla_exams: { folder: "yalla-exams", main: "yalla-exams/yalla-exams.php" },
  // 321 Yalla Seasons, the occasions' decorations.
  yalla_seasons: { folder: "yalla-seasons", main: "yalla-seasons/yalla-seasons.php" },
  // 321 Yalla Editor, the page builder for any theme.
  yalla_editor: { folder: "yalla-editor", main: "yalla-editor/yalla-editor.php" },
  // 321 Yalla Store, a whole shop for any theme.
  yalla_store: { folder: "yalla-store", main: "yalla-store/yalla-store.php" },
  // 321 The templates, each in the folder of its name; 327 a website says its version in VERSION.txt.
  ...perTemplate((t) => ({ folder: t.slug, main: `${t.slug}/${isWebsite(t.product) ? "VERSION.txt" : "style.css"}` })),
};

const LOCAL_FILE = 0x04034b50;
const CENTRAL_FILE = 0x02014b50;
const END_OF_CENTRAL = 0x06054b50;
/** WordPress reads a plugin's or theme's headers from the first 8 KB of its main file. */
const HEADER_BYTES = 8 * 1024;
/** The most of the main file inflated to find its header (a guard against zip bombs). */
const MAIN_FILE_MAX = 2 * 1024 * 1024;

export type ZipCheck = { ok: true; version: string; files: number } | { ok: false; error: string };

interface Entry {
  name: string;
  method: number;
  flags: number;
  compressedSize: number;
  localOffset: number;
}

function centralDirectory(zip: Buffer): Entry[] | string {
  if (zip.length < 22 || zip.readUInt32LE(0) !== LOCAL_FILE) return "This isn't a .zip file.";
  // The end record is in the last 22 bytes plus at most a 65,535-byte comment.
  let end = -1;
  for (let i = zip.length - 22; i >= Math.max(0, zip.length - 22 - 0xffff); i--) {
    if (zip.readUInt32LE(i) === END_OF_CENTRAL) {
      end = i;
      break;
    }
  }
  if (end < 0) return "The .zip file is incomplete or damaged.";
  const count = zip.readUInt16LE(end + 10);
  const size = zip.readUInt32LE(end + 12);
  const offset = zip.readUInt32LE(end + 16);
  if (count === 0xffff || size === 0xffffffff || offset === 0xffffffff) return "ZIP64 files aren't supported. Build the zip with bin/build-zip.sh.";
  if (offset + size > end) return "The .zip file is incomplete or damaged.";
  const entries: Entry[] = [];
  let at = offset;
  for (let n = 0; n < count; n++) {
    if (at + 46 > end || zip.readUInt32LE(at) !== CENTRAL_FILE) return "The .zip file is incomplete or damaged.";
    const nameLength = zip.readUInt16LE(at + 28);
    const extraLength = zip.readUInt16LE(at + 30);
    const commentLength = zip.readUInt16LE(at + 32);
    entries.push({
      flags: zip.readUInt16LE(at + 8),
      method: zip.readUInt16LE(at + 10),
      compressedSize: zip.readUInt32LE(at + 20),
      localOffset: zip.readUInt32LE(at + 42),
      name: zip.toString("utf8", at + 46, at + 46 + nameLength),
    });
    at += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

function readEntry(zip: Buffer, entry: Entry): Buffer | null {
  const at = entry.localOffset;
  if (at + 30 > zip.length || zip.readUInt32LE(at) !== LOCAL_FILE) return null;
  const start = at + 30 + zip.readUInt16LE(at + 26) + zip.readUInt16LE(at + 28);
  const data = zip.subarray(start, start + entry.compressedSize);
  if (data.length !== entry.compressedSize) return null;
  if (entry.method === 0) return data.subarray(0, MAIN_FILE_MAX);
  if (entry.method !== 8) return null;
  try {
    return inflateRawSync(data, { maxOutputLength: MAIN_FILE_MAX });
  } catch {
    // Damaged, or larger than the guard: not a main file to trust.
    return null;
  }
}

/** The "Version:" header of a plugin's main file or a theme's style.css, as WordPress's get_file_data() reads it. */
export function headerVersion(text: string): string | null {
  const match = /^[ \t/*#@]*Version:(.*)$/im.exec(text.slice(0, HEADER_BYTES).replace(/\r/g, "\n"));
  const version = match?.[1]?.replace(/\s*(?:\*\/|\?>).*$/, "").trim();
  return version ? version : null;
}

/** Checks a release zip for `product`: its folder, every entry inside it, and the version its main file declares. */
export function checkReleaseZip(zip: Buffer, product: ReleaseProduct): ZipCheck {
  const entries = centralDirectory(zip);
  if (typeof entries === "string") return { ok: false, error: entries };
  const { folder, main } = RELEASE_LAYOUT[product];
  const files = entries.filter((e) => !e.name.endsWith("/"));
  if (files.length === 0) return { ok: false, error: "The .zip file is empty." };
  for (const entry of entries) {
    if (entry.flags & 0x1) return { ok: false, error: "Encrypted .zip files aren't supported." };
    const parts = entry.name.split("/");
    if (entry.name.includes("\\") || entry.name.startsWith("/") || parts.includes("..")) return { ok: false, error: `The .zip file has an unsafe path: ${entry.name.slice(0, 120)}` };
    if (parts[0] !== folder || parts.length < 2) {
      return { ok: false, error: `Everything in this .zip must be in one ${folder}/ folder, the one this product installs into. Found: ${entry.name.slice(0, 120)}` };
    }
  }
  const mainEntry = entries.find((e) => e.name === main);
  if (!mainEntry) return { ok: false, error: `The .zip has no ${main}. Is it the right product?` };
  const data = readEntry(zip, mainEntry);
  if (!data) return { ok: false, error: `${main} couldn't be read from the .zip.` };
  const version = headerVersion(data.toString("utf8"));
  if (!version) return { ok: false, error: `${main} has no Version: header.` };
  return { ok: true, version, files: files.length };
}
