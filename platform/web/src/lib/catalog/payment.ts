import { isLang } from "@/i18n/config";
import { appPhoneCode } from "../hosted/country-code";
import { allocate } from "../market/currency";
import { centsStep } from "../money/currencies";
import { announceWaiting } from "../delivery/flow";
import { payShipmentOrder } from "../delivery/payment";
import { announceOrder } from "../food/flow";
import { payFoodOrder } from "../food/payment";
import { payClubMembership, payMarketOrder } from "../market/flow";
import { pushNewMarketOrder } from "../owner/push";
import { pushRental, pushTrip } from "../owner/requests-push";
import { pushOwnerSafely } from "../owner/push-env";
import { payFee } from "../school/fees";
import { tellFeePaid } from "../school/flow";
import { settleFee } from "../rides/flow";
import { payHomeService } from "../home-services/payment";
import { getHomeServicesStore } from "../home-services/store/get";
import { payRide } from "../rides/payment";
import { payTravelBooking } from "../travel/payment";
import { tellTraveller } from "../hosted/connectors/travel";
import { tellShowroom } from "../showroom/notify";
import { payShowroomRental } from "../showroom/rentals";
import { membershipEnd } from "../bookings/memberships";
import { spendOrderPoints } from "./loyalty";
import { taxLabel } from "./tax";
import { bookingSetup } from "../bookings/setup";
import { parseAnyPhone } from "../hosted/phone";
import type { DataStore } from "../data/store";
import type { App, CatalogCustomer, CatalogFulfilment, CatalogOrder } from "../data/types";
import { PaymentError } from "../payments/errors";
import { approvePaymentItem, IyzicoError } from "../payments/iyzico";
import { confirmCheckout, startCheckout, type CheckoutLine, type ProviderUrls } from "../payments/provider";
import { spreadDiscount } from "./coupons";
import { offerLabel, providerLineCents } from "./offers";
import { formatCents } from "./money";
import { getDashT } from "@/i18n/dashboard";
import { formatDate } from "@/i18n/format";
import { CUSTOMER_LANGS, dashboardLang, type CustomerLang } from "../i18n/customer-lang";
import { everyLang } from "../i18n/every-lang";
import { sumFor } from "../i18n/sums";
import { optionsText } from "./options";
import { catalogSettings, orderNumber, type CheckoutAccount } from "./settings";
import { stripeKeysProblem } from "../payments/stripe-keys";
import { cancelStripeIntent, StripeError } from "../payments/stripe";
import { ensureWalletDomain } from "../payments/wallets";
import { emailTemplate, renderTemplate } from "../email/templates";
import { checkTicketHold, holdForPayment, noticeRefundDue, providerPageExpiry } from "../events/holds";
import { noteAppError } from "../watch/app-errors";

/**
 * 168 Whether the payment page may leave the city empty: the order already
 * says where it goes (a gift's recipient with an address, or a pin on the
 * map), and the app never asked for a city (a shop priced by distance).
 */
export function cityOptionalFor(order: Pick<CatalogOrder, "delivery">): boolean {
  const d = order.delivery;
  if (!d || d.place?.city) return false;
  return Boolean((d.place && d.place.lat !== null && d.place.lng !== null) || d.recipient?.address);
}

/** What the payment page asks for, checked; or the errors per field. */
export function readCustomer(
  app: App,
  input: Record<string, unknown>,
  opts: { cityOptional?: boolean } = {},
): { ok: true; customer: CatalogCustomer } | { ok: false; errors: Record<string, string> } {
  const text = (name: string, max: number) => (typeof input[name] === "string" ? (input[name] as string).trim().slice(0, max) : "");
  const errors: Record<string, string> = {};
  const name = text("name", 80);
  if (name.length < 3 || !name.includes(" ")) errors.name = "Enter your first and last name.";
  const phone = parseAnyPhone(text("phone", 24), appPhoneCode(app));
  if (!phone) errors.phone = "Enter a valid mobile number.";
  const email = text("email", 191);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Enter a valid email address.";
  const city = text("city", 60);
  // 168 An order already going to a place (the gift's recipient, a pin on the map) needs no city typed again.
  if (city.length < 2 && !(opts.cityOptional && city === "")) errors.city = "Enter your city.";
  const address = text("address", 300);
  if (address.length < 8) errors.address = "Enter your full address.";
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, customer: { name, phone: phone!.e164, email, city, address } };
}

