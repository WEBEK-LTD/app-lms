import type { ReactNode } from "react";
import Link from "@/app/admin/link";
import { btn, formatDate } from "@/components/ui";
import { appLabel } from "@/lib/app/label";
import { isLifetimeEnd } from "@/lib/billing/periods";
import type { ClientRow } from "@/lib/data/store";
import type { Plan } from "@/lib/plans";

/** 317.13 A subscriber without a contract: who they are, their plans, and how it was paid as the team wrote it, to tell a customer from a test account. */
export function WaitingRow({ row, now, plans, children }: { row: ClientRow; now: Date; plans: Record<Plan, { name: string }>; children: ReactNode }) {
  const running = row.apps.flatMap(({ app, license }) =>
    license && license.expiresAt.getTime() > now.getTime() ? [`${app ? appLabel(app) : "First app"}: ${plans[license.plan].name}, ${isLifetimeEnd(license.expiresAt) ? "for life" : `until ${formatDate(license.expiresAt)}`}`] : [],
  );
  return (
    <li data-contract-waiting={row.client.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line-soft px-5 py-3 last:border-b-0">
      <span className="flex min-w-0 flex-[1_1_240px] flex-col gap-0.5">
        <Link href={`/admin/clients/${row.client.id}`} className="w-fit max-w-full text-[15px] font-bold break-words">
          {row.user.name}
        </Link>
        <span className="text-[13px] break-words text-muted">{row.user.email}</span>
        <span className="text-[13px] break-words text-muted">
          {running.join(" · ") || "No plan now"}
          {row.client.paymentNote ? ` · ${row.client.paymentNote.trim().split("\n").at(-1)!.slice(0, 160)}` : ""}
        </span>
      </span>
      {children}
    </li>
  );
}

/** "Not needed" beside someone who would get a contract, or the way back. */
export function NeededButton({ clientId, needed, name, action }: { clientId: string; needed: boolean; name: string; action: (formData: FormData) => Promise<void> }) {
  return (
    <form action={action}>
      <input type="hidden" name="clientId" value={clientId} />
      <input type="hidden" name="needed" value={needed ? "yes" : "no"} />
      <button type="submit" aria-label={`${name}: ${needed ? "they need one" : "not needed"}`} className={`${btn.pill} h-9 cursor-pointer`}>
        {needed ? "They need one" : "Not needed"}
      </button>
    </form>
  );
}
