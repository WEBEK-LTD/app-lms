import type { App, DonationStatus } from "../../../data/types";
import { donationReference } from "../../../donations/service";
import { donationReceiptPdfUrl } from "../../../receipts/links";
import { donationRefundOptions } from "../../../refunds/service";
import { zoneOf } from "../../../analytics/zone";
import { dayTime, fact, idOf, person, price } from "../build";
import type { Collection, Tone } from "../types";
import { webLink } from "./book-shared";
import { MORE_MOVE } from "./more-move";
import { moreOrders } from "./more-orders";
import { refundButton, refunds, refundsMade } from "./more-parts";

/**
 * 315 What the phone's own pages of an order, a shipment, a food order, a
 * ride and a marketplace's order don't show, with the dashboard's buttons
 * for it (the phone draws it under them); and a donation in full. Not in the
 * menu: each is opened by the ID of what it is about.
 */

const has = (app: App) => app.connector?.kind === "campaigns";
const STATUS: Record<DonationStatus, { key: "donations.known.paid" | "donations.known.notPaid" | "donations.known.failed" | "donations.known.refunded"; tone: Tone }> = {
  paid: { key: "donations.known.paid", tone: "good" },
  pending: { key: "donations.known.notPaid", tone: "neutral" },
  failed: { key: "donations.known.failed", tone: "bad" },
  refunded: { key: "donations.known.refunded", tone: "neutral" },
};

/** 29 A donation: who gave, to what, the receipt, and giving it back. */
const donations: Collection = {
  id: "more-donations",
  icon: "favorite",
  group: "requests",
  permission: "donations",
  listed: false,
  has,
  label: (c) => c.t("donations.donations"),
  detail: async (c, id) => {
    const d = idOf(id) ? await c.store.getDonation(c.app.id, idOf(id)!) : null;
    if (!d) return null;
    const zone = zoneOf(c.app, c.owner.client);
    const options = donationRefundOptions({ key: c.owner.deps.encryptionKey }, c.app, d);
    const [o, made, campaign] = await Promise.all([options, c.store.listRefunds(c.app.id, "donation", [d.id]), d.campaignId !== null ? c.store.getCampaign(c.app.id, d.campaignId) : null]);
    const given = d.status === "paid" || d.status === "refunded";
    return {
      title: price(c, d.amountCents, d.currency)!,
      subtitle: c.t("phoneMore.donation", { reference: donationReference(d) }),
      status: { label: c.t(STATUS[d.status].key), tone: STATUS[d.status].tone },
      sections: [
        {
          title: c.t("donations.donor"),
          facts: [
            ...person(c, { name: d.donorName ?? c.t("donations.notGiven"), phone: d.donorPhone, email: d.donorEmail }, c.t("common.name")),
            d.anonymous && fact(c.t("phoneMore.hidden"), c.t("phoneMore.hiddenText")),
            fact(c.t("donations.known.csvMessage"), d.message),
          ],
        },
        {
          title: c.t("donations.campaign"),
          facts: [fact(c.t("common.title"), d.campaignTitle), campaign && campaign.status !== "draft" && fact(c.t("phoneMore.campaignPage"), webLink(c, "campaign", campaign.id), "link")],
        },
        {
          title: c.t("delivery.payment"),
          facts: [
            fact(c.t("donations.reference"), donationReference(d), "code"),
            fact(c.t("donations.amount"), price(c, d.amountCents, d.currency)),
            d.refundedCents ? fact(c.t("donations.known.refunded"), price(c, d.refundedCents, d.currency)) : null,
            fact(c.t("phoneMore.kind"), c.t(d.recurring === "monthly" ? "donations.known.csvMonthly" : "donations.known.csvOneOff")),
            fact(c.t("phoneMore.startedOn"), dayTime(c, d.createdAt, zone)),
            fact(c.t("phoneMore.paidOn"), dayTime(c, d.paidAt, zone)),
            given && fact(c.t("phoneMore.donorReceipt"), donationReceiptPdfUrl(c.owner.deps.baseUrl, d.receiptCode), "link"),
            fact(c.t("phoneMore.reference"), d.paymentId, "code"),
            !o.refundable && o.why !== null && fact(c.t("orders.refund"), c.k(o.why)),
          ],
        },
        refundsMade(c, made, o, zone),
      ],
      actions: refundButton(c, o, d.currency),
    };
  },
  acts: { refund: { action: refunds("donation") } },
};

export const MORE: readonly Collection[] = [moreOrders, ...MORE_MOVE, donations];
