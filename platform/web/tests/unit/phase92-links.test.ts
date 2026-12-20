import { describe, expect, it, vi } from "vitest";
import { GET as openPage } from "@/app/get/[slug]/open/route";
import { downloadPageBrand } from "@/lib/agencies/address";
import { agencyAddressOf, appBrand, clientBrandOf, movedLinks, publicBase, rebrandMail } from "@/lib/agencies/brand";
import { agencyPage } from "@/lib/agencies/host-pages";
import { addAgencyClient } from "@/lib/agencies/service";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { getStore } from "@/lib/data";
import type { AgencyBrand, App } from "@/lib/data/types";
import { downloadUrls } from "@/lib/download-page/page";
import { qrFile, qrSvgFile } from "@/lib/download-page/qr-files";
import { downloadSendDeps } from "@/lib/download-page/service";
import { ensureDownloadSlug } from "@/lib/download-page/slug";
import { appUrl } from "@/lib/env";
import { newPublishingRequest } from "@/lib/publishing/steps";
import { agencyHostRedirect } from "@/proxy";
import { NOW } from "./helpers";

/** 92.9b Links in the agency's name: its clients' download pages and our emails' links go to the agency's address. */

const BRAND: AgencyBrand = { name: "Nile Apps", logoAssetId: null, colour: "#0A7C66", supportWhatsapp: "201001112222", supportEmail: null };
const PLAY = "https://play.google.com/store/apps/details?id=com.cairo.cafe";

describe("92.9b the agency's address", () => {
  it("serves its clients' apps' download pages, with their QR codes and badges", () => {
    for (const path of ["/get/cairo-cafe", "/get/cairo-cafe/open", "/get/cairo-cafe/qr.svg", "/get/cairo-cafe/badge.svg", "/get/cairo-cafe/send", "/dashboard", "/ar/sign-in"]) {
      expect(agencyPage(path), path).toBe(true);
      expect(agencyHostRedirect(path), path).toBeNull();
    }
    for (const path of ["/get", "/getting-started", "/pricing", "/", "/sign-up"]) expect(agencyPage(path), path).toBe(false);
  });

  it("is its own domain once live, else its ready address", () => {
    expect(agencyAddressOf({ domain: "apps.nile.test", domainLive: true, subdomain: "nile" }, "clients.test")).toBe("apps.nile.test");
    expect(agencyAddressOf({ domain: "apps.nile.test", domainLive: false, subdomain: "nile" }, "clients.test")).toBe("nile.clients.test");
    expect(agencyAddressOf({ domain: "apps.nile.test", domainLive: false, subdomain: "nile" }, null)).toBeNull();
    expect(agencyAddressOf({ domain: null, domainLive: false, subdomain: null }, "clients.test")).toBeNull();
    expect(clientBrandOf({ id: "a", brand: BRAND, domain: "apps.nile.test", domainLive: true })?.address).toBe("apps.nile.test");
    expect(clientBrandOf({ id: "a", brand: BRAND })?.address).toBeNull();
    expect(publicBase(null, "https://yallapp.test/")).toBe("https://yallapp.test");
    expect(publicBase(clientBrandOf({ id: "a", brand: BRAND, domain: "apps.nile.test", domainLive: true }), "https://yallapp.test")).toBe("https://apps.nile.test");
  });

  it("takes our emails' links to its clients' pages, and leaves the rest", () => {
    const move = movedLinks("https://yallapp.test/", "apps.nile.test");
    expect(move("Open https://yallapp.test/dashboard/plan. Then https://yallapp.test/pricing, or https://yallapp.test.")).toBe(
      "Open https://apps.nile.test/dashboard/plan. Then https://yallapp.test/pricing, or https://yallapp.test.",
    );
    expect(move("https://yallapp.test/reset-password?token=a1&lang=ar")).toBe("https://apps.nile.test/reset-password?token=a1&lang=ar");
    expect(move('<a href="https://yallapp.test/sign-in">Sign in</a> <img src="https://yallapp.test/api/v1/assets/L1">')).toBe(
      '<a href="https://apps.nile.test/sign-in">Sign in</a> <img src="https://yallapp.test/api/v1/assets/L1">',
    );
    // Another site that starts the same isn't ours.
    expect(move("https://yallapp.test.evil.example/dashboard")).toBe("https://yallapp.test.evil.example/dashboard");
    expect(movedLinks("https://yallapp.test", null)("https://yallapp.test/dashboard")).toBe("https://yallapp.test/dashboard");

    const brand = clientBrandOf({ id: "a", brand: BRAND, domain: "apps.nile.test", domainLive: true })!;
    const mail = rebrandMail(
      { subject: "Your Yallapp plan", text: "Renew: https://yallapp.test/dashboard/plan", html: '<img src="https://yallapp.test/email/yallapp-logo.png"><p>Yallapp: <a href="https://yallapp.test/dashboard/plan">Renew</a></p>' },
      brand,
      "https://yallapp.test",
    );
    expect(mail.text).toBe("Renew: https://apps.nile.test/dashboard/plan");
    expect(mail.html).toBe('<span style="font-weight:700;font-size:20px;color:#0A7C66">Nile Apps</span><p>Nile Apps: <a href="https://apps.nile.test/dashboard/plan">Renew</a></p>');
  });
});

