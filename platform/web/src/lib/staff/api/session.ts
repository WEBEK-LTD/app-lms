import { isLang } from "@/i18n/config";
import { knownTranslator } from "@/i18n/dashboard";
import { adminRoleOf } from "../../admin/team";
import { ADMIN_PERMISSIONS, can } from "../../admin/permissions";
import { hasTwoStep } from "../../auth/two-step";
import { newId, safeEqual } from "../../crypto/tokens";
import type { User } from "../../data/types";
import { MAX_DEVICES, SIGN_IN_AGAIN, type DeviceInput } from "../../owner/auth";
import { bodyObject, invalid, notFound, OwnerError, rateLimited, type OwnerDeps, type OwnerRequest, type OwnerResult } from "../../owner/http";
import { acceptedLang, ownerLang } from "../../owner/lang";
import { hitRateLimit, RATE_LIMITS } from "../../rate-limit";
import { platformSetting } from "../../settings/platform";
import type { StaffStore } from "../store";
import { createStaffAccess, newStaffRefresh, readStaffAccess, staffRefreshHash } from "../tokens";
import { NO_PUSH_SETTINGS, STAFF_PUSH_KINDS, type StaffDevice, type StaffPushSettings } from "../types";
import { done, ok, type StaffContext } from "./http";
import { staffText } from "./messages";

/**
 * 301 The team's session in Yallapp Business. Who is on the team, their role
 * and the website's two-step rule are read on every request: someone taken
 * off the team, or whose two-step sign-in was turned off while the team must
 * have it, is out at the next one.
 */

const SEEN_EVERY_MS = 5 * 60_000;
const again = () => new OwnerError(401, "invalid_token", SIGN_IN_AGAIN);

export const TEAM_TWO_STEP = "Yallapp's team must use two-step sign-in. Turn it on at yallapp.com.tr, then sign in here.";

async function twoStepMissing(deps: OwnerDeps, userId: string): Promise<boolean> {
  return Boolean((await platformSetting(deps.store, "security"))?.value.requireTeamTwoStep) && !(await hasTwoStep(deps.store, userId));
}

function sessionJson(deps: OwnerDeps, device: Pick<StaffDevice, "id">, refresh: { token: string; expiresAt: Date }) {
  const access = createStaffAccess(device.id, deps.signingSecret, deps.now);
  return {
    token_type: "Bearer",
    access_token: access.token,
    access_expires_at: access.expiresAt.toISOString(),
    refresh_token: refresh.token,
    refresh_expires_at: refresh.expiresAt.toISOString(),
    device_id: device.id,
  };
}

/** The team part of `POST /auth/sign-in`, after the password and the code were right (lib/owner/auth.ts). */
export async function startStaffSession(deps: OwnerDeps, staff: StaffStore, req: OwnerRequest, user: User, input: DeviceInput) {
  if (await twoStepMissing(deps, user.id)) {
    // Said through the sign-in every account shares, so in their language already.
    const lang = ownerLang(user.language, acceptedLang(req.acceptLanguage));
    throw new OwnerError(403, "team_two_step_required", staffText(lang, TEAM_TWO_STEP) ?? TEAM_TWO_STEP);
  }
  for (const old of (await staff.listDevices(user.id)).slice(MAX_DEVICES - 1)) await staff.deleteDevice(user.id, old.id);
  const refresh = newStaffRefresh(deps.now);
  const device: StaffDevice = {
    id: newId(),
    userId: user.id,
    name: input.name,
    platform: input.platform,
    appVersion: input.appVersion,
    language: acceptedLang(req.acceptLanguage),
    refreshHash: refresh.hash,
    refreshExpiresAt: refresh.expiresAt,
    sessionVersion: user.sessionVersion,
    pushToken: null,
    pushProvider: "fcm",
    push: null,
    createdAt: deps.now,
    lastSeenAt: deps.now,
  };
  await staff.createDevice(device);
  return sessionJson(deps, device, refresh);
}

