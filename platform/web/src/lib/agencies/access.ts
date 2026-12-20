import type { DataStore } from "../data/store";
import type { Agency, User } from "../data/types";
import { TEAM_AREAS, type TeamAccess } from "../team/permissions";
import { businessesOf, type Business } from "../team/service";

/**
 * 92 Who runs an agency and the client's account they open as it. Kept
 * apart from the panel's service (lib/agencies/service.ts): the session reads
 * it on every dashboard page, so it imports nothing heavy.
 */

/**
 * What the agency's people may do in a client's dashboard: everything a
 * manager may, on all its apps. The client's billing, team and apps stay
 * the client's own (OWNER_ONLY) until the agency's own billing (92.5, 92.6).
 */
export const AGENCY_ACCESS: TeamAccess = { role: "manager", areas: TEAM_AREAS, appIds: null };

/** The agency someone runs: its account's owner, or a manager on its account's team. */
export interface AgencyRun {
  agency: Agency;
  /** The agency's own account. */
  business: Business;
}

/** The agency the person runs, if any: of their businesses, the first that is an agency not ended, where they're the owner or a manager. */
export async function agencyRunBy(store: DataStore, user: Pick<User, "id"> | User): Promise<AgencyRun | null> {
  for (const business of await businessesOf(store, user)) {
    if (business.access.role === "staff") continue;
    const agency = await store.getAgencyByClient(business.client.id);
    if (agency && agency.status !== "ended") return { agency, business };
  }
  return null;
}

/** Whether the person runs this agency (its owner or a manager on its account's team). */
export async function runsAgency(store: DataStore, user: Pick<User, "id">, agency: Pick<Agency, "clientId">): Promise<boolean> {
  const client = await store.getClientById(agency.clientId);
  if (!client) return false;
  if (client.userId === user.id) return true;
  const member = await store.getTeamMember(client.id, user.id);
  return member?.role === "manager";
}

/**
 * A client's account the person opens as their agency: the client is under
 * an active agency they run. Null otherwise (a suspended or ended agency
 * opens nothing; the account itself may be in any state, as our team's).
 */
export async function agencyBusinessFor(store: DataStore, user: Pick<User, "id">, clientId: string): Promise<(Business & { agency: Agency }) | null> {
  const client = /^[0-9a-f-]{36}$/i.test(clientId) ? await store.getClientById(clientId) : null;
  if (!client?.agencyId) return null;
  const agency = await store.getAgency(client.agencyId);
  if (!agency || agency.status !== "active" || agency.clientId === client.id) return null;
  if (!(await runsAgency(store, user, agency))) return null;
  const owner = await store.getUserById(client.userId);
  return owner ? { client, owner, access: AGENCY_ACCESS, member: null, agency } : null;
}
