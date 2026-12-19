import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { KitHeader, KitPage, KitSection } from "@/components/studio-page";
import { dashboardText } from "@/lib/dashboard-lang";
import { loadAgencyPage } from "../../load";
import { AddAgencyClientForm } from "./form";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("agency.addTitle") };
}

/** 92.3 Dashboard › Agency › Add a client. */
export default async function AddAgencyClientPage() {
  const { mayAct } = await loadAgencyPage();
  if (!mayAct) redirect("/dashboard/agency");
  const { t } = await dashboardText();
  return (
    <KitPage>
      <KitHeader title={t("agency.addTitle")} description={t("agency.addIntro")} back={{ href: "/dashboard/agency", label: t("agency.title") }} />
      <KitSection title={t("agency.addTitle")} titleId="agency-add">
        <AddAgencyClientForm />
      </KitSection>
    </KitPage>
  );
}