export interface PaymentDeps {
  store: DataStore;
  app: App;
  /** The shop's own account (37 iyzico, Kashier, Fawaterk, Stripe or PayPal); 72 for an old marketplace order, the account it started with. */
  account: CheckoutAccount;
  fetcher?: typeof fetch;
  /** The providers' addresses in tests. */
  urls?: ProviderUrls;
  now: Date;
}

/**
 * 153 iyzico's or Kashier's own card form, for inside our payment page: iyzico's
 * Checkout Form (the script it gives with the payment, which fills the div
 * `iyzipay-checkout-form`), Kashier's payment session in a frame. Either is
 * the same payment as the provider's page, which stays the way out when the
 * form can't load.
 */
export type GatewayEmbed = { provider: "iyzico"; formContent: string } | { provider: "kashier"; frameUrl: string };

/**
 * How a card payment started: the provider's page to go to (153 with
 * iyzico's or Kashier's form to show in our page first), or 144 Stripe's
 * card form to mount inside our payment page (its session's secret, the
 * shop's publishable key).
 */
export type StartedPayment = { url: string; stripe: null; embed?: GatewayEmbed } | { url: null; stripe: { clientSecret: string; publishableKey: string } };

/**
 * 153 The provider's form for our page, when it has one: iyzico's Checkout
 * Form (when its answer brought it), Kashier's session page. Fawaterk and
 * PayPal keep their own pages (ROADMAP 153: Fawaterk's frame makes its own
 * invoice, PayPal's buttons open PayPal's window).
 */
export function gatewayEmbed(provider: CheckoutAccount["account"]["provider"], started: { url: string; iyzicoFormContent?: string }): GatewayEmbed | null {
  if (provider === "iyzico" && started.iyzicoFormContent) return { provider: "iyzico", formContent: started.iyzicoFormContent };
  if (provider === "kashier") return { provider: "kashier", frameUrl: started.url };
  return null;
}

/**
 * 144 The shop's publishable key when Stripe's card form can go inside our
 * page: saved, and of the same mode (test or live) as the secret key.
 */
export function stripeEmbeddedKey(app: App, account: CheckoutAccount["account"]): string | null {
  if (account.provider !== "stripe") return null;
  const payment = catalogSettings(app).payment;
  const publishable = payment?.provider === "stripe" ? (payment.publishableKey ?? null) : null;
  return publishable && stripeKeysProblem(account.keys.secretKey, publishable) === null ? publishable : null;
}

/**
 * Saves the customer on the order and starts the card payment: on the
 * provider's page, or 144 with Stripe (its publishable key saved) its card
 * form inside our page; `hosted` asks for Stripe's page all the same (the
 * form couldn't load). When Stripe won't start an embedded session, its page
 * is used instead. 153 iyzico's and Kashier's forms come with their page,
 * for inside ours (`embed`); `hosted` leaves them out.
 */
