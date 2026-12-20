import type { Metadata } from "next";
import Link from "next/link";
import { openAgencyClientAction } from "@/app/actions/agency";
import { SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import { KitCallout, KitEmpty, KitHeader, KitList, KitPage, KitRow, KitSection, KitStatus, KitThumb, kit } from "@/components/studio-page";
import { agencyBilling } from "@/lib/agencies/billing";
import { agencyOverview, searchAgencyClients, type AgencyAppRow } from "@/lib/agencies/service";
import { dashboardText } from "@/lib/dashboard-lang";
import { getStore } from "@/lib/data";
import { ACCOUNT_STATE_LABEL } from "@/lib/license/status";
import { loadAgencyPage } from "../load";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("agency.clients") };
}

const TONES = { active: "success", pending: "warn", expired: "danger", suspended: "neutral" } as const;

/** 92.3 Dashboard › Agency › Clients: every account under the agency, searched by name, email, WhatsApp or app, each one opened as the agency. */
export default async function AgencyClientsPage({ searchParams }: PageProps<"/agency/clients">) {
  const { agency, mayAct } = await loadAgencyPage();
  const { t, k, date } = await dashboardText();
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.slice(0, 100) : "";
  const added = typeof params.added === "string" ? params.added.slice(0, 120) : "";
  const paid = typeof params.paid === "string" ? params.paid.slice(0, 120) : "";
  const store = await getStore();
  const [overview, billing] = await Promise.all([agencyOverview(store, agency, new Date()), agencyBilling(store)]);
  // 92.5 The agency pays its clients' plans here once the team turned a way on.
  const mayPay = mayAct && (billing.balance || billing.perApp);
  const rows = searchAgencyClients(overview.clients, query);
  const appName = (app: AgencyAppRow) => (app.name === "Untitled app" ? k("Untitled app") : app.name);
  const planLine = (app: AgencyAppRow) =>
    !app.license ? t("agency.noPlan") : (app.daysLeft ?? 0) < 0 ? t("agency.endedOn", { date: date(app.license.expiresAt) }) : t("agency.endsOn", { date: date(app.license.expiresAt) });

  return (
    <KitPage>
      <KitHeader
        title={t("agency.clients")}
        description={t("agency.clientsHint")}
        back={{ href: "/agency", label: agency.name }}
        actions={
          mayAct ? (
            <Link href="/agency/clients/new" className={kit.main}>
              <Icon name="person_add" size={19} />
              {t("agency.add")}
            </Link>
          ) : null
        }
      />
      {added ? (
        <KitCallout icon="check_circle" tone="success" role="status">
          {t("agency.added", { name: added })}
        </KitCallout>
      ) : null}
      {paid ? (
        <KitCallout icon="check_circle" tone="success" role="status">
          {t("agency.paidDone", { name: paid })}
        </KitCallout>
      ) : null}
      <form role="search" action="/agency/clients" className="flex flex-wrap items-center gap-2">
        <label htmlFor="agency-q" className="sr-only">
          {t("agency.search")}
        </label>
        <input id="agency-q" name="q" type="search" defaultValue={query} placeholder={t("agency.searchPlaceholder")} className={`${kit.field} min-w-[240px] flex-1 cursor-text pe-3`} />
        <button type="submit" className={kit.quiet}>
          <Icon name="search" size={18} />
          {t("agency.searchButton")}
        </button>
      </form>
      <KitSection title={t("agency.clients")} titleId="agency-client-list" flush data-agency-clients="">
        {rows.length ? (
          <KitList label={t("agency.clients")}>
            {rows.map((row) => (
              <KitRow
                key={row.client.id}
                data-agency-client={row.client.id}
                media={<KitThumb src={row.apps[0]?.app.iconAssetId ? `/api/v1/assets/${row.apps[0].app.iconAssetId}` : null} icon="storefront" size={44} />}
                title={row.owner.name}
                meta={
                  <span className="flex flex-col gap-1">
                    <span dir="ltr" className="w-fit">
                      {row.owner.email} · {row.client.whatsapp}
                    </span>
                    {row.apps.length ? (
                      <span className="flex flex-wrap gap-1.5">
                        {row.apps.map((app) => (
                          <span key={app.app.id} className="inline-flex items-center gap-1.5" data-agency-app={app.app.id}>
                            <KitStatus tone={TONES[app.state]}>
                              {appName(app)} · {k(ACCOUNT_STATE_LABEL[app.state])}
                            </KitStatus>
                            <span className="text-[12.5px]">{planLine(app)}</span>
                            {mayPay ? (
                              <Link href={`/agency/pay?app=${encodeURIComponent(app.app.id)}`} className="text-[12.5px] font-semibold text-accent" data-agency-pay-link={app.app.id}>
                                {t("agency.pay")}
                              </Link>
                            ) : null}
                            {mayAct ? (
                              <Link href={`/agency/templates?app=${encodeURIComponent(app.app.id)}#copy`} className="text-[12.5px] font-semibold text-accent" data-agency-copy-link={app.app.id}>
                                {t("agency.copyApp")}
                              </Link>
                            ) : null}
                          </span>
                        ))}
                      </span>
                    ) : (
                      <span>{t("agency.appsCount", { count: 0 })}</span>
                    )}
                  </span>
                }
                actions={
                  mayAct ? (
                    <form action={openAgencyClientAction}>
                      <input type="hidden" name="clientId" value={row.client.id} />
                      <SubmitButton variant="pill" className="h-9">
                        <Icon name="login" size={17} />
                        <span aria-hidden="true">{t("agency.open")}</span>
                        <span className="sr-only">{t("agency.openLabel", { name: row.owner.name })}</span>
                      </SubmitButton>
                    </form>
                  ) : null
                }
              />
            ))}
          </KitList>
        ) : query ? (
          <p className="m-0 px-5 pt-1 pb-5 text-sm text-(--sp-muted)">{t("agency.clientsNoMatch", { query })}</p>
        ) : (
          <KitEmpty icon="groups" title={t("agency.clientsNone")}>
            {t("agency.clientsNoneText")}
          </KitEmpty>
        )}
      </KitSection>
    </KitPage>
  );
}
