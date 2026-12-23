import { handleYallappPaypalWebhook } from "@/lib/billing/subscriptions";
import { yallappWebhookDeps } from "@/lib/billing/subscription-env";
import { ipFromHeaders } from "@/lib/http";
import { paypalWebhookHeaders } from "@/lib/payments/paypal-subscriptions";
import { hitRateLimit, RATE_LIMITS } from "@/lib/rate-limit";

/** PayPal's events are a few kilobytes. */
const MAX_BYTES = 256 * 1024;

/**
 * 291.5 The webhook of Yallapp's own PayPal app (added on the app's page in
 * PayPal's developer dashboard with the events in
 * lib/payments/paypal-subscriptions.ts YALLAPP_PAYPAL_EVENTS): POST only,
 * verified by PayPal itself with the webhook's ID the team saved, then the
 * subscription it names read back from PayPal. 291.12 Verifying is a call to
 * PayPal, so one address can only send so many.
 */
export async function POST(request: Request): Promise<Response> {
  const headers = { "cache-control": "no-store" };
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BYTES) return Response.json({ error: "too_large" }, { status: 413, headers });
  const body = await request.text().catch(() => "");
  if (!body) return Response.json({ error: "invalid_body" }, { status: 400, headers });
  if (body.length > MAX_BYTES) return Response.json({ error: "too_large" }, { status: 413, headers });
  const deps = await yallappWebhookDeps();
  const hit = await hitRateLimit(deps.store, RATE_LIMITS.paypalWebhook, ipFromHeaders(request.headers), deps.now);
  if (!hit.allowed) return Response.json({ error: "too_many" }, { status: 429, headers: { ...headers, "retry-after": String(hit.retryAfter) } });
  const answer = await handleYallappPaypalWebhook(deps, body, paypalWebhookHeaders(request.headers));
  return Response.json(answer.body, { status: answer.status, headers });
}
