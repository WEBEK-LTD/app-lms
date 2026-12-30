export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dashboardText } from "@/lib/dashboard-lang";
import { realtyPage, settingsOf } from "@/lib/realty/access";
import { getRealtyStore } from "@/lib/realty/store/server";
import { NotRealty, RealtyPage } from "../../../parts";
import { wizardValues } from "../../values";
import { ProjectWizard } from "../../wizard";
import { WIZARD_STEPS } from "../../wizard-steps";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("realty.editProject") };
}

export default async function EditRealtyProjectPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ step?: string }> }) {
  const desk = await realtyPage("catalog");
  const { t } = await dashboardText();
  if (!desk) return <NotRealty title={t("realty.editProject")} t={t} />;
  const id = Number((await params).id);
  const asked = (await searchParams).step;
  const store = await getRealtyStore();
  const app = desk.app.id;
  const project = Number.isSafeInteger(id) && id > 0 ? await store.getProject(app, id) : null;
  if (!project) notFound();
  const [settings, buildings, models, units] = await Promise.all([settingsOf(desk.app), store.listBuildings(app, id), store.listModels(app, id), store.listUnits({ appId: app, projectId: id })]);
  return (
    <RealtyPage back={{ href: `/dashboard/realty/projects/${id}`, label: t("realty.project") }} title={project.name}>
      <ProjectWizard
        id={id}
        initial={wizardValues(t, settings, { project, buildings, models, units })}
        status={project.status}
        units={units.length}
        taken={units.some((u) => u.status === "reserved" || u.status === "sold")}
        currency={settings.currency}
        areaUnit={settings.areaUnit}
        step={WIZARD_STEPS.find((s) => s === asked) ?? "info"}
      />
    </RealtyPage>
  );
}
