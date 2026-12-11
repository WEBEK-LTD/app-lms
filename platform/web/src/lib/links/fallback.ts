import type { DataStore } from "../data/store";
import type { Activation, App, PublishingRequest } from "../data/types";
import { liveStoreUrl } from "../app/version-policy";
import { compareVersions, parseVersion } from "../semver";
import { siteLinkBase, type LinkKind } from "./table";

/**
 * 46 The page a link on Yallapp's domain shows when the app isn't installed
 * (`/a/<app_id>/<kind>/<id>`): the item's name and picture in the app's
 * branding, with the store links. Never a price or a purchase button, on any
 * phone (the iPhone rule for paid content holds everywhere here).
 */

/** The first plugin version that serves `/a/…` and the link files. The lead sets it with the release that has them. */
export const LINKS_PLUGIN_VERSION = "0.4.2";

export interface LinkItem {
  title: string;
  imageAssetId: string | null;
}

/** A visible item of an app without WordPress (hidden, draft and unknown items are null). */
export async function linkItem(store: DataStore, app: App, kind: LinkKind, id: string): Promise<LinkItem | null> {
  const n = Number(id);
  const numeric = Number.isSafeInteger(n) && n > 0;
  switch (kind) {
    case "course": {
      const course = numeric ? app.courseSetup?.courses.find((c) => c.id === n && c.active) : undefined;
      return course ? { title: course.title, imageAssetId: course.imageAssetId } : null;
    }
    case "service": {
      const service = numeric ? app.bookingSetup?.services.find((s) => s.id === n && s.active) : undefined;
      return service ? { title: service.name, imageAssetId: service.imageAssetId } : null;
    }
    case "product": {
      const product = numeric && app.connector?.kind === "catalog" ? await store.getCatalogProduct(app.id, n) : null;
      return product?.active ? { title: product.name, imageAssetId: product.imageAssetIds[0] ?? null } : null;
    }
    case "listing": {
      const listing = numeric ? await store.getListing(app.id, n) : null;
      return listing?.status === "published" ? { title: listing.title, imageAssetId: listing.imageAssetIds[0] ?? null } : null;
    }
    case "article": {
      const article = numeric ? await store.getArticle(app.id, n) : null;
      return article?.status === "published" ? { title: article.title, imageAssetId: article.imageAssetId } : null;
    }
    case "event": {
      const event = numeric ? await store.getEvent(app.id, n) : null;
      return event && event.status !== "draft" ? { title: event.title, imageAssetId: event.imageAssetIds[0] ?? null } : null;
    }
    case "campaign": {
      const campaign = numeric ? await store.getCampaign(app.id, n) : null;
      return campaign && campaign.status !== "draft" ? { title: campaign.title, imageAssetId: campaign.imageAssetIds[0] ?? null } : null;
    }
    default:
      return null;
  }
}

/**
 * Where a WordPress app's link goes without the app: the same link on the
 * site, whose plugin sends the visitor on to the item's own page. Only when
 * the site's plugin is recent enough to answer it; else null (the page here).
 */
export function wordpressTarget(app: App, activation: Activation | null, kind: LinkKind, id: string): string | null {
  if (app.backend !== "wordpress" || !activation) return null;
  const base = siteLinkBase(app.siteUrl);
  const version = parseVersion(activation.pluginVersion) ? activation.pluginVersion : null;
  if (!base || !version || compareVersions(version, LINKS_PLUGIN_VERSION) < 0) return null;
  return `${base}/${kind}/${encodeURIComponent(id)}`;
}

/** Google Play's page of an Android package. */
export function playStoreUrl(androidPackage: string): string {
  return `https://play.google.com/store/apps/details?id=${encodeURIComponent(androidPackage)}`;
}

/**
 * The app's store pages, each only where the app is really live (262: a
 * link to a store page that isn't there yet is a dead end).
 *
 * - Google Play: once our team marked it live (its link), or once one of the
 *   app's builds released a version to Google Play's production through its
 *   API (`rollout.android`, whoever publishes: our team or the owner with
 *   their own Play key). Google Play takes only a draft until the app's first
 *   release is sent by hand in Play Console, and a draft never sets it, so a
 *   release that went out means the app is on the store.
 * - The App Store: once our team marked it live (its link). Its address
 *   carries Apple's own app ID, which only the team's link gives.
 */
export function storeLinks(app: Pick<App, "androidPackage" | "rollout">, request: PublishingRequest | null): { googlePlay: string | null; appStore: string | null } {
  const released = Boolean(app.rollout?.android) && app.androidPackage ? playStoreUrl(app.androidPackage) : null;
  return {
    googlePlay: liveStoreUrl(request?.android) ?? released,
    appStore: liveStoreUrl(request?.ios),
  };
}
