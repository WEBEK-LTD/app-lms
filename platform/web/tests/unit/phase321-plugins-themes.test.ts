import { existsSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { ar, en, tr } from "@/i18n/dashboard/yalla";
import { ar as addonsAr, tr as addonsTr } from "@/i18n/dashboard/addons";
import { licensePageName } from "@/lib/app/label";
import { PLUGIN_PRODUCTS } from "@/lib/data/types";
import { megabytes, SHELF } from "@/lib/yalla/shelf";
import { YALLA_PAGE } from "@/lib/yalla/notify";
import { parseSiteInfo, yallaLicense, yallaEditorUpdate, yallaSeasonsUpdate, yallaStoreUpdate, yallaTemplateUpdate } from "@/lib/license/service";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { accountYalla } from "@/lib/yalla/access";
import { catalogOf } from "@/lib/yalla/catalog";
import { revealYallaCode } from "@/lib/yalla/codes";
import { checkYallaDownload, yallaDownloadUrl } from "@/lib/yalla/download";
import { yallaOffer } from "@/lib/yalla/offer";
import { giveYallaYear } from "@/lib/yalla/payment";
import { checkReleaseZip } from "@/lib/releases/zip";
import { isWebsite, TEMPLATE_PRODUCTS, templateOfSlug, YALLA_TEMPLATES } from "@/lib/yalla/templates";
import { DEFAULT_YALLA_PRICES, yallaItemOffer, yallaPricesOf } from "@/lib/yalla/prices";
import { holdingOf, type YallaItem, type YallaProduct } from "@/lib/yalla/types";
import { zip } from "../e2e/zip";
import { days, KEY, NOW, paidRow, setupClient } from "./helpers";

describe("321 Plugins & themes", () => {
  it("has a card for every product we release, once, with its words in every language and its picture", () => {
    expect(SHELF.map((s) => s.product).sort()).toEqual([...PLUGIN_PRODUCTS].sort());
    for (const s of SHELF) {
      for (const key of [s.name, s.text, s.enterCode]) for (const words of [en, ar, tr]) expect((words as Record<string, string>)[key.replace("yalla.", "")], key).toBeTruthy();
      if (s.picture) expect(existsSync(path.join("public", s.picture)), s.picture).toBe(true);
    }
  });

  it("keeps the page's address, and tells it apart by name from the plan and from what tops it up", () => {
    expect(YALLA_PAGE).toBe("/dashboard/yalla");
    expect(licensePageName({ backend: "wordpress" })).toBe("License & plan");
    expect(licensePageName({ backend: "hosted" })).toBe("Plan");
    expect(addonsAr.title).not.toContain("إضاف");
    expect(addonsTr.title).not.toMatch(/eklenti/i);
  });

  it("writes a zip's size in megabytes", () => {
    expect([0, 507_566, 10_903_895].map(megabytes)).toEqual(["0.1", "0.5", "10.4"]);
  });
});

describe("321.5 Yalla Seasons", () => {
  beforeEach(() => clearPlatformSettingsCache());
  const NO_FLOOR = { floorMs: 0 };
  const release = { id: "s1", product: "yalla_seasons" as const, version: "1.0.1", changelog: "- Seasons", requiresWp: "6.0", requiresPhp: "7.4", testedWp: "6.8", blobKey: "plugin/yalla-seasons-1.0.1.zip", size: 10, sha256: "x".repeat(64), published: true, createdAt: NOW };

  async function has(item: YallaItem) {
    const setup = await setupClient({ activate: false });
    await giveYallaYear(setup.store, { clientId: setup.client.id, item, now: NOW, encryptionKey: KEY, payment: await paidRow(setup.store, setup.client.id, "pay-1", { purpose: "yalla" }) });
    await setup.store.createRelease(release);
    return { ...setup, plain: revealYallaCode((await setup.store.getYallaCodeOfClient(setup.client.id))!, KEY) };
  }
  function site(code: string, product: YallaProduct, url = "https://academy.test/") {
    const parsed = parseSiteInfo({ license_key: code, product, site_url: url, plugin_version: "1.0.0" });
    if (!parsed.ok) throw new Error(JSON.stringify(parsed.result));
    return parsed.value;
  }

  it("comes with any other product: its licence, its updates and its download, until that one ends", async () => {
    const { store, client, plain } = await has("yalla_theme");
    const account = await accountYalla(store, client, NOW);
    expect(Object.keys(account.owned)).toEqual(["yalla_theme"]);
    expect(holdingOf(account.owned, "yalla_seasons")?.product).toBe("yalla_theme");
    expect(await yallaLicense(store, site(plain, "yalla_seasons"), NOW, "activate", NO_FLOOR)).toMatchObject({ status: 200, body: { status: "active", source: "purchase", products: ["yalla_theme", "yalla_seasons"] } });
    // The others' answers are as they were.
    expect(await yallaLicense(store, site(plain, "yalla_theme"), NOW, "check", NO_FLOOR)).toMatchObject({ status: 200, body: { products: ["yalla_theme"] } });
    expect(await yallaLicense(store, site(plain, "yalla_lms"), NOW, "check", NO_FLOOR)).toMatchObject({ status: 403 });
    const query = (url: string) => new URLSearchParams({ license_key: plain, site_url: url, version: "1.0.0" });
    expect(await yallaSeasonsUpdate(store, query("https://academy.test/"), NOW, (r) => `https://dl.test/${r.id}`, NO_FLOOR)).toMatchObject({ status: 200, body: { version: "1.0.1", download_url: "https://dl.test/s1" } });
    expect(await yallaSeasonsUpdate(store, query("https://other.test/"), NOW, () => "x", NO_FLOOR)).toEqual({ status: 204 });
    const url = new URL(yallaDownloadUrl("https://yallapp.test", client.id, "s1", "secret", NOW));
    expect(await checkYallaDownload(store, url, client, "u1", "secret", NOW)).toMatchObject({ ok: true, release: { id: "s1" } });
    // The theme's year over: neither.
    const later = days(400);
    expect(await yallaLicense(store, site(plain, "yalla_seasons"), later, "check", NO_FLOOR)).toMatchObject({ status: 200, body: { status: "expired" } });
    expect(await checkYallaDownload(store, new URL(yallaDownloadUrl("https://yallapp.test", client.id, "s1", "secret", later)), client, "u1", "secret", later)).toMatchObject({ ok: false, reason: "not_yours" });
  });

  it("goes with a plan that includes any of them, and gives nothing the other way round", async () => {
    const plan = await setupClient({ plan: "business" });
    expect(holdingOf((await accountYalla(plan.store, plan.client, NOW)).included, "yalla_seasons")).toBeTruthy();
    const none = await setupClient({ plan: "growth" });
    const empty = await accountYalla(none.store, none.client, NOW);
    expect(holdingOf(empty.included, "yalla_seasons") ?? holdingOf(empty.owned, "yalla_seasons")).toBeUndefined();
    const alone = await has("yalla_seasons");
    expect(await yallaLicense(alone.store, site(alone.plain, "yalla_seasons"), NOW, "activate", NO_FLOOR)).toMatchObject({ status: 200, body: { products: ["yalla_seasons"] } });
    expect(await yallaLicense(alone.store, site(alone.plain, "yalla_theme"), NOW, "check", NO_FLOOR)).toMatchObject({ status: 403 });
  });

  it("is sold on its own only with a release and a price, which the team may leave empty", async () => {
    // 326 Its price is there from the start; an empty one saved in the admin takes it off sale.
    expect(catalogOf(null, []).items).not.toContain("yalla_seasons");
    expect(catalogOf(null, [release]).items).toContain("yalla_seasons");
    expect(catalogOf({ prices: { yalla_seasons: { usdCents: 0, egpCents: null } } }, [release]).items).not.toContain("yalla_seasons");
    expect(yallaItemOffer({ usdCents: 0, egpCents: null }, 0, "USD", "stripe", 50)).toBeNull();
    // Never 0 for one that must have a price, nor for the bundle.
    const zero = { usdCents: 0, egpCents: null };
    expect(yallaPricesOf({ prices: { yalla_theme: zero, bundle: zero } })).toEqual(DEFAULT_YALLA_PRICES);
    const priced = { prices: { yalla_seasons: { usdCents: 4900, egpCents: null } } };
    expect(catalogOf(priced, []).items).not.toContain("yalla_seasons");
    const catalog = catalogOf(priced, [release]);
    expect(catalog.items).toEqual(["yalla_lms", "yalla_theme", "yalla_seasons", "bundle"]);
    const { store, client } = await has("yalla_theme");
    const offer = yallaOffer(await accountYalla(store, client, NOW), catalog.prices, "USD", 50, { items: catalog.items });
    expect(offer.items.find((i) => i.item === "yalla_seasons")).toMatchObject({ owned: true, finalCents: 4900 });
  });

  it("321.6 gives Yalla Editor with the theme, and not with Yalla LMS", async () => {
    const editor = { ...release, id: "ed1", product: "yalla_editor" as const, blobKey: "plugin/yalla-editor-1.0.1.zip" };
    const theme = await has("yalla_theme");
    await theme.store.createRelease(editor);
    expect(await yallaLicense(theme.store, site(theme.plain, "yalla_editor"), NOW, "activate", NO_FLOOR)).toMatchObject({ status: 200, body: { status: "active", products: ["yalla_theme", "yalla_editor"] } });
    const query = new URLSearchParams({ license_key: theme.plain, site_url: "https://academy.test/", version: "1.0.0" });
    expect(await yallaEditorUpdate(theme.store, query, NOW, (r) => `https://dl.test/${r.id}`, NO_FLOOR)).toMatchObject({ status: 200, body: { download_url: "https://dl.test/ed1" } });
    const lms = await has("yalla_lms");
    await lms.store.createRelease(editor);
    expect(await yallaLicense(lms.store, site(lms.plain, "yalla_editor"), NOW, "activate", NO_FLOOR)).toMatchObject({ status: 403 });
    expect(await checkYallaDownload(lms.store, new URL(yallaDownloadUrl("https://yallapp.test", lms.client.id, "ed1", "secret", NOW)), lms.client, "u1", "secret", NOW)).toMatchObject({ ok: false, reason: "not_yours" });
    expect(catalogOf({ prices: { yalla_editor: { usdCents: 5900, egpCents: null } } }, [editor]).items).toContain("yalla_editor");
    expect(catalogOf({ prices: { yalla_editor: { usdCents: 0, egpCents: null } } }, [editor]).items).not.toContain("yalla_editor");
  });

  it("321.7 gives Yalla Store only to who has it, and Yalla Seasons with it", async () => {
    const shop = { ...release, id: "st1", product: "yalla_store" as const, blobKey: "plugin/yalla-store-1.0.1.zip" };
    const own = await has("yalla_store");
    await own.store.createRelease(shop);
    expect(await yallaLicense(own.store, site(own.plain, "yalla_store"), NOW, "activate", NO_FLOOR)).toMatchObject({ status: 200, body: { status: "active", products: ["yalla_store"] } });
    expect(await yallaLicense(own.store, site(own.plain, "yalla_seasons"), NOW, "activate", NO_FLOOR)).toMatchObject({ status: 200, body: { status: "active" } });
    const query = new URLSearchParams({ license_key: own.plain, site_url: "https://academy.test/", version: "1.0.0" });
    expect(await yallaStoreUpdate(own.store, query, NOW, (r) => `https://dl.test/${r.id}`, NO_FLOOR)).toMatchObject({ status: 200, body: { download_url: "https://dl.test/st1" } });
    const theme = await has("yalla_theme");
    await theme.store.createRelease(shop);
    expect(await yallaLicense(theme.store, site(theme.plain, "yalla_store"), NOW, "activate", NO_FLOOR)).toMatchObject({ status: 403 });
    expect(await checkYallaDownload(theme.store, new URL(yallaDownloadUrl("https://yallapp.test", theme.client.id, "st1", "secret", NOW)), theme.client, "u1", "secret", NOW)).toMatchObject({ ok: false, reason: "not_yours" });
    expect(catalogOf({ prices: { yalla_store: { usdCents: 0, egpCents: null } } }, [shop]).items).not.toContain("yalla_store");
    expect(catalogOf({ prices: { yalla_store: { usdCents: 9900, egpCents: null } } }, [shop]).items).toContain("yalla_store");
  });

  it.each(YALLA_TEMPLATES)("321.8 sells $name on its own: its licence, its updates, its download, and Yalla Seasons with a theme", async ({ product, slug, usdCents }) => {
    expect(product.length).toBeLessThanOrEqual(16);
    const row = { ...release, id: "tp1", product, blobKey: `plugin/${slug}-1.0.1.zip` };
    const own = await has(product);
    await own.store.createRelease(row);
    expect(await yallaLicense(own.store, site(own.plain, product), NOW, "activate", NO_FLOOR)).toMatchObject({ status: 200, body: { status: "active", products: [product] } });
    // 327 A website isn't WordPress: our plugins don't come with it.
    expect(await yallaLicense(own.store, site(own.plain, "yalla_seasons"), NOW, "activate", NO_FLOOR)).toMatchObject(isWebsite(product) ? { status: 403 } : { status: 200, body: { status: "active" } });
    const query = new URLSearchParams({ license_key: own.plain, site_url: "https://academy.test/", version: "1.0.0" });
    const link = (r: { id: string }) => `https://dl.test/${r.id}`;
    expect(await yallaTemplateUpdate(own.store, templateOfSlug(slug)!, query, NOW, link, NO_FLOOR)).toMatchObject({ status: 200, body: { download_url: "https://dl.test/tp1" } });
    expect(templateOfSlug("yalla")).toBeNull();
    // Another template's code opens nothing here.
    const other = await has(TEMPLATE_PRODUCTS.find((p) => p !== product)!);
    await other.store.createRelease(row);
    expect(await yallaLicense(other.store, site(other.plain, product), NOW, "activate", NO_FLOOR)).toMatchObject({ status: 403 });
    expect(await yallaTemplateUpdate(other.store, product, new URLSearchParams({ license_key: other.plain, site_url: "https://academy.test/", version: "1.0.0" }), NOW, link, NO_FLOOR)).not.toMatchObject({ status: 200 });
    expect(await checkYallaDownload(other.store, new URL(yallaDownloadUrl("https://yallapp.test", other.client.id, "tp1", "secret", NOW)), other.client, "u1", "secret", NOW)).toMatchObject({ ok: false, reason: "not_yours" });
    // 326 At its own price once it's released; the team's instead when it has one, and off sale when that is empty.
    expect(catalogOf(null, []).items).not.toContain(product);
    expect(catalogOf(null, [row])).toMatchObject({ items: expect.arrayContaining([product]), prices: { [product]: { usdCents, egpCents: null } } });
    expect(catalogOf({ prices: { [product]: { usdCents: 5500, egpCents: null } } }, [row])).toMatchObject({ items: expect.arrayContaining([product]), prices: { [product]: { usdCents: 5500 } } });
    expect(catalogOf({ prices: { [product]: { usdCents: 0, egpCents: null } } }, [row]).items).not.toContain(product);
  });

  it("321.8 takes a template's zip only in the folder of its name", () => {
    const css = (slug: string) => Buffer.from(zip({ [`${slug}/style.css`]: "/*\nTheme Name: T\nVersion: 1.2.3\n*/\n" }));
    expect(checkReleaseZip(css("yalla-home"), "yalla_home")).toMatchObject({ ok: true, version: "1.2.3" });
    expect(checkReleaseZip(css("yalla-photo"), "yalla_home")).toMatchObject({ ok: false });
  });

  it("327 reads a website's version from its VERSION.txt, and sells it apart from the theme of the same design", async () => {
    const txt = (version: string) => Buffer.from(zip({ "yalla-menswear-next/VERSION.txt": `Yalla Menswear Next\nVersion: ${version}\nNode: 22.18\n`, "yalla-menswear-next/package.json": "{}" }));
    expect(checkReleaseZip(txt("1.0.0"), "yalla_mens_next")).toMatchObject({ ok: true, version: "1.0.0" });
    expect(checkReleaseZip(Buffer.from(zip({ "yalla-menswear-next/style.css": "/*\nVersion: 1.0.0\n*/" })), "yalla_mens_next")).toMatchObject({ ok: false });
    const theme = await has("yalla_menswear");
    expect(await yallaLicense(theme.store, site(theme.plain, "yalla_mens_next"), NOW, "activate", NO_FLOOR)).toMatchObject({ status: 403 });
    const website = await has("yalla_mens_next");
    for (const product of ["yalla_menswear", "yalla_store", "yalla_editor"] as const) expect(await yallaLicense(website.store, site(website.plain, product), NOW, "activate", NO_FLOOR), product).toMatchObject({ status: 403 });
  });

  it("321 gives Yalla Store and Yalla Editor with Yalla Menswear, which has them inside and costs no less than the store", async () => {
    const own = await has("yalla_menswear");
    for (const product of ["yalla_store", "yalla_editor", "yalla_seasons"] as const) expect(await yallaLicense(own.store, site(own.plain, product), NOW, "activate", NO_FLOOR), product).toMatchObject({ status: 200, body: { status: "active" } });
    const shop = await has("yalla_store");
    expect(await yallaLicense(shop.store, site(shop.plain, "yalla_menswear"), NOW, "activate", NO_FLOOR)).toMatchObject({ status: 403 });
    const row = { ...release, id: "mw1", product: "yalla_menswear" as const, blobKey: "plugin/yalla-menswear-1.0.0.zip" };
    const { prices } = catalogOf(null, [row, { ...row, id: "mw2", product: "yalla_store" as const }]);
    expect(prices.yalla_menswear!.usdCents).toBeGreaterThan(prices.yalla_store!.usdCents);
  });
});
