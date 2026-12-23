"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { recordStaffChange } from "@/lib/admin/audit";
import { clientFor } from "@/lib/auth/session";
import { changeCardUrl } from "@/lib/billing/change-card";
import { stillRenews, stopRenewals } from "@/lib/billing/subscriptions";
import { subscriptionDeps } from "@/lib/billing/subscription-env";
import { getStore } from "@/lib/data";
import type { YallappSubscription } from "@/lib/data/types";
import { appUrl, encryptionKey, paymentApiUrls } from "@/lib/env";
import { PaymentError } from "@/lib/payments/errors";
import { licensePath } from "@/lib/studio/section";

/**
 * 291.6 The client's renewals on the Plan page: stop one renewing (it runs
 * to the end of what was paid), or change the card Stripe charges (on
 * Stripe's own page). Only a subscription of the client's own, for one of the
 * apps this person may use.
 */

async function ownSubscription(formData: FormData) {
  const context = await clientFor("billing");
  if (!context) redirect("/sign-in");
  const store = await getStore();
  const subscription = await store.getYallappSubscription(String(formData.get("subscription") ?? ""));
  const mine = (s: YallappSubscription | null): s is YallappSubscription => Boolean(s && s.clientId === context.client.id && (!s.appId || context.apps.some((a) => a.id === s.appId)));
  if (!mine(subscription)) redirect(licensePath(context.app, "#renewals"));
  return { context, store, subscription };
}

/**
 * Stops a renewal at the end of the paid period. 291.12 When the gateway
 * doesn't answer it isn't left to the client to try again before they're
 * charged: the frequent job goes on asking until it's stopped, and the page
 * says so (`?renewal=asked`).
 */
export async function stopRenewingAction(formData: FormData): Promise<void> {
  const { context, store, subscription } = await ownSubscription(formData);
  let outcome: "stopped" | "asked" = "stopped";
  if (stillRenews(subscription)) {
    const done = await stopRenewals({ store, now: new Date(), encryptionKey: encryptionKey(), urls: paymentApiUrls() }, [subscription], "asked by the client");
    if (done.failed.length) outcome = "asked";
    await recordStaffChange(context, `${done.failed.length ? "Asked to stop" : "Stopped"} a ${subscription.provider === "stripe" ? "Stripe" : "PayPal"} renewal`);
  }
  revalidatePath("/dashboard", "layout");
  redirect(licensePath(context.app, `?renewal=${outcome}#renewals`));
}

/**
 * Opens Stripe's page for another card, which the renewals are charged to
 * (291.12 lib/billing/change-card.ts); Stripe sends the client back to
 * /api/pay/stripe/card. Only the client themselves: our team, working in
 * their account, never enters a card in their name.
 */
export async function changeCardAction(formData: FormData): Promise<void> {
  const { context, store, subscription } = await ownSubscription(formData);
  if (context.staff) redirect(licensePath(context.app, "#renewals"));
  const deps = await subscriptionDeps(store, subscription);
  let url: string | null = null;
  try {
    url = deps
      ? await changeCardUrl(deps, subscription, {
          done: `${appUrl()}/api/pay/stripe/card?session_id={CHECKOUT_SESSION_ID}`,
          cancelled: `${appUrl()}${licensePath(context.app, "#renewals")}`,
        })
      : null;
  } catch (e) {
    if (!(e instanceof PaymentError)) throw e;
  }
  redirect(url ?? licensePath(context.app, "?renewal=failed#renewals"));
}
