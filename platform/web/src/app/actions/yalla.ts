"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { clientFor, requestIp, TEAM_CANT_PAY } from "@/lib/auth/session";
import { recordStaffChange } from "@/lib/admin/audit";
import { readBilling } from "@/lib/billing/plan-payment";
import { priceView } from "@/lib/billing/display";
import { getStore } from "@/lib/data";
import { appUrl, encryptionKey, paymentApiUrls } from "@/lib/env";
import type { FormState } from "@/lib/forms";
import { PaymentError } from "@/lib/payments/errors";
import { explainPaymentError } from "@/lib/payments/explain";
import { providerTakes } from "@/lib/payments/provider";
import { callbackUrls } from "@/lib/payments/routes";
import { hitRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { platformSetting, yallappPlanAccount } from "@/lib/settings/platform";
import { accountYalla } from "@/lib/yalla/access";
import { releaseAllowance, releaseYallaSite, revealYallaCode } from "@/lib/yalla/codes";
import { YALLA_PAGE } from "@/lib/yalla/notify";
import { setYallaRenewal, startYallaPayment } from "@/lib/yalla/payment";
import { yallaItemOffer, yallaPricesOf } from "@/lib/yalla/prices";
import { isYallaItem, isYallaProduct, productsOfItem } from "@/lib/yalla/types";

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
  if (!isYallaItem(item)) return { message: "Choose what to buy. Reload the page.", values };
  const store = await getStore();
  const now = new Date();
  const account = await accountYalla(store, context.client, now);
  // What the plan already includes isn't sold; a bundle only when neither product is included.
  if (productsOfItem(item).some((p) => account.included[p])) return { message: "Your plan includes this already.", values };
  const details = readBilling(values);
  if (!details.ok) return { errors: details.errors, values };
  const gateway = await yallappPlanAccount(store, encryptionKey());
  if (!gateway) return { message: "Card payments aren't available right now. Message us on WhatsApp to pay.", values };
  const view = await priceView(store, context.client, { fresh: true });
  const prices = yallaPricesOf((await platformSetting(store, "yallaProducts", { fresh: true }))?.value);
  const percent = account.activePlan ? account.discountPercent : 0;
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
      paid: { item, listUsdCents: prices[item].usdCents, discountPercent: percent },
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

/** The account's own code in full: for the account's owner only (not a team member, not our team), through a server action (CSRF-checked by origin). */
export async function revealYallaCodeAction(): Promise<RevealState> {
  const context = await clientFor("billing");
  if (!context) return { error: "Sign in again." };
  if (context.staff || context.member) return { error: "Only the account's owner can see the code." };
  if (context.client.status === "suspended") return { error: "This account is suspended." };
  const code = await (await getStore()).getYallaCodeOfClient(context.client.id);
  if (!code) return { error: "There's no code yet." };
  return { code: revealYallaCode(code, encryptionKey()) };
}

/** Frees the code's site, at most 3 times in 30 days. */
export async function releaseYallaSiteAction(formData: FormData): Promise<void> {
  const context = await clientFor("billing");
  if (!context) redirect("/sign-in");
  if (context.client.status === "suspended") redirect(YALLA_PAGE);
  const store = await getStore();
  const now = new Date();
  const code = await store.getYallaCodeOfClient(context.client.id);
  // The site the page showed: a release from a stale page doesn't free another one.
  const shown = String(formData.get("site") ?? "");
  if (!code || !code.siteUrl || code.siteUrl !== shown) redirect(YALLA_PAGE);
  const done = await releaseYallaSite(store, code, now);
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
    await recordStaffChange(context, `${renew ? "Turned on" : "Cancelled"} the renewal of ${product === "yalla_theme" ? "the Yalla theme" : "Yalla LMS"}`);
  }
  revalidatePath(YALLA_PAGE);
  redirect(`${YALLA_PAGE}?renewal=${renew ? "on" : "off"}`);
}
