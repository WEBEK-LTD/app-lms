import { customerLang, customerLangOrNull, type CustomerLang } from "../i18n/customer-lang";
import { everyLangIn } from "../i18n/every-lang";
import { appCustomerLang } from "../bookings/reschedule";
import { hmacSha256, sha256Hex } from "../crypto/tokens";
import type { DataStore } from "../data/store";
import type { App, CatalogOrder, CatalogOrderLine, CatalogProduct, HostedUser, StoreGroup, StoreGroupDeal, StoreGroupMember, StoreGroupMemberOutcome } from "../data/types";
import { notifyDeps } from "../delivery/flow";
import { deliver, type DeliveryNotifyDeps, type Words } from "../delivery/notify";
import { signingSecret } from "../env";
import { PREVIEW_CHECKOUT_NOTICE, PREVIEW_CHECKOUT_PLAN_NOTICE, payUrl } from "../hosted/connectors/catalog";
import type { Connector, ConnectorRequest, ConnectorResult } from "../hosted/connectors/types";
import { keepSum } from "../i18n/sums";
import { hitRateLimit } from "../rate-limit";
import { needsPlace, shippingRulesOf } from "../selling/shipping";
import { checkStoreCheckout, groupDealsOffBy } from "../selling/store";
import { appPause, pauseMessage } from "../shop/pause";
import { boutiqueMap, productOnSale, vendorPartsOf } from "./boutiques";
import { dealOn, dealProductName, dealShown, dealTarget, dealVariantName, groupEndsAt, groupOpen, groupPayBy, GROUP_JOIN_LIMIT, GROUP_LIMITS, GROUP_PAY_HOURS, type DealTarget } from "./group-deals";
import { centsToDecimal, formatCents } from "./money";
import { catalogSettings, orderNumber, payLinkExpired, paymentsSetUp, shippingFor } from "./settings";
import { taxCents, taxOf } from "./tax";

/**
 * 289.16 Group buying's engine (the rules are in group-deals.ts): joining
 * and leaving a group, a complete group's orders, a failed group's news,
 * the hosted API's routes, and the frequent job's part.
 *
 * A group completes when its last place is taken, in the join's own
 * transaction (lib/data/store.ts `joinStoreGroup`). Its settling is taken
 * once: each member, in the order they joined, gets an order at the group's
 * price while the product is sold and enough is in stock (the stock counted
 * for the members before them), waiting for its payment on the shop's
 * payment page for 24 hours, with its own link; a member it can't serve is
 * told and gets none. Each order's link is made from the group and the
 * member, so a settling that stopped part way and is taken again finds the
 * orders it made already instead of making two. Where an order goes is the
 * member's, given when they joined (checked against the shop's areas then),
 * and its shipping is priced as the cart prices it: by the place and the
 * weight, or the flat price. A group whose time ended
 * fails; its members are told and nothing is charged. The frequent job
 * fails the groups whose time ended, settles the ones a request didn't
 * finish, and cancels the group orders not paid in time.
 */

/** A settling taken this long ago that left a member without an outcome is taken again. */
export const GROUP_SETTLE_STALE_MINUTES = 15;

export interface GroupDeps {
  store: DataStore;
  app: App;
  now: Date;
  platformUrl: string;
  /** 289 The app's plan has its boutiques (lib/market/plan.ts `boutiquesOn`); a boutique's product is sold only then. */
  boutiques: boolean;
  /** Signs the orders' payment links; read from the environment when left out. */
  signingSecret?: string;
  /** Who is told, and how (tests: a stand-in for the phones); the app's push account when left out. */
  notify?: DeliveryNotifyDeps;
}

type Event = "ordered" | "out_of_stock" | "unavailable" | "failed" | "ended" | "cancelled";

