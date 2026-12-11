export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import { ItemList, ItemRow } from "@/components/page-kit";
import { btn, EmptyState, PageHeader, Section } from "@/components/ui";
import type { DashKey } from "@/i18n/dashboard";
import { requireClient } from "@/lib/auth/session";
import { formatCents } from "@/lib/catalog/money";
import { dashboardText } from "@/lib/dashboard-lang";
import { getStore } from "@/lib/data";
import type { ShowroomRentalStatus } from "@/lib/data/types";
import { appPlan } from "@/lib/entitlements";
import { carName, Filters, isShowroom, NotShowroom, Pager, PaymentBadge, PaymentsNotice, RentalStatusBadge, SecurityBadge, ShowroomPlanNotice } from "../parts";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("showroom.rentals") };
}

const PER_PAGE = 30;
const FILTERS: { id: string; key: DashKey; statuses?: ShowroomRentalStatus[] }[] = [
  { id: "all", key: "showroom.filterAll" },
  { id: "confirmed", key: "showroom.filterConfirmed", statuses: ["confirmed"] },
  { id: "awaiting", key: "showroom.filterAwaiting", statuses: ["awaiting_payment"] },
  { id: "out", key: "showroom.filterOut", statuses: ["picked_up"] },
  { id: "returned", key: "showroom.filterReturned", statuses: ["returned"] },
  { id: "cancelled", key: "showroom.filterCancelled", statuses: ["cancelled"] },
  { id: "refunds", key: "showroom.filterRefunds" },
];

/** 260 Every rental booked in the app, newest first. */
export default async function ShowroomRentalsPage({ searchParams }: { searchParams: Promise<{ filter?: string; q?: string; page?: string }> }) {
  const { app, license } = await requireClient("orders");
  const { t, date, lang } = await dashboardText();
  if (!isShowroom(app)) return <NotShowroom title={t("showroom.rentals")} t={t} />;
  const query = await searchParams;
  const store = await getStore();
  const filter = FILTERS.find((f) => f.id === query.filter) ?? FILTERS[0]!;
  const page = Math.max(1, Number(query.page) || 1);
  const search = (query.q ?? "").trim().slice(0, 80);
  const refunds = filter.id === "refunds";
  const [found, plan] = await Promise.all([
    store.listShowroomRentals({ appId: app.id, ...(filter.statuses ? { statuses: filter.statuses } : {}), ...(search ? { search } : {}), page: refunds ? 1 : page, perPage: refunds ? 1000 : PER_PAGE }),
    appPlan(store, license, new Date()),
  ]);
  // Money owed back: a refund, or a security deposit to give back.
  const all = refunds ? found.items.filter((r) => r.paymentStatus === "refund_due" || r.securityStatus === "return_due") : found.items;
  const items = refunds ? all.slice((page - 1) * PER_PAGE, page * PER_PAGE) : all;
  const total = refunds ? all.length : found.total;
  const link = (p: number) => `/dashboard/showroom/rentals?${new URLSearchParams({ ...(filter.id !== "all" ? { filter: filter.id } : {}), ...(search ? { q: search } : {}), page: String(p) })}`;
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("showroom.rentals")} description={t("showroom.rentalsIntro")} />
      <ShowroomPlanNotice app={app} plan={plan} t={t} />
      <PaymentsNotice app={app} t={t} />
      <div className="flex flex-wrap items-center gap-2">
        <Filters base="/dashboard/showroom/rentals" current={filter.id} filters={FILTERS} t={t} />
        <form action="/dashboard/showroom/rentals" className="ms-auto flex gap-2">
          {filter.id !== "all" ? <input type="hidden" name="filter" value={filter.id} /> : null}
          <label htmlFor="r-q" className="sr-only">
            {t("showroom.search")}
          </label>
          <input id="r-q" name="q" defaultValue={search} placeholder={t("showroom.searchPlaceholder")} className="input h-9" />
          <button type="submit" className={`${btn.secondary} h-9 px-3.5 text-sm`}>
            {t("showroom.search")}
          </button>
        </form>
      </div>
      <Section titleId="h-rentals" title={t("showroom.rentals")} flush>
        {items.length === 0 ? (
          <div className="p-5 sm:p-6">
            <EmptyState icon="key" title={t("showroom.noRentals")}>
              {t("showroom.noRentalsText")}
            </EmptyState>
          </div>
        ) : (
          <ItemList>
            {items.map((r) => (
              <ItemRow
                key={r.id}
                href={`/dashboard/showroom/rentals/${r.id}`}
                title={`${r.reference} · ${r.contact.name}`}
                badges={
                  <>
                    <RentalStatusBadge status={r.status} t={t} />
                    <PaymentBadge status={r.paymentStatus} t={t} />
                    <SecurityBadge status={r.securityStatus} t={t} />
                  </>
                }
                meta={[carName(r.vehicle), `${r.pickupDate} → ${r.returnDate}`, t("showroom.days", { count: r.price.days }), formatCents(r.price.totalCents, r.currency, lang)].join(" · ")}
                extra={date(r.createdAt)}
              />
            ))}
          </ItemList>
        )}
      </Section>
      <Pager page={page} perPage={PER_PAGE} total={total} link={link} t={t} />
    </div>
  );
}
