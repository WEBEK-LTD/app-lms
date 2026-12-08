"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { recordAudit } from "@/lib/admin/audit";
import { appLabel } from "@/lib/app/label";
import { requireAdmin } from "@/lib/auth/session";
import { customAppKit } from "@/lib/custom-apps";
import { isKitImageKey, KIT_DRAFT_FIELDS, KIT_IMAGE_PREFIX, KIT_LANGS, KIT_TEXT_FIELDS, KIT_TEXT_LIMITS, KIT_URL_FIELDS, type CustomAppKitChanges } from "@/lib/custom-apps/kit";
import { isKnownCustomApp } from "@/lib/custom-apps/known";
import { getBlobStore } from "@/lib/blobs";
import { imageType } from "@/lib/images";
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
    const customApp: CustomApp = { id: newId(), ...fields, kit: null, createdAt: now, updatedAt: now };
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

// Store kit (Admin › Custom apps › Store kit)

const KIT_IMAGE_BYTES = 8 * 1024 * 1024;

function refreshKit(id: string): void {
  revalidatePath(`/admin/custom-apps/${id}/kit`);
  revalidatePath("/admin/custom-apps");
}

/**
 * Saves the kit's texts, links and drafts. What equals the repository's is
 * not kept as a change, so the repository's later edits still show.
 */
export async function saveKitTextsAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("custom_apps.manage");
  const store = await getStore();
  const customApp = await store.getCustomApp(text(formData, "customAppId"));
  if (!customApp) return { message: t("customApps.errNotFound") };
  const defaults = customAppKit({ slug: customApp.slug, kit: null });
  const value = (name: string) => String(formData.get(name) ?? "").replace(/\r\n/g, "\n").trim();
  const errors: Record<string, string> = {};
  const texts: NonNullable<CustomAppKitChanges["texts"]> = {};
  for (const lang of KIT_LANGS) {
    for (const field of KIT_TEXT_FIELDS) {
      const v = value(`text.${lang}.${field}`);
      const limit = KIT_TEXT_LIMITS[field];
      if (limit && field !== "keywords" && v.length > limit) errors[`text.${lang}.${field}`] = t("customApps.errTooLong", { limit });
      if (field === "keywords" && new TextEncoder().encode(v).length > 100) errors[`text.${lang}.${field}`] = t("customApps.errTooLong", { limit: 100 });
      if (v !== defaults.texts[lang][field]) (texts[lang] ??= {})[field] = v;
    }
  }
  const urls: NonNullable<CustomAppKitChanges["urls"]> = {};
  for (const field of KIT_URL_FIELDS) {
    const v = value(`url.${field}`);
    if (v && !isSiteUrl(v)) errors[`url.${field}`] = t("customApps.errSiteUrl");
    if (v !== defaults.urls[field]) urls[field] = v;
  }
  const drafts: NonNullable<CustomAppKitChanges["drafts"]> = {};
  for (const field of KIT_DRAFT_FIELDS) {
    const v = value(`draft.${field}`).slice(0, 20_000);
    if (v !== defaults.drafts[field]) drafts[field] = v;
  }
  if (Object.keys(errors).length) {
    const values: Record<string, string> = {};
    for (const [key, v] of formData.entries()) if (typeof v === "string") values[key] = v;
    return { errors, values };
  }
  const kit: CustomAppKitChanges = { ...(customApp.kit ?? {}), texts, urls, drafts };
  await store.updateCustomApp(customApp.id, { kit: compactKit(kit) }, new Date());
  await recordAudit({ actor: admin, action: "custom_app.kit", target: { type: "custom_app", id: customApp.id }, summary: `${customApp.name}: store kit texts saved`, before: { texts: customApp.kit?.texts ?? {}, urls: customApp.kit?.urls ?? {} }, after: { texts, urls } });
  refreshKit(customApp.id);
  return { ok: true, message: t("customApps.saved") };
}

/** Replaces one image of the kit (a PNG or JPEG), or with `reset` puts the repository's back. */
export async function replaceKitImageAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("custom_apps.manage");
  const store = await getStore();
  const customApp = await store.getCustomApp(text(formData, "customAppId"));
  const key = text(formData, "key");
  if (!customApp || !isKitImageKey(key)) return { message: t("customApps.errNotFound") };
  const images = { ...(customApp.kit?.images ?? {}) };
  if (formData.get("reset") === "1") {
    delete images[key];
  } else {
    const file = formData.get("image");
    if (!(file instanceof File) || file.size === 0) return { message: t("customApps.errImage") };
    if (file.size > KIT_IMAGE_BYTES) return { message: t("customApps.errImageSize") };
    const data = Buffer.from(await file.arrayBuffer());
    const type = imageType(data);
    if (!type) return { message: t("customApps.errImage") };
    const name = `${randomUUID()}.${type.extension}`;
    await getBlobStore().put(`${KIT_IMAGE_PREFIX}${name}`, data, type.contentType);
    images[key] = name;
  }
  await store.updateCustomApp(customApp.id, { kit: compactKit({ ...(customApp.kit ?? {}), images }) }, new Date());
  await recordAudit({ actor: admin, action: "custom_app.kit", target: { type: "custom_app", id: customApp.id }, summary: `${customApp.name}: store kit image ${key} ${formData.get("reset") === "1" ? "back to the original" : "replaced"}` });
  refreshKit(customApp.id);
  return { ok: true, message: t("customApps.saved") };
}

/** The changes without empty parts: null when nothing is changed. */
function compactKit(kit: CustomAppKitChanges): CustomAppKitChanges | null {
  const texts = Object.fromEntries(Object.entries(kit.texts ?? {}).filter(([, v]) => v && Object.keys(v).length));
  const out: CustomAppKitChanges = {
    ...(Object.keys(texts).length ? { texts } : {}),
    ...(kit.urls && Object.keys(kit.urls).length ? { urls: kit.urls } : {}),
    ...(kit.drafts && Object.keys(kit.drafts).length ? { drafts: kit.drafts } : {}),
    ...(kit.images && Object.keys(kit.images).length ? { images: kit.images } : {}),
  };
  return Object.keys(out).length ? out : null;
}
