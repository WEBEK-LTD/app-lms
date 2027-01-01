import { getBlobStore } from "../../blobs";
import { newId } from "../../crypto/tokens";
import type { DataStore } from "../../data/store";
import { imageType } from "../../images";
import { hitRateLimit, RATE_LIMITS } from "../../rate-limit";
import { bodyObject, invalid, rateLimited, type OwnerContext, type OwnerResult } from "../http";
import { appScope } from "../sales";

/**
 * 315 Photos on their way from the phone to an entry: each is sent on its own
 * (a list of them would be over a request's size), waits here, and is handed
 * to the dashboard's action as the browser's file input would. One that is
 * never saved is deleted by the daily job after a day.
 *
 * 326 Files too (a CSV, a PDF, a key), in parts when they are large.
 */

/** The dashboard's forms take up to 3 MB each; the phone makes them smaller first. */
export const PICTURE_MAX = 3 * 1024 * 1024;
/** 326 A file, in parts of up to 3 MB. */
export const FILE_MAX = 30 * 1024 * 1024;
const PARTS_MAX = 10;
const PREFIX = "owner-pictures/";
const ID = /^(\d{8})-[0-9a-f-]{36}$/;

/** Whose uploads they are: only the same account's, or the same person of the team's, can use them. */
export interface Place {
  key: string;
  /** Who is counted. */
  who: string;
  store: DataStore;
  now: Date;
}
export const ownerPlace = (ctx: OwnerContext): Place => ({ key: ctx.client.id, who: (ctx.staff ?? ctx.user).id, store: ctx.deps.store, now: ctx.deps.now });

const keyOf = (place: Place, id: string) => `${PREFIX}${id.slice(0, 8)}/${place.key}/${id}`;
const newUpload = (place: Place) => `${place.now.toISOString().slice(0, 10).replace(/-/g, "")}-${newId()}`;

async function counted(place: Place): Promise<void> {
  const limit = await hitRateLimit(place.store, RATE_LIMITS.ownerPictures, place.who, place.now);
  if (!limit.allowed) throw rateLimited(limit.retryAfter);
}

const bytes = (content: unknown) => (typeof content === "string" ? Buffer.from(content, "base64") : Buffer.alloc(0));

export async function keepPicture(place: Place, body: unknown): Promise<OwnerResult> {
  await counted(place);
  const data = bytes(bodyObject(body).content);
  if (data.length > PICTURE_MAX) throw invalid({ content: "Each photo can be up to 3 MB." });
  const type = imageType(data);
  if (!type) throw invalid({ content: "Photos must be PNG or JPEG files." });
  const id = newUpload(place);
  await getBlobStore().put(keyOf(place, id), data, type.contentType);
  return { status: 201, body: { id } };
}

/** 326 `{name, content, part, parts, id}`: the first part gives the ID the others carry. */
export async function keepFile(place: Place, sent: unknown): Promise<OwnerResult> {
  await counted(place);
  const body = bodyObject(sent);
  const name = typeof body.name === "string" ? body.name.replace(/[\\/\u0000-\u001f]/g, "-").trim().slice(0, 150) : "";
  const part = Number(body.part ?? 0);
  const parts = Number(body.parts ?? 1);
  const data = bytes(body.content);
  if (!name || !Number.isInteger(part) || !Number.isInteger(parts) || parts < 1 || parts > PARTS_MAX || part < 0 || part >= parts || !data.length || data.length > PICTURE_MAX) throw invalid();
  if (part > 0 && !(typeof body.id === "string" && ID.test(body.id))) throw invalid();
  const id = part > 0 ? (body.id as string) : newUpload(place);
  const store = getBlobStore();
  if (part > 0 && !(await store.get(`${keyOf(place, id)}.0`))) throw invalid();
  await store.put(`${keyOf(place, id)}.${part}`, data, "application/octet-stream");
  if (part === 0) await store.put(keyOf(place, id), Buffer.from(JSON.stringify({ name, parts })), "application/json");
  return { status: 201, body: { id } };
}

const TYPES: Record<string, string> = { csv: "text/csv", txt: "text/plain", pdf: "application/pdf", json: "application/json", zip: "application/zip", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", ttf: "font/ttf", otf: "font/otf", mp4: "video/mp4" };

async function waitingOne(place: Place, id: string): Promise<File | null> {
  const store = getBlobStore();
  const found = ID.test(id) ? await store.get(keyOf(place, id)) : null;
  if (!found) return null;
  if (found.contentType !== "application/json") return new File([new Uint8Array(found.data)], `${id}.${found.contentType === "image/png" ? "png" : "jpg"}`, { type: found.contentType });
  const { name, parts } = JSON.parse(Buffer.from(found.data).toString("utf8")) as { name: string; parts: number };
  const all = await Promise.all(Array.from({ length: parts }, (_, n) => store.get(`${keyOf(place, id)}.${n}`)));
  if (all.some((p) => !p)) return null;
  const data = Buffer.concat(all.map((p) => Buffer.from(p!.data)));
  return new File([new Uint8Array(data)], name, { type: TYPES[name.split(".").pop()!.toLowerCase()] ?? "application/octet-stream" });
}

/** The waiting photos and files of these IDs; one that isn't there any more says so. */
export async function waitingUploads(place: Place, ids: readonly string[]): Promise<File[]> {
  const files: File[] = [];
  for (const id of ids) {
    const file = await waitingOne(place, id);
    if (!file) throw invalid(undefined, "A photo didn't arrive. Add it again.");
    files.push(file);
  }
  return files;
}

export async function forgetUploads(place: Place, ids: readonly string[]): Promise<void> {
  const store = getBlobStore();
  for (const id of ids) {
    if (!ID.test(id)) continue;
    const found = await store.get(keyOf(place, id)).catch(() => null);
    const parts = found?.contentType === "application/json" ? PARTS_MAX : 0;
    await Promise.all([keyOf(place, id), ...Array.from({ length: parts }, (_, n) => `${keyOf(place, id)}.${n}`)].map((key) => store.delete(key).catch(() => undefined)));
  }
}

export async function uploadPicture(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  appScope(ctx, params.app_id);
  return keepPicture(ownerPlace(ctx), ctx.req.body);
}
export async function uploadFile(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  appScope(ctx, params.app_id);
  return keepFile(ownerPlace(ctx), ctx.req.body);
}

/** Once a day: what was sent before yesterday and nobody saved. */
export async function purgeWaitingPictures(now: Date): Promise<number> {
  const store = getBlobStore();
  const keep = new Date(now.getTime() - 86_400_000).toISOString().slice(0, 10).replace(/-/g, "");
  const old = (await store.list(PREFIX)).filter((key) => key.slice(PREFIX.length, PREFIX.length + 8) < keep).slice(0, 500);
  for (const key of old) await store.delete(key);
  return old.length;
}
