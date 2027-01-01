import { createHash, randomBytes } from "node:crypto";
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT, type CryptoKey } from "jose";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { POST, PUT } from "@/app/api/v1/releases/[[...step]]/route";
import type { ListableBlobStore } from "@/lib/blobs";
import { MemoryStore } from "@/lib/data/memory";
import { PLUGIN_PRODUCTS } from "@/lib/data/types";
import { latestRelease } from "@/lib/license/service";
import { PART_BYTES } from "@/lib/releases/limits";
import { GITHUB_ISSUER, RELEASE_AUDIENCE, RELEASE_SENDERS, releaseRun } from "@/lib/releases/workflow";
import { TEMPLATE_PRODUCTS } from "@/lib/yalla/templates";
import { zip } from "../e2e/zip";

/**
 * 324 Releases sent by our own workflow on GitHub: only a token GitHub signed
 * for that file on main, run by hand on its own machines, is taken; and what
 * it sends becomes the release the admin's form would have made.
 */
class MemoryBlobs implements ListableBlobStore {
  readonly files = new Map<string, Buffer>();
  put = async (key: string, data: Buffer) => void this.files.set(key, Buffer.from(data));
  get = async (key: string) => (this.files.has(key) ? { data: this.files.get(key)!, contentType: "application/octet-stream" } : null);
  delete = async (key: string) => void this.files.delete(key);
  list = async (prefix: string) => [...this.files.keys()].filter((key) => key.startsWith(prefix));
}

const at = vi.hoisted(() => ({ store: null as unknown, blobs: null as unknown, keys: null as unknown }));
vi.mock("@/lib/data", async (original) => ({ ...(await original<object>()), getStore: async () => at.store }));
vi.mock("@/lib/blobs", async (original) => ({ ...(await original<object>()), getBlobStore: () => at.blobs }));
vi.mock("jose", async (original) => ({ ...(await original<object>()), createRemoteJWKSet: () => (...args: unknown[]) => (at.keys as (...a: unknown[]) => unknown)(...args) }));

const [OURS, PRIVATE] = RELEASE_SENDERS;
let github: CryptoKey;
let stranger: CryptoKey;
let store: MemoryStore;
let blobs: MemoryBlobs;

beforeAll(async () => {
  const pair = await generateKeyPair("RS256");
  github = pair.privateKey;
  stranger = (await generateKeyPair("RS256")).privateKey;
  at.keys = createLocalJWKSet({ keys: [{ ...(await exportJWK(pair.publicKey)), kid: "k1", alg: "RS256", use: "sig" }] });
});
beforeEach(() => {
  at.store = store = new MemoryStore();
  at.blobs = blobs = new MemoryBlobs();
});

/** A token as GitHub makes it for the workflow, with some of it changed. */
async function token(changes: Record<string, unknown> = {}, options: { key?: CryptoKey; issuer?: string; audience?: string; age?: number } = {}) {
  const now = Math.floor(Date.now() / 1000) - (options.age ?? 0);
  return new SignJWT({ ...OURS!.claims, actor: "someone", run_id: "77", ...changes })
    .setProtectedHeader({ alg: "RS256", kid: "k1" })
    .setIssuer(options.issuer ?? GITHUB_ISSUER)
    .setAudience(options.audience ?? RELEASE_AUDIENCE)
    .setIssuedAt(now)
    .setExpirationTime(now + 300)
    .sign(options.key ?? github);
}

const theme = (version: string, bytes = 1000) =>
  Buffer.from(zip({ "yalla/style.css": `/*\nTheme Name: Yalla\nVersion: ${version}\n*/\n`, "yalla/x.bin": randomBytes(bytes) }));
const sha = (data: Buffer) => createHash("sha256").update(data).digest("hex");
const fields = (version: string, data: Buffer, more: object = {}) => ({
  product: "yalla_theme",
  version,
  requires_wp: "6.0",
  requires_php: "7.4",
  tested_wp: "6.8",
  changelog: "- A new look.",
  publish: true,
  size: data.length,
  sha256: sha(data),
  ...more,
});

