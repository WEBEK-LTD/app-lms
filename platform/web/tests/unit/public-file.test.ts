import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { readPublicFile } from "@/lib/demo/public-file";

/**
 * 239 The demos' photos are left out of Netlify's server function: read
 * from public/ on disk where it's there, else fetched from the deploy's own
 * address (DEPLOY_URL first).
 */

afterEach(() => vi.unstubAllEnvs());

describe("public files", () => {
  it("reads a file from public/ on disk, with no request", async () => {
    const fetcher = vi.fn();
    const file = await readPublicFile("demo-photos/bakery.jpg", fetcher as unknown as typeof fetch);
    expect(file.equals(readFileSync(path.join(process.cwd(), "public/demo-photos/bakery.jpg")))).toBe(true);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("fetches one that isn't on disk from this deploy's address, then the site's", async () => {
    vi.stubEnv("DEPLOY_URL", "https://abc--yallapp.netlify.app/");
    vi.stubEnv("URL", "https://yallapp.netlify.app");
    const fetcher = vi.fn(async (url: string) => (url.startsWith("https://abc--") ? new Response("nope", { status: 404 }) : new Response(new Uint8Array([1, 2, 3]))));
    const file = await readPublicFile("demo-photos/not-on-disk.jpg", fetcher as unknown as typeof fetch);
    expect([...file]).toEqual([1, 2, 3]);
    expect(fetcher.mock.calls.map(([url]) => url)).toEqual(["https://abc--yallapp.netlify.app/demo-photos/not-on-disk.jpg", "https://yallapp.netlify.app/demo-photos/not-on-disk.jpg"]);
  });

  it("says where it looked when the file is nowhere, and refuses paths outside public/", async () => {
    vi.stubEnv("DEPLOY_URL", "https://abc--yallapp.netlify.app");
    const fetcher = vi.fn(async () => new Response("", { status: 404 }));
    await expect(readPublicFile("demo-photos/missing.jpg", fetcher as unknown as typeof fetch)).rejects.toThrow(/not on disk nor served/);
    await expect(readPublicFile("../package.json")).rejects.toThrow("Not a public file");
    await expect(readPublicFile("demo-photos/../../src/lib/env.jpg")).rejects.toThrow("Not a public file");
    await expect(readPublicFile("/etc/passwd.jpg")).rejects.toThrow("Not a public file");
  });
});
