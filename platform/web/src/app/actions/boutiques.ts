"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { recordStaffChange } from "@/lib/admin/audit";
import { clientFor, mayUseDashboard, type ClientContext } from "@/lib/auth/session";
import { getBlobStore } from "@/lib/blobs";
import { BOUTIQUE_LIMITS, BOUTIQUE_MENU, boutiquePatch, getBoutique, listBoutiques, newBoutiqueInput, parseBoutiqueForm, parseBoutiqueStaff } from "@/lib/catalog/boutiques";
import { catalogSettings } from "@/lib/catalog/settings";
import { newId } from "@/lib/crypto/tokens";
import { getStore } from "@/lib/data";
import type { App } from "@/lib/data/types";
import { appPlan } from "@/lib/entitlements";
import { formValues, type FormState } from "@/lib/forms";
import { imageType } from "@/lib/images";
import { boutiquesOn } from "@/lib/market/plan";

/**
 * 289 Store › Boutiques: the owner adds and edits the boutiques selling in
 * their store (connector `catalog`) and their staff, who sign in to the
 * partner panel (/partner/[appId]) with their email. Adding one needs a plan
 * with marketplaces (lib/market/plan.ts `boutiquesOn`).
 */

const IMAGE_MAX_BYTES = 3 * 1024 * 1024;

async function requireStoreApp(): Promise<ClientContext & { app: App }> {
  const context = await clientFor("catalog");
  if (!context) redirect("/sign-in");
  if (!mayUseDashboard(context)) redirect("/pending");
  if (!context.app || context.app.connector?.kind !== "catalog") redirect("/dashboard");
  return context as ClientContext & { app: App };
}

function refresh() {
  revalidatePath("/dashboard/catalog", "layout");
}

const idOf = (formData: FormData, name: string) => {
  const n = Number(formData.get(name));
  return Number.isSafeInteger(n) && n > 0 ? n : null;
};

async function picture(context: ClientContext, file: FormDataEntryValue | null, now: Date): Promise<{ assetId: string | null } | { error: string }> {
  if (!file || typeof file === "string" || file.size === 0) return { assetId: null };
  if (file.size > IMAGE_MAX_BYTES) return { error: "The picture can be up to 3 MB." };
  const data = Buffer.from(await file.arrayBuffer());
  const type = imageType(data);
  if (!type) return { error: "Pictures must be PNG or JPEG files." };
  const assetId = newId();
  const blobKey = `assets/${context.client.id}/${assetId}.${type.extension}`;
  await getBlobStore().put(blobKey, data, type.contentType);
  await (await getStore()).createAsset({ id: assetId, clientId: context.client.id, kind: "product_image", blobKey, contentType: type.contentType, size: data.length, createdAt: now });
  return { assetId };
}

export async function saveBoutiqueAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireStoreApp();
  const { app } = context;
  const store = await getStore();
  const now = new Date();
  const values = formValues(formData);
  const id = idOf(formData, "boutique");
  const existing = id !== null ? await getBoutique(store, app.id, id) : null;
  if (id !== null && !existing) return { message: "This boutique doesn't exist anymore." };
  // A new one needs the plan; the ones there stay editable.
  if (!existing && !boutiquesOn(app, await appPlan(store, context.license, now))) return { message: "Boutiques come with the marketplace plans.", values };
  // Checkboxes: unchecked ones aren't sent.
  const parsed = parseBoutiqueForm({ ...values, active: formData.get("active") === "on", paused: formData.get("paused") === "on" }, catalogSettings(app).currency);
  if (!parsed.ok) return { errors: parsed.errors, values };
  const all = await listBoutiques(store, app.id);
  if (!existing && all.length >= BOUTIQUE_LIMITS.boutiques) return { message: "You can have up to 200 boutiques.", values };
  const logo = await picture(context, formData.get("logo"), now);
  if ("error" in logo) return { errors: { logo: logo.error }, values };
  const cover = await picture(context, formData.get("cover"), now);
  if ("error" in cover) return { errors: { cover: cover.error }, values };
  const logoAssetId = logo.assetId ?? (formData.get("removeLogo") === "on" ? null : (existing?.logoAssetId ?? null));
  const coverAssetId = cover.assetId ?? (formData.get("removeCover") === "on" ? null : (existing?.coverAssetId ?? null));
  if (existing) {
    await store.updateRestaurant(app.id, existing.id, { ...boutiquePatch(parsed.value), logoAssetId, coverAssetId }, now);
    // A boutique hidden: its staff's panel sessions end.
    if (!parsed.value.active && existing.active) for (const s of await store.listRestaurantStaff(app.id, existing.id)) await store.deleteVendorWebSessionsOfStaff(app.id, s.id);
    await recordStaffChange(context, `Edited the boutique ${parsed.value.name}`);
    refresh();
    return { ok: true, message: "Saved.", values };
  }
  const position = all.reduce((max, r) => Math.max(max, r.position), 0) + 1;
  const created = await store.createRestaurant(newBoutiqueInput(app.id, parsed.value, position, { logoAssetId, coverAssetId }), BOUTIQUE_MENU, now);
  await recordStaffChange(context, `Added the boutique ${parsed.value.name}`);
  refresh();
  redirect(`/dashboard/catalog/boutiques/${created.id}?added=1`);
}

