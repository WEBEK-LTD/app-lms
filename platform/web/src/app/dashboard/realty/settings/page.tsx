export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import { dashboardText } from "@/lib/dashboard-lang";
import { realtyPage, realtyPeople, settingsOf } from "@/lib/realty/access";
import { NotRealty, RealtyPage } from "../parts";
import { OfficeForm } from "./form";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("realty.settings") };
}

export default async function RealtySettingsPage() {
  const desk = await realtyPage("settings");
  const { t } = await dashboardText();
  if (!desk) return <NotRealty title={t("realty.settings")} t={t} />;
  const [settings, people] = await Promise.all([settingsOf(desk.app), realtyPeople(desk.context)]);
  return (
    <RealtyPage title={t("realty.settings")}>
      <OfficeForm initial={settings} people={people} />
    </RealtyPage>
  );
}
