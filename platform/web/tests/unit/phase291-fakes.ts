import { completePlanPayment, deliverPaidPlanPayment, startPlanPayment } from "@/lib/billing/plan-payment";
import type { SubscriptionDeps, YallappWebhookDeps } from "@/lib/billing/subscriptions";
import { sha256Hex } from "@/lib/crypto/tokens";
import type { DataStore } from "@/lib/data/store";
import type { Client, PlanPayment, User } from "@/lib/data/types";
import type { PaymentAccount } from "@/lib/payments/provider";
import type { PaypalWebhookHeaders } from "@/lib/payments/paypal-subscriptions";
import { PLAN_INFO, plansWith, type PlanInfo } from "@/lib/plans";
import type { PeriodKey } from "@/lib/billing/periods";
import { encryptSetting } from "@/lib/settings/platform";
import { fetcherFor, type FakeAnswer, type FakeRequest } from "./fake-stripe-paypal";
import { days, KEY, NOW } from "./helpers";

/**
 * 291.4 and 291.5 Yallapp's own Stripe and PayPal accounts in tests: Checkout
 * in subscription mode with its subscriptions and invoices, and PayPal's
 * products, plans, one subscription and the payments it took. As the real
 * ones do: Stripe answers a request sent again with the same idempotency key
 * as it did the first time, errors included, and a subscription cancelled at
 * once is over; PayPal lists each payment, charged or declined, while its
 * count of cycles also goes up for one it gave up charging. 298 Stripe takes a
 * coupon off the first invoice only, and starts a renewal again that was to
 * stop at the period's end; PayPal's plan has a first cycle of its own price.
 * 320 A free trial's session is complete with nothing to pay and an invoice of
 * 0; its subscription is "trialing" until its first charge, or until it's
 * asked to end the trial now, which a declined card leaves as it was (402).
 */

export const STRIPE: Extract<PaymentAccount, { provider: "stripe" }> = { provider: "stripe", keys: { secretKey: "sk_test_yallapp", sandbox: true } };
export const PAYPAL: Extract<PaymentAccount, { provider: "paypal" }> = { provider: "paypal", keys: { clientId: "yallapp-client", secret: "yallapp-secret", sandbox: true } };
export const WHSEC = "whsec_yallapp_test";
export const PAYPAL_HEADERS: PaypalWebhookHeaders = { transmissionId: "t-1", transmissionTime: NOW.toISOString(), transmissionSig: "sig", certUrl: "https://api.sandbox.paypal.com/cert", authAlgo: "SHA256withRSA" };

/** Growth at $20 a month, sold by card. */
export const PLANS = plansWith({ growth: { ...PLAN_INFO.growth, highlights: [...PLAN_INFO.growth.highlights], features: [...PLAN_INFO.growth.features], priceCents: 100000, usdCents: 2000, onRequest: false, billingMonths: 1 } });
export const OFFER = { charged: { cents: 2000, currency: "USD" as const }, shown: { cents: 2000, currency: "USD" as const } };
export const BILLING = { city: "Cairo", address: "26 July Street, Zamalek" };

const unix = (date: Date) => Math.floor(date.getTime() / 1000);
const ok = (json: unknown, status = 200): FakeAnswer => ({ status, json });

/** The end of the first month a subscription started at NOW is paid for. */
export const PERIOD_END = unix(days(31));

export interface FakeSubscription {
  status: string;
  cancel_at_period_end: boolean;
  current_period_end: number;
  reference: string;
  /** 320 Its price each period, in cents. */
  price?: number;
  /** 320.8 The last invoice made for it. */
  latest_invoice?: string;
}

export interface FakeInvoice {
  status: string;
  amount_paid: number;
  billing_reason: string;
  /** A month before its end when missing. */
  period_start?: number;
  period_end: number;
  /** sub_1 when missing. */
  subscription?: string;
}

