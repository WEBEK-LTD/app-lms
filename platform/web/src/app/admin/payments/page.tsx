import { appLabel } from "@/lib/app/label";
import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { releasePayoutAction } from "@/app/actions/admin";
import { deletePaymentsAction, deleteSalesAction, restorePaymentsAction, restoreSalesAction } from "@/app/actions/admin-payments";
import { SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import { Notice, formatDateTime } from "@/components/ui";
import type { PayoutDetails } from "@/lib/catalog/marketplace";
import { ORDER_STATUS_LABELS, orderNumber, payoutDetails } from "@/lib/catalog/settings";
import { encryptionKey } from "@/lib/env";
import { PROVIDER_NAME } from "@/lib/payments/provider";
import { can } from "@/lib/admin/permissions";
import { requireAdmin } from "@/lib/auth/session";
import { formatCents } from "@/lib/catalog/money";
import { formatAmount } from "@/lib/billing/prices";
import { paymentWhat, receiptNumber } from "@/lib/billing/receipt";
import { getStore } from "@/lib/data";
import { planName } from "@/lib/plans";
import { getPlans } from "@/lib/settings/platform";
import { AdminTitle } from "@/app/admin/title";
import { EmptyRow, TabLinks } from "@/app/admin/kit";
import { PaymentState } from "./state";
import { EveryOne, TickAll, TickBar, TickRow } from "./tick";

export const metadata: Metadata = { title: "Payments" };
export const dynamic = "force-dynamic";

/** Rows of each list at first, added by "Show 100 more", and at most. */
const ROWS = 100;
const ROWS_MOST = 1000;

/** The number a finished action put in the address; null without one. */
function numberIn(value: string | string[] | undefined): number | null {
  return typeof value === "string" && /^\d{1,9}$/.test(value) ? Number(value) : null;
}

/**
 * Clients' card payments for their plans, newest first. 291.11 With
 * payments.manage, the ticked ones (or all) are deleted, and `show=deleted`
 * has them to bring back, one, the ticked or all (lib/billing/deleted-payments.ts).
 * `n`: how many rows are shown, 100 more each time.
 */
export default async function PaymentsPage({ searchParams }: PageProps<"/admin/payments">) {
  const { adminRole } = await requireAdmin();
  const query = await searchParams;
  const { done } = query;
  const deletedView = query.show === "deleted";
  const manage = can(adminRole, "payments.manage");
  const rows = Math.min(Math.max(numberIn(query.n) ?? 0, ROWS), ROWS_MOST);
  const store = await getStore();
  const now = new Date();
  const [payments, plans, sales, paymentCount, deletedPayments, saleCount, deletedSales] = await Promise.all([
    store.listPlanPayments({ ...(deletedView ? { deleted: "only" as const } : {}), limit: rows }),
    getPlans(store),
    store.listMarketplaceOrders(rows, { deleted: deletedView }),
    store.countPlanPayments(),
    store.countPlanPayments({ deleted: true }),
    store.countMarketplaceOrders(),
    store.countMarketplaceOrders({ deleted: true }),
  ]);
  const changed = doneNow({
    deleted: numberIn(query.deleted),
    restored: numberIn(query.restored),
    deletedSales: numberIn(query.deletedSales),
    restoredSales: numberIn(query.restoredSales),
    given: numberIn(query.given),
  });
  const shops = new Map<string, string>();
  // 37 Who the team transfers a share to (Kashier or Fawaterk), for those allowed to manage payments.
  const payees = new Map<string, PayoutDetails>();
  for (const appId of new Set(sales.map((o) => o.appId))) {
    const app = await store.getAppById(appId);
    shops.set(appId, app?.appName ?? "Deleted app");
    const payee = app && manage ? payoutDetails(app, encryptionKey()) : null;
    if (payee) payees.set(appId, payee);
  }
  const names = new Map<string, string>();
  for (const id of new Set(payments.map((p) => p.clientId))) {
    const client = await store.getClientById(id);
    const user = client ? await store.getUserById(client.userId) : null;
    names.set(id, user?.name ?? "Deleted client");
  }
  // 12: each payment pays one app's plan.
  const appNames = new Map<string, string>();
  for (const appId of new Set(payments.flatMap((p) => (p.appId ? [p.appId] : [])))) {
    appNames.set(appId, appLabel(await store.getAppById(appId)));
  }
  const paid = payments.filter((p) => p.status === "paid");
  // 11.6: the coupon each payment used (a deleted one's too, in its list).
  const coupons = new Map((await store.listCouponRedemptions({ deleted: "with" })).map((r) => [r.paymentId, r]));

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <AdminTitle>Payments</AdminTitle>
        <span className="text-[15px] text-muted">
          Plans paid by card into Yallapp&apos;s account (iyzico, Kashier, Fawaterk, Stripe or PayPal), each for one app. A paid one activates that app or extends its license at once.
        </span>
        {manage ? (
          <span className="text-[15px] text-muted">
            {deletedView
              ? "What our team deleted: no list, invoice or total counts these. One a client pays after all comes back by itself."
              : "Tick the ones to delete, like test payments. A payment and its invoice are one record, so both go. Nothing is refunded, the app keeps its plan, a renewal goes on, and a coupon used on it can be used again. Keep the ones clients really paid: the accounts need them."}
          </span>
        ) : null}
      </div>
      {changed ? (
        <Notice tone={changed.count ? "success" : "info"} icon={changed.count ? "check_circle" : "info"} role="status">
          {changed.text}
        </Notice>
      ) : null}
      {deletedView || deletedPayments + deletedSales > 0 || (manage && paymentCount > 0) ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {deletedView || deletedPayments + deletedSales > 0 ? (
            <TabLinks
              label="Show payments"
              items={[
                { href: "/admin/payments", label: "Payments", count: paymentCount + saleCount, current: !deletedView },
                { href: "/admin/payments?show=deleted", label: "Deleted", count: deletedPayments + deletedSales, current: deletedView },
              ]}
            />
          ) : null}
          {manage && !deletedView && paymentCount > 0 ? (
            <EveryOne
              action={deletePaymentsAction}
              doing="delete"
              ask={`Delete ${paymentCount === 1 ? "the one payment and its invoice" : `all ${paymentCount} payments and their invoices`}? The apps keep their plans, and you can bring them back from Deleted.`}
            >
              {paymentCount === 1 ? "Delete the payment" : `Delete all ${paymentCount} payments`}
            </EveryOne>
          ) : null}
          {manage && deletedView && deletedPayments > 1 ? (
            <EveryOne action={restorePaymentsAction} doing="restore" ask={`Bring all ${deletedPayments} deleted payments back, and their invoices?`}>
              Bring all {deletedPayments} payments back
            </EveryOne>
          ) : null}
        </div>
      ) : null}
      <div className="flex flex-col gap-3">
        <section aria-label="Card payments" className="relative overflow-x-auto rounded-2xl border border-line bg-white">
          {payments.length === 0 ? (
            <EmptyRow>{deletedView ? "No deleted payments." : "No payments yet. They need a price in Plans and Yallapp's payment account in Settings."}</EmptyRow>
          ) : (
            <table className="w-full min-w-[760px] border-collapse text-sm">
              <thead>
                <tr className="bg-sand text-left text-muted">
                  {manage ? (
                    <th scope="col" className="w-10 py-3 ps-4">
                      <TickAll form="tick-payments" label="Tick every payment shown" />
                    </th>
                  ) : null}
                  <th scope="col" className="px-4 py-3 font-semibold">Client</th>
                  <th scope="col" className="px-4 py-3 font-semibold">App</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Plan</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Amount</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Date</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Payment</th>
                  {deletedView ? <th scope="col" className="px-4 py-3 font-semibold">Deleted</th> : null}
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id} data-payment={p.id} className="border-t border-line-soft">
                    {manage ? (
                      <td className="py-3 ps-4">
                        <TickRow form="tick-payments" value={p.id} label={`Tick ${receiptNumber(p)} (${names.get(p.clientId)}, ${formatAmount(p.amountCents, p.currency)})`} />
                      </td>
                    ) : null}
                    <td className="px-4 py-3">
                      <Link href={`/admin/clients?client=${p.clientId}`}>{names.get(p.clientId)}</Link>
                    </td>
                    <td className="px-4 py-3">{p.appId ? appNames.get(p.appId) : <span className="text-muted">Before the first app</span>}</td>
                    <td className="px-4 py-3">
                      {paymentWhat(p, planName(p.plan, plans))}
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      {formatAmount(p.amountCents, p.currency)}
                      {/* 52 Charged in pounds; the client outside Egypt saw dollars. */}
                      {p.shownCents && p.shownCurrency ? (
                        <span className="block text-xs font-normal text-muted">Shown as {formatAmount(p.shownCents, p.shownCurrency)}</span>
                      ) : null}
                      {coupons.has(p.id) ? (
                        <span className="block text-xs font-normal text-muted">
                          Coupon {coupons.get(p.id)!.code}, {formatAmount(coupons.get(p.id)!.discountCents, p.currency)} off
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <PaymentState payment={p} now={now} give={manage} />
                    </td>
                    <td className="px-4 py-3">{formatDateTime(p.paidAt ?? p.createdAt)}</td>
                    <td className="px-4 py-3 text-[13px]">
                      {/* 95.2 A bank transfer the team recorded. */}
                      {p.method === "bank_transfer" ? (
                        <>
                          Bank transfer <span className="font-mono">{p.bankReference ?? "—"}</span>
                        </>
                      ) : (
                        <>
                          {PROVIDER_NAME[p.paymentProvider ?? "iyzico"]} <span className="font-mono">{p.paymentId ?? "—"}</span>
                        </>
                      )}
                      {/* 71 The receipt the client got, as a PDF. */}
                      {p.status === "paid" && !p.trialDays && !deletedView ? (
                        <a href={`/admin/payments/${p.id}/pdf`} download className="mt-1 flex items-center gap-1 font-semibold">
                          <Icon name="download" size={16} />
                          Receipt PDF
                        </a>
                      ) : null}
                    </td>
                    {deletedView ? (
                      <td className="px-4 py-3 text-[13px]">
                        {formatDateTime(p.deletedAt ?? null)}
                        <span className="block text-xs text-muted">{p.deletedBy}</span>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
        {!manage ? null : deletedView ? (
          <TickBar form="tick-payments" action={restorePaymentsAction} doing="restore" one="Bring this payment back, and its invoice?" many="Bring {n} payments back, and their invoices?" />
        ) : (
          <TickBar
            form="tick-payments"
            action={deletePaymentsAction}
            doing="delete"
            one="Delete this payment and its invoice? The app keeps its plan, and you can bring the payment back from Deleted."
            many="Delete {n} payments and their invoices? The apps keep their plans, and you can bring them back from Deleted."
          />
        )}
      </div>
      {rows < ROWS_MOST && Math.max(deletedView ? deletedPayments : paymentCount, deletedView ? deletedSales : saleCount) > rows ? (
        <Link href={`/admin/payments?${deletedView ? "show=deleted&" : ""}n=${rows + ROWS}`} scroll={false} className="self-start text-sm font-semibold">
          Show {ROWS} more
        </Link>
      ) : null}
      {paid.length && !deletedView ? (
        <p className="m-0 text-sm text-muted">
          {paid.length} paid in this list. Refunds are made in the provider&apos;s merchant panel; then shorten the client&apos;s plan on the Clients page.
        </p>
      ) : null}

      <div className="flex flex-wrap items-end justify-between gap-3 pt-4">
        <div className="flex flex-col gap-1.5">
          <h2 className="m-0 text-[22px] font-extrabold">Shop sales through Yallapp</h2>
          <span className="text-[15px] text-muted">
            Orders paid into Yallapp&apos;s account by shops without their own payment account. The payout is released when the shop completes
            the order, or here. With iyzico, iyzico then pays each shop its share; with Kashier or Fawaterk, transfer the share to the IBAN shown.
            {manage && !deletedView && sales.length ? " Deleting one takes it off this list and Yallapp's totals: the shop keeps its order, and its payout is still released when the shop completes it. A share you still owe a shop (Kashier or Fawaterk) stays yours to transfer: the IBAN is then in Deleted." : ""}
          </span>
        </div>
        {manage && !deletedView && saleCount > 0 ? (
          <EveryOne
            action={deleteSalesAction}
            doing="delete"
            ask={`Delete ${saleCount === 1 ? "the one shop sale" : `all ${saleCount} shop sales`} from this list and Yallapp's totals? The shops keep their orders, and you can bring them back from Deleted.`}
          >
            {saleCount === 1 ? "Delete the sale" : `Delete all ${saleCount} sales`}
          </EveryOne>
        ) : null}
        {manage && deletedView && deletedSales > 1 ? (
          <EveryOne action={restoreSalesAction} doing="restore" ask={`Bring all ${deletedSales} deleted shop sales back to the list and the totals?`}>
            Bring all {deletedSales} sales back
          </EveryOne>
        ) : null}
      </div>
      {done === "payout-released" ? (
        <Notice tone="success" icon="check_circle" role="status">
          Payout released. With iyzico, iyzico pays the shop its share; with Kashier or Fawaterk, transfer it to the shop&apos;s IBAN.
        </Notice>
      ) : null}
      {done === "payout-failed" ? (
        <Notice tone="danger" icon="error" role="alert">
          iyzico didn&apos;t release the payout. Check the order in the iyzico merchant panel.
        </Notice>
      ) : null}
      <div className="flex flex-col gap-3">
        <section aria-label="Shop sales" className="relative overflow-x-auto rounded-2xl border border-line bg-white">
          {sales.length === 0 ? (
            <EmptyRow>{deletedView ? "No deleted shop sales." : "No shop sales through Yallapp yet."}</EmptyRow>
          ) : (
            <table className="w-full min-w-[720px] border-collapse text-sm">
              <thead>
                <tr className="bg-sand text-left text-muted">
                  {manage ? (
                    <th scope="col" className="w-10 py-3 ps-4">
                      <TickAll form="tick-sales" label="Tick every shop sale shown" />
                    </th>
                  ) : null}
                  <th scope="col" className="px-4 py-3 font-semibold">Shop</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Order</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Total</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Commission</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Shop&apos;s share</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Payout</th>
                  {deletedView ? <th scope="col" className="px-4 py-3 font-semibold">Deleted</th> : null}
                </tr>
              </thead>
              <tbody>
                {sales.map((o) => (
                  <tr key={o.id} data-sale={o.id} className="border-t border-line-soft">
                    {manage ? (
                      <td className="py-3 ps-4">
                        <TickRow form="tick-sales" value={o.id} label={`Tick order ${orderNumber(o)} (${shops.get(o.appId)}, ${formatCents(o.totalCents, o.currency)})`} />
                      </td>
                    ) : null}
                    <td className="px-4 py-3">
                      {shops.get(o.appId)}
                      {/* 37 Kashier or Fawaterk: the team transfers the share, to this payee. */}
                      {o.paymentProvider && o.paymentProvider !== "iyzico" ? (
                        <span className="block text-xs text-muted">
                          {PROVIDER_NAME[o.paymentProvider]}
                          {payees.get(o.appId) ? ` · ${payees.get(o.appId)!.name}, IBAN ${payees.get(o.appId)!.iban}` : ""}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      {orderNumber(o)} · {formatDateTime(o.paidAt)}
                      {/* 71 The customer's receipt, as a PDF. */}
                      <a href={`/admin/payments/orders/${o.appId}/${o.id}/pdf`} download className="mt-1 flex items-center gap-1 text-[13px] font-semibold">
                        <Icon name="download" size={16} />
                        Receipt PDF
                      </a>
                    </td>
                    <td className="px-4 py-3">{formatCents(o.totalCents, o.currency)}</td>
                    <td className="px-4 py-3 font-semibold">{formatCents(o.commissionCents ?? 0, o.currency)}</td>
                    <td className="px-4 py-3">{formatCents(o.totalCents - (o.commissionCents ?? 0), o.currency)}</td>
                    <td className="px-4 py-3">{ORDER_STATUS_LABELS[o.status]}</td>
                    <td className="px-4 py-3">
                      {o.payoutApprovedAt ? (
                        <span>Released {formatDateTime(o.payoutApprovedAt)}</span>
                      ) : (o.status === "processing" || o.status === "completed") && manage && !deletedView ? (
                        <form action={releasePayoutAction}>
                          <input type="hidden" name="appId" value={o.appId} />
                          <input type="hidden" name="orderId" value={o.id} />
                          <SubmitButton variant="secondary" className="h-8 px-3 text-[13px]">
                            Release payout
                          </SubmitButton>
                        </form>
                      ) : (
                        <span className="text-muted">Not released</span>
                      )}
                    </td>
                    {deletedView ? <td className="px-4 py-3 text-[13px]">{formatDateTime(o.saleDeletedAt ?? null)}</td> : null}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
        {!manage ? null : deletedView ? (
          <TickBar form="tick-sales" action={restoreSalesAction} doing="restore" one="Bring this shop sale back to the list and the totals?" many="Bring {n} shop sales back to the list and the totals?" />
        ) : (
          <TickBar
            form="tick-sales"
            action={deleteSalesAction}
            doing="delete"
            one="Delete this shop sale from the list and Yallapp's totals? The shop keeps its order, and you can bring the sale back from Deleted."
            many="Delete {n} shop sales from the list and Yallapp's totals? The shops keep their orders, and you can bring them back from Deleted."
          />
        )}
      </div>
    </>
  );
}

/** What the action just did, said on top. */
function doneNow(n: { deleted: number | null; restored: number | null; deletedSales: number | null; restoredSales: number | null; given: number | null }): { count: number; text: string } | null {
  const nothing = { count: 0, text: "Nothing changed: no row was ticked, or they had changed already." };
  // 291.12
  if (n.given !== null) {
    return n.given
      ? { count: 1, text: "Marked as given by hand: it isn't given on its own any more." }
      : { count: 0, text: "Nothing changed: it was given already, or it's being given at this moment. Look again in 5 minutes." };
  }
  if (n.deleted !== null) return n.deleted ? { count: n.deleted, text: n.deleted === 1 ? "1 payment deleted, and its invoice. The app keeps its plan." : `${n.deleted} payments deleted, and their invoices. The apps keep their plans.` } : nothing;
  if (n.restored !== null) return n.restored ? { count: n.restored, text: n.restored === 1 ? "1 payment is back, and its invoice." : `${n.restored} payments are back, and their invoices.` } : nothing;
  if (n.deletedSales !== null) return n.deletedSales ? { count: n.deletedSales, text: n.deletedSales === 1 ? "1 shop sale deleted from the list and the totals. The shop keeps its order." : `${n.deletedSales} shop sales deleted from the list and the totals. The shops keep their orders.` } : nothing;
  if (n.restoredSales !== null) return n.restoredSales ? { count: n.restoredSales, text: n.restoredSales === 1 ? "1 shop sale is back." : `${n.restoredSales} shop sales are back.` } : nothing;
  return null;
}
