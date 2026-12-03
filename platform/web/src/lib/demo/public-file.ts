import { readFile } from "node:fs/promises";
import path from "node:path";
import { appUrl } from "../env";

/**
 * 239 A file of public/ (the demos' photos), read at run time. Netlify serves
 * public/ as static files and the server function carries none of it
 * (next.config.ts leaves public/ out of the trace: Netlify's functions hold
 * at most 250 MB, and the photos alone were about 70 MB). Where the file is
 * on disk (development, tests, a self-hosted server) it's read from there;
 * on Netlify it's fetched from this deploy's own address (DEPLOY_URL, else
 * the site's), as a browser would.
 */

const SAFE = /^[a-z0-9][a-z0-9/_.-]*\.(jpg|png|webp)$/i;

/** The addresses public/ is served at, this deploy's first. */
function bases(): string[] {
  const env = process.env;
  const all = [env.DEPLOY_URL, env.DEPLOY_PRIME_URL, env.URL, appUrl()];
  return [...new Set(all.filter((u): u is string => !!u && /^https?:\/\//.test(u)).map((u) => u.replace(/\/+$/, "")))];
}

/** `rel` is a path under public/, like "demo-photos/bakery.jpg". */
export async function readPublicFile(rel: string, fetcher: typeof fetch = fetch): Promise<Buffer> {
  if (!SAFE.test(rel) || rel.split("/").includes("..")) throw new Error(`Not a public file: ${rel}`);
  try {
    return await readFile(path.join(process.cwd(), "public", rel));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  let last = "";
  for (const base of bases()) {
    try {
      const response = await fetcher(`${base}/${rel}`, { signal: AbortSignal.timeout(10_000), redirect: "follow" });
      if (response.ok) return Buffer.from(await response.arrayBuffer());
      last = `${base}: ${response.status}`;
    } catch (error) {
      last = `${base}: ${error instanceof Error ? error.message : String(error)}`;
    }
  }
  throw new Error(`public/${rel} is not on disk nor served (${last || "no site address"})`);
}
