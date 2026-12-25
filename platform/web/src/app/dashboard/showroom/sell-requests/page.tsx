export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import { ItemList, ItemRow } from "@/components/page-kit";
import { EmptyState, PageHeader, Section } from "@/components/ui";
import type { DashKey } from "@/i18n/dashboard";
import { requireClient } from "@/lib/auth/session";
import { formatCents } from "@/lib/catalog/money";
import { dashboardText } from "@/lib/dashboard-lang";
import { sumFor } from "@/lib/i18n/sums";
import { getStore } from "@/lib/data";
import type { ShowroomSellStatus } from "@/lib/data/types";
import { carName, Filters, isShowroom, NotShowroom, Pager, SellBadge } from "../parts";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("showroom.sellRequests") };
}

const PER_PAGE = 30;
const FILTERS: { id: string; key: DashKey; statuses?: ShowroomSellStatus[] }[] = [
  { id: "all", key: "showroom.filterAll" },
  { id: "new", key: "showroom.sls_new", statuses: ["new"] },
  { id: "contacted", key: "showroom.sls_contacted", statuses: ["contacted", "offer_made"] },
  { id: "bought", key: "showroom.sls_bought", statuses: ["bought"] },
  { id: "declined", key: "showroom.sls_declined", statuses: ["declined"] },
];

/** 260 Cars customers offered the showroom from the app. */
export default async function ShowroomSellRequestsPage({ searchParams }: { searchParams: Promise<{ filter?: string; page?: string }> }) {
  const { app } = await requireClient("messages");
  const { t, date, lang } = await dashboardText();
  if (!isShowroom(app)) return <NotShowroom title={t("showroom.sellRequests")} t={t} />;
  const query = await searchParams;
  const filter = FILTERS.find((f) => f.id === query.filter) ?? FILTERS[0]!;
  const page = Math.max(1, Number(query.page) || 1);
  const found = await (await getStore()).listShowroomSellRequests({ appId: app.id, statuses: filter.statuses, page, perPage: PER_PAGE });
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("showroom.sellRequests")} description={t("showroom.sellIntro")} />
      <Filters base="/dashboard/showroom/sell-requests" current={filter.id} filters={FILTERS} t={t} />
      <Section titleId="h-sell" title={t("showroom.sellRequests")} flush>
        {found.items.length === 0 ? (
          <div className="p-5 sm:p-6">
            <EmptyState icon="sell" title={t("showroom.noSell")}>
              {t("showroom.noSellText")}
            </EmptyState>
          </div>
        ) : (
          <ItemList>
            {found.items.map((r) => (
              <ItemRow
                key={r.id}
                href={`/dashboard/showroom/sell-requests/${r.id}`}
                title={`${carName(r)} · ${r.contact.name}`}
                badges={<SellBadge status={r.status} t={t} />}
                meta={[`${r.mileageKm.toLocaleString(lang)} km`, r.askingCents !== null ? `${t("showroom.asking")}: ${sumFor(lang, formatCents(r.askingCents, r.currency, lang))}` : t("showroom.noAsking"), r.contact.phone ? sumFor(lang, r.contact.phone) : null].filter(Boolean).join(" · ")}
                extra={date(r.createdAt)}
              />
            ))}
          </ItemList>
        )}
      </Section>
      <Pager page={page} perPage={PER_PAGE} total={found.total} link={(p) => `/dashboard/showroom/sell-requests?${new URLSearchParams({ ...(filter.id !== "all" ? { filter: filter.id } : {}), page: String(p) })}`} t={t} />
    </div>
  );
}
