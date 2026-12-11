import { crc32, deflateSync } from "node:zlib";
import type { QrCode } from "./qr";

/**
 * 262 A QR code (lib/qr.ts) as a PNG file to print: black modules on white,
 * with the quiet zone, each module a square of whole pixels, about `target`
 * pixels a side. A greyscale image of one byte a pixel, made here (no image
 * library).
 */
export function qrPng(code: QrCode, target = 1024, margin = 4): Buffer {
  const modules = code.size + margin * 2;
  const scale = Math.max(1, Math.floor(target / modules));
  const side = modules * scale;
  const raw = Buffer.alloc((side + 1) * side, 255);
  for (let y = 0; y < side; y++) {
    const row = y * (side + 1);
    raw[row] = 0; // No filter.
    const my = Math.floor(y / scale) - margin;
    for (let x = 0; x < side; x++) {
      const mx = Math.floor(x / scale) - margin;
      if (my >= 0 && my < code.size && mx >= 0 && mx < code.size && code.modules[my]![mx]) raw[row + 1 + x] = 0;
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(side, 0);
  header.writeUInt32BE(side, 4);
  header[8] = 8; // Bits per pixel.
  header[9] = 0; // Greyscale.
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", header), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

function chunk(type: string, data: Buffer): Buffer {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body) >>> 0, 0);
  return Buffer.concat([length, body, crc]);
}
