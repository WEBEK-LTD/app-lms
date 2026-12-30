import type { DataStore } from "../data/store";
import type { App, User } from "../data/types";
import { teamCan } from "../team/permissions";
import { memberAccess } from "../team/service";

/** 310 Everyone who can work on an office's clients: the owner, then the team, by name. */
export async function peopleOf(store: DataStore, app: Pick<App, "id" | "clientId">, owner: Pick<User, "id" | "name">): Promise<Pick<User, "id" | "name">[]> {
  const team = await store.listTeamMembers(app.clientId);
  const members = team.filter(({ member, user }) => user.id !== owner.id && teamCan(memberAccess(member), "messages", app.id)).map(({ user }) => ({ id: user.id, name: user.name }));
  return [{ id: owner.id, name: owner.name }, ...members.sort((a, b) => a.name.localeCompare(b.name))];
}