export async function startPayment(
  deps: PaymentDeps & {
    order: CatalogOrder;
    customer: CatalogCustomer;
    ip: string;
    /** Where the provider sends the customer back, and posts its webhook (lib/payments/routes.ts). */
    callbackUrls: { returnUrl: string; webhookUrl: string | null };
    hosted?: boolean;
    /** 155 The payment page's domain, registered for Apple Pay and Google Pay in the shop's Stripe account before its form (lib/payments/wallets.ts); null: none. */
    walletDomain?: string | null;
  },
): Promise<StartedPayment> {
  const { order, customer } = deps;
  const { account } = deps.account;
  // 72 Yallapp never collects payments for its clients: a sale is always paid into the shop's own account.
  if (deps.account.marketplace) throw new Error("A sale is never paid into Yallapp's account.");
  // 49 Tickets: never start a payment for places already released.
  await checkTicketHold(deps.store, deps.app, order, deps.now);
  const tickets = deps.app.connector?.kind === "events";
  // 91.1 A coupon's discount (91.4 and the points') comes off the products, so the lines add up to what is charged.
  // 289.14 Each line less what its "Buy X, get Y" offers took off it first.
  const lineCents = providerLineCents(order.lines, (order.discountCents ?? 0) + (order.points?.discountCents ?? 0), spreadDiscount);
  const lines: CheckoutLine[] = order.lines.map((l, i) => ({
    id: `${l.productId}-${i}`,
    name: l.quantity > 1 && account.provider !== "iyzico" ? `${l.name} × ${l.quantity}` : l.name,
    cents: lineCents[i]!,
    category: "Products",
    digital: l.digital,
  }));
  if (order.shippingCents > 0) {
    lines.push({ id: "shipping", name: "Shipping", cents: order.shippingCents, category: "Shipping", digital: true });
  }
  // 91.5 An added tax is its own line, so the lines add up to what is charged.
  if (order.tax && !order.tax.included && order.tax.cents > 0) {
    lines.push({ id: "tax", name: order.tax.label, cents: order.tax.cents, category: "Tax", digital: true });
  }
  // 135.7 Charged in the customer's currency: the total there, the lines in proportion (still adding up to it).
  const charge = chargedAmount(order);
  const publishableKey = deps.hosted ? null : stripeEmbeddedKey(deps.app, account);
  const start = (stripeEmbedded: boolean) => startCheckout(
    account,
    {
      reference: `order-${order.id}`,
      amountCents: charge.cents,
      currency: charge.currency,
      description: `Order ${orderNumber(order)}${deps.app.appName ? ` from ${deps.app.appName}` : ""}`,
      lines: charge.charged ? chargedLines(lines, charge.cents, charge.currency) : lines,
      customer: {
        id: order.userId !== null ? `customer-${order.userId}` : `guest-${order.id}`,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        city: customer.city,
        address: customer.address,
        ip: deps.ip,
      },
      returnUrl: deps.callbackUrls.returnUrl,
      webhookUrl: deps.callbackUrls.webhookUrl,
      iyzico: { conversationId: `order-${orderNumber(order)}`, basketId: String(order.id), shipping: order.lines.some((l) => !l.digital) },
      ...(tickets ? { pageExpiresAt: providerPageExpiry(deps.now) } : {}),
      ...(stripeEmbedded ? { stripeEmbedded: true } : {}),
    },
    { fetcher: deps.fetcher, urls: deps.urls },
  );
  // 188 A PaymentIntent the app's PaymentSheet started for this order is cancelled first, so only one of them can be paid.
  if (account.provider === "stripe" && order.paymentProvider === "stripe" && order.providerRef?.startsWith("pi_")) {
    const left = await cancelStripeIntent(account.keys, order.providerRef, { fetcher: deps.fetcher, baseUrl: deps.urls?.stripe });
    if (left && left.status !== "canceled") throw new StripeError("The payment in the app is already going through.");
  }
  let started;
  if (publishableKey) {
    // 155 The domain registered for Apple Pay and Google Pay once, alongside the session; it never throws or stops the payment.
    const wallets =
      account.provider === "stripe"
        ? ensureWalletDomain({ store: deps.store, app: deps.app, keys: account.keys, domain: deps.walletDomain ?? null, fetcher: deps.fetcher, baseUrl: deps.urls?.stripe, now: deps.now })
        : null;
    try {
      started = await start(true);
    } catch (e) {
      // 144 Stripe's own page when it won't embed its form (an older account, a setting): the payment still starts.
      if (!(e instanceof PaymentError)) throw e;
      started = await start(false);
    } finally {
      await wallets;
    }
  } else {
    started = await start(false);
  }
  // 49 The places are held exactly as long as the provider's page takes the payment.
  if (tickets) await holdForPayment(deps.store, deps.app, order, started.expiresAt, deps.now);
  // 37 The provider and its reference stay on the order: the payment is read back from that provider.
  await deps.store.updateCatalogOrder(order.appId, order.id, {
    customer,
    commissionCents: null,
    paymentProvider: account.provider,
    providerRef: started.providerRef.slice(0, 191),
    updatedAt: deps.now,
  });
  if (started.stripeClientSecret && publishableKey) return { url: null, stripe: { clientSecret: started.stripeClientSecret, publishableKey } };
  const embed = deps.hosted ? null : gatewayEmbed(account.provider, started);
  return embed ? { url: started.url, stripe: null, embed } : { url: started.url, stripe: null };
}

