import "server-only";
import { planlessPath } from "../yalla/paths";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getStore } from "../data";
import type { App, Client, License, User } from "../data/types";
import { secureCookies, sessionSecret, superAdminEmails } from "../env";
import { getStaffStore } from "../staff/store/server";
import { can, type AdminPermission, type AdminRole } from "../admin/permissions";
import { adminRoleOf } from "../admin/team";
import { ipFromHeaders } from "../http";
import { appState, clientAccountState, type AccountState } from "../license/status";
import { businessesOf, businessName } from "../team/service";
import { actingNow } from "./acting";
import { agencyBusinessFor, agencyRunBy } from "../agencies/access";
import { OWNER_ACCESS, scopedApps, teamCan, type TeamAccess, type TeamPermission, type TeamRole } from "../team/permissions";
import { randomToken, sha256Hex } from "../crypto/tokens";
import { phoneUser } from "../in-app/open";
import { recordStaffAction } from "../admin/staff-trail";
import { safeNext } from "../apps/move-link";
import { platformSetting } from "../settings/platform";
import { PHONE_SESSION_TTL_SECONDS, SESSION_TTL_SECONDS, TWO_STEP_TTL_SECONDS, sealSession, sealTwoStep, unsealSession, unsealTwoStep, type SessionPhone, type TwoStepClaims } from "./session-token";
import { SIGNED_IN_COOKIE } from "./signed-in-cookie";
import { hasTwoStep } from "./two-step";

export const SESSION_COOKIE = "yallapp_session";
/** The client a super admin is managing from their dashboard. Only read for super admins. */
export const MANAGE_COOKIE = "yallapp_manage";
const MANAGE_TTL_SECONDS = 8 * 60 * 60;
/** The app the dashboard works on, chosen with the app switcher. Only used when it is one of the client's own apps. */
export const APP_COOKIE = "yallapp_app";
const APP_TTL_SECONDS = 365 * 24 * 60 * 60;
/** 60 The business a team member works on, when they're on more than one (their own client or a team they joined). */
export const BUSINESS_COOKIE = "yallapp_business";

/** 70 The step between the password and the authenticator code (lib/auth/session-token.ts › TwoStepClaims). */
export const TWO_STEP_COOKIE = "yallapp_two_step";

/**
 * Signs the person in on this browser: 70 a new session saved on the server
 * (the SHA-256 of its random ID) and sealed in the cookie. Only after every
 * step: the password, and the authenticator code when they have one
 * (lib/auth/sign-in.ts › afterPassword is the way in).
 */
export async function startSession(user: Pick<User, "id" | "sessionVersion">, now: Date = new Date(), phone?: SessionPhone): Promise<void> {
  const sessionId = randomToken(32);
  const store = await getStore();
  // 315 Inside Yallapp Business: shorter, and only while the phone is signed in.
  const seconds = phone ? PHONE_SESSION_TTL_SECONDS : SESSION_TTL_SECONDS;
  await store.createUserSession({ idHash: sha256Hex(sessionId), userId: user.id, createdAt: now, expiresAt: new Date(now.getTime() + seconds * 1000) });
  const token = await sealSession({ userId: user.id, sessionVersion: user.sessionVersion, sessionId, ...(phone ? { phone } : {}) }, sessionSecret(), now);
  const jar = await cookies();
  jar.delete(TWO_STEP_COOKIE);
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: secureCookies(),
    sameSite: "lax",
    path: "/",
    maxAge: seconds,
  });
  // The public pages read this one to show "Dashboard" (lib/auth/signed-in-cookie.ts).
  jar.set(SIGNED_IN_COOKIE, "1", { httpOnly: false, secure: secureCookies(), sameSite: "lax", path: "/", maxAge: seconds });
}

/** Signs out of this browser: 70 the session's row is deleted, so a copy of the cookie stops working too. */
export async function endSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  const claims = token ? await unsealSession(token, sessionSecret()) : null;
  if (claims) await (await getStore()).deleteUserSession(sha256Hex(claims.sessionId));
  jar.delete(SESSION_COOKIE);
  jar.delete(TWO_STEP_COOKIE);
  jar.delete(SIGNED_IN_COOKIE);
  jar.delete(MANAGE_COOKIE);
  jar.delete(APP_COOKIE);
  jar.delete(BUSINESS_COOKIE);
}

