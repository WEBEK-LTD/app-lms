"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { recordStaffChange } from "@/lib/admin/audit";
import { clientFor } from "@/lib/auth/session";
import { changeCardUrl, stopRenewing } from "@/lib/billing/subscriptions";
import { subscriptionDeps } from "@/lib/billing/subscription-env";
import { getStore } from "@/lib/data";
import type { YallappSubscription } from "@/lib/data/types";
import { appUrl } from "@/lib/env";
import { PaymentError } from "@/lib/payments/errors";
import { licensePath } from "@/lib/studio/section";

/**
 * 291.6 The client's renewals on the Plan page: stop one renewing (it runs
 * to the end of what was paid), or change the card Stripe charges (Stripe's
 * own billing page). Only a subscription of the client's own, for one of the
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

/** Stops a renewal at the end of the paid period. */
export async function stopRenewingAction(formData: FormData): Promise<void> {
  const { context, store, subscription } = await ownSubscription(formData);
  const deps = await subscriptionDeps(store, subscription);
  let outcome: "stopped" | "failed" = "failed";
  if (deps && subscription.status !== "canceled" && !subscription.cancelAtPeriodEnd) {
    try {
      await stopRenewing(deps, subscription);
      outcome = "stopped";
      await recordStaffChange(context, `Stopped a ${subscription.provider === "stripe" ? "Stripe" : "PayPal"} renewal`);
    } catch (e) {
      if (!(e instanceof PaymentError)) throw e;
    }
  } else if (subscription.cancelAtPeriodEnd) {
    outcome = "stopped";
  }
  revalidatePath("/dashboard", "layout");
  redirect(licensePath(context.app, `?renewal=${outcome}#renewals`));
}

/** Opens Stripe's billing page to change the card the renewals are charged to. */
export async function changeCardAction(formData: FormData): Promise<void> {
  const { context, store, subscription } = await ownSubscription(formData);
  const deps = await subscriptionDeps(store, subscription);
  let url: string | null = null;
  try {
    url = deps ? await changeCardUrl(deps, subscription, `${appUrl()}${licensePath(context.app, "#renewals")}`) : null;
  } catch (e) {
    if (!(e instanceof PaymentError)) throw e;
  }
  redirect(url ?? licensePath(context.app, "?renewal=failed#renewals"));
}
