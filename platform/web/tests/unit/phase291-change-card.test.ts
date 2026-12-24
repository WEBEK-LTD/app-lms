import { describe, expect, it } from "vitest";
import { changeCardUrl, finishCardChange } from "@/lib/billing/change-card";
import { MemoryStore } from "@/lib/data/memory";
import type { YallappSubscription } from "@/lib/data/types";
import { StripeError } from "@/lib/payments/stripe";
import { getStripeCardChange, keepCardOfNextPayment } from "@/lib/payments/stripe-card";
import { fetcherFor, type FakeAnswer, type FakeRequest } from "./fake-stripe-paypal";
import { days, NOW } from "./helpers";
import { PAYPAL, STRIPE } from "./phase291-fakes";

/**
 * 291.12 Changing the card a renewal is charged to. As at Stripe: a
 * subscription started by Checkout has a card of its own (`pm_old`), which is
 * the one charged, whatever the customer's default card is.
 */

const unix = (date: Date) => Math.floor(date.getTime() / 1000);
const ok = (json: unknown): FakeAnswer => ({ status: 200, json });

interface Session {
  mode: string;
  status: string;
  customer: string | null;
  subscription: string | null;
  intent: { status: string; payment_method: { id: string; created: number } | null } | null;
}

function fakeStripe() {
  const calls: FakeRequest[] = [];
  const sessions = new Map<string, Session>();
  const cards = new Map<string, number>([["pm_old", unix(NOW)]]);
  const state = { charged: "pm_old" as string, savesNextCard: false, down: false };
  const handle = (r: FakeRequest): FakeAnswer => {
    if (state.down) return { status: 500, json: { error: { message: "Stripe has a problem" } } };
    const [path, query] = r.path.split("?");
    const form = new URLSearchParams(r.body);
    if (r.method === "POST" && path === "/v1/checkout/sessions") {
      // 291.17 A new Stripe account's Managed Payments, on unless the session says otherwise, doesn't take a session in setup mode.
      if (form.get("managed_payments[enabled]") !== "false") return { status: 400, json: { error: { type: "invalid_request_error", message: "Managed Payments doesn't support this session." } } };
      const id = `cs_test_${sessions.size + 1}`;
      sessions.set(id, { mode: form.get("mode")!, status: "open", customer: form.get("customer"), subscription: form.get("metadata[subscription_id]"), intent: null });
      return ok({ id, url: `https://checkout.stripe.test/${id}` });
    }
    const session = sessions.get(path!.split("/").at(-1)!);
    if (r.method === "GET" && path!.startsWith("/v1/checkout/sessions/")) {
      if (!session) return { status: 404, json: { error: { message: "No such session" } } };
      expect(new URLSearchParams(query).get("expand[]")).toBe("setup_intent.payment_method");
      return ok({ id: path!.split("/").at(-1), mode: session.mode, status: session.status, customer: session.customer, metadata: session.subscription ? { subscription_id: session.subscription } : {}, setup_intent: session.intent });
    }
    if (path === "/v1/subscriptions/sub_1") {
      if (r.method === "POST") {
        if (form.get("default_payment_method")) state.charged = form.get("default_payment_method")!;
        if (form.get("payment_settings[save_default_payment_method]") === "on_subscription") state.savesNextCard = true;
      }
      return ok({ id: "sub_1", status: "active", default_payment_method: query ? { id: state.charged, created: cards.get(state.charged) } : state.charged });
    }
    return { status: 404, json: { error: { message: `No route ${r.method} ${r.path}` } } };
  };
  return {
    calls,
    sessions,
    state,
    fetcher: fetcherFor(handle, calls),
    /** The client gives a card on the session's page. */
    give(id: string, card: string, at: Date) {
      cards.set(card, unix(at));
      Object.assign(sessions.get(id)!, { status: "complete", intent: { status: "succeeded", payment_method: { id: card, created: unix(at) } } });
    },
    changes: () => calls.filter((c) => c.method === "POST" && c.path === "/v1/subscriptions/sub_1").map((c) => new URLSearchParams(c.body).get("default_payment_method")),
  };
}

const subscription: YallappSubscription = {
  id: "11111111-1111-4111-8111-111111111111",
  clientId: "client-1",
  appId: "app-1",
  provider: "stripe",
  providerRef: "sub_1",
  customerRef: "cus_1",
  firstPaymentId: "payment-1",
  purpose: "plan",
  plan: "growth",
  appAddonId: null,
  months: 1,
  amountCents: 2000,
  currency: "USD",
  status: "active",
  cancelAtPeriodEnd: false,
  currentPeriodEnd: days(31),
  failedAt: null,
  failedRef: null,
  payUrl: null,
  createdAt: NOW,
  updatedAt: NOW,
};

const BACK = { done: "https://yallapp.test/api/pay/stripe/card?session_id={CHECKOUT_SESSION_ID}", cancelled: "https://yallapp.test/dashboard/license#renewals" };

