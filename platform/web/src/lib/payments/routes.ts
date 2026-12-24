import type { PaymentProviderId } from "../data/types";
import { appUrl } from "../env";

/**
 * 37 What a payment pays: a plan, a shop's order (products, courses, memberships, tickets, a restaurant's order), a donation, 106.2 a Studio Market template, or 233 a Yallapp Community course;
 * 92.6 or a client's plan paid to its agency, on the agency's own gateway.
 */
export type PaymentKind = "plan" | "order" | "donation" | "template" | "course" | "agency";

export const PAYMENT_KINDS: PaymentKind[] = ["plan", "order", "donation", "template", "course", "agency"];

/** iyzico's callbacks, as before Phase 37 (they post the token back). */
const IYZICO_PATHS: Record<PaymentKind, string> = { plan: "/api/pay/plan", order: "/api/pay/iyzico", donation: "/api/pay/donation", template: "/api/pay/template", course: "/api/pay/course", agency: "/api/pay/agency" };

/**
 * 37 Where the provider sends the customer back, and where it posts its
 * webhook: iyzico posts its token to the callback; Kashier and Fawaterk
 * send the customer back (GET) and post their webhook (POST) to
 * /api/pay/<provider>/<kind>/<token>. The token is the payment link's own.
 * 96.1 Stripe and PayPal only send the customer back there (GET): they take
 * no webhook address per payment. 291.12 Yallapp's own accounts have one
 * webhook each for all their payments (lib/billing/subscriptions.ts), and a
 * shop's Stripe may have its own; every payment whose customer doesn't come
 * back is also asked about by the pending-payments check (pending.ts).
 */
export function callbackUrls(base: string, kind: PaymentKind, provider: PaymentProviderId, token: string): { returnUrl: string; webhookUrl: string | null } {
  const t = encodeURIComponent(token);
  if (provider === "iyzico") return { returnUrl: `${base}${IYZICO_PATHS[kind]}/${t}`, webhookUrl: null };
  const url = `${base}/api/pay/${provider}/${kind}/${t}`;
  // 96.1 Stripe and PayPal send the customer back; their payments are read back then (no webhook here).
  return { returnUrl: url, webhookUrl: provider === "stripe" || provider === "paypal" ? null : url };
}

/** Where the buyer goes after the gateway: a path on this site, or 233 the Community's own site (a full address). */
export function settledLocation(path: string): string {
  return /^https:\/\//.test(path) ? path : `${appUrl()}${path}`;
}
