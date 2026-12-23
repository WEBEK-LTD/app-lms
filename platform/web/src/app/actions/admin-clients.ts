"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { recordAudit } from "@/lib/admin/audit";
import { APP_SWITCHES, appSwitches, storedSwitches, SWITCH_INFO } from "@/lib/app/switches";
import { applyTravelTabs } from "@/lib/travel/layout";
import { travelMode, travelSettingsOf } from "@/lib/travel/settings";
import { FLIGHT_SOURCES, HOTEL_SOURCES } from "@/lib/travel/sources";
import { refreshSitesSoon } from "@/lib/license/refresh-soon";
import { revealLicenseKey } from "@/lib/admin/clients";
import { checkConnection, type ConnectionStatus } from "@/lib/admin/connection";
import { findRestBase } from "@/lib/app/api-check";
import type { AdminPermission } from "@/lib/admin/permissions";
import { activationEmail, appLabel, usesPlugin } from "@/lib/app/label";
import { queueBuild } from "@/lib/app/setup";
import { assetUrl } from "@/lib/assets";
import { createPasswordReset } from "@/lib/auth/reset";
import { requireAdmin } from "@/lib/auth/session";
import { startPipeline } from "@/lib/builds/dispatch";
import { getStore } from "@/lib/data";
import { appUrl, encryptionKey } from "@/lib/env";
import type { FormState } from "@/lib/forms";
import { announce, NOTIFICATION_BODY_MAX, NOTIFICATION_TITLE_MAX, serviceAccountOf } from "@/lib/hosted/notify";
import { emailLangOf, sendTemplate } from "@/lib/email/send";
import { localePath } from "@/i18n/paths";
import { hitRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { newId } from "@/lib/crypto/tokens";
import { packRenewsWithPlan } from "@/lib/billing/subscriptions";
import { effectivePlans } from "@/lib/entitlements";
import { packOffers } from "@/lib/media/packs";
import { resolveStorageNotices } from "@/lib/media/usage";
import { platformSetting } from "@/lib/settings/platform";
import { getPlans } from "@/lib/settings/platform";
import { featureOn, getSwitches } from "@/lib/switches";
import { formatDate, formatDateTime } from "@/components/ui";
import { DEFAULT_HOSTED_SETTINGS } from "@/lib/data/types";
import { reviewSignInKind } from "@/lib/publishing/review-account";
import { chosenReviewMode, PLATFORM_LABEL, REVIEW_MODE_CHOICE_LABEL, REVIEW_MODE_CHOICES, REVIEW_PLATFORMS, reviewModeAllowed, type ReviewModeChoice } from "@/lib/publishing/review-mode";

/**
 * Actions on a client's page in the admin (roadmap 11.2), each limited by
 * the team member's role and written to the audit log.
 */

const ID = /^[0-9a-f-]{36}$/i;

/**
 * The client of the form, and the app it acts on: the form's `appId` (one of
 * the client's apps), or their only app. `app` is null when it isn't one of
 * theirs, or they have several and none was named. `license` is that app's.
 */
async function clientFrom(formData: FormData, permission: AdminPermission) {
  const admin = await requireAdmin(permission);
  const clientId = String(formData.get("clientId") ?? "");
  const store = await getStore();
  const client = ID.test(clientId) ? await store.getClientById(clientId) : null;
  if (!client) redirect("/admin/clients");
  const [user, apps] = await Promise.all([store.getUserById(client.userId), store.listAppsByClient(client.id)]);
  const appId = String(formData.get("appId") ?? "");
  const app = appId ? (apps.find((a) => a.id === appId) ?? null) : apps.length === 1 ? apps[0]! : null;
  // Before the account's first app, the license given for it (app ID null).
  const license = app || (!appId && apps.length === 0) ? await store.getLicenseForApp(client.id, app?.id ?? null) : null;
  return { admin, store, client, user, app, apps, license };
}

/** " (App name)" in audit summaries of an account with several apps. */
const onApp = (app: { appName: string | null } | null, apps: unknown[]) => (app && apps.length > 1 ? ` (${appLabel(app)})` : "");

/**
 * Back to the client's page, or to the app's own page (Admin › Clients ›
 * a client › an app) when the form came from it (`from=app` with its `appId`).
 */
const back = (clientId: string, formData: FormData, query: string): never => {
  revalidatePath(`/admin/clients/${clientId}`);
  const appId = String(formData.get("appId") ?? "");
  if (formData.get("from") === "app" && ID.test(appId)) {
    revalidatePath(`/admin/clients/${clientId}/apps/${appId}`);
    redirect(`/admin/clients/${clientId}/apps/${appId}?${query}`);
  }
  redirect(`/admin/clients/${clientId}?${query}`);
};

/** Queues a build again with the same version, like the client's own "Start build". */
export async function rerunBuildAction(formData: FormData): Promise<void> {
  const { admin, store, client, user } = await clientFrom(formData, "builds.manage");
  const build = await store.getBuild(String(formData.get("buildId") ?? ""));
  // The build's own app, on that app's own plan.
  const app = build && build.clientId === client.id ? await store.getAppById(build.appId) : null;
  if (!app || !build) back(client.id, formData, "done=rerun-failed");
  const license = await store.getLicenseForApp(client.id, app!.id);
  const result = await queueBuild(store, { client, app: app!, license, versionName: build!.versionName }, new Date(), assetUrl);
  if (!result.ok) back(client.id, formData, `rerun=${result.reason}`);
  if (result.ok) {
    await startPipeline();
    await recordAudit({
      actor: admin,
      action: "build.rerun",
      target: { type: "build", id: result.build.id },
      clientId: client.id,
      summary: `Ran ${user?.name ?? "the client"}'s build #${build!.number} (${build!.versionName}) again as #${result.build.number} (${appLabel(app)})`,
    });
  }
  back(client.id, formData, "done=rerun");
}

/** Signs an app customer out of every device. */
export async function signOutAppUserAction(formData: FormData): Promise<void> {
  const { admin, store, client, app, apps } = await clientFrom(formData, "clients.edit");
  const userId = Number(formData.get("userId"));
  const customer = app && Number.isSafeInteger(userId) ? await store.getHostedUser(app.id, userId) : null;
  if (!app || !customer) back(client.id, formData, "");
  const devices = await store.listHostedDevices(app!.id, customer!.id);
  for (const device of devices) await store.deleteHostedDevice(app!.id, device.id);
  await recordAudit({
    actor: admin,
    action: "client.app_users",
    target: { type: "app", id: app!.id },
    clientId: client.id,
    summary: `Signed app user #${customer!.id} out of ${devices.length} ${devices.length === 1 ? "device" : "devices"}${onApp(app, apps)}`,
  });
  back(client.id, formData, "done=signed-out#app-users");
}

/** Deletes an app customer with their devices, sign-ins and notifications. */
export async function deleteAppUserAction(formData: FormData): Promise<void> {
  const { admin, store, client, app, apps } = await clientFrom(formData, "clients.edit");
  const userId = Number(formData.get("userId"));
  const customer = app && Number.isSafeInteger(userId) ? await store.getHostedUser(app.id, userId) : null;
  if (!app || !customer) back(client.id, formData, "");
  await store.deleteHostedUser(app!.id, customer!.id);
  await recordAudit({
    actor: admin,
    action: "client.app_users",
    target: { type: "app", id: app!.id },
    clientId: client.id,
    summary: `Deleted app user #${customer!.id} (${customer!.name})${onApp(app, apps)}`,
    before: { id: customer!.id, name: customer!.name, createdAt: customer!.createdAt },
  });
  back(client.id, formData, "done=user-deleted#app-users");
}

/** A notification to everyone using the app, like the client sends from their dashboard. */
export async function sendClientNotificationAction(_: FormState, formData: FormData): Promise<FormState> {
  const { admin, store, client, app, apps, license } = await clientFrom(formData, "clients.edit");
  if (!app || app.backend !== "hosted") return { message: "Notifications are sent to apps on the hosted API." };
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const values = { title, body };
  const errors: Record<string, string> = {};
  if (!title) errors.title = "Enter a title.";
  else if (title.length > NOTIFICATION_TITLE_MAX) errors.title = `Keep the title to ${NOTIFICATION_TITLE_MAX} characters.`;
  if (!body) errors.body = "Enter a message.";
  else if (body.length > NOTIFICATION_BODY_MAX) errors.body = `Keep the message to ${NOTIFICATION_BODY_MAX} characters.`;
  if (Object.keys(errors).length) return { errors, values };
  const now = new Date();
  const limit = await hitRateLimit(store, RATE_LIMITS.hostedNotify, app.id, now);
  if (!limit.allowed) return { message: "This app sent many notifications in a short time. Try again in an hour.", values };
  const push = featureOn(await getSwitches(store), "push", license?.plan ?? null);
  const result = await announce({ store, app, title, body, account: push ? serviceAccountOf(app, encryptionKey()) : null, now });
  await recordAudit({
    actor: admin,
    action: "client.notification",
    target: { type: "app", id: app.id },
    clientId: client.id,
    summary: `Sent "${title}" to the app's users${onApp(app, apps)}`,
    after: { title, body, pushed: result.pushed },
  });
  revalidatePath(`/admin/clients/${client.id}`);
  if (!push) return { ok: true, message: "Added to the app users' inboxes. Push is switched off for this app's plan." };
  if (result.pushError) return { ok: true, message: `Added to the app users' inboxes. ${result.pushError}` };
  return { ok: true, message: `Sent. It's in the app users' inboxes and went to ${result.pushed} ${result.pushed === 1 ? "phone" : "phones"}.` };
}

/**
 * 83.3 The app's switches for its modules and new features: the app reads
 * them at its next start (a WordPress site at once, asked to check its license).
 */
export async function setAppSwitchesAction(_: FormState, formData: FormData): Promise<FormState> {
  const { admin, store, client, app, apps } = await clientFrom(formData, "switches.edit");
  if (!app) return { message: "Choose the app first." };
  const before = appSwitches(app);
  const chosen = Object.fromEntries(APP_SWITCHES.map((name) => [name, formData.get(name) === "on"]));
  const stored = storedSwitches(chosen);
  await store.updateApp(app.id, { switches: stored }, new Date());
  const after = appSwitches({ switches: stored });
  const changed = APP_SWITCHES.filter((name) => before[name] !== after[name]);
  await recordAudit({
    actor: admin,
    action: "client.app_switches",
    target: { type: "app", id: app.id },
    clientId: client.id,
    summary: changed.length
      ? `Switched ${changed.map((name) => `${SWITCH_INFO[name].label} ${after[name] ? "on" : "off"}`).join(", ")}${onApp(app, apps)}`
      : `Saved the app's switches${onApp(app, apps)}`,
    before,
    after,
  });
  if (app.backend === "wordpress") refreshSitesSoon([app.id]);
  revalidatePath(`/admin/clients/${client.id}`);
  return { ok: true, message: "Saved. The app follows them from its next start." };
}

/**
 * 126 A travel project's parts (Admin › client › Travel): hotels and
 * flights on or off, each with where it comes from. At least one stays on;
 * a source that isn't connected yet can't be chosen. The app builds its
 * tabs from them on its next start.
 */
export async function setTravelPartsAction(_: FormState, formData: FormData): Promise<FormState> {
  const { admin, store, client, app, apps } = await clientFrom(formData, "switches.edit");
  if (!app || app.connector?.kind !== "travel") return { message: "This app isn't a travel project." };
  const hotels = formData.get("hotels") === "on";
  const flights = formData.get("flights") === "on";
  if (!hotels && !flights) return { message: "At least one part stays on: the app needs hotels or flights.", values: { hotels: "", flights: "" } };
  const hotelSource = String(formData.get("hotelSource") ?? "dashboard");
  const flightSource = String(formData.get("flightSource") ?? "fixed");
  if (!HOTEL_SOURCES.some((s) => s.id === hotelSource && s.connected) || !FLIGHT_SOURCES.some((s) => s.id === flightSource && s.connected)) {
    return { message: "That source is coming soon: ask Yallapp to connect it. Until then, the dashboard's are used." };
  }
  const before = travelSettingsOf(await store.getTravelSettings(app.id), app);
  const after = { ...before, hotels, flights, hotelSource: hotelSource as typeof before.hotelSource, flightSource: flightSource as typeof before.flightSource };
  await store.saveTravelSettings(app.id, after, new Date());
  // The project's tabs become the mode's (the app follows Config.travel.mode on its next start either way).
  await applyTravelTabs(store, app.id, travelMode(after), new Date());
  await recordAudit({
    actor: admin,
    action: "client.travel_parts",
    target: { type: "app", id: app.id },
    clientId: client.id,
    summary: `Travel: hotels ${hotels ? "on" : "off"}, flights ${flights ? "on" : "off"}${onApp(app, apps)}`,
    before: { hotels: before.hotels, flights: before.flights, hotelSource: before.hotelSource, flightSource: before.flightSource },
    after: { hotels, flights, hotelSource, flightSource },
  });
  revalidatePath(`/admin/clients/${client.id}`);
  return { ok: true, message: "Saved. The app builds its tabs from them on its next start." };
}

/**
 * 259 Reviewer sign-in (Admin › the app › Store review): off, iPhone only,
 * Android only or both. Each platform chosen starts again from now: the
 * newest build Yallapp made for it and REVIEW_MODE_DAYS (lib/publishing/review-mode.ts).
 * Only for apps whose sign-in Yallapp runs, with the review number or email
 * and its code; never a demo app.
 */
export async function setReviewModeAction(_: FormState, formData: FormData): Promise<FormState> {
  const { admin, store, client, app, apps } = await clientFrom(formData, "publishing.manage");
  if (!app) return { message: "Choose the app first." };
  const choice = String(formData.get("reviewMode") ?? "");
  if (!(REVIEW_MODE_CHOICES as readonly string[]).includes(choice)) return { errors: { reviewMode: "Choose off, iPhone only, Android only or both." }, values: { reviewMode: choice } };
  const chosen = choice as ReviewModeChoice;
  if (chosen !== "off" && !reviewModeAllowed(app)) {
    const why = app.demo
      ? "Demo apps keep the public demo number."
      : reviewSignInKind(app) === "account"
        ? "This app's reviewers sign in with an account of its own website or API: the button would give its password away."
        : "Set the store review number (or email) and its code on the app's App sign-in first.";
    return { message: why, values: { reviewMode: choice } };
  }
  const now = new Date();
  const before = app.hostedSettings?.reviewMode ?? null;
  const builds = chosen === "off" ? [] : await store.listBuildsByApp(app.id, 50, "app");
  const after = chosenReviewMode(chosen, builds, now, admin.email);
  await store.updateApp(app.id, { hostedSettings: { ...DEFAULT_HOSTED_SETTINGS, ...(app.hostedSettings ?? {}), reviewMode: after } }, now);
  const sides = REVIEW_PLATFORMS.filter((p) => after?.[p]).map((p) => `${PLATFORM_LABEL[p]} from build ${after![p]!.fromBuild}`);
  await recordAudit({
    actor: admin,
    action: "client.review_mode",
    target: { type: "app", id: app.id },
    clientId: client.id,
    summary: `Reviewer sign-in: ${REVIEW_MODE_CHOICE_LABEL[chosen]}${sides.length ? ` (${sides.join(", ")}; ends ${formatDateTime(new Date(after!.ios?.until ?? after!.android!.until))})` : ""}${onApp(app, apps)}`,
    before: { reviewMode: before },
    after: { reviewMode: after },
  });
  revalidatePath(`/admin/clients/${client.id}`);
  revalidatePath(`/admin/clients/${client.id}/apps/${app.id}`);
  return {
    ok: true,
    message: after ? `Saved. The app shows “Sign in as reviewer” from its next start, in these builds only, until ${formatDateTime(new Date(after.ios?.until ?? after.android!.until))}.` : "Saved. Reviewer sign-in is off.",
    values: { reviewMode: choice },
  };
}

/** The activation email again: with the license key for an app on WordPress (75). */
export async function resendLicenseEmailAction(formData: FormData): Promise<void> {
  const { admin, store, client, user, app, apps, license } = await clientFrom(formData, "clients.email");
  if (!user || !license) back(client.id, formData, "");
  const plan = (await getPlans(store))[license!.plan].name;
  await sendTemplate(activationEmail(app), user!.email, {
    name: user!.name,
    app_name: appLabel(app),
    plan,
    active_until: formatDate(license!.expiresAt),
    license_key: revealLicenseKey(license!, encryptionKey()),
    dashboard_url: `${appUrl()}/dashboard`,
    payment_line: "",
  }, { lang: emailLangOf(user!) }).catch((error: unknown) => console.error("[mail] license email failed", error));
  await recordAudit({ actor: admin, action: "client.email", target: { type: "client", id: client.id }, clientId: client.id, summary: `Emailed the ${usesPlugin(app) ? "license key" : "activation"} to ${user!.email} again${onApp(app, apps)}` });
  back(client.id, formData, "done=license-sent");
}

/** A link to set or reset the client's password, by email. */
export async function sendPasswordLinkAction(formData: FormData): Promise<void> {
  const { admin, store, client, user } = await clientFrom(formData, "clients.email");
  if (!user) back(client.id, formData, "");
  const reset = await createPasswordReset(store, user!.email, new Date(), { adminEmails: [] });
  if (reset) {
    const lang = emailLangOf(reset.user);
    const link = `${appUrl()}${localePath(lang, `/reset-password?token=${encodeURIComponent(reset.token)}`)}`;
    await sendTemplate(reset.isNewAccount ? "password_set" : "password_reset", reset.user.email, { name: reset.user.name, link }, { lang }).catch((error: unknown) =>
      console.error("[mail] password link failed", error),
    );
  }
  await recordAudit({ actor: admin, action: "client.email", target: { type: "client", id: client.id }, clientId: client.id, summary: `Emailed a password link to ${user!.email}` });
  back(client.id, formData, "done=password-sent");
}

export interface ConnectionCheckState {
  status: ConnectionStatus | null;
}

/** Asks the app's website or platform whether it answers now. Changes nothing but, 241, the REST base form a WordPress site answers on. */
export async function checkConnectionAction(_: ConnectionCheckState, formData: FormData): Promise<ConnectionCheckState> {
  const { store, client, app } = await clientFrom(formData, "view");
  if (!app) return { status: { ok: false, message: "This client has no app yet.", problems: [] } };
  const limited = await hitRateLimit(store, RATE_LIMITS.apiCheck, client.id);
  if (!limited.allowed) return { status: { ok: false, message: "Too many checks. Try again in a few minutes.", problems: [] } };
  return { status: await checkConnection(store, app, encryptionKey(), { findRestBase: (site) => findRestBase(site) }) };
}

// 51 Storage packs the team adds by hand (paid on WhatsApp) or removes.

/** Adds a storage pack to the app until a date (the plan's end by default). */
export async function addStoragePackAction(formData: FormData): Promise<void> {
  const { admin, store, client, app, apps, license } = await clientFrom(formData, "clients.license");
  if (!app) back(client.id, formData, "done=storage-refused");
  const offer = packOffers((await platformSetting(store, "storagePacks", { fresh: true }))?.value).find((o) => o.id === String(formData.get("offer") ?? ""));
  const untilText = String(formData.get("until") ?? "");
  const until = /^\d{4}-\d{2}-\d{2}$/.test(untilText) ? new Date(`${untilText}T23:59:59.999Z`) : (license?.expiresAt ?? null);
  const now = new Date();
  if (!offer || !until || Number.isNaN(until.getTime()) || until.getTime() <= now.getTime()) back(client.id, formData, "done=storage-refused");
  await store.createStoragePack({
    id: newId(),
    appId: app!.id,
    clientId: client.id,
    offer: offer!.id,
    gb: offer!.gb,
    activeUntil: until!,
    paymentId: null,
    createdAt: now,
    updatedAt: now,
    endedNoticeAt: null,
  });
  await resolveStorageNotices(store, app!, await effectivePlans(store), now);
  await recordAudit({
    actor: admin,
    action: "storage.add",
    target: { type: "app", id: app!.id },
    clientId: client.id,
    summary: `Added a +${offer!.gb} GB storage pack until ${until!.toISOString().slice(0, 10)}${onApp(app, apps)}`,
  });
  back(client.id, formData, "done=storage-added");
}

export async function removeStoragePackAction(formData: FormData): Promise<void> {
  const { admin, store, client, app, apps } = await clientFrom(formData, "clients.license");
  const id = String(formData.get("packId") ?? "");
  if (!app || !ID.test(id)) back(client.id, formData, "done=storage-refused");
  const pack = (await store.listStoragePacks(app!.id)).find((p) => p.id === id);
  if (!pack) back(client.id, formData, "done=storage-refused");
  // 291.12 Charged with a plan that renews on its own, it comes back with the next period: the page says so.
  const renews = await packRenewsWithPlan(store, pack!);
  await store.deleteStoragePack(app!.id, id);
  await recordAudit({
    actor: admin,
    action: "storage.remove",
    target: { type: "app", id: app!.id },
    clientId: client.id,
    summary: `Removed a +${pack!.gb} GB storage pack${onApp(app, apps)}`,
  });
  back(client.id, formData, renews ? "done=storage-removed-renews" : "done=storage-removed");
}