async function call(method: "POST" | "PUT", step: string[], body: object | Buffer, signed?: string) {
  const request = new Request(`https://yallapp.test/api/v1/releases/${step.join("/")}`, {
    method,
    headers: { ...(signed ? { authorization: `Bearer ${signed}` } : {}), "content-type": Buffer.isBuffer(body) ? "application/octet-stream" : "application/json" },
    body: Buffer.isBuffer(body) ? new Uint8Array(body) : JSON.stringify(body),
  });
  const response = await (method === "POST" ? POST : PUT)(request, { params: Promise.resolve({ step: step.length ? step : undefined }) } as never);
  return { status: response.status, body: (await response.json()) as Record<string, unknown> };
}

async function send(version: string, data: Buffer, more: object = {}, signed?: string) {
  const by = signed ?? (await token());
  const opened = await call("POST", [], fields(version, data, more), by);
  if (opened.body.status !== "upload") return opened;
  const id = String(opened.body.id);
  for (let index = 0; index < Number(opened.body.parts); index++) {
    expect(await call("PUT", [id, String(index)], data.subarray(index * PART_BYTES, (index + 1) * PART_BYTES), by)).toMatchObject({ status: 200 });
  }
  return call("POST", [id], fields(version, data, more), by);
}

describe("who may send a release", () => {
  it("takes the token of our workflow's run on main", async () => {
    expect(await releaseRun(await token())).toEqual({ actor: "someone", runId: "77", products: ["yallapp", "yalla_lms", "yalla_theme", "yalla_exams"] });
  });

  it("326 takes the private repository's too, each for its own products only", async () => {
    const theirs = await token(PRIVATE!.claims);
    expect((await releaseRun(theirs))?.products).toEqual(["yalla_seasons", "yalla_editor", "yalla_store", ...TEMPLATE_PRODUCTS]);
    // Every product of ours has one sender, and one alone.
    expect(RELEASE_SENDERS.flatMap((s) => s.products).sort()).toEqual([...PLUGIN_PRODUCTS].sort());
    // One's name with the other's number, or its workflow, is neither.
    expect(await releaseRun(await token({ ...PRIVATE!.claims, repository_id: OURS!.claims.repository_id }))).toBeNull();
    expect(await releaseRun(await token({ ...PRIVATE!.claims, workflow_ref: OURS!.claims.workflow_ref }))).toBeNull();
    expect(await call("POST", [], fields("1.6.0", theme("1.6.0")), theirs)).toMatchObject({ status: 403, body: { code: "forbidden" } });
    expect(await call("POST", [], fields("1.0.0", theme("1.0.0"), { product: "yalla_flora" }), await token())).toMatchObject({ status: 403 });
    expect(await store.listReleases()).toEqual([]);
    const flora = Buffer.from(zip({ "yalla-flora/style.css": "/*\nTheme Name: Yalla Flora\nVersion: 1.4.1\n*/\n", "yalla-flora/x.bin": randomBytes(500) }));
    expect(await send("1.4.1", flora, { product: "yalla_flora" }, theirs)).toMatchObject({ status: 201, body: { status: "published" } });
    expect(latestRelease(await store.listReleases(), "yalla_flora")).toMatchObject({ version: "1.4.1", published: true });
  });

  it.each([
    ["another repository", { repository: "someone/app-lms" }],
    ["the name taken by another repository", { repository_id: "99" }],
    ["another branch", { ref: "refs/heads/wip-x" }],
    ["another workflow", { workflow_ref: "WEBEK-LTD/app-lms/.github/workflows/ci.yml@refs/heads/main" }],
    ["the file on another branch", { workflow_ref: "WEBEK-LTD/app-lms/.github/workflows/plugin-release.yml@refs/heads/wip-x" }],
    ["a workflow called by ours", { job_workflow_ref: "someone/tools/.github/workflows/x.yml@refs/heads/main" }],
    ["a pull request", { event_name: "pull_request" }],
    ["a push", { event_name: "push" }],
    ["our own build machine", { runner_environment: "self-hosted" }],
    ["no run number", { run_id: undefined }],
  ])("refuses %s", async (_, changes) => {
    const signed = await token(changes);
    expect(await releaseRun(signed)).toBeNull();
    expect(await call("POST", [], fields("1.6.0", theme("1.6.0")), signed)).toMatchObject({ status: 401 });
  });

  it("refuses a token made for elsewhere, over, signed by someone else, or not a token", async () => {
    expect(await releaseRun(await token({}, { audience: "https://yallapp.com.tr" }))).toBeNull();
    expect(await releaseRun(await token({}, { issuer: "https://example.com" }))).toBeNull();
    expect(await releaseRun(await token({}, { age: 3600 }))).toBeNull();
    expect(await releaseRun(await token({}, { key: stranger }))).toBeNull();
    expect(await releaseRun("nothing")).toBeNull();
    for (const method of ["POST", "PUT"] as const) expect(await call(method, ["u", "0"], {})).toMatchObject({ status: 401 });
    expect(await store.listReleases()).toEqual([]);
    expect(blobs.files.size).toBe(0);
  });
});

