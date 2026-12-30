"use server";

import { setContractNeeded } from "@/lib/contracts/auto";
import { afterPaidForContract, contractDeps } from "@/lib/contracts/auto-env";
import { releaseFileBase } from "@/lib/license/service";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { planFitsSection } from "@/lib/plans";
import { activateClient, endOfDayUtc, regenerateLicenseKey, reinstateClient, resolveClientApp, suspendClient } from "@/lib/admin/clients";
import { activationEmail, appLabel } from "@/lib/app/label";
import { httpsSiteAddress, moveToWordpress } from "@/lib/app/wordpress-ready";
import { renewalsNote } from "@/lib/apps/move";
import { recordAudit } from "@/lib/admin/audit";
import type { AdminPermission } from "@/lib/admin/permissions";
import { registerClient } from "@/lib/auth/accounts";
import { createPasswordReset } from "@/lib/auth/reset";
import { getClientContext, requireAdmin, startManaging, stopManaging, type AdminUser } from "@/lib/auth/session";
import { getBlobStore } from "@/lib/blobs";
import { newId } from "@/lib/crypto/tokens";
import { getStore } from "@/lib/data";
import { DuplicateEmailError } from "@/lib/data/store";
import type { App } from "@/lib/data/types";
import { appUrl, encryptionKey, paymentApiUrls, superAdminEmails } from "@/lib/env";
import { approvePayout } from "@/lib/catalog/payment";
import { accountForOrder, orderNumber } from "@/lib/catalog/settings";
import { fieldErrors, formValues, type FormState } from "@/lib/forms";
import { emailLangOf, sendTemplate } from "@/lib/email/send";
import { localePath } from "@/i18n/paths";
import { getPlans } from "@/lib/settings/platform";
import { refreshSitesSoon } from "@/lib/license/refresh-soon";
import { stopClientRenewals, stopReplacedPlanRenewals } from "@/lib/billing/subscriptions";
import { formatDate } from "@/components/ui";
import { activateSchema, addClientSchema, clientDetailsSchema, releaseSchema } from "@/lib/validation";
import { parseCountry } from "@/lib/account/country";
import { recordSignUp } from "@/lib/milestones/record";
import { hitRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { assembleUpload, discardUpload, PART_BYTES, putPart, startUpload } from "@/lib/releases/upload";

/**
 * Where a client action goes back to: the client's own page when the form
 * came from it (a hidden `from=client`), else their row in the client list.
 */
function clientUrl(clientId: string, done?: string, formData?: FormData): string {
  // The app's own page (Admin › Clients › a client › an app).
  const appId = String(formData?.get("appId") ?? "");
  if (formData?.get("from") === "app" && /^[0-9a-f-]{36}$/i.test(appId)) return `/admin/clients/${clientId}/apps/${appId}${done ? `?done=${done}` : ""}`;
  if (formData?.get("from") === "client") return `/admin/clients/${clientId}${done ? `?done=${done}` : ""}`;
  return `/admin/clients?client=${clientId}${done ? `&done=${done}` : ""}`;
}

function revalidateClient(clientId: string): void {
  revalidatePath("/admin", "layout");
  revalidatePath(`/admin/clients/${clientId}`, "layout");
}

async function clientName(clientId: string): Promise<string> {
  const store = await getStore();
  const client = await store.getClientById(clientId);
  const user = client ? await store.getUserById(client.userId) : null;
  return user?.name ?? "a client";
}

/**
 * The app a client action is for: the form's `appId` (one of the client's
 * apps), or with none, their only app (null before their first app).
 * Undefined when it can't be told: an unknown app, or several apps and none chosen.
 */
async function appFromForm(clientId: string, formData: FormData): Promise<App | null | undefined> {
  const appId = String(formData.get("appId") ?? "");
  if (appId && !/^[0-9a-f-]{36}$/i.test(appId)) return undefined;
  try {
    return await resolveClientApp(await getStore(), { id: clientId }, appId || undefined);
  } catch {
    return undefined;
  }
}

/** " (App name)" for summaries in the audit log, when the action was on an app. */
function onApp(app: App | null | undefined): string {
  return app ? ` (${appLabel(app)})` : "";
}

/** Where an app's content comes from, for the audit log. */
function websiteSummary(app: Pick<App, "backend" | "connector">) {
  return { backend: app.backend, connector: app.connector?.kind === "platform" ? app.connector.platform : (app.connector?.kind ?? null) };
}

export async function activateClientAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("clients.license");
  const values = formValues(formData);
  const parsed = activateSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };
  const now = new Date();
  const activeUntil = endOfDayUtc(parsed.data.activeUntil);
  if (activeUntil.getTime() <= now.getTime()) return { errors: { activeUntil: "Choose a date in the future." }, values };

  const store = await getStore();
  const client = await store.getClientById(parsed.data.clientId);
  if (!client) return { message: "This client no longer exists." };
  // Each app has its own plan: the form names the app it activates or extends.
  const app = await appFromForm(client.id, formData);
  if (app === undefined) return { message: "Choose the app to activate on the client's page.", values };
  // 103R A Studio project goes on a Studio plan, a regular app on a regular one.
  if (!planFitsSection(parsed.data.plan, app?.section)) return { errors: { plan: app?.section === "studio" ? "Choose a Studio plan for a Studio project." : "Choose a regular plan for this app." }, values };
  const user = await store.getUserById(client.userId);
  const before = await store.getLicenseForApp(client.id, app?.id ?? null);
  const outcome = await activateClient(
    store,
    { clientId: client.id, appId: app?.id ?? null, plan: parsed.data.plan, activeUntil, paymentNote: parsed.data.paymentNote },
    encryptionKey(),
    now,
  );
  // 291 Arranged with our team: the app's plan subscription, if any, stops renewing (its paid period still runs), so it isn't charged as well.
  const renewals = await stopReplacedPlanRenewals({ store, now, encryptionKey: encryptionKey(), urls: paymentApiUrls() }, { clientId: client.id, appId: outcome.app?.id ?? null });
  // 317.13 "Send them the contract to sign", asked where the account hasn't paid on the platform: unticked, a free or a test account.
  const contract = formData.get("contractAsked") === "yes" ? formData.get("contract") === "yes" : null;
  if (contract !== null) await setContractNeeded(contractDeps(store, now), client.id, contract, admin.email);
  // 254 A plan the team activated by hand: the account's automatic contract follows.
  await afterPaidForContract(store, client.id);
  const planLabel = (await getPlans(store))[parsed.data.plan].name;
  const until = formatDate(activeUntil);
  const activated = client.status === "pending" || outcome.created;
  await recordAudit({
    actor: admin,
    action: activated ? "client.activate" : "client.renew",
    target: app ? { type: "app", id: app.id } : { type: "client", id: client.id },
    clientId: client.id,
    summary: `${activated ? "Activated" : "Saved"} ${user?.name ?? "the client"} on ${planLabel} until ${until}${parsed.data.paymentNote ? ` (${parsed.data.paymentNote})` : ""}${onApp(app)}${renewals.stopped.length ? `; stopped its renewal on its own (${renewals.stopped.length})` : ""}${renewals.failed.length ? `; its renewal on its own couldn't be stopped at ${renewals.failed.map((f) => f.subscription.provider === "stripe" ? "Stripe" : "PayPal").join(", ")}: stop it there` : ""}${contract === false ? "; no contract needed" : ""}`,
    before: { status: client.status, plan: before?.plan ?? null, expiresAt: before?.expiresAt ?? null },
    after: { status: "active", plan: parsed.data.plan, expiresAt: activeUntil },
  });
  if (user) {
    const dashboard = `${appUrl()}/dashboard`;
    const appName = appLabel(app);
    await (
      activated
        ? sendTemplate(activationEmail(app), user.email, {
            name: user.name,
            app_name: appName,
            plan: planLabel,
            active_until: until,
            license_key: outcome.licenseKey,
            dashboard_url: dashboard,
            payment_line: "",
          }, { lang: emailLangOf(user) })
        : sendTemplate(
            "plan_renewed",
            user.email,
            { name: user.name, app_name: appName, plan: planLabel, active_until: until, dashboard_url: dashboard, payment_line: "" },
            { lang: emailLangOf(user) },
          )
    ).catch((error: unknown) => console.error("[mail] activation email failed", error));
  }
  // 31 The plan and its features reach the app's WordPress site at once.
  refreshSitesSoon([app?.id ?? outcome.license.appId]);
  revalidateClient(client.id);
  redirect(clientUrl(client.id, outcome.created ? "activated" : "renewed", formData));
}

