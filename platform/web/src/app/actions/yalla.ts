"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { clientFor, requestIp, TEAM_CANT_PAY } from "@/lib/auth/session";
import { recordStaffChange } from "@/lib/admin/audit";
import { readBilling } from "@/lib/billing/plan-payment";
import { priceView } from "@/lib/billing/display";
import { getStore } from "@/lib/data";
import { effectivePlans } from "@/lib/entitlements";
import { appUrl, encryptionKey, paymentApiUrls } from "@/lib/env";
import type { FormState } from "@/lib/forms";
import { PaymentError } from "@/lib/payments/errors";
import { explainPaymentError } from "@/lib/payments/explain";
import { providerTakes } from "@/lib/payments/provider";
import { callbackUrls } from "@/lib/payments/routes";
import { hitRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { yallappPlanAccount } from "@/lib/settings/platform";
import { revealLicenseKey } from "@/lib/admin/clients";
import { yallaLmsCode } from "@/lib/license/service";
import { accountYalla, licenseProducts } from "@/lib/yalla/access";
import { yallaCatalog } from "@/lib/yalla/catalog";
import { releaseAllowance, releaseYallaSite, revealYallaCode } from "@/lib/yalla/codes";
import { YALLA_PAGE } from "@/lib/yalla/notify";
import { setYallaRenewal, startYallaPayment } from "@/lib/yalla/payment";
import { yallaItemOffer } from "@/lib/yalla/prices";
import { COMES_WITH, holdingOf, isYallaItem, isYallaProduct, productsOfItem, YALLA_ITEM_NAMES } from "@/lib/yalla/types";

/** 320 What the plan includes and its free trial holds (lib/billing/trial.ts). */
const HELD = "Your plan includes this. It opens with the plan's first payment, after the free trial.";

/**
 * 238 Dashboard › Yalla LMS & theme: buying (or renewing) an item by card,
 * showing the account's code to its owner, releasing the code's site, and
 * turning a product's renewal off or on. The price, the discount and who
 * may buy are worked out here, never taken from the browser.
 */
export async function buyYallaAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await clientFor("billing");
  if (!context) redirect("/sign-in");
  const values: Record<string, string> = {};
  for (const name of ["item", "city", "address"]) values[name] = String(formData.get(name) ?? "").trim();
  if (context.staff) return { message: TEAM_CANT_PAY, values };
  if (context.client.status === "suspended") return { message: "This account is suspended. Message us on WhatsApp.", values };
  const item = values.item;
  const store = await getStore();
  // 92.6b A client under an active agency buys this from its agency (its plan page), never from Yallapp.
  if (context.client.agencyId && (await store.getAgency(context.client.agencyId))?.status === "active") return { message: "Your agency sells this to you. Choose it on your plan page, under your agency's prices.", values };
  // 251 Only what's on sale (Yalla Exams once it has a release), with the team's period and bundle, read fresh.
  const catalog = await yallaCatalog(store, { fresh: true });
  if (!isYallaItem(item) || !catalog.items.includes(item)) return { message: "Choose what to buy. Reload the page.", values };
  const now = new Date();
  const account = await accountYalla(store, context.client, now);
  const products = productsOfItem(item, catalog.bundle);
  // What the plan already includes isn't sold; a bundle only when none of its products is included.
  if (products.some((p) => holdingOf(account.included, p))) return { message: "Your plan includes this already.", values };
  // 321 It comes with what the account has already.
  if (item !== "bundle" && COMES_WITH[item] && !account.owned[item] && holdingOf(account.owned, item)) return { message: "You have this already: it comes with your other products.", values };
  // 320 Nor what it includes and opens with its first payment, after the free trial.
  if (products.some((p) => account.held.includes(p))) return { message: HELD, values };
  // 251 Bought for good already: nothing more to buy.
  if (catalog.billing[item] === "once" && products.every((p) => account.owned[p] && account.owned[p]!.activeUntil.getUTCFullYear() >= 2900)) return { message: "You have this for good already.", values };
  const gateway = await yallappPlanAccount(store, encryptionKey(), context.user);
  if (!gateway) return { message: "Card payments aren't available right now. Message us on WhatsApp to pay.", values };
  const details = readBilling(values, gateway.provider);
  if (!details.ok) return { errors: details.errors, values };
  const view = await priceView(store, context.client, { fresh: true });
  const prices = catalog.prices;
  // 251 The plan's rule for this item (238: the plan's discount on every item).
  const percent = account.activePlan ? account.discounts[item] : 0;
  const offer = yallaItemOffer(prices[item], percent, view.display, gateway.provider, view.egpPerUsd);
  if (!offer || !providerTakes(gateway.provider, offer.charged.currency)) return { message: "This can't be paid by card right now. Message us on WhatsApp to pay.", values };
  if (!(await hitRateLimit(store, RATE_LIMITS.planPayment, context.client.id, now)).allowed) {
    return { message: "Too many payment attempts. Try again in an hour, or message us on WhatsApp.", values };
  }
  let url: string;
  try {
    url = await startYallaPayment({
      store,
      account: gateway,
      urls: paymentApiUrls(),
      now,
      client: context.client,
      user: context.user,
      paid: { item, listUsdCents: prices[item].usdCents, discountPercent: percent, billing: catalog.billing[item], products },
      offer,
      billingDetails: details.billing,
      ip: await requestIp(),
      callbackUrls: (token) => callbackUrls(appUrl(), "plan", gateway.provider, token),
    });
  } catch (e) {
    if (e instanceof PaymentError) return { message: `The payment couldn't start: ${explainPaymentError(gateway.provider, e, { whose: "yallapp" })}`, values };
    throw e;
  }
  redirect(url);
}

