import { setTradeInStatusAction } from "@/app/actions/selling";
import { answerRequestAction } from "@/app/actions/requests";
import { refundPlatformOrderAction, retryPlatformOrderAction } from "@/app/actions/in-app-pay";
import { removeProductReviewReplyAction, replyProductReviewAction, setProductReviewHiddenAction } from "@/app/actions/product-reviews";
import { formatCents, priceInput } from "../../../catalog/money";
import { orderNumber } from "../../../catalog/settings";
import type { ProductReview, StorePlatformOrder, StoreRequestStatus, TradeInRequest, TradeInStatus } from "../../../data/types";
import { STORE_REQUEST_STATUSES, TRADE_IN_STATUSES } from "../../../data/types";
import { mediaLink } from "../../../media/files";
import { PROVIDER_NAME } from "../../../payments/provider";
import { refundsByApi } from "../../../payments/refund";
import { slotLabel } from "../../../selling/delivery";
import { productLabels, reviewFilter, type ReviewFilter } from "../../../selling/product-reviews-admin";
import { REQUEST_REPLY_MAX } from "../../../selling/requests";
import { shopFeaturesOn, stockAlertCounts } from "../../../selling/shop-features";
import { techOf } from "../../../selling/tech";
import { count, day, dayTime, fact, field, idOf, joined, person, price, saves } from "../build";
import type { Collection, Content, Tone } from "../types";
import { isConnected, isShop, platformOf, state } from "./shop-common";

/** 315 What a shop's customers send and want: custom orders, trade-ins, reviews, who waits for what, and what a connected store's app took. */

const REQUEST: Record<StoreRequestStatus, { key: "shop.requestNew" | "shop.requestQuoted" | "shop.requestAccepted" | "shop.requestDeclined" | "shop.requestDone"; tone: Tone }> = {
  new: { key: "shop.requestNew", tone: "warn" },
  quoted: { key: "shop.requestQuoted", tone: "info" },
  accepted: { key: "shop.requestAccepted", tone: "good" },
  declined: { key: "shop.requestDeclined", tone: "bad" },
  done: { key: "shop.requestDone", tone: "neutral" },
};

