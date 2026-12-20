import type { Metadata } from "next";
import Link from "next/link";
import { openAgencyClientAction } from "@/app/actions/agency";
import { SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import { KitCallout, KitEmpty, KitHeader, KitHero, KitList, KitPage, KitRow, KitSection, KitStat, KitStatus, KitThumb, kit } from "@/components/studio-page";
import { agencyOverview, type AgencyAlert, type AgencyAppRow } from "@/lib/agencies/service";
import { dashboardText } from "@/lib/dashboard-lang";
import { getStore } from "@/lib/data";
import { ACCOUNT_STATE_LABEL } from "@/lib/license/status";
import { loadAgencyPage } from "./load";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("agency.title") };
}

const TONES = { active: "success", pending: "warn", expired: "danger", suspended: "neutral" } as const;

/**
 * 92.3 Dashboard › Agency: the agency's clients and their apps at a glance,
 * what needs the agency (plans ended, ending in 14 days, apps without a
 * plan), the renewals of the next 60 days, and each client's dashboard
 * opened as the agency.
 */
export default async function AgencyPage({ searchParams }: PageProps<"/agency">) {
  const { agency, tierName, discount, mayAct } = await loadAgencyPage();
  const { t, k, date } = await dashboardText();
  const now = new Date();
  const store = await getStore();
  const overview = await agencyOverview(store, agency, now);
  // 92.6 Clients' payments that wait for the agency: a transfer to confirm, or its part to pay.
  const toDo = (await store.listAgencySales({ agencyId: agency.id, limit: 100 })).filter((s) => (s.status === "pending" && s.method === "bank") || (s.status === "paid" && !s.planPaymentId)).length;
  const params = await searchParams;
  const attention = overview.counts.expired + overview.counts.ending + overview.counts.noPlan;
  const appIcon = (app: AgencyAppRow) => (app.app.iconAssetId ? `/api/v1/assets/${app.app.iconAssetId}` : null);
  const appName = (app: AgencyAppRow) => (app.name === "Untitled app" ? k("Untitled app") : app.name);
  const alertLine = (alert: AgencyAlert) =>
    alert.kind === "expired" ? t("agency.alertExpired", { days: Math.abs(alert.app.daysLeft ?? 0) }) : alert.kind === "ending" ? t("agency.alertEnding", { days: Math.max(0, alert.app.daysLeft ?? 0) }) : t("agency.alertNoPlan");
  const openButton = (clientId: string, name: string) =>
    mayAct ? (
      <form action={openAgencyClientAction}>
        <input type="hidden" name="clientId" value={clientId} />
        <SubmitButton variant="pill" className="h-9">
          <Icon name="login" size={17} />
          <span aria-hidden="true">{t("agency.open")}</span>
          <span className="sr-only">{t("agency.openLabel", { name })}</span>
        </SubmitButton>
      </form>
    ) : null;

  return (
    <KitPage>
      <KitHeader
        title={agency.name}
        description={t("agency.intro")}
        actions={
          mayAct ? (
            <Link href="/agency/clients/new" className={kit.main}>
              <Icon name="person_add" size={19} />
              {t("agency.add")}
            </Link>
          ) : null
        }
      />
      <div className="flex flex-wrap items-center gap-2" data-agency-tier={agency.tier}>
        <KitStatus tone="info" icon="workspace_premium">
          {t("agency.tier", { tier: tierName })}
        </KitStatus>
        <KitStatus tone="success" icon="sell">
          {t("agency.discount", { percent: discount })}
        </KitStatus>
      </div>
      {agency.status === "suspended" ? (
        <KitCallout icon="pause_circle" tone="warn" role="status">
          {t("agency.suspended")}
        </KitCallout>
      ) : null}
      {toDo ? (
        <KitCallout
          icon="payments"
          tone="warn"
          role="status"
          action={
            <Link href="/agency/selling" className={kit.quiet}>
              {t("agency.navSelling")}
            </Link>
          }
        >
          <span data-agency-sales-todo="">{t("agency.salesToDo", { count: toDo })}</span>
        </KitCallout>
      ) : null}
      {params.error === "not-yours" ? (
        <KitCallout icon="error" tone="danger" role="alert">
          {t("agency.notYours")}
        </KitCallout>
      ) : null}
      <KitHero
        label={t("agency.title")}
        stats={
          <>
            <KitStat label={t("agency.statClients")} value={overview.counts.clients} icon="groups" tone="accent" href="/agency/clients" />
            <KitStat label={t("agency.statApps")} value={overview.counts.apps} icon="apps" />
            <KitStat label={t("agency.statActive")} value={overview.counts.active} icon="check_circle" tone="success" />
            <KitStat label={t("agency.statAttention")} value={attention} icon="warning" tone={attention ? "warn" : "neutral"} hint={t("agency.statAttentionHint")} />
          </>
        }
      />
      <KitSection title={t("agency.alerts")} titleId="agency-alerts" flush data-agency-alerts="">
        {overview.alerts.length ? (
          <KitList label={t("agency.alerts")}>
            {overview.alerts.map((alert) => (
              <KitRow
                key={`${alert.kind}-${alert.app.app.id}`}
                data-agency-alert={alert.kind}
                media={<KitThumb src={appIcon(alert.app)} icon="apps" size={40} />}
                title={appName(alert.app)}
                badges={
                  <KitStatus tone={alert.kind === "expired" ? "danger" : "warn"} icon={alert.kind === "expired" ? "error" : alert.kind === "ending" ? "schedule" : "pending"}>
                    {k(ACCOUNT_STATE_LABEL[alert.app.state])}
                  </KitStatus>
                }
                meta={`${alert.client.owner.name} · ${alertLine(alert)}`}
                actions={openButton(alert.client.client.id, alert.client.owner.name)}
              />
            ))}
          </KitList>
        ) : (
          <p className="m-0 px-5 pt-1 pb-5 text-sm text-(--sp-muted)">{t("agency.alertsNone")}</p>
        )}
      </KitSection>
      <KitSection title={t("agency.renewals")} titleId="agency-renewals" description={t("agency.renewalsHint")} flush data-agency-renewals="">
        {overview.renewals.length ? (
          <KitList label={t("agency.renewals")}>
            {overview.renewals.map(({ client, app }) => (
              <KitRow
                key={app.app.id}
                data-agency-renewal={app.app.id}
                media={<KitThumb src={appIcon(app)} icon="apps" size={40} />}
                title={appName(app)}
                badges={<KitStatus tone={TONES[app.state]}>{k(ACCOUNT_STATE_LABEL[app.state])}</KitStatus>}
                meta={`${client.owner.name} · ${(app.daysLeft ?? 0) < 0 ? t("agency.endedOn", { date: date(app.license!.expiresAt) }) : t("agency.endsOn", { date: date(app.license!.expiresAt) })}`}
                actions={openButton(client.client.id, client.owner.name)}
              />
            ))}
          </KitList>
        ) : (
          <p className="m-0 px-5 pt-1 pb-5 text-sm text-(--sp-muted)">{t("agency.renewalsNone")}</p>
        )}
      </KitSection>
      <KitSection
        title={t("agency.clients")}
        titleId="agency-clients"
        description={t("agency.clientsHint")}
        flush
        actions={
          <Link href="/agency/clients" className={kit.quiet}>
            {t("agency.allClients")}
            <Icon name="arrow_forward" size={17} className="rtl:-scale-x-100" />
          </Link>
        }
      >
        {overview.clients.length ? (
          <KitList label={t("agency.clients")}>
            {overview.clients.slice(0, 8).map((row) => (
              <KitRow
                key={row.client.id}
                data-agency-client={row.client.id}
                media={<KitThumb src={row.apps[0] ? appIcon(row.apps[0]) : null} icon="storefront" size={40} />}
                title={row.owner.name}
                meta={row.owner.email}
                aside={<span className="text-[13px] text-(--sp-muted)">{t("agency.appsCount", { count: row.apps.length })}</span>}
                actions={openButton(row.client.id, row.owner.name)}
              />
            ))}
          </KitList>
        ) : (
          <KitEmpty
            icon="groups"
            title={t("agency.clientsNone")}
            action={
              mayAct ? (
                <Link href="/agency/clients/new" className={kit.main}>
                  <Icon name="person_add" size={19} />
                  {t("agency.add")}
                </Link>
              ) : null
            }
          >
            {t("agency.clientsNoneText")}
          </KitEmpty>
        )}
      </KitSection>
    </KitPage>
  );
}
