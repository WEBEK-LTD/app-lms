import { recordAudit } from "../../admin/audit";
import { appLabel } from "../../app/label";
import { requireAdmin } from "../../auth/session";
import { getDashT, knownTranslator } from "@/i18n/dashboard";
import type { App, OwnerDevice } from "../../data/types";
import { clientAccountState } from "../../license/status";
import { CONTENT_ROUTES } from "../../owner/content/routes";
import { notFound, type OwnerContext, type OwnerResult } from "../../owner/http";
import { siteShops } from "../../site-orders/shops";
import { hitRateLimit } from "../../rate-limit";
import { OWNER_ACCESS } from "../../team/permissions";
import { staffRoute, type StaffContext, type StaffRoute } from "../api/http";
import { runAdminAction } from "./run";

/**
 * 326 `/staff/apps/{app_id}/content…`: a client's app opened by Yallapp's
 * team, as "Open the dashboard" on their page in the admin does: everything
 * the client sees and changes in it, with each change in the audit log under
 * the team member's name. It takes the permission of that button.
 */

/** What is the signed-in person's own there, not the business's: never the client's, opened by someone else. */
const OWN = new Set(["account-details", "account-security", "delete-account"]);

/** The client's business on this app, worked on by a person of the team. */
async function clientOf(ctx: StaffContext, appId: string): Promise<{ owner: OwnerContext; app: App }> {
  const { store } = ctx.deps;
  const app = /^[0-9a-f-]{36}$/i.test(appId) ? await store.getAppById(appId) : null;
  const client = app ? await store.getClientById(app.clientId) : null;
  const user = client ? await store.getUserById(client.userId) : null;
  if (!app || !client || !user) throw notFound();
  const [apps, licenses, primeGifts] = await Promise.all([store.listAppsByClient(client.id), store.listLicensesByClient(client.id), store.listPrimeGifts(client.id)]);
  const shops = await siteShops(store, apps, licenses);
  const device: OwnerDevice = { ...ctx.device, clientId: client.id, pushPreferences: null, pushToken: null };
  return {
    app,
    owner: {
      deps: ctx.deps,
      req: ctx.req,
      user,
      staff: ctx.user,
      client,
      device,
      access: OWNER_ACCESS,
      businesses: [{ client, owner: user, access: OWNER_ACCESS, member: null }],
      apps,
      licenses,
      primeGifts,
      siteShops: shops.shops,
      siteStatusShops: shops.statusShops,
      state: clientAccountState(client, licenses, ctx.deps.now),
      lang: ctx.lang,
      t: getDashT(ctx.lang),
      k: knownTranslator(ctx.lang),
    },
  };
}

/** Once an hour for a person and an app: opening it is in the audit log, as it is from the admin. */
async function noteOpened(ctx: StaffContext, app: App): Promise<void> {
  const first = await hitRateLimit(ctx.deps.store, { name: "staff-opened-app", limit: 1, windowSeconds: 3600 }, `${ctx.user.id}:${app.id}`, ctx.deps.now);
  if (!first.allowed) return;
  const owner = await ctx.deps.store.getClientById(app.clientId).then((c) => (c ? ctx.deps.store.getUserById(c.userId) : null));
  await recordAudit({ actor: ctx.user, action: "client.manage_app", target: { type: "client", id: app.clientId }, clientId: app.clientId, summary: `Opened ${owner?.name ?? "a client"}'s ${appLabel(app)} in Yallapp Business` });
}

export const AS_CLIENT_ROUTES: StaffRoute[] = CONTENT_ROUTES.map(([method, rest, handler]) =>
  staffRoute(
    method,
    `apps/:app_id/${rest}`,
    async (ctx, params): Promise<OwnerResult> => {
      // The admin's own check, the team's two-step rule included.
      await runAdminAction(ctx, async () => void (await requireAdmin("clients.edit")), new FormData());
      const { owner, app } = await clientOf(ctx, params.app_id!);
      if (params.collection && OWN.has(params.collection)) throw notFound();
      if (rest === "content") await noteOpened(ctx, app);
      const result = await handler(owner, params);
      if (rest !== "content") return result;
      const body = result.body as { items: { id: string }[] };
      return { ...result, body: { ...body, app: { id: app.id, name: appLabel(app), client: owner.user.name }, items: body.items.filter((i) => !OWN.has(i.id)) } };
    },
    "clients.edit",
  ),
);
