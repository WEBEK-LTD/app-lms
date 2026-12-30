import { refundDonationAction, refundOrderAction } from "@/app/actions/refunds";
import type { DashKey } from "@/i18n/dashboard";
import { centsToDecimal } from "../../../catalog/money";
import type { CatalogOrder, PaymentRefund } from "../../../data/types";
import { PROVIDER_NAME } from "../../../payments/provider";
import { isRefundReason, REFUND_REASONS } from "../../../payments/refund";
import { orderReceiptUrl } from "../../../receipts/links";
import { donationRefundOptions, orderRefundOptions, type RefundOptions } from "../../../refunds/service";
import { dayTime, fact, field, joined, price } from "../build";
import type { Action, Content, Fact, Field, Runs, Section } from "../types";
import { actingApp } from "./shop-common";

/** 315 What the rest of an order, a shipment, a ride and a donation share: the refunds made, the Refund button, the card payment and the notes of the steps. */

type RefundKind = "order" | "donation";

/** Who was paid: the gateway, or the shop itself by transfer or its own way. */
const paidTo = (c: Content, o: Pick<RefundOptions, "outside" | "provider">) => (o.outside === "bank_transfer" ? c.t("orders.bankTransfer") : (o.outside ?? PROVIDER_NAME[o.provider]));

/** The refunds made, each with who made it, why, how and its number at the gateway. */
export function refundsMade(c: Content, refunds: PaymentRefund[], options: Pick<RefundOptions, "outside">, zone: string): Section {
  return {
    title: c.t("orders.refunds"),
    lines: refunds.map((r) => ({
      title: joined(c, [isRefundReason(r.reason) ? c.k(REFUND_REASONS[r.reason]) : r.reason, r.note]),
      detail: joined(c, [
        dayTime(c, r.createdAt, zone),
        r.byEmail,
        options.outside
          ? c.t("orders.recordedOutside", { method: paidTo(c, { outside: options.outside, provider: r.provider }) })
          : c.t(r.method === "api" ? "orders.throughProvider" : "orders.recordedIn", { provider: PROVIDER_NAME[r.provider] }),
        r.providerRef && c.t("orders.referenceN", { reference: r.providerRef }),
      ]),
      amount: price(c, r.amountCents, r.currency),
    })),
  };
}

const REASONS: [string, DashKey][] = [
  ["buyer_request", "orders.reasonBuyer"],
  ["double_payment", "orders.reasonDouble"],
  ["fraud", "orders.reasonFraud"],
  ["other", "orders.reasonOther"],
];

/** The dashboard's Refund form (app/dashboard/orders/refund.tsx); none when nothing can be given back. */
export function refundButton(c: Content, options: RefundOptions, currency: string): Action[] {
  if (!options.refundable) return [];
  const provider = paidTo(c, options);
  const both = options.byApi && options.manual;
  const fields: (Field | false)[] = [
    both &&
      field.select("method", c.t("orders.how"), [
        { value: "api", label: c.t("orders.throughNow", { provider }) },
        { value: "manual", label: c.t("orders.recordIt", { provider }) },
      ]),
    field.money("amount", c.t("orders.amount", { currency }), { required: true, hint: c.t("orders.upTo", { amount: price(c, options.leftCents, currency)! }) }),
    field.select("reason", c.t("orders.reason"), REASONS.map(([value, key]) => ({ value, label: c.t(key) }))),
    field.text("note", c.t("orders.note"), { max: 300, ...(options.byApi ? { hint: c.t("orders.sentWith", { provider }) } : {}) }),
    options.manual && field.text("reference", c.t("orders.reference", { provider }), { max: 191, hint: c.t("orders.referenceHint"), ...(both ? { when: { field: "method", is: ["manual"] } } : {}) }),
  ];
  return [
    {
      id: "refund",
      label: c.t("orders.refund"),
      tone: "danger",
      confirm: [options.byApi ? null : c.t(options.outside ? "orders.outsideOnly" : "orders.panelOnly", { provider }), c.t("orders.emailNote")].filter(Boolean).join(" "),
      fields: fields.filter((f): f is Field => Boolean(f)),
      values: { ...(both ? { method: "api" } : {}), amount: centsToDecimal(options.leftCents), reason: "buyer_request", note: "", reference: "" },
    },
  ];
}

