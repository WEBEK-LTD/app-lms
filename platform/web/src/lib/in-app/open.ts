import { adminRoleOf } from "../admin/team";
import type { DataStore } from "../data/store";
import type { User } from "../data/types";
import { hitRateLimit, RATE_LIMITS } from "../rate-limit";
import type { StaffStore } from "../staff/store";
import { businessFor } from "../team/service";
import { scopedApps } from "../team/permissions";
import { inAppPath } from "./paths";
import { readTicket, type InAppSide } from "./ticket";

/** 315 The person of a phone that may still be used, for the website's session it started; null once it signed out. */
export async function phoneUser(store: DataStore, staff: StaffStore, side: InAppSide, deviceId: string, now: Date): Promise<User | null> {
  const device = side === "team" ? await staff.getDevice({ id: deviceId }) : await store.getOwnerDevice(deviceId);
  if (!device || device.refreshExpiresAt.getTime() <= now.getTime()) return null;
  const user = await store.getUserById(device.userId);
  return user && user.sessionVersion === device.sessionVersion ? user : null;
}

export interface Opened {
  user: User;
  side: InAppSide;
  deviceId: string;
  clientId: string | null;
  appId: string | null;
  path: string;
}

/** Who a ticket signs in and where to, once; null when it isn't good (any more). */
export async function openTicket(deps: { store: DataStore; staff: StaffStore; signingSecret: string; now: Date; ip: string }, value: string | null): Promise<Opened | null> {
  const { store, staff, now } = deps;
  if (!(await hitRateLimit(store, RATE_LIMITS.inAppOpenIp, deps.ip, now)).allowed) return null;
  const ticket = readTicket(value, deps.signingSecret, now);
  const path = ticket ? inAppPath(ticket.side, ticket.path) : null;
  if (!ticket || !path) return null;
  if (!(await hitRateLimit(store, RATE_LIMITS.inAppTicket, ticket.id, now)).allowed) return null;
  const user = await phoneUser(store, staff, ticket.side, ticket.deviceId, now);
  if (!user) return null;
  const base = { user, side: ticket.side, deviceId: ticket.deviceId, path };
  if (ticket.side === "team") return (await adminRoleOf(store, user)) ? { ...base, clientId: null, appId: null } : null;
  // The business the phone works on, and only an app of it they reach.
  const device = await store.getOwnerDevice(ticket.deviceId);
  const business = device ? await businessFor(store, user, device.clientId) : null;
  if (!business) return null;
  const apps = scopedApps(business.access, await store.listAppsByClient(business.client.id));
  if (ticket.appId && !apps.some((a) => a.id === ticket.appId)) return null;
  return { ...base, clientId: business.client.id, appId: ticket.appId };
}
