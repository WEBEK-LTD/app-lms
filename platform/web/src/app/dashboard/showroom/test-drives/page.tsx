export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import { showroomTestDriveAction } from "@/app/actions/showroom";
import { ItemList, ItemRow } from "@/components/page-kit";
import { btn, EmptyState, PageHeader, Section } from "@/components/ui";
import type { DashKey } from "@/i18n/dashboard";
import { requireClient } from "@/lib/auth/session";
import { utcToLocal } from "@/lib/bookings/time";
import { dashboardText } from "@/lib/dashboard-lang";
import { getStore } from "@/lib/data";
import type { ShowroomTestDrive, ShowroomTestDriveStatus } from "@/lib/data/types";
import { dots } from "@/lib/i18n/sums";
import { showroomSettingsOf } from "@/lib/showroom/settings";
import { ConfirmButton } from "../../chat/forms";
import { carName, Filters, isShowroom, NotShowroom, Pager, TestDriveBadge } from "../parts";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("showroom.testDrives") };
}

const PER_PAGE = 30;
const FILTERS: { id: string; key: DashKey; statuses?: ShowroomTestDriveStatus[] }[] = [
  { id: "all", key: "showroom.filterOpen", statuses: ["requested", "confirmed"] },
  { id: "requested", key: "showroom.filterRequested", statuses: ["requested"] },
  { id: "confirmed", key: "showroom.filterConfirmed", statuses: ["confirmed"] },
  { id: "completed", key: "showroom.filterCompleted", statuses: ["completed"] },
  { id: "cancelled", key: "showroom.filterCancelled", statuses: ["cancelled"] },
];

/** 260 Test drives asked in the app: confirm, done or cancel each, with a word to the customer. */
export default async function ShowroomTestDrivesPage({ searchParams }: { searchParams: Promise<{ filter?: string; page?: string }> }) {
  const { app } = await requireClient("orders");
  const { t, date, lang } = await dashboardText();
  if (!isShowroom(app)) return <NotShowroom title={t("showroom.testDrives")} t={t} />;
  const query = await searchParams;
  const store = await getStore();
  const filter = FILTERS.find((f) => f.id === query.filter) ?? FILTERS[0]!;
  const page = Math.max(1, Number(query.page) || 1);
  const [found, saved] = await Promise.all([store.listShowroomTestDrives({ appId: app.id, statuses: filter.statuses, page, perPage: PER_PAGE }), store.getShowroomSettings(app.id)]);
  const zone = showroomSettingsOf(saved, app).timeZone;
  const when = (d: ShowroomTestDrive) => {
    const local = utcToLocal(d.startsAt, zone);
    return `${local.date} ${local.time} · ${t("showroom.minutes", { minutes: d.minutes })}`;
  };
  const act = (d: ShowroomTestDrive, op: string, label: string, confirm?: string) => (
    <form key={op} action={showroomTestDriveAction} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={d.id} />
      <input type="hidden" name="op" value={op} />
      {op === "confirm" ? (
        <>
          <label htmlFor={`td-reply-${d.id}`} className="sr-only">
            {t("showroom.reply")}
          </label>
          <input id={`td-reply-${d.id}`} name="reply" maxLength={500} placeholder={t("showroom.reply")} className="input h-9" />
        </>
      ) : null}
      {confirm ? (
        <ConfirmButton confirm={confirm} className={`${btn.danger} h-9 px-3 text-sm`}>
          {label}
        </ConfirmButton>
      ) : (
        <button type="submit" className={`${btn.secondary} h-9 px-3 text-sm`}>
          {label}
        </button>
      )}
    </form>
  );
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("showroom.testDrives")} description={t("showroom.testDrivesIntro")} />
      <Filters base="/dashboard/showroom/test-drives" current={filter.id} filters={FILTERS} t={t} />
      <Section titleId="h-test-drives" title={t("showroom.testDrives")} flush>
        {found.items.length === 0 ? (
          <div className="p-5 sm:p-6">
            <EmptyState icon="event_available" title={t("showroom.noTestDrives")}>
              {t("showroom.noTestDrivesText")}
            </EmptyState>
          </div>
        ) : (
          <ItemList>
            {found.items.map((d) => (
              <ItemRow
                key={d.id}
                title={`${when(d)} · ${carName(d.vehicle)}`}
                badges={<TestDriveBadge status={d.status} t={t} />}
                meta={dots(lang, [d.contact.name, d.contact.phone, d.contact.email, d.note, d.reply ? `${t("showroom.reply")}: ${d.reply}` : null])}
                extra={date(d.createdAt)}
                actions={
                  <>
                    {d.status === "requested" ? act(d, "confirm", t("showroom.confirm")) : null}
                    {d.status === "confirmed" ? act(d, "complete", t("showroom.complete")) : null}
                    {d.status === "requested" || d.status === "confirmed" ? act(d, "cancel", t("showroom.cancelDrive"), t("showroom.cancelDriveConfirm")) : null}
                  </>
                }
              />
            ))}
          </ItemList>
        )}
      </Section>
      <Pager page={page} perPage={PER_PAGE} total={found.total} link={(p) => `/dashboard/showroom/test-drives?${new URLSearchParams({ ...(filter.id !== "all" ? { filter: filter.id } : {}), page: String(p) })}`} t={t} />
    </div>
  );
}
