import { describe, expect, it } from "vitest";
import { checkApi, findRestBase } from "@/lib/app/api-check";
import { isRestRouteBase, parseRestBase, pluginRouteUrl, restRouteBase, restUrl, siteRestBase, usesRestRoute, wpJsonBase } from "@/lib/app/rest-base";
import { buildConfigFor, newApp } from "@/lib/app/setup";
import { validateBuildConfig } from "@/lib/build-config/validate";
import { DEFAULT_HOSTED_SETTINGS, type App } from "@/lib/data/types";
import { activateLicense, checkLicense, parseSiteInfo, type SiteInfo } from "@/lib/license/service";
import { refreshSite, REFRESH_PATH } from "@/lib/license/refresh";
import { ownApiBase } from "@/lib/hosted/pages/pickable";
import { revealLicenseKey } from "@/lib/admin/clients";
import { KEY, NOW, setupClient } from "./helpers";

// 241 A host that doesn't serve /wp-json/ (LiteSpeed's own HTML 404): Yallapp and the app use ?rest_route=.

const PUBLIC = ["93.184.216.34"];
const SITE = "https://academy.test";
const QUERY = "https://academy.test/?rest_route=/yallapp/v1";

const LITESPEED_404 = "<!DOCTYPE html><html><head><title>404 Not Found</title></head><body><h1>404 Not Found</h1><hr>LiteSpeed Web Server</body></html>";

/** A site whose host answers /wp-json/ with its own HTML 404 and serves ?rest_route=. */
function liteSpeedSite(options: { wpJson?: boolean } = {}) {
  const asked: string[] = [];
  const fetcher = async (url: string | URL | Request) => {
    const href = String(url);
    asked.push(href);
    const u = new URL(href);
    const route = u.pathname.startsWith("/wp-json/") ? u.pathname.slice("/wp-json".length) : u.searchParams.get("rest_route");
    if (u.pathname.startsWith("/wp-json/") && !options.wpJson) {
      return new Response(LITESPEED_404, { status: 404, headers: { "content-type": "text/html" } });
    }
    if (route === "/yallapp/v1/config") {
      return Response.json({ api_version: "1", features: {}, purchases: {}, content: {}, app: { update_required: false, maintenance: false }, auth: { signup_allowed: true, signup_fields: [], default_country_code: "+90", methods: ["phone"] }, platform: u.searchParams.get("platform") });
    }
    return Response.json({ code: "rest_no_route", message: "No route." }, { status: 404 });
  };
  return { asked, fetcher };
}

function app(patch: Partial<App> = {}): App {
  return { ...newApp("c1", SITE, NOW), backend: "wordpress", ...patch };
}

const withBase = (siteRestBase: string | null) => app({ hostedSettings: { ...DEFAULT_HOSTED_SETTINGS, siteRestBase } });

describe("REST base forms", () => {
  it("builds routes under both forms, a route's own query joining the base's", () => {
    expect(wpJsonBase("https://academy.test/")).toBe("https://academy.test/wp-json/yallapp/v1");
    expect(restRouteBase("https://academy.test/")).toBe(QUERY);
    expect(restUrl(wpJsonBase(SITE), "/courses?page=2")).toBe("https://academy.test/wp-json/yallapp/v1/courses?page=2");
    expect(restUrl(QUERY, "/courses")).toBe("https://academy.test/?rest_route=/yallapp/v1/courses");
    expect(restUrl(QUERY, "/config?platform=android&app_version=1.0.0")).toBe("https://academy.test/?rest_route=/yallapp/v1/config&platform=android&app_version=1.0.0");
    expect(isRestRouteBase(QUERY)).toBe(true);
    expect(isRestRouteBase(wpJsonBase(SITE))).toBe(false);
  });

  it("keeps only a base on the site itself, in one of the two forms", () => {
    expect(parseRestBase("https://academy.test/wp-json/yallapp/v1", SITE)).toBe("https://academy.test/wp-json/yallapp/v1");
    expect(parseRestBase("https://academy.test/wp-json/yallapp/v1/", "academy.test")).toBe("https://academy.test/wp-json/yallapp/v1");
    expect(parseRestBase("https://academy.test/?rest_route=/yallapp/v1", SITE)).toBe(QUERY);
    expect(parseRestBase("https://academy.test/index.php?rest_route=/yallapp/v1/", SITE)).toBe(QUERY);
    // Another host, even the www. one, is never followed.
    expect(parseRestBase("https://www.academy.test/?rest_route=/yallapp/v1", SITE)).toBeNull();
    // A site in a folder.
    expect(parseRestBase("https://academy.test/school/?rest_route=/yallapp/v1", "https://academy.test/school")).toBe("https://academy.test/school/?rest_route=/yallapp/v1");
    expect(parseRestBase("https://academy.test/?rest_route=/yallapp/v1", "https://academy.test/school")).toBeNull();
    for (const bad of [
      "https://other.test/wp-json/yallapp/v1",
      "http://academy.test/wp-json/yallapp/v1",
      "https://user:pw@academy.test/wp-json/yallapp/v1",
      "https://academy.test/wp-json/other/v1",
      "https://academy.test/?rest_route=/other/v1",
      "https://academy.test/?rest_route=/yallapp/v1&x=1",
      "https://academy.test/wp-json/yallapp/v1?x=1",
      "https://academy.test:8443/wp-json/yallapp/v1",
      "not a url",
      42,
    ]) {
      expect(parseRestBase(bad, SITE)).toBeNull();
    }
  });

  it("uses the form the app's site answers on, /wp-json/ unless Yallapp found otherwise", () => {
    expect(siteRestBase(app())).toBe("https://academy.test/wp-json/yallapp/v1");
    expect(siteRestBase(withBase(QUERY))).toBe(QUERY);
    expect(siteRestBase(withBase("https://evil.test/?rest_route=/yallapp/v1"))).toBe("https://academy.test/wp-json/yallapp/v1");
    expect(usesRestRoute(withBase(QUERY))).toBe(true);
    expect(usesRestRoute(app())).toBe(false);
    expect(ownApiBase(withBase(QUERY))).toBe(QUERY);
    expect(pluginRouteUrl(SITE, REFRESH_PATH, withBase(QUERY))).toBe("https://academy.test/?rest_route=/yallapp/v1/license/refresh");
    expect(pluginRouteUrl(SITE, REFRESH_PATH, app())).toBe("https://academy.test/wp-json/yallapp/v1/license/refresh");
    expect(pluginRouteUrl(SITE, REFRESH_PATH, null)).toBe("https://academy.test/wp-json/yallapp/v1/license/refresh");
  });
});

