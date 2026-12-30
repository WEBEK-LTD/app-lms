import { formatDate } from "@/i18n/format";
import type { DashKey } from "@/i18n/dashboard";
import type { App, ClassSession, OwnerPushKind, ShowroomInquiry, ShowroomRental, ShowroomSellRequest, ShowroomTestDrive, TradeInRequest, TravelBooking } from "../data/types";
import { appLabel } from "../app/label";
import { showroomSettingsOf } from "../showroom/settings";
import { pushOwnerSafely } from "./push-env";
import { pushToOwner, type OwnerPushDeps, type Words } from "./push";
import type { DataStore } from "../data/store";

/**
 * 315 What customers send through an app that had no push to its business: a
 * test drive, a car offered, a question, a rental or a trip that is booked, a
 * place in a class, a device to trade in. The push opens the entry itself in
 * Yallapp Business (`content_kind` and `content_id`, lib/owner/content).
 */

type Said = { key: DashKey; name: string; about: (w: Words) => string };

async function tell(store: DataStore, app: App, kind: OwnerPushKind, said: Said, content: { kind: string; id: string; parent?: string }, permission: Parameters<typeof pushToOwner>[5]): Promise<void> {
  // A demo app answers by itself.
  if (app.demo) return;
  await pushOwnerSafely(
    (d: OwnerPushDeps) =>
      pushToOwner(
        d,
        app.clientId,
        kind,
        (w) => ({ title: w.t(said.key), body: w.t("owner.push.requestBody", { app: w.k(appLabel(app)), name: said.name, about: said.about(w) }) }),
        { app_id: app.id, content_kind: content.kind, content_id: content.id, ...(content.parent ? { content_parent: content.parent } : {}) },
        permission,
      ),
    store,
  );
}

const at = (w: Words, date: Date, timeZone: string) => formatDate(w.lang, date, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone });
const car = (v: { make: string; model: string; year?: number } | null) => (v ? [v.make, v.model, v.year].filter(Boolean).join(" ") : "");

export async function pushTestDrive(store: DataStore, app: App, d: ShowroomTestDrive): Promise<void> {
  const { timeZone } = showroomSettingsOf(await store.getShowroomSettings(app.id), app);
  await tell(store, app, "new_booking", { key: "owner.push.testDrive", name: d.contact.name, about: (w) => `${car(d.vehicle)}, ${at(w, d.startsAt, timeZone)}` }, { kind: "test-drives", id: String(d.id) }, "orders");
}

export const pushCarOffered = (store: DataStore, app: App, s: ShowroomSellRequest) => tell(store, app, "new_message", { key: "owner.push.carOffered", name: s.contact.name, about: () => car(s) }, { kind: "cars-offered", id: String(s.id) }, "messages");

export const pushShowroomInquiry = (store: DataStore, app: App, i: ShowroomInquiry) =>
  tell(store, app, "new_message", { key: "owner.push.showroomInquiry", name: i.contact.name, about: () => i.message || car(i.vehicle) }, { kind: "showroom-inquiries", id: String(i.id) }, "messages");

export const pushRental = (store: DataStore, app: App, r: ShowroomRental) => tell(store, app, "new_booking", { key: "owner.push.rental", name: r.contact.name, about: () => `${car(r.vehicle)}, ${r.reference}` }, { kind: "rentals", id: String(r.id) }, "orders");

export const pushTrip = (store: DataStore, app: App, b: TravelBooking) => tell(store, app, "new_booking", { key: "owner.push.trip", name: b.contact.name, about: () => b.reference }, { kind: "travel-bookings", id: String(b.id) }, "orders");

export const pushClassBooked = (store: DataStore, app: App, s: ClassSession, name: string, timeZone: string) =>
  tell(store, app, "new_booking", { key: "owner.push.classBooked", name, about: (w) => `${s.serviceName}, ${at(w, s.startAt, timeZone)}` }, { kind: "classes", id: String(s.id) }, "bookings");

export const pushTradeIn = (store: DataStore, app: App, r: TradeInRequest) => tell(store, app, "new_message", { key: "owner.push.tradeIn", name: r.name, about: () => `${r.model} ${r.storage}`.trim() }, { kind: "trade-ins", id: String(r.id) }, "catalog");

/** What a connector tells as it is made; the app's API passes it on (`tellRequest`). */
export type NewRequest =
  | { testDrive: ShowroomTestDrive }
  | { carOffered: ShowroomSellRequest }
  | { showroomInquiry: ShowroomInquiry }
  | { trip: TravelBooking }
  | { session: ClassSession; name: string; timeZone: string }
  | { tradeIn: TradeInRequest };

export async function tellRequest(store: DataStore, app: App, r: NewRequest): Promise<void> {
  if ("testDrive" in r) return pushTestDrive(store, app, r.testDrive);
  if ("carOffered" in r) return pushCarOffered(store, app, r.carOffered);
  if ("showroomInquiry" in r) return pushShowroomInquiry(store, app, r.showroomInquiry);
  if ("trip" in r) return pushTrip(store, app, r.trip);
  if ("session" in r) return pushClassBooked(store, app, r.session, r.name, r.timeZone);
  return pushTradeIn(store, app, r.tradeIn);
}
