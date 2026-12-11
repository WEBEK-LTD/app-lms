export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/ui";
import { requireClient } from "@/lib/auth/session";
import { dashboardText } from "@/lib/dashboard-lang";
import { getStore } from "@/lib/data";
import { vehicleFormValues } from "@/lib/showroom/forms";
import { showroomSettingsOf } from "@/lib/showroom/settings";
import { VehicleForm } from "../../forms";
import { isShowroom, NotShowroom } from "../../parts";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("showroom.newVehicle") };
}

/** 260 A new car: what it is, its price or rates, its photos. */
export default async function NewShowroomVehiclePage() {
  const { app } = await requireClient("catalog");
  const { t } = await dashboardText();
  if (!isShowroom(app)) return <NotShowroom title={t("showroom.newVehicle")} t={t} />;
  const settings = showroomSettingsOf(await (await getStore()).getShowroomSettings(app.id), app);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader back={{ href: "/dashboard/showroom/vehicles", label: t("showroom.backToVehicles") }} title={t("showroom.newVehicle")} description={t("showroom.vehicleIntro")} />
      <Section titleId="h-vehicle" title={t("showroom.newVehicle")}>
        <VehicleForm id={null} values={vehicleFormValues(null, settings.currency)} photos={[]} />
      </Section>
    </div>
  );
}
