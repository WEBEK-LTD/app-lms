import type { Metadata } from "next";
import { KitCallout, KitHeader, KitPage, KitSection } from "@/components/studio-page";
import { whiteLabelOn } from "@/lib/agencies/brand";
import { loadAgencyTiers } from "@/lib/agencies/tiers";
import { dashboardText } from "@/lib/dashboard-lang";
import { getStore } from "@/lib/data";
import { isProduction } from "@/lib/env";
import { loadAgencyPage } from "../load";
import { AgencyMailForms, AgencyWhatsappForms } from "./form";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("agency.msgTitle") };
}

/**
 * 92.10 Agency › Emails and codes: its own email server for its clients'
 * emails (and their apps' emails), and its own WhatsApp number on WABEK for
 * their apps' sign-in codes. Without them, or when they fail, Yallapp's send
 * the message, still with the agency's name.
 */
export default async function AgencyMessagesPage() {
  const { agency, mayAct } = await loadAgencyPage();
  const { t } = await dashboardText();
  const on = whiteLabelOn(agency, await loadAgencyTiers(await getStore()));
  const mail = agency.messaging?.mailServer ?? null;
  const whatsapp = agency.messaging?.whatsapp ?? null;

  return (
    <KitPage>
      <KitHeader title={t("agency.msgTitle")} description={t("agency.msgIntro")} back={{ href: "/agency", label: agency.name }} />
      {!on ? (
        <KitCallout icon="info" title={t("agency.brandOffTitle")}>
          {t("agency.msgOff")}
        </KitCallout>
      ) : null}

      <KitSection title={t("agency.msgMailTitle")} titleId="h-agency-mail" description={t("agency.msgMailHint")} data-agency-mail={mail ? "own" : "yallapp"}>
        <AgencyMailForms
          saved={mail ? { host: mail.host, port: String(mail.port), security: mail.security, username: mail.username, fromName: mail.fromName, fromAddress: mail.fromAddress, replyTo: mail.replyTo ?? "" } : null}
          allowPlain={!isProduction()}
          disabled={!mayAct || !on}
          mayRemove={mayAct}
        />
      </KitSection>

      <KitSection title={t("agency.msgWhatsappTitle")} titleId="h-agency-whatsapp" description={t("agency.msgWhatsappHint")} data-agency-whatsapp={whatsapp ? "own" : "yallapp"}>
        <AgencyWhatsappForms saved={whatsapp ? { keyLast4: whatsapp.keyLast4, instanceId: whatsapp.instanceId ?? "" } : null} disabled={!mayAct || !on} mayRemove={mayAct} />
      </KitSection>

      <p className="m-0 max-w-2xl text-[13.5px] text-(--sp-muted)">{t("agency.msgClientFirst")}</p>
    </KitPage>
  );
}
