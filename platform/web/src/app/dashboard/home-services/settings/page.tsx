export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import { CATALOG_CURRENCIES } from "@/lib/catalog/money";
import { paymentsSetUp } from "@/lib/catalog/settings";
import { dashboardText } from "@/lib/dashboard-lang";
import { hsPage, settingsOf } from "@/lib/home-services/access";
import { townOf } from "@/lib/home-services/samples";
import { getHomeServicesStore } from "@/lib/home-services/store/server";
import { hsTiles } from "@/lib/home-services/tiles";
import { HsPage, NotHs } from "../parts";
import { SettingsForm } from "./form";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("homeServices.settings") };
}

export default async function HsSettingsPage() {
  const desk = await hsPage("settings");
  const { t, lang } = await dashboardText();
  if (!desk) return <NotHs title={t("homeServices.settings")} t={t} />;
  const hs = await getHomeServicesStore();
  const [settings, pros, tiles] = await Promise.all([settingsOf(desk.app), hs.listPros(desk.app.id), hsTiles()]);
  const at = pros[0] ?? townOf(lang);
  return (
    <HsPage title={t("homeServices.settings")}>
      <SettingsForm initial={settings} currencies={[...CATALOG_CURRENCIES]} cards={paymentsSetUp(desk.app)} tiles={tiles} start={{ lat: at.lat, lng: at.lng }} />
    </HsPage>
  );
}