async function clientIdFrom(formData: FormData, permission: AdminPermission): Promise<{ id: string; admin: AdminUser }> {
  const admin = await requireAdmin(permission);
  const id = String(formData.get("clientId") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect("/admin/clients");
  return { id, admin };
}

export async function suspendClientAction(formData: FormData): Promise<void> {
  const { id, admin } = await clientIdFrom(formData, "clients.suspend");
  const store = await getStore();
  const now = new Date();
  await suspendClient(store, id, now);
  // 31 Each app's WordPress site learns it at once.
  refreshSitesSoon((await store.listAppsByClient(id)).map((a) => a.id));
  // 291.12 Its card or PayPal isn't charged for apps that are paused. One the gateway doesn't stop now is asked again by the frequent job; reinstating starts none.
  const renewals = await stopClientRenewals({ store, now, encryptionKey: encryptionKey(), urls: paymentApiUrls() }, id, "suspended");
  await recordAudit({
    actor: admin,
    action: "client.suspend",
    target: { type: "client", id },
    clientId: id,
    summary: `Suspended ${await clientName(id)}${renewalsNote(renewals)}`,
    before: { status: "active" },
    after: { status: "suspended" },
  });
  revalidateClient(id);
  redirect(clientUrl(id, "suspended", formData));
}

export async function reinstateClientAction(formData: FormData): Promise<void> {
  const { id, admin } = await clientIdFrom(formData, "clients.suspend");
  const store = await getStore();
  await reinstateClient(store, id, new Date());
  refreshSitesSoon((await store.listAppsByClient(id)).map((a) => a.id));
  await recordAudit({
    actor: admin,
    action: "client.reinstate",
    target: { type: "client", id },
    clientId: id,
    summary: `Reinstated ${await clientName(id)}`,
    before: { status: "suspended" },
    after: { status: "active" },
  });
  revalidateClient(id);
  redirect(clientUrl(id, "reinstated", formData));
}

/** Our team moves an app to the hosted API (no website needed), or back to the Website step. */
export async function setHostedApiAction(formData: FormData): Promise<void> {
  const { id, admin } = await clientIdFrom(formData, "clients.edit");
  const store = await getStore();
  const app = await appFromForm(id, formData);
  if (!app) redirect(clientUrl(id, undefined, formData));
  const now = new Date();
  const hosted = formData.get("hosted") === "1";
  if (hosted) {
    await store.updateApp(app.id, { backend: "hosted", websiteDoneAt: now }, now);
  } else if (app.backend === "hosted") {
    await store.updateApp(app.id, { backend: "wordpress", connector: null, websiteDoneAt: null }, now);
  }
  const after = (await store.getAppById(app.id)) ?? app;
  await recordAudit({
    actor: admin,
    action: "client.hosted_api",
    target: { type: "app", id: app.id },
    clientId: id,
    summary: `${hosted ? `Moved ${await clientName(id)}'s app to the hosted API` : `Moved ${await clientName(id)}'s app off the hosted API`}${onApp(app)}`,
    before: websiteSummary(app),
    after: websiteSummary(after),
  });
  revalidateClient(id);
  redirect(clientUrl(id, hosted ? "hosted" : "unhosted", formData));
}

/**
 * 19 The WordPress site our team set up for a client is ready: the app moves
 * to it (backend "wordpress" with its address), and the client gets a
 * dashboard notice and an email. The plugin activating the app's license on
 * a site does the same on its own.
 */
export async function wordpressReadyAction(_: FormState, formData: FormData): Promise<FormState> {
  const { id, admin } = await clientIdFrom(formData, "clients.edit");
  const raw = String(formData.get("siteUrl") ?? "");
  const values = { siteUrl: raw };
  const app = await appFromForm(id, formData);
  if (!app) return { message: "This app no longer exists.", values };
  if (app.backend !== "setup_requested") return { message: "This app isn't waiting for a WordPress site any more.", values };
  const siteUrl = httpsSiteAddress(raw);
  if (!siteUrl || !new URL(siteUrl).hostname.includes(".")) return { errors: { siteUrl: "Enter the site's address, like https://academy.example." }, values };
  const store = await getStore();
  const now = new Date();
  const moved = await moveToWordpress({ store, now, baseUrl: appUrl(), mail: sendTemplate }, app, siteUrl);
  await recordAudit({
    actor: admin,
    action: "client.wordpress_ready",
    target: { type: "app", id: app.id },
    clientId: id,
    summary: `Moved ${await clientName(id)}'s app to their new WordPress site, ${siteUrl}${onApp(app)}`,
    before: { backend: app.backend, siteUrl: app.siteUrl },
    after: { backend: moved?.backend ?? "wordpress", siteUrl },
  });
  revalidateClient(id);
  revalidatePath("/dashboard", "layout");
  redirect(clientUrl(id, "wordpress-ready", formData));
}

/** Name, WhatsApp number and website of a client. Their sign-in email stays as it is. */
export async function saveClientDetailsAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("clients.edit");
  const values = formValues(formData);
  const parsed = clientDetailsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };
  const store = await getStore();
  const client = await store.getClientById(parsed.data.clientId);
  if (!client) return { message: "This client no longer exists." };
  const user = await store.getUserById(client.userId);
  const now = new Date();
  await store.updateUser(client.userId, { name: parsed.data.name }, now);
  // 73 The account's country (52.9): a code from the list, or none (the visitor's country then).
  const country = parseCountry(formData.get("country"));
  await store.updateClient(client.id, { whatsapp: parsed.data.whatsapp, siteUrl: parsed.data.siteUrl, country }, now);
  await recordAudit({
    actor: admin,
    action: "client.details",
    target: { type: "client", id: client.id },
    clientId: client.id,
    summary: `Edited ${parsed.data.name}'s details`,
    before: { name: user?.name ?? null, whatsapp: client.whatsapp, siteUrl: client.siteUrl, country: client.country ?? null },
    after: { name: parsed.data.name, whatsapp: parsed.data.whatsapp, siteUrl: parsed.data.siteUrl, country },
  });
  revalidateClient(client.id);
  return { ok: true, message: "Details saved.", values };
}