/** 60 Makes `clientId` the business the dashboard works on (on its first app). Callers check the person works on it. */
export async function chooseBusiness(clientId: string): Promise<void> {
  const jar = await cookies();
  jar.set(BUSINESS_COOKIE, clientId, { httpOnly: true, secure: secureCookies(), sameSite: "lax", path: "/", maxAge: APP_TTL_SECONDS });
  jar.delete(APP_COOKIE);
}

/**
 * Makes `appId` the app the dashboard works on. Callers check that it is one
 * of the client's apps; getClientContext checks again on every request.
 */
export async function chooseApp(appId: string | null): Promise<void> {
  const jar = await cookies();
  if (!appId) {
    jar.delete(APP_COOKIE);
    return;
  }
  jar.set(APP_COOKIE, appId, {
    httpOnly: true,
    secure: secureCookies(),
    sameSite: "lax",
    path: "/",
    maxAge: APP_TTL_SECONDS,
  });
}

/**
 * A super admin opens a client's dashboard and changes it as the client
 * would: on `appId` when given, else on the client's first app.
 */
export async function startManaging(clientId: string, appId: string | null = null): Promise<void> {
  const jar = await cookies();
  jar.set(MANAGE_COOKIE, clientId, {
    httpOnly: true,
    secure: secureCookies(),
    sameSite: "lax",
    path: "/",
    maxAge: MANAGE_TTL_SECONDS,
  });
  if (appId) {
    jar.set(APP_COOKIE, appId, { httpOnly: true, secure: secureCookies(), sameSite: "lax", path: "/", maxAge: MANAGE_TTL_SECONDS });
  } else {
    jar.delete(APP_COOKIE);
  }
}

export async function stopManaging(): Promise<void> {
  const jar = await cookies();
  jar.delete(MANAGE_COOKIE);
  jar.delete(APP_COOKIE);
}

/** In SUPER_ADMIN_EMAILS: always an owner. The rest of the team has a role in the database (getAdminRole). */
export function isSuperAdmin(user: Pick<User, "email">): boolean {
  return superAdminEmails().includes(user.email.toLowerCase());
}

/**
 * The signed-in user, or null. Cached for the duration of one request. 70
 * The session must still be on the server (signing out deletes it) and the
 * user's session version unchanged (a password change, being removed from a
 * team, "Sign out of all devices").
 */
export async function getCurrentUser(): Promise<User | null> {
  // 315 A phone of Yallapp Business: the person its token signed in (lib/auth/acting.ts).
  const acting = actingNow();
  if (acting) return acting.kind === "admin" ? acting.user : actorOf(acting.context);
  return currentUserOfCookies();
}

const sessionClaims = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return token ? unsealSession(token, sessionSecret()) : null;
});

/** 315 The phone of Yallapp Business whose own browser this is, or null: its pages go without the site's menu, and nothing is bought there. */
export async function sessionPhone(): Promise<SessionPhone | null> {
  return actingNow() ? null : ((await sessionClaims())?.phone ?? null);
}

const currentUserOfCookies = cache(async (): Promise<User | null> => {
  const claims = await sessionClaims();
  if (!claims) return null;
  const store = await getStore();
  const [session, user] = await Promise.all([store.getUserSession(sha256Hex(claims.sessionId)), store.getUserById(claims.userId)]);
  if (!session || session.userId !== claims.userId || session.expiresAt.getTime() <= Date.now()) return null;
  if (!user || user.sessionVersion !== claims.sessionVersion) return null;
  // 315 The phone signed out, or was signed out from elsewhere: so is its browser.
  if (claims.phone && (await phoneUser(store, await getStaffStore(), claims.phone.side, claims.phone.id, new Date()))?.id !== user.id) return null;
  return user;
});