describe("finding the form a site answers on", () => {
  it("uses ?rest_route= when /wp-json/ answers with the host's HTML 404", async () => {
    const site = liteSpeedSite();
    expect(await findRestBase(SITE, { fetcher: site.fetcher, resolve: async () => PUBLIC })).toBe(QUERY);
    expect(site.asked).toEqual([
      "https://academy.test/wp-json/yallapp/v1/config?platform=android&app_version=1.0.0",
      "https://academy.test/?rest_route=/yallapp/v1/config&platform=android&app_version=1.0.0",
    ]);
  });

  it("keeps /wp-json/ when it answers JSON, a WordPress 404 included", async () => {
    const site = liteSpeedSite({ wpJson: true });
    expect(await findRestBase(SITE, { fetcher: site.fetcher, resolve: async () => PUBLIC })).toBe("https://academy.test/wp-json/yallapp/v1");
    expect(site.asked).toHaveLength(1);
  });

  it("learns nothing from a site that answers neither, or a private one", async () => {
    const html = async () => new Response(LITESPEED_404, { status: 404, headers: { "content-type": "text/html" } });
    expect(await findRestBase(SITE, { fetcher: html, resolve: async () => PUBLIC })).toBeNull();
    expect(await findRestBase(SITE, { fetcher: liteSpeedSite().fetcher, resolve: async () => ["10.0.0.5"] })).toBeNull();
    expect(await findRestBase("http://academy.test", { fetcher: liteSpeedSite().fetcher, resolve: async () => PUBLIC })).toBeNull();
  });

  it("checks the API on a ?rest_route= base", async () => {
    const site = liteSpeedSite();
    const result = await checkApi(QUERY, "lms", { fetcher: site.fetcher, resolve: async () => PUBLIC });
    expect(result.checks.find((c) => c.id === "reachable")?.ok).toBe(true);
    // /config answered 200 with JSON (what the fake leaves out of the contract doesn't matter here).
    expect(result.checks.find((c) => c.id === "config")?.detail ?? "").not.toMatch(/HTTP/);
    expect(site.asked[0]).toBe("https://academy.test/?rest_route=/yallapp/v1/config&platform=android&app_version=1.0.0");
    expect(site.asked.every((url) => !url.includes("/wp-json/"))).toBe(true);
    // Any other query stays refused.
    const other = await checkApi("https://academy.test/api?x=1", "lms", { fetcher: site.fetcher, resolve: async () => PUBLIC });
    expect(other.ok).toBe(false);
  });
});

