"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { recordStaffChange } from "@/lib/admin/audit";
import { clientFor } from "@/lib/auth/session";
import { changeCardUrl } from "@/lib/billing/change-card";
import { renewalRows } from "@/lib/billing/renewal-rows";
import { nextChargeOf, renewAgain, startPlanNow, stillRenews, stopRenewals } from "@/lib/billing/subscriptions";
import { sendSubscriptionCancelledMail, subscriptionDeps } from "@/lib/billing/subscription-env";
import { getStore } from "@/lib/data";
import type { DataStore } from "@/lib/data/store";
import type { App, YallappSubscription } from "@/lib/data/types";
import { appUrl, encryptionKey, paymentApiUrls } from "@/lib/env";
import { PaymentError } from "@/lib/payments/errors";
import { hitRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { licensePath } from "@/lib/studio/section";

/**
 * 291.6 The client's renewals on the Plan page: cancel one (it runs to the
 * end of what was paid), 298 bring it back while that runs, or change the
 * card Stripe charges (on Stripe's own page). Only a subscription of the
 * client's own, for one of the apps this person may use.
 */

/** Where the page shows it: 298 the app's own plan at the top, an add-on or a plan that waits for the first regular app in the list under the plans. */
const shownAt = (app: Pick<App, "id"> | null, subscription: Pick<YallappSubscription, "purpose" | "appId">) =>
  subscription.purpose === "plan" && subscription.appId === (app?.id ?? null) ? "" : "#renewals";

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
 * Stops a renewal at the end of the paid period, and 298 emails the client
 * that it's cancelled. 291.12 When the gateway doesn't answer it isn't left
 * to the client to try again before they're charged: the frequent job goes on
 * asking until it's stopped, and the page says so (`?renewal=asked`).
 */
export async function stopRenewingAction(formData: FormData): Promise<void> {
  const { context, store, subscription } = await ownSubscription(formData);
  let outcome: "stopped" | "asked" = "stopped";
  if (stillRenews(subscription)) {
    const now = new Date();
    const done = await stopRenewals({ store, now, encryptionKey: encryptionKey(), urls: paymentApiUrls() }, [subscription], "asked by the client");
    if (done.failed.length) outcome = "asked";
    else await sendSubscriptionCancelledMail(store, subscription, await runsUntil(store, subscription, now)).catch((error: unknown) => console.error("[billing] cancellation email failed", subscription.id, error instanceof Error ? error.message : String(error)));
    await recordStaffChange(context, `${done.failed.length ? "Asked to stop" : "Stopped"} a ${gatewayOf(subscription)} renewal`);
  }
  revalidatePath("/dashboard", "layout");
  redirect(licensePath(context.app, `?renewal=${outcome}${shownAt(context.app, subscription)}`));
}

const gatewayOf = (subscription: Pick<YallappSubscription, "provider">) => (subscription.provider === "stripe" ? "Stripe" : "PayPal");

/** The end of what the client has of it; null when nothing is left. */
async function runsUntil(store: DataStore, s: YallappSubscription, now: Date): Promise<Date | null> {
  // An account's plan can be paid before its first app: its license has no app yet either.
  const [license, addons] = s.purpose === "plan" ? [await store.getLicenseForApp(s.clientId, s.appId), []] : [null, s.appId ? await store.listAppAddons({ appId: s.appId }) : []];
  return renewalRows([s], { license, addons }, now)[0]?.until ?? null;
}

/**
 * 298 Brings a cancelled subscription back while what was paid still runs:
 * nothing is charged now, and it renews at the end of that period. Our team
 * working in the client's account doesn't: a charge is the client's to ask
 * for.
 */
export async function resumeRenewingAction(formData: FormData): Promise<void> {
  const { context, store, subscription } = await ownSubscription(formData);
  if (context.staff) redirect(licensePath(context.app, shownAt(context.app, subscription)));
  const done = stillRenews(subscription) ? "renews" : await renewAgain({ store, now: new Date(), encryptionKey: encryptionKey(), urls: paymentApiUrls() }, subscription);
  revalidatePath("/dashboard", "layout");
  redirect(licensePath(context.app, `?renewal=${done === "renews" ? "resumed" : done === "over" ? "over" : "busy"}${shownAt(context.app, subscription)}`));
}

/**
 * 320 Starts a plan before its free trial is over: Stripe charges its first
 * period now. The client's own to ask for, after the page named the amount:
 * nothing is charged when it isn't what they saw (a coupon or a price read
 * again since), and a card that's declined leaves the trial as it was.
 */
export async function startPlanNowAction(formData: FormData): Promise<void> {
  const { context, store, subscription } = await ownSubscription(formData);
  if (context.staff) redirect(licensePath(context.app, shownAt(context.app, subscription)));
  const back = (outcome: string): never => redirect(licensePath(context.app, `?renewal=${outcome}${shownAt(context.app, subscription)}`));
  if (String(formData.get("amount") ?? "") !== String(await nextChargeOf(store, subscription))) back("start_changed");
  if (!(await hitRateLimit(store, RATE_LIMITS.planPayment, context.client.id, new Date())).allowed) back("start_busy");
  const deps = await subscriptionDeps(store, subscription);
  let done: Awaited<ReturnType<typeof startPlanNow>> | "busy" = "busy";
  try {
    if (deps) done = await startPlanNow(deps, subscription);
  } catch (e) {
    if (!(e instanceof PaymentError)) throw e;
    console.error("[billing] the plan wasn't started early", subscription.id, e.message);
  }
  revalidatePath("/dashboard", "layout");
  back(`start_${done}`);
}

/**
 * Opens Stripe's page for another card, which the renewals are charged to
 * (291.12 lib/billing/change-card.ts); Stripe sends the client back to
 * /api/pay/stripe/card. Only the client themselves: our team, working in
 * their account, never enters a card in their name.
 */
export async function changeCardAction(formData: FormData): Promise<void> {
  const { context, store, subscription } = await ownSubscription(formData);
  if (context.staff) redirect(licensePath(context.app, shownAt(context.app, subscription)));
  const deps = await subscriptionDeps(store, subscription);
  let url: string | null = null;
  try {
    url = deps
      ? await changeCardUrl(deps, subscription, {
          done: `${appUrl()}/api/pay/stripe/card?session_id={CHECKOUT_SESSION_ID}`,
          cancelled: `${appUrl()}${licensePath(context.app, shownAt(context.app, subscription))}`,
        })
      : null;
  } catch (e) {
    if (!(e instanceof PaymentError)) throw e;
  }
  redirect(url ?? licensePath(context.app, `?renewal=failed${shownAt(context.app, subscription)}`));
}
