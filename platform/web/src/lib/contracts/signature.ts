import { inflateSync } from "node:zlib";
import { SIGNATURE_METHODS, type SignatureMethod } from "./types";

/**
 * 252 The signature as the signing page sends it: a PNG data URL drawn on
 * the page (typed in a handwriting font, drawn with a mouse or pen, or by
 * touch). Checked here whatever the page sent: a real PNG, not too big,
 * with ink on it (an empty or filled box is refused).
 */

/** Ink: at least this many dark, visible pixels, and at most this share of the picture. */
const MIN_INK_PIXELS = 40;
const MAX_INK_SHARE = 0.6;

export const MAX_SIGNATURE_BYTES = 300 * 1024;
const MAX_WIDTH = 2400;
const MAX_HEIGHT = 1200;
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

export function isSignatureMethod(value: unknown): value is SignatureMethod {
  return typeof value === "string" && (SIGNATURE_METHODS as readonly string[]).includes(value);
}

/** The PNG's bytes, or null when the data URL isn't a PNG we accept. */
export function signaturePng(dataUrl: string): Buffer | null {
  const match = /^data:image\/png;base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl);
  if (!match) return null;
  const bytes = Buffer.from(match[1]!, "base64");
  if (bytes.length < 33 || bytes.length > MAX_SIGNATURE_BYTES) return null;
  if (!bytes.subarray(0, 8).equals(PNG_MAGIC) || bytes.subarray(12, 16).toString("latin1") !== "IHDR") return null;
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width < 20 || height < 10 || width > MAX_WIDTH || height > MAX_HEIGHT) return null;
  const ink = inkPixels(bytes, width, height);
  if (ink === null || ink < MIN_INK_PIXELS || ink > width * height * MAX_INK_SHARE) return null;
  return bytes;
}

const CHANNELS: Record<number, number> = { 0: 1, 2: 3, 4: 2, 6: 4 };

/**
 * The dark, visible pixels of an 8-bit, non-interlaced PNG (gray, RGB, and
 * either with alpha: what a canvas makes); null for any other PNG, or one
 * that doesn't decode.
 */
export function inkPixels(bytes: Buffer, width: number, height: number): number | null {
  const depth = bytes[24];
  const colour = bytes[25]!;
  const interlace = bytes[28];
  const channels = CHANNELS[colour];
  if (depth !== 8 || interlace !== 0 || !channels) return null;
  const parts: Buffer[] = [];
  for (let at = 8; at + 8 <= bytes.length; ) {
    const length = bytes.readUInt32BE(at);
    const type = bytes.subarray(at + 4, at + 8).toString("latin1");
    if (at + 12 + length > bytes.length) return null;
    if (type === "IDAT") parts.push(bytes.subarray(at + 8, at + 8 + length));
    if (type === "IEND") break;
    at += 12 + length;
  }
  let data: Buffer;
  try {
    // Never more than the picture can hold: a "zip bomb" stops here.
    data = inflateSync(Buffer.concat(parts), { maxOutputLength: (width * channels + 1) * height });
  } catch {
    return null;
  }
  const stride = width * channels;
  if (data.length !== (stride + 1) * height) return null;
  let previous = Buffer.alloc(stride);
  let ink = 0;
  for (let y = 0; y < height; y++) {
    const filter = data[y * (stride + 1)];
    const row = Buffer.from(data.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)));
    for (let i = 0; i < stride; i++) {
      const left = i >= channels ? row[i - channels]! : 0;
      const up = previous[i]!;
      const corner = i >= channels ? previous[i - channels]! : 0;
      let add = 0;
      if (filter === 1) add = left;
      else if (filter === 2) add = up;
      else if (filter === 3) add = (left + up) >> 1;
      else if (filter === 4) {
        const p = left + up - corner;
        const pa = Math.abs(p - left);
        const pb = Math.abs(p - up);
        const pc = Math.abs(p - corner);
        add = pa <= pb && pa <= pc ? left : pb <= pc ? up : corner;
      } else if (filter !== 0) return null;
      row[i] = (row[i]! + add) & 0xff;
    }
    for (let x = 0; x < width; x++) {
      const o = x * channels;
      const alpha = channels === 4 ? row[o + 3]! : channels === 2 ? row[o + 1]! : 255;
      const light = channels >= 3 ? 0.299 * row[o]! + 0.587 * row[o + 1]! + 0.114 * row[o + 2]! : row[o]!;
      if (alpha >= 128 && light < 160) ink++;
    }
    previous = row;
  }
  return ink;
}
