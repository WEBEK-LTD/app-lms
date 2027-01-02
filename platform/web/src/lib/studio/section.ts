import type { App } from "../data/types";
import { ENGINES, type KindInfo } from "../app/kinds";

/**
 * 103R Yallapp Studio is its own section of the account: Studio projects
 * (`App.section` "studio") have their own home, project pages and editor,
 * apart from the regular dashboard's apps.
 */

export function isStudioProject(app: Pick<App, "section"> | null | undefined): boolean {
  return app?.section === "studio";
}

/** Dashboard pages that belong to the account rather than one app (the guide makes a new app): a Studio project leaves them where they are. */
/** 106 Studio Market's pages (the market, a template, My templates) belong to the account too: templates go on Studio projects (191 their old addresses open /studio/market). */
// 238 Yalla LMS & theme are the account's, bought apart from any project.
const ACCOUNT_PAGES = new Set(["app-type", "builder", "businesses", "account", "team", "open", "studio-market", "app-moves", "yalla", "contracts", "on-the-website"]);

/**
 * Where a dashboard address opens for a Studio project: the same page in
 * Studio's frame (`/studio/project/…`), its overview for the dashboard's
 * home, Studio's editor for the regular page editor; null for the
 * account's own pages.
 */
export function studioPathFor(path: string): string | null {
  const m = /^\/(?:ar\/|tr\/)?dashboard(\/[^?#]*)?(\?[^#]*)?/.exec(path);
  if (!m) return "/studio/project";
  const rest = (m[1] ?? "").replace(/\/+$/, "");
  const query = m[2] ?? "";
  const first = rest.split("/")[1] ?? "";
  if (ACCOUNT_PAGES.has(first)) return null;
  if (!first) return "/studio/project";
  if (first === "pages") return "/studio/editor";
  return `/studio/project${rest}${query}`;
}

/**
 * 132.50 The account's own pages Studio shows in its own frame
 * (/studio/account, /studio/team), so someone working on a Studio project
 * never lands in the regular dashboard's menu; null for every other address.
 */
export function studioAccountPathFor(path: string): string | null {
  const m = /^\/(?:ar\/|tr\/)?dashboard\/(account|team)\/?(\?[^#]*)?$/.exec(path);
  return m ? `/studio/${m[1]}${m[2] ?? ""}` : null;
}

/**
 * The app's Plan page, in its own section: a Studio project's in Studio's
 * frame. Links keep their `#part` this way (a redirect from the dashboard's
 * address can't: the browser never sends it).
 */
export function licensePath(app: Pick<App, "section"> | null | undefined, rest = ""): string {
  return `${isStudioProject(app) ? "/studio/project/license" : "/dashboard/license"}${rest}`;
}

/** 133 The app's Add-ons page, in its own section: a Studio project's in Studio's frame. */
export function addonsPath(app: Pick<App, "section"> | null | undefined, rest = ""): string {
  return `${isStudioProject(app) ? "/studio/project/addons" : "/dashboard/addons"}${rest}`;
}

/** 103R.3 Where a new Studio project's content comes from, as the new project's second step offers it. */
export type StudioSource = "catalog" | "wordpress" | "shopify" | "platform" | "custom_api";

const SOURCE_ORDER: readonly StudioSource[] = ["catalog", "wordpress", "shopify", "platform", "custom_api"];

/** Kinds only Studio offers (104 a delivery company, 105.1 food delivery, 105.2 ride hailing): their content is kept in Yallapp. */
export const STUDIO_ONLY_KINDS: ReadonlySet<string> = new Set(["delivery", "food", "marketplace", "rides", "instructors", "school", "taxi", "travel", "community", "car_showroom", "realty", "home_services"]);

/** The content sources a kind's engine takes, content kept in Yallapp first. */
export function studioSourcesFor(kind: Pick<KindInfo, "id" | "engine">): StudioSource[] {
  if (STUDIO_ONLY_KINDS.has(kind.id)) return ["catalog"];
  const websites: readonly string[] = ENGINES[kind.engine].websites;
  const sources = SOURCE_ORDER.filter((s) => websites.includes(s));
  return sources.length ? sources : ["catalog"];
}
