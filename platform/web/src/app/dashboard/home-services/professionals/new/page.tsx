export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import { dashboardText } from "@/lib/dashboard-lang";
import { hsPage, settingsOf } from "@/lib/home-services/access";
import { townOf } from "@/lib/home-services/samples";
import { getHomeServicesStore } from "@/lib/home-services/store/server";
import { hsTiles } from "@/lib/home-services/tiles";
import { HsPage, NotHs } from "../../parts";
import { ProForm } from "../form";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("homeServices.addPro") };
}

export default async function NewHsProPage() {
  const desk = await hsPage("catalog");
  const { t, lang } = await dashboardText();
  if (!desk) return <NotHs title={t("homeServices.addPro")} t={t} />;
  const hs = await getHomeServicesStore();
  const [settings, services, pros, tiles] = await Promise.all([settingsOf(desk.app), hs.listServices(desk.app.id), hs.listPros(desk.app.id), hsTiles()]);
  // Where the company works, else where its others do, else its country's town.
  const at = settings.areas[0] ?? pros[0] ?? townOf(lang);
  return (
    <HsPage title={t("homeServices.addPro")} back={{ href: "/dashboard/home-services/professionals", label: t("homeServices.pros") }}>
      <ProForm id={null} tiles={tiles} share={settings.commissionPercent} services={services.map((s) => ({ id: s.id, name: s.name.text }))} initial={{ name: "", phone: "", services: [], lat: at.lat, lng: at.lng, address: "", radiusKm: "10", commissionPercent: "", bio: "", photo: [], works: [] }} />
    </HsPage>
  );
}
