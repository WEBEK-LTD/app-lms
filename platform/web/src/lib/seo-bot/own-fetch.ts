import type { Fetcher } from "./fetcher";

/**
 * 282 Where the bot reads our own pages from. The public address (yallapp.com.tr)
 * goes through a server in front of Netlify that never let the bot's requests
 * from Netlify's servers through: Netlify's request log shows none of them, and
 * every page came back as an error. On Netlify the pages are read from this
 * deploy's own address instead (DEPLOY_URL, else DEPLOY_PRIME_URL), the same
 * pages a visitor gets; the report still names the public addresses.
 */
export function ownReadBase(env: Record<string, string | undefined> = process.env): string | null {
  for (const raw of [env.DEPLOY_URL, env.DEPLOY_PRIME_URL]) {
    const url = raw?.trim().replace(/\/+$/, "");
    if (url && /^https:\/\/[^/]+$/.test(url)) return url;
  }
  return null;
}

/** A fetcher for our own pages: an address under `base` is read from `own` (when there is one), anything else as given. */
export function ownSiteFetch(base: string, own: string | null, fetcher: Fetcher = (url, init) => fetch(url, init)): Fetcher {
  const root = base.replace(/\/+$/, "");
  return (url, init) => fetcher(own && (url === root || url.startsWith(`${root}/`) || url.startsWith(`${root}?`)) ? `${own}${url.slice(root.length)}` : url, init);
}
