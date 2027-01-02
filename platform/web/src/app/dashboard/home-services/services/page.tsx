export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import { getStore } from "@/lib/data";
import { dashboardText } from "@/lib/dashboard-lang";
import { hsPage, hsPictureUrl } from "@/lib/home-services/access";
import { getHomeServicesStore } from "@/lib/home-services/store/server";
import { appLanguagesOf } from "@/lib/selling/store";
import { HsPage, NotHs } from "../parts";
import { Services } from "./work";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("homeServices.services") };
}

/** 331 What the company does: each service with its photo, who does it and what people usually ask of it, in the app's order. */
export default async function HsServicesPage() {
  const desk = await hsPage("catalog");
  const { t, lang } = await dashboardText();
  if (!desk) return <NotHs title={t("homeServices.services")} t={t} />;
  const hs = await getHomeServicesStore();
  const [services, pros, languages] = await Promise.all([hs.listServices(desk.app.id), hs.listPros(desk.app.id, "active"), appLanguagesOf(await getStore(), desk.app)]);
  const named = new Intl.DisplayNames([lang], { type: "language" });
  return (
    <HsPage title={t("homeServices.services")} intro={t("homeServices.servicesText")}>
      <Services
        main={languages.default}
        languages={[languages.default, ...languages.available.filter((l) => l !== languages.default)].map((code) => ({ code, name: named.of(code) ?? code }))}
        services={services.map((s) => ({ id: s.id, name: s.name, job: s.job, problems: s.problems, active: s.active, image: s.image ? { picture: s.image, url: hsPictureUrl(s.image) } : null, pros: pros.filter((p) => p.services.includes(s.id)).length }))}
      />
    </HsPage>
  );
}