/**
 * 70 Signs the person out everywhere: every website session (this one too)
 * and every phone in Yallapp Business. The session version goes up, as with
 * a password change.
 */
export async function signOutEverywhere(user: Pick<User, "id" | "sessionVersion">, now: Date = new Date()): Promise<void> {
  const store = await getStore();
  await store.updateUser(user.id, { sessionVersion: user.sessionVersion + 1 }, now);
  await store.deleteUserSessions(user.id);
  await store.deleteOwnerDevices(user.id);
  // 301 And the team's phones.
  await (await getStaffStore()).deleteDevices(user.id);
}

/** 70 Remembers, for 10 minutes, someone who gave the right password and still owes their authenticator code. */
export async function startTwoStep(claims: TwoStepClaims, now: Date = new Date()): Promise<void> {
  const jar = await cookies();
  jar.set(TWO_STEP_COOKIE, await sealTwoStep(claims, sessionSecret(), now), {
    httpOnly: true,
    secure: secureCookies(),
    sameSite: "lax",
    path: "/",
    maxAge: TWO_STEP_TTL_SECONDS,
  });
}

/** 70 Who owes their authenticator code on this browser (their password was right less than 10 minutes ago), or null. */
export async function pendingTwoStep(): Promise<{ user: User; next: string | null } | null> {
  const token = (await cookies()).get(TWO_STEP_COOKIE)?.value;
  const claims = token ? await unsealTwoStep(token, sessionSecret()) : null;
  if (!claims) return null;
  const user = await (await getStore()).getUserById(claims.userId);
  if (!user || user.sessionVersion !== claims.sessionVersion) return null;
  return { user, next: claims.next };
}

/** 70 Whether the admin team must use two-step sign-in (Admin › Team; the platform setting `security`). */
export async function teamTwoStepRequired(): Promise<boolean> {
  return Boolean((await platformSetting(await getStore(), "security"))?.value.requireTeamTwoStep);
}

/** 70 The signed-in person's two-step sign-in is on. Cached for one request. */
export async function currentHasTwoStep(): Promise<boolean> {
  if (!actingNow()) return hasTwoStepByCookies();
  const user = await getCurrentUser();
  return user ? hasTwoStep(await getStore(), user.id) : false;
}

const hasTwoStepByCookies = cache(async (): Promise<boolean> => {
  const user = await getCurrentUser();
  return user ? hasTwoStep(await getStore(), user.id) : false;
});

/** The signed-in user's role in the admin, or null when they aren't on the team. Cached for one request. */
export async function getAdminRole(): Promise<AdminRole | null> {
  const acting = actingNow();
  if (acting) return acting.kind === "admin" ? acting.role : null;
  return adminRoleByCookies();
}

const adminRoleByCookies = cache(async (): Promise<AdminRole | null> => {
  const user = await getCurrentUser();
  // 315 A phone on its own business's side isn't the team's, whoever holds it.
  if ((await sessionPhone())?.side === "owner") return null;
  return user ? adminRoleOf(await getStore(), user) : null;
});

export interface ClientContext {
  /** The client's own user, also when a super admin or a team member is working on the client. */
  user: User;
  /** The super admin managing this client's dashboard, or null for the client themselves. */
  staff: User | null;
  /** 60 The signed-in team member (Manager or Staff) working on this client, or null for the owner and our team. */
  member: User | null;
  /** 60 What the signed-in person may do here (lib/team/permissions.ts): the owner's, a member's role, areas and apps. */
  access: TeamAccess;
  /** 60 Every business the signed-in person works on (their own and the teams they joined); empty for our team. */
  businesses: BusinessChoice[];
  /** 92 The agency the signed-in person opened this client's account as, from its panel; null otherwise. */
  agency: { id: string; name: string } | null;
  client: Client;
  /** Every app of the account the person works on, oldest first: the app switcher's list. */
  apps: App[];
  /** The app the dashboard works on (the switcher's choice, else the first); null before the account's first app. */
  app: App | null;
  /** The current app's license (before the first app: the one given for it, if any). */
  license: License | null;
  /** The current app's state: pending until that app is activated. */
  state: AccountState;
  /** The whole account's state: active when at least one app has an active license. */
  account: AccountState;
  /** Every license of the account's apps. */
  licenses: License[];
}

