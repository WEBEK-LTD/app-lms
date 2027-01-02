import type { NextConfig } from "next";
import { GUIDE_REDIRECTS } from "./src/content/docs";
import { CACHE_SECONDS, CACHED_PAGES, KEPT_PAGES, cachedPageHeaders, keptPageHeaders } from "./src/lib/geo-vary";
import { PAGE_CSP, PAY_PERMISSIONS_POLICY, PERMISSIONS_POLICY, PREVIEW_PERMISSIONS_POLICY } from "./src/lib/csp";
import { deployRobotsHeaders } from "./src/lib/indexing";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // 64b A tab left open from an earlier deploy: Next.js sees the new deployment and loads the
  // page again instead of calling server actions that no longer exist ("Failed to find Server
  // Action"). Netlify sets DEPLOY_ID for each build; local builds have none.
  deploymentId: process.env.DEPLOY_ID || undefined,
  reactStrictMode: true,
  // 299.19 A page waits for its title and description. Next.js otherwise sends the page first and,
  // when they are late (a saved title read from a slow database), puts them at the end of the body.
  // The copy the network keeps then has no title in its head for anyone, the search engines and
  // WhatsApp included. For every visitor, not only the bots on Next.js' own list.
  htmlLimitedBots: /.*/,
  // 270.6 A page made ahead of time (`revalidate`) that is older than this is made again before it's
  // answered, never served stale: Netlify's cache keeps nothing of a stale answer, so the pages few
  // people open waited for the server at nearly every visit (src/lib/geo-vary.ts, `KEPT_PAGES`).
  // A second more than `revalidate`: when the two are equal, Netlify's runtime reads it as "never"
  // for the pages of the build, and it hands those over as already five minutes old.
  expireTime: CACHE_SECONDS + 1,
  // 277 The type check is CI's own step (npm run typecheck, before the build), and only green
  // changes reach main. Running it again inside next build took over 4 GB, more than the build's
  // heap on GitHub and Netlify, so the build stopped with "heap out of memory".
  typescript: { ignoreBuildErrors: true },
  turbopack: {
    root: import.meta.dirname,
  },
  // mysql2 and nodemailer are loaded at runtime from node_modules on Netlify.
  // 71 PDFKit (the receipts' PDFs) too: its font engine stays as published.
  serverExternalPackages: ["mysql2", "nodemailer", "pdfkit"],
  // 32 The share images (opengraph-image) and 71 the receipts' PDFs read their font files at runtime; 307 so are the languages' dictionaries (lib/i18n/more/read.ts).
  outputFileTracingIncludes: { "/**": ["./src/app/fonts/og/*.ttf", "./src/lib/i18n/more/*/*.json"] },
  // 239 Netlify's server function holds at most 250 MB, and public/ (about 70 MB of photos) is
  // served as static files anyway: the demos read their photos with lib/demo/public-file.ts, from
  // disk where public/ is there, else from the deploy's own address. scripts/handler-size.mjs (CI)
  // fails over 230 MB.
  outputFileTracingExcludes: { "/**": ["./public/**/*"] },
  experimental: {
    // 284.3 A new server function loads only the route it answers. With Next.js's default it loaded
    // every route's code first (about 4,900 files, 111 MB of JavaScript on a local build): 3 to 5
    // seconds on a fast machine and 21 to 29 seconds for a cold start on Netlify, on every kind of
    // page. A route's code now loads on its first request in that function instead.
    preloadEntriesOnStart: false,
    // Turbopack's build cache stores a snapshot of the environment, secrets included.
    // Builds are fast enough without it, and no secret is ever written to disk.
    turbopackFileSystemCacheForBuild: false,
    // 326.6 The build fits Netlify's machine. Turbopack takes about 20 seconds to give its memory
    // back, and the pages are made meanwhile, with one worker per core: 8 GB at the highest here,
    // and the build was killed there when held to 7.4 GB. One worker, and no source maps (nothing
    // reads them: the server never turns them on, browsers never got them): 5 to 6 GB.
    cpus: 1,
    turbopackSourceMaps: false,
    serverActions: {
      // yallapp.com.tr is served through a reverse proxy on host.webek.org, so the
      // browser's origin differs from the host Netlify sees (deploy/apache-proxy.conf).
      // 231 So is Yallapp Community's site (deploy/apache-proxy-community.conf).
      allowedOrigins: ["yallapp.com.tr", "www.yallapp.com.tr", "community.yallapp.com.tr"],
      // Netlify functions accept up to 6 MB a request. 239 Release zips come in parts of 2.5 MiB (lib/releases).
      bodySizeLimit: "6mb",
    },
  },
  async headers() {
    return [
      { source: "/:path((?!preview-app/|custom-apps/[^/]+/preview/|site-editor-canvas$).*)", headers: [...securityHeaders, { key: "X-Frame-Options", value: "DENY" }] },
      // 155 No camera, microphone, location or payments anywhere, but the payment page lets Stripe's
      // frames use the Payment Request API, so Apple Pay and Google Pay can show in its card form
      // (lib/csp.ts). Kept apart so no page gets both.
      { source: "/:path((?!preview-app/|pay/|dashboard/preview$|studio/project/preview$).*)", headers: [{ key: "Permissions-Policy", value: PERMISSIONS_POLICY }] },
      { source: "/pay/:path+", headers: [{ key: "Permissions-Policy", value: PAY_PERMISSIONS_POLICY }] },
      // 178 The Preview page lets its frame of the app preview ask for the location (lib/csp.ts).
      { source: "/:path(dashboard/preview|studio/project/preview)", headers: [{ key: "Permissions-Policy", value: PREVIEW_PERMISSIONS_POLICY }] },
      // 69 Pages: no <base> or plugin content from elsewhere and never framed, a policy browsers
      // enforce on top of React's escaping. API routes and the media links set their own
      // (files and SVGs are sandboxed: src/app/api/v1/assets), so they're left out here. 69.12 The
      // signed-in pages and the sign-in forms get it with their scripts limited too (src/proxy.ts).
      { source: "/:path((?!preview-app/|custom-apps/[^/]+/preview/|api/|media/|m/|site-editor-canvas$).*)", headers: [{ key: "Content-Security-Policy", value: PAGE_CSP }] },
      // 281 The site editor's canvas opens in a frame of the editor (app/admin/site-editor), on this origin only, never indexed.
      // Its scripts are limited to the request's nonce like the admin's (src/proxy.ts), framed by this origin.
      {
        source: "/site-editor-canvas",
        headers: [...securityHeaders, { key: "X-Frame-Options", value: "SAMEORIGIN" }, { key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      // 257 A custom app's live preview (public/custom-apps/<slug>/preview, built from custom-apps/<slug>/) opens in a frame in Studio.
      {
        source: "/custom-apps/:slug/preview/:path*",
        headers: [
          ...securityHeaders,
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      // 17 The app preview (public/preview-app, built from mobile/) opens in a frame on the dashboard's Preview page.
      {
        source: "/preview-app/:path*",
        headers: [
          ...securityHeaders,
          // 178 Its location for itself: "My location" and the map in a ride or taxi app.
          { key: "Permissions-Policy", value: PREVIEW_PERMISSIONS_POLICY },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      // 268 Netlify's cache keeps the public pages made per request for a few minutes, 294.8 one copy for every country (src/lib/geo-vary.ts).
      ...CACHED_PAGES.map((source) => ({ source, headers: cachedPageHeaders() })),
      // 270.6 And the pages made ahead of time, from their first visit on.
      ...KEPT_PAGES.map((source) => ({ source, headers: keptPageHeaders() })),
      // 67 Deploy previews and branch deploys stay out of search engines; production never gets this.
      ...deployRobotsHeaders(),
    ];
  },
  // 46 Links that open the apps: the files phones read at the root of the domain (lib/links/files.ts).
  async rewrites() {
    return [
      { source: "/.well-known/assetlinks.json", destination: "/api/links/assetlinks" },
      { source: "/.well-known/apple-app-site-association", destination: "/api/links/apple-app-site-association" },
      // 136 The platform as an OpenID Connect issuer for Google's Workload Identity Federation (lib/google/platform-keys.ts).
      { source: "/oidc/.well-known/openid-configuration", destination: "/api/oidc/openid-configuration" },
      { source: "/oidc/jwks.json", destination: "/api/oidc/jwks" },
      // 280 IndexNow's key file at the root, while it's switched on in Admin › SEO › Settings (app/api/indexnow/[key]).
      { source: "/:key([a-f0-9]{32}).txt", destination: "/api/indexnow/:key" },
    ];
  },
  // The guides moved into the documentation (src/content/docs.ts); old links keep working.
  async redirects() {
    return [
      { source: "/guides", destination: "/docs", permanent: true },
      ...Object.entries(GUIDE_REDIRECTS).map(([guide, article]) => ({ source: `/guides/${guide}`, destination: `/docs/${article}`, permanent: true })),
      { source: "/guides/:slug", destination: "/docs", permanent: true },
      // 262.7 `/get` alone is no app's page: Yallapp's home.
      { source: "/get", destination: "/", permanent: true },
      // 322.10 The site has one sitemap for its three languages; crawlers also ask for one in each language's folder.
      { source: "/:lang(ar|tr)/sitemap.xml", destination: "/sitemap.xml", permanent: true },
    ];
  },
};

export default nextConfig;
