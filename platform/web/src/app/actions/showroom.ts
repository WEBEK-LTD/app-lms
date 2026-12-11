"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { recordStaffChange } from "@/lib/admin/audit";
import { clientFor, mayUseDashboard, type ClientContext } from "@/lib/auth/session";
import { getBlobStore } from "@/lib/blobs";
import { formatCents, parsePrice } from "@/lib/catalog/money";
import { newId } from "@/lib/crypto/tokens";
import { getStore } from "@/lib/data";
import type { App, ShowroomInquiryStatus, ShowroomSellStatus, ShowroomVehicleStatus } from "@/lib/data/types";
import { SHOWROOM_SELL_STATUSES, SHOWROOM_VEHICLE_STATUSES } from "@/lib/data/types";
import { formValues, type FormState } from "@/lib/forms";
import { imageType } from "@/lib/images";
import { vehicleTitle } from "@/lib/showroom/catalog";
import { parseShowroomSettingsForm, parseVehicleForm } from "@/lib/showroom/forms";
import { tellShowroom } from "@/lib/showroom/notify";
import { freeCheck } from "@/lib/showroom/pricing";
import { rentalStepPatch, type RentalStep } from "@/lib/showroom/rentals";
import { SHOWROOM_LIMITS, showroomSettingsOf } from "@/lib/showroom/settings";
import type { TeamPermission } from "@/lib/team/permissions";

/**
 * 260 The Cars, Rentals, Test drives, Cars offered, Inquiries and Showroom
 * settings pages of car showroom projects. Payment keys are saved with the
 * shop's actions (app/actions/catalog.ts); a rental paid in the app is
 * confirmed by the paid order (lib/catalog/payment.ts).
 */

const PICTURE_MAX_BYTES = 3 * 1024 * 1024;

async function requireShowroomApp(permission: TeamPermission): Promise<ClientContext & { app: App }> {
  const context = await clientFor(permission);
  if (!context) redirect("/sign-in");
  if (!mayUseDashboard(context)) redirect("/pending");
  if (!context.app || context.app.connector?.kind !== "showroom") redirect("/dashboard");
  return context as ClientContext & { app: App };
}

function refresh() {
  for (const path of ["/dashboard/showroom", "/studio/project/showroom"]) revalidatePath(path, "layout");
}

const idOf = (formData: FormData, name = "id") => {
  const n = Number(formData.get(name));
  return Number.isSafeInteger(n) && n > 0 ? n : null;
};

const textOf = (formData: FormData, name: string, max: number) => {
  const value = String(formData.get(name) ?? "").trim();
  return value ? value.slice(0, max) : null;
};

/** The photos chosen (PNG or JPEG, up to 3 MB each), kept as assets. */
async function photos(context: ClientContext, files: FormDataEntryValue[], now: Date): Promise<{ ids: string[] } | { error: string }> {
  const ids: string[] = [];
  for (const file of files) {
    if (!file || typeof file === "string" || file.size === 0) continue;
    if (file.size > PICTURE_MAX_BYTES) return { error: "Each photo can be up to 3 MB." };
    const data = Buffer.from(await file.arrayBuffer());
    const type = imageType(data);
    if (!type) return { error: "Photos must be PNG or JPEG files." };
    const assetId = newId();
    const blobKey = `assets/${context.client.id}/${assetId}.${type.extension}`;
    await getBlobStore().put(blobKey, data, type.contentType);
    await (await getStore()).createAsset({ id: assetId, clientId: context.client.id, kind: "product_image", blobKey, contentType: type.contentType, size: data.length, createdAt: now });
    ids.push(assetId);
  }
  return { ids };
}

// Cars

export async function saveShowroomVehicleAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireShowroomApp("catalog");
  const { app } = context;
  const store = await getStore();
  const values = formValues(formData);
  const now = new Date();
  const id = formData.get("id") ? idOf(formData) : null;
  const existing = id !== null ? await store.getShowroomVehicle(app.id, id) : null;
  if (formData.get("id") && !existing) return { message: "This car doesn't exist anymore." };
  const settings = showroomSettingsOf(await store.getShowroomSettings(app.id), app);
  const parsed = parseVehicleForm(values, settings.currency, now);
  if (!parsed.ok) return { errors: parsed.errors, values };
  const all = await store.listShowroomVehicles(app.id);
  if (!existing && all.length >= SHOWROOM_LIMITS.vehicles) return { message: "You have as many cars as a showroom can have. Delete sold ones first.", values };
  const added = await photos(context, formData.getAll("photos"), now);
  if ("error" in added) return { errors: { photos: added.error }, values };
  const kept = [...(existing?.photos ?? []).filter((p) => formData.get(`removePhoto_${p}`) !== "on"), ...added.ids].slice(0, SHOWROOM_LIMITS.photos);
  const title = vehicleTitle(parsed.value);
  if (existing) {
    await store.updateShowroomVehicle(app.id, existing.id, { ...parsed.value, photos: kept, sample: false }, now);
    await recordStaffChange(context, `Edited the car "${title}"`);
    refresh();
    return { ok: true, message: "Saved.", values };
  }
  const position = all.reduce((max, v) => Math.max(max, v.position), 0) + 1;
  const made = await store.createShowroomVehicle({ appId: app.id, ...parsed.value, photos: kept, position, sample: false }, now);
  await recordStaffChange(context, `Added the car "${title}"`);
  refresh();
  redirect(`/dashboard/showroom/vehicles/${made.id}`);
}