/** Stripe: the nth Checkout Session is cs_n, its subscription sub_n and customer cus_n. `state.session` and `state.subscription` are the first ones. */
export function fakeStripeBilling() {
  const calls: FakeRequest[] = [];
  const answered = new Map<string, FakeAnswer>();
  const sessions = new Map<string, { form: URLSearchParams; paid: boolean }>();
  /** 298 The coupons made at Stripe, by ID. */
  const coupons = new Map<string, URLSearchParams>();
  const subscriptions = new Map<string, FakeSubscription>([["sub_1", { status: "active", cancel_at_period_end: false, current_period_end: PERIOD_END, reference: "" }]]);
  const state = {
    get session() {
      return sessions.get("cs_1") ?? null;
    },
    get subscription() {
      return subscriptions.get("sub_1")!;
    },
    invoices: new Map<string, FakeInvoice>(),
    /** Every call answers 500, as when Stripe has a problem. */
    down: false,
    /** 298 A restricted key without "Coupons: Write": Stripe answers 403. */
    noCoupons: false,
    /** 320 The card is declined when a trial is asked to end now. */
    declines: false,
    /** 320 When it's now at Stripe: a trial starts, or is ended. */
    now: NOW,
  };
  const customerOf = (id: string) => `cus_${id.split("_")[1]}`;
  const subscriptionJson = (id: string, s: FakeSubscription) => ({
    id,
    status: s.status,
    cancel_at_period_end: s.cancel_at_period_end,
    customer: customerOf(id),
    metadata: { reference: s.reference },
    items: { data: [{ current_period_end: s.current_period_end, price: { unit_amount: s.price ?? 2000, currency: "usd" } }] },
    latest_invoice: s.latest_invoice ?? null,
  });
  const invoiceJson = (id: string, i: FakeInvoice) => {
    const of = i.subscription ?? "sub_1";
    const start = new Date(i.period_end * 1000);
    start.setUTCMonth(start.getUTCMonth() - 1);
    return {
      id,
      status: i.status,
      amount_paid: i.amount_paid,
      amount_due: 2000,
      currency: "usd",
      customer: customerOf(of),
      billing_reason: i.billing_reason,
      hosted_invoice_url: `https://invoice.stripe.test/${id}`,
      parent: { subscription_details: { subscription: of } },
      lines: { data: [{ period: { start: i.period_start ?? unix(start), end: i.period_end } }] },
    };
  };
  /** What a session charges now: its line, less its coupon. */
  const totalOf = (form: URLSearchParams) => Number(form.get("line_items[0][price_data][unit_amount]")) - Number(coupons.get(form.get("discounts[0][coupon]") ?? "")?.get("amount_off") ?? 0);
  const trialDaysOf = (form: URLSearchParams) => Number(form.get("subscription_data[trial_period_days]") ?? 0);
  /** 320 The end of a session's period, from a day. */
  const periodAfter = (form: URLSearchParams, from: Date) => {
    const end = new Date(from);
    end.setUTCMonth(end.getUTCMonth() + Number(form.get("line_items[0][price_data][recurring][interval_count]")) * (form.get("line_items[0][price_data][recurring][interval]") === "year" ? 12 : 1));
    return unix(end);
  };
  const answer = (r: FakeRequest): FakeAnswer => {
    if (state.down) return { status: 500, json: { error: { message: "Stripe has a problem" } } };
    if (r.path.startsWith("/v1/coupons") && state.noCoupons) return { status: 403, json: { error: { type: "invalid_request_error", message: "The provided key 'rk_live_*********abcd' does not have the required permissions for this endpoint." } } };
    if (r.method === "POST" && r.path === "/v1/coupons") {
      const form = new URLSearchParams(r.body);
      if (!form.has("amount_off")) return { status: 400, json: { error: { type: "invalid_request_error", message: "You must pass either `percent_off` or `amount_off`." } } };
      const id = `co_${coupons.size + 1}`;
      coupons.set(id, form);
      return ok({ id, object: "coupon", valid: true });
    }
    if (r.method === "POST" && r.path === "/v1/checkout/sessions") {
      const form = new URLSearchParams(r.body);
      // 291.17 As on a new Stripe account: Managed Payments is on unless the session says otherwise, and refuses our lines.
      if (form.get("managed_payments[enabled]") !== "false") return { status: 400, json: { error: { type: "invalid_request_error", message: "Invalid line_items[0]: the product tax code is missing. Set the product's tax_code field to an eligible product tax code." } } };
      const coupon = form.get("discounts[0][coupon]");
      if (coupon && !coupons.has(coupon)) return { status: 400, json: { error: { type: "invalid_request_error", message: `No such coupon: '${coupon}'` } } };
      const n = sessions.size + 1;
      sessions.set(`cs_${n}`, { form, paid: false });
      const reference = form.get("subscription_data[metadata][reference]") ?? "";
      const price = Number(form.get("line_items[0][price_data][unit_amount]"));
      if (n === 1) Object.assign(state.subscription, { reference, price });
      else subscriptions.set(`sub_${n}`, { status: "active", cancel_at_period_end: false, current_period_end: PERIOD_END, reference, price });
      const trial = trialDaysOf(form);
      if (trial) Object.assign(subscriptions.get(`sub_${n}`)!, { status: "trialing", current_period_end: unix(days(trial, state.now)) });
      return ok({ id: `cs_${n}`, url: `https://checkout.stripe.test/cs_${n}` });
    }
    const session = /^\/v1\/checkout\/sessions\/(cs_\d+)$/.exec(r.path);
    if (r.method === "GET" && session && sessions.has(session[1]!)) {
      const { form, paid } = sessions.get(session[1]!)!;
      const n = session[1]!.split("_")[1];
      const recurring = form.get("mode") === "subscription";
      return ok({
        id: session[1],
        status: paid ? "complete" : "open",
        payment_status: !paid ? "unpaid" : trialDaysOf(form) ? "no_payment_required" : "paid",
        amount_total: trialDaysOf(form) ? 0 : totalOf(form),
        currency: form.get("line_items[0][price_data][currency]"),
        client_reference_id: form.get("client_reference_id"),
        ...(recurring ? { subscription: `sub_${n}`, invoice: n === "1" ? "in_first" : `in_first_${n}`, customer: `cus_${n}` } : { payment_intent: `pi_${n}` }),
      });
    }
    const subscription = /^\/v1\/subscriptions\/(sub_\d+)$/.exec(r.path);
    if (subscription && subscriptions.has(subscription[1]!)) {
      const id = subscription[1]!;
      const found = subscriptions.get(id)!;
      if (r.method === "GET") return ok(subscriptionJson(id, found));
      if (found.status === "canceled") return { status: 404, json: { error: { message: `No such subscription: '${id}'` } } };
      const atPeriodEnd = new URLSearchParams(r.body).get("cancel_at_period_end");
      if (r.method === "POST" && new URLSearchParams(r.body).get("trial_end") === "now") {
        if (state.declines) return { status: 402, json: { error: { type: "card_error", code: "card_declined", message: "Your card was declined." } } };
        const n = id.split("_")[1]!;
        const form = sessions.get(`cs_${n}`)!.form;
        const end = periodAfter(form, state.now);
        Object.assign(found, { status: "active", current_period_end: end });
        state.invoices.set(`in_now_${n}`, { status: "paid", amount_paid: totalOf(form), billing_reason: "subscription_update", period_start: unix(state.now), period_end: end, subscription: id });
        return ok({ ...subscriptionJson(id, found), latest_invoice: `in_now_${n}` });
      }
      if (r.method === "DELETE") found.status = "canceled";
      else if (atPeriodEnd) found.cancel_at_period_end = atPeriodEnd === "true";
      return ok(subscriptionJson(id, found));
    }
    if (r.method === "GET" && r.path.startsWith("/v1/invoices?")) {
      const of = new URLSearchParams(r.path.split("?")[1]).get("subscription");
      const paid = [...state.invoices.entries()].filter(([, i]) => i.status === "paid" && (i.subscription ?? "sub_1") === of).map(([id, i]) => invoiceJson(id, i));
      return ok({ data: paid.reverse() });
    }
    const invoice = /^\/v1\/invoices\/([^/?]+)$/.exec(r.path);
    if (r.method === "GET" && invoice) {
      const found = state.invoices.get(invoice[1]!);
      return found ? ok(invoiceJson(invoice[1]!, found)) : { status: 404, json: { error: { message: "No such invoice" } } };
    }
    return { status: 404, json: { error: { message: `No route ${r.method} ${r.path}` } } };
  };
  const handle = (r: FakeRequest): FakeAnswer => {
    const key = r.method === "POST" ? r.headers["idempotency-key"] : undefined;
    if (key && answered.has(key)) return answered.get(key)!;
    const given = answer(r);
    if (key) answered.set(key, structuredClone(given));
    return given;
  };
  const asked = (which: (atPeriodEnd: string | null) => boolean) =>
    calls
      .filter((c) => /^\/v1\/subscriptions\/sub_\d+$/.test(c.path) && c.method !== "GET" && !c.body.includes("trial_end=") && which(new URLSearchParams(c.body).get("cancel_at_period_end")))
      .map((c) => `${c.method} ${c.path.split("/").at(-1)}`);
  /** The first period of a subscription, paid. */
  const firstPaid = (n: string) => {
    const form = sessions.get(`cs_${n}`)?.form;
    const trial = form ? trialDaysOf(form) : 0;
    if (trial) return void state.invoices.set(n === "1" ? "in_first" : `in_first_${n}`, { status: "paid", amount_paid: 0, billing_reason: "subscription_create", period_start: unix(state.now), period_end: unix(days(trial, state.now)), subscription: `sub_${n}` });
    return void state.invoices.set(n === "1" ? "in_first" : `in_first_${n}`, { status: "paid", amount_paid: sessions.has(`cs_${n}`) ? totalOf(sessions.get(`cs_${n}`)!.form) : 2000, billing_reason: "subscription_create", period_end: PERIOD_END, subscription: `sub_${n}` });
  };
  return {
    calls,
    state,
    sessions,
    coupons,
    subscriptions,
    fetcher: fetcherFor(handle, calls),
    /** The client paid this session: its first invoice is paid too. */
    pay(id = "cs_1") {
      sessions.get(id)!.paid = true;
      firstPaid(id.split("_")[1]!);
    },
    /** sub_1 started before the test, on another session: the period it's in is paid. */
    startedBefore: () => firstPaid("1"),
    /** A later period of a subscription charged by Stripe. */
    renew(invoiceId: string, periodEnd: number, over: Partial<FakeInvoice> = {}) {
      state.invoices.set(invoiceId, { status: "paid", amount_paid: 2000, billing_reason: "subscription_cycle", period_end: periodEnd, ...over });
      subscriptions.get(over.subscription ?? "sub_1")!.current_period_end = periodEnd;
    },
    /** 320 A trial is over: Stripe charges its first period (or tries to), from that moment. */
    chargeTrial(invoiceId = "in_charge", id = "sub_1", over: Partial<FakeInvoice> = {}) {
      const found = subscriptions.get(id)!;
      const form = sessions.get(`cs_${id.split("_")[1]}`)!.form;
      const from = new Date(found.current_period_end * 1000);
      const end = periodAfter(form, from);
      Object.assign(found, { status: over.status === "open" ? "past_due" : "active", current_period_end: end, latest_invoice: invoiceId });
      state.invoices.set(invoiceId, { status: "paid", amount_paid: over.status === "open" ? 0 : totalOf(form), billing_reason: "subscription_cycle", period_start: unix(from), period_end: end, subscription: id, ...over });
    },
    /** The calls that asked Stripe to stop a subscription: at the period's end, or at once. */
    stops: () => asked((body) => body !== "false"),
    /** 298 The ones that asked it to renew again. */
    resumes: () => asked((body) => body === "false"),
    /** 320 The ones that asked it to end a trial now. */
    starts: () => calls.filter((c) => c.method === "POST" && c.body.includes("trial_end=now")).length,
  };
}