describe("92.9b a white-labelled agency's client's app", () => {
  it("has its download page, its QR code's link and the link it sends at the agency's address; other apps keep ours", async () => {
    const store = await getStore();
    const tag = Math.random().toString(36).slice(2, 8);
    const { client: own } = await registerClient(store, { name: "Nile Studio", email: `boss-${tag}@studio.test`, whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
    const agency = (await store.createAgency({ clientId: own.id, name: "Nile Studio", status: "active", tier: "tier_2", discountBp: null, noContact: false }, NOW))!;
    await store.updateAgency(agency.id, { brand: BRAND }, NOW);
    await store.setAgencyAddress(agency.id, { domain: `apps-${tag}.nile.test` }, NOW);
    await store.updateAgency(agency.id, { domainLive: true }, NOW);
    const { client } = await addAgencyClient(store, agency, { name: "Cairo Café", email: `cafe-${tag}@cairo.test`, whatsapp: "+201001234567", siteUrl: "" }, NOW);
    const { client: stranger } = await registerClient(store, { name: "Else", email: `x-${tag}@else.test`, whatsapp: "+201001234599", siteUrl: "", password: null }, NOW);

    const liveApp = async (clientId: string, name: string) => {
      const app: App = { ...newApp(clientId, null, NOW, "store"), appName: name };
      await store.createApp(app);
      const slug = (await ensureDownloadSlug(store, app, NOW))!;
      await store.savePublishingRequest({ ...newPublishingRequest(app, "managed", NOW), android: { status: "live", note: null, storeUrl: PLAY, updatedAt: NOW } });
      return { app: (await store.getAppById(app.id))!, slug };
    };
    const cafe = await liveApp(client.id, `Cairo Cafe ${tag}`);
    const other = await liveApp(stranger.id, `Else Shop ${tag}`);
    const open = (slug: string, ua: string) => openPage(new Request(`https://yallapp.test/get/${slug}/open`, { headers: { "user-agent": ua } }), { params: Promise.resolve({ slug }) } as never);
    const desktop = "Mozilla/5.0 (Windows NT 10.0; Win64; x64)";

    expect((await appBrand(store, cafe.app))?.address).toBe(`apps-${tag}.nile.test`);
    expect((await open(cafe.slug, desktop)).headers.get("location")).toBe(`https://apps-${tag}.nile.test/get/${cafe.slug}`);
    expect((await open(cafe.slug, "Mozilla/5.0 (Linux; Android 14)")).headers.get("location")).toBe(PLAY);
    expect((await downloadSendDeps(store, cafe.app, NOW)).baseUrl).toBe(`https://apps-${tag}.nile.test`);

    expect(await appBrand(store, other.app)).toBeNull();
    expect((await open(other.slug, desktop)).headers.get("location")).toBe(`${appUrl()}/get/${other.slug}`);
    expect((await downloadSendDeps(store, other.app, NOW)).baseUrl).toBe(appUrl());

    // The page asked at an address: the agency's own clients' apps only, never through a header without our proxy's secret.
    const secret = "unit-trusted-proxy-secret-0123456789abcdef";
    vi.stubEnv("TRUSTED_PROXY_SECRET", secret);
    const at = (host: string, key = secret) => new Headers({ "x-yallapp-host": host, "x-yallapp-proxy-secret": key });
    try {
      expect(await downloadPageBrand(store, cafe.app, new Headers(), null, appUrl())).toMatchObject({ brand: { name: "Nile Apps" }, base: `https://apps-${tag}.nile.test` });
      expect(await downloadPageBrand(store, other.app, new Headers(), null, appUrl())).toEqual({ brand: null, base: appUrl() });
      expect(await downloadPageBrand(store, cafe.app, at(`apps-${tag}.nile.test`), null, appUrl())).toMatchObject({ base: `https://apps-${tag}.nile.test` });
      expect(await downloadPageBrand(store, other.app, at(`apps-${tag}.nile.test`), null, appUrl())).toBeNull();
      expect(await downloadPageBrand(store, other.app, at(`apps-${tag}.nile.test`, "wrong-secret-0123456789abcdef0123456789"), null, appUrl())).toEqual({ brand: null, base: appUrl() });
      // The QR code to print, asked at the agency's address (Publishing links there): it opens the page there.
      const qr = await qrFile(cafe.slug, "svg", at(`apps-${tag}.nile.test`));
      expect(await qr.text()).toBe(qrSvgFile(downloadUrls(`https://apps-${tag}.nile.test`, cafe.slug).open));
      expect(qr.headers.get("vary")).toBe("x-yallapp-host");
      expect(await (await qrFile(cafe.slug, "svg", at(`apps-${tag}.nile.test`, "wrong-secret-0123456789abcdef0123456789"))).text()).toBe(qrSvgFile(downloadUrls(appUrl(), cafe.slug).open));
      expect(await (await qrFile(cafe.slug, "svg", new Headers())).text()).toBe(qrSvgFile(downloadUrls(appUrl(), cafe.slug).open));
    } finally {
      vi.unstubAllEnvs();
    }

    // White label off (a tier where it's paid for): ours again.
    await store.updateAgency(agency.id, { tier: "tier_1" }, NOW);
    expect((await open(cafe.slug, desktop)).headers.get("location")).toBe(`${appUrl()}/get/${cafe.slug}`);
  });
});