/**
 * 135.7 What the card is charged for an order: its total in the customer's
 * currency when the order was set to be charged in it (the shop's setting,
 * a gateway that takes it), else its own total and currency.
 */
export function chargedAmount(order: Pick<CatalogOrder, "totalCents" | "currency" | "customerCurrency">): { cents: number; currency: string; charged: boolean } {
  const cc = order.customerCurrency;
  return cc?.charged ? { cents: cc.totalCents, currency: cc.currency, charged: true } : { cents: order.totalCents, currency: order.currency, charged: false };
}

/** 135.7 The lines in the charged currency: in proportion, in whole units of it (whole yen), adding up to `total`. */
export function chargedLines(lines: CheckoutLine[], total: number, currency: string): CheckoutLine[] {
  const step = centsStep(currency);
  const shares = allocate(Math.round(total / step), lines.map((l) => l.cents));
  return lines.map((l, i) => ({ ...l, cents: shares[i]! * step, subMerchant: undefined }));
}

/** 37 "pending": Kashier or Fawaterk haven't confirmed it (yet); their webhook may still do. */
export type PaymentOutcome = "paid" | "already_paid" | "pending" | "failed";

/**
 * Reads the payment back from the provider after its callback, redirect or
 * webhook, and marks the order paid. The trigger itself proves nothing:
 * only the provider's answer to our own authenticated request does, and
 * only for this order's reference, total and currency. payCatalogOrder only
 * changes a pending order, so the order is paid (and delivered) once.
 */
export async function completePayment(
  deps: PaymentDeps & {
    order: CatalogOrder;
    /** iyzico: the token its callback posted. */
    iyzicoToken?: string;
    /** 37 Kashier's session or Fawaterk's invoice named by a webhook; the one kept on the order otherwise. */
    providerRef?: string | null;
  },
): Promise<PaymentOutcome> {
  const { order } = deps;
  if (order.status !== "pending") return order.status === "failed" || order.status === "cancelled" ? "failed" : "already_paid";
  const provider = order.paymentProvider ?? "iyzico";
  if (deps.account.account.provider !== provider) return "failed";
  let result;
  try {
    result = await confirmCheckout(
      deps.account.account,
      {
        reference: `order-${order.id}`,
        // 135.7 What was charged: the customer's currency when the order was charged in it.
        amountCents: chargedAmount(order).cents,
        currency: chargedAmount(order).currency,
        providerRef: deps.providerRef ?? order.providerRef ?? null,
        ...(deps.iyzicoToken ? { iyzico: { token: deps.iyzicoToken, conversationId: `order-${orderNumber(order)}`, basketId: String(order.id) } } : {}),
      },
      { fetcher: deps.fetcher, urls: deps.urls },
    );
  } catch (e) {
    if (e instanceof PaymentError) {
      // 78.4 The provider couldn't confirm it: counted for the team.
      await noteAppError(deps.store, { clientId: deps.app.clientId, appId: deps.app.id, source: "payment", code: `${provider}_confirm_failed`, detail: e.message }, deps.now);
      return provider === "iyzico" ? "failed" : "pending";
    }
    throw e;
  }
  if (!result.paid) return provider === "iyzico" ? "failed" : "pending";
  const changed = await deps.store.payCatalogOrder(order.appId, order.id, result.paymentId, deps.now);
  if (changed && order.commissionCents !== null) {
    await deps.store.updateCatalogOrder(order.appId, order.id, { itemTransactionIds: result.transactionIds, updatedAt: deps.now });
  }
  return changed ? "paid" : "already_paid";
}