export interface FakePaypalPayment {
  id: string;
  /** COMPLETED, DECLINED, REFUNDED, PENDING… */
  status: string;
  at: Date;
  value: string;
}

/** PayPal: products, plans, one subscription (I-SUB1) with the payments it took, and the webhook check. */
export function fakePaypalBilling() {
  const calls: FakeRequest[] = [];
  const state = {
    products: 0,
    plans: [] as Record<string, unknown>[],
    subscription: null as null | { body: Record<string, unknown>; status: string; cycles: number; nextBilling: Date | null; failedPayments: number },
    payments: [] as FakePaypalPayment[],
    /** What the list of payments doesn't show yet (PayPal took them a moment ago). */
    unlisted: new Set<string>(),
    verification: "SUCCESS",
    /** What PayPal answers to a cancel: it cancels it, or refuses with 422 whatever the state. */
    refuseCancel: false,
  };
  /** The prices of the plan subscribed to: 298 of its first cycle, and of the ones after it. */
  const prices = () => {
    const cycles = ((state.plans[Number(String(state.subscription?.body.plan_id).split("-")[1]) - 1] ?? {}) as { billing_cycles?: { pricing_scheme: { fixed_price: { value: string } } }[] }).billing_cycles ?? [];
    const values = cycles.map((c) => c.pricing_scheme.fixed_price.value);
    return { first: values[0] ?? "20.00", later: values.at(-1) ?? "20.00", trial: values.length > 1 };
  };
  const paid = () => state.payments.filter((p) => p.status !== "DECLINED").sort((a, b) => a.at.getTime() - b.at.getTime());
  const declined = () => state.payments.filter((p) => p.status === "DECLINED").sort((a, b) => a.at.getTime() - b.at.getTime());
  const subscriptionJson = () => {
    const s = state.subscription!;
    const last = paid().at(-1);
    const failed = declined().at(-1);
    return {
      id: "I-SUB1",
      status: s.status,
      plan_id: s.body.plan_id,
      custom_id: s.body.custom_id,
      billing_info: {
        cycle_executions: prices().trial
          ? [
              { tenure_type: "TRIAL", sequence: 1, cycles_completed: Math.min(s.cycles, 1) },
              { tenure_type: "REGULAR", sequence: 2, cycles_completed: Math.max(s.cycles - 1, 0) },
            ]
          : [{ tenure_type: "REGULAR", sequence: 1, cycles_completed: s.cycles }],
        ...(last ? { last_payment: { amount: { value: last.value, currency_code: "USD" }, time: last.at.toISOString() } } : {}),
        ...(failed ? { last_failed_payment: { amount: { value: failed.value, currency_code: "USD" }, time: failed.at.toISOString() } } : {}),
        failed_payments_count: s.failedPayments,
        ...(s.nextBilling ? { next_billing_time: s.nextBilling.toISOString() } : {}),
      },
    };
  };
  const handle = (r: FakeRequest): FakeAnswer => {
    if (r.path === "/v1/oauth2/token") return ok({ access_token: "A21-token" });
    if (r.method === "POST" && r.path === "/v1/catalogs/products") {
      state.products++;
      return ok({ id: `PROD-${state.products}` }, 201);
    }
    if (r.method === "POST" && r.path === "/v1/billing/plans") {
      state.plans.push(JSON.parse(r.body) as Record<string, unknown>);
      return ok({ id: `P-${state.plans.length}` }, 201);
    }
    if (r.method === "POST" && r.path === "/v1/billing/subscriptions") {
      state.subscription = { body: JSON.parse(r.body) as Record<string, unknown>, status: "APPROVAL_PENDING", cycles: 0, nextBilling: null, failedPayments: 0 };
      return ok({ id: "I-SUB1", status: "APPROVAL_PENDING", links: [{ rel: "approve", href: "https://www.sandbox.paypal.com/webapps/billing/subscriptions?ba_token=BA-1" }] }, 201);
    }
    if (r.method === "GET" && r.path === "/v1/billing/subscriptions/I-SUB1" && state.subscription) return ok(subscriptionJson());
    if (r.method === "GET" && r.path.startsWith("/v1/billing/subscriptions/I-SUB1/transactions?") && state.subscription) {
      const query = new URLSearchParams(r.path.split("?")[1]);
      const [from, to] = [Date.parse(query.get("start_time") ?? ""), Date.parse(query.get("end_time") ?? "")];
      if (!from || !to) return { status: 400, json: { name: "INVALID_REQUEST", message: "start_time and end_time are required" } };
      const transactions = state.payments
        .filter((p) => !state.unlisted.has(p.id) && p.at.getTime() >= from && p.at.getTime() <= to)
        .map((p) => ({ id: p.id, status: p.status, time: p.at.toISOString(), amount_with_breakdown: { gross_amount: { value: p.value, currency_code: "USD" } } }));
      return ok({ transactions, total_items: transactions.length, total_pages: 1 });
    }
    if (r.method === "POST" && r.path === "/v1/billing/subscriptions/I-SUB1/cancel" && state.subscription) {
      const cancellable = state.subscription.status === "ACTIVE" || state.subscription.status === "SUSPENDED";
      if (state.refuseCancel || !cancellable) return { status: 422, json: { name: "UNPROCESSABLE_ENTITY", details: [{ issue: "SUBSCRIPTION_STATUS_INVALID", description: "Invalid subscription status for cancel action." }] } };
      state.subscription.status = "CANCELLED";
      state.subscription.nextBilling = null;
      return ok({});
    }
    if (r.method === "POST" && r.path === "/v1/notifications/verify-webhook-signature") return ok({ verification_status: state.verification });
    return { status: 404, json: { name: "RESOURCE_NOT_FOUND", message: `No route ${r.method} ${r.path}` } };
  };
  const send = fetcherFor(handle, calls);
  const fetcher = (async (url: string, init?: RequestInit) => {
    const response = await send(url, init);
    // PayPal answers a cancel it took with 204 and no body, which Response.json can't make.
    return response.ok && url.endsWith("/cancel") ? new Response(null, { status: 204 }) : response;
  }) as unknown as typeof fetch;
  return {
    calls,
    state,
    fetcher,
    /** The client approved it on PayPal's page and PayPal took the first period. */
    approve(at = NOW) {
      const s = state.subscription!;
      Object.assign(s, { status: "ACTIVE", cycles: 1, nextBilling: days(31, at) });
      state.payments.push({ id: "SALE-1", status: "COMPLETED", at, value: prices().first });
    },
    /** A later period: charged (COMPLETED), or declined. */
    charge(id: string, at: Date, status = "COMPLETED") {
      const s = state.subscription!;
      s.cycles++;
      s.nextBilling = days(31, at);
      s.failedPayments = status === "DECLINED" ? s.failedPayments + 1 : 0;
      state.payments.push({ id, status, at, value: prices().later });
    },
  };
}

