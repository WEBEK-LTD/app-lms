import { COMPANY, COMPANY_PLACE, companyOn, LEGAL_COMPANY } from "../company";
import { yallaItemName } from "../yalla/types";
import type { CouponRedemption, PlanPayment } from "../data/types";
import { PROVIDER_NAME } from "../payments/provider";
import { formatAmount } from "./prices";
import { monthsLabel } from "./periods";
import { billingLabel } from "../addons/catalog";

/**
 * 52 A plan payment's receipt, as the client's dashboard shows it: the
 * amount charged (pounds with Kashier) and, when the client saw another
 * currency (dollars outside Egypt), that price as "about".
 */

/** 51 The storage packs a payment paid for: "+25 GB and +100 GB". */
function packList(payment: Pick<PlanPayment, "storagePacks">): string {
  const names = (payment.storagePacks ?? []).map((p) => `+${p.gb} GB`);
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : (names[0] ?? "");
}

/** 133 A plan payment's period in words: "1 month" … "3 years", or "Lifetime". */
export function paymentPeriod(payment: Pick<PlanPayment, "months">): string {
  return monthsLabel(payment.months);
}

/** 51 What a plan payment paid for, in payment lists: "Growth · 1 year", "Storage +25 GB", or "Growth · 1 year · storage +25 GB"; 133 "Growth · 6 months", "Growth · Lifetime", "Add-on +10 pages · 1 year". */
export function paymentWhat(payment: Pick<PlanPayment, "months" | "purpose" | "storagePacks"> & Partial<Pick<PlanPayment, "addon" | "yalla" | "trialDays">>, planName: string): string {
  if (payment.purpose === "storage") return `Storage ${packList(payment)}`;
  // 238 Yalla LMS, the theme or both, for a year.
  if (payment.purpose === "yalla" && payment.yalla) return `${yallaItemName(payment.yalla.item, payment.yalla.products)} · ${paymentPeriod(payment)}`;
  if (payment.purpose === "addon" && payment.addon) return `Add-on ${payment.addon.name} · ${billingLabel(payment.addon.billing)}`;
  const plan = `${planName} · ${paymentPeriod(payment)}`;
  // 320 Never charged itself: the plan's first period is, when these days are over.
  if (payment.trialDays) return `${plan} · free trial, ${payment.trialDays === 1 ? "1 day" : `${payment.trialDays} days`}`;
  return payment.storagePacks?.length ? `${plan} · storage ${packList(payment)}` : plan;
}

/** "YA-1A2B3C4D": the payment's short reference. */
export function receiptNumber(payment: Pick<PlanPayment, "id">): string {
  return `YA-${payment.id.replace(/-/g, "").slice(0, 8).toUpperCase()}`;
}

/** 292 The company as the seller, with its number and registered office; 292.10 for a payment before it took over, the seller its receipt had then. */
function issuedBy(paidAt: Date): string {
  return companyOn(paidAt) ? `${LEGAL_COMPANY.name}, company number ${LEGAL_COMPANY.number}, ${LEGAL_COMPANY.office}` : `${COMPANY.name}, ${COMPANY_PLACE}`;
}

export function planReceiptRows(input: {
  payment: PlanPayment;
  planName: string;
  appName: string;
  billedTo: { name: string; email: string };
  paidOn: string;
  coupon?: Pick<CouponRedemption, "code" | "discountCents" | "currency"> | null;
}): [string, string][] {
  const { payment } = input;
  const rows: [string, string][] = [
    ["Receipt", receiptNumber(payment)],
    ["Date", input.paidOn],
    ["Issued by", issuedBy(payment.paidAt ?? payment.createdAt)],
    ["Billed to", `${input.billedTo.name} (${input.billedTo.email})`],
    ["App", input.appName],
  ];
  // 51 A storage pack payment, or storage packs renewed with the plan.
  if (payment.purpose === "storage") rows.push(["Storage", `${packList(payment)} for the Media library, until the plan's period ends`]);
  // 133 An add-on, and how it's paid.
  else if (payment.purpose === "addon" && payment.addon) rows.push(["Add-on", `${payment.addon.name}, ${billingLabel(payment.addon.billing)}`]);
  // 238 Yalla LMS & theme, for the account.
  else if (payment.purpose === "yalla" && payment.yalla) rows.push(["Licence", `${yallaItemName(payment.yalla.item, payment.yalla.products)}, ${paymentPeriod(payment)}${payment.yalla.discountPercent ? ` (plan discount ${payment.yalla.discountPercent}%)` : ""}`]);
  else {
    rows.push(["Plan", `${input.planName}, ${paymentPeriod(payment)}`]);
    if (payment.storagePacks?.length) rows.push(["Storage renewed", packList(payment)]);
  }
  if (input.coupon) rows.push(["Coupon", `${input.coupon.code}, ${formatAmount(input.coupon.discountCents, input.coupon.currency, { exact: true })} off`]);
  rows.push(["Amount charged", formatAmount(payment.amountCents, payment.currency, { exact: true })]);
  if (payment.shownCents && payment.shownCurrency && payment.shownCurrency !== payment.currency) {
    rows.push(["Price shown", `About ${formatAmount(payment.shownCents, payment.shownCurrency, { exact: true })}. Your bank may have converted the charge at its own rate.`]);
  }
  rows.push(["Paid with", paidWith(payment)]);
  return rows;
}

/** How a plan payment was paid, as the receipt and the admin's lists say it (the dashboard translates it). */
export function paidWith(payment: Pick<PlanPayment, "amountCents" | "paymentProvider" | "paymentId" | "method" | "bankReference">): string {
  // 95.2 Recorded by the team once the transfer arrived.
  if (payment.method === "bank_transfer") return payment.bankReference ? `Bank transfer to Yallapp (reference ${payment.bankReference})` : "Bank transfer to Yallapp";
  if (payment.amountCents === 0) return "The coupon covered the whole price: no card payment.";
  const provider = PROVIDER_NAME[payment.paymentProvider ?? "iyzico"];
  return `Card, through ${provider}${payment.paymentId ? ` (reference ${payment.paymentId})` : ""}`;
}