/**
 * Releases the shop's share of a marketplace order. Done when the shop
 * completes the order, or by our team. With iyzico, iyzico pays each
 * approved item to the shop, minus Yallapp's commission: true once every
 * item is approved. 37 With Kashier or Fawaterk the whole payment is in
 * Yallapp's account: the release is recorded, and the team transfers the
 * share to the shop's IBAN.
 */
export async function approvePayout(deps: PaymentDeps & { order: CatalogOrder }): Promise<boolean> {
  const { order } = deps;
  if (order.commissionCents === null || order.payoutApprovedAt) return Boolean(order.payoutApprovedAt);
  const account = deps.account.account;
  if (account.provider !== "iyzico") {
    await deps.store.updateCatalogOrder(order.appId, order.id, { payoutApprovedAt: deps.now, updatedAt: deps.now });
    return true;
  }
  if (!order.itemTransactionIds?.length) return false;
  try {
    for (const id of order.itemTransactionIds) {
      await approvePaymentItem(
        account.keys,
        { conversationId: `order-${orderNumber(order)}`, paymentTransactionId: id },
        { fetcher: deps.fetcher, baseUrl: deps.urls?.iyzico },
      );
    }
  } catch (e) {
    if (e instanceof IyzicoError) return false;
    throw e;
  }
  await deps.store.updateCatalogOrder(order.appId, order.id, { payoutApprovedAt: deps.now, updatedAt: deps.now });
  return true;
}

/** How a restaurant's order is collected, in the languages the dashboard's catalog doesn't have (`type`: "delivery" or "pickup"; no time: as soon as possible). */
const collect = (words: { delivery: (when: string) => string; pickup: (when: string) => string; at: (time: string, day: string) => string; soon: string }, place: string) => (type: string, time: string, day: string, address: string) => {
  const when = time ? words.at(time, day) : words.soon;
  return `${type === "delivery" ? words.delivery(when) : words.pickup(when)}${address ? place + address : ""}`;
};
const COLLECT_WORDS = everyLang({
  en: { delivery: (when: string) => `Delivery ${when}`, pickup: (when: string) => `Pickup ${when}`, at: (time: string, day: string) => `at ${time}, ${day}`, soon: "as soon as possible", colon: ":" },
  ar: { delivery: (when) => when, pickup: (when) => when, at: (time) => time, soon: "", colon: ":" },
  tr: { delivery: (when) => when, pickup: (when) => when, at: (time) => time, soon: "", colon: ":" },
  fr: { delivery: (when) => `Livraison ${when}`, pickup: (when) => `Retrait en boutique ${when}`, at: (time, day) => `à ${time}, ${day}`, soon: "dès que possible", colon: "\u00a0:" },
});
const COLLECT = Object.fromEntries(CUSTOMER_LANGS.map((l) => [l, collect(COLLECT_WORDS[l], `${COLLECT_WORDS[l].colon} `)])) as Record<CustomerLang, ReturnType<typeof collect>>;

/** The lines of an order's email under its products. */
const ORDER_LINES = everyLang({
  en: { colon: ":", deliveryFee: "Delivery fee", shipping: "Shipping", coupon: (code: string) => `Coupon ${code}`, points: (n: string) => `Loyalty points (${n})`, includes: "Includes" },
  // The dashboard's catalog has these two (`newOrderMailValues`).
  ar: { colon: ":", deliveryFee: "", shipping: "", coupon: (code) => code, points: (n) => n, includes: "" },
  tr: { colon: ":", deliveryFee: "", shipping: "", coupon: (code) => code, points: (n) => n, includes: "" },
  fr: { colon: "\u00a0:", deliveryFee: "Frais de livraison", shipping: "Livraison", coupon: (code) => `Code promo ${code}`, points: (n) => `Points de fidélité (${n})`, includes: "Dont" },
});

