import { getBlobStore } from "../../blobs";
import { newId } from "../../crypto/tokens";
import { imageType } from "../../images";
import { hitRateLimit, RATE_LIMITS } from "../../rate-limit";
import { bodyObject, invalid, rateLimited, type OwnerContext, type OwnerResult } from "../http";
import { appScope } from "../sales";

/**
 * 310 Photos on their way from the phone to an entry: each is sent on its own
 * (a list of them would be over a request's size), waits here, and is handed
 * to the dashboard's action as the browser's file input would. One that is
 * never saved is deleted by the daily job after a day.
 */

/** The dashboard's forms take up to 3 MB each; the phone makes them smaller first. */
export const PICTURE_MAX = 3 * 1024 * 1024;
const PREFIX = "owner-pictures/";
const ID = /^(\d{8})-[0-9a-f-]{36}$/;
const keyOf = (clientId: string, id: string) => `${PREFIX}${id.slice(0, 8)}/${clientId}/${id}`;

export async function uploadPicture(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  appScope(ctx, params.app_id);
  const limit = await hitRateLimit(ctx.deps.store, RATE_LIMITS.ownerPictures, ctx.user.id, ctx.deps.now);
  if (!limit.allowed) throw rateLimited(limit.retryAfter);
  const content = bodyObject(ctx.req.body).content;
  const data = typeof content === "string" ? Buffer.from(content, "base64") : Buffer.alloc(0);
  if (data.length > PICTURE_MAX) throw invalid({ content: "Each photo can be up to 3 MB." });
  const type = imageType(data);
  if (!type) throw invalid({ content: "Photos must be PNG or JPEG files." });
  const id = `${ctx.deps.now.toISOString().slice(0, 10).replace(/-/g, "")}-${newId()}`;
  await getBlobStore().put(keyOf(ctx.client.id, id), data, type.contentType);
  return { status: 201, body: { id } };
}

/** The waiting photos of these IDs, as files; one that isn't there any more says so. */
export async function waitingPictures(ctx: OwnerContext, ids: readonly string[]): Promise<File[]> {
  const files: File[] = [];
  for (const id of ids) {
    const found = ID.test(id) ? await getBlobStore().get(keyOf(ctx.client.id, id)) : null;
    if (!found) throw invalid(undefined, "A photo didn't arrive. Add it again.");
    files.push(new File([new Uint8Array(found.data)], `${id}.${found.contentType === "image/png" ? "png" : "jpg"}`, { type: found.contentType }));
  }
  return files;
}

export async function forgetPictures(ctx: OwnerContext, ids: readonly string[]): Promise<void> {
  await Promise.all(ids.map((id) => getBlobStore().delete(keyOf(ctx.client.id, id)).catch(() => undefined)));
}

/** Once a day: the photos of the days before yesterday that nobody saved. */
export async function purgeWaitingPictures(now: Date): Promise<number> {
  const store = getBlobStore();
  const keep = new Date(now.getTime() - 86_400_000).toISOString().slice(0, 10).replace(/-/g, "");
  const old = (await store.list(PREFIX)).filter((key) => key.slice(PREFIX.length, PREFIX.length + 8) < keep).slice(0, 500);
  for (const key of old) await store.delete(key);
  return old.length;
}
