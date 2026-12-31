import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { Icon } from "@/components/icon";
import { ReadOnly } from "@/components/read-only";
import { Badge, Notice, formatDate, formatDateTime } from "@/components/ui";
import { can } from "@/lib/admin/permissions";
import { appLabel } from "@/lib/app/label";
import { requireAdmin } from "@/lib/auth/session";
import { formatAmount } from "@/lib/billing/prices";
import { paidWith, paymentWhat, receiptNumber } from "@/lib/billing/receipt";
import { BILLING_CURRENCIES, centsToDecimal } from "@/lib/catalog/money";
import { getStore } from "@/lib/data";
import type { PlanPayment } from "@/lib/data/types";
import { planName, planPriceOf, plansInList } from "@/lib/plans";
import { getPlans, platformSetting } from "@/lib/settings/platform";
import { BankTransferForm } from "./bank-transfer-form";
import { deliveryNote, SUBSCRIPTION_TONE, subscriptionState } from "../payments/labels";
import { PaymentState } from "../payments/state";
import { EveryOne, TickAll, TickBar, TickRow } from "../payments/tick";
import { deletePaymentsAction } from "@/app/actions/admin-payments";
import { AdminTitle } from "@/app/admin/title";
import { EmptyRow, tabClass, tabsBox } from "@/app/admin/kit";

export const metadata: Metadata = { title: "Invoices" };
export const dynamic = "force-dynamic";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "card", label: "Card" },
  { id: "bank", label: "Bank transfer" },
  { id: "coupon", label: "Coupon" },
  // 291.6 Charged on their own by a Stripe or PayPal subscription.
  { id: "renewal", label: "Renewed on its own" },
] as const;
type Filter = (typeof FILTERS)[number]["id"];

function shows(p: PlanPayment, filter: Filter): boolean {
  if (filter === "all") return true;
  if (filter === "renewal") return Boolean(p.renewalOf);
  return methodOf(p) === filter;
}

function methodOf(p: PlanPayment): Exclude<Filter, "all" | "renewal"> {
  if (p.method === "bank_transfer") return "bank";
  return p.amountCents === 0 ? "coupon" : "card";
}

/**
 * 95.2 Every invoice of Yallapp's plans and storage packs (paid by card,
 * covered by a coupon, or a bank transfer the team recorded), with the PDF
 * the client got; and a new invoice for a client who paid by bank transfer.
 * 291.11 With payments.manage, the ticked ones (or all) are deleted: an
 * invoice is its payment, brought back from Payments › Deleted.
 */