async function setup(over: Partial<YallappSubscription> = {}) {
  const store = new MemoryStore();
  const kept = { ...subscription, ...over };
  await store.createYallappSubscription(kept);
  const stripe = fakeStripe();
  return { store, stripe, kept, deps: { store, account: STRIPE, fetcher: stripe.fetcher } };
}

describe("291.12 changing the card a renewal is charged to", () => {
  it("opens Stripe's page for a card of this subscription's customer, charging nothing", async () => {
    const { stripe, kept, deps } = await setup();
    expect(await changeCardUrl(deps, kept, BACK)).toBe("https://checkout.stripe.test/cs_test_1");
    const form = new URLSearchParams(stripe.calls[0]!.body);
    expect(Object.fromEntries(form)).toEqual({
      mode: "setup",
      customer: "cus_1",
      currency: "usd",
      success_url: BACK.done,
      cancel_url: BACK.cancelled,
      "metadata[subscription_id]": "sub_1",
      "setup_intent_data[metadata][subscription_id]": "sub_1",
      "managed_payments[enabled]": "false",
    });
  });

  it("charges the renewals to the new card: the subscription's own, not only the customer's", async () => {
    const { stripe, kept, deps } = await setup();
    await changeCardUrl(deps, kept, BACK);
    // Not given yet: nothing changes.
    expect(await finishCardChange(deps, "cs_test_1")).toBe("ignored");
    stripe.give("cs_test_1", "pm_new", days(1));
    expect(await finishCardChange(deps, "cs_test_1")).toBe("changed");
    expect(stripe.state.charged).toBe("pm_new");
    // The client's return and Stripe's webhook both say it: told once.
    expect(await finishCardChange(deps, "cs_test_1")).toBe("changed");
    expect(stripe.changes()).toEqual(["pm_new"]);
  });

  it("never brings an older card back when its page is opened again or its webhook comes late", async () => {
    const { stripe, kept, deps } = await setup();
    await changeCardUrl(deps, kept, BACK);
    stripe.give("cs_test_1", "pm_second", days(1));
    await finishCardChange(deps, "cs_test_1");
    await changeCardUrl(deps, kept, BACK);
    stripe.give("cs_test_2", "pm_third", days(2));
    await finishCardChange(deps, "cs_test_2");
    expect(await finishCardChange(deps, "cs_test_1")).toBe("ignored");
    expect(stripe.state.charged).toBe("pm_third");
  });

  it("ignores what isn't a card change of one of our subscriptions", async () => {
    const { store, stripe, kept, deps } = await setup();
    // A payment's session.
    stripe.sessions.set("cs_test_pay", { mode: "subscription", status: "complete", customer: "cus_1", subscription: null, intent: null });
    // Another customer's card for this subscription.
    stripe.sessions.set("cs_test_other", { mode: "setup", status: "complete", customer: "cus_9", subscription: "sub_1", intent: { status: "succeeded", payment_method: { id: "pm_theirs", created: unix(days(1)) } } });
    // A subscription we don't have.
    stripe.sessions.set("cs_test_unknown", { mode: "setup", status: "complete", customer: "cus_1", subscription: "sub_7", intent: { status: "succeeded", payment_method: { id: "pm_new", created: unix(days(1)) } } });
    for (const id of ["cs_test_pay", "cs_test_other", "cs_test_unknown", "cs_test_missing"]) expect(await finishCardChange(deps, id)).toBe("ignored");
    expect(stripe.changes()).toEqual([]);
    expect(await getStripeCardChange(STRIPE.keys, "cs_test_pay", { fetcher: stripe.fetcher })).toBeNull();
    // One that is over takes no card.
    await changeCardUrl(deps, kept, BACK);
    stripe.give([...stripe.sessions.keys()].at(-1)!, "pm_new", days(1));
    await store.updateYallappSubscription(kept.id, { status: "canceled" });
    expect(await finishCardChange(deps, [...stripe.sessions.keys()].at(-1)!)).toBe("ignored");
    expect(stripe.changes()).toEqual([]);
  });

  it("has no page for PayPal, for one without a customer or one that is over, and says when Stripe can't", async () => {
    const { stripe, kept, deps } = await setup();
    expect(await changeCardUrl({ account: PAYPAL, fetcher: stripe.fetcher }, { ...kept, provider: "paypal", providerRef: "I-SUB1" }, BACK)).toBeNull();
    expect(await changeCardUrl(deps, { ...kept, customerRef: null }, BACK)).toBeNull();
    expect(await changeCardUrl(deps, { ...kept, status: "canceled" }, BACK)).toBeNull();
    expect(stripe.calls).toEqual([]);
    stripe.state.down = true;
    await expect(changeCardUrl(deps, kept, BACK)).rejects.toThrow(StripeError);
    await expect(finishCardChange(deps, "cs_test_1")).rejects.toThrow(StripeError);
  });

  it("keeps the card a failed renewal is paid with for the next ones", async () => {
    const { stripe } = await setup();
    await keepCardOfNextPayment(STRIPE.keys, "sub_1", { fetcher: stripe.fetcher });
    expect(stripe.state.savesNextCard).toBe(true);
  });
});