/** 26 "Pickup at 13:30 on Tue 13 Oct", "Delivery as soon as possible: Moda Cd. 12, Moda": how a restaurant's order is collected; 56 in a language. */
export function fulfilmentLine(fulfilment: CatalogFulfilment, timezone: string, lang: CustomerLang = "en"): string {
  const place = fulfilment.address
    ? `${[fulfilment.address.address, fulfilment.address.district].filter(Boolean).join(", ")}${fulfilment.address.notes ? ` (${fulfilment.address.notes})` : ""}`
    : "";
  if (!isLang(lang)) {
    const at = fulfilment.scheduledFor ? new Date(fulfilment.scheduledFor) : null;
    const time = at ? formatDate(lang, at, { timeZone: timezone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }) : "";
    const day = at ? formatDate(lang, at, { timeZone: timezone, weekday: "short", day: "numeric", month: "short" }) : "";
    return COLLECT[lang](fulfilment.type, time, day, place);
  }
  if (lang !== "en") {
    const t = getDashT(lang);
    const at = fulfilment.scheduledFor ? new Date(fulfilment.scheduledFor) : null;
    const line = t("orders.collect", {
      how: fulfilment.type === "delivery" ? t("shop.delivery") : t("shop.pickup"),
      when: at
        ? t("orders.scheduled", {
            time: formatDate(lang, at, { timeZone: timezone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }),
            date: formatDate(lang, at, { timeZone: timezone, weekday: "short", day: "numeric", month: "short" }),
          })
        : t("orders.asap"),
    });
    return place ? t("emails.withAddress", { line, address: place }) : line;
  }
  const how = fulfilment.type === "delivery" ? "Delivery" : "Pickup";
  const at = fulfilment.scheduledFor ? scheduledText(fulfilment.scheduledFor, timezone) : "as soon as possible";
  return `${how} ${at}${place ? `: ${place}` : ""}`;
}

/** 26 "at 13:30 on Tue 13 Oct", in the kitchen's time zone. */
export function scheduledText(iso: string, timezone: string): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: timezone, hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short", day: "numeric", month: "short" })
      .formatToParts(new Date(iso))
      .map((p) => [p.type, p.value]),
  );
  return `at ${parts.hour}:${parts.minute} on ${parts.weekday} ${parts.day} ${parts.month}`;
}

