import type { DashKey } from "@/i18n/dashboard";
import { zoneOf } from "../../../analytics/zone";
import type { DeliverySettings, MarketOrder, MarketOrderLine } from "../../../data/types";
import { agreedCourierPay } from "../../../delivery/courier-pay";
import { LIVE_STATUSES, shipmentReference } from "../../../delivery/service";
import { complaintReference } from "../../../market/json";
import { sampleWords } from "../../../rides/sample";
import { count, dayTime, fact, idOf, joined, price } from "../build";
import type { Collection, Content, Fact, Line, Section } from "../types";
import { cardPayment, refunds, stepNotes, type CardPayment } from "./more-parts";
import { isDelivery, isFood, isRides, minor, place, settingsOf } from "./move-parts";

/** 315 The rest of a shipment, a food order, a ride and a marketplace's order (Dashboard › Shipments, Food orders, Rides, Marketplace): the payment and its refund, the fees and shares, the notes and what went wrong. */

const clock = (c: Content, settings: DeliverySettings) => settings.timezone ?? zoneOf(c.app, c.owner.client);

type Paid = "unpaid" | "paid" | "refunded";
/** Paid or not, in the words of its own page; given back in full once its card payment was. */
const state = (c: Content, area: "delivery" | "food" | "rides", status: Paid, card: CardPayment): string => c.t(`${area}.${card.refunded ? "refunded" : status}` as DashKey);

/** 104 A shipment. */
const shipments: Collection = {
  id: "more-shipments",
  icon: "package_2",
  group: "requests",
  permission: "orders",
  listed: false,
  has: isDelivery,
  label: (c) => c.t("delivery.shipments"),
  detail: async (c, id) => {
    const s = idOf(id) ? await c.store.getShipment(c.app.id, idOf(id)!) : null;
    if (!s) return null;
    const zone = clock(c, await settingsOf(c));
    const [courier, card] = await Promise.all([s.courierId !== null ? c.store.getCourier(c.app.id, s.courierId) : null, cardPayment(c, s.orderId, zone)]);
    const live = courier && LIVE_STATUSES.includes(s.status) && courier.locatedAt;
    return {
      title: c.t("phoneMore.title"),
      sections: [
        {
          title: c.t("delivery.payment"),
          text: s.paymentMethod === "card" && s.paymentStatus === "paid" && (s.status === "cancelled" || s.status === "failed") && card.left ? c.t("phoneMore.cardRefundDue") : null,
          facts: [fact(c.t("common.status"), joined(c, [c.t(s.paymentMethod === "cash" ? "delivery.cash" : "delivery.card"), state(c, "delivery", s.paymentStatus, card)])), ...card.facts],
        },
        {
          title: c.t("delivery.courier"),
          facts: [
            s.courierName !== null && fact(c.t("delivery.courier"), s.courierName),
            fact(c.t("delivery.phone"), courier?.phone, "phone"),
            fact(c.t("delivery.email"), courier?.email, "email"),
            fact(c.t("phoneMove.vehicle"), courier?.vehicle),
            live ? place(`${c.t("phoneMore.courierNow")} · ${dayTime(c, courier.locatedAt, zone)}`, courier) : null,
            fact(c.t("phoneMore.courierPay"), price(c, agreedCourierPay(s.timeline), s.currency)),
          ],
        },
        { title: null, facts: [fact(c.t("delivery.zone"), s.zoneName)] },
        stepNotes(c, s.timeline, (x) => c.tk(`delivery.status_${x}`), (by) => c.tk(`delivery.by${by[0]!.toUpperCase()}${by.slice(1)}`), zone),
        ...card.refunds,
      ],
      actions: card.actions,
    };
  },
  acts: { refund: { action: refunds("order", async (store, appId, id) => (await store.getShipment(appId, id))?.orderId ?? null) } },
};

