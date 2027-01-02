export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import { CATALOG_CURRENCIES } from "@/lib/catalog/money";
import { paymentsSetUp } from "@/lib/catalog/settings";
import Link from "next/link";
import { richText } from "@/i18n/rich";
import { getStore } from "@/lib/data";
import { courierAppNameOf } from "@/lib/delivery/courier-app";
import { deliverySettingsOf } from "@/lib/delivery/settings";
import { appPlan } from "@/lib/entitlements";
import { usesYallappFirebase } from "@/lib/firebase/mode";
import { hasFeature } from "@/lib/plans";
import { dashboardText } from "@/lib/dashboard-lang";
import { hsPage, settingsOf } from "@/lib/home-services/access";
import { townOf } from "@/lib/home-services/samples";
import { getHomeServicesStore } from "@/lib/home-services/store/server";
import { hsTiles } from "@/lib/home-services/tiles";
import { HsPage, NotHs } from "../parts";
import { ProAppForm } from "./app-form";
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
  const store = await getStore();
  const [second, plan] = [deliverySettingsOf(await store.getDeliverySettings(desk.app.id)), await appPlan(store, desk.context.license, new Date())];
  const at = pros[0] ?? townOf(lang);
  return (
    <HsPage title={t("homeServices.settings")}>
      <SettingsForm initial={settings} currencies={[...CATALOG_CURRENCIES]} cards={paymentsSetUp(desk.app)} tiles={tiles} start={{ lat: at.lat, lng: at.lng }} />
      <ProAppForm
        name={second.courierAppName ?? ""}
        usual={courierAppNameOf(desk.app, { courierAppName: null })}
        iconUrl={second.courierIconAssetId ? `/api/v1/assets/${second.courierIconAssetId}` : null}
        plist={usesYallappFirebase(desk.app) ? "ours" : second.courierFirebaseIosAssetId ? "saved" : "none"}
        off={plan && !hasFeature(plan, "courier_app") ? richText(t("homeServices.appOff"), { link: (chunk) => <Link href="/dashboard/license">{chunk}</Link> }) : null}
      />
    </HsPage>
  );
}
