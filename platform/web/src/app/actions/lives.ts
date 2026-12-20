"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { recordStaffChange } from "@/lib/admin/audit";
import { appZone } from "@/lib/analytics/zone";
import { clientFor, mayUseDashboard, type ClientContext } from "@/lib/auth/session";
import { runLiveRemindersOf } from "@/lib/catalog/live-reminders";
import { cancelLive, endLive, goLive, LIVE_LIMITS, LIVE_TEXTS, liveStatus, ownLiveProducts, parseLiveForm, pinLiveProduct, type LiveFields } from "@/lib/catalog/lives";
import { getStore } from "@/lib/data";
import type { App } from "@/lib/data/types";
import { appUrl, encryptionKey } from "@/lib/env";
import type { FormState } from "@/lib/forms";

/**
 * 289.17 Store › Live: the owner of a shop whose products are kept in
 * Yallapp (connector `catalog`) plans a live on YouTube or Facebook with the
 * products it shows, presses Go live once they are on (from 30 minutes
 * before its start), pins the product they show now and ends it; or cancels
 * it before it goes live (lib/catalog/lives.ts).
 */

async function requireLivesApp(): Promise<ClientContext & { app: App }> {
  const context = await clientFor("catalog");
  if (!context) redirect("/sign-in");
  if (!mayUseDashboard(context)) redirect("/pending");
  if (!context.app || context.app.connector?.kind !== "catalog") redirect("/dashboard");
  return context as ClientContext & { app: App };
}

function refresh() {
  revalidatePath("/dashboard/catalog", "layout");
  revalidatePath("/studio/project/catalog", "layout");
}

/** The form's values: the product picker's boxes, else the IDs typed. */
function liveValues(formData: FormData): Record<string, string> {
  const text = (name: string) => {
    const v = formData.get(name);
    return typeof v === "string" ? v : "";
  };
  const picked = formData.getAll("product").map(String).filter(Boolean);
  return { title: text("title"), link: text("link"), date: text("date"), time: text("time"), productIds: picked.length ? picked.join(",") : text("productIds"), cover: text("cover") };
}

/** The shop's own products only (never a gift add-on), and a cover that is one of its own ready pictures. */
async function ownLiveFields(app: App, fields: LiveFields): Promise<{ ok: true; value: LiveFields } | { ok: false; errors: Record<string, string> }> {
  const store = await getStore();
  const productIds = ownLiveProducts(fields.productIds, await store.listCatalogProducts(app.id));
  if (fields.coverMediaId) {
    const file = await store.getMediaFile(app.id, fields.coverMediaId);
    if (!file || file.kind !== "image" || file.status !== "ready") return { ok: false, errors: { cover: LIVE_TEXTS.cover } };
  }
  return { ok: true, value: { ...fields, productIds: productIds.slice(0, LIVE_LIMITS.products) } };
}

export async function addLiveAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireLivesApp();
  const { app } = context;
  const values = liveValues(formData);
  const now = new Date();
  const store = await getStore();
  const parsed = parseLiveForm(values, now, await appZone(store, app), { baseUrl: appUrl() });
  if (!parsed.ok) return { errors: parsed.errors, values };
  const own = await ownLiveFields(app, parsed.value);
  if (!own.ok) return { errors: own.errors, values };
  const upcoming = (await store.listStoreLives(app.id)).filter((l) => ["scheduled", "live"].includes(liveStatus(l, now))).length;
  if (upcoming >= LIVE_LIMITS.upcoming) return { message: LIVE_TEXTS.tooMany, values };
  await store.createStoreLive({ appId: app.id, ...own.value, startedAt: null, endedAt: null, cancelledAt: null, pinnedProductId: null, createdAt: now, updatedAt: now });
  await recordStaffChange(context, `Added the live "${own.value.title}"`);
  refresh();
  return { ok: true, message: LIVE_TEXTS.added };
}

/** Changes a live that hasn't ended and wasn't cancelled; once it is on, its start stays. */
export async function updateLiveAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireLivesApp();
  const { app } = context;
  const id = Number(formData.get("id"));
  const values = liveValues(formData);
  const now = new Date();
  const store = await getStore();
  const live = Number.isSafeInteger(id) ? await store.getStoreLive(app.id, id) : null;
  if (!live || !["scheduled", "live"].includes(liveStatus(live, now))) return { message: LIVE_TEXTS.gone, values };
  const parsed = parseLiveForm(values, now, await appZone(store, app), { baseUrl: appUrl(), editing: true });
  if (!parsed.ok) return { errors: parsed.errors, values };
  const own = await ownLiveFields(app, parsed.value);
  if (!own.ok) return { errors: own.errors, values };
  const scheduled = liveStatus(live, now) === "scheduled";
  // A new start must be from an hour ago on, as for a new live.
  if (scheduled && own.value.startsAt.getTime() !== live.startsAt.getTime() && own.value.startsAt.getTime() < now.getTime() - 3_600_000) return { errors: { when: LIVE_TEXTS.past }, values };
  const startsAt = scheduled ? own.value.startsAt : live.startsAt;
  // The pinned product stays only while it is still one of the live's.
  const pinnedProductId = live.pinnedProductId !== null && own.value.productIds.includes(live.pinnedProductId) ? live.pinnedProductId : null;
  await store.updateStoreLive(app.id, live.id, { ...own.value, startsAt, pinnedProductId, updatedAt: now });
  await recordStaffChange(context, `Changed the live "${own.value.title}"`);
  refresh();
  return { ok: true, message: LIVE_TEXTS.saved, values };
}