/**
 * Opens the client's own dashboard, where our team changes anything the
 * client can: on the app the form names (`appId`), else their first app.
 */
export async function manageClientAction(formData: FormData): Promise<void> {
  const { id, admin } = await clientIdFrom(formData, "clients.edit");
  const store = await getStore();
  if (!(await store.getClientById(id))) redirect("/admin/clients");
  const apps = await store.listAppsByClient(id);
  const app = apps.find((a) => a.id === String(formData.get("appId") ?? "")) ?? apps[0] ?? null;
  await startManaging(id, app?.id ?? null);
  await recordAudit({
    actor: admin,
    action: "client.manage_app",
    target: { type: "client", id },
    clientId: id,
    summary: `Opened ${await clientName(id)}'s dashboard${apps.length > 1 ? onApp(app) : ""}`,
  });
  // 132.110 An account without an app starts where the client does: choosing it (/start).
  redirect(app ? (app.section === "studio" ? "/studio/project" : "/dashboard") : "/start");
}

/** Back from a client's dashboard to their page in the admin. */
export async function stopManagingAction(): Promise<void> {
  await requireAdmin();
  const context = await getClientContext();
  await stopManaging();
  redirect(context ? `/admin/clients/${context.client.id}` : "/admin/clients");
}

export async function regenerateKeyAction(formData: FormData): Promise<void> {
  const { id, admin } = await clientIdFrom(formData, "clients.license");
  const app = await appFromForm(id, formData);
  const store = await getStore();
  if (app === undefined || !(await store.getLicenseForApp(id, app?.id ?? null))) redirect(clientUrl(id, undefined, formData));
  await regenerateLicenseKey(store, id, encryptionKey(), new Date(), app?.id ?? null);
  await recordAudit({
    actor: admin,
    action: "client.license_key",
    target: app ? { type: "app", id: app.id } : { type: "client", id },
    clientId: id,
    summary: `New license key for ${await clientName(id)}; the old one stopped working${onApp(app)}`,
  });
  revalidateClient(id);
  redirect(clientUrl(id, "regenerated", formData));
}