export async function deleteShowroomVehicleAction(formData: FormData): Promise<void> {
  const context = await requireShowroomApp("catalog");
  const store = await getStore();
  const id = idOf(formData);
  const vehicle = id ? await store.getShowroomVehicle(context.app.id, id) : null;
  if (!vehicle) return;
  // Its rentals, test drives and inquiries keep the car's name and photo (their own copy).
  await store.deleteShowroomVehicle(context.app.id, vehicle.id);
  await recordStaffChange(context, `Deleted the car "${vehicleTitle(vehicle)}"`);
  refresh();
  if (formData.get("back") === "list") redirect("/dashboard/showroom/vehicles");
}

export async function moveShowroomVehicleAction(formData: FormData): Promise<void> {
  const context = await requireShowroomApp("catalog");
  const store = await getStore();
  const id = idOf(formData);
  const step = formData.get("step") === "up" ? -1 : 1;
  const all = await store.listShowroomVehicles(context.app.id);
  const i = all.findIndex((v) => v.id === id);
  const j = i + step;
  if (i < 0 || j < 0 || j >= all.length) return;
  const order = [...all];
  [order[i], order[j]] = [order[j]!, order[i]!];
  const now = new Date();
  for (const [position, vehicle] of order.entries()) if (vehicle.position !== position + 1) await store.updateShowroomVehicle(context.app.id, vehicle.id, { position: position + 1 }, now);
  refresh();
}

/** The car's status from the list: sold, reserved, available again, or rented out (off the road). */
export async function setShowroomVehicleStatusAction(formData: FormData): Promise<void> {
  const context = await requireShowroomApp("catalog");
  const store = await getStore();
  const id = idOf(formData);
  const status = String(formData.get("status") ?? "") as ShowroomVehicleStatus;
  const vehicle = id ? await store.getShowroomVehicle(context.app.id, id) : null;
  if (!vehicle || !(SHOWROOM_VEHICLE_STATUSES as readonly string[]).includes(status)) return;
  const fits = vehicle.listing === "rent" ? status === "available" || status === "rented" : status !== "rented";
  if (!fits || vehicle.status === status) return;
  await store.updateShowroomVehicle(context.app.id, vehicle.id, { status }, new Date());
  await recordStaffChange(context, `Marked the car "${vehicleTitle(vehicle)}" ${status}`);
  refresh();
}

// Settings

export async function saveShowroomSettingsAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireShowroomApp("settings");
  const store = await getStore();
  const values = formValues(formData);
  const saved = showroomSettingsOf(await store.getShowroomSettings(context.app.id), context.app);
  const parsed = parseShowroomSettingsForm(values, saved);
  if (!parsed.ok) return { errors: parsed.errors, values };
  await store.saveShowroomSettings(context.app.id, parsed.value, new Date());
  await recordStaffChange(context, "Edited the showroom settings");
  refresh();
  return { ok: true, message: "Saved.", values };
}

// Rentals

const RENTAL_STEPS: readonly RentalStep[] = ["mark_paid", "picked_up", "returned", "security_returned", "refunded", "cancel"];

/** A step on a rental: paid another way, picked up, returned, its security deposit given back, its refund made, or cancelled (the customer told). */
export async function showroomRentalAction(formData: FormData): Promise<void> {
  const context = await requireShowroomApp("orders");
  const { app } = context;
  const store = await getStore();
  const id = idOf(formData);
  const step = String(formData.get("step") ?? "") as RentalStep;
  const rental = id ? await store.getShowroomRental(app.id, id) : null;
  if (!rental || !RENTAL_STEPS.includes(step)) return;
  const now = new Date();
  const planned = rentalStepPatch(rental, step, now, textOf(formData, "reason", 300));
  if (!planned) return;
  const r = await store.updateShowroomRental(app.id, rental.id, planned.patch, { statuses: planned.statuses, ...(planned.check ? { check: (others) => freeCheck(rental)(others) } : {}) }, now);
  if (!r.ok) redirect(`/dashboard/showroom/rentals/${rental.id}?refused=${r.reason === "not_available" ? "taken" : "changed"}`);
  await recordStaffChange(context, `Rental ${rental.reference}: ${step.replace(/_/g, " ")}`);
  if (step === "mark_paid") await tellShowroom(store, app, { rental: r.rental }, "rental_confirmed", r.rental.reference, "", now);
  if (step === "cancel") await tellShowroom(store, app, { rental: r.rental }, "rental_cancelled", r.rental.reference, r.rental.cancellation?.reason ?? "", now);
  refresh();
}

