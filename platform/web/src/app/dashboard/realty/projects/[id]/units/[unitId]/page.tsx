export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { DashKey } from "@/i18n/dashboard";
import { contextCan } from "@/lib/auth/session";
import { dashboardText } from "@/lib/dashboard-lang";
import { maySee, realtyPage, settingsOf } from "@/lib/realty/access";
import { getRealtyStore } from "@/lib/realty/store/server";
import { Card, NotRealty, RealtyPage } from "../../../../parts";
import { UnitForm } from "../../../../unit-form";
import { unitValues } from "../../../../unit-values";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("realty.unit") };
}

/** 309 One unit of a project (or a new one: `/units/new`), and the client it is with. */
export default async function RealtyUnitPage({ params }: { params: Promise<{ id: string; unitId: string }> }) {
  const desk = await realtyPage("catalog");
  const { t } = await dashboardText();
  if (!desk) return <NotRealty title={t("realty.unit")} t={t} />;
  const { id, unitId } = await params;
  const [projectId, wanted] = [Number(id), Number(unitId)];
  const store = await getRealtyStore();
  const app = desk.app.id;
  const project = Number.isSafeInteger(projectId) && projectId > 0 ? await store.getProject(app, projectId) : null;
  const unit = unitId === "new" || !Number.isSafeInteger(wanted) ? null : await store.getUnit(app, wanted);
  if (!project || (unitId !== "new" && unit?.projectId !== projectId)) notFound();
  const [settings, models, client] = await Promise.all([settingsOf(desk.app), store.listModels(app, projectId), unit?.leadId ? store.getLead(app, unit.leadId) : null]);
  const model = models.find((m) => m.id === unit?.modelId);
  const back = `/dashboard/realty/projects/${projectId}`;
  const open = client && contextCan(desk.context, "messages") && maySee(desk, client);
  return (
    <RealtyPage back={{ href: back, label: project.name }} title={unit ? t("realty.unitN", { code: unit.code }) : t("realty.addUnit")} intro={unit ? [t(`realty.unit_${unit.status}` as DashKey), model?.name].filter(Boolean).join(" · ") : null}>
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
        <UnitForm id={unit?.id ?? null} projectId={projectId} initial={unitValues(unit, settings)} status={unit?.status ?? "available"} currency={settings.currency} areaUnit={settings.areaUnit} modelArea={model ? String(model.area) : null} back={back} />
      </Card>
    </RealtyPage>
  );
}
