import { createHmac } from "node:crypto";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";

/**
 * 291.12 Yallapp's own Stripe and PayPal accounts behind local servers, for
 * yallapp-renewals.spec.ts: Checkout in subscription and setup mode with its
 * subscriptions, cards and invoices, 298 coupons that lower a first charge and
 * a stop taken back, 320 a free trial (nothing paid at first, charged at its
 * end or when it's asked to end), and PayPal's products, plans and subscriptions with the
 * payments it took, each with its hosted page (one button). As at Stripe, a
 * subscription is charged to its own card, and a
 * request sent again with the same idempotency key is answered as the first
 * time. The spec sends the webhooks itself, signed (`stripeSignature`).
 */

type Json = Record<string, unknown>;
interface Answer {
  status: number;
  json: unknown;
}
interface Call {
  method: string;
  path: string;
  query: URLSearchParams;
  headers: Record<string, string>;
  body: string;
}

const ok = (json: unknown, status = 200): Answer => ({ status, json });
const unix = (date: Date) => Math.floor(date.getTime() / 1000);
const page = (title: string, text: string, action: string, button: string) =>
  `<!doctype html><title>${title}</title><p>${text}</p><form method="post" action="${action}"><button>${button}</button></form>`;

/** The same day `months` later (UTC), as both gateways count a period. */
export function monthsLater(from: Date, months: number): Date {
  const day = from.getUTCDate();
  const to = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + months, 1, from.getUTCHours(), from.getUTCMinutes(), from.getUTCSeconds()));
  to.setUTCDate(Math.min(day, new Date(Date.UTC(to.getUTCFullYear(), to.getUTCMonth() + 1, 0)).getUTCDate()));
  return to;
}

function readBody(request: IncomingMessage): Promise<string> {
  return new Promise((resolve) => {
    let body = "";
    request.on("data", (chunk: Buffer) => (body += chunk.toString()));
    request.on("end", () => resolve(body));
  });
}

async function serve(port: number, api: (call: Call) => Answer, hosted: (call: Call) => { html?: string; redirect?: string } | null) {
  const calls: Call[] = [];
  const server: Server = createServer(async (request: IncomingMessage, response: ServerResponse) => {
    const url = new URL(request.url ?? "/", `http://localhost:${port}`);
    const headers = Object.fromEntries(Object.entries(request.headers).map(([k, v]) => [k, String(v)]));
    const call: Call = { method: request.method ?? "GET", path: url.pathname, query: url.searchParams, headers, body: await readBody(request) };
    const own = hosted(call);
    if (own?.redirect) return void response.writeHead(303, { location: own.redirect }).end();
    if (own?.html) return void response.writeHead(200, { "content-type": "text/html" }).end(own.html);
    calls.push(call);
    const answer = api(call);
    if (answer.status === 204) return void response.writeHead(204).end();
    response.writeHead(answer.status, { "content-type": "application/json" }).end(JSON.stringify(answer.json));
  });
  await new Promise<void>((resolve) => server.listen(port, resolve));
  return { calls, close: () => new Promise<void>((resolve) => server.close(() => resolve())) };
}

/** Stripe's signature of a webhook's body (docs.stripe.com/webhooks/signature). */
export function stripeSignature(body: string, secret: string): string {
  const t = unix(new Date());
  return `t=${t},v1=${createHmac("sha256", secret).update(`${t}.${body}`).digest("hex")}`;
}

interface StripeSession {
  id: string;
  form: URLSearchParams;
  done: boolean;
  subscription: string | null;
  invoice: string | null;
  customer: string | null;
  card: string | null;
}
interface StripeSubscription {
  id: string;
  customer: string;
  status: string;
  stopping: boolean;
  periodEnd: Date;
  months: number;
  cents: number;
  reference: string;
  /** The card its renewals are charged to. */
  card: string;
  /** Keeps the card a renewal is paid with on the invoice's page (payment_settings). */
  keepsCard: boolean;
}
interface StripeInvoice {
  id: string;
  subscription: string;
  status: "open" | "paid";
  reason: "subscription_create" | "subscription_cycle" | "subscription_update";
  cents: number;
  periodStart: Date;
  periodEnd: Date;
}

