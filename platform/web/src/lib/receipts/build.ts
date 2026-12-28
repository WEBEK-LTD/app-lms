import { ltrSpan } from "../arabic-shape";
import { yallaItemName } from "../yalla/types";
import { taxLabel } from "../catalog/tax";
import { offerLabel } from "../catalog/offers";
import { formatAmount } from "../billing/prices";
import { receiptNumber } from "../billing/receipt";
import { formatCents } from "../catalog/money";
import { orderNumber } from "../catalog/settings";
import { COMPANY, companyLines, companyOn } from "../company";
import type { App, CatalogOrder, ContactSetting, CouponRedemption, Donation, PaymentProviderId, PlanPayment } from "../data/types";
import { donationReference } from "../donations/service";
import { regionOrder, whatsappLines, type WhatsAppRegion } from "../contact-lines";
import { PROVIDER_NAME } from "../payments/provider";
import { formatDate } from "@/i18n/format";
import type { Lang } from "@/i18n/config";
import type { CustomerLang } from "../i18n/customer-lang";
import type { ReceiptDocument, ReceiptItem, ReceiptParty, ReceiptTotal } from "./pdf";
import { receiptWord, type ReceiptWordKey } from "./words";

/**
 * 71 What each receipt says, in the payer's language, for lib/receipts/pdf.ts:
 * a client's plan or storage payment to Yallapp, a customer's order from a
 * business (products, a restaurant's order, tickets, paid courses,
 * memberships; through the business's own account or, 37, Yallapp's), and a
 * donation to a charity. Amounts are written as everywhere else
 * (`formatAmount` for Yallapp's prices, `formatCents` for a business's), the
 * date in the account's or app's time zone. No tax lines: the system has
 * none. Yallapp's details are its name, 292 the company that runs it (its
 * name, number and registered office), the lines the team adds in the admin
 * for invoices (Settings › Invoices), its website and contact details.
 * 292.10 A payment from before the company took over keeps the seller it had
 * then: Yallapp's name and city, with the same other lines.
 */

type W = (key: ReceiptWordKey, values?: Record<string, string>) => string;

/** French has a no-break space before its colon. */
const colon = (lang: CustomerLang) => (lang === "fr" ? "\u00a0:" : ":");

const wordsFor =
  (lang: CustomerLang): W =>
  (key, values) =>
    receiptWord(lang, key, values);

/** "21 October 2026 at 14:05 (GMT+3)" in the language, in `zone`; the offset as GMT in every language, read left to right. */
export function receiptDate(lang: CustomerLang, at: Date, zone: string): string {
  const when = formatDate(lang, at, { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: zone });
  const offset = new Intl.DateTimeFormat("en-GB", { timeZone: zone, timeZoneName: "shortOffset" }).formatToParts(at).find((p) => p.type === "timeZoneName")?.value ?? "GMT";
  return `${when} ${ltrSpan(`(${offset})`)}`;
}

function provider(id: PaymentProviderId | null | undefined): string {
  return PROVIDER_NAME[id ?? "iyzico"];
}

/** 72, 294 Each of Yallapp's WhatsApp numbers with where it's for. */
const NUMBER_WORD = { egypt: "whatsappEgypt", turkiye: "whatsappTurkiye", international: "whatsappInternational" } as const satisfies Record<WhatsAppRegion, ReceiptWordKey>;

/**
 * Yallapp as the seller of its plans: its name, 292 its company, the team's lines for invoices, its website and contact details.
 * 292.10 `on` is the receipt's own date (when it was paid, or the payout's day): before the company, its city as receipts had it then.
 * 294.10 `country` is the payer's: its own number of ours comes first.
 */