/**
 * Runs the dashboard's refund. `orderOf`: the paid order of what the page is
 * about (a shipment's card payment), when it isn't an order itself. A form
 * with one way to do it doesn't ask which.
 */
export const refunds =
  (kind: RefundKind, orderOf?: (store: Content["store"], appId: string, id: number) => Promise<number | null>): Runs =>
  async (data, owner) => {
    const app = actingApp();
    const { store, encryptionKey: key } = owner.deps;
    let id = Number(data.get("id"));
    if (orderOf) {
      const paid = await orderOf(store, app.id, id);
      if (paid === null) return { message: "Not found." };
      id = paid;
      data.set("id", String(id));
    }
    if (!data.get("method")) {
      const order = kind === "order" ? await store.getCatalogOrder(app.id, id) : null;
      const donation = kind === "donation" ? await store.getDonation(app.id, id) : null;
      const options = order ? await orderRefundOptions({ store, key }, app, order) : donation ? await donationRefundOptions({ key }, app, donation) : null;
      data.set("method", options?.byApi ? "api" : "manual");
    }
    return kind === "order" ? refundOrderAction({}, data) : refundDonationAction({}, data);
  };

/** How an order was paid, its number at the gateway and the receipt the customer has. */
export function paidFacts(c: Content, o: CatalogOrder): (Fact | null | false)[] {
  const provider = PROVIDER_NAME[o.paymentProvider ?? "iyzico"];
  const outside = o.manualPayment ? (o.manualPayment.method === "bank_transfer" ? c.t("orders.bankTransfer") : o.manualPayment.name) : null;
  const paid = o.paidAt !== null && o.totalCents > 0 && c.app.demo !== true;
  return [
    paid && fact(c.t("phoneMore.paidWith"), outside ?? provider),
    paid && !outside && fact(c.t("phoneMore.paymentNumber", { provider }), o.paymentId, "code"),
    o.paidAt !== null && fact(c.t("phoneMore.receiptLink"), orderReceiptUrl(c.owner.deps.baseUrl, c.app.id, o.id, c.owner.deps.signingSecret), "link"),
  ];
}

export interface CardPayment {
  /** All of it was given back; the shipment itself still says paid. */
  refunded: boolean;
  /** Some of it can still be given back. */
  left: boolean;
  facts: (Fact | null | false)[];
  refunds: Section[];
  actions: Action[];
}

/** 47 The card payment of a shipment, a food order or a ride: an order of its own on the dashboard's Paid orders, refunded there and here. */
export async function cardPayment(c: Content, orderId: number | null, zone: string): Promise<CardPayment> {
  const order = orderId !== null ? await c.store.getCatalogOrder(c.app.id, orderId) : null;
  if (!order || !order.paidAt) return { refunded: false, left: false, facts: [], refunds: [], actions: [] };
  const [options, made] = await Promise.all([orderRefundOptions({ store: c.store, key: c.owner.deps.encryptionKey }, c.app, order), c.store.listRefunds(c.app.id, "order", [order.id])]);
  return {
    refunded: order.status === "refunded",
    left: options.refundable,
    facts: [...paidFacts(c, order), !options.refundable && options.why !== null && fact(c.t("orders.refund"), c.k(options.why))],
    refunds: [refundsMade(c, made, options, zone)],
    actions: refundButton(c, options, order.currency),
  };
}

/** The notes written on the steps: the phone's own history has the steps. */
export function stepNotes(c: Content, timeline: { status: string; at: string; by?: string | null; note?: string | null }[], label: (status: string) => string, by: (who: string) => string | null, zone: string): Section {
  return {
    title: c.t("phoneMore.stepNotes"),
    lines: timeline.flatMap((s) => (s.note?.trim() ? [{ title: s.note.trim(), detail: joined(c, [label(s.status), dayTime(c, s.at, zone), s.by && by(s.by)]) }] : [])),
  };
}
