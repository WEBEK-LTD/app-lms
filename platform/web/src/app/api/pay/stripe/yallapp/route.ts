import { handleYallappStripeWebhook } from "@/lib/billing/subscriptions";
import { yallappWebhookDeps } from "@/lib/billing/subscription-env";
import { STRIPE_WEBHOOK_MAX_BYTES } from "@/lib/payments/webhooks";

/**
 * 291.4 The webhook endpoint of Yallapp's own Stripe account (added in
 * Stripe › Developers › Webhooks as an event destination: Your account, the
 * events in lib/payments/stripe-subscriptions.ts YALLAPP_STRIPE_EVENTS, 291.15
 * and the payload style Snapshot; a Thin event is refused with that reason,
 * since it doesn't hold the payment): POST only, the raw body checked against its Stripe-Signature with the signing secret the
 * team saved in Admin › Settings › Payments. Nothing in the event is trusted:
 * the session, invoice or subscription it names is read back from Stripe.
 */
export async function POST(request: Request): Promise<Response> {
  const headers = { "cache-control": "no-store" };
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > STRIPE_WEBHOOK_MAX_BYTES) return Response.json({ error: "too_large" }, { status: 413, headers });
  const body = new Uint8Array(await request.arrayBuffer().catch(() => new ArrayBuffer(0)));
  if (body.byteLength === 0) return Response.json({ error: "invalid_body" }, { status: 400, headers });
  if (body.byteLength > STRIPE_WEBHOOK_MAX_BYTES) return Response.json({ error: "too_large" }, { status: 413, headers });
  const answer = await handleYallappStripeWebhook(await yallappWebhookDeps(), body, request.headers.get("stripe-signature"));
  return Response.json(answer.body, { status: answer.status, headers });
}
