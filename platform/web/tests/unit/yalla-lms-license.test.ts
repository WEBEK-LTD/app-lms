import { describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import type { AppAddon } from "@/lib/addons/types";
import type { App } from "@/lib/data/types";
import { licenseKeyOfYallaLmsCode, parseSiteInfo, yallaLmsCode, yallaLmsLicense, type SiteInfo } from "@/lib/license/service";
import { plansWith, type Plan } from "@/lib/plans";
import { days, NOW, setupClient } from "./helpers";

/**
 * 237 Yalla LMS (lms-plugin) asks the license API with `product: yalla_lms`
 * and a YLMS- code: the app's license by another name. Active when the plan
 * has `yalla_lms` (source plan) or an add-on switches it on (source addon).
 */

async function academy(plan: Plan, options: { activeSite?: string } = {}) {
  const setup = await setupClient({ plan });
  const app: App = { ...newApp(setup.client.id, "https://academy.test", NOW, "store"), backend: "wordpress" };
  await setup.store.createApp(app);
  const license = (await setup.store.getLicenseForApp(setup.client.id, app.id))!;
  if (options.activeSite) {
    await setup.store.claimActivation({ licenseId: license.id, siteUrl: options.activeSite, siteUrlRaw: `https://${options.activeSite}/`, pluginVersion: "0.5.0", wpVersion: "7.1.3", lms: "tutor", store: "", bookings: "", activatedAt: NOW, lastCheckedAt: NOW });
  }
  const site = (code: string): SiteInfo => {
    const parsed = parseSiteInfo({ license_key: code, product: "yalla_lms", product_version: "1.0.0", site_url: "https://academy.test/", plugin_version: "1.0.0", wp_version: "7.1.3", lms: "yalla-lms" });
    if (!parsed.ok) throw new Error(JSON.stringify(parsed.result));
    return parsed.value;
  };
  return { ...setup, app, license, code: yallaLmsCode(setup.licenseKey!), site };
}

function addon(clientId: string, appId: string): AppAddon {
  return { id: "aa1", clientId, appId, addonId: "yalla-lms", kind: "feature", name: "Yalla LMS", limit: null, amount: null, feature: "yalla_lms", billing: "12", activeUntil: days(300), status: "active", paymentId: null, grantedBy: "team@yallapp.test", taskStatus: null, taskNote: null, remindedFor: null, createdAt: NOW, updatedAt: NOW };
}

describe("237 Yalla LMS's code", () => {
  it("is the license key with YLMS-, and back", () => {
    expect(yallaLmsCode("YALL-7K2D-9QWE-4MNB")).toBe("YLMS-7K2D-9QWE-4MNB");
    expect(licenseKeyOfYallaLmsCode(" ylms-7k2d-9qwe-4mnb ")).toBe("YALL-7K2D-9QWE-4MNB");
    expect(licenseKeyOfYallaLmsCode("YALL-7K2D-9QWE-4MNB")).toBeNull();
    expect(licenseKeyOfYallaLmsCode("YLMS-0000-0000-0000")).toBeNull();
  });

  it("is read only with the product, and the product only with a YLMS- code", () => {
    const body = { site_url: "https://academy.test/", plugin_version: "1.0.0" };
    expect(parseSiteInfo({ ...body, license_key: "YLMS-7K2D-9QWE-4MNB", product: "yalla_lms" })).toMatchObject({ ok: true, value: { licenseKey: "YALL-7K2D-9QWE-4MNB", product: "yalla_lms" } });
    expect(parseSiteInfo({ ...body, license_key: "YALL-7K2D-9QWE-4MNB", product: "yalla_lms" }).ok).toBe(false);
    expect(parseSiteInfo({ ...body, license_key: "YLMS-7K2D-9QWE-4MNB" }).ok).toBe(false);
    expect(parseSiteInfo({ ...body, license_key: "YALL-7K2D-9QWE-4MNB", product: "other" }).ok).toBe(false);
    const yallapp = parseSiteInfo({ ...body, license_key: "YALL-7K2D-9QWE-4MNB" });
    expect(yallapp.ok && yallapp.value.product).toBeUndefined();
  });
});

describe("237 Yalla LMS's activation and check", () => {
  it("is active from a plan that has it (by default Business), with source plan", async () => {
    const a = await academy("business");
    const result = await yallaLmsLicense(a.store, a.site(a.code), NOW, "activate");
    expect(result).toMatchObject({ status: 200, body: { status: "active", plan: "business", source: "plan" } });
    expect((result as { body: { features: string[] } }).body.features).toContain("yalla_lms");
    // It never takes the license's site: the Yallapp plugin keeps it.
    expect(await a.store.getActivation(a.license.id)).toBeNull();
  });

  it("is refused on a plan without it (238: activation and check alike, as for an unknown code)", async () => {
    const a = await academy("growth");
    expect(await yallaLmsLicense(a.store, a.site(a.code), NOW, "activate", { floorMs: 0 })).toMatchObject({ status: 403, body: { code: "license_not_for_site" } });
    expect(await yallaLmsLicense(a.store, a.site(a.code), NOW, "check", { floorMs: 0 })).toMatchObject({ status: 403, body: { code: "license_not_for_site" } });
  });

  it("238 says expired when the plan has it but the licence ended", async () => {
    const a = await academy("business");
    expect(await yallaLmsLicense(a.store, a.site(a.code), days(60), "check", { floorMs: 0 })).toMatchObject({ status: 200, body: { status: "expired" } });
  });

  it("is active from an add-on on a plan without it, with source addon", async () => {
    const a = await academy("growth");
    await a.store.createAppAddon(addon(a.client.id, a.app.id));
    expect(await yallaLmsLicense(a.store, a.site(a.code), NOW, "check")).toMatchObject({ status: 200, body: { status: "active", source: "addon" } });
  });

  it("238 answers a code that isn't anyone's as it answers a product the code doesn't have: 403, taking at least the floor", async () => {
    const a = await academy("growth");
    const started = Date.now();
    const unknown = await yallaLmsLicense(a.store, a.site("YLMS-2345-6789-ABCD"), NOW, "activate", { floorMs: 60 });
    expect(Date.now() - started).toBeGreaterThanOrEqual(55);
    const notOwned = await yallaLmsLicense(a.store, a.site(a.code), NOW, "activate", { floorMs: 60 });
    expect(unknown).toEqual(notOwned);
    expect(unknown).toMatchObject({ status: 403, body: { code: "license_not_for_site" } });
  });

  it("works only on the site the license is active on", async () => {
    const same = await academy("business", { activeSite: "academy.test" });
    expect(await yallaLmsLicense(same.store, same.site(same.code), NOW, "activate")).toMatchObject({ status: 200, body: { status: "active" } });
    const other = await academy("business", { activeSite: "elsewhere.test" });
    // 238 Another site: an activation is told the code is in use; a check gets license_not_for_site.
    expect(await yallaLmsLicense(other.store, other.site(other.code), NOW, "activate", { floorMs: 0 })).toMatchObject({ status: 403, body: { code: "license_in_use" } });
    expect(await yallaLmsLicense(other.store, other.site(other.code), NOW, "check", { floorMs: 0 })).toMatchObject({ status: 403, body: { code: "license_not_for_site" } });
  });
});

describe("238 the plans that include Yalla LMS and the theme", () => {
  it("are Business, and any plan the team ticks them on: no Studio plan has them by default any more", () => {
    const known = ["studio", "school", "instructors", "university", "push"];
    const plans = plansWith({
      studio_1: { version: 2, features: ["studio", "school"], knownFeatures: known },
      studio_2: { version: 2, features: ["studio", "push"], knownFeatures: known },
      studio_3: { version: 2, features: ["studio", "instructors"], knownFeatures: [...known, "yalla_lms"] },
    } as Parameters<typeof plansWith>[0]);
    expect(plans.business.features).toContain("yalla_lms");
    expect(plans.business.features).toContain("yalla_theme");
    expect(plans.growth.features).not.toContain("yalla_lms");
    expect(plans.studio_1.features).not.toContain("yalla_lms");
    expect(plans.studio_2.features).not.toContain("yalla_lms");
    // Saved knowing Yalla LMS and left unticked: off.
    expect(plans.studio_3.features).not.toContain("yalla_lms");
  });
});