interface Buyer {
  store: DataStore;
  user: User;
  client: Client;
}

/** The client starts paying a plan of an app by card; the payment as kept, still pending. */
export async function startPaying(
  buyer: Buyer,
  account: PaymentAccount,
  fetcher: typeof fetch,
  input: { now?: Date; plan?: PlanInfo; period?: PeriodKey; appId?: string | null; offer?: typeof OFFER; coupon?: Parameters<typeof startPlanPayment>[0]["coupon"]; trialDays?: number } = {},
): Promise<{ url: string; payment: PlanPayment }> {
  let token = "";
  const url = await startPlanPayment({
    store: buyer.store,
    account,
    fetcher,
    now: input.now ?? NOW,
    client: buyer.client,
    user: buyer.user,
    app: input.appId ? { id: input.appId } : null,
    plan: input.plan ?? PLANS.growth,
    ...(input.period ? { period: input.period } : {}),
    billing: BILLING,
    ip: "203.0.113.5",
    callbackUrls: (t) => {
      token = t;
      return { returnUrl: `https://yallapp.test/api/pay/plan/${t}`, webhookUrl: null };
    },
    offer: input.offer ?? OFFER,
    coupon: input.coupon,
    ...(input.trialDays ? { trialDays: input.trialDays } : {}),
  });
  return { url, payment: (await buyer.store.getPlanPaymentByToken(sha256Hex(token)))! };
}

