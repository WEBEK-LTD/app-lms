import { pixelsOnPath } from "../ads/pixels";
import type { SiteArea } from "./types";

/**
 * 300 Which pages are counted, and under what name. Runs in the browser
 * (components/site-visits.tsx) and again on the server, which believes
 * nothing it is sent.
 */

/** The signed-in pages of an account: counted apart from the website. */
const DASHBOARD = ["/dashboard", "/start", "/studio", "/designer"];
/** Yallapp's business cards: no ad pixel runs there, but a tap on a card is a visit. */
const CARDS = ["/card"];

const under = (path: string, roots: string[]) => roots.some((r) => path === r || path.startsWith(`${r}/`));

/** "/ar/pricing/" is Arabic's "/pricing". */
export function splitLang(pathname: string): { lang: string; path: string } {
  const match = /^\/(ar|tr)(?=\/|$)/.exec(pathname);
  const rest = (match ? pathname.slice(3) : pathname).replace(/\/+$/, "");
  return { lang: match?.[1] ?? "en", path: rest || "/" };
}

/** Null: a page that isn't counted (the admin, a client's own shop or invitation, a link sent by email). */
export function areaOf(pathname: string, community: boolean): SiteArea | null {
  if (community) return "community";
  const { path } = splitLang(pathname);
  if (under(path, DASHBOARD)) return "dashboard";
  if (under(path, CARDS)) return "website";
  // The reset's own link carries a token.
  if (under(path, ["/reset-password", "/agency"])) return null;
  return pixelsOnPath(path) ? "website" : null;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The page's name in the reports: no query, and in the dashboard and the community no one's own id or name. */
export function pageName(path: string, area: SiteArea): string {
  if (area === "website") return path.slice(0, 160);
  const parts = path.split("/").map((part, i, all) => {
    if (UUID.test(part) || /^\d+$/.test(part) || /^[A-Za-z0-9_-]{20,}$/.test(part)) return ":id";
    if (area === "community" && all[i - 1] === "u" && part) return ":member";
    return part;
  });
  return parts.join("/").slice(0, 160);
}

/** A path as a browser writes it: printable, from the root, without a query. */
export function isPagePath(value: string): boolean {
  return value.length <= 500 && /^\/(?!\/)[^\s?#<>"\\]*$/.test(value);
}