export async function startYallappStripe(port: number) {
  const base = `http://localhost:${port}`;
  const sessions = new Map<string, StripeSession>();
  const subscriptions = new Map<string, StripeSubscription>();
  const invoices = new Map<string, StripeInvoice>();
  const cards = new Map<string, Date>();
  const answered = new Map<string, Answer>();
  /** 298 What each coupon takes off a subscription's first charge. */
  const coupons = new Map<string, URLSearchParams>();
  const notFound: Answer = { status: 404, json: { error: { message: "No such object" } } };
  const newCard = () => {
    const id = `pm_${cards.size + 1}fake`;
    // Each card is given a second after the one before it.
    cards.set(id, new Date(Math.max(Date.now(), ...[...cards.values()].map((d) => d.getTime() + 1000))));
    return id;
  };
  const full = (form: URLSearchParams) => Number(form.get("line_items[0][price_data][unit_amount]"));
  /** What is paid now: the price, less the session's coupon. */
  const total = (form: URLSearchParams) => full(form) - Number(coupons.get(form.get("discounts[0][coupon]") ?? "")?.get("amount_off") ?? 0);
  /** 320 The days nothing is charged for. */
  const trialDays = (form: URLSearchParams) => Number(form.get("subscription_data[trial_period_days]") ?? 0);

  const complete = (session: StripeSession) => {
    const { form } = session;
    session.done = true;
    session.card = newCard();
    if (form.get("mode") === "setup") {
      session.customer = form.get("customer");
      return;
    }
    if (form.get("mode") !== "subscription") return;
    const n = subscriptions.size + 1;
    const interval = form.get("line_items[0][price_data][recurring][interval]");
    const count = Number(form.get("line_items[0][price_data][recurring][interval_count]"));
    const months = interval === "year" ? 12 * count : count;
    const trial = trialDays(form);
    const subscription: StripeSubscription = {
      id: `sub_${n}fake`,
      customer: `cus_${n}fake`,
      status: trial ? "trialing" : "active",
      stopping: false,
      periodEnd: trial ? new Date(Date.now() + trial * 86_400_000) : monthsLater(new Date(), months),
      months,
      cents: full(form),
      reference: form.get("subscription_data[metadata][reference]") ?? "",
      card: session.card,
      keepsCard: false,
    };
    subscriptions.set(subscription.id, subscription);
    const invoice: StripeInvoice = { id: `in_first${n}fake`, subscription: subscription.id, status: "paid", reason: "subscription_create", cents: trial ? 0 : total(form), periodStart: new Date(), periodEnd: subscription.periodEnd };
    invoices.set(invoice.id, invoice);
    Object.assign(session, { subscription: subscription.id, invoice: invoice.id, customer: subscription.customer });
  };

  const sessionView = (s: StripeSession): Json => {
    const mode = s.form.get("mode");
    return {
      id: s.id,
      object: "checkout.session",
      mode,
      status: s.done ? "complete" : "open",
      payment_status: mode === "setup" || (s.done && trialDays(s.form)) ? "no_payment_required" : s.done ? "paid" : "unpaid",
      amount_total: mode === "setup" ? null : trialDays(s.form) ? 0 : total(s.form),
      currency: mode === "setup" ? s.form.get("currency") : s.form.get("line_items[0][price_data][currency]"),
      // Adaptive Pricing: the client paid in their own currency; the amounts above stay what we asked for.
      ...(mode !== "setup" && s.done && !trialDays(s.form) ? { presentment_details: { presentment_amount: 1755, presentment_currency: "eur" } } : {}),
      client_reference_id: s.form.get("client_reference_id"),
      customer: s.customer,
      subscription: s.subscription,
      invoice: s.invoice,
      payment_intent: mode === "payment" && s.done ? `pi_${s.id}` : null,
      metadata: { reference: s.form.get("metadata[reference]") ?? undefined, subscription_id: s.form.get("metadata[subscription_id]") ?? undefined },
      setup_intent: mode === "setup" && s.done ? { id: `seti_${s.id}`, status: "succeeded", payment_method: { id: s.card, created: unix(cards.get(s.card!)!) } } : null,
    };
  };
  const subscriptionView = (s: StripeSubscription, expanded: boolean): Json => ({
    id: s.id,
    object: "subscription",
    status: s.status,
    cancel_at_period_end: s.stopping,
    customer: s.customer,
    metadata: { reference: s.reference },
    // 320 What each period costs, whatever the first one was charged.
    currency: "usd",
    items: { data: [{ current_period_end: unix(s.periodEnd), quantity: 1, price: { unit_amount: s.cents, currency: "usd" } }] },
    default_payment_method: expanded ? { id: s.card, created: unix(cards.get(s.card)!) } : s.card,
  });
  const invoiceView = (i: StripeInvoice): Json => ({
    id: i.id,
    object: "invoice",
    status: i.status,
    amount_due: i.cents,
    amount_paid: i.status === "paid" ? i.cents : 0,
    currency: "usd",
    customer: subscriptions.get(i.subscription)!.customer,
    billing_reason: i.reason,
    hosted_invoice_url: `${base}/i/${i.id}`,
    parent: { subscription_details: { subscription: i.subscription } },
    lines: { data: [{ period: { start: unix(i.periodStart), end: unix(i.periodEnd) } }] },
  });

  const api = (call: Call): Answer => {
    const { method, path } = call;
    const form = new URLSearchParams(call.body);
    if (!/^Bearer sk_test_/.test(call.headers.authorization ?? "")) return { status: 401, json: { error: { message: "Invalid API Key provided" } } };
    if (method === "GET" && path === "/v1/balance") return ok({ object: "balance" });
    if (method === "POST" && path === "/v1/checkout/sessions") {
      // 291.17 As on a new Stripe account: Managed Payments is on unless the session says otherwise, and refuses our lines.
      if (form.get("managed_payments[enabled]") !== "false") return { status: 400, json: { error: { type: "invalid_request_error", message: "Invalid line_items[0]: the product tax code is missing. Set the product's tax_code field to an eligible product tax code." } } };
      if (form.has("discounts[0][coupon]") && !coupons.has(form.get("discounts[0][coupon]")!)) return { status: 400, json: { error: { type: "invalid_request_error", message: "No such coupon" } } };
      const id = `cs_test_${sessions.size + 1}fake`;
      const session: StripeSession = { id, form, done: false, subscription: null, invoice: null, customer: null, card: null };
      sessions.set(id, session);
      return ok({ ...sessionView(session), url: `${base}/pay/${id}` });
    }
    if (method === "POST" && path === "/v1/coupons") {
      if (!form.has("amount_off")) return { status: 400, json: { error: { type: "invalid_request_error", message: "You must pass either `percent_off` or `amount_off`." } } };
      const id = `co_${coupons.size + 1}fake`;
      coupons.set(id, form);
      return ok({ id, object: "coupon", valid: true });
    }
    const [, kind, id] = /^\/v1\/(?:checkout\/)?(sessions|subscriptions|invoices)\/([^/]+)$/.exec(path) ?? [];
    if (kind === "sessions" && method === "GET") return sessions.has(id!) ? ok(sessionView(sessions.get(id!)!)) : notFound;
    if (kind === "subscriptions") {
      const subscription = subscriptions.get(id!);
      if (!subscription) return notFound;
      if (method === "DELETE") subscription.status = "canceled";
      if (method === "POST") {
        if (subscription.status === "canceled") return notFound;
        if (form.has("cancel_at_period_end")) subscription.stopping = form.get("cancel_at_period_end") === "true";
        if (form.get("trial_end") === "now" && subscription.status === "trialing") {
          // The first period starts, and is charged, now.
          Object.assign(subscription, { status: "active", periodEnd: new Date() });
          return ok({ ...subscriptionView(subscription, false), latest_invoice: nextInvoice(subscription.id, "paid", "subscription_update").id });
        }
        if (form.get("default_payment_method")) subscription.card = form.get("default_payment_method")!;
        if (form.get("payment_settings[save_default_payment_method]") === "on_subscription") subscription.keepsCard = true;
      }
      return ok(subscriptionView(subscription, call.query.has("expand[]")));
    }
    if (kind === "invoices" && method === "GET") return invoices.has(id!) ? ok(invoiceView(invoices.get(id!)!)) : notFound;
    if (method === "GET" && path === "/v1/invoices") {
      const paid = [...invoices.values()].filter((i) => i.subscription === call.query.get("subscription") && i.status === call.query.get("status"));
      return ok({ object: "list", data: paid.reverse().map(invoiceView) });
    }
    return notFound;
  };

  const served = await serve(
    port,
    (call) => {
      const key = call.method === "POST" ? call.headers["idempotency-key"] : undefined;
      if (key && answered.has(key)) return answered.get(key)!;
      const answer = api(call);
      if (key) answered.set(key, structuredClone(answer));
      return answer;
    },
    (call) => {
      const [, id, done] = /^\/pay\/([^/]+)(\/done)?$/.exec(call.path) ?? [];
      const session = id ? sessions.get(id) : undefined;
      if (session && done && call.method === "POST") {
        complete(session);
        return { redirect: session.form.get("success_url")!.replaceAll("{CHECKOUT_SESSION_ID}", session.id) };
      }
      if (session) {
        return session.form.get("mode") === "setup"
          ? { html: page("Stripe", "Give another card. Nothing is charged now.", `/pay/${session.id}/done`, "Save card") }
          : {
              html: page(
                "Stripe Checkout",
                trialDays(session.form)
                  ? `${trialDays(session.form)} days free, then ${(full(session.form) / 100).toFixed(2)} each ${session.form.get("line_items[0][price_data][recurring][interval]")}. Nothing is charged today.`
                  : `Total ${(total(session.form) / 100).toFixed(2)}${full(session.form) > total(session.form) ? `, then ${(full(session.form) / 100).toFixed(2)} each ${session.form.get("line_items[0][price_data][recurring][interval]")}` : ""}`,
                `/pay/${session.id}/done`,
                trialDays(session.form) ? "Start trial" : "Pay with test card",
              ),
            };
      }
      const invoice = invoices.get(/^\/i\/([^/]+)$/.exec(call.path)?.[1] ?? "");
      return invoice ? { html: page("Invoice", `Invoice ${invoice.id}: ${(invoice.cents / 100).toFixed(2)} ${invoice.status}`, `/i/${invoice.id}`, "Pay") } : null;
    },
  );

  /** The period after the last one: Stripe names it on the subscription from its first minute, then charges it. */
  const nextInvoice = (subscriptionId: string, status: StripeInvoice["status"], reason: StripeInvoice["reason"] = "subscription_cycle"): StripeInvoice => {
    const s = subscriptions.get(subscriptionId)!;
    const periodStart = s.periodEnd;
    s.periodEnd = monthsLater(periodStart, s.months);
    const invoice: StripeInvoice = { id: `in_${invoices.size + 1}cycle`, subscription: s.id, status, reason, cents: s.cents, periodStart, periodEnd: s.periodEnd };
    invoices.set(invoice.id, invoice);
    return invoice;
  };
  return {
    ...served,
    sessions,
    subscriptions,
    invoices,
    coupons,
    last: () => [...subscriptions.values()].at(-1)!,
    /** Stripe charged the next period (320 after a trial: the first). */
    renew(subscriptionId: string) {
      subscriptions.get(subscriptionId)!.status = "active";
      return nextInvoice(subscriptionId, "paid");
    },
    /** The card was declined for the next period. */
    decline(subscriptionId: string) {
      subscriptions.get(subscriptionId)!.status = "past_due";
      return nextInvoice(subscriptionId, "open");
    },
    /** The client paid a declined one on its page, with another card. */
    settle(invoiceId: string) {
      const invoice = invoices.get(invoiceId)!;
      const s = subscriptions.get(invoice.subscription)!;
      invoice.status = "paid";
      s.status = "active";
      const card = newCard();
      if (s.keepsCard) s.card = card;
      return card;
    },
  };
}

