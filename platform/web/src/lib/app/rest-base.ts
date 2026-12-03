/**
 * 241 Where a WordPress site answers the Yallapp plugin's REST routes.
 *
 * WordPress serves them at `<site>/wp-json/yallapp/v1/...` when the host rewrites
 * pretty addresses, and always at `<site>/?rest_route=/yallapp/v1/...`. Some hosts
 * (a LiteSpeed server answering /wp-json/ with its own HTML 404) only serve the
 * second form. The plugin reports its own base (`SiteInfo.rest_base`, 0.4.56), and
 * Yallapp checks which form answers; the app's settings keep the one that works
 * (`hostedSettings.siteRestBase`), for the platform's calls to the site and the
 * app's build (`rest_base`).
 */
import type { App } from "../data/types";

export const REST_NAMESPACE = "/yallapp/v1";
const WP_JSON = "/wp-json";

/** The `/wp-json/` base on a site address (no trailing slash). */
export function wpJsonBase(site: string): string {
  return `${site.trim().replace(/\/+$/, "")}${WP_JSON}${REST_NAMESPACE}`;
}

/** The `?rest_route=` base on a site address. */
export function restRouteBase(site: string): string {
  return `${site.trim().replace(/\/+$/, "")}/?rest_route=${REST_NAMESPACE}`;
}

/** Whether a base is the query form (`?rest_route=/yallapp/v1`). */
export function isRestRouteBase(base: string | null | undefined): boolean {
  return typeof base === "string" && /[?&]rest_route=/.test(base);
}

/**
 * The URL of a route under a base, in either form. `path` starts with `/` and may
 * carry its own query (`/config?platform=android`), which joins the base's with `&`.
 */
export function restUrl(base: string, path: string): string {
  const root = base.trim().replace(/\/+$/, "");
  if (!isRestRouteBase(root)) return `${root}${path}`;
  const at = path.indexOf("?");
  const route = at < 0 ? path : path.slice(0, at);
  const query = at < 0 ? "" : path.slice(at + 1);
  return `${root}${route}${query ? `&${query}` : ""}`;
}

/** A path written for /wp-json/ (`/wp-json/yallapp/v1/chat/notify`) without the `/wp-json` part. */
function routeOf(wpJsonPath: string): string {
  return wpJsonPath.startsWith(WP_JSON) ? wpJsonPath.slice(WP_JSON.length) : wpJsonPath;
}

const bareHost = (host: string) => host.toLowerCase().replace(/^www\./, "");

/**
 * A reported or stored base, kept only when it is one of the two forms on the site
 * itself (same host, with or without `www.`, https, no user name, the site's path):
 * the platform calls it, so nothing else is accepted. Null otherwise.
 */
export function parseRestBase(value: unknown, siteUrl: string | null | undefined): string | null {
  if (typeof value !== "string" || !siteUrl) return null;
  const raw = value.trim();
  if (!raw || raw.length > 2048) return null;
  let url: URL;
  let site: URL;
  try {
    url = new URL(raw);
    site = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(siteUrl) ? siteUrl : `https://${siteUrl}`);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password || url.hash) return null;
  if (bareHost(url.hostname) !== bareHost(site.hostname) || url.port !== site.port) return null;
  const sitePath = site.pathname.replace(/\/+$/, "");
  const origin = `https://${url.host.toLowerCase()}`;
  if (url.search) {
    const params = [...url.searchParams.entries()];
    const [name, route] = params[0] ?? ["", ""];
    if (params.length !== 1 || name !== "rest_route" || route.replace(/\/+$/, "") !== REST_NAMESPACE) return null;
    const path = url.pathname.replace(/\/index\.php$/, "").replace(/\/+$/, "");
    if (path !== sitePath) return null;
    return restRouteBase(`${origin}${sitePath}`);
  }
  const path = url.pathname.replace(/\/+$/, "");
  if (path !== `${sitePath}${WP_JSON}${REST_NAMESPACE}`) return null;
  return wpJsonBase(`${origin}${sitePath}`);
}

/** The base the app's site answers on: the one Yallapp found working, else `/wp-json/`. Null without a site. */
export function siteRestBase(app: Pick<App, "siteUrl" | "hostedSettings">): string | null {
  if (!app.siteUrl) return null;
  const stored = parseRestBase(app.hostedSettings?.siteRestBase, app.siteUrl);
  return stored ?? wpJsonBase(app.siteUrl);
}

/** Whether Yallapp uses `?rest_route=` for the app's site (the dashboard says why). */
export function usesRestRoute(app: Pick<App, "siteUrl" | "hostedSettings">): boolean {
  return isRestRouteBase(parseRestBase(app.hostedSettings?.siteRestBase, app.siteUrl));
}

/**
 * A plugin route on a site address the platform already checked (`httpsSiteAddress`),
 * in the form the app's site answers: `path` is written for /wp-json/.
 */
export function pluginRouteUrl(site: string, wpJsonPath: string, app: Pick<App, "siteUrl" | "hostedSettings"> | null): string {
  const root = site.trim().replace(/\/+$/, "");
  if (app && usesRestRoute(app)) return restUrl(restRouteBase(root), routeOf(wpJsonPath).slice(REST_NAMESPACE.length));
  return `${root}${wpJsonPath}`;
}
