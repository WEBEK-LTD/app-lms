/** PNG or JPEG, from the file's first bytes; null for anything else. */
export function imageType(data: Buffer): { contentType: string; extension: string } | null {
  if (data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { contentType: "image/png", extension: "png" };
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return { contentType: "image/jpeg", extension: "jpg" };
  return null;
}

/** A PNG's or JPEG's width and height in pixels, from its header; null when they can't be read. */
export function imageSize(data: Buffer): { width: number; height: number } | null {
  const type = imageType(data);
  if (type?.extension === "png") {
    if (data.length < 24 || data.toString("ascii", 12, 16) !== "IHDR") return null;
    return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) };
  }
  if (type?.extension !== "jpg") return null;
  // The first start-of-frame marker (SOF0 to SOF15, not DHT, JPG or DAC) carries the size.
  let at = 2;
  while (at + 9 <= data.length) {
    if (data[at] !== 0xff) return null;
    const marker = data[at + 1] ?? 0;
    if (marker === 0xff) {
      at += 1;
      continue;
    }
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      at += 2;
      continue;
    }
    const length = data.readUInt16BE(at + 2);
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { height: data.readUInt16BE(at + 5), width: data.readUInt16BE(at + 7) };
    }
    if (length < 2) return null;
    at += 2 + length;
  }
  return null;
}
