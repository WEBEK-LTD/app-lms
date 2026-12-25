export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import { ItemList, ItemRow } from "@/components/page-kit";
import { Badge, EmptyState, PageHeader, Section } from "@/components/ui";
import type { DashKey } from "@/i18n/dashboard";
import { requireClient } from "@/lib/auth/session";
import { dashboardText } from "@/lib/dashboard-lang";
import { getStore } from "@/lib/data";
import type { ShowroomInquiryStatus } from "@/lib/data/types";
import { dots } from "@/lib/i18n/sums";
import { carName, Filters, InquiryBadge, isShowroom, NotShowroom, Pager } from "../parts";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("showroom.inquiries") };
}

const PER_PAGE = 30;
const FILTERS: { id: string; key: DashKey; statuses?: ShowroomInquiryStatus[] }[] = [
  { id: "all", key: "showroom.filterAll" },
  { id: "new", key: "showroom.filterNew", statuses: ["new"] },
  { id: "answered", key: "showroom.filterAnswered", statuses: ["answered"] },
  { id: "closed", key: "showroom.filterClosed", statuses: ["closed"] },
];

/** 260 Questions, quote requests and call-back requests from the app. */
export default async function ShowroomInquiriesPage({ searchParams }: { searchParams: Promise<{ filter?: string; page?: string }> }) {
  const { app } = await requireClient("messages");
  const { t, date, lang } = await dashboardText();
  if (!isShowroom(app)) return <NotShowroom title={t("showroom.inquiries")} t={t} />;
  const query = await searchParams;
  const filter = FILTERS.find((f) => f.id === query.filter) ?? FILTERS[0]!;
  const page = Math.max(1, Number(query.page) || 1);
  const found = await (await getStore()).listShowroomInquiries({ appId: app.id, statuses: filter.statuses, page, perPage: PER_PAGE });
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("showroom.inquiries")} description={t("showroom.inquiriesIntro")} />
      <Filters base="/dashboard/showroom/inquiries" current={filter.id} filters={FILTERS} t={t} />
      <Section titleId="h-inquiries" title={t("showroom.inquiries")} flush>
        {found.items.length === 0 ? (
          <div className="p-5 sm:p-6">
            <EmptyState icon="forum" title={t("showroom.noInquiries")}>
              {t("showroom.noInquiriesText")}
            </EmptyState>
          </div>
        ) : (
          <ItemList>
            {found.items.map((i) => (
              <ItemRow
                key={i.id}
                href={`/dashboard/showroom/inquiries/${i.id}`}
                title={`${i.contact.name} · ${i.vehicle ? carName(i.vehicle) : t("showroom.aboutShowroom")}`}
                badges={
                  <>
                    <Badge tone="neutral">{t(`showroom.iq_${i.kind}` as DashKey)}</Badge>
                    <InquiryBadge status={i.status} t={t} />
                  </>
                }
                meta={i.message ? (i.message.length > 140 ? `${i.message.slice(0, 140)}…` : i.message) : dots(lang, [i.contact.phone, i.contact.email])}
                extra={date(i.createdAt)}
              />
            ))}
          </ItemList>
        )}
      </Section>
      <Pager page={page} perPage={PER_PAGE} total={found.total} link={(p) => `/dashboard/showroom/inquiries?${new URLSearchParams({ ...(filter.id !== "all" ? { filter: filter.id } : {}), page: String(p) })}`} t={t} />
    </div>
  );
}
