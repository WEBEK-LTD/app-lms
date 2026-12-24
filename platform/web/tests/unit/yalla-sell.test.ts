import { describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { completePlanPayment } from "@/lib/billing/plan-payment";
import { paymentWhat, planReceiptRows } from "@/lib/billing/receipt";
import { sha256Hex } from "@/lib/crypto/tokens";
import type { App } from "@/lib/data/types";
import { hashLicenseKey } from "@/lib/license/key";
import { deactivateLicense, parseSiteInfo, yallaClientOfCode, yallaLicense, yallaLmsCode, yallaThemeDownload, yallaThemeUpdate, type SiteInfo } from "@/lib/license/service";
import type { PaymentAccount } from "@/lib/payments/provider";
import { plansWith } from "@/lib/plans";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { accountYalla } from "@/lib/yalla/access";
import { ensureYallaCode, generateYallaCode, hashYallaCode, isWellFormedYallaCode, maskYallaCode, releaseAllowance, releaseYallaSite, revealYallaCode, RELEASES_PER_WINDOW } from "@/lib/yalla/codes";
import { yallaOffer, yallaOfferBody } from "@/lib/yalla/offer";
import { planlessPath } from "@/lib/yalla/paths";
import { applyPaidYalla, giveYallaYear, setYallaRenewal, startYallaPayment } from "@/lib/yalla/payment";
import { clampYallaDiscount, DEFAULT_YALLA_PRICES, discounted, planYallaDiscount, yallaItemOffer, yallaPriceAsYallapp, yallaPricesOf } from "@/lib/yalla/prices";
import { fakeKashier } from "./fake-providers";
import { days, KEY, NOW, paidRow, setupClient } from "./helpers";

/** 238 Yalla LMS & theme sold on their own: codes, prices, the offer, the licence answers, paying, releasing a site. */

const NO_FLOOR = { floorMs: 0 };

function siteInfo(code: string, product: "yalla_lms" | "yalla_theme", site = "https://academy.test/"): SiteInfo {
  const parsed = parseSiteInfo({ license_key: code, product, site_url: site, plugin_version: "1.0.0" });
  if (!parsed.ok) throw new Error(JSON.stringify(parsed.result));
  return parsed.value;
}

/** An account that signed up and never chose a plan (pending), with Yalla bought for it. */
async function planless(item: "yalla_lms" | "yalla_theme" | "bundle" | null = "bundle") {
  const setup = await setupClient({ activate: false });
  if (item) await giveYallaYear(setup.store, { clientId: setup.client.id, item, now: NOW, encryptionKey: KEY, payment: await paidRow(setup.store, setup.client.id, "pay-1", { purpose: "yalla" }) });
  const code = await setup.store.getYallaCodeOfClient(setup.client.id);
  return { ...setup, code, plain: code ? revealYallaCode(code, KEY) : null };
}

describe("238 the account's own code", () => {
  it("looks like an app's code but is random, hashed apart from licence keys, and shown masked", () => {
    const code = generateYallaCode();
    expect(isWellFormedYallaCode(code)).toBe(true);
    expect(code).toMatch(/^YLMS-[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/);
    expect(hashYallaCode(code)).not.toBe(hashLicenseKey(code.replace("YLMS-", "YALL-")));
    expect(hashYallaCode(` ${code.toLowerCase()} `)).toBe(hashYallaCode(code));
    expect(maskYallaCode("4MNB")).toBe("YLMS-••••-••••-4MNB");
    expect(isWellFormedYallaCode("YLMS-0000-0000-0000")).toBe(false);
  });

  it("is made once per account, stored encrypted, and given only to an account without an app", async () => {
    const { store, client, code, plain } = await planless();
    expect(code).not.toBeNull();
    expect(code!.codeEncrypted).not.toContain(plain!);
    expect(code!.codeHash).toBe(hashYallaCode(plain!));
    expect((await ensureYallaCode(store, client.id, KEY, NOW)).id).toBe(code!.id);
    expect((await store.getYallaCode(code!.id))?.codeHash).toBe(code!.codeHash);
    // A plan holder uses their app's code: no second code.
    const holder = await setupClient({ plan: "growth" });
    await giveYallaYear(holder.store, { clientId: holder.client.id, item: "yalla_theme", now: NOW, encryptionKey: KEY });
    expect(await holder.store.getYallaCodeOfClient(holder.client.id)).toBeNull();
  });
});

describe("238 prices and the plan discount", () => {
  it("clamps the discount to a whole 0–40%", () => {
    expect([clampYallaDiscount(-5), clampYallaDiscount(0), clampYallaDiscount(12.7), clampYallaDiscount("25"), clampYallaDiscount(41), clampYallaDiscount(1000), clampYallaDiscount("x"), clampYallaDiscount(null)]).toEqual([0, 0, 12, 25, 40, 40, 0, 0]);
    expect(planYallaDiscount({ discounts: { growth: 90 } }, "growth")).toBe(40);
    expect(planYallaDiscount({ discounts: {} }, "growth")).toBe(0);
  });

  it("seeds 300 / 300 / 400 dollars, keeps the team's valid prices and falls back on the rest", () => {
    expect(yallaPricesOf(null)).toEqual(DEFAULT_YALLA_PRICES);
    expect(DEFAULT_YALLA_PRICES.bundle.usdCents).toBe(40000);
    const saved = yallaPricesOf({ prices: { yalla_lms: { usdCents: 25000, egpCents: 1200000 }, yalla_theme: { usdCents: -1, egpCents: null }, bundle: { usdCents: 35000, egpCents: null } } });
    expect(saved.yalla_lms).toEqual({ usdCents: 25000, egpCents: 1200000 });
    expect(saved.yalla_theme).toEqual(DEFAULT_YALLA_PRICES.yalla_theme);
  });

  it("charges the pounds set, else the dollars at the rate, after the discount; none without either", () => {
    expect(discounted(40000, 20)).toBe(32000);
    expect(yallaPriceAsYallapp({ usdCents: 40000, egpCents: null }, 20, 50)).toEqual({ egpCents: 1600000, usdCents: 32000 });
    expect(yallaPriceAsYallapp({ usdCents: 40000, egpCents: 1500000 }, 0, 50)).toEqual({ egpCents: 1500000, usdCents: 40000 });
    expect(yallaPriceAsYallapp({ usdCents: 40000, egpCents: null }, 0, null)).toBeNull();
    const offer = yallaItemOffer({ usdCents: 30000, egpCents: null }, 10, "USD", "kashier", 50)!;
    expect(offer.charged).toEqual({ cents: 1350000, currency: "EGP" });
    expect(offer.shown).toEqual({ cents: 27000, currency: "USD" });
  });

  it("291.13 charges the dollars by card or PayPal with no pounds and no rate; Kashier needs one of them", () => {
    const price = { usdCents: 30000, egpCents: null };
    const usd = { cents: 27000, currency: "USD" };
    for (const provider of ["stripe", "paypal", "iyzico"] as const) {
      expect(yallaItemOffer(price, 10, "USD", provider, null), provider).toEqual({ shown: usd, charged: usd, line: null });
      expect(yallaItemOffer(price, 10, "USD", provider, 50), provider).toEqual({ shown: usd, charged: usd, line: null });
    }
    expect(yallaItemOffer(price, 10, "USD", "kashier", null)).toBeNull();
  });
});

describe("238 the offer", () => {
  it("gives a visitor the list prices, with no discount and nothing owned", () => {
    const body = yallaOfferBody(yallaOffer(null, DEFAULT_YALLA_PRICES, "USD", 50), (item) => `https://yallapp.test/dashboard/yalla?buy=${item}`);
    expect(body).toEqual({
      currency: "USD",
      items: [
        { product: "yalla_lms", owned: false, included: false, price: { amount: "300.00", currency: "USD", billing: "year" }, discount: null, final: { amount: "300.00", currency: "USD" }, buy_url: "https://yallapp.test/dashboard/yalla?buy=yalla_lms" },
        { product: "yalla_theme", owned: false, included: false, price: { amount: "300.00", currency: "USD", billing: "year" }, discount: null, final: { amount: "300.00", currency: "USD" }, buy_url: "https://yallapp.test/dashboard/yalla?buy=yalla_theme" },
        { product: "bundle", owned: false, included: false, price: { amount: "400.00", currency: "USD", billing: "year" }, discount: null, final: { amount: "400.00", currency: "USD" }, buy_url: "https://yallapp.test/dashboard/yalla?buy=bundle" },
      ],
    });
  });

  it("takes the plan's discount off every item while the plan is active; an account without one pays the list price", async () => {
    const holder = await setupClient({ plan: "growth" });
    await holder.store.setPlatformSetting("yallaProducts", { prices: DEFAULT_YALLA_PRICES, discounts: { growth: 20 } }, "t", NOW);
    clearPlatformSettingsCache();
    const account = await accountYalla(holder.store, holder.client, NOW);
    expect(account).toMatchObject({ activePlan: true, discountPercent: 20 });
    const offer = yallaOffer(account, DEFAULT_YALLA_PRICES, "USD", 50);
    expect(offer.items.map((i) => [i.item, i.listCents, i.finalCents, i.discountPercent])).toEqual([
      ["yalla_lms", 30000, 24000, 20],
      ["yalla_theme", 30000, 24000, 20],
      ["bundle", 40000, 32000, 20],
    ]);
    // The plan ended: list price.
    const later = await accountYalla(holder.store, holder.client, days(60));
    expect(later).toMatchObject({ activePlan: false });
    expect(yallaOffer(later, DEFAULT_YALLA_PRICES, "USD", 50).items[2]!.finalCents).toBe(40000);
    // No plan at all: list price.
    const none = await planless(null);
    expect(yallaOffer(await accountYalla(none.store, none.client, NOW), DEFAULT_YALLA_PRICES, "USD", 50).items.every((i) => i.discountPercent === 0)).toBe(true);
  });

  it("shows a Business holder both as included, and what was bought as owned", async () => {
    const business = await setupClient({ plan: "business" });
    const account = await accountYalla(business.store, business.client, NOW);
    expect(yallaOffer(account, DEFAULT_YALLA_PRICES, "USD", 50).items.map((i) => i.included)).toEqual([true, true, true]);
    const { store, client } = await planless("yalla_theme");
    const owned = yallaOffer(await accountYalla(store, client, NOW), DEFAULT_YALLA_PRICES, "USD", 50);
    expect(owned.items.map((i) => [i.item, i.owned])).toEqual([["yalla_lms", false], ["yalla_theme", true], ["bundle", false]]);
  });

  it("finds the account behind an app's code or its own code, and nothing for an unknown one", async () => {
    const { store, client, plain } = await planless();
    expect((await yallaClientOfCode(store, plain!))?.id).toBe(client.id);
    expect(await yallaClientOfCode(store, "YLMS-2345-6789-ABCD")).toBeNull();
    const holder = await setupClient({ plan: "growth" });
    expect((await yallaClientOfCode(holder.store, yallaLmsCode(holder.licenseKey!)))?.id).toBe(holder.client.id);
  });
});

describe("238 the account's own code on a site", () => {
  it("binds the site on its first activation, answers both products with source purchase, and refuses any other site", async () => {
    const { store, plain } = await planless("bundle");
    const first = await yallaLicense(store, siteInfo(plain!, "yalla_lms"), NOW, "activate", NO_FLOOR);
    expect(first).toMatchObject({ status: 200, body: { status: "active", source: "purchase", products: ["yalla_lms", "yalla_theme"], plan: null } });
    expect((first as { body: { expires_at: string } }).body.expires_at.slice(0, 10)).toBe("2027-10-12");
    expect(await store.getYallaCodeByHash(hashYallaCode(plain!))).toMatchObject({ siteUrl: "academy.test" });
    expect(await yallaLicense(store, siteInfo(plain!, "yalla_theme"), NOW, "check", NO_FLOOR)).toMatchObject({ status: 200, body: { status: "active", source: "purchase" } });
    expect(await yallaLicense(store, siteInfo(plain!, "yalla_lms", "https://other.test/"), NOW, "activate", NO_FLOOR)).toMatchObject({ status: 403, body: { code: "license_in_use" } });
    expect(await yallaLicense(store, siteInfo(plain!, "yalla_lms", "https://other.test/"), NOW, "check", NO_FLOOR)).toMatchObject({ status: 403, body: { code: "license_not_for_site" } });
  });

  it("is one website for both products: the theme can't go to a second site, and the same site written another way is the same", async () => {
    const { store, plain } = await planless("bundle");
    expect(await yallaLicense(store, siteInfo(plain!, "yalla_lms", "https://academy.test/"), NOW, "activate", NO_FLOOR)).toMatchObject({ status: 200 });
    expect(await yallaLicense(store, siteInfo(plain!, "yalla_theme", "https://second.test/"), NOW, "activate", NO_FLOOR)).toMatchObject({ status: 403, body: { code: "license_in_use" } });
    expect(await yallaLicense(store, siteInfo(plain!, "yalla_theme", "https://second.test/"), NOW, "check", NO_FLOOR)).toMatchObject({ status: 403, body: { code: "license_not_for_site" } });
    for (const same of ["http://www.academy.test", "https://ACADEMY.test", "academy.test/"]) {
      expect(await yallaLicense(store, siteInfo(plain!, "yalla_theme", same), NOW, "activate", NO_FLOOR)).toMatchObject({ status: 200, body: { status: "active" } });
      expect(await yallaLicense(store, siteInfo(plain!, "yalla_lms", same), NOW, "check", NO_FLOOR)).toMatchObject({ status: 200, body: { status: "active" } });
    }
    // Nothing moved it: only a release frees the code.
    expect((await store.getYallaCodeByHash(hashYallaCode(plain!)))!.siteUrl).toBe("academy.test");
  });

  it("lets one of two first activations from two sites at once win; the other is told the code is in use", async () => {
    for (let round = 0; round < 5; round += 1) {
      const { store, plain } = await planless("bundle");
      const answers = await Promise.all([
        yallaLicense(store, siteInfo(plain!, "yalla_lms", "https://first.test/"), NOW, "activate", NO_FLOOR),
        yallaLicense(store, siteInfo(plain!, "yalla_theme", "https://second.test/"), NOW, "activate", NO_FLOOR),
      ]);
      expect(answers.map((a) => a.status).sort()).toEqual([200, 403]);
      expect(answers.find((a) => a.status === 403)).toMatchObject({ body: { code: "license_in_use" } });
      const winner = answers[0]!.status === 200 ? "first.test" : "second.test";
      expect((await store.getYallaCodeByHash(hashYallaCode(plain!)))!.siteUrl).toBe(winner);
    }
  });

  it("keeps an app's code on its licence's site, for Yalla LMS and the theme, and its deactivation changes nothing", async () => {
    const business = await setupClient({ plan: "business" });
    const app: App = { ...newApp(business.client.id, "https://academy.test", NOW, "store"), backend: "wordpress" };
    await business.store.createApp(app);
    const license = (await business.store.getLicenseForApp(business.client.id, app.id))!;
    await business.store.claimActivation({ licenseId: license.id, siteUrl: "academy.test", siteUrlRaw: "https://academy.test/", pluginVersion: "0.5.0", wpVersion: "7.1.3", lms: "tutor", store: "", bookings: "", activatedAt: NOW, lastCheckedAt: NOW });
    const code = yallaLmsCode(business.licenseKey!);
    for (const product of ["yalla_lms", "yalla_theme"] as const) {
      expect(await yallaLicense(business.store, siteInfo(code, product), NOW, "check", NO_FLOOR)).toMatchObject({ status: 200, body: { status: "active", source: "plan" } });
      expect(await yallaLicense(business.store, siteInfo(code, product, "https://other.test/"), NOW, "check", NO_FLOOR)).toMatchObject({ status: 403, body: { code: "license_not_for_site" } });
      expect(await yallaLicense(business.store, siteInfo(code, product, "https://other.test/"), NOW, "activate", NO_FLOOR)).toMatchObject({ status: 403, body: { code: "license_in_use" } });
      expect(await deactivateLicense(business.store, { license_key: code, site_url: "https://academy.test/", product }, NOW)).toEqual({ status: 204 });
    }
    expect((await business.store.getActivation(license.id))?.siteUrl).toBe("academy.test");
  });

  it("is refused for a product it doesn't have, exactly as an unknown code is, and a check before any activation binds nothing", async () => {
    const { store, plain } = await planless("yalla_lms");
    const notOwned = await yallaLicense(store, siteInfo(plain!, "yalla_theme"), NOW, "activate", NO_FLOOR);
    const unknown = await yallaLicense(store, siteInfo("YLMS-2345-6789-ABCD", "yalla_theme"), NOW, "activate", NO_FLOOR);
    expect(notOwned).toEqual(unknown);
    expect(notOwned).toMatchObject({ status: 403, body: { code: "license_not_for_site" } });
    expect(await yallaLicense(store, siteInfo(plain!, "yalla_lms"), NOW, "check", NO_FLOOR)).toMatchObject({ status: 403 });
    expect((await store.getYallaCodeByHash(hashYallaCode(plain!)))!.siteUrl).toBeNull();
  });

  it("says expired once the year ended, and suspended while the team suspends it", async () => {
    const { store, plain, code } = await planless("yalla_lms");
    await yallaLicense(store, siteInfo(plain!, "yalla_lms"), NOW, "activate", NO_FLOOR);
    expect(await yallaLicense(store, siteInfo(plain!, "yalla_lms"), days(370), "check", NO_FLOOR)).toMatchObject({ status: 200, body: { status: "expired" } });
    await store.updateYallaCode(code!.id, { status: "suspended", updatedAt: NOW });
    expect(await yallaLicense(store, siteInfo(plain!, "yalla_lms"), NOW, "check", NO_FLOOR)).toMatchObject({ status: 200, body: { status: "suspended" } });
  });

  it("gives an app's code the products the account bought, with source purchase", async () => {
    const holder = await setupClient({ plan: "growth" });
    const app: App = { ...newApp(holder.client.id, "https://academy.test", NOW, "store"), backend: "wordpress" };
    await holder.store.createApp(app);
    const code = yallaLmsCode(holder.licenseKey!);
    expect(await yallaLicense(holder.store, siteInfo(code, "yalla_theme"), NOW, "activate", NO_FLOOR)).toMatchObject({ status: 403 });
    await giveYallaYear(holder.store, { clientId: holder.client.id, item: "yalla_theme", now: NOW, encryptionKey: KEY });
    expect(await yallaLicense(holder.store, siteInfo(code, "yalla_theme"), NOW, "activate", NO_FLOOR)).toMatchObject({ status: 200, body: { status: "active", source: "purchase", products: ["yalla_theme"] } });
  });

  it("answers the theme's update and download only for a site whose code has the theme", async () => {
    const { store, plain } = await planless("yalla_theme");
    await store.createRelease({ id: "t1", product: "yalla_theme", version: "1.3.2", changelog: "- Theme", requiresWp: "6.0", requiresPhp: "7.4", testedWp: "6.8", blobKey: "plugin/yalla-1.3.2.zip", size: 10, sha256: "x".repeat(64), published: true, createdAt: NOW });
    await yallaLicense(store, siteInfo(plain!, "yalla_theme"), NOW, "activate", NO_FLOOR);
    const query = (code: string, site = "https://academy.test/") => new URLSearchParams({ license_key: code, site_url: site, version: "1.3.0" });
    expect(await yallaThemeUpdate(store, query(plain!), NOW, (r) => `https://dl.test/${r.id}`, NO_FLOOR)).toMatchObject({ status: 200, body: { version: "1.3.2", download_url: "https://dl.test/t1" } });
    expect(await yallaThemeUpdate(store, query(plain!, "https://other.test/"), NOW, () => "x", NO_FLOOR)).toEqual({ status: 204 });
    expect(await yallaThemeDownload(store, query(plain!), NOW, NO_FLOOR)).toMatchObject({ status: 200, body: { id: "t1" } });
    expect(await yallaThemeDownload(store, query("YLMS-2345-6789-ABCD"), NOW, NO_FLOOR)).toMatchObject({ status: 403, body: { code: "license_not_for_site" } });
  });
});

describe("238 releasing the code's site", () => {
  it("frees the site three times in 30 days, then waits, also when the site deactivates itself", async () => {
    const { store, plain } = await planless("bundle");
    const bind = (at: Date, site = "https://academy.test/") => yallaLicense(store, siteInfo(plain!, "yalla_lms", site), at, "activate", NO_FLOOR);
    const current = async () => (await store.getYallaCodeByHash(hashYallaCode(plain!)))!;
    for (let i = 0; i < RELEASES_PER_WINDOW; i += 1) {
      await bind(days(i));
      expect(await releaseYallaSite(store, await current(), days(i))).toEqual({ ok: true });
    }
    await bind(days(3), "https://fourth.test/");
    expect(releaseAllowance(await current(), days(3))).toMatchObject({ left: 0 });
    expect(await releaseYallaSite(store, await current(), days(3))).toMatchObject({ ok: false, reason: "limit" });
    // The site itself can't hop either: 429, and it stays bound.
    expect(await deactivateLicense(store, { license_key: plain, site_url: "https://fourth.test/", product: "yalla_lms" }, days(3))).toMatchObject({ status: 429 });
    expect((await current()).siteUrl).toBe("fourth.test");
    // A month after the first release, one comes back.
    expect(await deactivateLicense(store, { license_key: plain, site_url: "https://fourth.test/", product: "yalla_lms" }, days(31))).toEqual({ status: 204 });
    expect((await current()).siteUrl).toBeNull();
  });

  it("does nothing for an app's code, another site, or an unknown code", async () => {
    const { store, plain } = await planless("bundle");
    await yallaLicense(store, siteInfo(plain!, "yalla_lms"), NOW, "activate", NO_FLOOR);
    expect(await deactivateLicense(store, { license_key: plain, site_url: "https://other.test/", product: "yalla_theme" }, NOW)).toEqual({ status: 204 });
    expect(await deactivateLicense(store, { license_key: "YLMS-2345-6789-ABCD", site_url: "https://academy.test/", product: "yalla_lms" }, NOW)).toEqual({ status: 204 });
    expect((await store.getYallaCodeByHash(hashYallaCode(plain!)))!.siteUrl).toBe("academy.test");
  });
});

describe("238 paying", () => {
  const KASHIER: PaymentAccount = { provider: "kashier", keys: { merchantId: "MID-1234-567", apiKey: "api", secretKey: "secret", sandbox: true } };

  it("pays on Kashier with no app and no plan, gives a year once however often the provider calls back, and names it on the receipt", async () => {
    const { store, client, user } = await planless(null);
    const kashier = fakeKashier();
    let token = "";
    const url = await startYallaPayment({
      store,
      account: KASHIER,
      fetcher: kashier.fetcher,
      now: NOW,
      client,
      user,
      paid: { item: "bundle", listUsdCents: 40000, discountPercent: 0 },
      offer: { charged: { cents: 2000000, currency: "EGP" }, shown: { cents: 40000, currency: "USD" } },
      billingDetails: { city: "Cairo", address: "1 Tahrir Square, Downtown" },
      ip: "203.0.113.5",
      callbackUrls: (t) => {
        token = t;
        return { returnUrl: `https://yallapp.test/api/pay/plan/${t}`, webhookUrl: null };
      },
    });
    expect(url).toContain("https://payments.kashier.test/session/sess1abcdef");
    const payment = (await store.getPlanPaymentByToken(sha256Hex(token)))!;
    expect(payment).toMatchObject({ purpose: "yalla", appId: null, plan: null, months: 12, amountCents: 2000000, yalla: { item: "bundle", listUsdCents: 40000, discountPercent: 0 } });
    expect(paymentWhat(payment, "")).toBe("Yalla LMS and the Yalla theme · 1 year");
    expect(Object.fromEntries(planReceiptRows({ payment, planName: "", appName: "", billedTo: { name: "M", email: "m@x.test" }, paidOn: "" })).Licence).toBe("Yalla LMS and the Yalla theme, 1 year");
    kashier.pay("sess1abcdef");
    const first = await completePlanPayment({ store, account: KASHIER, fetcher: kashier.fetcher, now: NOW, payment, encryptionKey: KEY });
    expect(first.kind).toBe("yalla_paid");
    const after = await store.listYallaEntitlements({ clientId: client.id });
    expect(after.map((e) => [e.product, e.activeUntil.toISOString().slice(0, 10), e.lastPaymentId])).toEqual([
      ["yalla_lms", "2027-10-12", payment.id],
      ["yalla_theme", "2027-10-12", payment.id],
    ]);
    expect(await store.getYallaCodeOfClient(client.id)).not.toBeNull();
    // The webhook and the redirect again: nothing more is given.
    const replay = (await store.getPlanPaymentByToken(sha256Hex(token)))!;
    expect((await completePlanPayment({ store, account: KASHIER, fetcher: kashier.fetcher, now: days(1), payment: replay, encryptionKey: KEY })).kind).toBe("already_paid");
    expect((await completePlanPayment({ store, account: KASHIER, fetcher: kashier.fetcher, now: days(1), payment: { ...payment }, encryptionKey: KEY })).kind).toBe("already_paid");
    await applyPaidYalla(store, { ...payment, status: "paid" }, days(2), KEY);
    expect((await store.listYallaEntitlements({ clientId: client.id })).map((e) => e.activeUntil.toISOString().slice(0, 10))).toEqual(["2027-10-12", "2027-10-12"]);
  });

  it("renews from the end of the running year, and a cancelled renewal still runs to its end", async () => {
    const { store, client } = await planless("yalla_lms");
    await giveYallaYear(store, { clientId: client.id, item: "yalla_lms", now: days(100), encryptionKey: KEY, payment: await paidRow(store, client.id, "pay-2", { purpose: "yalla" }) });
    const [lms] = await store.listYallaEntitlements({ clientId: client.id });
    expect(lms!.activeUntil.toISOString().slice(0, 10)).toBe("2028-10-12");
    expect(await setYallaRenewal(store, client.id, "yalla_lms", false, NOW)).toBe(true);
    expect(await setYallaRenewal(store, client.id, "yalla_lms", false, NOW)).toBe(false);
    expect((await accountYalla(store, client, days(200))).owned.yalla_lms).toBeDefined();
  });
});

describe("238 plans and the dashboard for accounts without a plan", () => {
  it("includes both products on Business only (no Studio default)", () => {
    const plans = plansWith({});
    expect(plans.business.features).toEqual(expect.arrayContaining(["yalla_lms", "yalla_theme"]));
    for (const id of ["starter", "growth", "pro", "studio_1", "studio_2", "studio_3"] as const) expect(plans[id].features).not.toContain("yalla_theme");
  });

  it("opens Yalla LMS & theme and its receipts only", () => {
    for (const ok of ["/dashboard/yalla", "/dashboard/yalla?buy=bundle", "/dashboard/yalla?payment=paid#x", "/dashboard/license/receipts/0f8e1a2b-3c4d"]) expect(planlessPath(ok)).toBe(true);
    for (const no of [null, "", "/dashboard", "/dashboard/license", "/dashboard/addons", "/dashboard/yalla/x", "/dashboard/yallax", "/dashboard/license/receipts/", "/dashboard/license/receipts/a/b", "/studio/project", "/dashboard/../dashboard/setup"]) expect(planlessPath(no)).toBe(false);
  });
});

describe("238 every other dashboard page still sends an account without a plan to /pending", () => {
  it("lets only the Yalla page and a receipt through requireClient's exception", async () => {
    const { readdirSync, statSync } = await import("node:fs");
    const path = await import("node:path");
    const root = path.join(process.cwd(), "src/app/dashboard");
    const routes: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const full = path.join(dir, name);
        if (statSync(full).isDirectory()) walk(full);
        else if (name === "page.tsx") routes.push(`/dashboard${path.relative(root, dir) ? `/${path.relative(root, dir).split(path.sep).join("/")}` : ""}`);
      }
    };
    walk(root);
    expect(routes.length).toBeGreaterThan(50);
    // A dynamic segment stands for any id.
    const open = routes.filter((r) => planlessPath(r.replace(/\[[^\]]+\]/g, "0f8e1a2b")));
    expect(open.sort()).toEqual(["/dashboard/license/receipts/[id]", "/dashboard/yalla"]);
  });
});

