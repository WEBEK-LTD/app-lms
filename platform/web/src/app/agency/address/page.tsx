import type { Metadata } from "next";
import { saveAgencyAddressAction } from "@/app/actions/agency-address";
import { Field, SubmitButton } from "@/components/form";
import { KitCallout, KitHeader, KitPage, KitSection, kit } from "@/components/studio-page";
import { AGENCY_DOMAIN_TARGET, suggestSubdomain } from "@/lib/agencies/address";
import { whiteLabelOn } from "@/lib/agencies/brand";
import { loadAgencyTiers } from "@/lib/agencies/tiers";
import { dashboardText } from "@/lib/dashboard-lang";
import { getStore } from "@/lib/data";
import { agencyAddressDomain } from "@/lib/env";
import { loadAgencyPage } from "../load";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("agency.addressTitle") };
}

const ERROR_KEY = {
  paused: "agency.brandErrPaused",
  off: "agency.addressErrOff",
  busy: "agency.errBusy",
  noBase: "agency.addressErrNoBase",
  subdomain: "agency.addressErrSubdomain",
  domain: "agency.addressErrDomain",
  ours: "agency.addressErrOurs",
  taken: "agency.addressErrTaken",
} as const;

const SAVED_KEY = { subdomain: "agency.addressSavedReady", domain: "agency.addressSavedDomain", removeDomain: "agency.addressRemoved" } as const;

/**
 * 92.9 Agency › Your address: where its clients sign in and work, without
 * Yallapp in the address: its ready address of ours, and its own domain
 * (our team sets it up on our proxy, with its certificate).
 */
export default async function AgencyAddressPage({ searchParams }: PageProps<"/agency/address">) {
  const { agency, mayAct } = await loadAgencyPage();
  const { t } = await dashboardText();
  const store = await getStore();
  const params = await searchParams;
  const word = (name: string) => (typeof params[name] === "string" ? (params[name] as string).slice(0, 200) : "");
  const on = whiteLabelOn(agency, await loadAgencyTiers(store));
  const base = agencyAddressDomain();
  const ready = agency.subdomain && base ? `${agency.subdomain}.${base}` : null;
  const error = word("error") in ERROR_KEY ? t(ERROR_KEY[word("error") as keyof typeof ERROR_KEY]) : "";
  const saved = word("saved") in SAVED_KEY ? t(SAVED_KEY[word("saved") as keyof typeof SAVED_KEY]) : "";
  const disabled = !mayAct || !on;
  const typed = (intent: string) => (word("error") && word("value") && (intent === "domain" ? word("error") !== "subdomain" : word("error") === "subdomain") ? word("value") : "");

  return (
    <KitPage>
      <KitHeader title={t("agency.addressTitle")} description={t("agency.addressIntro")} back={{ href: "/agency", label: agency.name }} />
      {saved ? (
        <KitCallout icon="check_circle" tone="success" role="status">
          {saved}
        </KitCallout>
      ) : null}
      {error ? (
        <KitCallout icon="error" tone="danger" role="alert">
          {error}
        </KitCallout>
      ) : null}
      {!on ? (
        <KitCallout icon="info" title={t("agency.brandOffTitle")}>
          {t("agency.addressOff")}
        </KitCallout>
      ) : null}

      {base ? (
        <KitSection title={t("agency.addressReadyTitle")} titleId="h-agency-ready" description={t("agency.addressReadyHint")} data-agency-ready="">
          {ready ? (
            <p className="m-0 text-[15px] text-(--sp-ink)">
              {t("agency.addressReadyNow")}{" "}
              <a href={`https://${ready}/sign-in`} target="_blank" rel="noopener noreferrer" className="font-semibold" dir="ltr" data-agency-ready-link="">
                {ready}
              </a>
            </p>
          ) : null}
          <form action={saveAgencyAddressAction} className="flex max-w-xl flex-col gap-4">
            <input type="hidden" name="intent" value="subdomain" />
            <fieldset disabled={disabled} className="m-0 flex min-w-0 flex-col gap-4 border-0 p-0">
              <div className="flex flex-wrap items-end gap-2" dir="ltr">
                <div className="min-w-0 flex-[1_1_200px]">
                  <Field label={t("agency.addressReadyName")} name="subdomain" defaultValue={typed("subdomain") || agency.subdomain || suggestSubdomain(agency.name)} minLength={3} maxLength={30} required />
                </div>
                <span className="pb-2.5 text-[15px] font-semibold text-(--sp-muted)">.{base}</span>
              </div>
              <div>
                <SubmitButton>{t("agency.addressReadySave")}</SubmitButton>
              </div>
            </fieldset>
          </form>
        </KitSection>
      ) : null}

      <KitSection title={t("agency.addressDomainTitle")} titleId="h-agency-domain" description={t("agency.addressDomainHint")} data-agency-domain="">
        {agency.domain ? (
          <div className="flex flex-col gap-3">
            <p className="m-0 flex flex-wrap items-center gap-2 text-[15px] text-(--sp-ink)">
              <span className="font-semibold" dir="ltr">
                {agency.domain}
              </span>
              <span className={`rounded-md px-2 py-0.5 text-[12.5px] font-bold ${agency.domainLive ? "bg-success-bg text-success" : "bg-(--sp-soft) text-(--sp-ink-2)"}`} data-agency-domain-state={agency.domainLive ? "live" : "waiting"}>
                {agency.domainLive ? t("agency.addressLive") : t("agency.addressWaiting")}
              </span>
            </p>
            {!agency.domainLive ? (
              <div className={`${kit.card} flex flex-col gap-2 p-4 text-sm text-(--sp-ink-2)`}>
                <p className="m-0 font-semibold text-(--sp-ink)">{t("agency.addressDnsTitle")}</p>
                <p className="m-0">{t("agency.addressDnsText")}</p>
                <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 font-mono text-[13px]" dir="ltr">
                  <dt className="text-(--sp-muted)">Type</dt>
                  <dd className="m-0">CNAME</dd>
                  <dt className="text-(--sp-muted)">Name</dt>
                  <dd className="m-0 break-all">{agency.domain}</dd>
                  <dt className="text-(--sp-muted)">Value</dt>
                  <dd className="m-0">{AGENCY_DOMAIN_TARGET}</dd>
                </dl>
              </div>
            ) : null}
            <form action={saveAgencyAddressAction}>
              <input type="hidden" name="intent" value="removeDomain" />
              <SubmitButton variant="pill" disabled={!mayAct}>
                {t("agency.addressRemove")}
              </SubmitButton>
            </form>
          </div>
        ) : null}
        <form action={saveAgencyAddressAction} className="flex max-w-xl flex-col gap-4">
          <input type="hidden" name="intent" value="domain" />
          <fieldset disabled={disabled} className="m-0 flex min-w-0 flex-col gap-4 border-0 p-0">
            <Field label={agency.domain ? t("agency.addressDomainChange") : t("agency.addressDomainLabel")} name="domain" dir="ltr" placeholder="apps.example.com" defaultValue={typed("domain")} maxLength={191} required />
            <div>
              <SubmitButton>{t("agency.addressDomainSave")}</SubmitButton>
            </div>
          </fieldset>
        </form>
      </KitSection>
    </KitPage>
  );
}
