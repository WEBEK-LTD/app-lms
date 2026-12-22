import { z } from "zod";
import { decrypt, encrypt } from "../crypto/encryption";

/**
 * 283.11 A build's calls to Google Play with Yallapp's account. The build job
 * asks for one of the few steps an upload needs; the platform makes the call,
 * for this build's package and version only, with a token the job never sees.
 * Files come in parts (Google's resumable upload), as a request to the
 * platform can't carry a whole App Bundle.
 */

/** Google takes parts in multiples of 256 KB; a request to the platform holds a little over 4 MB. */
export const PART_BYTES = 3 * 1024 * 1024;
const MAX_BUNDLE = 200 * 1024 * 1024;
const MAX_IMAGE = 15 * 1024 * 1024;

/** Google takes its time over a whole App Bundle and over sending an edit; a request to the platform may last a minute. */
const SLOW = 55_000;

const EDIT = "[A-Za-z0-9_-]{1,64}";
const LANG = "[a-z]{2,3}(?:-[A-Za-z0-9]{2,4})?";
export const PLAY_IMAGE_TYPES = ["icon", "featureGraphic", "phoneScreenshots", "sevenInchScreenshots", "tenInchScreenshots"] as const;
const IMAGE = PLAY_IMAGE_TYPES.join("|");

const releaseSchema = z.object({ status: z.enum(["completed", "inProgress", "draft"]), fraction: z.number().min(0.01).max(0.99).nullable() }).strict();
const listingSchema = z.object({ title: z.string().min(1).max(30), short_description: z.string().min(1).max(80), full_description: z.string().min(1).max(4000) }).strict();
const uploadSchema = z.union([
  z.object({ kind: z.literal("bundle"), size: z.number().int().min(1).max(MAX_BUNDLE) }).strict(),
  z.object({ kind: z.literal("image"), language: z.string().regex(new RegExp(`^${LANG}$`)), type: z.enum(PLAY_IMAGE_TYPES), content_type: z.enum(["image/png", "image/jpeg"]), size: z.number().int().min(1).max(MAX_IMAGE) }).strict(),
]);

export interface RelayContext {
  buildId: string;
  packageName: string;
  versionCode: number;
  api: string;
  token(): Promise<string>;
  key: Buffer;
  fetcher?: typeof fetch;
}

export interface RelayRequest {
  method: string;
  /** What follows /google-play/ . */
  path: string;
  /** A JSON body, read only for the steps that take one. */
  json(): Promise<unknown>;
  /** A part's bytes. */
  bytes(): Promise<ArrayBuffer>;
  upload: string | null;
  range: string | null;
}

export interface RelayAnswer {
  status: number;
  body: unknown;
}

const refuse = (status: number, code: string, message: string): RelayAnswer => ({ status, body: { code, message } });
const NOT_FOUND = refuse(404, "not_found", "There's no such Google Play step.");
const uploadContext = (buildId: string) => `build:${buildId}:google-play-upload`;

/** Whether an upload's address is Google's: the API it was started on, or another of its API hosts (its guides show www.googleapis.com). */
export function googleUploadUrl(location: string, api: string): boolean {
  let url: URL;
  try {
    url = new URL(location);
  } catch {
    return false;
  }
  return url.origin === new URL(api).origin || (url.protocol === "https:" && url.port === "" && url.hostname.endsWith(".googleapis.com"));
}

/** Google's answer for the build: its refusals as 422 (asking again won't help), its bad moments as 502 (it will). */
function googleRefused(status: number, text: string): RelayAnswer {
  let message = "";
  try {
    message = String((JSON.parse(text) as { error?: { message?: unknown } }).error?.message ?? "");
  } catch {
    // Not JSON: the status says enough.
  }
  const passing = status === 429 || status >= 500;
  return refuse(passing ? 502 : 422, passing ? "google_play_busy" : "google_play_refused", `Google Play answered ${status}${message ? `: ${message.slice(0, 500)}` : "."}`);
}