const WORDS: Record<Event, Record<CustomerLang, (product: string, extra: string) => Words>> = everyLangIn({
  ordered: {
    en: (product, price) => ({ title: "Your group is complete", body: `${product} at ${price}. Pay within 24 hours to get it.` }),
    ar: (product, price) => ({ title: "اكتملت مجموعتك", body: `${product} بسعر ${keepSum(price)}. ادفع خلال 24 ساعة لتحصل عليه.` }),
    tr: (product, price) => ({ title: "Grubunuz tamamlandı", body: `${product}, ${price} fiyatla. Almak için 24 saat içinde ödeyin.` }),
    fr: (product, price) => ({ title: "Votre groupe est complet", body: `${product} à ${price}. Payez sous 24 heures pour en profiter.` }),
  },
  out_of_stock: {
    en: (product) => ({ title: "Your group is complete", body: `${product} sold out before your order could be made. You weren't charged.` }),
    ar: (product) => ({ title: "اكتملت مجموعتك", body: `نفد ${product} قبل إنشاء طلبك، ولم يُخصم منك شيء.` }),
    tr: (product) => ({ title: "Grubunuz tamamlandı", body: `${product} siparişiniz oluşturulmadan tükendi. Sizden ücret alınmadı.` }),
    fr: (product) => ({ title: "Votre groupe est complet", body: `${product} s'est épuisé avant la création de votre commande. Rien n'a été débité.` }),
  },
  unavailable: {
    en: (product) => ({ title: "Your group is complete", body: `${product} isn't available any more, so no order was made. You weren't charged.` }),
    ar: (product) => ({ title: "اكتملت مجموعتك", body: `لم يعد ${product} متاحًا، فلم يُنشأ طلبك ولم يُخصم منك شيء.` }),
    tr: (product) => ({ title: "Grubunuz tamamlandı", body: `${product} artık satışta değil, bu yüzden sipariş oluşturulmadı. Sizden ücret alınmadı.` }),
    fr: (product) => ({ title: "Votre groupe est complet", body: `${product} n'est plus disponible, aucune commande n'a donc été créée. Rien n'a été débité.` }),
  },
  failed: {
    en: (product) => ({ title: "Your group didn't complete", body: `Not enough people joined the group for ${product} in time. You weren't charged.` }),
    ar: (product) => ({ title: "لم تكتمل المجموعة", body: `لم ينضم عدد كافٍ إلى مجموعة ${product} في الوقت المحدد، ولم يُخصم منك شيء.` }),
    tr: (product) => ({ title: "Grup tamamlanmadı", body: `${product} grubuna zamanında yeterli kişi katılmadı. Sizden ücret alınmadı.` }),
    fr: (product) => ({ title: "Votre groupe n'est pas complet", body: `Trop peu de personnes ont rejoint à temps le groupe pour ${product}. Rien n'a été débité.` }),
  },
  ended: {
    en: (product) => ({ title: "The group has ended", body: `The group for ${product} ended before it was complete. You weren't charged.` }),
    ar: (product) => ({ title: "انتهت المجموعة", body: `انتهت مجموعة ${product} قبل أن تكتمل، ولم يُخصم منك شيء.` }),
    tr: (product) => ({ title: "Grup sona erdi", body: `${product} grubu tamamlanmadan sona erdi. Sizden ücret alınmadı.` }),
    fr: (product) => ({ title: "Le groupe a pris fin", body: `Le groupe pour ${product} a pris fin avant d'être complet. Rien n'a été débité.` }),
  },
  cancelled: {
    en: (product, number) => ({ title: "Group order cancelled", body: `Order ${number} for ${product} wasn't paid within 24 hours, so it was cancelled.` }),
    ar: (product, number) => ({ title: "أُلغي طلب المجموعة", body: `أُلغي الطلب ${number} لـ${product} لأنه لم يُدفع خلال 24 ساعة.` }),
    tr: (product, number) => ({ title: "Grup siparişi iptal edildi", body: `${product} için ${number} numaralı sipariş 24 saat içinde ödenmediği için iptal edildi.` }),
    fr: (product, number) => ({ title: "Commande groupée annulée", body: `La commande ${number} pour ${product} n'a pas été payée sous 24 heures, elle a donc été annulée.` }),
  },
});

/** The words of a piece of news in a language (the tests read them). */
export const groupWords = (event: Event, lang: CustomerLang, product: string, extra = ""): Words => WORDS[event][lang](product, extra);