export default async function InvoicesPage({ searchParams }: PageProps<"/admin/invoices">) {
  const { adminRole } = await requireAdmin();
  const query = await searchParams;
  const filter: Filter = FILTERS.some((f) => f.id === query.method) ? (query.method as Filter) : "all";
  const email = typeof query.client === "string" ? query.client.trim().toLowerCase() : "";
  const recordedId = typeof query.recorded === "string" ? query.recorded : "";
  const manage = can(adminRole, "payments.manage");
  const store = await getStore();
  const now = new Date();
  const plans = await getPlans(store);
  const [all, count, deletedCount] = await Promise.all([
    // 320 A free trial paid nothing: it has no invoice.
    store.listPlanPayments({ status: "paid", trial: false, limit: 500 }),
    store.countPlanPayments({ status: "paid", trial: false }),
    store.countPlanPayments({ status: "paid", trial: false, deleted: true }),
  ]);
  const deletedNow = typeof query.deleted === "string" && /^\d{1,9}$/.test(query.deleted) ? Number(query.deleted) : null;
  const invoices = all.filter((p) => shows(p, filter));
  // 291.6 The subscription each invoice started or renewed, with its state now.
  const subscriptions = new Map((await store.listYallappSubscriptions({ limit: 500 })).map((s) => [s.firstPaymentId, s]));

  // Who each invoice is for.
  const clients = new Map<string, { name: string; email: string }>();
  const apps = new Map<string, string>();
  for (const p of invoices) {
    if (!clients.has(p.clientId)) {
      const client = await store.getClientById(p.clientId);
      const user = client ? await store.getUserById(client.userId) : null;
      clients.set(p.clientId, { name: user?.name ?? "Deleted client", email: user?.email ?? "" });
    }
    if (p.appId && !apps.has(p.appId)) {
      const app = await store.getAppById(p.appId);
      apps.set(p.appId, app ? appLabel(app) : "Deleted app");
    }
  }

  // The invoice just recorded.
  const recorded = recordedId ? all.find((p) => p.id === recordedId && p.method === "bank_transfer") : undefined;
  const recordedLicense = recorded ? await store.getLicenseForApp(recorded.clientId, recorded.appId ?? null) : null;

  // A new bank-transfer invoice: the client, found by their email.
  const found = email ? await store.getUserByEmail(email) : null;
  const client = found ? await store.getClientByUserId(found.id) : null;
  const clientApps = client ? await store.listAppsByClient(client.id) : [];
  const firstLicense = client ? await store.getLicenseForApp(client.id, clientApps[0]?.id ?? null) : null;
  const defaultPlan = firstLicense?.plan ?? "growth";
  const defaultPrice = planPriceOf(plans[defaultPlan]);

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <AdminTitle>Invoices</AdminTitle>
        <span className="text-[15px] text-muted">
          Every invoice of Yallapp&apos;s plans and storage packs: paid by card, covered by a coupon, or a bank transfer the team recorded. Renewals a Stripe or PayPal subscription charged on its own show its state. Each is the PDF the client got by email and finds on their Plan page.
        </span>
      </div>

      {recorded ? (
        <Notice tone={recorded.undeliveredSince ? "warn" : "success"} icon={recorded.undeliveredSince ? "warning" : "check_circle"} role="status">
          Invoice {receiptNumber(recorded)} recorded: {formatAmount(recorded.amountCents, recorded.currency)} for {recorded.appId ? (apps.get(recorded.appId) ?? "the app") : "the account's first app"}.{" "}
          {recorded.undeliveredSince
            ? "Its plan couldn't be given just now: it's tried again on its own every few minutes, and the client gets the invoice by email then. Don't record it again. "
            : `${recordedLicense?.expiresAt ? `It's on ${planName(recordedLicense.plan, plans)} until ${formatDate(recordedLicense.expiresAt)}. ` : ""}The client got the invoice by email. `}
          <a href={`/admin/payments/${recorded.id}/pdf`} download>
            Download the PDF
          </a>
        </Notice>
      ) : null}

      {deletedNow !== null ? (
        <Notice tone={deletedNow ? "success" : "info"} icon={deletedNow ? "check_circle" : "info"} role="status">
          {deletedNow === 0
            ? "Nothing changed: no invoice was ticked, or they had changed already."
            : deletedNow === 1
              ? "1 invoice deleted, and its payment. The app keeps its plan."
              : `${deletedNow} invoices deleted, and their payments. The apps keep their plans.`}{" "}
          {deletedNow ? <Link href="/admin/payments?show=deleted">See what was deleted</Link> : null}
        </Notice>
      ) : null}

      <section aria-labelledby="h-bank" className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-1">
          <h2 id="h-bank" className="m-0 text-[19px] font-bold">
            New invoice for a bank transfer
          </h2>
          <p className="m-0 text-[15px] leading-relaxed text-ink-4">
            For a client who paid into Yallapp&apos;s bank account. Record it once the money has arrived: the invoice is made as paid.
          </p>
        </div>
        <ReadOnly when={!manage} what="record payments">
          <form method="get" className="flex flex-wrap items-end gap-2.5">
            <div className="flex min-w-[260px] flex-1 flex-col gap-1.5">
              <label htmlFor="f-client" className="text-sm font-semibold">
                Client&apos;s email
              </label>
              <input id="f-client" name="client" type="email" className="input input-sm" defaultValue={email} required />
            </div>
            <button type="submit" className="inline-flex h-10 cursor-pointer items-center rounded-[10px] border border-line-strong bg-white px-4 text-sm font-semibold text-midnight hover:border-midnight">
              Find the client
            </button>
          </form>
          {email && !client ? <p className="m-0 text-sm text-ember">No client signed up with {email}.</p> : null}
          {client ? (
            <div className="flex flex-col gap-3 border-t border-line-soft pt-4">
              <p className="m-0 text-sm">
                <Link href={`/admin/clients/${client.id}`} className="font-semibold">
                  {found?.name}
                </Link>{" "}
                <span className="text-muted">({found?.email})</span>
              </p>
              <BankTransferForm
                clientId={client.id}
                // Before the first app, the transfer pays for the app they make first (as a card payment would).
                apps={clientApps.length ? clientApps.map((a) => ({ id: a.id, label: appLabel(a) })) : [{ id: "", label: "Their first app (not made yet)" }]}
                plans={plansInList((await platformSetting(store, "plans"))?.value).map((id) => ({ id, name: plans[id].name }))}
                currencies={BILLING_CURRENCIES}
                defaults={{
                  appId: clientApps[0]?.id ?? "",
                  plan: defaultPlan,
                  months: String(plans[defaultPlan].billingMonths),
                  amount: defaultPrice ? centsToDecimal(defaultPrice.egpCents) : "",
                  currency: "EGP",
                }}
              />
            </div>
          ) : null}
        </ReadOnly>
      </section>

      <section aria-labelledby="h-invoices" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="h-invoices" className="m-0 text-[19px] font-bold">
            All invoices
          </h2>
          <nav aria-label="Show invoices" className={tabsBox}>
            {FILTERS.map((f) => (
              <Link
                key={f.id}
                href={f.id === "all" ? "/admin/invoices" : `/admin/invoices?method=${f.id}`}
                aria-current={filter === f.id ? "page" : undefined}
                className={tabClass(filter === f.id)}
              >
                {f.label}
              </Link>
            ))}
          </nav>
        </div>
        {manage && (count > 0 || deletedCount > 0) ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="m-0 max-w-[760px] flex-[1_1_320px] text-sm text-muted">
              Tick the ones to delete, like test invoices. An invoice and its payment are one record, so both go. Nothing is refunded, the app keeps its plan and a renewal goes on. Keep the ones clients really paid: the accounts need them.
              {deletedCount ? (
                <>
                  {" "}
                  <Link href="/admin/payments?show=deleted" className="font-semibold">
                    Deleted ({deletedCount})
                  </Link>
                </>
              ) : null}
            </p>
            {filter === "all" && count > 0 ? (
              <EveryOne
                doing="delete"
                action={deletePaymentsAction}
                from="invoices"
                ask={`Delete ${count === 1 ? "the one invoice and its payment" : `all ${count} invoices and their payments`}? The apps keep their plans, and you can bring them back from Payments, under Deleted.`}
              >
                {count === 1 ? "Delete the invoice" : `Delete all ${count} invoices`}
              </EveryOne>
            ) : null}
          </div>
        ) : null}
        <div className="relative overflow-x-auto rounded-2xl border border-line bg-white">
          {invoices.length === 0 ? (
            <EmptyRow>No invoices{filter === "all" ? "" : " of this kind"} yet.</EmptyRow>
          ) : (
            <table className="w-full min-w-[860px] border-collapse text-sm">
              <thead>
                <tr className="bg-sand text-left text-muted">
                  {manage ? (
                    <th scope="col" className="w-10 py-3 ps-4">
                      <TickAll form="tick-invoices" label="Tick every invoice shown" />
                    </th>
                  ) : null}
                  <th scope="col" className="px-4 py-3 font-semibold">Invoice</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Date</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Client</th>
                  <th scope="col" className="px-4 py-3 font-semibold">App</th>
                  <th scope="col" className="px-4 py-3 font-semibold">For</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Amount</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Paid with</th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    <span className="sr-only">PDF</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((p) => (
                  <tr key={p.id} data-invoice={methodOf(p)} className="border-t border-line-soft">
                    {manage ? (
                      <td className="py-3 ps-4">
                        <TickRow form="tick-invoices" value={p.id} label={`Tick ${receiptNumber(p)} (${clients.get(p.clientId)?.name}, ${formatAmount(p.amountCents, p.currency)})`} />
                      </td>
                    ) : null}
                    <td className="px-4 py-3 font-mono">{receiptNumber(p)}</td>
                    <td className="px-4 py-3">{formatDateTime(p.paidAt ?? p.createdAt)}</td>
                    <td className="px-4 py-3">
                      <Link href={`/admin/clients/${p.clientId}`}>{clients.get(p.clientId)?.name}</Link>
                    </td>
                    <td className="px-4 py-3">{p.appId ? apps.get(p.appId) : <span className="text-muted">Before the first app</span>}</td>
                    <td className="px-4 py-3">
                      {paymentWhat(p, planName(p.plan, plans))}
                      {/* 291.12 Every invoice here is paid: one that isn't delivered yet says so. */}
                      {deliveryNote(p, now) ? (
                        <span className="mt-1 block">
                          <PaymentState payment={p} now={now} />
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 font-semibold">{formatAmount(p.amountCents, p.currency)}</td>
                    <td className="px-4 py-3 text-[13px]">
                      {paidWith(p)}
                      {p.recordedBy ? <span className="block text-xs text-muted">Recorded by {p.recordedBy}</span> : null}
                      {(() => {
                        const sub = subscriptions.get(p.renewalOf ?? p.id);
                        if (!sub) return null;
                        return (
                          <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted">
                            {p.renewalOf ? "Renewed on its own · " : "Started renewals · "}
                            <Badge tone={SUBSCRIPTION_TONE[subscriptionState(sub)]}>{subscriptionState(sub)}</Badge>
                          </span>
                        );
                      })()}
                    </td>
                    <td className="px-4 py-3">
                      <a href={`/admin/payments/${p.id}/pdf`} download className="flex items-center gap-1 font-semibold whitespace-nowrap">
                        <Icon name="download" size={16} />
                        PDF
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        {manage ? (
          <TickBar
            form="tick-invoices"
            action={deletePaymentsAction}
            from="invoices"
            doing="delete"
            one="Delete this invoice and its payment? The app keeps its plan, and you can bring it back from Payments, under Deleted."
            many="Delete {n} invoices and their payments? The apps keep their plans, and you can bring them back from Payments, under Deleted."
          />
        ) : null}
      </section>
    </>
  );
}
