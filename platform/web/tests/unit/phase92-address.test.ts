import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { agencyAddresses, agencyForHost, brandOfRequest, readAgencyDomain, readAgencySubdomain, suggestSubdomain } from "@/lib/agencies/address";
import { agencyPage } from "@/lib/agencies/host-pages";
import { agencyProxyConf } from "@/lib/agencies/proxy-conf";
import { registerClient } from "@/lib/auth/accounts";
import { MemoryStore } from "@/lib/data/memory";
import type { Agency } from "@/lib/data/types";
import { trustedForwardedHost } from "@/lib/forwarded-host";
import { agencyHostRedirect, proxy } from "@/proxy";
import { NOW } from "./helpers";

/** 92.9 White label, the address: an agency's own domain and its ready address, found from the host our proxy names. */

const SECRET = "a-proxy-secret-of-at-least-32-characters";
const BASE = "clients.example.net";
const BRAND = { name: "Nile Apps", logoAssetId: null, colour: "#0A7C66", supportWhatsapp: "201001112222", supportEmail: null };

afterEach(() => vi.unstubAllEnvs());

describe("92.9 reading an agency's addresses", () => {
  it("reads a domain typed as a link or a host, and refuses ours", () => {
    expect(readAgencyDomain("https://Apps.Nile.Studio/sign-in?x=1", BASE)).toEqual({ ok: true, domain: "apps.nile.studio" });
    expect(readAgencyDomain(" nile-studio.com. ", BASE)).toEqual({ ok: true, domain: "nile-studio.com" });
    for (const bad of ["", "nile", "nile..com", "-nile.com", "nile.c0m", "1.2.3.4", "nile_studio.com", "a b.com"]) expect(readAgencyDomain(bad, BASE), bad).toEqual({ ok: false, error: "domain" });
    for (const ours of ["yallapp.com.tr", "apps.yallapp.com.tr", "x.netlify.app", "host.webek.org", "nile.clients.example.net", "clients.example.net"]) expect(readAgencyDomain(ours, BASE), ours).toEqual({ ok: false, error: "ours" });
  });

  it("reads a ready address's name and suggests one from the agency's name", () => {
    expect(readAgencySubdomain(" Nile-Studio ")).toEqual({ ok: true, subdomain: "nile-studio" });
    for (const bad of ["ab", "a".repeat(31), "-nile", "nile-", "ni--le", "nile.studio", "www", "admin", "nile studio"]) expect(readAgencySubdomain(bad).ok, bad).toBe(false);
    expect(suggestSubdomain("Nile Studio 2026")).toBe("nile-studio-2026");
    expect(suggestSubdomain("Café Él")).toBe("cafe-el");
    expect(suggestSubdomain("استوديو")).toBe("");
    expect(agencyAddresses({ domain: "apps.nile.studio", domainLive: false, subdomain: "nile" }, BASE)).toEqual([`nile.${BASE}`]);
    expect(agencyAddresses({ domain: "apps.nile.studio", domainLive: true, subdomain: "nile" }, null)).toEqual(["apps.nile.studio"]);
  });
});

