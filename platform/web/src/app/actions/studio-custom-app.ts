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
import { checkLook, editorOf, lookImageFolder, lookImageKey, lookImageNames, lookImagePath, needsPublish, staleLookImageKeys } from "@/lib/custom-apps/editor";
import { getStore } from "@/lib/data";
import type { FormState } from "@/lib/forms";
import { imageSize, imageType } from "@/lib/images";
import { dashboardText } from "@/lib/dashboard-lang";

/**
 * 257 Studio for an app built from a custom app: the client's changes to the
 * fields its editor.json declares, saved for the app (only what differs from
 * the defaults) and read by the app live. Every save is in the audit log.
 */

const LOGO_BYTES = 1024 * 1024;
/** The widest or tallest logo, in pixels. */
const LOGO_SIDE = 4096;
/** An app's logos kept at most (uploaded and not saved yet ones included): past it, those it doesn't show go first. */
const LOGO_KEPT = 10;

/** Removes the app's logos that its saved look doesn't show (all but `keep` too). Never fails a save. */
async function removeStaleLogos(appId: string, shown: string[], keep: string[] = []): Promise<void> {
  try {
    const blobs = getBlobStore();
    const stale = staleLookImageKeys(appId, await blobs.list(lookImageFolder(appId)), [...shown, ...keep]);
    await Promise.all(stale.map((key) => blobs.delete(key)));
  } catch (error) {
    console.error("custom-app logos: cleanup failed", error);
  }
}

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
  const before = await store.getCustomAppLook(app.id);
  const saved = before && before.customAppId === customApp.id ? before.values : null;
  const { changes, errors } = checkLook(schema, input, app.siteUrl || customApp.siteUrl, { appId: app.id, saved });
  if (Object.keys(errors).length) {
    return {
      message: Object.values(errors).includes("selling") ? t("customLook.errSelling") : Object.values(errors).includes("site") ? t("customLook.errSite") : t("customLook.errInvalid"),
      errors: Object.fromEntries(Object.entries(errors).map(([k, v]) => [k, t(`customLook.err_${v}`)])),
    };
  }
  const message = needsPublish(schema, changes) ? t("customLook.savedPublish") : t("customLook.saved");
  // Nothing changed (the same values sent again): nothing saved, nothing in the audit log.
  const unchanged = before ? before.customAppId === customApp.id && sameValues(before.values, changes) : Object.keys(changes).length === 0;
  if (unchanged) return { ok: true, message };
  // Who saved it: the Yallapp staff member working in the client's dashboard, else the client.
  const actor = context.staff ?? context.user;
  if (Object.keys(changes).length === 0) await store.deleteCustomAppLook(app.id);
  else await store.saveCustomAppLook({ appId: app.id, customAppId: customApp.id, values: changes, updatedAt: new Date(), updatedBy: actor.email });
  await recordAudit({
    actor,
    action: "custom_app.look",
    target: { type: "custom_app", id: customApp.id },
    clientId: app.clientId,
    summary: `${appLabel(app)}: ${customApp.name} changed in Studio`,
    before: before?.values ?? null,
    after: changes,
  });
  // A logo replaced or removed: its file goes too.
  await removeStaleLogos(app.id, lookImageNames(schema, changes));
  revalidatePath("/studio/editor");
  return { ok: true, message };
}

/** The same saved values, whatever the order of their keys. */
function sameValues(a: unknown, b: unknown): boolean {
  const sorted = (v: unknown): unknown =>
    Array.isArray(v) ? v.map(sorted) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v as Record<string, unknown>).sort(([x], [y]) => (x < y ? -1 : x > y ? 1 : 0)).map(([k, x]) => [k, sorted(x)])) : v;
  return JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
}

/** Puts a logo for the app's custom app (PNG or JPEG, up to 1 MB and 4096 pixels a side) and answers its address. */
export async function uploadCustomAppLogoAction(_: FormState, formData: FormData): Promise<FormState> {
  const found = await clientApp();
  if (!found.ok) return found.state;
  const { app, store, customApp } = found;
  const { t } = await dashboardText();
  const file = formData.get("image");
  if (!(file instanceof File) || file.size === 0) return { message: t("customLook.errImage") };
  if (file.size > LOGO_BYTES) return { message: t("customLook.errImageSize") };
  const data = Buffer.from(await file.arrayBuffer());
  if (data.length > LOGO_BYTES) return { message: t("customLook.errImageSize") };
  const type = imageType(data);
  if (!type || (type.extension !== "png" && type.extension !== "jpg")) return { message: t("customLook.errImage") };
  const size = imageSize(data);
  if (!size || size.width < 1 || size.height < 1) return { message: t("customLook.errImage") };
  if (size.width > LOGO_SIDE || size.height > LOGO_SIDE) return { message: t("customLook.errImageSize") };
  // Tied to its app: its name starts with the app's ID, and it's kept in the app's folder.
  const name = `${app.id}_${randomUUID()}.${type.extension}`;
  const blobs = getBlobStore();
  // Uploads never saved pile up no further than LOGO_KEPT: past it, the ones the saved look doesn't show go.
  const kept = await blobs.list(lookImageFolder(app.id)).catch(() => [] as string[]);
  if (kept.length >= LOGO_KEPT) {
    const look = await store.getCustomAppLook(app.id);
    await removeStaleLogos(app.id, look && look.customAppId === customApp.id ? lookImageNames(editorOf(customApp.slug), look.values) : []);
  }
  await blobs.put(lookImageKey(name), data, type.contentType);
  return { ok: true, values: { url: lookImagePath(name) } };
}

/** Admin › Custom apps: an app's Studio changes back to the custom app's defaults. */
export async function resetCustomAppLookAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("custom_apps.manage");
  const store = await getStore();
  const appId = String(formData.get("appId") ?? "");
  const before = await store.deleteCustomAppLook(appId);
  if (!before) return;
  // Its uploaded logos go with its changes.
  await removeStaleLogos(appId, []);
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
