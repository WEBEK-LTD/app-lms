import { SIGNATURE_METHODS, type SignatureMethod } from "./types";

/**
 * 252 The signature as the signing page sends it: a PNG data URL drawn on
 * the page (typed in a handwriting font, drawn with a mouse or pen, or by
 * touch). Checked here whatever the page sent: a real PNG, not too big.
 */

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
  return bytes;
}