/** Tells a member (push and inbox, in their language or the app's); `group_update` opens their groups in the app. */
async function tell(deps: GroupDeps, member: Pick<StoreGroupMember, "userId" | "lang" | "groupId">, event: Event, product: CatalogProduct | null, extra = ""): Promise<void> {
  try {
    const lang = customerLangOrNull(member.lang) ?? (await appCustomerLang(deps.store, deps.app.id));
    const name = product ? dealProductName({ product }, lang) : "";
    await deliver(deps.notify ?? notifyDeps({ store: deps.store, app: deps.app, now: deps.now }), member.userId, groupWords(event, lang, name, extra), { type: "group_update", group_id: String(member.groupId), group_event: event }, true);
  } catch (error) {
    console.error(`[groups] telling a member of group ${member.groupId}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/** A group order's payment link: made from the group and the member, so a settling taken again finds the order it made. */
export function groupPayToken(secret: string, appId: string, groupId: number, memberId: number): string {
  return hmacSha256(hmacSha256(secret, `group-pay:${appId}`), `${groupId}.${memberId}`);
}

const secretOf = (deps: Pick<GroupDeps, "signingSecret">) => deps.signingSecret ?? signingSecret();

/**
 * Where a member's order goes and its shipping, read and quoted as the
 * checkout does (lib/selling/store.ts `checkStoreCheckout`, no delivery day
 * nor gift details): the place in `body` (`place`, or a `delivery_address`),
 * the line's subtotal at `priceCents` and its weight (the product's × the
 * quantity, as the cart's). The place is needed when the product ships and
 * the shop delivers to some places only or prices by place; one outside the
 * shop's areas is refused, with the checkout's words.
 */
function groupDelivery(app: App, body: unknown, now: Date, line: { product: CatalogProduct; quantity: number; priceCents: number }) {
  const physical = !line.product.digital;
  return checkStoreCheckout(app, body, now, {
    quote: true,
    // Never asked: the standard checkout needs no day.
    counts: async () => ({}),
    fees: true,
    subtotalCents: line.priceCents * line.quantity,
    physical,
    requirePlace: physical && needsPlace(shippingRulesOf(catalogSettings(app))),
    weightGrams: (line.product.weightGrams ?? 0) * line.quantity,
  });
}

/**
 * The member's order at the group's price: one line, no offer, coupon or
 * points; tax as the shop has it; shipping to the member's place as the cart
 * prices it (by place and weight), or the flat price when they gave none.
 * Null when the shop no longer delivers to their place (its areas changed
 * since they joined).
 */
async function memberOrder(deps: GroupDeps, group: StoreGroup, member: StoreGroupMember, target: DealTarget, vendors: Awaited<ReturnType<typeof boutiqueMap>>): Promise<CatalogOrder | null> {
  const { store, app, now } = deps;
  const tokenHash = sha256Hex(groupPayToken(secretOf(deps), app.id, group.id, member.id));
  const made = await store.getCatalogOrderByToken(tokenHash);
  if (made && made.appId === app.id) return made;
  const settings = catalogSettings(app);
  const { product, variant } = target;
  const line: CatalogOrderLine = {
    productId: product.id,
    name: variant ? `${product.name} - ${variant.values.join(", ")}` : product.name,
    ...(variant ? { variantId: variant.id, variant: variant.values.join(", ") } : {}),
    quantity: member.quantity,
    unitCents: group.priceCents,
    imageAssetId: product.imageAssetIds[0] ?? null,
    digital: product.digital,
    // Its weight, as the cart's lines keep it.
    ...((product.weightGrams ?? 0) > 0 ? { weightGrams: product.weightGrams! } : {}),
    ...(product.vendorId != null && vendors.has(product.vendorId) ? { vendorId: product.vendorId } : {}),
  };
  const subtotal = group.priceCents * member.quantity;
  let shipping = shippingFor(settings, subtotal, !product.digital);
  // Where it goes and how its shipping was priced, as a checkout's order keeps them.
  let delivery: CatalogOrder["delivery"] = null;
  if (member.place) {
    const checked = await groupDelivery(app, { place: member.place }, now, { product, quantity: member.quantity, priceCents: group.priceCents });
    if (!checked.ok) return null;
    delivery = checked.delivery;
    if (checked.shipping) shipping = checked.shipping.cents;
  }
  const t = taxOf(settings);
  const before = subtotal + shipping;
  const tax = t ? { label: t.label, rateBps: t.rateBps, included: t.included, cents: taxCents(t, before) } : null;
  const totalCents = before + (tax && !tax.included ? tax.cents : 0);
  const vendorParts = vendorPartsOf([line], vendors, now);
  const order: Omit<CatalogOrder, "id"> = {
    lang: member.lang,
    appId: app.id,
    tokenHash,
    userId: member.userId,
    status: "pending",
    lines: [line],
    subtotalCents: subtotal,
    shippingCents: shipping,
    totalCents,
    customerCurrency: null,
    couponCode: null,
    discountCents: 0,
    points: null,
    tax: tax && tax.cents > 0 ? tax : null,
    currency: settings.currency,
    customer: null,
    paymentId: null,
    createdAt: now,
    paidAt: null,
    updatedAt: now,
    commissionCents: null,
    itemTransactionIds: null,
    payoutApprovedAt: null,
    fulfilment: null,
    fulfilmentStatus: null,
    delivery,
    deliveryDate: null,
    groupBuy: { groupId: group.id, dealId: group.dealId },
    ...(vendorParts ? { vendorParts } : {}),
  };
  try {
    return await store.createCatalogOrder(order);
  } catch (error) {
    // Another settling of the same group made it at the same moment (the link is unique).
    const again = await store.getCatalogOrderByToken(tokenHash);
    if (again && again.appId === app.id) return again;
    throw error;
  }
}

export interface SettleReport {
  ordered: number;
  short: number;
  told: number;
}

/**
 * Settles a complete or failed group, once (lib/data/store.ts
 * `claimStoreGroupSettlement`): a complete group's members get their orders
 * in the order they joined, while the stock lasts; a failed group's are
 * told. Null when it wasn't to be settled now.
 */
export async function settleGroup(deps: GroupDeps, group: StoreGroup): Promise<SettleReport | null> {
  const { store, app, now } = deps;
  if (group.status === "open") return null;
  if (!(await store.claimStoreGroupSettlement(app.id, group.id, now, new Date(now.getTime() - GROUP_SETTLE_STALE_MINUTES * 60_000)))) return null;
  const members = await store.listStoreGroupMembers(app.id, [group.id]);
  const product = await store.getCatalogProduct(app.id, group.productId);
  const report: SettleReport = { ordered: 0, short: 0, told: 0 };
  if (group.status === "failed") {
    // Ended before its time (the owner turned the deal off), or its time ran out.
    const event: Event = group.closedAt && group.closedAt.getTime() < group.endsAt.getTime() ? "ended" : "failed";
    for (const member of members) {
      await tell(deps, member, event, product);
      report.told += 1;
    }
    return report;
  }
  const vendors = await boutiqueMap(store, app, deps.boutiques);
  const target = product && productOnSale(product, vendors, deps.boutiques) && paymentsSetUp(app) ? dealTarget(product, group.variantId) : null;
  // The stock left for the members still waiting: what the ones served before (a settling that stopped part way) had counted.
  let left = target?.stock ?? null;
  for (const m of members) if (m.outcome === "ordered" && left !== null) left -= m.quantity;
  const settings = catalogSettings(app);
  for (const member of members) {
    if (member.outcome !== null) continue;
    let outcome: StoreGroupMemberOutcome;
    let order: CatalogOrder | null = null;
    if (!target) outcome = "unavailable";
    else if (left !== null && member.quantity > left) outcome = "out_of_stock";
    else {
      order = await memberOrder(deps, group, member, target, vendors);
      // None: the shop no longer delivers where it goes.
      if (order && left !== null) left -= member.quantity;
      outcome = order ? "ordered" : "unavailable";
    }
    await store.setStoreGroupMemberOutcome(app.id, member.id, outcome, order?.id ?? null);
    await tell(deps, member, outcome, product, order ? formatCents(group.priceCents, settings.currency) : "");
    if (outcome === "ordered") report.ordered += 1;
    else report.short += 1;
    report.told += 1;
  }
  return report;
}

/** Settles a group, a failure written to the log (the frequent job tries again). */
async function settleSafely(deps: GroupDeps, group: StoreGroup): Promise<void> {
  try {
    await settleGroup(deps, group);
  } catch (error) {
    console.error(`[groups] settling group ${group.id}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export type JoinOutcome =
  | { ok: true; group: StoreGroup; member: StoreGroupMember; completed: boolean }
  | { ok: false; status: number; code: string; message: string };

const refused = (status: number, code: string, message: string): JoinOutcome => ({ ok: false, status, code, message });

/**
 * A customer joins a deal's open group (or starts one): the deal on, its
 * product sold with enough in stock, the shop taking orders (and offering
 * group deals: not the gift checkout), and where it goes when the shop asks
 * (`place`: the checkout's `place` or `delivery_address`, checked against
 * its areas now). Completing it settles it right away; a group whose time
 * had ended is settled as failed.
 */
export async function joinGroup(
  deps: GroupDeps & { preview?: boolean; cardPayments?: boolean },
  user: Pick<HostedUser, "id">,
  input: { dealId: number; quantity: number; lang: string | null; place?: { place?: unknown; delivery_address?: unknown } },
): Promise<JoinOutcome> {
  const { store, app, now } = deps;
  const sellsForReal = paymentsSetUp(app) && deps.cardPayments !== false;
  if (deps.preview === true && !sellsForReal) {
    const notice = paymentsSetUp(app) ? PREVIEW_CHECKOUT_PLAN_NOTICE : PREVIEW_CHECKOUT_NOTICE;
    return refused(409, "preview_checkout", notice[customerLang(input.lang)]);
  }
  if (deps.cardPayments === false) return refused(403, "feature_disabled", "Ordering isn't available in this app.");
  const paused = appPause(app, now);
  if (paused) return refused(409, "shop_paused", pauseMessage(paused));
  if (!paymentsSetUp(app)) return refused(503, "shop_unavailable", "This shop can't take orders yet. Please try again later.");
  // Not offered in the gift checkout (nor a restaurant's).
  if (groupDealsOffBy(app)) return refused(409, "not_available", "This product isn't available for group buying right now.");
  const deal = await store.getStoreGroupDeal(app.id, input.dealId);
  if (!deal) return refused(404, "not_found", "Group deal not found.");
  if (!dealOn(deal, now)) return refused(409, "deal_closed", "This group deal isn't on right now.");
  const product = await store.getCatalogProduct(app.id, deal.productId);
  const vendors = await boutiqueMap(store, app, deps.boutiques);
  const target = product && productOnSale(product, vendors, deps.boutiques) ? dealTarget(product, deal.variantId) : null;
  if (!dealShown(deal, target, now)) return refused(409, "not_available", "This product isn't available for group buying right now.");
  if (target.stock !== null && target.stock < input.quantity) return refused(409, "out_of_stock", "There aren't enough of this product in stock.");
  // Where it goes, when the shop asks: checked now, not when they pay.
  const where = await groupDelivery(app, { place: input.place?.place, delivery_address: input.place?.delivery_address }, now, { product: target.product, quantity: input.quantity, priceCents: deal.priceCents });
  if (!where.ok) return refused(where.status, where.code, where.message);
  const joined = await store.joinStoreGroup({
    appId: app.id,
    dealId: deal.id,
    userId: user.id,
    quantity: input.quantity,
    lang: input.lang,
    now,
    terms: { productId: deal.productId, variantId: deal.variantId, priceCents: deal.priceCents, size: deal.size, endsAt: groupEndsAt(deal, now) },
    // Kept for its order.
    place: where.delivery.place ?? null,
  });
  if (!joined.ok && joined.reason === "no_deal") return refused(409, "deal_closed", "This group deal isn't on right now.");
  if (joined.expired) await settleSafely(deps, joined.expired);
  if (!joined.ok) return refused(409, "already_joined", "You're already in this group.");
  if (joined.completed) await settleSafely(deps, joined.group);
  return { ok: true, group: joined.group, member: joined.member, completed: joined.completed };
}

/**
 * The owner turned a deal off (or changed what it is on): its open group
 * fails now and its members are told. Nothing was charged.
 */
export async function closeDealGroups(deps: GroupDeps, deal: Pick<StoreGroupDeal, "id">): Promise<number> {
  const { store, app, now } = deps;
  let closed = 0;
  for (const group of await store.listStoreGroups(app.id, { dealIds: [deal.id], statuses: ["open"], limit: 10 })) {
    if (!(await store.failStoreGroup(app.id, group.id, now))) continue;
    closed += 1;
    await settleSafely(deps, { ...group, status: "failed", closedAt: now });
  }
  return closed;
}

// The hosted API (docs/api/openapi.yaml `/store/groups/{group_id}`, `/me/groups`).

export interface GroupRouteDeps {
  store: DataStore;
  app: App;
  platformUrl: string;
  boutiques: boolean;
  cardPayments?: boolean;
  preview?: boolean;
  signingSecret?: string;
  notify?: DeliveryNotifyDeps;
}

/** The member's own part of a group: their quantity and, once it completed, their order and its payment. */
function memberJson(deps: GroupRouteDeps, group: StoreGroup, member: StoreGroupMember, order: CatalogOrder | null, now: Date) {
  const payBy = order ? groupPayBy(order) : null;
  const payable = order !== null && order.status === "pending" && !order.manualPayment && !payLinkExpired(order, now);
  let pay: string | null = null;
  if (payable) {
    try {
      pay = payUrl(deps.platformUrl, groupPayToken(deps.signingSecret ?? signingSecret(), deps.app.id, group.id, member.id));
    } catch {
      pay = null;
    }
  }
  return {
    quantity: member.quantity,
    joined_at: member.joinedAt.toISOString(),
    can_leave: groupOpen(group, now),
    outcome: member.outcome,
    order: order
      ? {
          id: order.id,
          number: orderNumber(order),
          status: order.status,
          total: formatCents(order.totalCents, order.currency),
          total_amount: centsToDecimal(order.totalCents, order.currency),
          currency: order.currency,
          // 96.2 Waiting for a bank transfer or the owner's own method: it is paid outside the app.
          awaiting_manual_payment: order.status === "pending" && Boolean(order.manualPayment),
          pay_url: pay,
          pay_by: payBy ? payBy.toISOString() : null,
        }
      : null,
  };
}

/** `StoreGroup` in the contract: a group, its product's card (null once it isn't sold), and the customer's part when they are in it. */
function groupJson(deps: GroupRouteDeps, group: StoreGroup, now: Date, product: unknown, name: string, mine: { member: StoreGroupMember; order: CatalogOrder | null } | null) {
  const currency = catalogSettings(deps.app).currency;
  const open = groupOpen(group, now);
  return {
    id: group.id,
    deal_id: group.dealId,
    // An open group whose time ended is failing: the frequent job or the next join closes it.
    status: group.status === "open" && !open ? "failed" : group.status,
    product_id: group.productId,
    variation_id: group.variantId,
    name,
    product: product ?? null,
    price: formatCents(group.priceCents, currency),
    price_amount: centsToDecimal(group.priceCents, currency),
    currency,
    size: group.size,
    members: group.memberCount,
    places_left: Math.max(0, group.size - group.memberCount),
    started_at: group.startedAt.toISOString(),
    ends_at: group.endsAt.toISOString(),
    seconds_left: open ? Math.max(0, Math.floor((group.endsAt.getTime() - now.getTime()) / 1000)) : null,
    closed_at: group.closedAt ? group.closedAt.toISOString() : (group.status === "open" && !open ? group.endsAt.toISOString() : null),
    max_quantity: GROUP_LIMITS.quantityMax,
    me: mine ? memberJson(deps, group, mine.member, mine.order, now) : null,
  };
}

/** Groups as the app shows them: their products' cards from the shop's own listing (with their sale and offers), the customer's part. */
async function groupsJson(deps: GroupRouteDeps, inner: Connector, request: ConnectorRequest, groups: StoreGroup[], members: StoreGroupMember[]) {
  const { store, app } = deps;
  const ids = [...new Set(groups.map((g) => g.productId))];
  const listed = ids.length ? await inner.handle({ ...request, method: "GET", path: ["store", "products"], query: new URLSearchParams({ ids: ids.slice(0, 50).join(",") }), body: null }) : null;
  const cards = new Map<number, unknown>();
  for (const item of ((listed?.body as { items?: { id: number }[] } | undefined)?.items ?? [])) cards.set(item.id, item);
  const products = new Map<number, CatalogProduct | null>();
  for (const id of ids) products.set(id, await store.getCatalogProduct(app.id, id));
  const mineBy = new Map(members.filter((m) => m.userId === request.user?.id).map((m) => [m.groupId, m]));
  const orders = new Map<number, CatalogOrder | null>();
  for (const m of mineBy.values()) if (m.orderId !== null) orders.set(m.orderId, await store.getCatalogOrder(app.id, m.orderId));
  return groups.map((g) => {
    const product = products.get(g.productId) ?? null;
    const variant = product?.variants?.items.find((v) => v.id === g.variantId) ?? null;
    const base = product ? dealProductName({ product }, request.lang) : "";
    const name = product && variant ? `${base} - ${dealVariantName({ product, variant }, request.lang)}` : base;
    const mine = mineBy.get(g.id);
    return groupJson(deps, g, request.now, cards.get(g.productId), name, mine ? { member: mine, order: mine.orderId !== null ? (orders.get(mine.orderId) ?? null) : null } : null);
  });
}

const intOf = (value: unknown) => (typeof value === "number" && Number.isSafeInteger(value) ? value : typeof value === "string" && /^\d{1,15}$/.test(value.trim()) ? Number(value) : NaN);

/** `GET /store/groups/{id}`, `GET /me/groups`, `POST /me/groups`, `DELETE /me/groups/{id}`, and the customer's part on a product's deal; null for any other route. */
export async function handleGroupRoute(deps: GroupRouteDeps, inner: Connector, request: ConnectorRequest): Promise<ConnectorResult | null> {
  const p = request.path;
  const { store, app } = deps;
  const engine = (): GroupDeps & { preview?: boolean; cardPayments?: boolean } => ({ store, app, now: request.now, platformUrl: deps.platformUrl, boutiques: deps.boutiques, signingSecret: deps.signingSecret, notify: deps.notify, preview: deps.preview, cardPayments: deps.cardPayments });
  const one = async (group: StoreGroup) => {
    const members = request.user ? await store.listStoreGroupMembers(app.id, [group.id]) : [];
    const [json] = await groupsJson(deps, inner, request, [group], members);
    return json!;
  };
  if (request.method === "GET" && p.length === 3 && p[0] === "store" && p[1] === "groups") {
    const id = intOf(p[2]);
    const group = Number.isSafeInteger(id) ? await store.getStoreGroup(app.id, id) : null;
    if (!group) return { status: 404, body: { code: "not_found", message: "Group not found." } };
    return { status: 200, body: await one(group) };
  }
  if (p[0] === "me" && p[1] === "groups" && (p.length === 2 || p.length === 3)) {
    // The hosted API answers 401 itself for a `/me` route without a customer.
    if (!request.user) return { status: 401, body: { code: "unauthorized", message: "Sign in to join a group." } };
    const user = request.user;
    if (request.method === "GET" && p.length === 2) {
      const mine = await store.listStoreGroupMemberships(app.id, user.id, 50);
      const groups = await store.listStoreGroups(app.id, { ids: mine.map((m) => m.groupId), limit: 50 });
      const byId = new Map(groups.map((g) => [g.id, g]));
      const ordered = mine.map((m) => byId.get(m.groupId)).filter((g): g is StoreGroup => Boolean(g));
      return { status: 200, body: { items: await groupsJson(deps, inner, request, ordered, mine) } };
    }
    if (request.method === "POST" && p.length === 2) {
      const body = (request.body ?? {}) as { deal_id?: unknown; quantity?: unknown; place?: unknown; delivery_address?: unknown };
      const dealId = intOf(body.deal_id);
      const quantity = body.quantity === undefined ? 1 : intOf(body.quantity);
      if (!(dealId > 0)) return { status: 400, body: { code: "invalid_request", message: "Choose a group deal." } };
      if (!(quantity >= 1 && quantity <= GROUP_LIMITS.quantityMax)) return { status: 400, body: { code: "invalid_request", message: "Choose a quantity from 1 to 5." } };
      const limit = await hitRateLimit(store, GROUP_JOIN_LIMIT, `${app.id}:${user.id}`, request.now);
      if (!limit.allowed) return { status: 429, body: { code: "rate_limited", message: "Too many tries in a short time. Please try again later.", retry_after_seconds: limit.retryAfter } };
      const joined = await joinGroup(engine(), user, { dealId, quantity, lang: request.lang ?? null, place: { place: body.place, delivery_address: body.delivery_address } });
      if (!joined.ok) return { status: joined.status, body: { code: joined.code, message: joined.message } };
      const fresh = (await store.getStoreGroup(app.id, joined.group.id)) ?? joined.group;
      return { status: 200, body: await one(fresh) };
    }
    if (request.method === "DELETE" && p.length === 3) {
      const id = intOf(p[2]);
      if (!Number.isSafeInteger(id)) return { status: 404, body: { code: "not_found", message: "Group not found." } };
      const limit = await hitRateLimit(store, GROUP_JOIN_LIMIT, `${app.id}:${user.id}`, request.now);
      if (!limit.allowed) return { status: 429, body: { code: "rate_limited", message: "Too many tries in a short time. Please try again later.", retry_after_seconds: limit.retryAfter } };
      const left = await store.leaveStoreGroup(app.id, id, user.id, request.now);
      if (left === "not_member") return { status: 404, body: { code: "not_found", message: "You're not in this group." } };
      if (left === "closed") return { status: 409, body: { code: "group_closed", message: "This group has closed: it completed or its time ended." } };
      const group = await store.getStoreGroup(app.id, id);
      return { status: 200, body: { left: true, group: group ? await one(group) : null } };
    }
    return null;
  }
  return null;
}

/** The customer's part on a product's deal (`ProductGroupDeal.me`): their quantity while they are in its open group. */
async function withMine(store: DataStore, app: App, request: ConnectorRequest, result: ConnectorResult | null): Promise<ConnectorResult | null> {
  const body = result?.body as { group_deal?: { group_id: number | null } & Record<string, unknown> } | undefined;
  if (!result || result.status !== 200 || !body?.group_deal) return result;
  let me: { quantity: number; joined_at: string } | null = null;
  if (request.user && body.group_deal.group_id !== null) {
    const member = (await store.listStoreGroupMembers(app.id, [body.group_deal.group_id])).find((m) => m.userId === request.user!.id);
    if (member) me = { quantity: member.quantity, joined_at: member.joinedAt.toISOString() };
  }
  return { ...result, body: { ...body, group_deal: { ...body.group_deal, me } } };
}

/** A shop's connector with group buying's routes, `store.group_deals` in its config, and the customer's part on a product's deal. */
export function withStoreGroups(inner: Connector, deps: GroupRouteDeps): Connector {
  return {
    async config() {
      const config = await inner.config();
      const store = config.store && typeof config.store === "object" ? (config.store as Record<string, unknown>) : null;
      if (!store) return config;
      // 289.16 Whether the shop has group deals: the app's "My groups" in the account (none in the gift checkout).
      const deals = groupDealsOffBy(deps.app) ? [] : await deps.store.listStoreGroupDeals(deps.app.id);
      return { ...config, store: { ...store, group_deals: deals.length > 0 } };
    },
    ...(inner.taggedProducts ? { taggedProducts: (tag: string) => inner.taggedProducts!(tag) } : {}),
    async handle(request) {
      const own = await handleGroupRoute(deps, inner, request);
      if (own) return own;
      const result = await inner.handle(request);
      const p = request.path;
      return request.method === "GET" && p.length === 3 && p[0] === "store" && p[1] === "products" ? withMine(deps.store, deps.app, request, result) : result;
    },
  };
}

// The frequent job.

export interface GroupJobDeps {
  store: DataStore;
  now: Date;
  platformUrl: string;
  /** 289 Whether an app's plan has its boutiques. */
  boutiquesFor: (app: App) => Promise<boolean>;
  signingSecret?: string;
  /** Tests: who is told. */
  notifyFor?: (app: App) => DeliveryNotifyDeps;
  limit?: number;
}

export interface GroupJobReport {
  /** Groups whose time ended without enough members. */
  failed: number;
  /** Complete groups whose orders were made, and failed ones whose members were told. */
  settled: number;
  /** Group orders not paid within 24 hours. */
  cancelled: number;
}

/** How long a group order whose payment started may still be paid by its provider (lib/payments/payable.ts `PAYABLE_HOURS`). */
export type PayableHours = (provider: NonNullable<CatalogOrder["paymentProvider"]>) => number;

/**
 * One run: fails the open groups whose time ended and settles the groups
 * waiting for it, then cancels the group orders not paid within 24 hours. A
 * payment started on the provider's page in time stays payable as long as
 * the provider takes it (`payableHours`), then its order is cancelled too.
 */
export async function runStoreGroups(deps: GroupJobDeps, payableHours: PayableHours): Promise<GroupJobReport> {
  const { store, now } = deps;
  const report: GroupJobReport = { failed: 0, settled: 0, cancelled: 0 };
  const apps = new Map<string, App | null>();
  const appOf = async (id: string) => {
    if (!apps.has(id)) apps.set(id, await store.getAppById(id));
    return apps.get(id) ?? null;
  };
  const engineFor = async (app: App): Promise<GroupDeps> => ({ store, app, now, platformUrl: deps.platformUrl, boutiques: await deps.boutiquesFor(app), signingSecret: deps.signingSecret, notify: deps.notifyFor?.(app) });
  const due = await store.listStoreGroupsDue(now, new Date(now.getTime() - GROUP_SETTLE_STALE_MINUTES * 60_000), deps.limit ?? 50);
  for (const group of due) {
    const app = await appOf(group.appId);
    if (!app) continue;
    try {
      let settling = group;
      if (group.status === "open") {
        if (!(await store.failStoreGroup(app.id, group.id, group.endsAt))) continue;
        report.failed += 1;
        settling = { ...group, status: "failed", closedAt: group.endsAt };
      }
      if (await settleGroup(await engineFor(app), settling)) report.settled += 1;
    } catch (error) {
      console.error(`[groups] group ${group.id}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  const unpaid = await store.listUnpaidGroupOrders(new Date(now.getTime() - GROUP_PAY_HOURS * 3_600_000), deps.limit ?? 50);
  for (const order of unpaid) {
    // A payment started on the provider's page: as long as the provider may still take it.
    if (order.providerRef && now.getTime() - order.createdAt.getTime() < (GROUP_PAY_HOURS + payableHours(order.paymentProvider ?? "iyzico")) * 3_600_000) continue;
    const app = await appOf(order.appId);
    if (!app || !(await store.cancelUnpaidCatalogOrder(app.id, order.id, now))) continue;
    report.cancelled += 1;
    if (order.userId !== null && order.groupBuy) {
      const engine = await engineFor(app);
      const product = await store.getCatalogProduct(app.id, order.lines[0]?.productId ?? 0);
      await tell(engine, { userId: order.userId, lang: order.lang ?? null, groupId: order.groupBuy.groupId }, "cancelled", product, orderNumber(order));
    }
  }
  return report;
}
