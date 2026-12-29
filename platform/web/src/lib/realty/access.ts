import "server-only";
import { redirect } from "next/navigation";
import { appZone } from "../analytics/zone";
import { memberAccess } from "../team/service";
import { teamCan, type TeamPermission } from "../team/permissions";
import { clientFor, contextCan, mayUseDashboard, requireClient, type ClientContext } from "../auth/session";
import { getStore } from "../data";
import type { App, User } from "../data/types";
import { startingSettings } from "./settings";
import { getRealtyStore } from "./store/server";
import type { RealtyLead } from "./types";

/**
 * 309 Who sees which clients: whoever may change the office's settings (the
 * owner, a manager) sees them all; anyone else of the team who has the
 * clients' area sees only the ones given to them.
 */
export interface RealtyDesk {
  context: ClientContext & { app: App };
  app: App;
  /** The person working now (`users.id`); null for Yallapp's own team, whose name isn't kept in the office's history. */
  me: string | null;
  all: boolean;
}

export const isRealty = (app: App | null): app is App => app?.connector?.kind === "realty";

function deskOf(context: ClientContext & { app: App }): RealtyDesk {
  return { context, app: context.app, me: context.staff ? null : (context.member ?? context.user).id, all: contextCan(context, "settings") };
}

/** For a page: null on another type of app. */
export async function realtyPage(permission: TeamPermission): Promise<RealtyDesk | null> {
  const context = await requireClient(permission);
  return isRealty(context.app) ? deskOf(context as ClientContext & { app: App }) : null;
}

/** For an action: everyone who may not is sent away. */
export async function realtyAction(permission: TeamPermission): Promise<RealtyDesk> {
  const context = await clientFor(permission);
  if (!context) redirect("/sign-in");
  if (!mayUseDashboard(context)) redirect("/pending");
  if (!isRealty(context.app)) redirect("/dashboard");
  return deskOf(context as ClientContext & { app: App });
}

export const maySee = (desk: Pick<RealtyDesk, "all" | "me">, lead: Pick<RealtyLead, "agentId">) => desk.all || (desk.me !== null && lead.agentId === desk.me);

export async function settingsOf(app: Pick<App, "id" | "catalogSettings" | "timeZone" | "clientId">) {
  return (await (await getRealtyStore()).getSettings(app.id)) ?? startingSettings(app, await appZone(await getStore(), app));
}

/** Everyone who can work on the app's clients: the owner, then the team, by name. */
export async function realtyPeople(context: ClientContext & { app: App }): Promise<Pick<User, "id" | "name">[]> {
  const team = await (await getStore()).listTeamMembers(context.client.id);
  const members = team.filter(({ member, user }) => user.id !== context.user.id && teamCan(memberAccess(member), "messages", context.app.id)).map(({ user }) => ({ id: user.id, name: user.name }));
  return [{ id: context.user.id, name: context.user.name }, ...members.sort((a, b) => a.name.localeCompare(b.name))];
}
