import type { DataStore } from "../data/store";
import { agreedCourierPay, quoteCourierPay } from "./courier-pay";
import type { App, Courier, DeliverySettings, Shipment, ShipmentStage, ShipmentStatus } from "../data/types";
import { courierPushServiceAccountJson, encryptionKey } from "../env";
import { pushConfigured, serviceAccountOf } from "../hosted/notify";
import { parseServiceAccount, type sendPush, type ServiceAccount } from "../hosted/push";
import { tellCouriers, tellCustomer, type DeliveryNotifyDeps } from "./notify";
import { followCourierJob } from "../food/sync";
import { courierMayHave, reviewUserId } from "./review";
import { COURIER_ACTIVE, LIVE_STATUSES, stage } from "./service";
import { deliverySettingsOf } from "./settings";
import { pushShipmentWaiting } from "../owner/push";
import { pushOwnerSafely } from "../owner/push-env";

/**
 * 104 How a shipment moves, whoever moves it (the customer, a courier, the
 * company on the dashboard, the payment): each change is made only while the
 * shipment is still where the mover saw it, so two changes at once make one,
 * and the people it concerns are told.
 */

export interface FlowDeps {
  store: DataStore;
  app: App;
  now: Date;
  /** The app's push account; read from the app when left out. */
  account?: ServiceAccount | null;
  /** 104.8.2 Yallapp Courier's push account; read from the environment when left out. */
  courierAccount?: ServiceAccount | null;
  send?: typeof sendPush;
  /** 125 The pushes to the owners' phones (Yallapp Business); tests pass a fake. */
  pushOwner?: typeof pushOwnerSafely;
}

export function notifyDeps(deps: FlowDeps): DeliveryNotifyDeps {
  let account = deps.account;
  if (account === undefined) {
    try {
      account = pushConfigured(deps.app) ? serviceAccountOf(deps.app, encryptionKey()) : null;
    } catch {
      account = null;
    }
  }
  // 104.8.2 Only a delivery company's couriers work in Yallapp Courier.
  const courierAccount = deps.courierAccount !== undefined ? deps.courierAccount : deps.app.appType === "delivery" ? courierPushAccount() : null;
  return { store: deps.store, app: deps.app, now: deps.now, account, courierAccount, send: deps.send };
}

/** 104.8.2 Yallapp Courier's Firebase project (COURIER_PUSH_FIREBASE_SERVICE_ACCOUNT, else Yallapp Business's), or null. */
export function courierPushAccount(): ServiceAccount | null {
  const json = courierPushServiceAccountJson();
  const account = json ? parseServiceAccount(json) : null;
  if (json && !account) console.error("[courier-push] COURIER_PUSH_FIREBASE_SERVICE_ACCOUNT isn't a Firebase service account key");
  return account;
}

/** 104.7 The couriers on duty who may take the shipment (the review account's go to the review courier only). */
async function waitingCouriers(deps: FlowDeps, shipment: Shipment, except: number | null = null): Promise<Courier[]> {
  const reviewId = await reviewUserId(deps.store, deps.app);
  return (await deps.store.listCouriers(deps.app.id)).filter((c) => c.active && c.onDuty && c.id !== except && courierMayHave(deps.app, c, shipment, reviewId));
}

export async function settingsOf(deps: FlowDeps): Promise<DeliverySettings> {
  return deliverySettingsOf(await deps.store.getDeliverySettings(deps.app.id));
}

/** A shipment now waiting for a courier: the customer hears it, and couriers on duty when they take jobs themselves. */
export async function announceWaiting(deps: FlowDeps, shipment: Shipment): Promise<void> {
  const n = notifyDeps(deps);
  await tellCustomer(n, shipment);
  // 125 And the company's phones on Yallapp Business: a job waits for a courier.
  await (deps.pushOwner ?? pushOwnerSafely)((d) => pushShipmentWaiting(d, deps.app, shipment), deps.store).catch(() => undefined);
  const settings = await settingsOf(deps);
  if (settings.assignment !== "open") return;
  await tellCouriers(n, shipment, await waitingCouriers(deps, shipment), "waiting");
}

export type MoveResult = { ok: true; shipment: Shipment } | { ok: false; reason: "changed" };

/**
 * Gives the shipment to a courier: from waiting, or from another courier
 * before they picked it up (the company only). `expectCourier` is who had it.
 */