const customOrders: Collection = {
  id: "custom-orders",
  icon: "edit_note",
  group: "requests",
  permission: "orders",
  has: isShop,
  label: (c) => c.t("shop.requests"),
  empty: (c) => c.t("shop.noRequestsHint"),
  filters: (c) => STORE_REQUEST_STATUSES.map((s) => ({ value: s, label: c.t(REQUEST[s].key) })),
  list: async (c) => {
    const all = await c.store.listStoreRequests(c.app.id);
    return [...all.filter((r) => r.status === "new"), ...all.filter((r) => r.status !== "new")].map((r) => ({
      id: String(r.id),
      title: r.customer.name || r.customer.phone || r.customer.email || c.t("shop.requestSomeone"),
      subtitle: joined(c, [r.title, r.answers.map((a) => a.value).find(Boolean)]),
      status: state(c.t(REQUEST[r.status].key), REQUEST[r.status].tone),
      meta: [day(c, r.createdAt), r.quoteCents !== null && c.t("shop.requestQuote", { price: price(c, r.quoteCents, r.currency)! })],
      waiting: r.status === "new",
      filters: [r.status],
      words: [r.customer.phone, r.customer.email, r.reply, ...r.answers.map((a) => a.value)],
    }));
  },
  detail: async (c, id) => {
    const r = idOf(id) ? await c.store.getStoreRequest(c.app.id, idOf(id)!) : null;
    if (!r) return null;
    return {
      title: r.customer.name || c.t("shop.requestSomeone"),
      subtitle: joined(c, [r.title, day(c, r.createdAt)]),
      status: state(c.t(REQUEST[r.status].key), REQUEST[r.status].tone),
      sections: [
        { title: c.t("tech.customer"), facts: person(c, r.customer, c.k("Name")) },
        { title: r.title, facts: r.answers.map((a) => fact(a.label, a.value, /^https?:\/\//.test(a.value) && !/\s/.test(a.value) ? "link" : undefined)) },
        { title: c.t("phoneShop.yourAnswer"), facts: [fact(c.t("common.price"), price(c, r.quoteCents, r.currency)), fact(c.t("phoneShop.reply"), r.reply)] },
      ],
      actions: [
        {
          id: "answer",
          label: c.t("phoneShop.answer"),
          tone: "primary",
          fields: [
            field.select("status", c.t("shop.requestStatus"), STORE_REQUEST_STATUSES.map((s) => ({ value: s, label: c.t(REQUEST[s].key) }))),
            field.money("quote", c.t("common.price"), { unit: r.currency }),
            field.long("reply", c.t("shop.requestReply"), { max: REQUEST_REPLY_MAX }),
          ],
          values: { status: r.status === "new" ? "quoted" : r.status, quote: priceInput(r.quoteCents, r.currency), reply: r.reply ?? "" },
        },
      ],
    };
  },
  acts: { answer: { action: saves(answerRequestAction) } },
};

const TRADE: Record<TradeInStatus, Tone> = { new: "info", contacted: "warn", done: "good", declined: "neutral" };

/** The store gives them by page only. */
async function tradeIn(c: Content, id: number | null): Promise<TradeInRequest | null> {
  for (let offset = 0; id !== null; offset += 200) {
    const { items, total } = await c.store.listTradeInRequests({ appId: c.app.id, offset, limit: 200 });
    const found = items.find((r) => r.id === id);
    if (found || !items.length || offset + items.length >= total) return found ?? null;
  }
  return null;
}

const tradeIns: Collection = {
  id: "trade-ins",
  icon: "currency_exchange",
  group: "requests",
  permission: "catalog",
  has: isShop,
  // While the shop takes trade-ins, or has some to answer.
  shown: async (c) => techOf(c.app)?.tradeIn != null || (await c.store.listTradeInRequests({ appId: c.app.id, offset: 0, limit: 1 })).total > 0,
  label: (c) => c.t("tech.requests"),
  empty: (c) => c.t(techOf(c.app)?.tradeIn != null ? "tech.requestsEmpty" : "tech.requestsOff"),
  filters: (c) => [{ value: "new", label: c.t("tech.filterNew") }],
  pages: async (c, q) => {
    const { items, total } = await c.store.listTradeInRequests({ appId: c.app.id, ...(q.filter === "new" ? { status: "new" as const } : {}), offset: (q.page - 1) * q.perPage, limit: q.perPage });
    return {
      total,
      rows: items.map((r) => ({ id: String(r.id), title: joined(c, [r.model, r.storage]), subtitle: joined(c, [r.name, r.phone]), status: state(c.tk(`tech.status_${r.status}`), TRADE[r.status]), meta: [price(c, r.estimateCents, r.currency), c.tk(`tech.grade_${r.grade}`), dayTime(c, r.createdAt)], waiting: r.status === "new" })),
    };
  },
  detail: async (c, id) => {
    const r = await tradeIn(c, idOf(id));
    if (!r) return null;
    return {
      title: joined(c, [r.model, r.storage]),
      subtitle: price(c, r.estimateCents, r.currency),
      status: state(c.tk(`tech.status_${r.status}`), TRADE[r.status]),
      sections: [
        { title: c.t("tech.customer"), facts: person(c, { name: r.name, phone: r.phone }, c.k("Name")) },
        { title: c.t("tech.device"), facts: [fact(c.t("tech.device"), r.model), fact(c.t("tech.part_storage"), r.storage), fact(c.t("tech.condition"), c.tk(`tech.grade_${r.grade}`)), fact(c.t("tech.estimate"), price(c, r.estimateCents, r.currency)), fact(c.t("tech.note"), r.note), fact(c.t("common.date"), dayTime(c, r.createdAt))] },
      ],
      actions: TRADE_IN_STATUSES.filter((s) => s !== r.status).map((s) => ({ id: s, label: `${c.t("tech.markAs")}: ${c.tk(`tech.status_${s}`)}` })),
    };
  },
  acts: Object.fromEntries(TRADE_IN_STATUSES.map((s) => [s, { action: setTradeInStatusAction, data: (_c: Content, _id: string, _v: unknown, data: FormData) => data.set("status", s) }])),
};

const labelsOf = (c: Content, ids: number[]) => productLabels({ store: c.store, key: c.owner.deps.encryptionKey, assetUrl: (id) => c.asset(id)!, platformUrl: c.owner.deps.baseUrl }, c.app, ids);
const stars = (n: number) => "★".repeat(n) + "☆".repeat(5 - n);
const reviewState = (c: Content, r: ProductReview) => (r.hidden ? state(c.t("community.hiddenBadge"), "neutral") : r.replyText ? state(c.t("phoneShop.replied"), "good") : state(c.t("shopFeatures.withoutReply"), "warn"));

const reviews: Collection = {
  id: "product-reviews",
  icon: "reviews",
  group: "requests",
  permission: "catalog",
  has: shopFeaturesOn,
  label: (c) => c.t("shopFeatures.reviews"),
  empty: (c) => c.t("shopFeatures.noReviews"),
  filters: (c) => [
    { value: "unreplied", label: c.t("shopFeatures.withoutReply") },
    { value: "photos", label: c.t("shopFeatures.withPhotos") },
    { value: "hidden", label: c.t("shopFeatures.hidden") },
  ],
  pages: async (c, q) => {
    const { items, total } = await c.store.listProductReviews({ appId: c.app.id, ...reviewFilter((q.filter ?? "all") as ReviewFilter), offset: (q.page - 1) * q.perPage, limit: q.perPage });
    const products = await labelsOf(c, items.map((r) => r.productId));
    return {
      total,
      rows: items.map((r) => ({
        id: String(r.id),
        title: `${r.authorName || c.t("shopFeatures.customer")} ${stars(r.rating)}`,
        subtitle: r.text || c.t("shopFeatures.ofProduct", { product: products.get(r.productId)?.name || c.t("shopFeatures.deletedProduct") }),
        image: r.photoIds[0] ? mediaLink(c.owner.deps.baseUrl, r.photoIds[0]) : products.get(r.productId)?.imageUrl,
        status: reviewState(c, r),
        meta: [products.get(r.productId)?.name || c.t("shopFeatures.deletedProduct"), day(c, r.createdAt)],
        waiting: !r.hidden && !r.replyText,
      })),
    };
  },
  detail: async (c, id) => {
    const r = idOf(id) ? await c.store.getProductReview(c.app.id, idOf(id)!) : null;
    if (!r) return null;
    const product = (await labelsOf(c, [r.productId])).get(r.productId);
    return {
      title: r.authorName || c.t("shopFeatures.customer"),
      subtitle: stars(r.rating),
      images: r.photoIds.map((x) => mediaLink(c.owner.deps.baseUrl, x)),
      status: reviewState(c, r),
      sections: [
        { title: null, text: r.text, facts: [fact(c.t("groups.product"), product?.name || c.t("shopFeatures.deletedProduct")), fact(c.t("phoneShop.rating"), c.t("community.rating", { rating: r.rating })), fact(c.t("common.date"), dayTime(c, r.createdAt))] },
        { title: c.t("community.replyFrom"), text: r.replyText, facts: [fact(c.t("common.date"), dayTime(c, r.replyAt))] },
      ],
      actions: [
        { id: "reply", label: c.t(r.replyText ? "community.changeReply" : "community.reply"), tone: "primary", fields: [field.long("text", c.t("community.yourReply"), { required: true, max: 2000, hint: c.t("community.replyHint") })], values: { text: r.replyText ?? "" } },
        ...(r.replyText ? [{ id: "unreply", label: c.t("community.removeReply"), tone: "danger" as const }] : []),
        r.hidden ? { id: "show", label: c.t("phoneShop.showReview") } : { id: "hide", label: c.t("phoneShop.hideReview"), confirm: c.t("phoneShop.hideReviewText") },
      ],
    };
  },
  acts: {
    reply: { action: saves(replyProductReviewAction) },
    unreply: { action: removeProductReviewReplyAction },
    hide: { action: setProductReviewHiddenAction, data: (_c, _id, _v, data) => data.set("hidden", "1") },
    show: { action: setProductReviewHiddenAction, data: (_c, _id, _v, data) => data.set("hidden", "0") },
  },
};

/** Products by how many want each: no page of their own, their product has one. */
async function wanted(c: Content, all: { key: string; productId: number; name?: string; detail?: string | null; says: string }[]) {
  const labels = new Map<number, { name: string; imageUrl: string | null }>();
  // The labels are asked for fifty at a time.
  const ids = [...new Set(all.map((x) => x.productId))];
  for (let i = 0; i < ids.length; i += 50) for (const [id, label] of await labelsOf(c, ids.slice(i, i + 50))) labels.set(id, label);
  return all.map((x) => ({ id: x.key, title: labels.get(x.productId)?.name || x.name || c.t("shopFeatures.deletedProduct"), subtitle: x.says, image: labels.get(x.productId)?.imageUrl, meta: [x.detail] }));
}

const variationName = async (c: Content, productId: number, variationId: number) => {
  if (!variationId) return null;
  const p = isShop(c.app) ? await c.store.getCatalogProduct(c.app.id, productId) : null;
  return p?.variants?.items.find((v) => v.id === variationId)?.values.join(", ") ?? c.t("shopFeatures.variation", { id: variationId });
};

const waiting: Collection = {
  id: "stock-waiting",
  icon: "notifications",
  group: "requests",
  permission: "catalog",
  has: shopFeaturesOn,
  label: (c) => c.t("shopFeatures.waiting"),
  empty: (c) => c.t("shopFeatures.waitingNone"),
  list: async (c) => {
    const all = await stockAlertCounts(c.store, c.app.id);
    return wanted(c, await Promise.all(all.map(async (w) => ({ key: `${w.productId}-${w.variationId}`, productId: w.productId, name: w.name, detail: await variationName(c, w.productId, w.variationId), says: c.t("shopFeatures.waitingCount", { count: w.count }) }))));
  },
  detail: async (c, id) => {
    const w = (await stockAlertCounts(c.store, c.app.id)).find((x) => `${x.productId}-${x.variationId}` === id);
    if (!w) return null;
    const product = (await labelsOf(c, [w.productId])).get(w.productId);
    return {
      title: product?.name || w.name || c.t("shopFeatures.deletedProduct"),
      subtitle: await variationName(c, w.productId, w.variationId),
      images: [product?.imageUrl ?? null],
      sections: [{ title: null, facts: [fact(c.t("shopFeatures.waiting"), c.t("shopFeatures.waitingCount", { count: w.count }))], text: c.t("shopFeatures.waitingHint") }],
    };
  },
};

const saved: Collection = {
  id: "wishlist",
  icon: "favorite",
  group: "requests",
  permission: "catalog",
  has: shopFeaturesOn,
  label: (c) => c.t("shopFeatures.saved"),
  empty: (c) => c.t("shopFeatures.savedNone"),
  list: async (c) => wanted(c, (await c.store.countShopWishlist(c.app.id)).map((s) => ({ key: String(s.productId), productId: s.productId, says: c.t("shopFeatures.savedCount", { count: s.count }) }))),
  detail: async (c, id) => {
    const s = (await c.store.countShopWishlist(c.app.id)).find((x) => x.productId === idOf(id));
    if (!s) return null;
    const product = (await labelsOf(c, [s.productId])).get(s.productId);
    return { title: product?.name || c.t("shopFeatures.deletedProduct"), images: [product?.imageUrl ?? null], sections: [{ title: null, facts: [fact(c.t("shopFeatures.saved"), c.t("shopFeatures.savedCount", { count: s.count }))] }] };
  },
};

// A store on a platform: what its app took

const LAST = 200;

const deliveries: Collection = {
  id: "app-deliveries",
  icon: "local_shipping",
  group: "requests",
  permission: "catalog",
  has: isConnected,
  label: (c) => c.t("selling.deliveriesTitle"),
  empty: (c) => c.t("selling.deliveriesIntro", { platform: platformOf(c.app) }),
  list: async (c) =>
    (await c.store.listStoreDeliveries(c.app.id, LAST)).map((d) => ({
      id: String(d.id),
      title: d.delivery.recipient?.name ?? d.buyer.name ?? d.buyer.phone ?? c.t("shopFeatures.customer"),
      subtitle: d.lines.join(", "),
      status: d.passed ? state(c.t("selling.passed", { platform: platformOf(c.app) }), "good") : state(c.t("selling.notPassed"), "neutral"),
      meta: [d.delivery.date && joined(c, [day(c, d.delivery.date), d.delivery.slot && slotLabel(d.delivery.slot)]), day(c, d.createdAt)],
      words: [d.buyer.name, d.buyer.phone, d.buyer.email, d.delivery.recipient?.phone],
    })),
  detail: async (c, id) => {
    const d = (await c.store.listStoreDeliveries(c.app.id, LAST)).find((x) => x.id === idOf(id));
    if (!d) return null;
    const { recipient, sender } = d.delivery;
    return {
      title: recipient?.name ?? d.buyer.name ?? d.buyer.phone ?? c.t("shopFeatures.customer"),
      subtitle: d.delivery.date ? joined(c, [day(c, d.delivery.date), d.delivery.slot && slotLabel(d.delivery.slot)]) : null,
      status: d.passed ? state(c.t("selling.passed", { platform: platformOf(c.app) }), "good") : state(c.t("selling.notPassed"), "neutral"),
      sections: [
        { title: c.t("offers.products"), lines: d.lines.map((title) => ({ title })) },
        { title: c.t("selling.recipientLabel"), facts: [...person(c, recipient, c.k("Name")), fact(c.t("selling.address"), recipient?.address, "map")] },
        { title: c.t("selling.sender"), facts: person(c, sender, c.k("Name")) },
        { title: c.t("tech.customer"), facts: person(c, d.buyer, c.k("Name")) },
        { title: c.t("selling.card"), text: d.delivery.message, facts: [d.delivery.anonymous && fact(c.t("selling.card"), c.t("selling.anonymousYes"))] },
        { title: null, facts: [fact(c.t("common.date"), dayTime(c, d.createdAt))] },
      ],
    };
  },
};

const PAID: Record<StorePlatformOrder["status"], Tone> = { awaiting_payment: "neutral", placing: "info", placed: "good", needs_attention: "bad", refunded: "neutral" };
const paidState = (c: Content, p: StorePlatformOrder) =>
  state(
    p.status === "placed" ? c.t("inAppPay.statusPlaced", { number: p.platformOrderNumber ?? "" }) : p.status === "needs_attention" ? c.t("inAppPay.statusAttention") : p.status === "refunded" ? c.t("inAppPay.statusRefunded") : p.status === "placing" ? c.t("inAppPay.statusPlacing") : c.t("inAppPay.statusWaiting"),
    PAID[p.status],
  );

const inAppPayments: Collection = {
  id: "in-app-payments",
  icon: "smartphone",
  group: "requests",
  permission: "settings",
  has: (app) => app.appType === "store" && app.connector?.kind !== "catalog",
  shown: async (c) => c.app.catalogSettings?.checkoutPayment === "in_app" || (await c.store.listStorePlatformOrders(c.app.id, 1)).length > 0,
  label: (c) => c.t("inAppPay.listTitle"),
  empty: (c) => c.t("inAppPay.listEmpty"),
  list: async (c) => {
    const all = await c.store.listStorePlatformOrders(c.app.id, LAST);
    const orders = await Promise.all(all.map((p) => c.store.getCatalogOrder(c.app.id, p.orderId)));
    return all.flatMap((p, i) => {
      const o = orders[i];
      return o ? [{ id: String(o.id), title: c.t("inAppPay.payment", { number: orderNumber(o) }), subtitle: formatCents(o.totalCents, o.currency, c.lang), status: paidState(c, p), meta: [dayTime(c, o.paidAt ?? o.createdAt), o.paymentProvider && PROVIDER_NAME[o.paymentProvider]], waiting: p.status === "needs_attention" }] : [];
    });
  },
  detail: async (c, id) => {
    const o = idOf(id) ? await c.store.getCatalogOrder(c.app.id, idOf(id)!) : null;
    const p = o ? await c.store.getStorePlatformOrder(c.app.id, o.id) : null;
    if (!o || !p) return null;
    const left = formatCents(o.totalCents - (o.refundedCents ?? 0), o.currency, c.lang);
    const refund = o.paymentProvider && refundsByApi(o.paymentProvider) ? c.t("inAppPay.refundAll", { amount: left, provider: PROVIDER_NAME[o.paymentProvider] }) : null;
    return {
      title: c.t("inAppPay.payment", { number: orderNumber(o) }),
      subtitle: formatCents(o.totalCents, o.currency, c.lang),
      status: paidState(c, p),
      sections: [
        { title: null, text: p.status === "needs_attention" && p.problem ? c.t("inAppPay.storeSaid", { message: p.problem.message }) : null, facts: [fact(c.t("common.date"), dayTime(c, o.paidAt ?? o.createdAt)), fact(c.t("gateways.sumGateway"), o.paymentProvider ? PROVIDER_NAME[o.paymentProvider] : null)] },
        { title: c.t("offers.products"), lines: o.lines.map((l) => ({ title: `${count(c, l.quantity)} × ${l.name}`, amount: formatCents(l.unitCents * l.quantity, o.currency, c.lang) })) },
      ],
      actions: p.status === "needs_attention" ? [{ id: "retry", label: c.t("inAppPay.retry"), tone: "primary" as const }, ...(refund ? [{ id: "refund", label: c.t("inAppPay.refund"), tone: "danger" as const, confirm: refund }] : [])] : [],
    };
  },
  acts: { retry: { action: saves(retryPlatformOrderAction), permission: "billing" }, refund: { action: saves(refundPlatformOrderAction), permission: "billing" } },
};

export const REQUESTS: Collection[] = [customOrders, tradeIns, reviews, waiting, saved, deliveries, inAppPayments];
