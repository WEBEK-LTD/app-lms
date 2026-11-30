import { importStarter, previewStarter } from "../starter/importer";
import { isYallappTeam } from "../staff";
import { requireCommunityRole } from "../trust/roles";
import { fail, ok, requireMember, type CommunityContext, type CommunityResult, type CommunityRoute } from "./http";
import { run, wire } from "./qa-routes";

/**
 * The Community admin's "Starter content" (lib/community/starter): what an
 * import would create or update, and the import itself. Only a Community
 * admin on Yallapp's team (the content is the team's, official), and only
 * in Yallapp Community. Nothing imports by itself: the admin presses it.
 */

type Handler = (ctx: CommunityContext) => Promise<CommunityResult>;

const teamAdmin =
  (handler: Handler): Handler =>
  async (ctx) => {
    await requireCommunityRole(ctx, "admin");
    if (!(await isYallappTeam(ctx, ctx.deps.platform, requireMember(ctx).member))) fail(403, "not_admin");
    return handler(ctx);
  };

const preview: Handler = async (ctx) => ok(wire(await previewStarter(ctx)));
const runImport: Handler = async (ctx) => ok(wire(await importStarter(ctx, requireMember(ctx).member.id)));

export const STARTER_ROUTES: CommunityRoute[] = [
  { method: "GET", path: "/admin/starter", yallappOnly: true, handler: run(teamAdmin(preview)) },
  { method: "POST", path: "/admin/starter/import", yallappOnly: true, handler: run(teamAdmin(runImport)) },
];