export async function releaseClientSiteAction(formData: FormData): Promise<void> {
  const { id, admin } = await clientIdFrom(formData, "clients.license");
  const store = await getStore();
  const app = await appFromForm(id, formData);
  if (app === undefined) redirect(clientUrl(id, undefined, formData));
  const license = await store.getLicenseForApp(id, app?.id ?? null);
  const activation = license ? await store.getActivation(license.id) : null;
  if (license) await store.deleteActivation(license.id);
  await recordAudit({
    actor: admin,
    action: "client.release_site",
    target: app ? { type: "app", id: app.id } : { type: "client", id },
    clientId: id,
    summary: `Released ${await clientName(id)}'s license${activation ? ` from ${activation.siteUrl}` : ""}${onApp(app)}`,
    before: { site: activation?.siteUrl ?? null },
    after: { site: null },
  });
  revalidateClient(id);
  redirect(clientUrl(id, "released", formData));
}

/** Creates a client account for someone who contacted us directly. They get an email to set their password. */
export async function addClientAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("clients.edit");
  const values = formValues(formData);
  const parsed = addClientSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };
  if (superAdminEmails().includes(parsed.data.email)) return { errors: { email: "This is a super admin email." }, values };
  const store = await getStore();
  const now = new Date();
  let clientId: string;
  try {
    const { client } = await registerClient(store, { ...parsed.data, password: null }, now);
    clientId = client.id;
    // 78 Added by the team.
    await recordSignUp(store, client, { utmSource: null, utmMedium: null, utmCampaign: null, referrer: null, from: "team" });
  } catch (error) {
    if (error instanceof DuplicateEmailError) return { errors: { email: "There's already an account with this email." }, values };
    throw error;
  }
  await recordAudit({
    actor: admin,
    action: "client.add",
    target: { type: "client", id: clientId },
    clientId,
    summary: `Added ${parsed.data.name} (${parsed.data.email})`,
    after: { name: parsed.data.name, email: parsed.data.email, whatsapp: parsed.data.whatsapp, siteUrl: parsed.data.siteUrl },
  });
  const reset = await createPasswordReset(store, parsed.data.email, now, { adminEmails: [] });
  if (reset) {
    // A new client has no language yet: English, until they choose one in the dashboard.
    const lang = emailLangOf(reset.user);
    const link = `${appUrl()}${localePath(lang, `/reset-password?token=${encodeURIComponent(reset.token)}`)}`;
    await sendTemplate("password_set", reset.user.email, { name: reset.user.name, link }, { lang }).catch((error: unknown) =>
      console.error("[mail] set-password email failed", error),
    );
  }
  revalidatePath("/admin", "layout");
  redirect(clientUrl(clientId, "added"));
}