export async function deleteBoutiqueAction(formData: FormData): Promise<void> {
  const context = await requireStoreApp();
  const store = await getStore();
  const boutique = await getBoutique(store, context.app.id, idOf(formData, "boutique") ?? 0);
  if (!boutique) return;
  for (const s of await store.listRestaurantStaff(context.app.id, boutique.id)) await store.deleteVendorWebSessionsOfStaff(context.app.id, s.id);
  // Its products stay, as the store's own (the foreign key's ON DELETE SET NULL).
  await store.deleteRestaurant(context.app.id, boutique.id);
  await recordStaffChange(context, `Deleted the boutique ${boutique.name}`);
  refresh();
  redirect("/dashboard/catalog/boutiques");
}

export async function addBoutiqueStaffAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireStoreApp();
  const { app } = context;
  const store = await getStore();
  const values = formValues(formData);
  const boutique = await getBoutique(store, app.id, idOf(formData, "boutique") ?? 0);
  if (!boutique) return { message: "This boutique doesn't exist anymore." };
  const parsed = parseBoutiqueStaff(values);
  if (!parsed.ok) return { errors: parsed.errors, values };
  if ((await store.listRestaurantStaff(app.id, boutique.id)).length >= BOUTIQUE_LIMITS.staff) return { message: "A boutique can have up to 20 staff.", values };
  const created = await store.createRestaurantStaff({ appId: app.id, restaurantId: boutique.id, name: parsed.value.name, phone: null, email: parsed.value.email, active: true, role: parsed.value.role }, new Date());
  if (!created.ok) return { errors: { email: "Someone at your boutiques already has this email." }, values };
  await recordStaffChange(context, `Added ${parsed.value.name} to the staff of ${boutique.name}`);
  refresh();
  return { ok: true, message: "Added. They can sign in to the partner panel with this email.", values: {} };
}

/** A staff member of one of the store's boutiques (never a marketplace's or another app's). */
async function boutiqueStaffOf(app: App, formData: FormData) {
  const store = await getStore();
  const id = idOf(formData, "id");
  if (id === null) return null;
  const member = (await store.listRestaurantStaff(app.id)).find((s) => s.id === id);
  if (!member || !(await getBoutique(store, app.id, member.restaurantId))) return null;
  return member;
}

export async function setBoutiqueStaffActiveAction(formData: FormData): Promise<void> {
  const context = await requireStoreApp();
  const member = await boutiqueStaffOf(context.app, formData);
  if (!member) return;
  const store = await getStore();
  const active = formData.get("active") === "true";
  await store.updateRestaurantStaff(context.app.id, member.id, { active }, new Date());
  if (!active) await store.deleteVendorWebSessionsOfStaff(context.app.id, member.id);
  refresh();
}

export async function deleteBoutiqueStaffAction(formData: FormData): Promise<void> {
  const context = await requireStoreApp();
  const member = await boutiqueStaffOf(context.app, formData);
  if (!member) return;
  const store = await getStore();
  await store.deleteVendorWebSessionsOfStaff(context.app.id, member.id);
  await store.deleteRestaurantStaff(context.app.id, member.id);
  await recordStaffChange(context, "Removed a person from a boutique's staff");
  refresh();
}
