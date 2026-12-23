import { renewalStoppedAction, stopRenewalAction } from "@/app/actions/admin-payments";
import { Badge, formatDateTime, Notice } from "@/components/ui";
import { formatAmount } from "@/lib/billing/prices";
import { stillRenews } from "@/lib/billing/subscriptions";
import type { YallappSubscription } from "@/lib/data/types";
import { PROVIDER_NAME } from "@/lib/payments/provider";
import { planName, type Plan, type PlanInfo } from "@/lib/plans";
import { RENEWAL_ANSWERS, renewalAnswer, SUBSCRIPTION_TONE, subscriptionState } from "../../payments/labels";
import { AskedAction } from "../../payments/tick";
import { Card } from "./shared";

const NOTICE_ICON = { success: "check_circle", warn: "warning", danger: "error" } as const;

/**
 * 291.6 What renews the client's plans and add-ons on its own (Stripe or
 * PayPal): its state, the next charge, the last failure. 291.12 `canStop`:
 * our team stops one here, and closes one it stopped at the gateway itself.
 * `done` is what the last of the two did, to the renewal `of`.
 */
export function ClientRenewals({
  list,
  plans,
  appNames,
  canStop,
  done,
  of,
}: {
  list: YallappSubscription[];
  plans: Record<Plan, PlanInfo>;
  /** The client's apps: one is named only when there are several. */
  appNames: Map<string, string>;
  canStop: boolean;
  done?: unknown;
  of?: unknown;
}) {
  const about = list.find((s) => s.id === of);
  const answer = RENEWAL_ANSWERS.find((a) => a === done);
  const told = about && answer ? renewalAnswer(answer, about) : null;
  return (
    <Card id="h-subscriptions" title="Renewals">
      {told ? (
        <Notice tone={told.tone} icon={NOTICE_ICON[told.tone]} role={told.tone === "success" ? "status" : "alert"}>
          {told.text}
        </Notice>
      ) : null}
      {list.length === 0 ? (
        <p className="m-0 text-sm text-muted">Nothing renews on its own. Plans and add-ons paid by card through Stripe or PayPal for a month or a year renew until the client stops them.</p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-[13px]">
          {list.map((s) => {
            const gateway = PROVIDER_NAME[s.provider];
            const renews = stillRenews(s);
            const asked = renews ? s.stopAskedAt : null;
            return (
              <li key={s.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <Badge tone={SUBSCRIPTION_TONE[subscriptionState(s)]}>{subscriptionState(s)}</Badge>
                {s.sandbox ? <Badge tone="neutral">Test keys</Badge> : null}
                <span>
                  {s.purpose === "addon" ? "Add-on" : planName(s.plan, plans)} · {formatAmount(s.amountCents, s.currency)} every {s.months === 1 ? "month" : s.months === 12 ? "year" : `${s.months} months`} · {gateway}{" "}
                  <code className="text-xs">{s.providerRef}</code>
                  {s.currentPeriodEnd ? ` · ${s.status === "canceled" || s.cancelAtPeriodEnd ? "Ends" : "Renews"} ${formatDateTime(s.currentPeriodEnd)}` : ""}
                  {appNames.size > 1 ? ` · ${(s.appId ? appNames.get(s.appId) : null) ?? "Deleted app"}` : ""}
                  {s.failedAt ? ` · Last renewal failed ${formatDateTime(s.failedAt)}` : ""}
                  {asked ? ` · ${gateway} didn't stop it yet: last asked ${formatDateTime(asked)}, and asked again on its own` : ""}
                </span>
                {canStop && renews ? (
                  <AskedAction
                    action={stopRenewalAction}
                    id={s.id}
                    doing="stop"
                    ask={
                      s.sandbox
                        ? `Stop ${s.providerRef} from renewing? It was started with test keys, so nobody is charged by it.`
                        : `Stop ${s.providerRef} from renewing? ${gateway} won't charge the client again, and what they paid for runs to its end. It can't be turned back on: to go on, the client pays again themselves.`
                    }
                  />
                ) : null}
                {canStop && asked ? (
                  <AskedAction
                    action={renewalStoppedAction}
                    id={s.id}
                    doing="stopped"
                    ask={`Did you stop ${s.providerRef} in ${gateway}'s own dashboard? ${gateway} is asked once more. If the keys saved now don't know it, it's closed here on your word and not asked about again.`}
                  />
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
