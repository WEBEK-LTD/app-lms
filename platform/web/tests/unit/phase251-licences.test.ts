import { beforeEach, describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { LIFETIME_END } from "@/lib/billing/periods";
import { paymentWhat } from "@/lib/billing/receipt";
import type { AppAddon } from "@/lib/addons/types";
import type { App } from "@/lib/data/types";
import { effectivePlans } from "@/lib/entitlements";
import { deactivateLicense, parseSiteInfo, yallaClientOfCode, yallaExamsUpdate, yallaLicense, yallaLmsCode, type SiteInfo } from "@/lib/license/service";
import { plansWith } from "@/lib/plans";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { accountYalla } from "@/lib/yalla/access";
import { catalogOf } from "@/lib/yalla/catalog";
import { hashYallaCode, maskYallaCode, releaseYallaSite, revealYallaCode, sitesOfCode } from "@/lib/yalla/codes";
import { remindEndingYalla } from "@/lib/yalla/notify";
import { ITEMS_238, yallaItemsOnSale, yallaOffer, yallaOfferBody } from "@/lib/yalla/offer";
import { giveYallaYear, setYallaRenewal } from "@/lib/yalla/payment";
import { DEFAULT_YALLA_PRICES, yallaBillingOf, yallaBundleOf, yallaPricesOf, yallaSitesOf } from "@/lib/yalla/prices";
import { cleanYallaRule, featuresWithYallaRules, keepYallaFeatures, legacyYallaRule, planIncludedProducts, yallaItemDiscount, yallaRuleOf } from "@/lib/yalla/rules";
import { productsOfItem, YALLA_ITEMS, yallaItemName, type YallaProductsSetting } from "@/lib/yalla/types";
import { days, KEY, NOW, paidRow, setupClient } from "./helpers";

/** 251 Licences without an app: the rule table, periods, sites per code, the bundle, Yalla Exams, and day one exactly as 238. */

const NO_FLOOR = { floorMs: 0 };

// The settings cache outlives each test's store: every test starts from none.
beforeEach(() => clearPlatformSettingsCache());
const buy = (item: string) => `https://yallapp.test/dashboard/yalla?buy=${item}`;

function siteInfo(code: string, product: "yalla_lms" | "yalla_theme" | "yalla_exams", site = "https://academy.test/"): SiteInfo {
  const parsed = parseSiteInfo({ license_key: code, product, site_url: site, plugin_version: "1.0.0" });
  if (!parsed.ok) throw new Error(JSON.stringify(parsed.result));
  return parsed.value;
}

async function setting(store: { setPlatformSetting: (k: "yallaProducts", v: YallaProductsSetting, by: string, at: Date) => Promise<void> }, value: YallaProductsSetting) {
  await store.setPlatformSetting("yallaProducts", value, "t", NOW);
  clearPlatformSettingsCache();
}

async function planless(item: "yalla_lms" | "yalla_theme" | "yalla_exams" | "bundle" | null = "bundle", extra: Partial<Parameters<typeof giveYallaYear>[1]> = {}) {
  const setup = await setupClient({ activate: false });
  if (item) await giveYallaYear(setup.store, { clientId: setup.client.id, item, now: NOW, encryptionKey: KEY, payment: await paidRow(setup.store, setup.client.id, "pay-1", { purpose: "yalla" }), ...extra });
  const code = await setup.store.getYallaCodeOfClient(setup.client.id);
  return { ...setup, code, plain: code ? revealYallaCode(code, KEY) : null };
}

describe("251 day one: everything answers as 238 did", () => {
  it("keeps the 238 offer body byte for byte for a visitor, a discounted plan, Business and an owner, until the team changes anything", async () => {
    // The visitor's body, as 238's test pins it, with no options and with the catalog of a 238 setting.
    const visitor = yallaOfferBody(yallaOffer(null, DEFAULT_YALLA_PRICES, "USD", 50), buy);
    const catalog = catalogOf({ prices: { yalla_lms: DEFAULT_YALLA_PRICES.yalla_lms, yalla_theme: DEFAULT_YALLA_PRICES.yalla_theme, bundle: DEFAULT_YALLA_PRICES.bundle } }, []);
    expect(catalog.items).toEqual(ITEMS_238);
    const viaCatalog = yallaOfferBody(yallaOffer(null, catalog.prices, "USD", 50, { items: catalog.items, billing: catalog.billing, bundle: catalog.bundle }), buy);
    expect(JSON.stringify(viaCatalog)).toBe(JSON.stringify(visitor));
    expect(visitor.items.map((i) => [i.product, i.price.billing, i.price.amount])).toEqual([
      ["yalla_lms", "year", "300.00"],
      ["yalla_theme", "year", "300.00"],
      ["bundle", "year", "400.00"],
    ]);

    // A plan with a 20% discount: every item 20% off, as 238.
    const holder = await setupClient({ plan: "growth" });
    await setting(holder.store, { prices: DEFAULT_YALLA_PRICES, discounts: { growth: 20 } });
    const account = await accountYalla(holder.store, holder.client, NOW);
    expect(account).toMatchObject({ activePlan: true, discountPercent: 20 });
    expect(account.discounts).toEqual({ yalla_lms: 20, yalla_theme: 20, yalla_exams: 20, yalla_seasons: 20, yalla_editor: 20, yalla_store: 20, bundle: 20 });
    expect(yallaOfferBody(yallaOffer(account, DEFAULT_YALLA_PRICES, "USD", 50), buy).items.map((i) => [i.product, i.discount, i.final.amount])).toEqual([
      ["yalla_lms", { percent: 20 }, "240.00"],
      ["yalla_theme", { percent: 20 }, "240.00"],
      ["bundle", { percent: 20 }, "320.00"],
    ]);

    // Business: both included (and the bundle), its discount on every item as before.
    const business = await setupClient({ plan: "business" });
    await setting(business.store, { prices: DEFAULT_YALLA_PRICES, discounts: { business: 10 } });
    const b = await accountYalla(business.store, business.client, NOW);
    expect(Object.keys(b.included).sort()).toEqual(["yalla_lms", "yalla_theme"]);
    expect(yallaOfferBody(yallaOffer(b, DEFAULT_YALLA_PRICES, "USD", 50), buy).items.map((i) => [i.product, i.included, i.discount])).toEqual([
      ["yalla_lms", true, { percent: 10 }],
      ["yalla_theme", true, { percent: 10 }],
      ["bundle", true, { percent: 10 }],
    ]);
  });

  it("derives each plan's rule from its features and discount: included for a product it has, the bundle only when it has all, else the discount", () => {
    const plans = plansWith({});
    const s: YallaProductsSetting = { prices: DEFAULT_YALLA_PRICES, discounts: { growth: 15, business: 5 } };
    expect(YALLA_ITEMS.map((i) => yallaRuleOf(s, plans, "business", i))).toEqual([{ kind: "included" }, { kind: "included" }, { kind: "discount", percent: 5 }, { kind: "discount", percent: 5 }, { kind: "discount", percent: 5 }, { kind: "discount", percent: 5 }, { kind: "included" }]);
    expect(YALLA_ITEMS.map((i) => yallaRuleOf(s, plans, "growth", i))).toEqual([
      { kind: "discount", percent: 15 },
      { kind: "discount", percent: 15 },
      { kind: "discount", percent: 15 },
      { kind: "discount", percent: 15 },
      { kind: "discount", percent: 15 },
      { kind: "discount", percent: 15 },
      { kind: "discount", percent: 15 },
    ]);
    expect(yallaRuleOf(s, plans, "starter", "yalla_lms")).toEqual({ kind: "none" });
    // A plan that has only Yalla LMS: it's included; the bundle isn't (it needs both), it keeps the discount.
    const lmsOnly = { ...plans, growth: { ...plans.growth, features: [...plans.growth.features, "yalla_lms" as const] } };
    expect(legacyYallaRule(s, lmsOnly, "growth", "yalla_lms")).toEqual({ kind: "included" });
    expect(legacyYallaRule(s, lmsOnly, "growth", "bundle")).toEqual({ kind: "discount", percent: 15 });
    expect(planIncludedProducts(s, lmsOnly, "growth")).toEqual(["yalla_lms"]);
  });

  it("keeps an add-on's Yalla LMS working, as an add-on, and never counts the plan's own product as one", async () => {
    const holder = await setupClient({ plan: "growth" });
    const app: App = { ...newApp(holder.client.id, "https://academy.test", NOW, "store"), backend: "wordpress" };
    await holder.store.createApp(app);
    const addon: AppAddon = { id: "aa1", clientId: holder.client.id, appId: app.id, addonId: "yalla-lms", kind: "feature", name: "Yalla LMS", limit: null, amount: null, feature: "yalla_lms", billing: "12", activeUntil: days(300), status: "active", paymentId: null, grantedBy: "team@yallapp.test", taskStatus: null, taskNote: null, remindedFor: null, createdAt: NOW, updatedAt: NOW };
    await holder.store.createAppAddon(addon);
    expect((await accountYalla(holder.store, holder.client, NOW)).included.yalla_lms?.source).toBe("addon");
    // The plan's own rule says included: the plan, not the add-on.
    await setting(holder.store, { prices: DEFAULT_YALLA_PRICES, rules: { growth: { yalla_lms: { kind: "included" }, yalla_theme: { kind: "none" }, yalla_exams: { kind: "none" }, bundle: { kind: "none" } } } });
    expect((await accountYalla(holder.store, holder.client, NOW)).included.yalla_lms?.source).toBe("plan");
    // Business saved as "none" on Yalla LMS while its features still have it: never counted as an add-on.
    const business = await setupClient({ plan: "business" });
    await setting(business.store, { prices: DEFAULT_YALLA_PRICES, rules: { business: { yalla_lms: { kind: "none" }, yalla_theme: { kind: "included" }, yalla_exams: { kind: "none" }, bundle: { kind: "none" } } } });
    const b = await accountYalla(business.store, business.client, NOW);
    expect(b.included.yalla_lms).toBeUndefined();
    expect(b.included.yalla_theme?.source).toBe("plan");
  });
});

describe("251 the rule table", () => {
  it("cleans saved rules: the discount clamped 0–40 (0 is none), anything unknown is not a rule", () => {
    expect(cleanYallaRule({ kind: "discount", percent: 90 })).toEqual({ kind: "discount", percent: 40 });
    expect(cleanYallaRule({ kind: "discount", percent: 0 })).toEqual({ kind: "none" });
    expect(cleanYallaRule({ kind: "discount", percent: "12" })).toEqual({ kind: "discount", percent: 12 });
    expect(cleanYallaRule({ kind: "included" })).toEqual({ kind: "included" });
    expect(cleanYallaRule({ kind: "free" })).toBeNull();
    expect(cleanYallaRule(null)).toBeNull();
  });

  it("gives a saved rule over the features: a discount per item, an item included, or nothing; an included bundle includes its products", async () => {
    const holder = await setupClient({ plan: "growth" });
    await setting(holder.store, {
      prices: DEFAULT_YALLA_PRICES,
      discounts: { growth: 30 },
      rules: { growth: { yalla_lms: { kind: "discount", percent: 25 }, yalla_theme: { kind: "none" }, yalla_exams: { kind: "included" }, bundle: { kind: "discount", percent: 10 } } },
    });
    const account = await accountYalla(holder.store, holder.client, NOW);
    expect(account.discounts).toMatchObject({ yalla_lms: 25, yalla_theme: 0, yalla_exams: 0, bundle: 10 });
    expect(Object.keys(account.included)).toEqual(["yalla_exams"]);
    const offer = yallaOffer(account, DEFAULT_YALLA_PRICES, "USD", 50);
    expect(offer.items.map((i) => [i.item, i.finalCents, i.discountPercent])).toEqual([
      ["yalla_lms", 22500, 25],
      ["yalla_theme", 30000, 0],
      ["bundle", 36000, 10],
    ]);
    // A plan with the bundle included: each of its products is included.
    await setting(holder.store, { prices: DEFAULT_YALLA_PRICES, rules: { growth: { yalla_lms: { kind: "none" }, yalla_theme: { kind: "none" }, yalla_exams: { kind: "none" }, bundle: { kind: "included" } } } });
    expect(Object.keys((await accountYalla(holder.store, holder.client, NOW)).included).sort()).toEqual(["yalla_lms", "yalla_theme"]);
    // Business with its rules saved as "none": nothing included any more, the licence answer agrees.
    const business = await setupClient({ plan: "business" });
    await setting(business.store, { prices: DEFAULT_YALLA_PRICES, rules: { business: { yalla_lms: { kind: "none" }, yalla_theme: { kind: "none" }, yalla_exams: { kind: "none" }, bundle: { kind: "none" } } } });
    expect((await accountYalla(business.store, business.client, NOW)).included).toEqual({});
  });

  it("keeps a plan's yalla features in step with its rules, and the plans' forms keep them as they were", () => {
    expect(featuresWithYallaRules(["ios", "push", "yalla_lms"], ["yalla_theme", "yalla_exams"])).toEqual(["ios", "push", "yalla_theme", "yalla_exams"]);
    expect(keepYallaFeatures(["ios", "yalla_exams"], ["push", "yalla_lms"])).toEqual(["ios", "yalla_lms"]);
    expect(yallaItemDiscount({ discounts: { growth: 20 } }, "growth", "yalla_lms")).toBe(20);
    expect(yallaItemDiscount({ discounts: { growth: 20 }, rules: { growth: { yalla_lms: { kind: "included" } } } }, "growth", "yalla_lms")).toBe(0);
  });
});

describe("251 periods: a year, a month, or once for good", () => {
  it("reads each item's period, a year until the team chooses, and answers it in the offer", () => {
    expect(yallaBillingOf(null, "bundle")).toBe("year");
    expect(yallaBillingOf({ billing: { yalla_lms: "month", bundle: "weekly" as never } }, "bundle")).toBe("year");
    const catalog = catalogOf({ prices: DEFAULT_YALLA_PRICES, billing: { yalla_lms: "month", yalla_theme: "once" } }, []);
    const body = yallaOfferBody(yallaOffer(null, catalog.prices, "USD", 50, { items: catalog.items, billing: catalog.billing }), buy);
    expect(body.items.map((i) => [i.product, i.price.billing])).toEqual([
      ["yalla_lms", "month"],
      ["yalla_theme", "once"],
      ["bundle", "year"],
    ]);
  });

  it("extends a month from the end, gives once for good with nothing to renew, no reminder and no end date", async () => {
    const monthly = await planless("yalla_lms", { billing: "month" });
    const [m] = await monthly.store.listYallaEntitlements({ clientId: monthly.client.id });
    expect(m!.activeUntil.toISOString().slice(0, 10)).toBe("2026-11-12");
    expect(m!.renew).toBe(true);
    await giveYallaYear(monthly.store, { clientId: monthly.client.id, item: "yalla_lms", now: days(5), encryptionKey: KEY, payment: await paidRow(monthly.store, monthly.client.id, "pay-2", { purpose: "yalla" }), billing: "month" });
    expect((await monthly.store.listYallaEntitlements({ clientId: monthly.client.id }))[0]!.activeUntil.toISOString().slice(0, 10)).toBe("2026-12-12");

    const lifetime = await planless("yalla_theme", { billing: "once" });
    const [l] = await lifetime.store.listYallaEntitlements({ clientId: lifetime.client.id });
    expect(l!.activeUntil.getTime()).toBe(LIFETIME_END.getTime());
    expect(l!.renew).toBe(false);
    expect(await setYallaRenewal(lifetime.store, lifetime.client.id, "yalla_theme", true, NOW)).toBe(false);
    const active = await yallaLicense(lifetime.store, siteInfo(lifetime.plain!, "yalla_theme"), days(4000), "activate", NO_FLOOR);
    expect(active).toMatchObject({ status: 200, body: { status: "active", source: "purchase", expires_at: null } });
    // The daily reminder skips it.
    expect(await lifetime.store.listYallaEntitlements({ endingBefore: days(100000), limit: 10 })).toEqual([]);
    await remindEndingYalla({ store: lifetime.store, now: NOW });
    expect((await lifetime.store.listYallaEntitlements({ clientId: lifetime.client.id }))[0]!.remindedFor).toBeNull();
  });

  it("names the period on the receipt line", () => {
    const base = { months: 12 as const, purpose: "yalla" as const, storagePacks: null };
    expect(paymentWhat({ ...base, yalla: { item: "bundle", listUsdCents: 40000, discountPercent: 0 } }, "")).toBe("Yalla LMS and the Yalla theme · 1 year");
    expect(paymentWhat({ ...base, months: 1 as const, yalla: { item: "yalla_lms", listUsdCents: 3000, discountPercent: 0, billing: "month" } }, "")).toBe("Yalla LMS · 1 month");
    expect(paymentWhat({ ...base, months: 0 as const, yalla: { item: "bundle", listUsdCents: 9000, discountPercent: 0, billing: "once", products: ["yalla_lms", "yalla_theme", "yalla_exams"] } }, "")).toBe("Yalla LMS, the Yalla theme and Yalla Exams · Lifetime");
  });
});

describe("251 sites per code", () => {
  it("stays one website for every product while the limit is 1 (238's rule), and the code's site column stays its first site", async () => {
    const { store, plain, code } = await planless("bundle");
    expect(await yallaLicense(store, siteInfo(plain!, "yalla_lms"), NOW, "activate", NO_FLOOR)).toMatchObject({ status: 200 });
    expect(await yallaLicense(store, siteInfo(plain!, "yalla_theme"), NOW, "check", NO_FLOOR)).toMatchObject({ status: 200, body: { status: "active" } });
    expect(await yallaLicense(store, siteInfo(plain!, "yalla_theme", "https://two.test/"), NOW, "activate", NO_FLOOR)).toMatchObject({ status: 403, body: { code: "license_in_use" } });
    expect(sitesOfCode(await store.listYallaCodeSites(code!.id))).toEqual([{ siteUrl: "academy.test", boundAt: NOW, products: ["yalla_lms", "yalla_theme"] }]);
    expect((await store.getYallaCodeByHash(hashYallaCode(plain!)))!.siteUrl).toBe("academy.test");
  });

  it("allows as many sites per product as the team sets, each product on its own count", async () => {
    const { store, plain, code } = await planless("bundle");
    await setting(store, { prices: DEFAULT_YALLA_PRICES, sites: { yalla_lms: 3, yalla_theme: 1 } });
    expect(yallaSitesOf({ sites: { yalla_lms: 3 } }, "yalla_lms")).toBe(3);
    expect(yallaSitesOf({ sites: { yalla_lms: 0 } }, "yalla_lms")).toBe(1);
    for (const site of ["https://a.test/", "https://b.test/", "https://c.test/"]) expect(await yallaLicense(store, siteInfo(plain!, "yalla_lms", site), NOW, "activate", NO_FLOOR)).toMatchObject({ status: 200 });
    expect(await yallaLicense(store, siteInfo(plain!, "yalla_lms", "https://d.test/"), NOW, "activate", NO_FLOOR)).toMatchObject({ status: 403, body: { code: "license_in_use" } });
    // The theme may be on one of them only.
    expect(await yallaLicense(store, siteInfo(plain!, "yalla_theme", "https://b.test/"), NOW, "activate", NO_FLOOR)).toMatchObject({ status: 200 });
    expect(await yallaLicense(store, siteInfo(plain!, "yalla_theme", "https://c.test/"), NOW, "activate", NO_FLOOR)).toMatchObject({ status: 403 });
    expect(await yallaLicense(store, siteInfo(plain!, "yalla_theme", "https://c.test/"), NOW, "check", NO_FLOOR)).toMatchObject({ status: 403, body: { code: "license_not_for_site" } });
    // Releasing one site (one release counted) makes room on it for both.
    expect(await releaseYallaSite(store, (await store.getYallaCode(code!.id))!, NOW, "b.test")).toEqual({ ok: true });
    expect(sitesOfCode(await store.listYallaCodeSites(code!.id)).map((s) => s.siteUrl)).toEqual(["a.test", "c.test"]);
    expect(await yallaLicense(store, siteInfo(plain!, "yalla_theme", "https://c.test/"), NOW, "activate", NO_FLOOR)).toMatchObject({ status: 200 });
    expect((await store.getYallaCode(code!.id))!.releases).toHaveLength(1);
  });

  it("lets only one of many first activations take the last room at once", async () => {
    for (let round = 0; round < 3; round += 1) {
      const { store, plain, code } = await planless("bundle");
      await setting(store, { prices: DEFAULT_YALLA_PRICES, sites: { yalla_lms: 2, yalla_theme: 2 } });
      const answers = await Promise.all(["https://1.test/", "https://2.test/", "https://3.test/", "https://4.test/"].map((s) => yallaLicense(store, siteInfo(plain!, "yalla_lms", s), NOW, "activate", NO_FLOOR)));
      expect(answers.filter((a) => a.status === 200)).toHaveLength(2);
      expect(new Set((await store.listYallaCodeSites(code!.id)).map((s) => s.siteUrl)).size).toBe(2);
    }
  });

  it("backfills like the migration: a 238 code bound to a site keeps it for every product, with no re-activation", async () => {
    const { store, plain, code } = await planless("bundle");
    // A code bound before 251 (only yalla_codes.site_url), then the migration's rows for each product.
    await store.updateYallaCode(code!.id, { siteUrl: "old.test", siteBoundAt: days(-10), updatedAt: days(-10) });
    for (const product of ["yalla_lms", "yalla_theme", "yalla_exams"] as const) await store.bindYallaCodeSite({ codeId: code!.id, product, siteUrl: "old.test", now: days(-10), maxSites: 1, maxProductSites: 1 });
    for (const product of ["yalla_lms", "yalla_theme"] as const) expect(await yallaLicense(store, siteInfo(plain!, product, "https://old.test/"), NOW, "check", NO_FLOOR)).toMatchObject({ status: 200, body: { status: "active" } });
    expect(await yallaLicense(store, siteInfo(plain!, "yalla_lms", "https://new.test/"), NOW, "activate", NO_FLOOR)).toMatchObject({ status: 403, body: { code: "license_in_use" } });
    // The site deactivating itself frees it for every product.
    expect(await deactivateLicense(store, { license_key: plain, site_url: "https://old.test/", product: "yalla_theme" }, NOW)).toEqual({ status: 204 });
    expect(await store.listYallaCodeSites(code!.id)).toEqual([]);
    expect((await store.getYallaCode(code!.id))!.siteUrl).toBeNull();
  });

  it("keeps an app's code on its app's site whatever the limit (the Yallapp plugin's licence is untouched)", async () => {
    const business = await setupClient({ plan: "business" });
    const app: App = { ...newApp(business.client.id, "https://academy.test", NOW, "store"), backend: "wordpress" };
    await business.store.createApp(app);
    const license = (await business.store.getLicenseForApp(business.client.id, app.id))!;
    await business.store.claimActivation({ licenseId: license.id, siteUrl: "academy.test", siteUrlRaw: "https://academy.test/", pluginVersion: "0.5.0", wpVersion: "7.1.3", lms: "tutor", store: "", bookings: "", activatedAt: NOW, lastCheckedAt: NOW });
    await setting(business.store, { prices: DEFAULT_YALLA_PRICES, sites: { yalla_lms: 5, yalla_theme: 5 } });
    const code = yallaLmsCode(business.licenseKey!);
    expect(await yallaLicense(business.store, siteInfo(code, "yalla_lms", "https://other.test/"), NOW, "activate", NO_FLOOR)).toMatchObject({ status: 403, body: { code: "license_in_use" } });
    expect((await business.store.getActivation(license.id))?.siteUrl).toBe("academy.test");
  });
});

describe("251 the bundle and Yalla Exams", () => {
  it("gives the bundle's products as the team chose them (two or more), the default one being 238's", async () => {
    expect(yallaBundleOf(null)).toEqual(["yalla_lms", "yalla_theme"]);
    expect(yallaBundleOf({ bundle: ["yalla_exams"] })).toEqual(["yalla_lms", "yalla_theme"]);
    expect(yallaBundleOf({ bundle: ["yalla_exams", "yalla_lms", "x" as never] })).toEqual(["yalla_lms", "yalla_exams"]);
    expect(productsOfItem("bundle", ["yalla_exams", "yalla_theme", "yalla_lms"])).toEqual(["yalla_lms", "yalla_theme", "yalla_exams"]);
    expect(yallaItemName("bundle")).toBe("Yalla LMS and the Yalla theme");
    // Bought with three products: the code answers the three in `products`, whatever is asked.
    const { store, plain } = await planless("bundle", { products: ["yalla_lms", "yalla_theme", "yalla_exams"] });
    const answer = await yallaLicense(store, siteInfo(plain!, "yalla_exams"), NOW, "activate", NO_FLOOR);
    expect(answer).toMatchObject({ status: 200, body: { status: "active", source: "purchase", products: ["yalla_lms", "yalla_theme", "yalla_exams"] } });
    expect(answer.status === 200 ? Object.keys(answer.body) : []).toEqual(expect.arrayContaining(["status", "plan", "features", "limits", "products", "source", "expires_at"]));
  });

  it("sells Yalla Exams once it has a published release, at its own default price, and answers its updates like Yalla LMS's", async () => {
    expect(DEFAULT_YALLA_PRICES.yalla_exams).toEqual({ usdCents: 30000, egpCents: null });
    expect(yallaPricesOf({ prices: { yalla_lms: { usdCents: 25000, egpCents: null } } }).yalla_exams).toEqual(DEFAULT_YALLA_PRICES.yalla_exams);
    expect(yallaItemsOnSale([])).toEqual(["yalla_lms", "yalla_theme", "bundle"]);
    expect(yallaItemsOnSale(["yalla_exams"])).toEqual(["yalla_lms", "yalla_theme", "yalla_exams", "bundle"]);
    expect(yallaItemsOnSale([], ["yalla_lms", "yalla_exams"])).toEqual(["yalla_lms", "yalla_theme"]);
    const { store, plain } = await planless("yalla_exams");
    const release = { id: "e1", product: "yalla_exams" as const, version: "1.0.2", changelog: "- Exams", requiresWp: "6.0", requiresPhp: "7.4", testedWp: "6.8", blobKey: "plugin/yalla-exams-1.0.2.zip", size: 10, sha256: "x".repeat(64), published: true, createdAt: NOW };
    await store.createRelease(release);
    expect(catalogOf(null, [release]).items).toEqual(["yalla_lms", "yalla_theme", "yalla_exams", "bundle"]);
    await yallaLicense(store, siteInfo(plain!, "yalla_exams"), NOW, "activate", NO_FLOOR);
    const query = (site = "https://academy.test/") => new URLSearchParams({ license_key: plain!, site_url: site, version: "1.0.0" });
    expect(await yallaExamsUpdate(store, query(), NOW, (r) => `https://dl.test/${r.id}`, NO_FLOOR)).toMatchObject({ status: 200, body: { version: "1.0.2", download_url: "https://dl.test/e1" } });
    expect(await yallaExamsUpdate(store, query("https://other.test/"), NOW, () => "x", NO_FLOOR)).toEqual({ status: 204 });
    expect(await yallaLicense(store, siteInfo(plain!, "yalla_lms"), NOW, "check", NO_FLOOR)).toMatchObject({ status: 403, body: { code: "license_not_for_site" } });
    expect(parseSiteInfo({ license_key: plain, product: "yalla_quiz", site_url: "https://academy.test/", plugin_version: "1.0.0" })).toMatchObject({ ok: false });
  });
});

describe("251 codes: masked, revoked", () => {
  it("masks every code but its last four, and a revoked code is an unknown one everywhere", async () => {
    expect(maskYallaCode("AB12")).toBe("YLMS-••••-••••-AB12");
    const { store, plain, code, client } = await planless("bundle");
    await yallaLicense(store, siteInfo(plain!, "yalla_lms"), NOW, "activate", NO_FLOOR);
    expect((await yallaClientOfCode(store, plain!))?.id).toBe(client.id);
    await store.updateYallaCode(code!.id, { status: "revoked", updatedAt: NOW });
    const revoked = await yallaLicense(store, siteInfo(plain!, "yalla_lms"), NOW, "check", NO_FLOOR);
    const unknown = await yallaLicense(store, siteInfo("YLMS-2345-6789-ABCD", "yalla_lms"), NOW, "check", NO_FLOOR);
    expect(revoked).toEqual(unknown);
    expect(await yallaClientOfCode(store, plain!)).toBeNull();
    expect((await accountYalla(store, client, NOW)).owned).toEqual({});
    expect(await deactivateLicense(store, { license_key: plain, site_url: "https://academy.test/", product: "yalla_lms" }, NOW)).toEqual({ status: 204 });
  });

  it("reads the plans the dashboard and the licence answer use (switches applied)", async () => {
    const holder = await setupClient({ plan: "business" });
    const plans = await effectivePlans(holder.store);
    expect(planIncludedProducts(null, plans, "business")).toEqual(["yalla_lms", "yalla_theme"]);
  });
});
