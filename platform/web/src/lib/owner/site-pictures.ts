import { inflateSync } from "node:zlib";
import { imageSize, imageType } from "../images";
import { readCapped } from "../market/photos";
import { safeFetch } from "../net/safe-fetch";

/**
 * 306 The pictures of a website order's products on paper. They are on the
 * shop's own site, or wherever it keeps its pictures, so they are read as
 * anything from outside is: over connections checked to be public
 * (lib/net/safe-fetch.ts), a few of them, small and quickly, and only a
 * JPEG or a PNG PDFKit can draw. One that can't be read is left out, never
 * the sheet.
 */

const MOST_PICTURES = 12;
const MOST_BYTES = 4 * 1024 * 1024;
const WAIT_MS = 5000;
/** A PNG's pixels: PDFKit unpacks one with transparency whole, all of an order's at once. */
const MOST_PIXELS = 1600 * 1600;

/** Reads one order's pictures by their addresses, the first `MOST_PICTURES` asked for; null for one it can't. */
export function sitePictureReader(fetcher: (url: string, init?: RequestInit) => Promise<Response> = safeFetch): (url: string) => Promise<Buffer | null> {
  let asked = 0;
  return async (url) => {
    if (++asked > MOST_PICTURES) return null;
    try {
      const response = await fetcher(url, { signal: AbortSignal.timeout(WAIT_MS), headers: { accept: "image/jpeg,image/png" } });
      if (!response.ok) {
        await response.body?.cancel().catch(() => undefined);
        return null;
      }
      const read = await readCapped(response, MOST_BYTES);
      const data = read && Buffer.from(read);
      return data && drawable(data) ? data : null;
    } catch {
      return null;
    }
  };
}

function drawable(data: Buffer): boolean {
  const type = imageType(data)?.extension;
  return type === "jpg" ? imageSize(data) !== null : type === "png" && soundPng(data);
}

/** The values a pixel has, by the PNG's colour type. */
const CHANNELS: Record<number, number> = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };

/**
 * Whether a PNG unpacks to exactly what its header says. PDFKit unpacks one
 * with transparency after `image()` returned, where a broken one can't be
 * caught any more: it would stop the server, not only this picture. An
 * interlaced one, or one of less than 8 bits, is left out too.
 */
export function soundPng(data: Buffer): boolean {
  const size = imageSize(data);
  if (!size || data.length < 33 || !size.width || !size.height || size.width * size.height > MOST_PIXELS) return false;
  const bits = data[24]!;
  const channels = CHANNELS[data[25]!];
  if ((bits !== 8 && bits !== 16) || !channels || data[28] !== 0) return false;
  const parts: Buffer[] = [];
  let ended = false;
  for (let at = 8; !ended && at + 12 <= data.length; ) {
    const length = data.readUInt32BE(at);
    const type = data.toString("latin1", at + 4, at + 8);
    // A part longer than the file, or a second header saying another size.
    if (at + 12 + length > data.length || (type === "IHDR") !== (at === 8)) return false;
    if (type === "IDAT") parts.push(data.subarray(at + 8, at + 8 + length));
    ended = type === "IEND";
    at += 12 + length;
  }
  if (!ended) return false;
  const row = (size.width * channels * bits) / 8 + 1;
  try {
    // Never more than the picture can hold: a "zip bomb" stops here.
    const pixels = inflateSync(Buffer.concat(parts), { maxOutputLength: row * size.height });
    if (pixels.length !== row * size.height) return false;
    for (let at = 0; at < pixels.length; at += row) if (pixels[at]! > 4) return false;
    return true;
  } catch {
    return false;
  }
}
