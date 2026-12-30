import { OTHER_SETTINGS, SETTINGS_PAGES } from "@/app/admin/settings/pages";
import { adminMenu } from "../admin/menu";
import { waitingIn } from "../admin/menu-counts";
import { can, type AdminPermission } from "../admin/permissions";
import { dashboardNav } from "../dashboard/nav";
import type { App } from "../data/types";
import { bodyObject, invalid, notFound, rateLimited, type OwnerContext, type OwnerResult } from "../owner/http";
import { appScope } from "../owner/sales";
import { hitRateLimit, RATE_LIMITS } from "../rate-limit";
import type { StaffContext } from "../staff/api/http";
import { studioProjectNav } from "../studio/project-nav";
import { isStudioProject } from "../studio/section";
import { pathPermission, teamCan, type TeamPermission } from "../team/permissions";
import { boughtPath, inAppPath } from "./paths";
import { createTicket } from "./ticket";
import { adminPageWord } from "./words";

/**
 * 315 The website's pages that Yallapp Business opens inside itself, signed
 * in: every page of the dashboard the person's role reaches (what is bought
 * from Yallapp stays on the website), and for Yallapp's own team every page
 * of the admin. The pages check the role themselves, as in any browser.
 */

interface PageItem {
  label: string;
  text: string | null;
  icon: string;
  path: string;
  /** What waits there. */
  count: number | null;
  /** The team's role reads it and changes nothing there. */
  read_only: boolean;
}
interface PageGroup {
  label: string | null;
  items: PageItem[];
}

/** Screens the phone has of its own, better there than a page. */
const NATIVE = ["/dashboard", "/dashboard/preview", "/dashboard/analytics", "/dashboard/chat", "/dashboard/phones"];

function ownerGroups(ctx: OwnerContext, app: App): PageGroup[] {
  const text = { t: ctx.t, k: ctx.k };
  const allowed = (permission: TeamPermission) => teamCan(ctx.access, permission, app.id);
  const groups = isStudioProject(app)
    ? studioProjectNav({ app, text, can: allowed }).map((g) => ({ label: g.label, items: g.items.map((i) => ({ ...i, at: i.dashboardHref })) }))
    : dashboardNav({ app, text, can: allowed, siteOrders: Boolean(ctx.siteShops?.includes(app.id)), problems: 0, supportUrl: "" }).map((g) => ({ label: g.label, items: g.items.map((i) => ({ ...i, at: i.href })) }));
  return groups
    .map((g) => ({
      label: g.label ?? null,
      items: g.items
        .filter((i) => !i.external && !NATIVE.includes(i.at) && inAppPath("owner", i.href) && !boughtPath(i.at) && allowed(pathPermission(i.at)))
        .map((i): PageItem => ({ label: i.label, text: null, icon: i.icon, path: i.href, count: null, read_only: false })),
    }))
    .filter((g) => g.items.length);
}

/** `GET /apps/{app_id}/pages`. */
export async function listOwnerPages(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const { app } = appScope(ctx, params.app_id);
  return { status: 200, body: { groups: ownerGroups(ctx, app) } };
}

async function ticketFor(ctx: OwnerContext | StaffContext, side: "owner" | "team", path: string, appId: string | null): Promise<OwnerResult> {
  const { deps, user, device } = ctx;
  const limit = await hitRateLimit(deps.store, RATE_LIMITS.inAppPages, user.id, deps.now);
  if (!limit.allowed) throw rateLimited(limit.retryAfter);
  return { status: 200, body: { url: `${deps.baseUrl}/api/in-app/open`, ticket: createTicket({ side, deviceId: device.id, appId, path }, deps.signingSecret, deps.now) } };
}

/** `POST /apps/{app_id}/pages/open`: a ticket for one page (lib/in-app/ticket.ts). */
export async function openOwnerPage(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const { app } = appScope(ctx, params.app_id);
  const path = inAppPath("owner", bodyObject(ctx.req.body).path);
  if (!path) throw invalid({ path: "The request isn't valid." });
  return ticketFor(ctx, "owner", path, app.id);
}

