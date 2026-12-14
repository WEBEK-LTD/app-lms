import "server-only";
import { getBlobStore, type BlobStore } from "../blobs";
import { sha256Hex } from "../crypto/tokens";
import { googleFontsTestUrl } from "../env";
import { FONTS_COMMIT, fontFileAt, googleFontsSource } from "./catalog";

/**
 * 97.1 A free font's file, served from Yallapp: copied once from
 * github.com/google/fonts at the catalog's commit (so it never changes) and
 * kept in the file store. Only the catalog's files are ever fetched.
 */

const MAX_BYTES = 5 * 1024 * 1024;
const TIMEOUT_MS = 15_000;
/**
 * 268.1 How long the file store may take to answer. A file store that hangs
 * held every font request until the host's 30-second limit (504s all week);
 * now a slow store is skipped: the file is fetched (or served) without it.
 */
const STORE_TIMEOUT_MS = 4_000;

/** `work`, or `fallback` once `ms` have gone by (logged, so the host's logs say which step was slow). */
async function within<T>(work: Promise<T>, ms: number, fallback: T, step: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<T>((resolve) => {
    timer = setTimeout(() => {
      console.warn(`fonts: the file store's ${step} took over ${ms} ms; going on without it`);
      resolve(fallback);
    }, ms);
  });
  try {
    return await Promise.race([work.catch((error: unknown) => {
      console.warn(`fonts: the file store's ${step} failed: ${error instanceof Error ? error.message : String(error)}`);
      return fallback;
    }), late]);
  } finally {
    clearTimeout(timer);
  }
}

export interface FontFileBody {
  data: Buffer;
  contentType: "font/ttf" | "font/otf";
}

/** TrueType (or a TrueType collection's single font) and OpenType (CFF) files, by their first bytes. */
export function fontTypeOf(data: Buffer): FontFileBody["contentType"] | null {
  if (data.length < 12) return null;
  const tag = data.subarray(0, 4);
  if (tag.equals(Buffer.from([0, 1, 0, 0])) || tag.toString("latin1") === "true") return "font/ttf";
  if (tag.toString("latin1") === "OTTO") return "font/otf";
  return null;
}

function blobKey(dir: string, file: string): string {
  return `fonts/${FONTS_COMMIT.slice(0, 12)}/${dir}/${sha256Hex(file).slice(0, 32)}`;
}

/** The file `file` of the family in `dir`: null when the catalog has no such file, "unavailable" when it can't be had now. */
export async function freeFontFile(
  dir: string,
  file: string,
  deps: { blobs?: BlobStore; fetcher?: typeof fetch; storeTimeoutMs?: number } = {},
): Promise<FontFileBody | "unavailable" | null> {
  if (!fontFileAt(dir, file)) return null;
  const blobs = deps.blobs ?? getBlobStore();
  const key = blobKey(dir, file);
  const storeMs = deps.storeTimeoutMs ?? STORE_TIMEOUT_MS;
  const kept = await within(blobs.get(key), storeMs, null, "read");
  if (kept) return { data: kept.data, contentType: kept.contentType === "font/otf" ? "font/otf" : "font/ttf" };
  const test = googleFontsTestUrl();
  const url = test ? googleFontsSource(dir, file, test) : googleFontsSource(dir, file);
  const response = await (deps.fetcher ?? fetch)(url, { redirect: "error", signal: AbortSignal.timeout(TIMEOUT_MS) }).catch((error: unknown) => {
    console.warn(`fonts: fetching ${dir}/${file} failed: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  });
  if (!response?.ok) {
    if (response) console.warn(`fonts: fetching ${dir}/${file} answered ${response.status}`);
    return "unavailable";
  }
  const declared = Number(response.headers.get("content-length") ?? 0);
  if (declared > MAX_BYTES) return "unavailable";
  const data = Buffer.from(await response.arrayBuffer());
  const contentType = data.length <= MAX_BYTES ? fontTypeOf(data) : null;
  if (!contentType) return "unavailable";
  await within(blobs.put(key, data, contentType), storeMs, undefined, "write");
  return { data, contentType };
}