export async function assignShipment(deps: FlowDeps, shipment: Shipment, courier: Courier, by: ShipmentStage["by"]): Promise<MoveResult> {
  const from: ShipmentStatus[] = by === "company" ? ["pending", "assigned"] : ["pending"];
  if (!from.includes(shipment.status)) return { ok: false, reason: "changed" };
  // 302.10 What the company pays for it, as the courier sees it now.
  const pay = quoteCourierPay(await settingsOf(deps), shipment);
  const timeline = [...shipment.timeline, { ...stage("assigned", deps.now, by), ...(pay === null ? {} : { payCents: pay }) }];
  const patch = { status: "assigned" as const, courierId: courier.id, courierName: courier.name, timeline, updatedAt: deps.now };
  const changed = await deps.store.updateShipment(deps.app.id, shipment.id, patch, { statuses: [shipment.status], courierId: shipment.courierId });
  if (!changed) return { ok: false, reason: "changed" };
  const saved: Shipment = { ...shipment, ...patch };
  const n = notifyDeps(deps);
  // The courier who had it before hears nothing: the job is simply gone from their list.
  if (shipment.status === "pending" || shipment.courierName !== courier.name) await tellCustomer(n, saved);
  if (by !== "courier") await tellCouriers(n, saved, [courier], "given");
  return { ok: true, shipment: saved };
}

/**
 * Moves the shipment to another stage. `pending` from `assigned` takes it
 * from its courier (released, or taken back by the company). A cash shipment
 * delivered is paid. The customer hears of every stage they follow.
 */
export async function moveShipment(deps: FlowDeps, shipment: Shipment, status: ShipmentStatus, by: ShipmentStage["by"], note: string | null = null): Promise<MoveResult> {
  if (status === shipment.status) return { ok: true, shipment };
  const last = stage(status, deps.now, by, note);
  // 302.10 Given before the company said what it pays: its pay now.
  if (status === "delivered" && shipment.courierId !== null && agreedCourierPay(shipment.timeline) === null) {
    const pay = quoteCourierPay(await settingsOf(deps), shipment);
    if (pay !== null) last.payCents = pay;
  }
  const timeline = [...shipment.timeline, last];
  const patch: Partial<Shipment> = { status, timeline, updatedAt: deps.now };
  if (status === "pending") {
    patch.courierId = null;
    patch.courierName = null;
  }
  if (status === "delivered" && shipment.paymentMethod === "cash" && shipment.paymentStatus === "unpaid") patch.paymentStatus = "paid";
  const changed = await deps.store.updateShipment(deps.app.id, shipment.id, patch, { statuses: [shipment.status], courierId: shipment.courierId });
  if (!changed) return { ok: false, reason: "changed" };
  const saved: Shipment = { ...shipment, ...patch };
  if (status === "pending") {
    // Back to waiting: told again only to couriers, the customer already knows it waits.
    const settings = await settingsOf(deps);
    if (settings.assignment === "open") {
      await tellCouriers(notifyDeps(deps), saved, await waitingCouriers(deps, saved, shipment.courierId), "waiting");
    }
  } else {
    await tellCustomer(notifyDeps(deps), saved);
  }
  // 105.1 A food order's job: the order follows it.
  if (saved.foodOrderId) await followCourierJob(notifyDeps(deps), saved);
  if (shipment.courierId !== null && LIVE_STATUSES.includes(shipment.status) && !LIVE_STATUSES.includes(status)) {
    await forgetIdleLocation(deps.store, deps.app.id, shipment.courierId, deps.now);
  }
  return { ok: true, shipment: saved };
}

/** The courier's position is kept only while they have a parcel on the way. */
export async function forgetIdleLocation(store: DataStore, appId: string, courierId: number, now: Date): Promise<void> {
  const live = await store.listShipments({ appId, courierId, statuses: LIVE_STATUSES, order: "oldest", offset: 0, limit: 1 });
  if (live.total > 0) return;
  const courier = await store.getCourier(appId, courierId);
  if (courier && (courier.lat !== null || courier.locatedAt !== null)) {
    await store.updateCourier(appId, courierId, { lat: null, lng: null, locatedAt: null }, now);
  }
}

/** The courier's jobs with a courier on them. */
export const courierActive = (shipment: Shipment, courierId: number) => shipment.courierId === courierId && COURIER_ACTIVE.includes(shipment.status);
