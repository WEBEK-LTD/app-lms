import { createHash } from "node:crypto";
import type { ListableBlobStore as BlobStore } from "../blobs";
import { PART_BYTES, RELEASE_MAX_BYTES, UPLOAD_TTL_MS } from "./limits";
import { checkReleaseZip, type ReleaseProduct } from "./zip";

/**
 * 239 Release zips arrive in parts. One request can't carry a Yalla LMS or
 * theme zip (8 MB and more): Netlify's functions take about 6 MB a request.
 * The admin page hashes the file, opens an upload (its size, SHA-256 and
 * product), sends parts of PART_BYTES one by one, then finishes it: the parts
 * are joined, the size and SHA-256 must match what was announced, and the zip
 * must hold the product's folder and the version typed. Parts wait under
 * `release-uploads/{id}/` for at most an hour; the frequent job removes
 * uploads left behind.
 */

export { PART_BYTES, RELEASE_MAX_BYTES, UPLOAD_TTL_MS };

const PREFIX = "release-uploads/";
const UPLOAD_ID = /^[a-f0-9-]{36}$/;
const SHA256 = /^[a-f0-9]{64}$/;

export interface UploadMeta {
  adminId: string;
  product: ReleaseProduct;
  size: number;
  sha256: string;
  parts: number;
  createdAt: string;
}

export type UploadResult<T> = ({ ok: true } & T) | { ok: false; error: string };

const metaKey = (id: string) => `${PREFIX}${id}/meta.json`;
const partKey = (id: string, index: number) => `${PREFIX}${id}/${index}.part`;

/** How many parts a file of `size` bytes is sent in. */
export function partsOf(size: number): number {
  return Math.ceil(size / PART_BYTES);
}

/** The bytes part `index` must have. */
export function partSize(size: number, index: number): number {
  return Math.min(PART_BYTES, size - index * PART_BYTES);
}

/** Opens an upload of `size` bytes with this SHA-256; the size is refused over RELEASE_MAX_BYTES. */
export async function startUpload(
  blobs: BlobStore,
  input: { id: string; adminId: string; product: ReleaseProduct; size: number; sha256: string; now: Date },
): Promise<UploadResult<{ id: string; parts: number; partBytes: number }>> {
  if (!Number.isSafeInteger(input.size) || input.size <= 0) return { ok: false, error: "Choose the .zip file." };
  if (input.size > RELEASE_MAX_BYTES) return { ok: false, error: "The file is larger than 30 MB." };
  if (!SHA256.test(input.sha256)) return { ok: false, error: "The file's checksum is missing. Reload the page and try again." };
  if (!UPLOAD_ID.test(input.id)) return { ok: false, error: "Upload failed. Try again." };
  const meta: UploadMeta = { adminId: input.adminId, product: input.product, size: input.size, sha256: input.sha256, parts: partsOf(input.size), createdAt: input.now.toISOString() };
  await blobs.put(metaKey(input.id), Buffer.from(JSON.stringify(meta)), "application/json");
  return { ok: true, id: input.id, parts: meta.parts, partBytes: PART_BYTES };
}

async function readMeta(blobs: BlobStore, id: string, adminId: string, now: Date): Promise<UploadResult<{ meta: UploadMeta }>> {
  if (!UPLOAD_ID.test(id)) return { ok: false, error: "This upload wasn't found. Start it again." };
  const found = await blobs.get(metaKey(id));
  if (!found) return { ok: false, error: "This upload wasn't found. Start it again." };
  const meta = JSON.parse(found.data.toString("utf8")) as UploadMeta;
  // Another team member's upload is not found either.
  if (meta.adminId !== adminId) return { ok: false, error: "This upload wasn't found. Start it again." };
  if (now.getTime() - Date.parse(meta.createdAt) > UPLOAD_TTL_MS) return { ok: false, error: "This upload took more than an hour and was stopped. Start it again." };
  return { ok: true, meta };
}

/** Stores part `index` of an upload; it must have exactly the bytes that part should have. */
export async function putPart(blobs: BlobStore, input: { id: string; adminId: string; index: number; data: Buffer; now: Date }): Promise<UploadResult<{ index: number }>> {
  const found = await readMeta(blobs, input.id, input.adminId, input.now);
  if (!found.ok) return found;
  const { meta } = found;
  if (!Number.isInteger(input.index) || input.index < 0 || input.index >= meta.parts) return { ok: false, error: "This part doesn't belong to the upload." };
  if (input.data.length !== partSize(meta.size, input.index)) return { ok: false, error: "This part arrived incomplete. Try again." };
  await blobs.put(partKey(input.id, input.index), input.data, "application/octet-stream");
  return { ok: true, index: input.index };
}

/** Removes an upload's parts and its record. */
export async function discardUpload(blobs: BlobStore, id: string): Promise<void> {
  if (!UPLOAD_ID.test(id)) return;
  const keys = await blobs.list(`${PREFIX}${id}/`);
  await Promise.all([...new Set([...keys, metaKey(id)])].map((key) => blobs.delete(key)));
}

/**
 * Joins an upload's parts and checks them: every part there, the size and
 * SHA-256 announced, and a zip of the product (its folder, and its version).
 * The parts stay until discardUpload (after the release is made), or the frequent job after an hour.
 */
export async function assembleUpload(
  blobs: BlobStore,
  input: { id: string; adminId: string; product: ReleaseProduct; now: Date },
): Promise<UploadResult<{ data: Buffer; sha256: string; version: string }>> {
  const found = await readMeta(blobs, input.id, input.adminId, input.now);
  if (!found.ok) return found;
  const { meta } = found;
  if (meta.product !== input.product) return { ok: false, error: "The product changed during the upload. Start it again." };
  const parts: Buffer[] = [];
  for (let index = 0; index < meta.parts; index++) {
    const part = await blobs.get(partKey(input.id, index));
    if (!part) return { ok: false, error: `Part ${index + 1} of ${meta.parts} is missing. Upload the file again.` };
    parts.push(part.data);
  }
  const data = Buffer.concat(parts);
  if (data.length !== meta.size) return { ok: false, error: "The file arrived with a different size. Upload it again." };
  const sha256 = createHash("sha256").update(data).digest("hex");
  if (sha256 !== meta.sha256) return { ok: false, error: "The file arrived damaged (its SHA-256 doesn't match). Upload it again." };
  const zip = checkReleaseZip(data, meta.product);
  if (!zip.ok) return zip;
  return { ok: true, data, sha256, version: zip.version };
}

/** The frequent job: uploads older than UPLOAD_TTL_MS (or without a record) are removed. */
export async function expireUploads(blobs: BlobStore, now: Date): Promise<{ expired: number }> {
  const keys = await blobs.list(PREFIX);
  const ids = new Set(keys.map((key) => key.slice(PREFIX.length).split("/")[0] ?? "").filter((id) => UPLOAD_ID.test(id)));
  let expired = 0;
  for (const id of ids) {
    const meta = await blobs.get(metaKey(id));
    const createdAt = meta ? Date.parse((JSON.parse(meta.data.toString("utf8")) as UploadMeta).createdAt) : Number.NaN;
    if (Number.isNaN(createdAt) || now.getTime() - createdAt > UPLOAD_TTL_MS) {
      await discardUpload(blobs, id);
      expired++;
    }
  }
  return { expired };
}