/** The payment read back from the gateway, as the client's return or a webhook does. */
export function settle(buyer: Pick<Buyer, "store">, account: PaymentAccount, fetcher: typeof fetch, payment: PlanPayment, now = NOW) {
  return completePlanPayment({ store: buyer.store, account, fetcher, now, payment, encryptionKey: KEY });
}

/** What a renewal needs, delivering as the server does. `delivered` keeps what was given; `before` and `after` run around it (a failure thrown there cuts the delivery short). */
export function renewalDeps(
  store: DataStore,
  account: PaymentAccount,
  fetcher: typeof fetch,
  options: { now?: Date; delivered?: PlanPayment[]; before?: () => void; after?: () => void; failed?: SubscriptionDeps["failed"]; renewed?: SubscriptionDeps["renewed"] } = {},
): SubscriptionDeps {
  const now = options.now ?? NOW;
  return {
    store,
    account,
    fetcher,
    now,
    encryptionKey: KEY,
    failed: options.failed,
    renewed: options.renewed,
    deliver: async (payment) => {
      options.before?.();
      const outcome = await deliverPaidPlanPayment({ store, now, encryptionKey: KEY, fetcher }, payment);
      options.after?.();
      options.delivered?.push(payment);
      return outcome;
    },
  };
}

/** The webhooks' needs: the first period is settled as the server settles it. */
export function webhookDeps(store: DataStore, account: PaymentAccount, fetcher: typeof fetch, options: Parameters<typeof renewalDeps>[3] = {}): YallappWebhookDeps {
  return {
    ...renewalDeps(store, account, fetcher, options),
    settleFirst: async (payment) => ({ status: (await completePlanPayment({ store, account, fetcher, now: options.now ?? NOW, payment, encryptionKey: KEY })).kind }),
  };
}

/** Yallapp's Stripe and PayPal accounts saved in the settings, with the webhooks' secret and ID. */
export async function saveAccounts(store: DataStore): Promise<void> {
  await store.setPlatformSetting("stripe", { secretKeyEncrypted: encryptSetting("stripe", "sk_test_yallapp", KEY), webhookSecretEncrypted: encryptSetting("stripe", WHSEC, KEY), sandbox: true }, "admin", NOW);
  await store.setPlatformSetting("paypal", { clientId: "yallapp-client", secretEncrypted: encryptSetting("paypal", "yallapp-secret", KEY), sandbox: true, webhookId: "8PT597110X687430LKGECATA" }, "admin", NOW);
}
