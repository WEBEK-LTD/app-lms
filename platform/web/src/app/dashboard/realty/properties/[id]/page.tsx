export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { DashKey } from "@/i18n/dashboard";
import { contextCan } from "@/lib/auth/session";
import { dashboardText } from "@/lib/dashboard-lang";
import { maySee, realtyPage, settingsOf } from "@/lib/realty/access";
import { getRealtyStore } from "@/lib/realty/store/server";
import { Card, NotRealty, RealtyPage } from "../../parts";
import { UnitForm } from "../../unit-form";
import { unitValues } from "../../unit-values";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("realty.property") };
}

/** 309 A property sold or rented by itself (or a new one: `/properties/new`). */
export default async function RealtyPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const desk = await realtyPage("catalog");
  const { t } = await dashboardText();
  if (!desk) return <NotRealty title={t("realty.property")} t={t} />;
  const { id } = await params;
  const store = await getRealtyStore();
  const app = desk.app.id;
  const unit = id === "new" || !Number.isSafeInteger(Number(id)) ? null : await store.getUnit(app, Number(id));
  if (id !== "new" && (!unit || unit.projectId !== null)) notFound();
  const [settings, client, all] = await Promise.all([settingsOf(desk.app), unit?.leadId ? store.getLead(app, unit.leadId) : null, unit ? [] : store.listUnits({ appId: app, projectId: null })]);
  const values = unitValues(unit, settings);
  // A reference is offered, the next free one.
  if (!unit) {
    const used = new Set(all.map((u) => u.code));
    let n = all.length + 1;
    while (used.has(String(100 + n))) n += 1;
    values.code = String(100 + n);
  }
  const back = "/dashboard/realty/properties";
  const open = client && contextCan(desk.context, "messages") && maySee(desk, client);
  return (
    <RealtyPage back={{ href: back, label: t("realty.properties") }} title={unit ? (unit.title ?? unit.code) : t("realty.addProperty")} intro={unit ? t(`realty.unit_${unit.status}` as DashKey) : null}>
      {client ? (
        <p className="rl-card m-0 flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-[15px]">
          {open ? t("realty.unitWith", { name: client.name }) : t("realty.takenByOther")}
          {open ? (
            <Link href={`/dashboard/realty/clients/${client.id}`} className="rl-quiet">
              {t("realty.openClient")}
            </Link>
          ) : null}
        </p>
      ) : null}
      <Card>
        <UnitForm id={unit?.id ?? null} projectId={null} initial={values} status={unit?.status ?? "available"} currency={settings.currency} areaUnit={settings.areaUnit} back={back} />
      </Card>
    </RealtyPage>
  );
}