/** The person and role of a device that may still be used, or it's forgotten and they sign in again. */
async function standing(deps: OwnerDeps, staff: StaffStore, device: StaffDevice): Promise<{ user: User; role: NonNullable<Awaited<ReturnType<typeof adminRoleOf>>> }> {
  const user = await deps.store.getUserById(device.userId);
  const role = user ? await adminRoleOf(deps.store, user) : null;
  if (!user || !role || user.sessionVersion !== device.sessionVersion || device.refreshExpiresAt <= deps.now || (await twoStepMissing(deps, user.id))) {
    await staff.deleteDevice(device.userId, device.id);
    throw again();
  }
  return { user, role };
}

export async function refreshStaff(deps: OwnerDeps, staff: StaffStore, req: OwnerRequest): Promise<OwnerResult> {
  const limit = await hitRateLimit(deps.store, RATE_LIMITS.ownerRefreshIp, deps.ip, deps.now);
  if (!limit.allowed) throw rateLimited(limit.retryAfter);
  const hash = staffRefreshHash(bodyObject(req.body).refresh_token);
  const device = hash ? await staff.getDevice({ refreshHash: hash }) : null;
  if (!hash || !device || !safeEqual(device.refreshHash, hash)) throw again();
  await standing(deps, staff, device);
  const next = newStaffRefresh(deps.now);
  if (!(await staff.rotateRefresh(device.id, hash, { refreshHash: next.hash, refreshExpiresAt: next.expiresAt, lastSeenAt: deps.now }))) throw again();
  return ok(sessionJson(deps, device, next));
}

export async function authenticateStaff(deps: OwnerDeps, staff: StaffStore, req: OwnerRequest): Promise<StaffContext> {
  return contextOf(deps, staff, req, readStaffAccess(req.token, deps.signingSecret, deps.now));
}

/** The person signed in on a device (named by an access token, or by an attachment's link). */
export async function contextOf(deps: OwnerDeps, staff: StaffStore, req: OwnerRequest, deviceId: string | null): Promise<StaffContext> {
  const device = deviceId ? await staff.getDevice({ id: deviceId }) : null;
  if (!device) throw again();
  const { user, role } = await standing(deps, staff, device);
  const requested = acceptedLang(req.acceptLanguage);
  if (deps.now.getTime() - device.lastSeenAt.getTime() > SEEN_EVERY_MS || (requested && requested !== device.language)) {
    await staff.updateDevice(device.id, { lastSeenAt: deps.now, ...(requested ? { language: requested } : {}) });
  }
  const lang = ownerLang(user.language, requested, device.language);
  return {
    deps,
    staff,
    mail: { staff, key: deps.encryptionKey, now: () => new Date(Math.max(Date.now(), deps.now.getTime())), ...deps.mailServers },
    req,
    user,
    role,
    device,
    lang,
    k: translatorFor(lang),
  };
}

/** The API's texts in a language: the team's own first, then the ones the owners' API shares. */
export function translatorFor(lang: StaffContext["lang"]): (english: string) => string {
  const shared = knownTranslator(lang);
  return (english) => staffText(lang, english) ?? shared(english);
}

/* ------------------------------------------------------------ the person and their phones */

export async function getMe(ctx: StaffContext): Promise<OwnerResult> {
  return ok({
    user: { id: ctx.user.id, name: ctx.user.name, email: ctx.user.email, language: ctx.user.language ?? null },
    role: ctx.role,
    permissions: ADMIN_PERMISSIONS.filter((p) => can(ctx.role, p)),
    two_step: await hasTwoStep(ctx.deps.store, ctx.user.id),
    website: `${ctx.deps.baseUrl}/admin`,
  });
}

/** Their own language, the dashboard's too when they have one (`users.language`). */
export async function setLanguage(ctx: StaffContext): Promise<OwnerResult> {
  const language = bodyObject(ctx.req.body).language;
  if (language !== null && !isLang(language)) throw invalid({ language: "Choose English, Arabic or Turkish." });
  await ctx.deps.store.updateUser(ctx.user.id, { language: language as string | null }, ctx.deps.now);
  return getMe({ ...ctx, user: { ...ctx.user, language: language as string | null } });
}

export async function signOut(ctx: StaffContext): Promise<OwnerResult> {
  await ctx.staff.deleteDevice(ctx.user.id, ctx.device.id);
  return done;
}

