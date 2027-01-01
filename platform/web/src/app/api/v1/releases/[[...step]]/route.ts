import { z } from "zod";
import { recordAudit } from "@/lib/admin/audit";
import { limitByIp } from "@/lib/api";
import { getBlobStore } from "@/lib/blobs";
import { newId } from "@/lib/crypto/tokens";
import { getStore } from "@/lib/data";
import type { DataStore } from "@/lib/data/store";
import { errorResponse, json, readJson } from "@/lib/http";
import { RATE_LIMITS } from "@/lib/rate-limit";
import { makeRelease } from "@/lib/releases/make";
import { assembleUpload, discardUpload, PART_BYTES, putPart, startUpload } from "@/lib/releases/upload";
import { releaseRun, type ReleaseRun } from "@/lib/releases/workflow";
import { releaseSchema } from "@/lib/validation";

/**
 * 324 Releases sent by our own workflow (docs/api/pipeline.yaml,
 * build/scripts/plugin_release.py), as the admin's form sends them: opened,
 * sent in parts, finished. Nothing but the workflow on main can call it
 * (lib/releases/workflow.ts), and an upload belongs to the run that opened it.
 *
 *   POST /api/v1/releases                 opens an upload, or says the version is there already
 *   PUT  /api/v1/releases/{id}/{index}    one part's bytes
 *   POST /api/v1/releases/{id}            joins, checks and makes the release
 */
const bodySchema = z
  .object({
    product: z.string(),
    version: z.string(),
    requires_wp: z.string(),
    requires_php: z.string(),
    tested_wp: z.string(),
    changelog: z.string(),
    publish: z.boolean(),
    size: z.number().int().optional(),
    sha256: z.string().optional(),
  })
  .transform((body) => ({ ...body, requiresWp: body.requires_wp, requiresPhp: body.requires_php, testedWp: body.tested_wp, published: body.publish ? ("on" as const) : ("" as const) }));

const actorOf = (run: ReleaseRun) => ({ id: null, email: `GitHub: ${run.actor}` });
const uploaderOf = (run: ReleaseRun) => `github-${run.runId}`;

async function authorize(request: Request): Promise<{ store: DataStore; run: ReleaseRun } | { response: Response }> {
  const store = await getStore();
  const limited = await limitByIp(store, request, RATE_LIMITS.pipelineIp);
  if (limited) return { response: limited };
  const token = /^Bearer\s+(\S+)$/i.exec(request.headers.get("authorization") ?? "")?.[1];
  const run = token ? await releaseRun(token) : null;
  if (!run) {
    return { response: errorResponse(401, "unauthorized", "Only the release workflow on main can send releases.", { "www-authenticate": 'Bearer realm="yallapp-releases"' }) };
  }
  return { store, run };
}

/** The release's fields, checked as the admin's form checks them, and that its product is one this run may send. */
async function readFields(request: Request, run: ReleaseRun) {
  const body = bodySchema.safeParse(await readJson(request, 64_000));
  const fields = body.success ? releaseSchema.safeParse(body.data) : null;
  if (body.success && fields?.success && !run.products.includes(fields.data.product)) {
    return { response: errorResponse(403, "forbidden", `This workflow doesn't send ${fields.data.product}: its code is in another repository.`) };
  }
  if (body.success && fields?.success) return { fields: fields.data, size: body.data.size ?? 0, sha256: body.data.sha256 ?? "" };
  const issue = (body.success ? fields!.error : body.error)!.issues[0];
  return { response: errorResponse(400, "invalid_request", issue ? `${issue.path.join(".") || "body"}: ${issue.message}` : "Invalid release.") };
}

async function open(request: Request, store: DataStore, run: ReleaseRun): Promise<Response> {
  const read = await readFields(request, run);
  if ("response" in read) return read.response!;
  const { fields, size, sha256 } = read;
  const there = await store.getReleaseByVersion(fields.version, fields.product);
  if (there) {
    // The same file again, after a run that stopped half-way or a draft: nothing to send.
    if (there.sha256 !== sha256) return errorResponse(409, "version_exists", `Version ${fields.version} exists already, with another file. Raise the version.`);
    if (!there.published && fields.published) {
      await store.updateRelease(there.id, { published: true });
      await recordAudit(
        { actor: actorOf(run), action: "release.publish", target: { type: "release", id: there.id }, summary: `Published plugin ${there.version} (run ${run.runId})`, before: { published: false }, after: { published: true } },
        { store },
      );
      return json({ status: "published", release_id: there.id });
    }
    return json({ status: there.published ? "published" : "draft", release_id: there.id });
  }
  const started = await startUpload(getBlobStore(), { id: newId(), adminId: uploaderOf(run), product: fields.product, size, sha256, now: new Date() });
  if (!started.ok) return errorResponse(400, "invalid_request", started.error);
  return json({ status: "upload", id: started.id, parts: started.parts, part_bytes: started.partBytes }, 201);
}

async function finish(request: Request, store: DataStore, run: ReleaseRun, id: string): Promise<Response> {
  const read = await readFields(request, run);
  if ("response" in read) return read.response!;
  const { fields } = read;
  const blobs = getBlobStore();
  const joined = await assembleUpload(blobs, { id, adminId: uploaderOf(run), product: fields.product, now: new Date() });
  if (!joined.ok) return errorResponse(409, "upload_refused", joined.error);
  if (joined.version !== fields.version) return errorResponse(409, "upload_refused", `The zip is version ${joined.version}, not ${fields.version}.`);
  if (await store.getReleaseByVersion(fields.version, fields.product)) {
    await discardUpload(blobs, id);
    return errorResponse(409, "version_exists", `Version ${fields.version} exists already.`);
  }
  const release = await makeRelease({ store, blobs, actor: actorOf(run) }, { fields, data: joined.data, sha256: joined.sha256, from: `run ${run.runId}` });
  await discardUpload(blobs, id);
  return json({ status: release.published ? "published" : "draft", release_id: release.id }, 201);
}

const notHere = () => errorResponse(404, "not_found", "There's nothing at this address.");

export async function POST(request: Request, { params }: RouteContext<"/api/v1/releases/[[...step]]">): Promise<Response> {
  const auth = await authorize(request);
  if ("response" in auth) return auth.response;
  const step = (await params).step ?? [];
  if (step.length === 0) return open(request, auth.store, auth.run);
  if (step.length === 1) return finish(request, auth.store, auth.run, step[0]!);
  return notHere();
}

export async function PUT(request: Request, { params }: RouteContext<"/api/v1/releases/[[...step]]">): Promise<Response> {
  const auth = await authorize(request);
  if ("response" in auth) return auth.response;
  const [id, index, ...more] = (await params).step ?? [];
  if (!id || !index || more.length || !/^\d{1,3}$/.test(index)) return notHere();
  if (Number(request.headers.get("content-length") ?? 0) > PART_BYTES) return errorResponse(413, "part_too_large", "A part has at most 2.5 MB.");
  const data = Buffer.from(await request.arrayBuffer());
  const stored = await putPart(getBlobStore(), { id, adminId: uploaderOf(auth.run), index: Number(index), data, now: new Date() });
  return stored.ok ? json({ status: "stored", index: stored.index }) : errorResponse(409, "part_refused", stored.error);
}