describe("the license check keeps the form that works", () => {
  function site(licenseKey: string, extra: Record<string, unknown> = {}): SiteInfo {
    const parsed = parseSiteInfo({ license_key: licenseKey, site_url: SITE, plugin_version: "0.4.56", wp_version: "6.8", lms: "tutor", ...extra });
    if (!parsed.ok) throw new Error(JSON.stringify(parsed.result));
    return parsed.value;
  }

  async function wordpressSetup() {
    const setup = await setupClient();
    const created: App = { ...newApp(setup.client.id, SITE, NOW, "store"), backend: "wordpress" };
    await setup.store.createApp(created);
    const license = await setup.store.getLicenseForApp(setup.client.id, created.id);
    if (!license) throw new Error("no license");
    return { ...setup, licenseKey: revealLicenseKey(license, KEY), appId: created.id };
  }

  it("reads rest_base from the plugin's report", () => {
    expect(site("YALL-7K2D-9QWE-4MNB", { rest_base: QUERY }).restBase).toBe(QUERY);
    expect(site("YALL-7K2D-9QWE-4MNB").restBase).toBeNull();
  });

  it("finds ?rest_route= when the plugin reports /wp-json/ and the host doesn't serve it, once per report", async () => {
    const { store, licenseKey, appId } = await wordpressSetup();
    const asked: string[] = [];
    const finder = async (s: string) => {
      asked.push(s);
      return findRestBase(s, { fetcher: liteSpeedSite().fetcher, resolve: async () => PUBLIC });
    };
    const report = site(licenseKey!, { rest_base: "https://academy.test/wp-json/yallapp/v1" });
    expect((await activateLicense(store, report, NOW, { findRestBase: finder })).status).toBe(200);
    const saved = await store.getAppById(appId);
    expect(saved?.hostedSettings?.siteRestBase).toBe(QUERY);
    expect(saved?.hostedSettings?.siteRestReported).toBe("https://academy.test/wp-json/yallapp/v1");
    // The same report again: not asked again.
    await checkLicense(store, report, NOW, finder);
    expect(asked).toEqual([SITE]);
    // The build and the dashboard follow.
    const built = buildConfigFor(saved!, { id: "c1" }, { name: "1.0.0", code: 1 }, (id) => `https://yallapp.com.tr/api/v1/assets/${id}`);
    expect(built.rest_base).toBe(QUERY);
    expect(built.api_base_url).toBeUndefined();
    expect(usesRestRoute(saved!)).toBe(true);
  });

  it("keeps a reported ?rest_route= base (plain permalinks) without asking the site", async () => {
    const { store, licenseKey, appId } = await wordpressSetup();
    const finder = async () => {
      throw new Error("not asked");
    };
    await checkLicense(store, site(licenseKey!, { rest_base: "https://academy.test/index.php?rest_route=/yallapp/v1" }), NOW, finder);
    await activateLicense(store, site(licenseKey!, { rest_base: "https://academy.test/index.php?rest_route=/yallapp/v1" }), NOW, { findRestBase: finder });
    expect((await store.getAppById(appId))?.hostedSettings?.siteRestBase).toBe(QUERY);
  });

  it("asks again at the next check when the site answered on neither form", async () => {
    const { store, licenseKey, appId } = await wordpressSetup();
    await activateLicense(store, site(licenseKey!), NOW, { findRestBase: async () => null });
    expect((await store.getAppById(appId))?.hostedSettings?.siteRestReported).toBeUndefined();
    await checkLicense(store, site(licenseKey!), NOW, async () => QUERY);
    expect((await store.getAppById(appId))?.hostedSettings?.siteRestBase).toBe(QUERY);
  });

  it("never keeps a base on another host", async () => {
    const { store, licenseKey, appId } = await wordpressSetup();
    await activateLicense(store, site(licenseKey!, { rest_base: "https://other.test/?rest_route=/yallapp/v1" }), NOW, { findRestBase: async () => "https://other.test/?rest_route=/yallapp/v1" });
    expect((await store.getAppById(appId))?.hostedSettings?.siteRestBase ?? null).toBeNull();
  });

  it("sends the platform's calls to the site on ?rest_route=", async () => {
    const { store, licenseKey, appId } = await wordpressSetup();
    await activateLicense(store, site(licenseKey!), NOW, { findRestBase: async () => QUERY });
    const sent: string[] = [];
    const fetcher = async (url: string) => {
      sent.push(url);
      return new Response(JSON.stringify({ status: "active" }), { status: 202 });
    };
    expect(await refreshSite({ store, key: KEY, now: NOW, fetcher, resolve: async () => PUBLIC }, appId)).toBe("sent");
    expect(sent).toEqual(["https://academy.test/?rest_route=/yallapp/v1/license/refresh"]);
  });

  it("validates a build with rest_base against the schema", () => {
    const built = buildConfigFor({ ...withBase(QUERY), appName: "Ada", shortName: "Ada", androidPackage: "com.ada.app", iosBundleId: "com.ada.app" }, { id: "c1" }, { name: "1.0.0", code: 1 }, (id) => `https://yallapp.com.tr/api/v1/assets/${id}`);
    expect(built.rest_base).toBe(QUERY);
    const checked = validateBuildConfig(built);
    expect(checked.ok ? [] : checked.errors).toEqual([]);
    expect(validateBuildConfig({ ...built, rest_base: "https://academy.test/?x=1" }).ok).toBe(false);
  });
});