/**
 * 231 The client's account our team member is working in from the admin
 * ("Open their dashboard"), or null. The browser's session stays the team
 * member's own: pages outside the dashboard (yallapp.com.tr/link-community)
 * act as them, so they name both accounts and refuse what would act on the
 * wrong one.
 */
export async function getManagedAccount(): Promise<{ client: Client; owner: User } | null> {
  return actingNow() ? null : managedAccountByCookies();
}

const managedAccountByCookies = cache(async (): Promise<{ client: Client; owner: User } | null> => {
  if (!(await getCurrentUser()) || !(await getAdminRole())) return null;
  const managed = (await cookies()).get(MANAGE_COOKIE)?.value;
  if (!managed || !/^[0-9a-f-]{36}$/i.test(managed)) return null;
  const store = await getStore();
  const client = await store.getClientById(managed);
  const owner = client ? await store.getUserById(client.userId) : null;
  return client && owner ? { client, owner } : null;
});

/** 60 A business in the switcher. */
export interface BusinessChoice {
  clientId: string;
  name: string;
  role: TeamRole;
  current: boolean;
}

export async function getClientContext(): Promise<ClientContext | null> {
  const acting = actingNow();
  if (acting) return acting.kind === "client" ? acting.context : null;
  return clientContextByCookies();
}

const clientContextByCookies = cache(async (): Promise<ClientContext | null> => {
  const current = await getCurrentUser();
  if (!current) return null;
  const store = await getStore();
  let user = current;
  let staff: User | null = null;
  let member: User | null = null;
  let access: TeamAccess = OWNER_ACCESS;
  let businesses: BusinessChoice[] = [];
  let agency: ClientContext["agency"] = null;
  let client: Client | null;
  const role = await getAdminRole();
  const jar = await cookies();
  if (role) {
    // The team opens a client's dashboard to change their app; viewers only look from the admin.
    if (!can(role, "clients.edit")) return null;
    // 70 When the team must use two-step sign-in, nobody on it opens a client's dashboard without it (the admin sends them to set it up).
    if ((await teamTwoStepRequired()) && !(await currentHasTwoStep())) return null;
    const managed = jar.get(MANAGE_COOKIE)?.value;
    client = managed && /^[0-9a-f-]{36}$/i.test(managed) ? await store.getClientById(managed) : null;
    const owner = client ? await store.getUserById(client.userId) : null;
    if (!client || !owner) return null;
    user = owner;
    staff = current;
  } else {
    // 60 Their own client and the teams they joined: the one they chose, else the first that is active, else the first.
    const all = await businessesOf(store, current);
    const chosen = jar.get(BUSINESS_COOKIE)?.value;
    // 92 Or a client of the agency they run, opened from the agency's panel.
    const opened = chosen && !all.some((b) => b.client.id === chosen) ? await agencyBusinessFor(store, current, chosen) : null;
    if (!all.length && !opened) return null;
    const business = opened ?? all.find((b) => b.client.id === chosen) ?? all.find((b) => b.client.status === "active") ?? all[0]!;
    client = business.client;
    user = business.owner;
    member = business.member || opened ? current : null;
    access = business.access;
    agency = opened ? { id: opened.agency.id, name: opened.agency.name } : null;
    if (all.length > 1 || opened) {
      const listed = opened ? [...all, opened] : all;
      const appsOf = await Promise.all(listed.map((b) => store.listAppsByClient(b.client.id)));
      businesses = listed.map((b, i) => ({ clientId: b.client.id, name: businessName(b.owner, scopedApps(b.access, appsOf[i]!)), role: b.access.role, current: b === business }));
    }
  }
  const [allApps, licenses] = await Promise.all([store.listAppsByClient(client.id), store.listLicensesByClient(client.id)]);
  // 60 A member limited to some apps sees only those.
  const apps = scopedApps(access, allApps);
  // The switcher's choice, only when it is one of this client's apps; else their first app.
  const chosen = jar.get(APP_COOKIE)?.value;
  // 132.112 An app that moved away (kept to read) is never the one chosen for them.
  const app = apps.find((a) => a.id === chosen) ?? apps.find((a) => !a.movedAt) ?? apps[0] ?? null;
  const license = licenses.find((l) => l.appId === (app?.id ?? null)) ?? null;
  const now = new Date();
  return {
    user,
    staff,
    member,
    access,
    businesses,
    agency,
    client,
    apps,
    app,
    license,
    state: appState(client, license, now),
    account: clientAccountState(client, licenses, now),
    licenses,
  };
});