/** 239 What the release form sends with each step: its fields, checked the same way at the start and at the end. */
function releaseFields(formData: FormData) {
  return releaseSchema.safeParse(Object.fromEntries([...formData.entries()].filter(([, value]) => typeof value === "string")));
}

export type ReleaseUploadStart = { ok: true; id: string; parts: number; partBytes: number } | (FormState & { ok?: false });

/**
 * 239 Opens a release upload: the form's fields (so a mistake shows before
 * any part is sent), the file's size and SHA-256, computed in the browser.
 * The zip then comes in parts (uploadReleasePartAction), each well under a
 * request's limit, and finishReleaseUploadAction makes the release.
 */
export async function startReleaseUploadAction(formData: FormData): Promise<ReleaseUploadStart> {
  const admin = await requireAdmin("releases.manage");
  const values = formValues(formData);
  const parsed = releaseFields(formData);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };
  const store = await getStore();
  const now = new Date();
  if (!(await hitRateLimit(store, RATE_LIMITS.releaseUploads, admin.id, now)).allowed) {
    return { message: "Too many uploads this hour. Try again later.", values };
  }
  if (await store.getReleaseByVersion(parsed.data.version, parsed.data.product)) return { errors: { version: "This version already exists." }, values };
  const started = await startUpload(getBlobStore(), {
    id: newId(),
    adminId: admin.id,
    product: parsed.data.product,
    size: Number(formData.get("size")),
    sha256: String(formData.get("sha256") ?? ""),
    now,
  });
  if (!started.ok) return { errors: { file: started.error }, values };
  return { ok: true, id: started.id, parts: started.parts, partBytes: started.partBytes };
}

/** 239 One part of a release upload (at most PART_BYTES): only its uploader can send it, within the hour. */
export async function uploadReleasePartAction(formData: FormData): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = await requireAdmin("releases.manage");
  const store = await getStore();
  const now = new Date();
  if (!(await hitRateLimit(store, RATE_LIMITS.releaseUploadParts, admin.id, now)).allowed) return { ok: false, error: "Too many uploads this hour. Try again later." };
  const part = formData.get("part");
  if (!part || typeof part === "string" || part.size > PART_BYTES) return { ok: false, error: "This part arrived incomplete. Try again." };
  const stored = await putPart(getBlobStore(), {
    id: String(formData.get("id") ?? ""),
    adminId: admin.id,
    index: Number(formData.get("index")),
    data: Buffer.from(await part.arrayBuffer()),
    now,
  });
  return stored.ok ? { ok: true } : stored;
}

/**
 * 239 Finishes a release upload: the parts joined and checked (size, SHA-256,
 * the product's folder, the version in its main file matching the form),
 * then the release is made as a single upload always made it, with the same
 * audit entry, and the parts are removed.
 */
