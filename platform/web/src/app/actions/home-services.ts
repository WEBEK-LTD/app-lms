"use server";

import { revalidatePath } from "next/cache";
import { recordStaffChange } from "@/lib/admin/audit";
import { paymentsSetUp } from "@/lib/catalog/settings";
import { getBlobStore } from "@/lib/blobs";
import { newId } from "@/lib/crypto/tokens";
import { dashboardText } from "@/lib/dashboard-lang";
import { getStore } from "@/lib/data";
import { courierPlistProblem } from "@/lib/delivery/courier-app";
import { saveSecondAppIcon } from "@/lib/delivery/second-app-icon";
import { DELIVERY_LIMITS, deliverySettingsOf } from "@/lib/delivery/settings";
import { formValues, type FormState } from "@/lib/forms";
import { hsAction, settingsOf, type HsDesk } from "@/lib/home-services/access";
import { answerHsComplaint, cancelHsOrder, deleteHsPro, deleteHsService, giveHsOrder, HS_PICTURE_MAX, moveHsPro, moveHsService, recordHsMoney, saveHsPicture, saveHsPro, saveHsService, saveHsSettings, setHsProStatus, type HsDone, type HsOffice } from "@/lib/home-services/office";
import { getHomeServicesStore } from "@/lib/home-services/store/server";
import type { HsProStatus } from "@/lib/home-services/types";

/**
 * 331 The home services company's pages. Requests and professionals are the
 * team's orders, the services its catalog, complaints its messages; what is
 * between the company and its professionals, and its settings, the owner's
 * and managers'.
 */

export type HsReply<T = object> = HsDone<T>;

const no = (reason: string) => ({ ok: false as const, reason });
const officeOf = async (desk: HsDesk): Promise<HsOffice> => ({ hs: await getHomeServicesStore(), data: await getStore(), app: desk.app, settings: await settingsOf(desk.app), now: new Date(), log: (what) => recordStaffChange(desk.context, what) });

async function done<T>(result: Promise<HsReply<T>>): Promise<HsReply<T>> {
  const reply = await result;
  if (reply.ok) for (const path of ["/dashboard/home-services", "/studio/project/home-services"]) revalidatePath(path, "layout");
  return reply;
}

/** One picture (the browser makes a large one smaller first). */
export async function uploadHsPictureAction(formData: FormData): Promise<HsReply<{ id: string }>> {
  const { context } = await hsAction("catalog");
  const file = formData.get("file");
  if (!file || typeof file === "string" || file.size === 0) return no("photo");
  if (file.size > HS_PICTURE_MAX) return no("photoBig");
  return saveHsPicture(await getStore(), context.client.id, Buffer.from(await file.arrayBuffer()), new Date());
}

export async function saveHsServiceAction(id: number | null, input: unknown): Promise<HsReply<{ id: number }>> {
  return done(saveHsService(await officeOf(await hsAction("catalog")), id, input));
}
export async function moveHsServiceAction(id: number, by: -1 | 1): Promise<HsReply> {
  return done(moveHsService(await officeOf(await hsAction("catalog")), id, by === -1 ? -1 : 1));
}
export async function deleteHsServiceAction(id: number): Promise<HsReply> {
  return done(deleteHsService(await officeOf(await hsAction("catalog")), id));
}

export async function saveHsProAction(id: number | null, input: unknown): Promise<HsReply<{ id: number }>> {
  return done(saveHsPro(await officeOf(await hsAction("catalog")), id, input));
}
export async function setHsProStatusAction(id: number, status: Exclude<HsProStatus, "waiting">, reason: string | null = null): Promise<HsReply> {
  if (!["active", "paused", "refused"].includes(status)) return no("gone");
  return done(setHsProStatus(await officeOf(await hsAction("catalog")), id, status, reason));
}
export async function deleteHsProAction(id: number): Promise<HsReply> {
  return done(deleteHsPro(await officeOf(await hsAction("catalog")), id));
}
export async function moveHsProAction(id: number, at: { lat: number; lng: number }): Promise<HsReply> {
  return done(moveHsPro(await officeOf(await hsAction("catalog")), id, at));
}

export async function giveHsOrderAction(id: number, input: unknown): Promise<HsReply> {
  return done(giveHsOrder(await officeOf(await hsAction("orders")), id, input));
}
export async function cancelHsOrderAction(id: number): Promise<HsReply> {
  return done(cancelHsOrder(await officeOf(await hsAction("orders")), id));
}

export async function answerHsComplaintAction(id: number, reply: string, close: boolean): Promise<HsReply> {
  return done(answerHsComplaint(await officeOf(await hsAction("messages")), id, String(reply ?? ""), close === true));
}

export async function recordHsMoneyAction(proId: number, input: unknown): Promise<HsReply> {
  return done(recordHsMoney(await officeOf(await hsAction("settings")), proId, input));
}
export async function saveHsSettingsAction(input: unknown): Promise<HsReply> {
  const desk = await hsAction("settings");
  return done(saveHsSettings(await officeOf(desk), input, paymentsSetUp(desk.app)));
}

/** The most a GoogleService-Info.plist may weigh. */
const PLIST_MAX = 64 * 1024;

/** 331.6 The professionals' own app: its name, its icon and its iPhone notifications' file, kept as the drivers' app's are. */
export async function saveHsAppAction(_: FormState, formData: FormData): Promise<FormState> {
  const desk = await hsAction("settings");
  const { app, context } = desk;
  const store = await getStore();
  const now = new Date();
  const values = formValues(formData);
  const settings = { ...deliverySettingsOf(await store.getDeliverySettings(app.id)) };
  const name = String(formData.get("proAppName") ?? "").trim();
  if (name.length > DELIVERY_LIMITS.courierAppName) return { errors: { proAppName: (await dashboardText()).t("homeServices.e_long") }, values };
  settings.courierAppName = name || null;
  const icon = await saveSecondAppIcon(store, context.client.id, formData.get("proIcon"), now);
  if ("error" in icon) return { errors: { proIcon: icon.error }, values };
  if (icon.assetId) settings.courierIconAssetId = icon.assetId;
  else if (formData.get("removeProIcon") === "on") settings.courierIconAssetId = null;
  const plist = formData.get("proFirebaseIos");
  if (plist && typeof plist !== "string" && plist.size > 0) {
    if (!app.iosBundleId) return { errors: { proFirebaseIos: "Add your app's bundle ID in Publishing first." }, values };
    if (plist.size > PLIST_MAX) return { errors: { proFirebaseIos: "This file is too large for a GoogleService-Info.plist." }, values };
    const data = Buffer.from(await plist.arrayBuffer());
    const problem = courierPlistProblem(data.toString("utf8"), app.iosBundleId, "driver");
    if (problem) return { errors: { proFirebaseIos: problem }, values };
    const id = newId();
    const blobKey = `assets/${context.client.id}/${id}.plist`;
    await getBlobStore().put(blobKey, data, "application/xml");
    await store.createAsset({ id, clientId: context.client.id, kind: "firebase_ios", blobKey, contentType: "application/xml", size: data.length, createdAt: now });
    settings.courierFirebaseIosAssetId = id;
  }
  await store.saveDeliverySettings(app.id, settings, now);
  await recordStaffChange(context, "Changed the professionals' app");
  revalidatePath("/dashboard/home-services", "layout");
  revalidatePath("/studio/project/home-services", "layout");
  return { ok: true, values };
}