/** "Now showing": pins one of the live's products while it is on (`productId` empty: unpins). */
export async function pinLiveAction(formData: FormData): Promise<void> {
  const { app } = await requireLivesApp();
  const store = await getStore();
  const live = await store.getStoreLive(app.id, Number(formData.get("id")));
  if (!live) return;
  const raw = String(formData.get("productId") ?? "");
  const pinned = pinLiveProduct(live, raw === "" ? null : Number(raw), new Date());
  if (pinned.ok) await store.updateStoreLive(app.id, live.id, pinned.patch);
  refresh();
}

/** The customers who asked about this live, told now (after the answer); the frequent job finishes any left. */
function tellNow(appId: string, liveId: number) {
  after(async () => {
    await runLiveRemindersOf({ store: await getStore(), key: encryptionKey(), now: new Date() }, appId, liveId);
  });
}

/** Go live: the app shows it as on and the customers who asked are reminded. From 30 minutes before its start. */
export async function goLiveAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireLivesApp();
  const { app } = context;
  const store = await getStore();
  const live = await store.getStoreLive(app.id, Number(formData.get("id")));
  if (!live) return { message: LIVE_TEXTS.gone };
  const went = goLive(live, new Date());
  if (!went.ok) return { message: went.reason === "too_early" ? LIVE_TEXTS.tooEarly : went.reason === "started" ? LIVE_TEXTS.started : LIVE_TEXTS.closed };
  await store.updateStoreLive(app.id, live.id, went.patch);
  await recordStaffChange(context, `Went live with "${live.title}"`);
  tellNow(app.id, live.id);
  refresh();
  return { ok: true };
}

/** Cancels a live before it goes live: it never will, and the customers who asked are told in their inbox. */
export async function cancelLiveAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireLivesApp();
  const { app } = context;
  const store = await getStore();
  const live = await store.getStoreLive(app.id, Number(formData.get("id")));
  if (!live) return { message: LIVE_TEXTS.gone };
  const cancelled = cancelLive(live, new Date());
  if (!cancelled.ok) return { message: LIVE_TEXTS.notScheduled };
  await store.updateStoreLive(app.id, live.id, cancelled.patch);
  await recordStaffChange(context, `Cancelled the live "${live.title}"`);
  tellNow(app.id, live.id);
  refresh();
  return { ok: true };
}

/** Ends the live that is on now. */
export async function endLiveAction(formData: FormData): Promise<void> {
  const context = await requireLivesApp();
  const { app } = context;
  const store = await getStore();
  const live = await store.getStoreLive(app.id, Number(formData.get("id")));
  if (!live) return;
  const ended = endLive(live, new Date());
  if (ended.ok) {
    await store.updateStoreLive(app.id, live.id, ended.patch);
    await recordStaffChange(context, `Ended the live "${live.title}"`);
  }
  refresh();
}

/**
 * Deletes a planned, ended or cancelled live; a planned one that customers
 * asked about is cancelled instead (so they're told). A cancelled one's
 * customers still waiting for its notice are told first.
 */
export async function deleteLiveAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireLivesApp();
  const { app } = context;
  const store = await getStore();
  const live = await store.getStoreLive(app.id, Number(formData.get("id")));
  if (!live) {
    refresh();
    return { ok: true };
  }
  const status = liveStatus(live, new Date());
  if (status === "live") return { message: LIVE_TEXTS.started };
  if (status === "scheduled" && ((await store.countStoreLiveReminders(app.id, [live.id]))[live.id] ?? 0) > 0) return { message: LIVE_TEXTS.asked };
  if (status === "cancelled") {
    await runLiveRemindersOf({ store, key: encryptionKey(), now: new Date() }, app.id, live.id).catch((e: unknown) => {
      console.error(`[lives] app ${app.id}: ${e instanceof Error ? e.message : String(e)}`.slice(0, 400));
    });
  }
  if (await store.deleteStoreLive(app.id, live.id)) await recordStaffChange(context, `Deleted the live "${live.title}"`);
  refresh();
  return { ok: true };
}
