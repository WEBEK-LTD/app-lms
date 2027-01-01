import { NextResponse, type NextRequest } from "next/server";
import { framedBySelf, newNonce, noncePolicy, inlineScriptHashes } from "./lib/csp-nonce";
import { agencyFile, agencyPage } from "./lib/agencies/host-pages";
import { boughtPath, IN_APP_COOKIE, NOT_HERE } from "./lib/in-app/paths";
import { FORWARDED_HOST, trustedForwardedHost } from "./lib/forwarded-host";

export { FORWARDED_HOST };

/**
 * 231 Yallapp Community's website: requests to its host
 * (community.yallapp.com.tr, and community.localhost for local runs) are
 * served by the pages under src/app/community/: "/" there is
 * "/community", "/qa" is "/community/qa". Its API, /api/community/v1, and
 * Next's own files keep their paths.
 */
export const COMMUNITY_HOSTS = ["community.yallapp.com.tr", "community.localhost"];

export function isCommunityHost(host: string | null): boolean {
  const name = (host ?? "").toLowerCase().split(":")[0] ?? "";
  return COMMUNITY_HOSTS.includes(name);
}

/** Whether the request is for the community's host: its own Host, or our proxy's X-Yallapp-Host with the shared secret. */
export function isCommunityRequest(headers: Headers, secret: string | undefined = process.env.TRUSTED_PROXY_SECRET): boolean {
  if (isCommunityHost(headers.get("host"))) return true;
  return isCommunityHost(trustedForwardedHost(headers, secret));
}

/**
 * 92.9 An agency's address (its domain or ready address, through our
 * proxy): its clients sign in and work there. The rest of our site (its
 * home, prices, sign-up) is Yallapp's, so it goes to signing in
 * (lib/agencies/host-pages.ts lists what stays, and what those pages load).
 */
export function agencyHostRedirect(pathname: string): string | null {
  if (isPublicFile(pathname) || agencyFile(pathname) || agencyPage(pathname)) return null;
  const lang = /^\/(ar|tr)(?:\/|$)/.exec(pathname)?.[1];
  return lang ? `/${lang}/sign-in` : "/sign-in";
}

/**
 * 231 A file of the public folder (/brand/…, /favicon.svg), the same on
 * every host, by its kind of file. Not any path with a dot: a member's
 * address is /u/{username}, and usernames have dots ("mohamed.ali"), so
 * /u/… is always a page.
 */
const PUBLIC_FILE = /\.(?:png|jpe?g|gif|webp|avif|svg|ico|css|js|mjs|map|json|txt|xml|webmanifest|woff2?|ttf|otf|pdf|mp4|webm|mp3|wav|zip)$/i;

export function isPublicFile(pathname: string): boolean {
  return PUBLIC_FILE.test(pathname) && !pathname.startsWith("/u/") && pathname !== "/sitemap.xml";
}

/** The page under src/app/community/ that serves a path on the community's host. */
export function communityPath(pathname: string): string {
  if (pathname === "/community" || pathname.startsWith("/community/")) return pathname;
  return pathname === "/" ? "/community" : `/community${pathname}`;
}

/** 297.4 The icons a browser asks for by itself, which are an agency's own at its address (app/api/agency-icon), not the public folder's. */
const AGENCY_ICONS: Record<string, string> = { "/favicon.ico": "/api/agency-icon/48", "/apple-touch-icon.png": "/api/agency-icon/180" };

/**
 * 69.12 The signed-in pages (the dashboard, the admin) and the sign-in forms
 * limit scripts to this request's nonce: an injected script can't run there.
 * Next.js reads the nonce from the request's policy and puts it on its own
 * scripts. These pages are rendered for each request anyway; the website's
 * pages stay static, with the policy of next.config.ts. 231 The
 * community's pages are signed-in pages too, 252 and so is the page where a
 * client signs a contract.
 */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  // 315 Inside Yallapp Business nothing is bought from Yallapp: those pages say where they are.
  if (request.cookies.has(IN_APP_COOKIE) && boughtPath(request.nextUrl.pathname)) return NextResponse.redirect(new URL(NOT_HERE, request.url), 307);
  const nonced = noncePolicy(newNonce(), await inlineScriptHashes(), process.env.NODE_ENV === "development");
  // 281 The site editor's canvas is framed by the editor, on this origin only.
  const policy = request.nextUrl.pathname === "/site-editor-canvas" ? framedBySelf(nonced) : nonced;
  const headers = new Headers(request.headers);
  headers.set("content-security-policy", policy);
  // 103R The page asked for, so the dashboard can send a Studio project's pages to Studio.
  headers.set("x-yallapp-path", `${request.nextUrl.pathname}${request.nextUrl.search}`);
  // 231 The public folder's files (/brand/…, /favicon.svg) are the same on every host; only pages and the sitemap are the community's.
  const community = !isPublicFile(request.nextUrl.pathname) && isCommunityRequest(request.headers);
  // 92.9 Any other host our proxy names is an agency's: its clients' pages only.
  const forwarded = trustedForwardedHost(request.headers);
  const agencyHost = forwarded !== null && !isCommunityHost(forwarded);
  if (agencyHost) {
    const icon = AGENCY_ICONS[request.nextUrl.pathname];
    if (icon) return NextResponse.rewrite(new URL(icon, request.url), { request: { headers } });
    const to = agencyHostRedirect(request.nextUrl.pathname);
    if (to) return NextResponse.redirect(new URL(to, request.url), 307);
    // 92.14 What its pages load goes on as at our address, with its own headers (next.config.ts): this policy would keep the app preview out of its frame.
    if (agencyFile(request.nextUrl.pathname)) return NextResponse.next();
  }
  // A visitor's own X-Yallapp-Host goes no further than here.
  if (!community && !agencyHost) headers.delete(FORWARDED_HOST);
  const response = community
    ? NextResponse.rewrite(new URL(`${communityPath(request.nextUrl.pathname)}${request.nextUrl.search}`, request.url), { request: { headers } })
    : NextResponse.next({ request: { headers } });
  response.headers.set("content-security-policy", policy);
  return response;
}

export const config = {
  matcher: [
    // 330 Pages read ahead too (no `missing` for next-router-prefetch): without x-yallapp-path their layouts took them for
    // another page, and the browser kept that redirect for the click. "Plugins & themes" led a Studio project to its overview.
    {
      source:
        "/((?:ar/|tr/)?(?:dashboard|agency|studio|admin|sign-in|sign-up|reset-password|pending|start|team/join)(?:/.*)?|link-community|connect/yalla-(?:lms|exams)|contracts/sign/.*|site-editor-canvas)",
    },
    // 231 Every page on the community's host (not its API, nor Next's files); its sitemap.xml is its own (app/community/sitemap.ts).
    {
      source: "/((?!api/|_next/|favicon\\.ico|robots\\.txt).*)",
      has: [{ type: "host", value: "community\\.(?:yallapp\\.com\\.tr|localhost)" }],
    },
    // 231 The same pages through our reverse proxy, which names the host in X-Yallapp-Host
    // (believed only with its secret; a visitor's own is dropped above). 297.4 /favicon.ico too: an agency's address has its agency's.
    {
      source: "/((?!api/|_next/|robots\\.txt).*)",
      has: [{ type: "header", key: "x-yallapp-host" }],
    },
  ],
};
