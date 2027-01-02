export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import { dashboardText } from "@/lib/dashboard-lang";
import { hsPage, hsPictureUrl } from "@/lib/home-services/access";
import { getHomeServicesStore } from "@/lib/home-services/store/server";
import { hsTiles } from "@/lib/home-services/tiles";
import { HS_LIVE } from "@/lib/home-services/types";
import { Empty, HsPage, NotHs } from "../parts";
import { CompanyMap } from "./view";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("homeServices.map") };
}

/** 331 Where everyone is: the professionals by their faces, the requests to be done, and a professional's place moved. */
export default async function HsMapPage() {
  const desk = await hsPage("catalog");
  const { t } = await dashboardText();
  if (!desk) return <NotHs title={t("homeServices.map")} t={t} />;
  const hs = await getHomeServicesStore();
  const app = desk.app.id;
  const [pros, orders, services, tiles] = await Promise.all([hs.listPros(app, "active"), hs.listOrders({ appId: app, statuses: HS_LIVE, limit: 500 }), hs.listServices(app), hsTiles()]);
  const jobOf = new Map(services.map((s) => [s.id, s.job.text]));
  return (
    <HsPage title={t("homeServices.map")} intro={pros.length === 0 ? undefined : t("homeServices.mapText", { pros: pros.length, requests: orders.total })}>
      {pros.length === 0 ? (
        <Empty title={t("homeServices.noPros")}>{t("homeServices.noProsText")}</Empty>
      ) : (
        <CompanyMap
          tiles={tiles}
          pros={pros.map((p) => ({ id: p.id, name: p.name, url: hsPictureUrl(p.photo), lat: p.liveLat ?? p.lat, lng: p.liveLng ?? p.lng, base: { lat: p.lat, lng: p.lng }, km: p.radiusKm, online: p.online, job: jobOf.get(p.services[0] ?? 0) ?? "", stars: p.starsCount ? (p.starsSum / p.starsCount).toFixed(1) : null, count: p.starsCount }))}
          orders={orders.items.map((o) => ({ id: o.id, lat: o.lat, lng: o.lng, name: `${o.problem} · ${o.customerName}` }))}
        />
      )}
    </HsPage>
  );
}