describe("92.9 the agency at a host", () => {
  let store: MemoryStore;
  let agency: Agency;
  let other: Agency;

  beforeEach(async () => {
    store = new MemoryStore();
    const { client: own } = await registerClient(store, { name: "Nile Studio", email: "boss@studio.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
    const { client: own2 } = await registerClient(store, { name: "Delta", email: "boss@delta.test", whatsapp: "+905446731943", siteUrl: "", password: null }, NOW);
    agency = (await store.createAgency({ clientId: own.id, name: "Nile Studio", status: "active", tier: "tier_2", discountBp: null, noContact: false }, NOW))!;
    other = (await store.createAgency({ clientId: own2.id, name: "Delta", status: "active", tier: "tier_1", discountBp: null, noContact: false }, NOW))!;
  });

  it("keeps each address to one agency, and a new domain waits for our team", async () => {
    expect(await store.setAgencyAddress(agency.id, { domain: "apps.nile.studio", subdomain: "nile" }, NOW)).toBe(true);
    expect(await store.setAgencyAddress(other.id, { domain: "apps.nile.studio" }, NOW)).toBe(false);
    expect(await store.setAgencyAddress(other.id, { subdomain: "nile" }, NOW)).toBe(false);
    await store.updateAgency(agency.id, { domainLive: true }, NOW);
    // The same domain again stays live; another one waits.
    await store.setAgencyAddress(agency.id, { domain: "apps.nile.studio" }, NOW);
    expect((await store.getAgency(agency.id))?.domainLive).toBe(true);
    await store.setAgencyAddress(agency.id, { domain: "nile.studio" }, NOW);
    expect(await store.getAgency(agency.id)).toMatchObject({ domain: "nile.studio", domainLive: false, subdomain: "nile" });
  });

  it("finds the agency from its live domain or its ready address, while it works", async () => {
    await store.setAgencyAddress(agency.id, { domain: "apps.nile.studio", subdomain: "nile" }, NOW);
    expect(await agencyForHost(store, "apps.nile.studio", BASE)).toBeNull();
    await store.updateAgency(agency.id, { domainLive: true }, NOW);
    expect((await agencyForHost(store, "Apps.Nile.Studio:443", BASE))?.id).toBe(agency.id);
    expect((await agencyForHost(store, `nile.${BASE}`, BASE))?.id).toBe(agency.id);
    expect(await agencyForHost(store, `nile.${BASE}`, null)).toBeNull();
    expect(await agencyForHost(store, `x.nile.${BASE}`, BASE)).toBeNull();
    expect(await agencyForHost(store, `other.${BASE}`, BASE)).toBeNull();
    expect(await agencyForHost(store, null, BASE)).toBeNull();
    await store.updateAgency(agency.id, { status: "ended" }, NOW);
    expect(await agencyForHost(store, "apps.nile.studio", BASE)).toBeNull();
  });

  it("shows the agency's brand at its address only through our proxy, with white label on", async () => {
    await store.setAgencyAddress(agency.id, { subdomain: "nile" }, NOW);
    vi.stubEnv("TRUSTED_PROXY_SECRET", SECRET);
    const proxied = (secret: string) => new Headers({ host: "yallapp.netlify.app", "x-yallapp-host": `nile.${BASE}`, "x-yallapp-proxy-secret": secret });
    expect(await brandOfRequest(store, proxied(SECRET), BASE)).toBeNull();
    await store.updateAgency(agency.id, { brand: BRAND }, NOW);
    expect((await brandOfRequest(store, proxied(SECRET), BASE))?.name).toBe("Nile Apps");
    expect(await brandOfRequest(store, proxied("wrong-secret-of-at-least-32-characters!!"), BASE)).toBeNull();
    expect(await brandOfRequest(store, new Headers({ host: `nile.${BASE}` }), BASE)).toBeNull();
    // Silver: white label waits for the team.
    await store.updateAgency(agency.id, { tier: "tier_1" }, NOW);
    expect(await brandOfRequest(store, proxied(SECRET), BASE)).toBeNull();
  });
});

describe("92.9 our proxy at an agency's address", () => {
  const at = (path: string, headers: Record<string, string>) => new NextRequest(`https://yallapp.netlify.app${path}`, { headers: { host: "yallapp.netlify.app", ...headers } });
  const agencyHeaders = { "x-yallapp-host": "apps.nile.studio", "x-yallapp-proxy-secret": SECRET };

  it("believes the named host only with the secret", () => {
    expect(trustedForwardedHost(new Headers(agencyHeaders), SECRET)).toBe("apps.nile.studio");
    expect(trustedForwardedHost(new Headers({ "x-yallapp-host": "apps.nile.studio" }), SECRET)).toBeNull();
    expect(trustedForwardedHost(new Headers(agencyHeaders), "short")).toBeNull();
  });

  it("serves its clients' pages, and sends the rest of our site to signing in", async () => {
    for (const path of ["/sign-in", "/ar/sign-in", "/forgot-password", "/reset-password", "/dashboard", "/dashboard/license", "/studio/x", "/pending", "/team/join", "/brand/logo.svg"]) expect(agencyHostRedirect(path), path).toBeNull();
    expect(agencyHostRedirect("/")).toBe("/sign-in");
    expect(agencyHostRedirect("/pricing")).toBe("/sign-in");
    expect(agencyHostRedirect("/sign-up")).toBe("/sign-in");
    expect(agencyHostRedirect("/ar")).toBe("/ar/sign-in");
    expect(agencyHostRedirect("/tr/fiyatlar")).toBe("/tr/sign-in");

    vi.stubEnv("TRUSTED_PROXY_SECRET", SECRET);
    const home = await proxy(at("/", agencyHeaders));
    expect(home.status).toBe(307);
    expect(new URL(home.headers.get("location")!).pathname).toBe("/sign-in");
    // The page goes on with the host it was asked for.
    const signIn = await proxy(at("/sign-in", agencyHeaders));
    expect(signIn.headers.get("location")).toBeNull();
    expect(signIn.headers.get("x-middleware-request-x-yallapp-host")).toBe("apps.nile.studio");
    // Without the secret, nothing changes and the header goes no further.
    const forged = await proxy(at("/", { "x-yallapp-host": "apps.nile.studio" }));
    expect(forged.headers.get("location")).toBeNull();
    expect(forged.headers.get("x-middleware-request-x-yallapp-host")).toBeNull();
  });

  it("297.2 sends an address below a page that stands alone to signing in, and leaves the areas to say a page isn't there", () => {
    for (const path of ["/sign-in/code", "/ar/sign-in/code", "/link-community", "/dashboard/nope", "/studio/nope", "/studio/project/nope/x", "/start/nope/x", "/agency/nope", "/contracts/sign/abc", "/contracts/sign/abc/pdf", "/get/cairo-cafe/qr.svg"]) {
      expect(agencyHostRedirect(path), path).toBeNull();
    }
    for (const path of ["/sign-in/nope", "/sign-in/code/nope", "/forgot-password/nope", "/reset-password/nope", "/pending/nope", "/team/join/a/b", "/link-community/nope", "/admin/nope"]) expect(agencyHostRedirect(path), path).toBe("/sign-in");
    // Our site's Arabic and Turkish addresses have the signing in only.
    for (const path of ["/ar/dashboard", "/ar/dashboard/nope", "/ar/sign-in/nope", "/ar/studio", "/ar/pending", "/ar/start"]) expect(agencyHostRedirect(path), path).toBe("/ar/sign-in");
    expect(agencyHostRedirect("/tr/dashboard/nope")).toBe("/tr/sign-in");
  });

  // 92.14 A client's dashboard, Studio and first app there load and open these too (tests/unit/phase92-client-links.test.ts finds each one in the code).
  const FILES = [
    "/preview-app/index.html",
    "/preview-app/canvaskit/canvaskit.wasm",
    "/preview-app/assets/AssetManifest.bin",
    "/preview-app/assets/shaders/ink_sparkle.frag",
    "/preview-app/assets/NOTICES",
    "/custom-apps/bedo-pro/preview/index.html",
    "/custom-apps/bedo-pro/preview/assets/AssetManifest.bin",
    "/m/3f0d5a52-6f0b-4a8e-9a43-2f6b8f1f0a11",
    "/receipts/9f8e7d6c5b/pdf",
    "/receipts/orders/3f0d5a52-1-abc",
    "/a/3f0d5a52-6f0b-4a8e-9a43-2f6b8f1f0a11/transcript/abc123/pdf",
    "/partner/3f0d5a52-6f0b-4a8e-9a43-2f6b8f1f0a11",
    "/loops/meal-studio.mp4",
    "/screens/premium-home.webp",
    "/brand/yallapp-icon-dark-rounded.svg",
    "/favicon.ico",
  ];
  const CLOSED = ["/", "/pricing", "/docs", "/docs/google-play", "/ar/docs/google-play", "/contact", "/templates", "/get", "/getting-started", "/sign-up", "/community", "/demo", "/demo/download/sofra", "/preview-app", "/custom-apps/bedo-pro", "/m", "/receipts", "/a", "/partner", "/privacy", "/designers/x", "/admin"];

  it("lets through what those pages load and open, and nothing more of our site", async () => {
    vi.stubEnv("TRUSTED_PROXY_SECRET", SECRET);
    expect(FILES.filter((path) => agencyHostRedirect(path) !== null)).toEqual([]);
    expect(CLOSED.filter((path) => agencyHostRedirect(path) === null)).toEqual([]);
    const preview = await proxy(at("/preview-app/index.html?token=p1", agencyHeaders));
    expect(preview.headers.get("location")).toBeNull();
    // In a frame of the dashboard with its own scripts, as at our address: the pages' policy would stop both.
    expect(preview.headers.get("content-security-policy")).toBeNull();
    expect((await proxy(at("/dashboard/preview", agencyHeaders))).headers.get("content-security-policy")).toContain("frame-ancestors 'none'");
    // Our emails' links to these stay at our address, as before.
    expect(FILES.filter(agencyPage)).toEqual([]);
  });

  it("writes the proxy's file for a domain, without the secret, and lets only the agency's origin through as ours", () => {
    const conf = agencyProxyConf("apps.nile-studio.com");
    expect(conf).toContain('RequestHeader set X-Yallapp-Host "apps.nile-studio.com"');
    expect(conf).toContain('RequestHeader edit Origin "^https://apps\\.nile\\-studio\\.com$" "https://yallapp.com.tr"');
    expect(conf).toContain('RequestHeader set X-Yallapp-Proxy-Secret "TRUSTED_PROXY_SECRET_VALUE"');
    expect(conf).toContain('RequestHeader set X-Forwarded-For "%{REMOTE_ADDR}s"');
  });
});