/** What changing something on an admin page takes; a role without it reads the page. */
const CHANGES: readonly (readonly [string, AdminPermission])[] = [
  ["/admin/watching", "builds.manage"],
  ["/admin/market", "market.review"],
  ["/admin/market/payouts", "market.payouts"],
  ["/admin/clients", "clients.edit"],
  ["/admin/contracts", "contracts.manage"],
  ["/admin/calls", "clients.edit"],
  ["/admin/builds", "builds.manage"],
  ["/admin/file-requests", "builds.manage"],
  ["/admin/crashes", "builds.manage"],
  ["/admin/custom-apps", "custom_apps.manage"],
  ["/admin/agencies", "agencies.manage"],
  ["/admin/publishing", "publishing.manage"],
  ["/admin/account-deletion", "clients.suspend"],
  ["/admin/deleted-apps", "clients.suspend"],
  ["/admin/plans", "plans.edit"],
  ["/admin/addons", "addons.tasks"],
  ["/admin/yalla", "clients.edit"],
  ["/admin/payments", "payments.manage"],
  ["/admin/invoices", "payments.manage"],
  ["/admin/coupons", "plans.edit"],
  ["/admin/occasions", "plans.edit"],
  ["/admin/content", "settings.edit"],
  ["/admin/site-editor", "site.edit"],
  ["/admin/seo", "seo.manage"],
  ["/admin/live-activity", "marketing.edit"],
  ["/admin/reviews", "marketing.edit"],
  ["/admin/emails", "settings.edit"],
  ["/admin/email-campaigns", "marketing.edit"],
  ["/admin/announcements", "settings.edit"],
  ["/admin/demos", "demos.manage"],
  ["/admin/designs", "settings.edit"],
  ["/admin/bot", "bot.edit"],
  ["/admin/releases", "releases.manage"],
  ["/admin/switches", "switches.edit"],
  ["/admin/team", "team.manage"],
  ["/admin/settings", "settings.edit"],
  ["/admin/settings/payments", "payments.manage"],
];

export function adminPageChange(path: string): AdminPermission | null {
  let best: (typeof CHANGES)[number] | null = null;
  for (const entry of CHANGES) if ((path === entry[0] || path.startsWith(`${entry[0]}/`)) && (!best || entry[0].length > best[0].length)) best = entry;
  return best?.[1] ?? null;
}

/** `GET /staff/pages`. */
export async function listAdminPages(ctx: StaffContext): Promise<OwnerResult> {
  const word = (english: string) => adminPageWord(ctx.lang, english);
  const item = (i: { href: string; label: string; icon: string; badge?: { count: number } }, text: string | null = null): PageItem => {
    const change = adminPageChange(i.href);
    return { label: word(i.label), text, icon: i.icon, path: i.href, count: i.badge?.count || null, read_only: change !== null && !can(ctx.role, change) };
  };
  const menu = adminMenu(await waitingIn(ctx.deps.store));
  const listed = new Set(menu.flatMap((g) => g.items.map((i) => i.href as string)));
  const groups: PageGroup[] = [
    ...menu.map((g) => ({ label: word(g.label ?? "Overview"), items: g.items.map((i) => item(i)) })),
    { label: word("Settings"), items: [...SETTINGS_PAGES, ...OTHER_SETTINGS.filter((s) => !listed.has(s.href))].map((s) => item(s)) },
  ];
  return { status: 200, body: { groups } };
}

/** `POST /staff/pages/open`. */
export async function openAdminPage(ctx: StaffContext): Promise<OwnerResult> {
  const path = inAppPath("team", bodyObject(ctx.req.body).path);
  if (!path) throw notFound();
  return ticketFor(ctx, "team", path, null);
}
