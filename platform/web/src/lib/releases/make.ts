import type { z } from "zod";
import { recordAudit, type AuditInput } from "../admin/audit";
import type { BlobStore } from "../blobs";
import type { DataStore } from "../data/store";
import type { PluginRelease } from "../data/types";
import { newId } from "../crypto/tokens";
import { releaseFileBase } from "../license/service";
import type { releaseSchema } from "../validation";

/** What a release is made with, from the admin's form or 324 the release workflow. */
export type ReleaseFields = z.output<typeof releaseSchema>;

/**
 * Makes a release of a zip already checked (lib/releases/upload.ts): its file
 * kept, its row, and its line in the audit log. The caller has checked that
 * the version is new for this product.
 */
export async function makeRelease(
  deps: { store: DataStore; blobs: Pick<BlobStore, "put">; actor: AuditInput["actor"]; now?: Date },
  input: { fields: ReleaseFields; data: Buffer; sha256: string; from?: string },
): Promise<PluginRelease> {
  const { fields, data, sha256 } = input;
  const now = deps.now ?? new Date();
  const id = newId();
  const blobKey = `plugin/${releaseFileBase(fields.product)}-${fields.version}-${id}.zip`;
  await deps.blobs.put(blobKey, data, "application/zip");
  const release: PluginRelease = {
    id,
    product: fields.product,
    version: fields.version,
    changelog: fields.changelog,
    requiresWp: fields.requiresWp,
    requiresPhp: fields.requiresPhp,
    testedWp: fields.testedWp,
    blobKey,
    size: data.length,
    sha256,
    published: fields.published,
    createdAt: now,
  };
  await deps.store.createRelease(release);
  await recordAudit(
    {
      actor: deps.actor,
      action: "release.upload",
      target: { type: "release", id },
      summary: `Uploaded ${fields.product === "yallapp" ? "plugin" : releaseFileBase(fields.product)} ${release.version}${release.published ? " and published it" : " as a draft"}${input.from ? ` (${input.from})` : ""}`,
      after: { version: release.version, published: release.published, size: release.size, sha256: release.sha256 },
    },
    { store: deps.store, now },
  );
  return release;
}
