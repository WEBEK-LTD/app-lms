import { describe, expect, it } from "vitest";
import { revealLicenseKey } from "@/lib/admin/clients";
import { contentNavOf } from "@/lib/app/kinds";
import { appAreas, sendsBreakingNews, writesArticles } from "@/lib/app/areas";
import { newApp } from "@/lib/app/setup";
import type { App, ArticleInput } from "@/lib/data/types";
import { parseSiteArticlesRequest, siteArticles, SITE_ARTICLES_MAX } from "@/lib/license/site-articles";
import { RATE_LIMITS } from "@/lib/rate-limit";
import { KEY, NOW, days, setupClient } from "./helpers";

// 242.9 A WordPress app's articles written in the dashboard, for the plugin to show with the site's posts.

const BASE = "https://yallapp.com.tr";
const assetUrl = (id: string) => `${BASE}/api/v1/assets/${id}`;

function article(appId: string, patch: Partial<ArticleInput> = {}): ArticleInput {
  return {
    appId,
    title: "Open day",
    excerpt: null,
    body: '<p>Come <b>in</b>.</p><script>alert(1)</script><a href="javascript:alert(1)">x</a>',
    imageAssetId: null,
    author: "Nour",
    categoryIds: [],
    featured: false,
    status: "published",
    publishedAt: NOW,
    ...patch,
  };
}

async function wordpressApp(backend: App["backend"] = "wordpress", activate = true) {
  const setup = await setupClient();
  const app: App = { ...newApp(setup.client.id, "https://academy.test", NOW, "lms"), backend };
  await setup.store.createApp(app);
  const license = (await setup.store.getLicenseForApp(setup.client.id, app.id))!;
  if (activate) {
    await setup.store.claimActivation({ licenseId: license.id, siteUrl: "academy.test", siteUrlRaw: "https://academy.test/", pluginVersion: "0.4.57", wpVersion: "6.8", lms: "tutor", store: "", bookings: "", activatedAt: NOW, lastCheckedAt: NOW });
  }
  const key = revealLicenseKey(license, KEY);
  const site = (url = "https://academy.test/") => {
    const parsed = parseSiteArticlesRequest({ license_key: key, site_url: url, plugin_version: "0.4.57" });
    if (!parsed.ok) throw new Error(JSON.stringify(parsed.result));
    return parsed.value;
  };
  return { ...setup, app, license, site };
}

const deps = { baseUrl: BASE, assetUrl, now: NOW };