export async function listDevices(ctx: StaffContext): Promise<OwnerResult> {
  const items = (await ctx.staff.listDevices(ctx.user.id)).map((d) => ({
    id: d.id,
    name: d.name,
    platform: d.platform,
    app_version: d.appVersion,
    created_at: d.createdAt.toISOString(),
    last_seen_at: d.lastSeenAt.toISOString(),
    current: d.id === ctx.device.id,
    push: Boolean(d.pushToken),
  }));
  return ok({ items });
}

export async function signOutDevice(ctx: StaffContext, params: Record<string, string>): Promise<OwnerResult> {
  if (!(await ctx.staff.deleteDevice(ctx.user.id, params.device_id!))) throw notFound();
  return done;
}

export async function setPushToken(ctx: StaffContext): Promise<OwnerResult> {
  const body = bodyObject(ctx.req.body);
  const token = typeof body.token === "string" ? body.token.trim() : "";
  const provider = body.provider ?? "fcm";
  if (!token || token.length > 512 || /\s/.test(token)) throw invalid({ token: "Send the phone's push token." });
  if (provider !== "fcm" && provider !== "hms") throw invalid({ provider: "The request isn't valid." });
  // The phone is this person's now: nobody else's news goes to it. Their own app's (as an owner) still does.
  await ctx.staff.clearPushToken(token, ctx.user.id);
  const own = (await ctx.deps.store.listOwnerDevices(ctx.user.id)).find((d) => d.pushToken === token);
  await ctx.deps.store.clearOwnerPushToken(token, own?.id ?? null);
  for (const d of await ctx.staff.listDevices(ctx.user.id)) if (d.id !== ctx.device.id && d.pushToken === token) await ctx.staff.updateDevice(d.id, { pushToken: null });
  await ctx.staff.updateDevice(ctx.device.id, { pushToken: token, pushProvider: provider });
  return done;
}

export async function deletePushToken(ctx: StaffContext): Promise<OwnerResult> {
  await ctx.staff.updateDevice(ctx.device.id, { pushToken: null });
  return done;
}

const pushJson = (saved: StaffPushSettings | null) => {
  const s = saved ?? NO_PUSH_SETTINGS;
  return { kinds: Object.fromEntries(STAFF_PUSH_KINDS.map((k) => [k, s.kinds[k] !== false])), muted_mailboxes: s.muted, quiet: s.quiet, time_zone: s.timeZone };
};

export async function getPushSettings(ctx: StaffContext): Promise<OwnerResult> {
  return ok(pushJson(ctx.device.push));
}

const CLOCK = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Only the fields sent change. */
export async function setPushSettings(ctx: StaffContext): Promise<OwnerResult> {
  const body = bodyObject(ctx.req.body);
  const next: StaffPushSettings = { ...NO_PUSH_SETTINGS, ...ctx.device.push, kinds: { ...ctx.device.push?.kinds } };
  for (const [kind, on] of Object.entries(bodyObject(body.kinds))) {
    if (!(STAFF_PUSH_KINDS as readonly string[]).includes(kind) || typeof on !== "boolean") throw invalid({ kinds: "Send true or false for each kind of notification." });
    next.kinds[kind as keyof StaffPushSettings["kinds"]] = on;
  }
  if (body.muted_mailboxes !== undefined) {
    if (!Array.isArray(body.muted_mailboxes) || body.muted_mailboxes.length > 200 || body.muted_mailboxes.some((id) => typeof id !== "string" || id.length > 36)) throw invalid({ muted_mailboxes: "The request isn't valid." });
    next.muted = body.muted_mailboxes as string[];
  }
  if (body.quiet !== undefined) {
    const quiet = body.quiet as { from?: unknown; to?: unknown } | null;
    if (quiet !== null && (typeof quiet !== "object" || typeof quiet.from !== "string" || typeof quiet.to !== "string" || !CLOCK.test(quiet.from) || !CLOCK.test(quiet.to))) throw invalid({ quiet: "Enter the times like 22:00 and 08:00." });
    next.quiet = quiet ? { from: quiet.from as string, to: quiet.to as string } : null;
  }
  if (body.time_zone !== undefined) {
    try {
      new Intl.DateTimeFormat("en", { timeZone: String(body.time_zone) });
      next.timeZone = String(body.time_zone).slice(0, 64);
    } catch {
      throw invalid({ time_zone: "The request isn't valid." });
    }
  }
  await ctx.staff.updateDevice(ctx.device.id, { push: next });
  return ok(pushJson(next));
}
