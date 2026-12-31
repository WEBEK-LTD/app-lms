import { paymentGivenAction } from "@/app/actions/admin-payments";
import { Badge } from "@/components/ui";
import type { PlanPayment } from "@/lib/data/types";
import { deliveryNote, NOT_DELIVERED, PAYMENT_STATUS, PAYMENT_TONE } from "./labels";
import { AskedAction } from "./tick";

/**
 * A payment's state in the admin's lists. 291.12 One that is paid and not
 * delivered yet says so, with what happens next, and `give` (for those who
 * manage payments) lets our team say it gave it itself. 320 A free trial says
 * "Trial", not "Paid".
 */
export function PaymentState({ payment, now, give = false }: { payment: Pick<PlanPayment, "id" | "status" | "paidAt" | "undeliveredSince" | "trialDays">; now: Date; give?: boolean }) {
  const note = deliveryNote(payment, now);
  // 320 A free trial that started: nothing was paid.
  if (!note && payment.trialDays && payment.status === "paid") return <Badge tone="info">Trial</Badge>;
  if (!note) return <Badge tone={PAYMENT_TONE[payment.status]}>{PAYMENT_STATUS[payment.status]}</Badge>;
  return (
    <div className="inline-flex flex-col items-start gap-1">
      <Badge tone="danger">{NOT_DELIVERED}</Badge>
      <span className="text-xs text-muted">{note}</span>
      {give ? (
        <AskedAction
          action={paymentGivenAction}
          id={payment.id}
          doing="give"
          ask="Did you give the client what this payment paid for yourself, on their page? It won't be given on its own any more, so they don't get it twice."
        />
      ) : null}
    </div>
  );
}
