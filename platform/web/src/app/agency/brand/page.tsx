import type { Metadata } from "next";
import { KitCallout, KitHeader, KitPage, KitSection } from "@/components/studio-page";
import { whiteLabelOn } from "@/lib/agencies/brand";
import { loadAgencyTiers, tierOf } from "@/lib/agencies/tiers";
import { assetUrl } from "@/lib/assets";
import { getVisitorContact } from "@/lib/contact";
import { dashboardText } from "@/lib/dashboard-lang";
import { getStore } from "@/lib/data";
import { loadAgencyPage } from "../load";
import { AgencyBrandForm } from "./form";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("agency.brandTitle") };
}

/**
 * 92.8 Agency › Your brand: what its clients see instead of Yallapp (in
 * their dashboard, Studio and the emails they get) when white label is on:
 * part of its tier, or turned on by our team.
 */
export default async function AgencyBrandPage() {
  const { agency, mayAct } = await loadAgencyPage();
  const { t } = await dashboardText();
  const store = await getStore();
  const [tiers, contact] = await Promise.all([loadAgencyTiers(store), getVisitorContact()]);
  const on = whiteLabelOn(agency, tiers);
  const included = tierOf(agency, tiers).whiteLabel === "included";
  const brand = agency.brand ?? null;
  const ready = Boolean(brand?.name);

  return (
    <KitPage>
      <KitHeader title={t("agency.brandTitle")} description={t("agency.brandIntro")} back={{ href: "/agency", label: agency.name }} />
      {on ? (
        <KitCallout icon="check_circle" tone="success" role="status">
          {ready ? t("agency.brandOn") : t("agency.brandOnNotSet")}
        </KitCallout>
      ) : (
        <KitCallout
          icon="info"
          title={t("agency.brandOffTitle")}
          action={
            !included && contact.whatsappUrl ? (
              <a href={contact.whatsappUrl} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
                {t("agency.brandAsk")}
              </a>
            ) : undefined
          }
        >
          {t("agency.brandOff")}
        </KitCallout>
      )}
      <span hidden data-white-label={on ? "on" : "off"} />
      <KitSection title={t("agency.brandTitle")} titleId="h-agency-brand" description={t("agency.brandWhere")}>
        <AgencyBrandForm
          disabled={!mayAct}
          saved={{
            name: brand?.name ?? agency.name.slice(0, 40),
            colour: brand?.colour ?? "#5B3FD6",
            supportWhatsapp: brand?.supportWhatsapp ? `+${brand.supportWhatsapp}` : "",
            supportEmail: brand?.supportEmail ?? "",
            logoUrl: brand?.logoAssetId ? assetUrl(brand.logoAssetId) : null,
          }}
        />
      </KitSection>
    </KitPage>
  );
}
