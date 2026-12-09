"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { recordAudit } from "@/lib/admin/audit";
import { appLabel } from "@/lib/app/label";
import { requireAdmin, type ClientContext } from "@/lib/auth/session";
import { editorSession } from "@/lib/pages/editor-session";
import type { App } from "@/lib/data/types";
import type { DataStore } from "@/lib/data/store";
import { getBlobStore } from "@/lib/blobs";
import { customAppOf } from "@/lib/custom-apps";
import { checkLook, editorOf, LOOK_IMAGE_PREFIX, lookImagePath, needsPublish } from "@/lib/custom-apps/editor";
import { getStore } from "@/lib/data";
import type { FormState } from "@/lib/forms";
import { imageType } from "@/lib/images";
import { dashboardText } from "@/lib/dashboard-lang";

/**
 * 257 Studio for an app built from a custom app: the client's changes to the
 * fields its editor.json declares, saved for the app (only what differs from
 * the defaults) and read by the app live. Every save is in the audit log.
 */

const LOGO_BYTES = 1024 * 1024;

/** 258 Called by the Studio editor: why the person can't is the form's message (with `signedOut`), never a redirect. */
async function clientApp(): Promise<{ ok: true; context: ClientContext; app: App; store: DataStore; customApp: NonNullable<Awaited<ReturnType<typeof customAppOf>>> } | { ok: false; state: FormState & { signedOut?: true } }> {
  const access = await editorSession();
  if (!access.ok) return { ok: false, state: { message: access.errors[0], ...(access.signedOut ? { signedOut: true as const } : {}) } };
  const { context } = access;
  const app = context.app;
  const store = await getStore();
  const customApp = await customAppOf(store, app);
  if (!customApp) return { ok: false, state: { message: (await dashboardText()).t("customLook.errNoCustomApp") } };
  return { ok: true, context, app, store, customApp };
}

/** Saves the Studio fields of the app's custom app. */
export async function saveCustomAppLookAction(_: FormState, formData: FormData): Promise<FormState> {
  const found = await clientApp();
  if (!found.ok) return found.state;
  const { context, app, store, customApp } = found;
  const { t } = await dashboardText();
  let input: Record<string, unknown> = {};
  try {
    const parsed = JSON.parse(String(formData.get("values") ?? "{}"));
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) input = parsed as Record<string, unknown>;
  } catch {
    return { message: t("customLook.errInvalid") };
  }
  const schema = editorOf(customApp.slug);
  const { changes, errors } = checkLook(schema, input, app.siteUrl || customApp.siteUrl);
  if (Object.keys(errors).length) {
    return {
      message: Object.values(errors).includes("selling") ? t("customLook.errSelling") : Object.values(errors).includes("site") ? t("customLook.errSite") : t("customLook.errInvalid"),
      errors: Object.fromEntries(Object.entries(errors).map(([k, v]) => [k, t(`customLook.err_${v}`)])),
    };
  }
  const before = await store.getCustomAppLook(app.id);
  if (Object.keys(changes).length === 0) await store.deleteCustomAppLook(app.id);
  else await store.saveCustomAppLook({ appId: app.id, customAppId: customApp.id, values: changes, updatedAt: new Date(), updatedBy: context.user.email });
  await recordAudit({
    actor: context.staff ?? context.user,
    action: "custom_app.look",
    target: { type: "custom_app", id: customApp.id },
    clientId: app.clientId,
    summary: `${appLabel(app)}: ${customApp.name} changed in Studio`,
    before: before?.values ?? null,
    after: changes,
  });
  revalidatePath("/studio/editor");
  return { ok: true, message: needsPublish(schema, changes) ? t("customLook.savedPublish") : t("customLook.saved") };
}

/** Puts a logo for the app's custom app (PNG or JPEG, up to 1 MB) and answers its address. */
export async function uploadCustomAppLogoAction(_: FormState, formData: FormData): Promise<FormState> {
  const found = await clientApp();
  if (!found.ok) return found.state;
  const { t } = await dashboardText();
  const file = formData.get("image");
  if (!(file instanceof File) || file.size === 0) return { message: t("customLook.errImage") };
  if (file.size > LOGO_BYTES) return { message: t("customLook.errImageSize") };
  const data = Buffer.from(await file.arrayBuffer());
  const type = imageType(data);
  if (!type || (type.extension !== "png" && type.extension !== "jpg")) return { message: t("customLook.errImage") };
  const name = `${randomUUID()}.${type.extension}`;
  await getBlobStore().put(`${LOOK_IMAGE_PREFIX}${name}`, data, type.contentType);
  return { ok: true, values: { url: lookImagePath(name) } };
}

/** Admin › Custom apps: an app's Studio changes back to the custom app's defaults. */
export async function resetCustomAppLookAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("custom_apps.manage");
  const store = await getStore();
  const appId = String(formData.get("appId") ?? "");
  const before = await store.deleteCustomAppLook(appId);
  if (!before) return;
  const app = await store.getAppById(appId);
  await recordAudit({
    actor: admin,
    action: "custom_app.look_reset",
    target: { type: "custom_app", id: before.customAppId },
    clientId: app?.clientId ?? null,
    summary: `${app ? appLabel(app) : appId}: Studio changes back to the defaults`,
    before: before.values,
  });
  revalidatePath("/admin/custom-apps");
}