/** 60 Who is doing something on the dashboard: our team member managing it, the team member, else the owner. */
export function actorOf(context: Pick<ClientContext, "user" | "staff" | "member">): User {
  return context.staff ?? context.member ?? context.user;
}

/** 60 Whether the signed-in person may do `permission` on the current app (for showing or hiding controls). */
export function contextCan(context: Pick<ClientContext, "access" | "app">, permission: TeamPermission): boolean {
  return teamCan(context.access, permission, context.app?.id ?? null);
}

/**
 * Who may use the dashboard: active clients, and our team for any client
 * (so an app can be set up before activation or while suspended).
 */
export function mayUseDashboard(context: ClientContext): boolean {
  return context.client.status === "active" || context.staff !== null;
}

/**
 * 238 An account without a plan (pending, never suspended) that buys Yalla
 * LMS & theme opens exactly these dashboard pages: Dashboard › Yalla LMS &
 * theme and its receipts. The path is the proxy's own `x-yallapp-path`
 * (a visitor's header of that name never gets through).
 */
export function planlessMayOpen(context: Pick<ClientContext, "client">, path: string | null | undefined): boolean {
  return context.client.status === "pending" && planlessPath(path);
}

/**
 * 60 For server actions: the client context when the signed-in person may do
 * `permission` on the current app; null when nobody is signed in to a
 * client (the action's own redirect follows); a team member without it goes
 * to the overview, which says so. Every client action asks this.
 *
 * 132.110 Our team working in a client's account (`staff`) gets the client's
 * own context, so every action works as it does for the client; each one is
 * written to the audit log with the team member's name (recordStaffAction),
 * unless the action logged its own change. An app that moved to another
 * account (132.112) stays to read: only switching away from it is allowed.
 */
export async function clientFor(permission: TeamPermission | readonly TeamPermission[]): Promise<ClientContext | null> {
  const context = await getClientContext();
  if (!context) {
    // 132.110 Our team outside a client's account: the admin says why, never a silent bounce.
    if (await getAdminRole()) redirect(await teamOutsideClientPath());
    return null;
  }
  // A list: any one of them (the Media picker serves the catalog's and the pages' forms too).
  const wanted = typeof permission === "string" ? [permission] : permission;
  if (!wanted.some((p) => contextCan(context, p))) redirect(`/dashboard?denied=${wanted[0]}`);
  // Switching to another app and adding one stay open; nothing in the moved app changes.
  if (context.app?.movedAt && !wanted.includes("dashboard") && !wanted.includes("apps")) redirect(`${context.app.section === "studio" ? "/studio/project" : "/dashboard"}?archived=1`);
  if (context.staff) recordStaffAction(context, wanted[0]!);
  return context;
}

/** 132.110 Why our team can't pay by card in a client's account (i18n/dashboard/working.ts known.teamCantPay translates it). */
export const TEAM_CANT_PAY =
  "Our team can't pay by card from a client's account: the payment would be made in the client's name and on their card. Activate or extend the plan in Admin › Clients, or record the client's bank transfer there.";

/**
 * 132.110 Where our team goes when a client page or action needs a client's
 * account and they aren't working in one: the admin's page that says why
 * (their role can't change clients' apps, two-step sign-in first, or the
 * 8 hours ended or they went back to the admin).
 */
