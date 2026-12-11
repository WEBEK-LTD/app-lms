export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import { deleteShowroomVehicleAction, moveShowroomVehicleAction, setShowroomVehicleStatusAction } from "@/app/actions/showroom";
import { Icon } from "@/components/icon";
import { SampleBadge, SampleEntries, type SampleQuery } from "@/components/samples";
import { ItemList, ItemRow, Thumb } from "@/components/page-kit";
import { Badge, btn, EmptyState, PageHeader, Section } from "@/components/ui";
import type { DashKey } from "@/i18n/dashboard";
import { assetUrl } from "@/lib/assets";
import { requireClient } from "@/lib/auth/session";
import { formatCents } from "@/lib/catalog/money";
import { dashboardText } from "@/lib/dashboard-lang";
import { getStore } from "@/lib/data";
import type { ShowroomVehicle, ShowroomVehicleStatus } from "@/lib/data/types";
import { appPlan } from "@/lib/entitlements";
import { showroomSettingsOf } from "@/lib/showroom/settings";
import { ConfirmButton } from "../../chat/forms";
import { carName, Filters, isShowroom, NotShowroom, ShowroomPlanNotice, VehicleStatusBadge } from "../parts";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("showroom.vehicles") };
}

const FILTERS = [
  { id: "all", key: "showroom.filterAll" },
  { id: "sale", key: "showroom.filterSale" },
  { id: "rent", key: "showroom.filterRent" },
] as const satisfies readonly { id: string; key: DashKey }[];

/** The statuses a car can be put in from the list, by what it is. */
const NEXT: Record<ShowroomVehicle["listing"], Partial<Record<ShowroomVehicleStatus, { status: ShowroomVehicleStatus; key: DashKey }[]>>> = {
  sale: {
    available: [
      { status: "reserved", key: "showroom.markReserved" },
      { status: "sold", key: "showroom.markSold" },
    ],
    reserved: [
      { status: "sold", key: "showroom.markSold" },
      { status: "available", key: "showroom.markAvailable" },
    ],
    sold: [{ status: "available", key: "showroom.markAvailable" }],
  },
  rent: {
    available: [{ status: "rented", key: "showroom.markRented" }],
    rented: [{ status: "available", key: "showroom.markAvailable" }],
  },
};

/** 260 The showroom's cars for sale and for rent, in the app's order. */
export default async function ShowroomVehiclesPage({ searchParams }: { searchParams: Promise<{ filter?: string } & SampleQuery> }) {
  const { app, license } = await requireClient("catalog");
  const { t, lang } = await dashboardText();
  if (!isShowroom(app)) return <NotShowroom title={t("showroom.vehicles")} t={t} />;
  const store = await getStore();
  const query = await searchParams;
  const filter = FILTERS.find((f) => f.id === query.filter) ?? FILTERS[0];
  const [all, saved, plan] = await Promise.all([store.listShowroomVehicles(app.id), store.getShowroomSettings(app.id), appPlan(store, license, new Date())]);
  const currency = showroomSettingsOf(saved, app).currency;
  const vehicles = filter.id === "all" ? all : all.filter((v) => v.listing === filter.id);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("showroom.vehicles")}
        description={t("showroom.vehiclesIntro")}
        actions={
          <Link href="/dashboard/showroom/vehicles/new" className={`${btn.primary} h-10 px-4 text-sm`}>
            <Icon name="add" size={18} />
            {t("showroom.addVehicle")}
          </Link>
        }
      />
      <ShowroomPlanNotice app={app} plan={plan} t={t} />
      {/* 260 B The sample cars a template started with, and removing them. */}
      <SampleEntries app={app} list="showroom_cars" query={query} />
      <Filters base="/dashboard/showroom/vehicles" current={filter.id} filters={FILTERS} t={t} />
      <Section titleId="h-vehicles" title={t("showroom.vehicles")} actions={<Badge tone="neutral">{t("showroom.vehiclesCount", { count: vehicles.length })}</Badge>} flush>
        {vehicles.length === 0 ? (
          <div className="p-5 sm:p-6">
            <EmptyState icon="directions_car" title={t("showroom.noVehicles")}>
              {t("showroom.noVehiclesText")}
            </EmptyState>
          </div>
        ) : (
          <ItemList>
            {vehicles.map((v, i) => {
              const price = v.listing === "sale" ? (v.priceCents !== null ? formatCents(v.priceCents, currency, lang) : "") : v.dailyCents !== null ? t("showroom.perDay", { price: formatCents(v.dailyCents, currency, lang) }) : "";
              return (
                <ItemRow
                  key={v.id}
                  href={`/dashboard/showroom/vehicles/${v.id}`}
                  media={<Thumb src={v.photos[0] ? assetUrl(v.photos[0]) : null} icon="directions_car" shape="square" tint={i} />}
                  title={[carName(v), v.trim].filter(Boolean).join(" · ")}
                  badges={
                    <>
                      <Badge tone="neutral">{t(`showroom.listing_${v.listing}` as DashKey)}</Badge>
                      {v.listing === "sale" ? <Badge tone="neutral">{t(`showroom.condition_${v.condition}` as DashKey)}</Badge> : null}
                      <VehicleStatusBadge status={v.status} t={t} />
                      <SampleBadge sample={v.sample} />
                      {v.featured ? <Badge tone="info">{t("showroom.featuredBadge")}</Badge> : null}
                      {v.active ? null : <Badge tone="neutral">{t("showroom.hidden")}</Badge>}
                    </>
                  }
                  meta={[price, `${v.mileageKm.toLocaleString(lang)} km`, v.reference].filter(Boolean).join(" · ")}
                  actions={
                    <>
                      {(NEXT[v.listing][v.status] ?? []).map((n) => (
                        <form key={n.status} action={setShowroomVehicleStatusAction}>
                          <input type="hidden" name="id" value={v.id} />
                          <input type="hidden" name="status" value={n.status} />
                          <button type="submit" className={`${btn.secondary} h-9 px-3 text-sm`}>
                            {t(n.key)}
                          </button>
                        </form>
                      ))}
                      {filter.id === "all" ? (
                        <>
                          <form action={moveShowroomVehicleAction}>
                            <input type="hidden" name="id" value={v.id} />
                            <input type="hidden" name="step" value="up" />
                            <button type="submit" disabled={i === 0} aria-label={t("showroom.moveUp")} className={`${btn.ghost} h-9 px-2`}>
                              <Icon name="arrow_upward" size={18} />
                            </button>
                          </form>
                          <form action={moveShowroomVehicleAction}>
                            <input type="hidden" name="id" value={v.id} />
                            <input type="hidden" name="step" value="down" />
                            <button type="submit" disabled={i === vehicles.length - 1} aria-label={t("showroom.moveDown")} className={`${btn.ghost} h-9 px-2`}>
                              <Icon name="arrow_downward" size={18} />
                            </button>
                          </form>
                        </>
                      ) : null}
                      <form action={deleteShowroomVehicleAction}>
                        <input type="hidden" name="id" value={v.id} />
                        <ConfirmButton confirm={t("showroom.deleteConfirm", { name: carName(v) })} label={t("showroom.deleteVehicle")} className={`${btn.ghost} h-9 px-2`}>
                          <Icon name="delete" size={18} />
                        </ConfirmButton>
                      </form>
                    </>
                  }
                />
              );
            })}
          </ItemList>
        )}
      </Section>
    </div>
  );
}
