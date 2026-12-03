import { newsArticleOf, newsSettingsOf, publishedArticles } from "../hosted/connectors/articles";
import type { DataStore } from "../data/store";
import { articleJson } from "../news/service";
import { hitRateLimit, RATE_LIMITS } from "../rate-limit";
import { hashLicenseKey } from "./key";
import { parseSiteInfo, type SiteInfo } from "./service";
import { licenseUsesSite } from "./site";
import { licenseState } from "./status";

/**
 * 242.9 POST /api/v1/licenses/articles (docs/api/platform.yaml: siteArticles):
 * a WordPress app's articles written in the Yallapp dashboard, for the
 * plugin to show with the site's posts (/news/*). Only the license's own
 * app's published articles, at most the 100 newest, bodies cleaned as the
 * hosted API serves them, pictures on Yallapp's own address only, IDs
 * `y-<id>` so they never meet a post's.
 */

export const SITE_ARTICLES_MAX = 100;
export const SITE_ARTICLE_PREFIX = "y-";

type Fail = { status: 400 | 403 | 404 | 429; body: { code: string; message: string; retry_after_seconds?: number } };
const fail = (status: Fail["status"], code: string, message: string, extra: Record<string, number> = {}): Fail => ({ status, body: { code, message, ...extra } });

export function parseSiteArticlesRequest(body: unknown): { ok: true; value: SiteInfo } | { ok: false; result: Fail } {
  const site = parseSiteInfo(body);
  return site.ok ? { ok: true, value: site.value } : { ok: false, result: fail(400, "invalid_request", site.result.body.message) };
}

/** Whether a picture's address is on Yallapp's own (the platform's) host. */
function ownPicture(url: string | null, baseUrl: string): string | null {
  if (!url) return null;
  try {
    return new URL(url).origin === new URL(baseUrl).origin ? url : null;
  } catch {
    return null;
  }
}

export async function siteArticles(
  store: DataStore,
  site: SiteInfo,
  deps: { baseUrl: string; assetUrl: (id: string) => string; now: Date },
): Promise<{ status: 200; body: { items: Record<string, unknown>[] } } | Fail> {
  const license = await store.getLicenseByHash(hashLicenseKey(site.licenseKey));
  const client = license ? await store.getClientById(license.clientId) : null;
  if (!license || !client) return fail(404, "license_not_found", "This license key doesn't exist. Check it in your Yallapp dashboard.");
  if (licenseState(client, license, deps.now) !== "active") return fail(403, "license_inactive", "This license isn't active.");
  const activation = await store.getActivation(license.id);
  if (!activation || activation.siteUrl !== site.siteUrl || !(await licenseUsesSite(store, license))) {
    return fail(403, "license_inactive", "This license isn't active on this site.");
  }
  const app = license.appId ? await store.getAppById(license.appId) : null;
  if (!app) return fail(404, "not_found", "This license has no app yet.");
  const hit = await hitRateLimit(store, RATE_LIMITS.siteArticlesLicense, license.id, deps.now);
  if (!hit.allowed) return fail(429, "rate_limited", "Too many requests for articles. Try again later.", { retry_after_seconds: hit.retryAfter });
  // Only a WordPress app shows them with its site's posts; a hosted app's are served by the hosted API.
  if (app.backend !== "wordpress" && app.backend !== "setup_requested") return { status: 200, body: { items: [] } };
  const [articles, categories, settings] = await Promise.all([store.listArticles(app.id), store.listArticleCategories(app.id), newsSettingsOf(store, app.id)]);
  const byId = new Map(categories.map((c) => [c.id, c]));
  // Sample entries only in a demo app; an owner's app shows what the owner wrote.
  const own = publishedArticles(articles).filter((a) => app.demo || !a.sample).slice(0, SITE_ARTICLES_MAX);
  const items = own.map((a) => {
    const json = articleJson(newsArticleOf(a, byId, deps.assetUrl), settings);
    return {
      ...json,
      id: `${SITE_ARTICLE_PREFIX}${a.id}`,
      image_url: ownPicture(json.image_url, deps.baseUrl),
      categories: json.categories.map((c) => ({ id: `${SITE_ARTICLE_PREFIX}${c.id}`, name: c.name })),
      render_mode: "native",
      webview_url: null,
    };
  });
  return { status: 200, body: { items } };
}