export function yallappSeller(lang: Lang, contact: ContactSetting, invoiceLines: string[], on: Date | string, country?: string | null): ReceiptParty {
  const w = wordsFor(lang);
  const typed = invoiceLines.map((l) => l.trim()).filter(Boolean);
  const numbers = whatsappLines(contact);
  return {
    label: w("from"),
    name: COMPANY.name,
    lines: [
      ...(companyOn(on) ? [...companyLines(lang), ...typed] : [...typed, w("place")]),
      ltrSpan(COMPANY.website.replace(/^https:\/\//, "")),
      ltrSpan(contact.email),
      ...regionOrder(lang, country).map((region) => w(NUMBER_WORD[region], { number: ltrSpan(numbers[region].display) })),
    ],
  };
}

/** A business as the seller: its app's name and how its customers reach it (the app's support email and WhatsApp). */
export function businessSeller(lang: CustomerLang, app: Pick<App, "appName" | "supportEmail" | "hostedSettings">): ReceiptParty {
  const w = wordsFor(lang);
  const whatsapp = app.hostedSettings?.supportWhatsapp ?? null;
  return {
    label: w("from"),
    name: app.appName?.trim() || "—",
    lines: [...(app.supportEmail ? [ltrSpan(app.supportEmail)] : []), ...(whatsapp ? [w("whatsapp", { number: ltrSpan(whatsapp) })] : [])],
  };
}

function statusOf(w: W, input: { refunded: boolean; refundedCents: number; demo: boolean }): ReceiptDocument["status"] {
  if (input.demo) return { label: w("demo"), tone: "demo" };
  if (input.refunded) return { label: w("refundedAll"), tone: "refunded" };
  if (input.refundedCents > 0) return { label: w("refundedPart"), tone: "partly" };
  return { label: w("paid"), tone: "paid" };
}

function cardRows(w: W, id: PaymentProviderId | null | undefined, reference: string | null): [string, string][] {
  return [[w("paidWith"), w("cardThrough", { provider: provider(id) })], ...(reference ? ([[w("reference"), ltrSpan(reference)]] as [string, string][]) : [])];
}

/** 95.2 A plan payment: by card, covered by a coupon, or a bank transfer the team recorded. */
function planPaymentRows(w: W, payment: PlanPayment): [string, string][] {
  if (payment.method === "bank_transfer") {
    return [[w("paidWith"), w("bankTransfer")], ...(payment.bankReference ? ([[w("reference"), ltrSpan(payment.bankReference)]] as [string, string][]) : [])];
  }
  return payment.amountCents > 0 ? cardRows(w, payment.paymentProvider, payment.paymentId) : [[w("paidWith"), w("couponCovered")]];
}

/** 229.4 A receipt is an accounting document: every amount with all its digits ("₺450.00"). */
const EXACT = { exact: true } as const;
const money = (text: string) => ltrSpan(text);
const minus = (text: string) => ltrSpan(`−${text}`);

/** 51 "+25 GB and +100 GB" as the receipt writes it. */
function packs(payment: Pick<PlanPayment, "storagePacks">): string {
  return (payment.storagePacks ?? []).map((p) => ltrSpan(`+${p.gb} GB`)).join(", ");
}

export interface PlanReceiptInput {
  lang: Lang;
  payment: PlanPayment;
  /** The plan's name as the dashboard shows it. */
  planName: string;
  appName: string | null;
  billedTo: { name: string; email: string };
  coupon: Pick<CouponRedemption, "code" | "discountCents" | "currency"> | null;
  zone: string;
  contact: ContactSetting;
  invoiceLines: string[];
  /** 294.10 The account's country, for which of our numbers comes first; the language's own without it. */
  country?: string | null;
}

/** 133 The receipt's word for a plan payment's period. */
function periodWordKey(months: number): "oneMonth" | "sixMonths" | "oneYear" | "twoYears" | "threeYears" | "lifetime" {
  return months === 1 ? "oneMonth" : months === 6 ? "sixMonths" : months === 24 ? "twoYears" : months === 36 ? "threeYears" : months === 0 ? "lifetime" : "oneYear";
}

/** 133 The receipt's word for how an add-on is paid. */
function addonDetailKey(billing: NonNullable<PlanPayment["addon"]>["billing"]): "oneTimePayment" | "oneMonth" | "sixMonths" | "oneYear" | "twoYears" | "threeYears" | "lifetime" {
  return billing === "once" ? "oneTimePayment" : periodWordKey(billing === "lifetime" ? 0 : Number(billing));
}

/** A client's payment to Yallapp: a plan (with the storage packs renewed with it), storage packs, or 133 an add-on. */
export function planReceipt(input: PlanReceiptInput): ReceiptDocument {
  const { lang, payment } = input;
  const w = wordsFor(lang);
  const paidAt = payment.paidAt ?? payment.createdAt;
  const number = receiptNumber(payment);
  const fmt = (cents: number) => money(formatAmount(cents, payment.currency, EXACT));
  const packCents = (payment.storagePacks ?? []).reduce((sum, p) => sum + p.cents, 0);
  // A coupon in the charge's currency is taken off the plan's price; one in another currency is only named.
  const discount = input.coupon && input.coupon.currency === payment.currency ? input.coupon.discountCents : 0;
  const items: ReceiptItem[] = [];
  const packItems: ReceiptItem[] = (payment.storagePacks ?? []).map((p) => ({ name: w("storageItem", { packs: ltrSpan(`+${p.gb} GB`) }), detail: w("storageDetail"), quantity: 1, amount: fmt(p.cents) }));
  if (payment.purpose === "storage") items.push(...packItems);
  // 133 An add-on: its name, and how it's paid.
  else if (payment.purpose === "addon" && payment.addon) {
    items.push({ name: w("addonItem", { addon: payment.addon.name }), detail: w(addonDetailKey(payment.addon.billing)), quantity: 1, amount: fmt(payment.amountCents + discount) });
  } else if (payment.purpose === "yalla" && payment.yalla) {
    // 238 Yalla LMS, the theme or both, for a year (no coupon applies).
    items.push({ name: yallaItemName(payment.yalla.item, payment.yalla.products), detail: w(periodWordKey(payment.months)), quantity: 1, amount: fmt(payment.amountCents) });
  } else {
    const planCents = payment.amountCents + discount - packCents;
    const planItem = { name: w("planItem", { plan: input.planName }), detail: w(periodWordKey(payment.months)), quantity: 1 };
    // What the plan cost is what is left of the charge; if that doesn't add up (it always should), one line with the charge.
    if (planCents >= 0) items.push({ ...planItem, amount: fmt(planCents) }, ...packItems);
    else items.push({ ...planItem, detail: [planItem.detail, payment.storagePacks?.length ? w("storageRenewed", { packs: packs(payment) }) : ""].filter(Boolean).join(" · "), amount: fmt(payment.amountCents) });
  }
  const totals: ReceiptTotal[] = [];
  if (discount > 0) {
    totals.push({ label: w("subtotal"), value: fmt(payment.amountCents + discount) });
    totals.push({ label: w("coupon", { code: ltrSpan(input.coupon!.code) }), value: minus(formatAmount(discount, payment.currency, EXACT)) });
  } else if (input.coupon) {
    totals.push({ label: w("coupon", { code: ltrSpan(input.coupon.code) }), value: minus(formatAmount(input.coupon.discountCents, input.coupon.currency, EXACT)) });
  }
  totals.push({ label: w("total"), value: fmt(payment.amountCents), strong: true });
  const notes: string[] = [];
  if (payment.shownCents && payment.shownCurrency && payment.shownCurrency !== payment.currency) {
    notes.push(w("priceShown", { amount: money(formatAmount(payment.shownCents, payment.shownCurrency, EXACT)) }));
  }
  return {
    lang,
    title: w("receipt"),
    numberLine: `${w("number")} ${ltrSpan(number)}`,
    headerLines: [`${w("date")}: ${receiptDate(lang, paidAt, input.zone)}`],
    status: statusOf(w, { refunded: false, refundedCents: 0, demo: false }),
    seller: yallappSeller(lang, input.contact, input.invoiceLines, paidAt, input.country),
    buyer: { label: w("billedTo"), name: input.billedTo.name, lines: [ltrSpan(input.billedTo.email)] },
    facts: input.appName ? [[w("app"), input.appName]] : [],
    columns: { item: w("item"), quantity: w("quantity"), amount: w("amount") },
    items,
    totals,
    payment: { label: w("payment"), rows: planPaymentRows(w, payment) },
    notes,
    footer: w("thanksYallapp"),
    accent: "#FF5A1F",
    meta: { title: `${w("receipt")} ${number}`, author: COMPANY.name },
  };
}

export interface OrderReceiptInput {
  lang: CustomerLang;
  app: Pick<App, "appName" | "supportEmail" | "hostedSettings" | "primaryColor" | "demo">;
  order: CatalogOrder;
  zone: string;
}

/** A customer's order from a business: products, a restaurant's order, tickets, paid courses, a membership. */
export function orderReceipt(input: OrderReceiptInput): ReceiptDocument {
  const { lang, order, app } = input;
  const w = wordsFor(lang);
  const number = orderNumber(order);
  const fmt = (cents: number) => money(formatCents(cents, order.currency, null, EXACT));
  const items: ReceiptItem[] = order.lines.map((line) => ({
    name: line.name,
    detail: line.options?.length ? line.options.map((o) => o.name).join(", ") : null,
    quantity: line.quantity,
    amount: fmt(line.unitCents * line.quantity),
  }));
  const totals: ReceiptTotal[] = [];
  // 91.1 The coupon and 91.4 the loyalty points, so the lines add up to the total.
  const coupon = order.discountCents ?? 0;
  const points = order.points?.discountCents ?? 0;
  // 289.14 Each "Buy X, get Y" offer, before the coupon.
  const offers = (order.offers ?? []).filter((o) => o.cents > 0);
  if (order.shippingCents > 0 || coupon > 0 || points > 0 || offers.length > 0 || (order.tax && !order.tax.included)) {
    totals.push({ label: w("subtotal"), value: fmt(order.subtotalCents) });
    for (const o of offers) totals.push({ label: offerLabel(o, lang), value: minus(formatCents(o.cents, order.currency, null, EXACT)) });
    if (coupon > 0) totals.push({ label: w("coupon", { code: ltrSpan(order.couponCode ?? "") }), value: minus(formatCents(coupon, order.currency, null, EXACT)) });
    if (points > 0) totals.push({ label: w("points", { points: String(order.points!.used) }), value: minus(formatCents(points, order.currency, null, EXACT)) });
    if (order.shippingCents > 0) totals.push({ label: w(order.fulfilment ? "deliveryFee" : "shipping"), value: fmt(order.shippingCents) });
  }
  // 91.5 An added tax is a line; one inside the prices says how much of the total it is.
  if (order.tax && !order.tax.included) totals.push({ label: taxLabel(order.tax), value: fmt(order.tax.cents) });
  totals.push({ label: w("total"), value: fmt(order.totalCents), strong: true });
  if (order.tax?.included) totals.push({ label: w("taxIncluded", { tax: taxLabel(order.tax) }), value: fmt(order.tax.cents) });
  const refunded = order.refundedCents ?? 0;
  if (refunded > 0) totals.push({ label: w("refunded"), value: minus(formatCents(refunded, order.currency, null, EXACT)), danger: true });
  const facts: [string, string][] = [];
  // 26 A restaurant's order: picked up, or delivered where.
  if (order.fulfilment) {
    const address = order.fulfilment.address ? [order.fulfilment.address.address, order.fulfilment.address.district].filter(Boolean).join(", ") : "";
    facts.push([w("collection"), order.fulfilment.type === "pickup" ? w("pickup") : address ? w("deliveryTo", { address }) : w("delivery")]);
  }
  const customer = order.customer;
  const notes: string[] = [];
  if (refunded > 0) notes.push(w("refundedNote", { amount: money(formatCents(refunded, order.currency, null, EXACT)) }));
  // 37 Sold through Yallapp's account: the money went there first.
  if (order.commissionCents !== null && !app.demo) notes.push(w("marketplace", { shop: app.appName?.trim() || "—" }));
  return {
    lang,
    title: w("receipt"),
    numberLine: `${w("orderNumber", { number: ltrSpan(number) })}`,
    headerLines: [`${w("date")}${colon(lang)} ${receiptDate(lang, order.paidAt ?? order.createdAt, input.zone)}`],
    status: statusOf(w, { refunded: order.status === "refunded", refundedCents: refunded, demo: Boolean(app.demo) }),
    seller: businessSeller(lang, app),
    buyer: customer
      ? {
          label: w("customer"),
          name: customer.name,
          lines: [ltrSpan(customer.email), ltrSpan(customer.phone), [customer.address, customer.city].filter(Boolean).join(", ")].filter(Boolean),
        }
      : null,
    facts,
    columns: { item: w("item"), quantity: w("quantity"), amount: w("amount") },
    items,
    totals,
    payment: {
      label: w("payment"),
      rows: app.demo
        ? [[w("paidWith"), w("demo")]]
        : // 96.2 Bank transfer or the business's own method, confirmed by the business.
          order.manualPayment
          ? [[w("paidWith"), order.manualPayment.method === "bank_transfer" ? w("bankTransfer") : order.manualPayment.name]]
          : cardRows(w, order.paymentProvider, order.paymentId),
    },
    notes,
    footer: w("thanks"),
    accent: app.primaryColor,
    meta: { title: `${w("receipt")} ${number}`, author: app.appName?.trim() || COMPANY.name },
  };
}

export interface DonationReceiptInput {
  lang: CustomerLang;
  app: Pick<App, "appName" | "supportEmail" | "hostedSettings" | "primaryColor" | "demo">;
  donation: Donation;
  zone: string;
}

/** A donation to a charity's campaign. It states what was given; it makes no tax claims. */
export function donationReceipt(input: DonationReceiptInput): ReceiptDocument {
  const { lang, donation, app } = input;
  const w = wordsFor(lang);
  const reference = donationReference(donation);
  const fmt = (cents: number) => money(formatCents(cents, donation.currency, null, EXACT));
  const refunded = donation.refundedCents ?? 0;
  const org = app.appName?.trim() || "—";
  const totals: ReceiptTotal[] = [{ label: w("total"), value: fmt(donation.amountCents), strong: true }];
  if (refunded > 0) totals.push({ label: w("refunded"), value: minus(formatCents(refunded, donation.currency, null, EXACT)), danger: true });
  return {
    lang,
    title: w("donationReceipt"),
    numberLine: `${w("number")} ${ltrSpan(reference)}`,
    headerLines: [`${w("date")}${colon(lang)} ${receiptDate(lang, donation.paidAt ?? donation.createdAt, input.zone)}`],
    status: statusOf(w, { refunded: donation.status === "refunded", refundedCents: refunded, demo: Boolean(app.demo) }),
    seller: businessSeller(lang, app),
    buyer: donation.donorName || donation.donorEmail ? { label: w("donor"), name: donation.donorName ?? "—", lines: donation.donorEmail ? [ltrSpan(donation.donorEmail)] : [] } : null,
    facts: [[w("campaign"), donation.campaignTitle]],
    columns: { item: w("item"), quantity: w("quantity"), amount: w("amount") },
    items: [{ name: w("donation"), detail: `${donation.campaignTitle} · ${w(donation.recurring === "monthly" ? "monthly" : "oneTime")}`, quantity: 1, amount: fmt(donation.amountCents) }],
    totals,
    payment: { label: w("payment"), rows: app.demo ? [[w("paidWith"), w("demo")]] : cardRows(w, donation.paymentProvider, donation.paymentId) },
    notes: refunded > 0 ? [w("refundedNote", { amount: money(formatCents(refunded, donation.currency, null, EXACT)) })] : [],
    footer: w("thanksDonation", { org }),
    accent: app.primaryColor,
    meta: { title: `${w("donationReceipt")} ${reference}`, author: org },
  };
}

/** The file's name: "receipt-YA-1A2B3C4D.pdf". */
export function receiptFilename(number: string): string {
  return `receipt-${number.replace(/[^A-Za-z0-9-]/g, "")}.pdf`;
}