export async function finishReleaseUploadAction(formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("releases.manage");
  const values = formValues(formData);
  const parsed = releaseFields(formData);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };
  const id = String(formData.get("id") ?? "");
  const blobs = getBlobStore();
  const joined = await assembleUpload(blobs, { id, adminId: admin.id, product: parsed.data.product, now: new Date() });
  if (!joined.ok) return { errors: { file: joined.error }, values };
  if (joined.version !== parsed.data.version) {
    return { errors: { version: `The zip is version ${joined.version}, not ${parsed.data.version}.` }, values };
  }

  const store = await getStore();
  if (await store.getReleaseByVersion(parsed.data.version, parsed.data.product)) {
    await discardUpload(blobs, id);
    return { errors: { version: "This version already exists." }, values };
  }
  const releaseId = newId();
  const blobKey = `plugin/${releaseFileBase(parsed.data.product)}-${parsed.data.version}-${releaseId}.zip`;
  await blobs.put(blobKey, joined.data, "application/zip");
  const release = {
    id: releaseId,
    product: parsed.data.product,
    version: parsed.data.version,
    changelog: parsed.data.changelog,
    requiresWp: parsed.data.requiresWp,
    requiresPhp: parsed.data.requiresPhp,
    testedWp: parsed.data.testedWp,
    blobKey,
    size: joined.data.length,
    sha256: joined.sha256,
    published: parsed.data.published,
    createdAt: new Date(),
  };
  await store.createRelease(release);
  await recordAudit({
    actor: admin,
    action: "release.upload",
    target: { type: "release", id: releaseId },
    summary: `Uploaded plugin ${release.version}${release.published ? " and published it" : " as a draft"}`,
    after: { version: release.version, published: release.published, size: release.size, sha256: release.sha256 },
  });
  await discardUpload(blobs, id);
  revalidatePath("/admin/releases");
  return { ok: true, message: `Version ${parsed.data.version} uploaded${parsed.data.published ? " and published" : " as a draft"}.` };
}

export async function toggleReleaseAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("releases.manage");
  const store = await getStore();
  const release = await store.getRelease(String(formData.get("releaseId") ?? ""));
  if (release) {
    await store.updateRelease(release.id, { published: !release.published });
    await recordAudit({
      actor: admin,
      action: release.published ? "release.unpublish" : "release.publish",
      target: { type: "release", id: release.id },
      summary: `${release.published ? "Unpublished" : "Published"} plugin ${release.version}`,
      before: { published: release.published },
      after: { published: !release.published },
    });
  }
  revalidatePath("/admin/releases");
  redirect("/admin/releases");
}

export async function deleteReleaseAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("releases.manage");
  const store = await getStore();
  const release = await store.getRelease(String(formData.get("releaseId") ?? ""));
  if (release) {
    await store.deleteRelease(release.id);
    await getBlobStore().delete(release.blobKey);
    await recordAudit({
      actor: admin,
      action: "release.delete",
      target: { type: "release", id: release.id },
      summary: `Deleted plugin draft ${release.version}`,
      before: { version: release.version, published: release.published },
    });
  }
  revalidatePath("/admin/releases");
  redirect("/admin/releases");
}

/** Releases a marketplace order's share to the shop (when the shop didn't complete the order). */
export async function releasePayoutAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("payments.manage");
  const store = await getStore();
  const appId = String(formData.get("appId") ?? "");
  const orderId = Number(formData.get("orderId"));
  const app = /^[0-9a-f-]{36}$/i.test(appId) ? await store.getAppById(appId) : null;
  const order = app && Number.isSafeInteger(orderId) ? await store.getCatalogOrder(app.id, orderId) : null;
  let done = "payout-failed";
  if (app && order && order.paidAt && order.commissionCents !== null) {
    const account = await accountForOrder(store, app, order, encryptionKey());
    if (account && (await approvePayout({ store, app, account, urls: paymentApiUrls(), now: new Date(), order }))) done = "payout-released";
  }
  if (app && order) {
    await recordAudit({
      actor: admin,
      action: "payout.release",
      target: { type: "order", id: `${app.id}:${order.id}` },
      clientId: app.clientId,
      summary: `${done === "payout-released" ? "Released" : "Tried to release"} the payout of order ${orderNumber(order)} (${app.appName ?? "unnamed app"})`,
    });
  }
  revalidatePath("/admin/payments");
  redirect(`/admin/payments?done=${done}`);
}
