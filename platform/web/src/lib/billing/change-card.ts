import type { YallappSubscription } from "../data/types";
import { getStripeCardChange, setStripeCard, startStripeCardChange } from "../payments/stripe-card";
import type { SubscriptionDeps } from "./subscriptions";

/**
 * 291.6 Changing the card a plan or add-on renews on, from the Plan page.
 * 291.12 On Stripe's page for a card (nothing is charged there), then the
 * subscription is told to use it: when the client comes back
 * (GET /api/pay/stripe/card), or by Stripe's webhook when they don't. PayPal's
 * clients choose what pays at PayPal.
 */

type CardDeps = Pick<SubscriptionDeps, "account" | "fetcher" | "urls">;

/** Stripe's page to give another card; null for PayPal, or for one with no customer at Stripe or that is over. */
export async function changeCardUrl(deps: CardDeps, subscription: YallappSubscription, back: { done: string; cancelled: string }): Promise<string | null> {
  if (deps.account.provider !== "stripe" || subscription.provider !== "stripe" || !subscription.customerRef || subscription.status === "canceled") return null;
  return startStripeCardChange(
    deps.account.keys,
    { customer: subscription.customerRef, subscription: subscription.providerRef, currency: subscription.currency, returnUrl: back.done, cancelUrl: back.cancelled },
    { fetcher: deps.fetcher, baseUrl: deps.urls?.stripe },
  );
}

/**
 * The card given on that page, made the subscription's own. "ignored" when
 * the session isn't a finished card change of a subscription of ours, or the
 * subscription is over or has a newer card. Safe to call again.
 */
export async function finishCardChange(deps: CardDeps & Pick<SubscriptionDeps, "store">, sessionId: string): Promise<"changed" | "ignored"> {
  if (deps.account.provider !== "stripe") return "ignored";
  const request = { fetcher: deps.fetcher, baseUrl: deps.urls?.stripe };
  const change = await getStripeCardChange(deps.account.keys, sessionId, request);
  const subscription = change ? await deps.store.getYallappSubscriptionByRef("stripe", change.subscription) : null;
  if (!change || !subscription || subscription.status === "canceled" || !change.customer || subscription.customerRef !== change.customer) return "ignored";
  return (await setStripeCard(deps.account.keys, change, request)) ? "changed" : "ignored";
}
