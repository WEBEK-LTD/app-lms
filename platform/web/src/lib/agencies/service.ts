import { appLabel } from "../app/label";
import { registerClient } from "../auth/accounts";
import type { DataStore } from "../data/store";
import type { Agency, App, Client, License, User } from "../data/types";
import { appState, daysUntil, type AccountState } from "../license/status";
import { recordSignUp } from "../milestones/record";
import { TEAM_AREAS, type TeamAccess } from "../team/permissions";
import { businessesOf, type Business } from "../team/service";

/**
 * 92 Agencies: who runs one, the accounts under it and what the agency's
 * panel shows of them, an agency adding a client, opening a client's
 * dashboard as the agency, and an agency that ends (its clients become
 * Yallapp's own, the owner's decision of 19 December 2026).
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

// The agency's panel

/** What the panel says about an app: its state, plan and when it ends. */
export interface AgencyAppRow {
  app: App;
  name: string;
  license: License | null;
  state: AccountState;
  /** Days until its plan ends (negative after); null without a plan. */
  daysLeft: number | null;
}

export interface AgencyClientRow {
  client: Client;
  owner: User;
  apps: AgencyAppRow[];
}

/** Why an app needs the agency: its plan ended, ends within 14 days, or it has none yet. */
export type AgencyAlertKind = "expired" | "ending" | "no_plan";

export interface AgencyAlert {
  kind: AgencyAlertKind;
  client: AgencyClientRow;
  app: AgencyAppRow;
}

export interface AgencyOverview {
  clients: AgencyClientRow[];
  counts: { clients: number; apps: number; active: number; ending: number; expired: number; noPlan: number };
  /** Ended first, then the soonest to end, then those without a plan. */
  alerts: AgencyAlert[];
  /** Every app with a plan ending in the next 60 days or ended in the last 30, soonest first. */
  renewals: { client: AgencyClientRow; app: AgencyAppRow }[];
}

export const ENDING_DAYS = 14;
const RENEWAL_AHEAD_DAYS = 60;
const RENEWAL_BEHIND_DAYS = 30;

/** Everything the agency's panel shows: its clients with their apps, the counts, the alerts and the renewals. */
export async function agencyOverview(store: DataStore, agency: Pick<Agency, "id">, now: Date): Promise<AgencyOverview> {
  const accounts = await store.listAgencyClients(agency.id);
  const clients = (
    await Promise.all(
      accounts.map(async (client): Promise<AgencyClientRow | null> => {
        const [owner, apps, licenses] = await Promise.all([store.getUserById(client.userId), store.listAppsByClient(client.id), store.listLicensesByClient(client.id)]);
        if (!owner) return null;
        const rows = apps
          .filter((app) => !app.movedAt)
          .map((app): AgencyAppRow => {
            const license = licenses.find((l) => l.appId === app.id) ?? null;
            return { app, name: appLabel(app), license, state: appState(client, license, now), daysLeft: license ? daysUntil(license.expiresAt, now) : null };
          });
        return { client, owner, apps: rows };
      }),
    )
  ).filter((c): c is AgencyClientRow => c !== null);
  const all = clients.flatMap((client) => client.apps.map((app) => ({ client, app })));
  const alerts: AgencyAlert[] = [];
  for (const { client, app } of all) {
    if (app.state === "expired") alerts.push({ kind: "expired", client, app });
    else if (app.state === "active" && app.daysLeft !== null && app.daysLeft <= ENDING_DAYS) alerts.push({ kind: "ending", client, app });
    else if (app.state === "pending") alerts.push({ kind: "no_plan", client, app });
  }
  const order: Record<AgencyAlertKind, number> = { expired: 0, ending: 1, no_plan: 2 };
  alerts.sort((a, b) => order[a.kind] - order[b.kind] || (a.app.daysLeft ?? 0) - (b.app.daysLeft ?? 0) || a.app.name.localeCompare(b.app.name));
  const renewals = all
    .filter(({ app }) => app.daysLeft !== null && app.daysLeft <= RENEWAL_AHEAD_DAYS && app.daysLeft >= -RENEWAL_BEHIND_DAYS)
    .sort((a, b) => a.app.daysLeft! - b.app.daysLeft!);
  return {
    clients,
    counts: {
      clients: clients.length,
      apps: all.length,
      active: all.filter(({ app }) => app.state === "active").length,
      ending: alerts.filter((a) => a.kind === "ending").length,
      expired: alerts.filter((a) => a.kind === "expired").length,
      noPlan: alerts.filter((a) => a.kind === "no_plan").length,
    },
    alerts,
    renewals,
  };
}

/** Rows that match the panel's search: the client's name, email or WhatsApp, or an app's name. */
export function searchAgencyClients(rows: readonly AgencyClientRow[], query: string): AgencyClientRow[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...rows];
  const digits = q.replace(/\D/g, "");
  return rows.filter(
    (r) =>
      r.owner.name.toLowerCase().includes(q) ||
      r.owner.email.toLowerCase().includes(q) ||
      (digits.length >= 4 && r.client.whatsapp.replace(/\D/g, "").includes(digits)) ||
      r.apps.some((a) => a.name.toLowerCase().includes(q)),
  );
}

// Adding a client

/** The agency adds a client: their account, under the agency, with no password (they set one from the email). */
export async function addAgencyClient(
  store: DataStore,
  agency: Pick<Agency, "id" | "status">,
  input: { name: string; email: string; whatsapp: string; siteUrl: string },
  now: Date,
): Promise<{ user: User; client: Client }> {
  if (agency.status !== "active") throw new Error("The agency isn't active.");
  const { user, client } = await registerClient(store, { ...input, password: null }, now);
  await store.updateClient(client.id, { agencyId: agency.id }, now);
  await recordSignUp(store, client, { utmSource: null, utmMedium: null, utmCampaign: null, referrer: null, from: "agency" });
  return { user, client: { ...client, agencyId: agency.id } };
}

// The team

/** The team moves an account under an agency, or out of it (null); never the agency's own account. */
export async function setClientAgency(store: DataStore, clientId: string, agencyId: string | null, now: Date): Promise<"ok" | "not_found" | "own_account" | "ended"> {
  const client = await store.getClientById(clientId);
  if (!client) return "not_found";
  if (agencyId) {
    const agency = await store.getAgency(agencyId);
    if (!agency) return "not_found";
    if (agency.clientId === clientId) return "own_account";
    if (agency.status === "ended") return "ended";
  }
  await store.updateClient(clientId, { agencyId }, now);
  return "ok";
}

/**
 * An agency that stops or leaves: it is ended and its clients become
 * Yallapp's own (they pay us from their next renewal). Returns the accounts
 * it had, to tell them.
 */
export async function endAgency(store: DataStore, agency: Agency, now: Date): Promise<Client[]> {
  const clients = await store.listAgencyClients(agency.id);
  for (const client of clients) await store.updateClient(client.id, { agencyId: null }, now);
  await store.updateAgency(agency.id, { status: "ended", endedAt: now }, now);
  return clients;
}