/** The values of the shop owner's "New order" email (lib/email/templates.ts) for a paid order. */
export function newOrderMailValues(order: CatalogOrder, appName: string, dashboardUrl: string, timezone = "Europe/Istanbul", lang: CustomerLang = "en"): Record<string, string> {
  const money = (cents: number) => formatCents(cents, order.currency);
  const t = getDashT(dashboardLang(lang));
  // Written here: English, French and the languages after it; Arabic and Turkish in the dashboard's catalog.
  const w = lang === "ar" || lang === "tr" ? null : ORDER_LINES[lang];
  const colon = w?.colon ?? ":";
  const shipping = (amount: string) => (w ? `${order.fulfilment ? w.deliveryFee : w.shipping}${colon} ${amount}` : t(order.fulfilment ? "emails.deliveryFee" : "emails.shipping", { amount }));
  const discount = (amount: string) => (w ? `${w.coupon(order.couponCode ?? "")}${colon} -${amount}` : t("emails.coupon", { code: order.couponCode ?? "", amount }));
  const points = (n: number, amount: string) => (w ? `${w.points(String(n))}${colon} -${amount}` : t("emails.points", { points: String(n), amount }));
  // 289.14 Each "Buy X, get Y" offer and what it took off.
  const offer = (label: string, amount: string) => (w ? `${label}${colon} -${amount}` : t("emails.offer", { offer: label, amount }));
  const c = order.customer;
  return {
    app_name: appName,
    order_number: orderNumber(order),
    total: money(order.totalCents),
    order_lines: [
      // 26 A dish's options in brackets, and how a restaurant's order is collected.
      ...order.lines.map((l) => `${l.name}${l.options?.length ? ` (${optionsText(l)})` : ""} × ${l.quantity}${colon} ${sumFor(lang, money(l.unitCents * l.quantity))}`),
      ...(order.offers ?? []).filter((o) => o.cents > 0).map((o) => offer(offerLabel(o, lang), money(o.cents))),
      ...(order.discountCents ? [discount(money(order.discountCents))] : []),
      ...(order.points?.discountCents ? [points(order.points.used, money(order.points.discountCents))] : []),
      ...(order.shippingCents > 0 ? [shipping(money(order.shippingCents))] : []),
      // 91.5 The tax, added or inside the total.
      ...(order.tax ? [`${order.tax.included ? `${w ? w.includes : t("emails.includes")} ` : ""}${taxLabel(order.tax)}${colon} ${sumFor(lang, money(order.tax.cents))}`] : []),
      ...(order.fulfilment ? ["", fulfilmentLine(order.fulfilment, timezone, lang)] : []),
    ].join("\n"),
    customer: c ? `${[c.name, c.phone, c.email, `${c.address}, ${c.city}`].join("\n")}\n\n` : "",
    orders_url: dashboardUrl,
  };
}

/** The email telling the shop owner about a paid order, with the default template (sending uses the team's edit). */
export function newOrderMail(order: CatalogOrder, appName: string, dashboardUrl: string, timezone?: string): { subject: string; text: string } {
  const { subject, text } = renderTemplate(emailTemplate("new_order")!, newOrderMailValues(order, appName, dashboardUrl, timezone));
  return { subject, text };
}

/**
 * 27 A paid membership order starts its membership at once (apps whose
 * bookings are managed in the dashboard: their orders are memberships).
 * Plans are never deleted, only taken off sale, so the plan is still there.
 */
export async function startPaidMemberships(store: DataStore, app: App, order: CatalogOrder, now: Date): Promise<void> {
  if (app.connector?.kind !== "bookings" || order.userId === null) return;
  const { membershipPlans } = bookingSetup(app);
  const started = await store.listMemberships({ appId: app.id, userId: order.userId, limit: 500 });
  if (started.some((m) => m.orderId === order.id)) return;
  for (const line of order.lines) {
    const plan = membershipPlans.find((p) => p.id === line.productId);
    if (!plan) continue;
    await store.createMembership({
      appId: app.id,
      userId: order.userId,
      planId: plan.id,
      planName: line.name,
      period: plan.period,
      creditsLeft: plan.credits,
      status: "active",
      startsAt: now,
      endsAt: membershipEnd(plan.period, now),
      orderId: order.id,
      createdAt: now,
      updatedAt: now,
    });
  }
  // Nothing to deliver: the order is done once the membership runs.
  await store.updateCatalogOrder(app.id, order.id, { status: "completed", updatedAt: now });
}

/** A paid course order enrols its student in its courses (apps whose courses are managed in the dashboard); 113.1 a bundle's line, in each of its courses (one they're in already stays as it is). */
export async function enrollPaidCourses(store: DataStore, app: App, order: CatalogOrder, now: Date): Promise<void> {
  if (app.connector?.kind !== "courses" || order.userId === null) return;
  for (const line of order.lines) {
    const courseIds = line.bundle ? line.bundle.courses.map((c) => c.courseId) : [line.productId];
    for (const courseId of courseIds) await store.enrollInCourse({ appId: app.id, userId: order.userId, courseId, source: "paid", enrolledAt: now });
  }
  // Nothing to deliver: the order is done once the student is in.
  await store.updateCatalogOrder(app.id, order.id, { status: "completed", updatedAt: now });
}