describe("what it sends", () => {
  it("becomes a published release, in parts, with its line in the audit log and nothing left behind", async () => {
    const data = theme("1.6.0", PART_BYTES + 10);
    expect(await send("1.6.0", data)).toMatchObject({ status: 201, body: { status: "published" } });
    const release = latestRelease(await store.listReleases(), "yalla_theme")!;
    expect(release).toMatchObject({ product: "yalla_theme", version: "1.6.0", published: true, sha256: sha(data), size: data.length, changelog: "- A new look.", requiresWp: "6.0", testedWp: "6.8" });
    expect([...blobs.files.keys()]).toEqual([release.blobKey]);
    expect(release.blobKey).toMatch(/^plugin\/yalla-1\.6\.0-/);
    const entries = (await store.listAuditEntries({ limit: 10, offset: 0 } as never)).items;
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ actorId: null, actorEmail: "GitHub: someone", action: "release.upload", summary: "Uploaded yalla 1.6.0 and published it (run 77)" });
  });

  it("sent again is left as it is; a draft is published; another file is refused", async () => {
    const data = theme("1.6.0");
    expect(await send("1.6.0", data, { publish: false })).toMatchObject({ status: 201, body: { status: "draft" } });
    expect(latestRelease(await store.listReleases(), "yalla_theme")).toBeNull();
    expect(await send("1.6.0", data, { publish: false })).toMatchObject({ status: 200, body: { status: "draft" } });
    expect(await send("1.6.0", data)).toMatchObject({ status: 200, body: { status: "published" } });
    expect(await send("1.6.0", data)).toMatchObject({ status: 200, body: { status: "published" } });
    expect(await store.listReleases()).toHaveLength(1);
    expect(await send("1.6.0", theme("1.6.0"))).toMatchObject({ status: 409, body: { code: "version_exists" } });
  });

  it("is refused when the zip is another version or another product, or a part is missing or wrong", async () => {
    expect(await send("1.6.1", theme("1.6.0"))).toMatchObject({ status: 409, body: { message: "The zip is version 1.6.0, not 1.6.1." } });
    expect(await send("1.6.0", theme("1.6.0"), { product: "yalla_lms" })).toMatchObject({ status: 409, body: { code: "upload_refused" } });
    const data = theme("1.6.0");
    const by = await token();
    const opened = await call("POST", [], fields("1.6.0", data), by);
    const id = String(opened.body.id);
    expect(await call("PUT", [id, "0"], data.subarray(1), by)).toMatchObject({ status: 409, body: { code: "part_refused" } });
    expect(await call("PUT", [id, "9"], data, by)).toMatchObject({ status: 409 });
    expect(await call("PUT", [id, "x"], data, by)).toMatchObject({ status: 404 });
    expect(await call("PUT", [id, "0"], Buffer.alloc(PART_BYTES + 1), by)).toMatchObject({ status: 409 });
    expect(await call("POST", [id], fields("1.6.0", data), by)).toMatchObject({ status: 409, body: { message: expect.stringContaining("missing") } });
    expect(await store.listReleases()).toEqual([]);
  });

  it("belongs to the run that opened it", async () => {
    const data = theme("1.6.0");
    const opened = await call("POST", [], fields("1.6.0", data), await token());
    const other = await token({ run_id: "78" });
    expect(await call("PUT", [String(opened.body.id), "0"], data, other)).toMatchObject({ status: 409, body: { message: "This upload wasn't found. Start it again." } });
  });

  it("needs every field right", async () => {
    const by = await token();
    const data = theme("1.6.0");
    for (const wrong of [{ product: "woo" }, { version: "one" }, { changelog: "" }, { publish: "yes" }, { tested_wp: "" }, { size: 40 * 1024 * 1024 }, { sha256: "x" }]) {
      expect(await call("POST", [], fields("1.6.0", data, wrong), by), JSON.stringify(wrong)).toMatchObject({ status: 400 });
    }
    expect(blobs.files.size).toBe(0);
  });
});
