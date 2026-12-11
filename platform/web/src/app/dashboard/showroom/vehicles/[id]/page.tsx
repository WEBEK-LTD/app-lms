export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { deleteShowroomVehicleAction } from "@/app/actions/showroom";
import { btn, PageHeader, Section } from "@/components/ui";
import { assetUrl } from "@/lib/assets";
import { requireClient } from "@/lib/auth/session";
import { dashboardText } from "@/lib/dashboard-lang";
import { getStore } from "@/lib/data";
import { vehicleFormValues } from "@/lib/showroom/forms";
import { showroomSettingsOf } from "@/lib/showroom/settings";
import { ConfirmButton } from "../../../chat/forms";
import { VehicleForm } from "../../forms";
import { carName, isShowroom, NotShowroom } from "../../parts";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { app } = await requireClient("catalog");
  const vehicle = app ? await (await getStore()).getShowroomVehicle(app.id, Number((await params).id)) : null;
  return { title: vehicle ? carName(vehicle) : (await dashboardText()).t("showroom.vehicles") };
}

/** 260 A car: everything the app shows of it, and its photos. */
export default async function ShowroomVehiclePage({ params }: { params: Promise<{ id: string }> }) {
  const { app } = await requireClient("catalog");
  const { t } = await dashboardText();
  if (!isShowroom(app)) return <NotShowroom title={t("showroom.vehicles")} t={t} />;
  const store = await getStore();
  const id = Number((await params).id);
  const vehicle = Number.isSafeInteger(id) ? await store.getShowroomVehicle(app.id, id) : null;
  if (!vehicle) notFound();
  const settings = showroomSettingsOf(await store.getShowroomSettings(app.id), app);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        back={{ href: "/dashboard/showroom/vehicles", label: t("showroom.backToVehicles") }}
        title={carName(vehicle)}
        description={t("showroom.vehicleIntro")}
        actions={
          <form action={deleteShowroomVehicleAction}>
            <input type="hidden" name="id" value={vehicle.id} />
            <input type="hidden" name="back" value="list" />
            <ConfirmButton confirm={t("showroom.deleteConfirm", { name: carName(vehicle) })} className={`${btn.danger} h-10 px-4 text-sm`}>
              {t("showroom.deleteVehicle")}
            </ConfirmButton>
          </form>
        }
      />
      <Section titleId="h-vehicle" title={carName(vehicle)}>
        <VehicleForm id={vehicle.id} values={vehicleFormValues(vehicle, settings.currency)} photos={vehicle.photos.map((a) => ({ id: a, url: assetUrl(a) }))} />
      </Section>
    </div>
  );
}
