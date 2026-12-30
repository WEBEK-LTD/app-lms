import type { DataStore } from "../../data/store";
import { YALLAPP_TENANT, type CommunityMember, type CommunityTenant } from "../types";

/**
 * 315 Who acts when a client runs its app's community from its dashboard, or
 * from Yallapp Business (CommunityRequest.tenantAdmin): the app itself, by
 * its own ID (the tenant), under its name. It isn't a member: no row is ever
 * kept for it, so it can't sign in and is in no list, search or count. What
 * is kept of it is its ID, on what it decided (the audit log's actor, who
 * handled a report…), which `managementName` gives its name back for.
 */
export const isManagement = (tenant: CommunityTenant, id: string): boolean => tenant !== YALLAPP_TENANT && id === tenant;

/** The app's name now; null when there's no such app (deleted), or for Yallapp Community. */
export async function managementName(platform: DataStore, tenant: CommunityTenant): Promise<string | null> {
  const app = tenant === YALLAPP_TENANT ? null : await platform.getAppById(tenant);
  return app ? app.appName?.trim() || "App" : null;
}

/** The app as the one who acts, for the length of one request; null as above. */
export async function managementMember(platform: DataStore, tenant: CommunityTenant, now: Date): Promise<CommunityMember | null> {
  const displayName = await managementName(platform, tenant);
  if (displayName === null) return null;
  return {
    id: tenant,
    email: null,
    emailVerified: false,
    passwordHash: null,
    displayName,
    username: "",
    bio: "",
    skills: [],
    avatarUrl: null,
    headline: "",
    links: [],
    language: "en",
    theme: "system",
    role: "member",
    status: "active",
    points: 0,
    approvedPosts: 0,
    yallappUserId: null,
    linkedAt: null,
    yallappLinkVia: null,
    linkSuggestionDismissedAt: null,
    sessionVersion: 0,
    createdAt: now,
    updatedAt: now,
    lastActiveAt: now,
  };
}