export async function relayToGooglePlay(context: RelayContext, request: RelayRequest): Promise<RelayAnswer> {
  const app = `androidpublisher/v3/applications/${encodeURIComponent(context.packageName)}`;
  const base = `${context.api}/${app}/edits`;
  const fetcher = context.fetcher ?? fetch;
  let token: string;
  try {
    token = await context.token();
  } catch (error) {
    console.error("[google-play] Yallapp's account couldn't sign in:", error instanceof Error ? error.message : error);
    return refuse(502, "google_sign_in", "Yallapp's Google Play account couldn't sign in just now.");
  }
  const send = (url: string, init: RequestInit = {}, timeout = SLOW) =>
    fetcher(url, { ...init, redirect: "manual", headers: { authorization: `Bearer ${token}`, ...(init.headers as Record<string, string> | undefined) }, signal: AbortSignal.timeout(timeout) });
  const call = async (method: string, url: string, body?: unknown): Promise<{ ok: boolean; status: number; text: string }> => {
    const response = await send(url, { method, ...(body === undefined ? {} : { body: JSON.stringify(body), headers: { "content-type": "application/json" } }) });
    return { ok: response.ok, status: response.status, text: await response.text().catch(() => "") };
  };
  const answer = (result: { ok: boolean; status: number; text: string }, pick: (body: Record<string, unknown>) => unknown): RelayAnswer => {
    if (!result.ok) return googleRefused(result.status, result.text);
    let body: Record<string, unknown> = {};
    try {
      body = JSON.parse(result.text || "{}") as Record<string, unknown>;
    } catch {
      // An empty answer (a deletion).
    }
    return { status: 200, body: pick(body) };
  };
  const at = (pattern: string) => new RegExp(`^${pattern}$`).exec(request.path);
  const { method } = request;
  let m: RegExpExecArray | null;

  try {
    if (method === "POST" && request.path === "edits") return answer(await call("POST", base, {}), (b) => ({ id: b.id }));
    if (method === "DELETE" && (m = at(`edits/(${EDIT})`))) return answer(await call("DELETE", `${base}/${m[1]}`), () => ({}));

    if (method === "POST" && (m = at(`edits/(${EDIT})/commit`))) {
      const url = `${base}/${m[1]}:commit`;
      const first = await call("POST", url, {});
      // Now and then Google wants the button pressed in Play Console: the version is saved, and the build says so.
      if (!first.ok && first.status === 400 && first.text.includes("changesNotSentForReview")) {
        return answer(await call("POST", `${url}?changesNotSentForReview=true`, {}), () => ({ sent_for_review: false }));
      }
      return answer(first, () => ({ sent_for_review: true }));
    }

    if (method === "PUT" && (m = at(`edits/(${EDIT})/tracks/(production|internal)`))) {
      const body = releaseSchema.safeParse(await request.json());
      if (!body.success || (body.data.status === "inProgress") !== (body.data.fraction !== null)) return refuse(400, "invalid_release", "The release isn't in its expected form.");
      const release = { versionCodes: [String(context.versionCode)], status: body.data.status, ...(body.data.fraction === null ? {} : { userFraction: body.data.fraction }) };
      return answer(await call("PUT", `${base}/${m[1]}/tracks/${m[2]}`, { track: m[2], releases: [release] }), () => ({}));
    }

    // Whether this version is on the track: how a job knows a send whose answer got lost went through.
    if (method === "GET" && (m = at(`edits/(${EDIT})/tracks/(production|internal)`))) {
      return answer(await call("GET", `${base}/${m[1]}/tracks/${m[2]}`), (b) => ({
        has_version: ((b.releases ?? []) as { versionCodes?: string[] }[]).some((r) => (r.versionCodes ?? []).includes(String(context.versionCode))),
      }));
    }

    if (method === "PUT" && (m = at(`edits/(${EDIT})/listings/(${LANG})`))) {
      const body = listingSchema.safeParse(await request.json());
      if (!body.success) return refuse(400, "invalid_listing", "The store listing isn't in its expected form.");
      return answer(await call("PUT", `${base}/${m[1]}/listings/${m[2]}`, { language: m[2], title: body.data.title, shortDescription: body.data.short_description, fullDescription: body.data.full_description }), () => ({}));
    }

    if ((method === "GET" || method === "DELETE") && (m = at(`edits/(${EDIT})/listings/(${LANG})/(${IMAGE})`))) {
      return answer(await call(method, `${base}/${m[1]}/listings/${m[2]}/${m[3]}`), (b) =>
        method === "GET" ? { sha256: ((b.images ?? []) as { sha256?: string }[]).map((i) => i.sha256 ?? "") } : {},
      );
    }

    if (method === "POST" && (m = at(`edits/(${EDIT})/uploads`))) {
      const body = uploadSchema.safeParse(await request.json());
      if (!body.success) return refuse(400, "invalid_upload", "The file isn't one Google Play takes.");
      const file = body.data;
      const target = file.kind === "bundle" ? "bundles" : `listings/${file.language}/${file.type}`;
      const response = await send(`${context.api}/upload/${app}/edits/${m[1]}/${target}?uploadType=resumable`, {
        method: "POST",
        body: "",
        headers: { "x-upload-content-type": file.kind === "bundle" ? "application/octet-stream" : file.content_type, "x-upload-content-length": String(file.size) },
      });
      const location = response.headers.get("location");
      if (!response.ok || !location) return googleRefused(response.ok ? 502 : response.status, await response.text().catch(() => ""));
      // Sealed: the job hands it back with each part, and it only works for this build.
      return { status: 200, body: { upload: encrypt(location, context.key, uploadContext(context.buildId)), part_bytes: PART_BYTES } };
    }

    if (method === "PUT" && request.path === "uploads") {
      if (!request.upload || !request.range || !/^bytes (?:\d+-\d+|\*)\/\d+$/.test(request.range)) return refuse(400, "invalid_part", "Say which upload and which part this is.");
      let location: string;
      try {
        location = decrypt(request.upload, context.key, uploadContext(context.buildId));
      } catch {
        return refuse(400, "invalid_part", "This upload isn't this build's.");
      }
      // Only ever Google's own upload address: the token goes nowhere else.
      if (!googleUploadUrl(location, context.api)) return refuse(400, "invalid_part", "This upload isn't Google Play's.");
      const bytes = await request.bytes();
      if (bytes.byteLength > PART_BYTES) return refuse(413, "part_too_large", `Send at most ${PART_BYTES} bytes at a time.`);
      const response = await send(location, { method: "PUT", body: bytes, headers: { "content-range": request.range } });
      if (response.status === 308) {
        const had = /^bytes=0-(\d+)$/.exec(response.headers.get("range") ?? "");
        return { status: 200, body: { done: false, received: had ? Number(had[1]) + 1 : 0 } };
      }
      return answer({ ok: response.ok, status: response.status, text: await response.text().catch(() => "") }, (b) => ({ done: true, version_code: typeof b.versionCode === "number" ? b.versionCode : null }));
    }
  } catch (error) {
    console.error("[google-play] a call didn't go through:", error instanceof Error ? error.message : error);
    return refuse(502, "google_play_busy", "Google Play couldn't be reached just now.");
  }
  return NOT_FOUND;
}