describe("the app's dashboard articles for its WordPress site", () => {
  it("gives only the app's own published articles, newest first, cleaned, with y- IDs", async () => {
    const { store, app, site, client } = await wordpressApp();
    const other: App = { ...newApp(client.id, "https://other.test", NOW, "lms"), backend: "wordpress" };
    await store.createApp(other);
    const category = await store.createArticleCategory({ appId: app.id, name: "Campus", position: 0, createdAt: NOW });
    const older = await store.createArticle(article(app.id, { title: "Older", publishedAt: days(-3), categoryIds: [category.id], imageAssetId: "a1" }), NOW);
    const newer = await store.createArticle(article(app.id, { title: "Newer", publishedAt: days(-1), featured: true }), NOW);
    await store.createArticle(article(app.id, { title: "Draft", status: "draft", publishedAt: null }), NOW);
    await store.createArticle(article(app.id, { title: "Sample", sample: true }), NOW);
    await store.createArticle(article(other.id, { title: "Someone else's" }), NOW);
    const result = await siteArticles(store, site(), deps);
    expect(result.status).toBe(200);
    const items = (result.body as { items: Record<string, unknown>[] }).items;
    expect(items.map((i) => i.title)).toEqual(["Newer", "Older"]);
    expect(items.map((i) => i.id)).toEqual([`y-${newer.id}`, `y-${older.id}`]);
    expect(items[0]).toMatchObject({ render_mode: "native", webview_url: null, featured: true, author: "Nour" });
    expect(items[1]).toMatchObject({ image_url: `${BASE}/api/v1/assets/a1`, categories: [{ id: `y-${category.id}`, name: "Campus" }] });
    const html = String(items[0]!.html);
    expect(html).toContain("<b>in</b>");
    expect(html).not.toMatch(/<script|javascript:/);
  });

  it("keeps pictures on Yallapp's own address only", async () => {
    const { store, app, site } = await wordpressApp();
    await store.createArticle(article(app.id, { imageAssetId: "a1" }), NOW);
    const result = await siteArticles(store, site(), { ...deps, assetUrl: (id) => `https://cdn.elsewhere.test/${id}` });
    expect((result.body as { items: Record<string, unknown>[] }).items[0]!.image_url).toBeNull();
  });

  it(`gives at most the ${SITE_ARTICLES_MAX} newest`, async () => {
    const { store, app, site } = await wordpressApp();
    for (let i = 0; i < SITE_ARTICLES_MAX + 3; i += 1) await store.createArticle(article(app.id, { title: `A${i}`, publishedAt: new Date(NOW.getTime() - i * 60_000) }), NOW);
    const items = ((await siteArticles(store, site(), deps)).body as { items: Record<string, unknown>[] }).items;
    expect(items).toHaveLength(SITE_ARTICLES_MAX);
    expect(items[0]!.title).toBe("A0");
  });

  it("refuses another site, a license not activated, an unknown key and an inactive license", async () => {
    const { store, site, license } = await wordpressApp();
    expect((await siteArticles(store, site("https://other.test/"), deps)).status).toBe(403);
    const none = await wordpressApp("wordpress", false);
    expect((await siteArticles(none.store, none.site(), deps)).status).toBe(403);
    const bad = parseSiteArticlesRequest({ license_key: "YALL-2222-3333-4444", site_url: "https://academy.test/", plugin_version: "0.4.57" });
    expect(bad.ok && (await siteArticles(store, bad.value, deps)).status).toBe(404);
    await store.updateLicense(license.id, { expiresAt: days(-400) }, NOW);
    expect((await siteArticles(store, site(), { ...deps, now: days(400) })).status).toBe(403);
    expect(parseSiteArticlesRequest({ site_url: "https://academy.test/" }).ok).toBe(false);
  });

  it("is rate-limited per license", async () => {
    const { store, site } = await wordpressApp();
    for (let i = 0; i < RATE_LIMITS.siteArticlesLicense.limit; i += 1) expect((await siteArticles(store, site(), deps)).status).toBe(200);
    const limited = await siteArticles(store, site(), deps);
    expect(limited).toMatchObject({ status: 429, body: { code: "rate_limited" } });
  });

  it("gives nothing for an app that isn't on WordPress", async () => {
    const { store, app, site } = await wordpressApp("hosted");
    await store.createArticle(article(app.id), NOW);
    // Its license isn't one a site uses: refused, and nothing of the app's articles goes out.
    const result = await siteArticles(store, site(), deps);
    expect(result.status).toBe(403);
    expect(JSON.stringify(result.body)).not.toContain("Open day");
  });
});

describe("the Articles page for WordPress apps", () => {
  it("opens for WordPress apps and hosted articles apps, breaking news only for the latter", () => {
    const wp = { ...newApp("c", "https://academy.test", NOW, "lms"), backend: "wordpress" as const };
    const hosted = { ...newApp("c", null, NOW, "news"), backend: "hosted" as const, connector: { kind: "articles" as const } };
    const shop = { ...newApp("c", null, NOW, "store"), backend: "hosted" as const, connector: { kind: "catalog" as const } };
    expect([writesArticles(wp), writesArticles(hosted), writesArticles(shop)]).toEqual([true, true, false]);
    expect([sendsBreakingNews(wp), sendsBreakingNews(hosted)]).toEqual([false, true]);
    expect(appAreas(wp).articles).toBe(true);
    expect(contentNavOf(wp)?.items.map((i) => i.href)).toEqual(["/dashboard/articles"]);
    expect(contentNavOf({ ...wp, backend: "custom_api" })).toBeNull();
  });
});
