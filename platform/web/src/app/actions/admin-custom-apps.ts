"use server";

import { revalidatePath } from "next/cache";
import { recordAudit } from "@/lib/admin/audit";
import { appLabel } from "@/lib/app/label";
import { requireAdmin } from "@/lib/auth/session";
import { isKnownCustomApp } from "@/lib/custom-apps/known";
import { getStore } from "@/lib/data";
import { CUSTOM_APP_STATUSES, type CustomApp, type CustomAppStatus } from "@/lib/data/types";
import type { FormState } from "@/lib/forms";
import { getDashT } from "@/i18n/dashboard";
import { newId } from "@/lib/crypto/tokens";

/**
 * 255 Admin › Custom apps: add and edit custom apps, and choose which
 * clients' apps are built from them. Permission `custom_apps.manage`; every
 * change is in the audit log. Unassigning (or retiring) a custom app makes
 * its apps' next builds the Yallapp app again; the page asks first.
 */

const t = getDashT("en");
const MAX_SCREENSHOTS = 12;

function refresh(): void {
  revalidatePath("/admin/custom-apps");
  revalidatePath("/dashboard", "layout");
}

const text = (formData: FormData, name: string) => String(formData.get(name) ?? "").trim();

function isSiteUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.includes(".");
  } catch {
    return false;
  }
}

const isImageAddress = (line: string) => (line.startsWith("/") && !line.startsWith("//")) || isSiteUrl(line);

/** Adds a custom app (no `id`) or saves one. */
export async function saveCustomAppAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("custom_apps.manage");
  const id = text(formData, "id");
  const values = {
    name: text(formData, "name"),
    siteName: text(formData, "siteName"),
    siteUrl: text(formData, "siteUrl").replace(/\/+$/, ""),
    slug: text(formData, "slug"),
    status: text(formData, "status"),
    notes: text(formData, "notes"),
    screenshots: text(formData, "screenshots"),
  };
  const errors: Record<string, string> = {};
  if (!values.name || values.name.length > 120) errors.name = t("customApps.errName");
  if (!values.siteName || values.siteName.length > 160) errors.siteName = t("customApps.errSiteName");
  if (!isSiteUrl(values.siteUrl) || values.siteUrl.length > 500) errors.siteUrl = t("customApps.errSiteUrl");
  if (!isKnownCustomApp(values.slug)) errors.slug = t("customApps.errSlug");
  const screenshots = values.screenshots
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (screenshots.length > MAX_SCREENSHOTS || screenshots.some((line) => !isImageAddress(line) || line.length > 500)) errors.screenshots = t("customApps.errScreenshots");
  const status: CustomAppStatus = (CUSTOM_APP_STATUSES as readonly string[]).includes(values.status) ? (values.status as CustomAppStatus) : "active";
  if (Object.keys(errors).length) return { errors, values };

  const store = await getStore();
  const now = new Date();
  const fields = { slug: values.slug, name: values.name, siteName: values.siteName, siteUrl: values.siteUrl, status, notes: values.notes.slice(0, 5000), screenshots };
  if (!id) {
    const customApp: CustomApp = { id: newId(), ...fields, createdAt: now, updatedAt: now };
    if (!(await store.createCustomApp(customApp))) return { errors: { slug: t("customApps.errSlugTaken") }, values };
    await recordAudit({ actor: admin, action: "custom_app.add", target: { type: "custom_app", id: customApp.id }, summary: `Custom app ${customApp.name} (${customApp.slug}) added`, after: fields });
    refresh();
    return { ok: true, message: t("customApps.added", { name: customApp.name }) };
  }
  const before = await store.getCustomApp(id);
  if (!before) return { message: t("customApps.errNotFound") };
  if (!(await store.updateCustomApp(id, fields, now))) return { errors: { slug: t("customApps.errSlugTaken") }, values };
  await recordAudit({
    actor: admin,
    action: "custom_app.edit",
    target: { type: "custom_app", id },
    summary: `Custom app ${fields.name} (${fields.slug}) changed${before.status !== status ? `: ${before.status} → ${status}` : ""}`,
    before: { slug: before.slug, name: before.name, siteName: before.siteName, siteUrl: before.siteUrl, status: before.status, notes: before.notes, screenshots: before.screenshots },
    after: fields,
  });
  refresh();
  return { ok: true, message: t("customApps.saved") };
}

/** Assigns a custom app to one app of a client (`appId`), or to every app of the client (`appId` empty). */
export async function assignCustomAppAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("custom_apps.manage");
  const store = await getStore();
  const customApp = await store.getCustomApp(text(formData, "customAppId"));
  const client = await store.getClientById(text(formData, "clientId"));
  const appId = text(formData, "appId") || null;
  if (!customApp || !client) return { message: t("customApps.errNotFound") };
  const app = appId ? (await store.listAppsByClient(client.id)).find((a) => a.id === appId) : null;
  if (appId && !app) return { message: t("customApps.errNotFound") };
  const owner = (await store.getUserById(client.userId))?.email ?? client.id;
  const who = app ? t("customApps.oneApp", { app: appLabel(app), client: owner }) : t("customApps.allApps", { client: owner });
  const created = await store.createCustomAppAssignment({ id: newId(), customAppId: customApp.id, clientId: client.id, appId, createdAt: new Date(), createdBy: admin.email });
  if (!created) return { message: t("customApps.errTaken") };
  await recordAudit({
    actor: admin,
    action: "custom_app.assign",
    target: { type: "custom_app", id: customApp.id },
    clientId: client.id,
    summary: `${customApp.name} assigned to ${who}`,
    after: { customApp: customApp.slug, appId: appId ?? "every app" },
  });
  refresh();
  return { ok: true, message: t("customApps.assigned", { name: customApp.name, who }) };
}

/** Removes an assignment: its app (or the client's apps) build as the Yallapp app again from the next build. */
export async function removeCustomAppAssignmentAction(formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("custom_apps.manage");
  const store = await getStore();
  const removed = await store.deleteCustomAppAssignment(text(formData, "assignmentId"));
  if (!removed) return { message: t("customApps.errNotFound") };
  const customApp = await store.getCustomApp(removed.customAppId);
  const app = removed.appId ? (await store.listAppsByClient(removed.clientId)).find((a) => a.id === removed.appId) : null;
  const client = await store.getClientById(removed.clientId);
  const owner = (client && (await store.getUserById(client.userId))?.email) || removed.clientId;
  const who = app ? t("customApps.oneApp", { app: appLabel(app), client: owner }) : t("customApps.allApps", { client: owner });
  await recordAudit({
    actor: admin,
    action: "custom_app.unassign",
    target: { type: "custom_app", id: removed.customAppId },
    clientId: removed.clientId,
    summary: `${customApp?.name ?? removed.customAppId} removed from ${who}`,
    before: { customApp: customApp?.slug ?? removed.customAppId, appId: removed.appId ?? "every app" },
  });
  refresh();
  return { ok: true, message: t("customApps.removed", { who }) };
}
