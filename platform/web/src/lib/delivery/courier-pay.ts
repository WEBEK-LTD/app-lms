import type { DataStore } from "../data/store";
import type { DeliverySettings, Shipment, ShipmentStage } from "../data/types";

/**
 * 302.10 What a delivery company pays its couriers, per delivery, as it set
 * it in Delivery settings. The amount is fixed on the job when a courier
 * gets it (on its `assigned` stage), so the courier is owed what they saw,
 * whatever the company changes later. Yallapp only counts it: paying the
 * courier is the company's.
 */

/** What this job pays by the company's settings now; null when the company says nothing of pay, or for an order's job (its price is the whole order's). */
export function quoteCourierPay(settings: Pick<DeliverySettings, "courierPay">, shipment: Pick<Shipment, "priceCents" | "distanceKm" | "foodOrderId">): number | null {
  const pay = settings.courierPay;
  if (!pay || shipment.foodOrderId) return null;
  switch (pay.kind) {
    case "none":
      return null;
    case "fixed":
      return pay.cents;
    case "percent":
      return Math.round((shipment.priceCents * pay.percent) / 100);
    case "distance":
      return pay.cents + Math.round(pay.perKmCents * (shipment.distanceKm ?? 0));
  }
}

/** What the courier who has (or had) the job is paid for it; null when it was never said. A job given back starts again. */
export function agreedCourierPay(timeline: ShipmentStage[]): number | null {
  for (const s of [...timeline].reverse()) {
    if (s.payCents !== undefined) return s.payCents;
    if (s.status === "pending" || s.status === "assigned") return null;
  }
  return null;
}

/** A job's pay for its courier: what was agreed, else what the settings say now. */
export function courierPayOf(settings: Pick<DeliverySettings, "courierPay">, shipment: Pick<Shipment, "priceCents" | "distanceKm" | "foodOrderId" | "timeline">): number | null {
  return agreedCourierPay(shipment.timeline) ?? quoteCourierPay(settings, shipment);
}

/** Each courier's pay for what they delivered in the last 30 days, in the company's currency, by the courier's ID: for the company to pay them. */
export async function courierEarnings(store: Pick<DataStore, "listShipments">, appId: string, currency: string, now: Date): Promise<Map<number, number>> {
  const since = new Date(now.getTime() - 30 * 86_400_000);
  const totals = new Map<number, number>();
  for (let offset = 0; ; offset += 500) {
    const page = await store.listShipments({ appId, statuses: ["delivered"], updatedSince: since, order: "newest", offset, limit: 500 });
    for (const s of page.items) {
      const at = s.timeline.findLast((x) => x.status === "delivered")?.at;
      if (s.courierId === null || s.currency !== currency || (at && new Date(at) < since)) continue;
      totals.set(s.courierId, (totals.get(s.courierId) ?? 0) + (agreedCourierPay(s.timeline) ?? 0));
    }
    if (page.items.length < 500) return totals;
  }
}