// Test drives

/** Confirm, done or cancel a test drive, with a word to the customer. */
export async function showroomTestDriveAction(formData: FormData): Promise<void> {
  const context = await requireShowroomApp("orders");
  const { app } = context;
  const store = await getStore();
  const id = idOf(formData);
  const op = String(formData.get("op") ?? "");
  const drive = id ? await store.getShowroomTestDrive(app.id, id) : null;
  if (!drive) return;
  const reply = textOf(formData, "reply", 500);
  const now = new Date();
  const next = op === "confirm" && drive.status === "requested" ? "confirmed" : op === "complete" && drive.status === "confirmed" ? "completed" : op === "cancel" && (drive.status === "requested" || drive.status === "confirmed") ? "cancelled" : null;
  if (!next) return;
  const done = await store.updateShowroomTestDrive(app.id, drive.id, { status: next, ...(reply ? { reply } : {}) }, now);
  if (!done) return;
  await recordStaffChange(context, `Test drive #${drive.id}: ${next}`);
  const what = `${drive.vehicle.make} ${drive.vehicle.model}`;
  if (next === "confirmed") await tellShowroom(store, app, { testDrive: done }, "test_drive_confirmed", what, reply ?? "", now);
  if (next === "cancelled") await tellShowroom(store, app, { testDrive: done }, "test_drive_cancelled", what, reply ?? "", now);
  refresh();
}

// Cars offered

/** A car offered to the showroom: its status, an offer, a reply. */
export async function showroomSellAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireShowroomApp("messages");
  const { app } = context;
  const store = await getStore();
  const values = formValues(formData);
  const id = idOf(formData);
  const request = id ? await store.getShowroomSellRequest(app.id, id) : null;
  if (!request) return { message: "This request doesn't exist anymore." };
  const status = String(formData.get("status") ?? request.status) as ShowroomSellStatus;
  if (!(SHOWROOM_SELL_STATUSES as readonly string[]).includes(status)) return { errors: { status: "Choose a status." }, values };
  const offerText = String(formData.get("offer") ?? "").trim();
  const offerCents = offerText ? parsePrice(offerText, request.currency) : null;
  if (offerText && (offerCents === null || offerCents <= 0)) return { errors: { offer: "Enter a price, like 150 or 150.50." }, values };
  if (status === "offer_made" && offerCents === null && request.offerCents === null) return { errors: { offer: "Enter your offer." }, values };
  const reply = textOf(formData, "reply", 1000);
  const now = new Date();
  const newOffer = offerCents !== null && offerCents !== request.offerCents;
  const done = await store.updateShowroomSellRequest(app.id, request.id, { status: newOffer ? "offer_made" : status, ...(offerCents !== null ? { offerCents } : {}), ...(reply !== null ? { reply } : {}) }, now);
  if (!done) return { message: "This request doesn't exist anymore." };
  await recordStaffChange(context, `Car offered #${request.id}: ${done.status}`);
  const what = `${request.make} ${request.model}`;
  if (newOffer) await tellShowroom(store, app, { sell: done }, "sell_offer", what, formatCents(offerCents!, request.currency, "en"), now);
  else if (reply && reply !== request.reply) await tellShowroom(store, app, { sell: done }, "sell_reply", what, "", now);
  refresh();
  return { ok: true, message: "Saved.", values };
}

// Inquiries

/** An answer to an inquiry (the customer told), or the inquiry closed. */
export async function showroomInquiryAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireShowroomApp("messages");
  const { app } = context;
  const store = await getStore();
  const values = formValues(formData);
  const id = idOf(formData);
  const inquiry = id ? await store.getShowroomInquiry(app.id, id) : null;
  if (!inquiry) return { message: "This inquiry doesn't exist anymore." };
  const now = new Date();
  if (formData.get("op") === "close" || formData.get("op") === "reopen") {
    const status: ShowroomInquiryStatus = formData.get("op") === "close" ? "closed" : inquiry.reply ? "answered" : "new";
    await store.updateShowroomInquiry(app.id, inquiry.id, { status }, now);
    refresh();
    return { ok: true, message: "Saved.", values };
  }
  const reply = textOf(formData, "reply", 2000);
  if (!reply) return { errors: { reply: "Write your answer." }, values };
  const done = await store.updateShowroomInquiry(app.id, inquiry.id, { status: "answered", reply, repliedAt: now.toISOString() }, now);
  if (!done) return { message: "This inquiry doesn't exist anymore." };
  await recordStaffChange(context, `Answered inquiry #${inquiry.id}`);
  await tellShowroom(store, app, { inquiry: done }, "inquiry_answered", inquiry.vehicle ? `${inquiry.vehicle.make} ${inquiry.vehicle.model}` : app.appName ?? "", "", now);
  refresh();
  return { ok: true, message: "Your answer was sent.", values };
}