/** 105.1 A food company's order. */
const foodOrders: Collection = {
  id: "more-food-orders",
  icon: "restaurant",
  group: "requests",
  permission: "orders",
  listed: false,
  has: isFood,
  label: (c) => c.t("food.foodOrders"),
  detail: async (c, id) => {
    const o = idOf(id) ? await c.store.getFoodOrder(c.app.id, idOf(id)!) : null;
    if (!o) return null;
    const settings = await settingsOf(c);
    const zone = clock(c, settings);
    const card = await cardPayment(c, o.orderId, zone);
    const percent = o.subtotalCents > 0 ? count(c, Math.round((o.commissionCents / o.subtotalCents) * 1000) / 10) : "0";
    return {
      title: c.t("phoneMore.title"),
      sections: [
        ...(o.rejection ? [{ title: c.t("food.status_rejected"), text: o.rejection.note, facts: [fact(c.t("food.why"), c.tk(`food.reason_${o.rejection.reason}`))] }] : []),
        {
          title: c.t("food.payment"),
          text: o.paymentMethod === "card" && o.paymentStatus === "paid" && ["rejected", "cancelled", "failed"].includes(o.status) && card.left ? c.t("phoneMore.cardRefundDue") : null,
          facts: [
            fact(c.t("common.status"), joined(c, [c.t(o.paymentMethod === "cash" ? "food.payCash" : "food.payCard"), state(c, "food", o.paymentStatus, card)])),
            fact(c.t("food.share", { percent }), price(c, o.commissionCents, o.currency)),
            ...card.facts,
          ],
        },
        {
          title: c.t("food.courierJob"),
          facts: [
            o.shipmentId !== null
              ? fact(c.t("delivery.reference"), shipmentReference({ id: o.shipmentId }), "code")
              : ["awaiting_payment", "placed", "accepted"].includes(o.status) && fact(c.t("food.courierJob"), c.t("food.jobLater", { when: c.t((settings.foodCourierJob ?? "accepted") === "ready" ? "food.jobOnReady" : "food.jobOnAccept") })),
          ],
        },
        stepNotes(c, o.timeline, (x) => c.tk(`food.status_${x}`), (by) => c.tk(`food.by_${by}`), zone),
        ...card.refunds,
      ],
      actions: card.actions,
    };
  },
  acts: { refund: { action: refunds("order", async (store, appId, id) => (await store.getFoodOrder(appId, id))?.orderId ?? null) } },
};

/** 105.2 A ride. */
const rides: Collection = {
  id: "more-rides",
  icon: "local_taxi",
  group: "requests",
  permission: "orders",
  listed: false,
  has: isRides,
  label: (c) => c.t("rides.rides"),
  detail: async (c, id) => {
    const r = idOf(id) ? await c.store.getRide(c.app.id, idOf(id)!) : null;
    if (!r) return null;
    const zone = clock(c, await settingsOf(c));
    const [driver, card] = await Promise.all([r.driverId !== null ? c.store.getCourier(c.app.id, r.driverId) : null, cardPayment(c, r.orderId, zone)]);
    const money = (cents: number) => price(c, cents, r.currency)!;
    const km = r.fareMode === "metered" && r.meterKm >= 0.1 ? Math.round(r.meterKm * 10) / 10 : r.estimateKm;
    // Each is a sentence of the dashboard's ride page.
    const said = [
      c.t("rides.estimate", { fare: money(r.quotedCents), km: String(r.estimateKm), minutes: r.estimateMinutes }),
      r.status === "completed" && r.finalCents !== null && c.t("rides.finalFare", { fare: money(r.finalCents), km: String(km), minutes: r.rideMinutes ?? r.estimateMinutes }),
      r.waitMinutes ? c.t("rides.waited", { minutes: r.waitMinutes }) : null,
      r.promoCode && r.discountCents > 0 && c.t("rides.discount", { code: r.promoCode, amount: money(r.discountCents) }),
      r.previousFeeCents > 0 && c.t("rides.previousFee", { amount: money(r.previousFeeCents) }),
      r.commissionCents !== null && c.t("rides.share", { amount: money(r.commissionCents) }),
    ].filter((x): x is string => Boolean(x));
    const gone = r.cancellation;
    return {
      title: c.t("phoneMore.title"),
      sections: [
        ...(gone
          ? [
              {
                title: c.t("rides.cancelled", { by: c.t(`rides.by_${gone.by}`) }),
                text: gone.reason,
                facts: [fact(c.t("rides.fees"), gone.feeCents > 0 ? c.t("rides.cancelledFee", { amount: money(gone.feeCents) }) : null), r.feeCarriedTo !== null && fact(c.t("phoneMore.feeCarried"), `R-${r.feeCarriedTo}`, "code")] as (Fact | null | false)[],
              },
            ]
          : []),
        {
          title: c.t("rides.payment"),
          facts: [fact(c.t("common.status"), joined(c, [c.t(r.paymentMethod === "cash" ? "rides.cash" : "rides.card"), state(c, "rides", r.paymentStatus, card)])), ...card.facts],
        },
        { title: c.t("rides.fare"), lines: said.map((title) => ({ title })) },
        {
          title: null,
          facts: [
            { label: c.t("phoneMore.askedOn"), value: dayTime(c, r.createdAt, zone)! },
            fact(c.t("rides.driver"), driver && !driver.phone ? driver.email : null, "email"),
            r.pin !== null && !["completed", "cancelled", "no_driver"].includes(r.status) && fact(c.t("phoneMore.ridePin"), r.pin, "code"),
          ],
        },
        stepNotes(c, r.timeline.map((s) => ({ ...s, note: s.note ? sampleWords(s.note, c.k) : null })), (x) => c.tk(`rides.status_${x}`), (by) => (["rider", "driver", "company"].includes(by) ? c.tk(`rides.by_${by}`) : null), zone),
        ...card.refunds,
      ],
      actions: card.actions,
    };
  },
  acts: { refund: { action: refunds("order", async (store, appId, id) => (await store.getRide(appId, id))?.orderId ?? null) } },
};

