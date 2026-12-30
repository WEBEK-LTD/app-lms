export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import { dashboardText } from "@/lib/dashboard-lang";
import { realtyPage, settingsOf } from "@/lib/realty/access";
import { NotRealty, RealtyPage } from "../../parts";
import { wizardValues } from "../values";
import { ProjectWizard } from "../wizard";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("realty.newProject") };
}

export default async function NewRealtyProjectPage() {
  const desk = await realtyPage("catalog");
  const { t } = await dashboardText();
  if (!desk) return <NotRealty title={t("realty.newProject")} t={t} />;
  const settings = await settingsOf(desk.app);
  return (
    <RealtyPage back={{ href: "/dashboard/realty/projects", label: t("realty.projects") }} title={t("realty.newProject")}>
      <ProjectWizard id={null} initial={wizardValues(t, settings)} status="draft" units={0} taken={false} currency={settings.currency} areaUnit={settings.areaUnit} step="info" />
    </RealtyPage>
  );
}
