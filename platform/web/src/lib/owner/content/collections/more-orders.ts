import { decideReturnAction } from "@/app/actions/catalog";
import { CATALOG_ORDER_KINDS } from "../../../app/areas";
import { partStatusOf } from "../../../catalog/boutiques";
import { awaitingManualPayment } from "../../../catalog/manual";
import type { App, CatalogOrder, OrderReturn } from "../../../data/types";
import { formatTicketCode } from "../../../events/codes";
import { rateText } from "../../../money/rates";
import { orderRefundOptions } from "../../../refunds/service";
import { shopZone } from "../../../selling/zone";
import { count, dayTime, fact, field, idOf, joined, price } from "../build";
import type { Action, Collection, Content, Fact, Line, Section, Tone } from "../types";
import { webLink } from "./book-shared";
import { paidFacts, refundsMade } from "./more-parts";

/** 315 The rest of a shop's, a school's, a gym's or an event's order (Dashboard › Orders): a return, how it was paid, its receipt, the boutiques in it, its refunds and its tickets. */

const has = (app: App) => CATALOG_ORDER_KINDS.has(app.connector?.kind ?? "");
/** An unpaid card checkout isn't an order there either. */
const LISTED = ["processing", "completed", "cancelled", "refunded"];
const RETURN: Record<OrderReturn["status"], Tone> = { requested: "warn", approved: "good", declined: "neutral" };

function returned(c: Content, r: OrderReturn, zone: string): Section {
  return {
    title: c.t("orders.returnTitle"),
    text: r.note,
    facts: [
      fact(c.t("common.status"), c.t(`orders.return_${r.status}`)),
      fact(c.t("orders.reason"), c.t(`orders.returnReason_${r.reason}`)),
      { label: c.t("orders.returnTitle"), value: c.t("orders.returnAskedOn", { date: dayTime(c, r.requestedAt, zone)! }) },
      fact(c.t("phoneMore.decidedOn"), dayTime(c, r.decidedAt, zone)),
      fact(c.t("orders.returnReply"), r.reply),
    ],
  };
}

const answer = (c: Content, id: "approve-return" | "decline-return"): Action => ({
  id,
  label: c.t(id === "approve-return" ? "orders.approveReturn" : "phoneMore.declineReturn"),
  tone: id === "approve-return" ? "primary" : "danger",
  confirm: c.t(id === "approve-return" ? "orders.returnRefundHint" : "phoneMore.declineReturnText"),
  fields: [field.long("reply", c.t("orders.returnReply"), { max: 500, hint: c.t("orders.returnReplyHint") })],
});

/** 91 Sold through Yallapp's account: its commission, the shop's share and when it is paid out. */
function shares(c: Content, o: CatalogOrder, zone: string): (Fact | null)[] {
  if (o.commissionCents === null) return [];
  const iyzico = !o.paymentProvider || o.paymentProvider === "iyzico";
  return [
    fact(c.t("phoneMore.commission"), price(c, o.commissionCents, o.currency)),
    fact(c.t("food.yourShare"), price(c, o.totalCents - (o.refundedCents ?? 0) - o.commissionCents, o.currency)),
    fact(
      c.t("phoneMore.payout"),
      o.payoutApprovedAt
        ? c.t(iyzico ? "orders.releasedIyzico" : "orders.releasedYallapp", { date: dayTime(c, o.payoutApprovedAt, zone)! })
        : c.t(o.status !== "processing" ? "orders.notReleased" : iyzico ? "orders.pendingIyzico" : "orders.pendingYallapp"),
    ),
  ];
}

/** 289 Each boutique's part: what it sold, where it is with it and the shop's commission. */
function boutiques(c: Content, o: CatalogOrder): Section {
  return {
    title: c.t("boutiques.partsTitle"),
    lines: (o.vendorParts ?? []).map((p) => ({
      title: p.name,
      detail: joined(c, [
        c.t(`boutiques.status_${partStatusOf(o, p)}`),
        o.lines.filter((l) => l.vendorId === p.vendorId).map((l) => `${count(c, l.quantity)} × ${l.name}`).join(c.lang === "ar" ? "، " : ", "),
        `${c.t("boutiques.yourCommission")}: ${price(c, p.commissionCents, o.currency)}`,
        p.status === "cancelled" && o.status !== "cancelled" && o.status !== "refunded" && c.t("boutiques.partCancelled", { subtotal: price(c, p.subtotalCents, o.currency)! }),
      ]),
      amount: price(c, p.subtotalCents, o.currency),
    })),
  };
}

