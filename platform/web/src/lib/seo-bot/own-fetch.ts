import { isNetlifyAddress } from "../seo";
import type { Fetcher } from "./fetcher";

/**
 * 282 Where the bot reads our own pages from. The public address (yallapp.com.tr)
 * goes through a server in front of Netlify that lets few of the bot's requests
 * from Netlify's servers through (Netlify's request log has 6 to 22 of about 606
 * pages a run); the rest came back as errors. So the pages are read from Netlify
 * itself, the address that server passes visitors on to, and the report still
 * names the public addresses.
 *
 * DEPLOY_URL, else DEPLOY_PRIME_URL, are this deploy's own addresses, but Netlify
 * sets them while it builds, not where the site runs. There it sets only `URL`,
 * the site's main address: yallapp.netlify.app, on the live site and on previews.
 * Were the domain added in Netlify, `URL` would be the public address, so only a
 * Netlify address is taken; with none (local runs, tests), null: the public one.
 */
export function ownReadBase(env: Record<string, string | undefined> = process.env): string | null {
  for (const raw of [env.DEPLOY_URL, env.DEPLOY_PRIME_URL, env.URL]) {
    const url = raw?.trim().replace(/\/+$/, "");
    if (url && /^https:\/\/[^/]+$/.test(url) && isNetlifyAddress(url)) return url;
  }
  return null;
}

/** A fetcher for our own pages: an address under `base` is read from `own` (when there is one), anything else as given. */
export function ownSiteFetch(base: string, own: string | null, fetcher: Fetcher = (url, init) => fetch(url, init)): Fetcher {
  const root = base.replace(/\/+$/, "");
  return (url, init) => fetcher(own && (url === root || url.startsWith(`${root}/`) || url.startsWith(`${root}?`)) ? `${own}${url.slice(root.length)}` : url, init);
}