describe("238 the answers match docs/api/platform.yaml", () => {
  it("activation, check, deactivation, the theme's update and the offer", async () => {
    const { expectPlatformContract } = await import("./platform-contract");
    const { store, plain, client } = await planless("bundle");
    const active = await yallaLicense(store, siteInfo(plain!, "yalla_lms"), NOW, "activate", NO_FLOOR);
    expectPlatformContract("POST", "/licenses/activate", active);
    expectPlatformContract("POST", "/licenses/check", await yallaLicense(store, siteInfo(plain!, "yalla_theme"), NOW, "check", NO_FLOOR));
    expectPlatformContract("POST", "/licenses/check", await yallaLicense(store, siteInfo(plain!, "yalla_theme"), days(400), "check", NO_FLOOR));
    expectPlatformContract("POST", "/licenses/activate", await yallaLicense(store, siteInfo("YLMS-2345-6789-ABCD", "yalla_lms"), NOW, "activate", NO_FLOOR));
    expectPlatformContract("POST", "/licenses/check", await yallaLicense(store, siteInfo(plain!, "yalla_lms", "https://other.test/"), NOW, "check", NO_FLOOR));
    const inUse = await yallaLicense(store, siteInfo(plain!, "yalla_theme", "https://other.test/"), NOW, "activate", NO_FLOOR);
    expect(inUse).toMatchObject({ status: 403, body: { code: "license_in_use" } });
    expectPlatformContract("POST", "/licenses/activate", inUse);
    expectPlatformContract("POST", "/licenses/deactivate", await deactivateLicense(store, { license_key: plain, site_url: "https://academy.test/", product: "yalla_lms" }, NOW));
    const query = new URLSearchParams({ license_key: plain!, site_url: "https://academy.test/", version: "1.0.0" });
    await yallaLicense(store, siteInfo(plain!, "yalla_theme"), NOW, "activate", NO_FLOOR);
    await store.createRelease({ id: "t1", product: "yalla_theme", version: "1.3.2", changelog: "- Theme", requiresWp: "6.0", requiresPhp: "7.4", testedWp: "6.8", blobKey: "plugin/yalla-1.3.2.zip", size: 10, sha256: "x".repeat(64), published: true, createdAt: NOW });
    expectPlatformContract("GET", "/theme/yalla/info", await yallaThemeUpdate(store, query, NOW, () => "https://yallapp.test/api/v1/plugin/download?release=t1", NO_FLOOR));
    const buy = (item: string) => `https://yallapp.test/dashboard/yalla?buy=${item}`;
    expectPlatformContract("GET", "/plugin/yalla-lms/offer", { status: 200, body: yallaOfferBody(yallaOffer(null, DEFAULT_YALLA_PRICES, "USD", 50), buy) });
    await store.setPlatformSetting("yallaProducts", { prices: DEFAULT_YALLA_PRICES, discounts: { growth: 15 } }, "t", NOW);
    clearPlatformSettingsCache();
    const holder = await setupClient({ plan: "growth" });
    await holder.store.setPlatformSetting("yallaProducts", { prices: DEFAULT_YALLA_PRICES, discounts: { growth: 15 } }, "t", NOW);
    clearPlatformSettingsCache();
    const withPlan = yallaOfferBody(yallaOffer(await accountYalla(holder.store, holder.client, NOW), DEFAULT_YALLA_PRICES, "EGP", 50), buy);
    expect(withPlan.items[2]).toMatchObject({ discount: { percent: 15 }, final: { amount: "17000.00", currency: "EGP" } });
    expectPlatformContract("GET", "/plugin/yalla-lms/offer", { status: 200, body: withPlan });
    // The offer with a code says nothing else about the account.
    expect(JSON.stringify(withPlan)).not.toMatch(new RegExp(`${client.id}|${holder.user.email}|growth|academy`, "i"));
  });
});

describe("238 a buy link from WordPress survives signing in", () => {
  it("is a page the sign-in may go back to, and nothing like it is", async () => {
    const { safeNext } = await import("@/lib/apps/move-link");
    for (const ok of ["/dashboard/yalla", "/dashboard/yalla?buy=bundle", "/dashboard/yalla?buy=yalla_theme"]) expect(safeNext(ok)).toBe(ok);
    for (const no of ["/dashboard/yalla?buy=other", "/dashboard/yalla?buy=bundle&x=1", "//evil.test/dashboard/yalla", "https://evil.test/dashboard/yalla", "/dashboard/license"]) expect(safeNext(no)).toBeNull();
  });
});