/**
 * 28 A paid ticket order issues its tickets: the places held when the
 * checkout link was made become valid tickets, and only now (after iyzico
 * confirmed the payment, or a demo order was placed). Apps whose events are
 * managed in the dashboard only.
 */
export async function issuePaidTickets(store: DataStore, app: App, order: CatalogOrder, now: Date, baseUrl = ""): Promise<number> {
  if (app.connector?.kind !== "events") return 0;
  const { issued, released } = await store.issueOrderTickets(app.id, order.id, now);
  if (released > 0 && issued === 0) {
    // 49 Paid after the hold ended and the event filled up: no tickets, the order stays paid, the owner refunds it.
    await noticeRefundDue(store, app, order, now, baseUrl);
    return 0;
  }
  // Nothing to deliver: the tickets are in the buyer's app.
  await store.updateCatalogOrder(app.id, order.id, { status: "completed", updatedAt: now });
  return issued;
}

/** What a paid order delivers right away: enrolments for courses, 27 a gym's membership, 28 tickets for events. */
export async function deliverPaidOrder(store: DataStore, app: App, order: CatalogOrder, now: Date, baseUrl = ""): Promise<void> {
  // 91.1 A paid order counts one use of its coupon.
  if (order.couponCode) {
    const coupon = await store.getCatalogCouponByCode(app.id, order.couponCode);
    if (coupon) await store.useCatalogCoupon(app.id, coupon.id);
  }
  // 91.4 And spends the loyalty points it used.
  await spendOrderPoints(store, order, now);
  // 131 And counts the units it bought at a flash sale's price.
  const flash = new Map<number, number>();
  for (const line of order.lines) if (line.flashSaleId !== undefined) flash.set(line.flashSaleId, (flash.get(line.flashSaleId) ?? 0) + line.quantity);
  for (const [saleId, units] of flash) await store.addFlashSaleSold(app.id, saleId, units);
  await enrollPaidCourses(store, app, order, now);
  await startPaidMemberships(store, app, order, now);
  await issuePaidTickets(store, app, order, now, baseUrl);
  // 104 A delivery paid by card waits for a courier.
  const waiting = await payShipmentOrder(store, app, order, now);
  if (waiting) await announceWaiting({ store, app, now }, waiting);
  // 105.1 A food order paid by card reaches its restaurant.
  const placed = await payFoodOrder(store, app, order, now);
  if (placed) await announceOrder({ store, app, now }, placed);
  // 115 A marketplace order paid online reaches its vendor.
  const marketOrder = await payMarketOrder(store, app, order, now);
  // 207 And its owner's phones ring (an order for later rings when it is released).
  if (marketOrder?.status === "placed") await pushOwnerSafely((d) => pushNewMarketOrder(d, app, marketOrder), store);
  // 115.11 And a club plan paid online starts the membership.
  await payClubMembership(store, app, order, now);
  // 105.2 A card ride's fare is paid, and the cancellation fee it carried with it.
  const ride = await payRide(store, app, order, now);
  if (ride) await settleFee({ store, app, now }, ride);
  // 331 A home services job paid by card: the professional's part is theirs.
  if (app.connector?.kind === "home_services") await payHomeService(store, getHomeServicesStore, app, order, now);
  // 126 A travel booking paid online is confirmed, and the traveller told.
  const trip = await payTravelBooking(store, app, order, now);
  if (trip?.status === "confirmed") {
    await tellTraveller(store, app, trip, "confirmed", now);
    // 315 And its company's phones.
    await pushTrip(store, app, trip);
  }
  // 260 A showroom rental paid online is confirmed, and the customer told.
  const rental = await payShowroomRental(store, app, order, now);
  if (rental?.status === "confirmed") {
    await tellShowroom(store, app, { rental }, "rental_confirmed", rental.reference, "", now);
    await pushRental(store, app, rental);
  }
  // 105.4 A school fee is paid, with its receipt, and the family is told.
  const fee = await payFee(store, app, order, now);
  if (fee) await tellFeePaid({ store, app, now }, fee).catch(() => undefined);
}