/** The tickets it gave, and the page of each event or course it is for. A shop's products have theirs on the order's own page. */
async function bought(c: Content, o: CatalogOrder): Promise<Section[]> {
  const kind = c.app.connector?.kind;
  if (kind === "events") {
    const [types, tickets] = await Promise.all([c.store.listTicketTypes(c.app.id), c.store.listTickets({ appId: c.app.id, orderId: o.id })]);
    const ids = [...new Set([...types.filter((t) => o.lines.some((l) => l.productId === t.id)).map((t) => t.eventId), ...tickets.map((t) => t.eventId)])];
    const events = (await Promise.all(ids.map((id) => c.store.getEvent(c.app.id, id)))).filter((e) => e !== null);
    const status = (s: string) => c.k(s === "used" ? "Used" : s === "cancelled" ? "Cancelled" : "Valid");
    return [
      { title: c.t("phoneMore.tickets"), lines: tickets.filter((t) => t.status !== "pending").map((t): Line => ({ title: t.holderName, detail: joined(c, [formatTicketCode(t.code), types.find((x) => x.id === t.ticketTypeId)?.name, status(t.status)]) })) },
      { title: c.t("phoneMore.links"), facts: events.filter((e) => e.status !== "draft").map((e) => fact(e.title, webLink(c, "event", e.id), "link")) },
    ];
  }
  if (kind === "courses") {
    const courses = o.lines.flatMap((l) => (l.bundle ? l.bundle.courses.map((x) => ({ id: x.courseId, name: x.title })) : [{ id: l.productId, name: l.name }]));
    return [{ title: c.t("phoneMore.links"), facts: courses.map((x) => fact(x.name, webLink(c, "course", x.id), "link")) }];
  }
  return [];
}

export const moreOrders: Collection = {
  id: "more-orders",
  icon: "receipt_long",
  group: "requests",
  permission: "orders",
  listed: false,
  has,
  label: (c) => c.t("orders.title"),
  detail: async (c, id) => {
    const o = idOf(id) ? await c.store.getCatalogOrder(c.app.id, idOf(id)!) : null;
    if (!o || !(LISTED.includes(o.status) || awaitingManualPayment(o))) return null;
    const zone = shopZone(c.app);
    const [options, made, things] = await Promise.all([orderRefundOptions({ store: c.store, key: c.owner.deps.encryptionKey }, c.app, o), c.store.listRefunds(c.app.id, "order", [o.id]), bought(c, o)]);
    const charged = o.customerCurrency?.charged ? o.customerCurrency : null;
    const r = o.returnRequest ?? null;
    return {
      title: c.t("phoneMore.title"),
      status: r ? { label: joined(c, [c.t("orders.returnTitle"), c.t(`orders.return_${r.status}`)]), tone: RETURN[r.status] } : null,
      sections: [
        ...(r ? [returned(c, r, zone)] : []),
        {
          title: c.t("delivery.payment"),
          facts: [
            ...paidFacts(c, o),
            charged && fact(c.t("phoneMore.paidThem"), c.t("money.charged", { amount: price(c, charged.totalCents, charged.currency)!, rate: rateText(charged.rate, o.currency, charged.currency) })),
            ...shares(c, o, zone),
            o.points?.earned ? fact(c.t("phoneMore.points"), c.t("orders.pointsEarned", { points: count(c, o.points.earned) })) : null,
            o.groupBuy ? fact(c.t("groups.tab"), c.t("phoneMore.groupDeal")) : null,
          ],
        },
        boutiques(c, o),
        ...things,
        refundsMade(c, made, options, zone),
      ],
      actions: r?.status === "requested" ? [answer(c, "approve-return"), answer(c, "decline-return")] : [],
    };
  },
  acts: {
    "approve-return": { action: decideReturnAction, data: (_c, _id, _v, data) => data.set("decision", "approved") },
    "decline-return": { action: decideReturnAction, data: (_c, _id, _v, data) => data.set("decision", "declined") },
  },
};