/** What the place did with a line: found, short, replaced or out; and what the customer asked for in that case. */
function lineStory(c: Content, l: MarketOrderLine, o: MarketOrder): Line {
  const money = (amount: number) => minor(c, amount, o.currency)!;
  const amount = (n: number) => (l.unit === "item" ? count(c, n) : `${count(c, n)} ${c.tk(`phoneMove.unit_${l.unit}`)}`);
  const short = l.pickedQuantity !== null && l.pickedQuantity !== l.quantity;
  const waiting = l.outcome === null && !["delivered", "picked_up", "rejected", "cancelled"].includes(o.status);
  return {
    title: l.name,
    detail: joined(c, [
      c.t("phoneMore.ordered", { n: amount(l.quantity) }),
      short && l.outcome !== "missing" && c.t("phoneMore.picked", { n: amount(l.pickedQuantity!) }),
      l.outcome === "missing" && c.t("phoneMore.missing"),
      l.substitute && c.t("phoneMore.replacedBy", { name: `${count(c, l.substitute.quantity)} × ${l.substitute.name} (${money(l.substitute.total)})` }),
      waiting && c.t(l.ifMissing === "similar" ? "phoneMore.ifSimilar" : l.ifMissing === "chosen" ? "phoneMore.ifChosen" : "phoneMore.ifRemove"),
      c.t("phoneMore.each", { price: money(l.unitPrice) }),
      l.wasUnitPrice !== null && l.wasUnitPrice > l.unitPrice && c.t("phoneMore.before", { price: money(l.wasUnitPrice) }),
      l.note && `“${l.note}”`,
    ]),
  };
}

/** 115.3 A marketplace's order. */
const marketOrders: Collection = {
  id: "more-market-orders",
  icon: "storefront",
  group: "requests",
  permission: "orders",
  listed: false,
  has: isFood,
  label: (c) => c.t("market.orders"),
  detail: async (c, id) => {
    const o = idOf(id) ? await c.store.getMarketOrder(c.app.id, idOf(id)!) : null;
    if (!o) return null;
    const zone = clock(c, await settingsOf(c));
    const complaints = (await c.store.listMarketComplaints({ appId: c.app.id, orderId: o.id, limit: 50, offset: 0 })).items;
    const money = (amount: number) => minor(c, amount, o.currency);
    const sections: Section[] = [
      ...(o.rejection ? [{ title: c.t("market.st_rejected"), text: o.rejection.note, facts: [fact(c.t("food.why"), c.tk(`phoneMore.why_${o.rejection.reason}`))] }] : []),
      {
        title: null,
        facts: [
          fact(c.t("phoneMore.pickupCode"), o.pickupCode, "code"),
          fact(c.t("phoneMore.readyIn"), o.prepMinutes !== null ? c.t("market.minutes", { count: o.prepMinutes }) : null),
          fact(c.t("phoneMore.readyAt"), dayTime(c, o.readyAt, zone)),
          fact(c.t("phoneMore.completedAt"), dayTime(c, o.completedAt, zone)),
          fact(c.t("phoneMore.distance"), o.distanceKm !== null ? `${count(c, o.distanceKm)} ${c.t("food.areaKm")}` : null),
          o.shipmentId !== null && fact(c.t("food.courierJob"), shipmentReference({ id: o.shipmentId }), "code"),
        ],
      },
      { title: c.t("phoneMore.itemsMore"), lines: o.lines.map((l) => lineStory(c, l, o)) },
      {
        title: c.t("food.payment"),
        facts: [
          fact(c.t("phoneMore.reference"), o.paymentRef, "code"),
          fact(c.t("food.yourShare"), money(o.money.split.ownerEarns)),
          fact(c.t("phoneMore.placePart"), money(o.money.split.vendorEarns)),
        ],
      },
      { title: c.t("market.complaints"), lines: complaints.map((x) => ({ title: `${complaintReference(x)} · ${c.tk(`market.r_${x.reason}`)}`, detail: joined(c, [c.tk(`market.cs_${x.status}`), dayTime(c, x.createdAt, zone), x.text]) })) },
    ];
    return { title: c.t("phoneMore.title"), sections };
  },
};

export const MORE_MOVE: readonly Collection[] = [shipments, foodOrders, rides, marketOrders];