interface PaypalSub {
  id: string;
  body: Json;
  status: string;
  payments: { id: string; at: Date; value: string }[];
  nextBilling: Date | null;
}

export async function startYallappPaypal(port: number, webhookId: string) {
  const base = `http://localhost:${port}`;
  const plans: Json[] = [];
  const subscriptions = new Map<string, PaypalSub>();
  let products = 0;
  const missing: Answer = { status: 404, json: { name: "RESOURCE_NOT_FOUND", message: "The specified resource does not exist." } };
  const planOf = (s: PaypalSub) => plans[Number(String(s.body.plan_id).slice(2)) - 1]!;
  const cyclesOf = (s: PaypalSub) => planOf(s).billing_cycles as { tenure_type: string; sequence: number; pricing_scheme: { fixed_price: { value: string; currency_code: string } }; frequency: { interval_unit: string } }[];
  /** The first payment's: a coupon's price is a cycle of its own, before the plan's (298). */
  const priceOf = (s: PaypalSub) => cyclesOf(s)[0]!;
  const view = (s: PaypalSub): Json => {
    const last = s.payments.at(-1);
    const cycles = cyclesOf(s);
    return {
      id: s.id,
      status: s.status,
      plan_id: s.body.plan_id,
      custom_id: s.body.custom_id,
      billing_info: {
        cycle_executions: cycles.map((c, i) => ({
          tenure_type: c.tenure_type,
          sequence: c.sequence,
          cycles_completed: c.tenure_type === "TRIAL" ? Math.min(1, s.payments.length) : Math.max(0, s.payments.length - i),
        })),
        ...(last ? { last_payment: { amount: { value: last.value, currency_code: "USD" }, time: last.at.toISOString() } } : {}),
        failed_payments_count: 0,
        ...(s.nextBilling ? { next_billing_time: s.nextBilling.toISOString() } : {}),
      },
    };
  };
  const api = (call: Call): Answer => {
    const { method, path } = call;
    if (path === "/v1/oauth2/token") return ok({ access_token: "A21-test-token", token_type: "Bearer", expires_in: 32400 });
    if (call.headers.authorization !== "Bearer A21-test-token") return { status: 401, json: { name: "AUTHENTICATION_FAILURE", message: "Authentication failed" } };
    if (method === "POST" && path === "/v1/catalogs/products") return ok({ id: `PROD-${++products}` }, 201);
    if (method === "POST" && path === "/v1/billing/plans") {
      plans.push(JSON.parse(call.body) as Json);
      return ok({ id: `P-${plans.length}` }, 201);
    }
    if (method === "POST" && path === "/v1/billing/subscriptions") {
      const id = `I-SUB${subscriptions.size + 1}`;
      subscriptions.set(id, { id, body: JSON.parse(call.body) as Json, status: "APPROVAL_PENDING", payments: [], nextBilling: null });
      return ok({ id, status: "APPROVAL_PENDING", links: [{ rel: "approve", href: `${base}/webapps/billing/subscriptions/${id}` }] }, 201);
    }
    if (method === "POST" && path === "/v1/notifications/verify-webhook-signature") {
      const check = JSON.parse(call.body) as { webhook_id?: string; transmission_sig?: string };
      return ok({ verification_status: check.webhook_id === webhookId && check.transmission_sig === "signed-by-paypal" ? "SUCCESS" : "FAILURE" });
    }
    const [, id, rest] = /^\/v1\/billing\/subscriptions\/([^/]+)(\/cancel|\/transactions)?$/.exec(path) ?? [];
    const subscription = id ? subscriptions.get(id) : undefined;
    if (!subscription) return missing;
    if (method === "GET" && !rest) return ok(view(subscription));
    if (method === "GET" && rest === "/transactions") {
      return ok({ transactions: subscription.payments.map((p) => ({ id: p.id, status: "COMPLETED", time: p.at.toISOString(), amount_with_breakdown: { gross_amount: { value: p.value, currency_code: "USD" } } })) });
    }
    if (method === "POST" && rest === "/cancel") {
      if (subscription.status !== "ACTIVE") return { status: 422, json: { name: "UNPROCESSABLE_ENTITY", details: [{ issue: "SUBSCRIPTION_STATUS_INVALID", description: "Invalid subscription status for cancel action." }] } };
      Object.assign(subscription, { status: "CANCELLED", nextBilling: null });
      return ok(null, 204);
    }
    return missing;
  };
  const served = await serve(port, api, (call) => {
    const [, id, done] = /^\/webapps\/billing\/subscriptions\/([^/]+)(\/done)?$/.exec(call.path) ?? [];
    const subscription = id ? subscriptions.get(id) : undefined;
    if (!subscription) return null;
    const price = priceOf(subscription);
    const later = cyclesOf(subscription).at(-1)!;
    const unit = price.frequency.interval_unit.toLowerCase();
    const said = later === price ? `Total ${price.pricing_scheme.fixed_price.value} each ${unit}` : `Total ${price.pricing_scheme.fixed_price.value} for the first ${unit}, then ${later.pricing_scheme.fixed_price.value} each ${unit}`;
    if (!done || call.method !== "POST") return { html: page("PayPal", said, `${call.path}/done`, "Agree and subscribe") };
    subscription.status = "ACTIVE";
    subscription.payments.push({ id: `SALE-${subscription.id}-1`, at: new Date(), value: price.pricing_scheme.fixed_price.value });
    subscription.nextBilling = monthsLater(new Date(), price.frequency.interval_unit === "YEAR" ? 12 : 1);
    const back = new URL((subscription.body.application_context as { return_url: string }).return_url);
    back.searchParams.set("subscription_id", subscription.id);
    back.searchParams.set("ba_token", "BA-1");
    return { redirect: back.toString() };
  });
  return { ...served, plans, subscriptions, last: () => [...subscriptions.values()].at(-1)! };
}
