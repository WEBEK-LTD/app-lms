import { createHash, randomBytes, randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import type { ListableBlobStore } from "@/lib/blobs";
import { PART_BYTES, RELEASE_MAX_BYTES, UPLOAD_TTL_MS } from "@/lib/releases/limits";
import { assembleUpload, discardUpload, expireUploads, partSize, partsOf, putPart, startUpload } from "@/lib/releases/upload";
import { checkReleaseZip, headerVersion } from "@/lib/releases/zip";
import { zip } from "../e2e/zip";

/**
 * 239 Release zips uploaded in parts: opened with their size and SHA-256,
 * sent in parts of PART_BYTES, joined and checked (size, hash, the product's
 * folder and version), and removed when abandoned for an hour.
 */

class MemoryBlobs implements ListableBlobStore {
  readonly files = new Map<string, Buffer>();
  async put(key: string, data: Buffer): Promise<void> {
    this.files.set(key, Buffer.from(data));
  }
  async get(key: string) {
    const data = this.files.get(key);
    return data ? { data, contentType: "application/octet-stream" } : null;
  }
  async delete(key: string): Promise<void> {
    this.files.delete(key);
  }
  async list(prefix: string): Promise<string[]> {
    return [...this.files.keys()].filter((key) => key.startsWith(prefix));
  }
}

const NOW = new Date("2026-12-02T19:00:00Z");
const ADMIN = "admin-1";
const sha = (data: Buffer) => createHash("sha256").update(data).digest("hex");

/** A Yalla LMS zip of about `bytes` (random, so it doesn't shrink), declaring `version`. */
function lmsZip(version: string, bytes = 1024, folder = "yalla-lms"): Buffer {
  return Buffer.from(
    zip({
      [`${folder}/yalla-lms.php`]: `<?php\n/**\n * Plugin Name:       Yalla LMS\n * Version:           ${version}\n * Requires PHP:      7.4\n */\n`,
      [`${folder}/assets/blob.bin`]: randomBytes(bytes),
    }),
  );
}

async function upload(blobs: MemoryBlobs, data: Buffer, options: { skip?: number[]; sha256?: string } = {}) {
  const id = randomUUID();
  const started = await startUpload(blobs, { id, adminId: ADMIN, product: "yalla_lms", size: data.length, sha256: options.sha256 ?? sha(data), now: NOW });
  expect(started.ok).toBe(true);
  for (let index = 0; index < partsOf(data.length); index++) {
    if (options.skip?.includes(index)) continue;
    const part = data.subarray(index * PART_BYTES, (index + 1) * PART_BYTES);
    expect(await putPart(blobs, { id, adminId: ADMIN, index, data: part, now: NOW })).toEqual({ ok: true, index });
  }
  return id;
}

describe("release zips", () => {
  it("reads the product, its folder and the version WordPress reads", () => {
    expect(checkReleaseZip(lmsZip("1.4.2"), "yalla_lms")).toMatchObject({ ok: true, version: "1.4.2", files: 2 });
    const theme = Buffer.from(zip({ "yalla/style.css": "/*\nTheme Name: Yalla\nVersion: 1.4.1\n*/\n", "yalla/functions.php": "<?php\n" }));
    expect(checkReleaseZip(theme, "yalla_theme")).toMatchObject({ ok: true, version: "1.4.1" });
    const plugin = Buffer.from(zip({ "yallapp/yallapp.php": "<?php\n/*\n * Plugin Name: Yallapp\n * Version: 0.4.54\n */\n" }));
    expect(checkReleaseZip(plugin, "yallapp")).toMatchObject({ ok: true, version: "0.4.54" });
    expect(headerVersion("<?php\n/* Version: 2.0.1 */")).toBe("2.0.1");
    // As in WordPress, a header must start its line.
    expect(headerVersion("<?php /* Version: 2.0.1 */")).toBeNull();
  });

  it("refuses another product's zip, files outside the folder, unsafe paths and a missing main file", () => {
    expect(checkReleaseZip(lmsZip("1.4.2"), "yalla_theme")).toMatchObject({ ok: false, error: expect.stringContaining("one yalla/ folder") });
    expect(checkReleaseZip(lmsZip("1.4.2", 64, "yalla-lms-1.4.2"), "yalla_lms")).toMatchObject({ ok: false, error: expect.stringContaining("one yalla-lms/ folder") });
    const loose = Buffer.from(zip({ "yalla-lms/yalla-lms.php": "<?php /* Version: 1.0.0 */", "readme.txt": "x" }));
    expect(checkReleaseZip(loose, "yalla_lms")).toMatchObject({ ok: false, error: expect.stringContaining("Found: readme.txt") });
    const escape = Buffer.from(zip({ "yalla-lms/yalla-lms.php": "<?php /* Version: 1.0.0 */", "yalla-lms/../../evil.php": "x" }));
    expect(checkReleaseZip(escape, "yalla_lms")).toMatchObject({ ok: false, error: expect.stringContaining("unsafe path") });
    const noMain = Buffer.from(zip({ "yalla-lms/other.php": "<?php" }));
    expect(checkReleaseZip(noMain, "yalla_lms")).toMatchObject({ ok: false, error: "The .zip has no yalla-lms/yalla-lms.php. Is it the right product?" });
    const noVersion = Buffer.from(zip({ "yalla-lms/yalla-lms.php": "<?php /* Plugin Name: Yalla LMS */" }));
    expect(checkReleaseZip(noVersion, "yalla_lms")).toMatchObject({ ok: false, error: "yalla-lms/yalla-lms.php has no Version: header." });
    expect(checkReleaseZip(Buffer.from("not a zip at all, just text"), "yalla_lms")).toEqual({ ok: false, error: "This isn't a .zip file." });
    const cut = lmsZip("1.0.0");
    expect(checkReleaseZip(cut.subarray(0, cut.length - 30), "yalla_lms")).toEqual({ ok: false, error: "The .zip file is incomplete or damaged." });
  });
});

describe("release uploads in parts", () => {
  it("sends an 8 MB zip in parts under the limit and joins it back, checked", async () => {
    const blobs = new MemoryBlobs();
    const data = lmsZip("1.4.2", 8 * 1024 * 1024);
    expect(data.length).toBeGreaterThan(8 * 1024 * 1024);
    expect(partsOf(data.length)).toBe(4);
    expect(PART_BYTES).toBeLessThan(3 * 1024 * 1024);
    const id = await upload(blobs, data);
    const joined = await assembleUpload(blobs, { id, adminId: ADMIN, product: "yalla_lms", now: NOW });
    expect(joined).toMatchObject({ ok: true, sha256: sha(data), version: "1.4.2" });
    expect(joined.ok && joined.data.equals(data)).toBe(true);
    await discardUpload(blobs, id);
    expect(blobs.files.size).toBe(0);
  });

  it("refuses a file over 30 MB, a bad checksum, a part of the wrong size or index, and another admin's upload", async () => {
    const blobs = new MemoryBlobs();
    const base = { id: randomUUID(), adminId: ADMIN, product: "yalla_lms" as const, sha256: "a".repeat(64), now: NOW };
    expect(await startUpload(blobs, { ...base, size: RELEASE_MAX_BYTES + 1 })).toEqual({ ok: false, error: "The file is larger than 30 MB." });
    expect(await startUpload(blobs, { ...base, size: 10, sha256: "nope" })).toMatchObject({ ok: false });
    expect(await startUpload(blobs, { ...base, size: 0 })).toMatchObject({ ok: false });
    expect(blobs.files.size).toBe(0);

    const size = PART_BYTES + 100;
    const started = await startUpload(blobs, { ...base, size });
    expect(started).toMatchObject({ ok: true, parts: 2, partBytes: PART_BYTES });
    expect(partSize(size, 1)).toBe(100);
    expect(await putPart(blobs, { id: base.id, adminId: ADMIN, index: 1, data: Buffer.alloc(99), now: NOW })).toEqual({ ok: false, error: "This part arrived incomplete. Try again." });
    expect(await putPart(blobs, { id: base.id, adminId: ADMIN, index: 2, data: Buffer.alloc(100), now: NOW })).toEqual({ ok: false, error: "This part doesn't belong to the upload." });
    expect(await putPart(blobs, { id: base.id, adminId: "admin-2", index: 1, data: Buffer.alloc(100), now: NOW })).toEqual({ ok: false, error: "This upload wasn't found. Start it again." });
    expect(await putPart(blobs, { id: "../../etc", adminId: ADMIN, index: 0, data: Buffer.alloc(100), now: NOW })).toMatchObject({ ok: false });
    expect(await assembleUpload(blobs, { id: base.id, adminId: "admin-2", product: "yalla_lms", now: NOW })).toMatchObject({ ok: false });
  });

  it("finds a missing part, a wrong hash, the wrong product's folder and a changed product", async () => {
    const blobs = new MemoryBlobs();
    const data = lmsZip("1.4.2", 6 * 1024 * 1024);
    const missing = await upload(blobs, data, { skip: [1] });
    expect(await assembleUpload(blobs, { id: missing, adminId: ADMIN, product: "yalla_lms", now: NOW })).toEqual({ ok: false, error: "Part 2 of 3 is missing. Upload the file again." });

    const wrongHash = await upload(blobs, data, { sha256: "0".repeat(64) });
    expect(await assembleUpload(blobs, { id: wrongHash, adminId: ADMIN, product: "yalla_lms", now: NOW })).toEqual({
      ok: false,
      error: "The file arrived damaged (its SHA-256 doesn't match). Upload it again.",
    });

    const theme = Buffer.from(zip({ "yalla/style.css": "/* Version: 1.4.1 */", "yalla/big.bin": randomBytes(PART_BYTES) }));
    const id = randomUUID();
    await startUpload(blobs, { id, adminId: ADMIN, product: "yalla_lms", size: theme.length, sha256: sha(theme), now: NOW });
    for (let index = 0; index < partsOf(theme.length); index++) {
      await putPart(blobs, { id, adminId: ADMIN, index, data: theme.subarray(index * PART_BYTES, (index + 1) * PART_BYTES), now: NOW });
    }
    expect(await assembleUpload(blobs, { id, adminId: ADMIN, product: "yalla_lms", now: NOW })).toMatchObject({ ok: false, error: expect.stringContaining("one yalla-lms/ folder") });
    expect(await assembleUpload(blobs, { id, adminId: ADMIN, product: "yalla_theme", now: NOW })).toEqual({ ok: false, error: "The product changed during the upload. Start it again." });
  });

  it("stops an upload after an hour, and the frequent job removes it", async () => {
    const blobs = new MemoryBlobs();
    const data = lmsZip("1.0.0", PART_BYTES);
    const old = await upload(blobs, data);
    const later = new Date(NOW.getTime() + UPLOAD_TTL_MS + 1000);
    const fresh = randomUUID();
    await startUpload(blobs, { id: fresh, adminId: ADMIN, product: "yalla_lms", size: 10, sha256: "b".repeat(64), now: later });
    expect(await putPart(blobs, { id: old, adminId: ADMIN, index: 0, data: data.subarray(0, PART_BYTES), now: later })).toEqual({
      ok: false,
      error: "This upload took more than an hour and was stopped. Start it again.",
    });
    expect(await assembleUpload(blobs, { id: old, adminId: ADMIN, product: "yalla_lms", now: later })).toMatchObject({ ok: false });
    // A part left without its record (half removed) goes too.
    const orphan = randomUUID();
    await blobs.put(`release-uploads/${orphan}/0.part`, Buffer.alloc(1));
    expect(await expireUploads(blobs, later)).toEqual({ expired: 2 });
    expect([...blobs.files.keys()]).toEqual([`release-uploads/${fresh}/meta.json`]);
    expect(await expireUploads(blobs, later)).toEqual({ expired: 0 });
  });
});