export async function teamOutsideClientPath(): Promise<string> {
  const role = await getAdminRole();
  if (!can(role, "clients.edit")) return "/admin?denied=clients.edit";
  if ((await teamTwoStepRequired()) && !(await currentHasTwoStep())) return "/admin/account?required=1";
  return "/admin/clients?working=ended";
}

/** Where a signed-in user belongs. */
export async function homeFor(user: User): Promise<string> {
  const store = await getStore();
  if ((await sessionPhone())?.side !== "owner" && (await adminRoleOf(store, user))) return "/admin";
  // 92.3 Someone who runs an agency starts on the agency's own dashboard.
  if (await agencyRunBy(store, user)) return "/agency";
  // 60 Their own client and the teams they joined: someone on several picks one first.
  const businesses = await businessesOf(store, user);
  if (businesses.length > 1) return "/dashboard/businesses";
  // 238 An account without a plan that bought Yalla LMS & theme goes to them.
  if (businesses[0]?.client.status === "pending" && (await store.getYallaCodeOfClient(businesses[0].client.id))) return "/dashboard/yalla";
  if (!businesses[0] || businesses[0].client.status !== "active") return "/pending";
  return "/dashboard";
}

/**
 * 62 Where someone without a valid session goes to sign in: through
 * /api/session/ended when their browser still has the session's cookies (the
 * session ended on the server), which clears them so the public pages stop
 * saying "Dashboard"; else straight to the sign-in page.
 */
export async function signInPath(): Promise<string> {
  const jar = await cookies();
  return jar.has(SESSION_COOKIE) || jar.has(SIGNED_IN_COOKIE) ? "/api/session/ended" : "/sign-in";
}

/**
 * For dashboard pages: active (or expired, read-only) clients only, and 60
 * only for whoever may open the page (`permission`, lib/team/permissions.ts
 * DASHBOARD_PATHS); others go to the overview, which says why.
 */
export async function requireClient(permission: TeamPermission = "dashboard"): Promise<ClientContext> {
  const context = await getClientContext();
  if (!context) {
    const user = await getCurrentUser();
    // 132.110 Our team outside a client's account: the admin says why.
    if (user && (await getAdminRole())) redirect(await teamOutsideClientPath());
    // 132.113 A move's page opened from its email: back to it once signed in.
    const asked = safeNext((await headers()).get("x-yallapp-path"));
    if (!user && asked) redirect(`/api/app-moves/sign-in?to=${encodeURIComponent(asked)}`);
    redirect(user ? "/sign-in" : await signInPath());
  }
  if (!mayUseDashboard(context) && !planlessMayOpen(context, (await headers()).get("x-yallapp-path"))) redirect("/pending");
  if (!contextCan(context, permission)) redirect(`/dashboard?denied=${permission}`);
  return context;
}

/** A team member in the admin, with their role. */
export interface AdminUser extends User {
  adminRole: AdminRole;
}

/**
 * For every admin page and admin server action: the signed-in team member
 * whose role allows `permission` (lib/admin/permissions.ts). Others go to
 * sign in, to their own home, or to the admin overview with a notice.
 */
export async function requireAdmin(permission: AdminPermission = "view", options: { twoStepSetup?: boolean } = {}): Promise<AdminUser> {
  const user = await getCurrentUser();
  if (!user) redirect(await signInPath());
  const role = await getAdminRole();
  if (!role) redirect(await homeFor(user));
  // 70 When the team must use two-step sign-in, someone without it sets it up before anything else.
  if (!options.twoStepSetup && (await teamTwoStepRequired()) && !(await currentHasTwoStep())) redirect("/admin/account?required=1");
  if (!can(role, permission)) redirect(`/admin?denied=${permission}`);
  return { ...user, adminRole: role };
}

/** Whether the signed-in team member may do something: for showing or hiding controls. */
export async function adminCan(permission: AdminPermission): Promise<boolean> {
  return can(await getAdminRole(), permission);
}

/** Client IP of the current request. */
export async function requestIp(): Promise<string> {
  return ipFromHeaders(await headers());
}