export interface RevealState {
  code?: string;
  error?: string;
}

/**
 * The account's own code in full, or 251 one of its apps' codes (`license`):
 * for the account's owner only (not a team member, not our team), through a
 * server action (CSRF-checked by origin).
 */
export async function revealYallaCodeAction(license?: string, as?: "key"): Promise<RevealState> {
  const context = await clientFor("billing");
  if (!context) return { error: "Sign in again." };
  if (context.staff || context.member) return { error: "Only the account's owner can see the code." };
  if (context.client.status === "suspended") return { error: "This account is suspended." };
  const store = await getStore();
  if (typeof license === "string" && license) {
    // An app's code: its licence key by another name, read from the licence (nothing is written).
    const found = context.licenses.find((l) => l.id === license);
    if (!found) return { error: "There's no code yet." };
    const key = revealLicenseKey(found, encryptionKey());
    // 321 `as` "key": the licence key itself, for the plugin that connects the website.
    if (as === "key") return { code: key };
    // 320 An app's code opens what its plan includes: not during the plan's free trial.
    const now = new Date();
    const { included, held } = await licenseProducts(store, context.client, found, await effectivePlans(store), now);
    if (held.length && !Object.keys(included).length && !Object.keys((await accountYalla(store, context.client, now)).owned).length) return { error: HELD };
    return { code: yallaLmsCode(key) };
  }
  const code = await store.getYallaCodeOfClient(context.client.id);
  if (!code || code.status === "revoked") return { error: "There's no code yet." };
  return { code: revealYallaCode(code, encryptionKey()) };
}

/** Frees one of the code's sites (251 the one its row shows), at most 3 times in 30 days. */
export async function releaseYallaSiteAction(formData: FormData): Promise<void> {
  const context = await clientFor("billing");
  if (!context) redirect("/sign-in");
  if (context.client.status === "suspended") redirect(YALLA_PAGE);
  const store = await getStore();
  const now = new Date();
  const code = await store.getYallaCodeOfClient(context.client.id);
  // The site the page showed: a release from a stale page doesn't free another one.
  const shown = String(formData.get("site") ?? "");
  if (!code || code.status !== "active" || !shown || shown.length > 512) redirect(YALLA_PAGE);
  const done = await releaseYallaSite(store, code, now, shown);
  if (!done.ok && done.reason === "no_site") redirect(YALLA_PAGE);
  if (!done.ok) {
    const next = done.reason === "limit" ? (done.nextAt ?? releaseAllowance(code, now).nextAt) : null;
    redirect(`${YALLA_PAGE}?release=${done.reason}${next ? `&until=${next.toISOString().slice(0, 10)}` : ""}`);
  }
  await recordStaffChange(context, `Released the Yalla LMS & theme code's site ${shown}`);
  revalidatePath(YALLA_PAGE);
  redirect(`${YALLA_PAGE}?release=done`);
}

/** Cancels (renew=0) or turns back on (renew=1) a product's yearly renewal; it runs to its end either way. */
export async function setYallaRenewalAction(formData: FormData): Promise<void> {
  const context = await clientFor("billing");
  if (!context) redirect("/sign-in");
  const product = String(formData.get("product") ?? "");
  const renew = String(formData.get("renew") ?? "") === "1";
  if (!isYallaProduct(product) || context.client.status === "suspended") redirect(YALLA_PAGE);
  if (await setYallaRenewal(await getStore(), context.client.id, product, renew, new Date())) {
    await recordStaffChange(context, `${renew ? "Turned on" : "Cancelled"} the renewal of ${product === "yalla_theme" ? "the Yalla theme" : YALLA_ITEM_NAMES[product]}`);
  }
  revalidatePath(YALLA_PAGE);
  redirect(`${YALLA_PAGE}?renewal=${renew ? "on" : "off"}`);
}

