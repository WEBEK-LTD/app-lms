import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";

describe("326.6 the build fits the memory of Netlify's machine", () => {
  it("makes the pages with one worker: one per core, beside the compiler's memory, took it past the machine's", () => {
    expect(nextConfig.experimental?.cpus).toBe(1);
  });

  it("writes no source maps: nothing reads them, and they took a GB or more to make", () => {
    expect(nextConfig.experimental?.turbopackSourceMaps).toBe(false);
  });
});
