import { clientFor } from "@/lib/auth/session";
import { finishCardChange } from "@/lib/billing/change-card";
import { subscriptionDeps } from "@/lib/billing/subscription-env";
import { getStore } from "@/lib/data";
import { appUrl } from "@/lib/env";
import { PaymentError } from "@/lib/payments/errors";
import { licensePath } from "@/lib/studio/section";

/**
 * 291.12 Stripe sends the client back here after they gave another card for
 * a renewal (lib/billing/change-card.ts): the session its address names is
 * read back from Stripe and the subscription uses the new card. Someone who
 * isn't signed in any more signs in first; Stripe's webhook changes the card
 * either way.
 */
export async function GET(request: Request): Promise<Response> {
  const to = (path: string) => new Response(null, { status: 303, headers: { location: `${appUrl()}${path}`, "cache-control": "no-store" } });
  const context = await clientFor("billing");
  if (!context) return to("/sign-in");
  const sessionId = new URL(request.url).searchParams.get("session_id") ?? "";
  let changed = false;
  if (/^cs_[A-Za-z0-9_]{5,250}$/.test(sessionId)) {
    try {
      const deps = await subscriptionDeps(await getStore(), { provider: "stripe" });
      changed = Boolean(deps) && (await finishCardChange(deps!, sessionId)) === "changed";
    } catch (e) {
      if (!(e instanceof PaymentError)) throw e;
    }
  }
  return to(licensePath(context.app, `?renewal=${changed ? "card" : "failed"}#renewals`));
}
