import type { Metadata } from "next";
import Link from "next/link";
import { copyAgencyAppAction } from "@/app/actions/agency-copy";
import { DefaultSelect } from "@/components/default-select";
import { Field, SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import { KitCallout, KitEmpty, KitHeader, KitList, KitPage, KitRow, KitSection, KitThumb, kit } from "@/components/studio-page";
import { agencyApp, agencyTemplates } from "@/lib/agencies/copy";
import { agencyOverview } from "@/lib/agencies/service";
import { dashboardText } from "@/lib/dashboard-lang";
import { getStore } from "@/lib/data";
import type { App } from "@/lib/data/types";
import { loadAgencyPage } from "../load";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("agency.templatesTitle") };
}

const ERROR_KEY = {
  paused: "agency.copyErrPaused",
  no_app: "agency.copyErrApp",
  not_theirs: "agency.copyErrTarget",
  name: "agency.copyErrName",
  too_many: "agency.copyErrTooMany",
  busy: "agency.errBusy",
} as const;

/**
 * 92.7 The agency's templates (the apps in its own account) and its
 * clients' apps, each one copied to a client or kept as a template: the
 * design, pages, content and pictures, never the client's people, orders,
 * secrets or plan.
 */
export default async function AgencyTemplatesPage({ searchParams }: PageProps<"/agency/templates">) {
  const { agency, mayAct } = await loadAgencyPage();
  const { t, k } = await dashboardText();
  const store = await getStore();
  const params = await searchParams;
  const word = (name: string) => (typeof params[name] === "string" ? (params[name] as string).slice(0, 60) : "");
  const [templates, overview, source, copied] = await Promise.all([
    agencyTemplates(store, agency),
    agencyOverview(store, agency, new Date()),
    word("app") ? agencyApp(store, agency, word("app")) : null,
    word("copied") ? agencyApp(store, agency, word("copied")) : null,
  ]);
  const name = (app: Pick<App, "appName">) => app.appName?.trim() || k("Untitled app");
  const ownerOf = (app: App) => (app.clientId === agency.clientId ? t("agency.templatesOwn") : (overview.clients.find((c) => c.client.id === app.clientId)?.owner.name ?? ""));
  const error = word("error") in ERROR_KEY ? t(ERROR_KEY[word("error") as keyof typeof ERROR_KEY]) : "";
  const copyLink = (app: App) =>
    mayAct ? (
      <Link href={`/agency/templates?${new URLSearchParams({ app: app.id }).toString()}#copy`} className={kit.row} data-agency-copy-link={app.id}>
        <Icon name="content_copy" size={16} />
        {app.clientId === agency.clientId ? t("agency.useTemplate") : t("agency.copyApp")}
      </Link>
    ) : null;

  return (
    <KitPage>
      <KitHeader title={t("agency.templatesTitle")} description={t("agency.templatesIntro")} back={{ href: "/agency", label: agency.name }} />
      {copied ? (
        <KitCallout icon="check_circle" tone="success" role="status">
          {copied.clientId === agency.clientId ? t("agency.copiedTemplate", { name: name(copied) }) : t("agency.copiedClient", { name: name(copied), client: ownerOf(copied) })}
          {word("media") ? ` ${t("agency.copiedMediaFailed")}` : ""}
        </KitCallout>
      ) : null}
      {error ? (
        <KitCallout icon="error" tone="danger" role="alert">
          {error}
        </KitCallout>
      ) : null}

      {source && mayAct ? (
        <KitSection id="copy" titleId="h-agency-copy" title={t("agency.copyTitle", { name: name(source) })} description={t("agency.copyHint")} data-agency-copy="">
          <form action={copyAgencyAppAction} className="flex max-w-xl flex-col gap-4">
            <input type="hidden" name="appId" value={source.id} />
            <Field label={t("agency.copyName")} name="name" defaultValue={t("agency.copyDefaultName", { name: name(source) }).slice(0, 60)} maxLength={60} required />
            <label className="flex flex-col gap-1.5 text-[13px] font-semibold text-(--sp-muted)">
              {t("agency.copyTo")}
              <DefaultSelect name="toClientId" defaultValue={source.clientId === agency.clientId ? (overview.clients[0]?.client.id ?? agency.clientId) : agency.clientId} className="h-10 rounded-lg border border-(--sp-line) bg-(--sp-surface) px-3 text-[15px] font-normal text-(--sp-ink)">
                <option value={agency.clientId}>{t("agency.copyToTemplates")}</option>
                {overview.clients.map((row) => (
                  <option key={row.client.id} value={row.client.id}>
                    {row.owner.name} ({row.owner.email})
                  </option>
                ))}
              </DefaultSelect>
            </label>
            <div>
              <SubmitButton>
                <Icon name="content_copy" size={18} />
                {t("agency.copyButton")}
              </SubmitButton>
            </div>
          </form>
        </KitSection>
      ) : null}

      <KitSection title={t("agency.templatesYours")} titleId="h-agency-templates" description={t("agency.templatesYoursHint")} flush data-agency-templates="">
        {templates.length ? (
          <KitList label={t("agency.templatesYours")}>
            {templates.map((app) => (
              <KitRow key={app.id} data-agency-template={app.id} media={<KitThumb src={app.iconAssetId ? `/api/v1/assets/${app.iconAssetId}` : null} icon="dashboard_customize" size={44} />} title={<bdi>{name(app)}</bdi>} actions={copyLink(app)} />
            ))}
          </KitList>
        ) : (
          <KitEmpty icon="dashboard_customize" title={t("agency.templatesNone")}>
            {t("agency.templatesNoneText")}
          </KitEmpty>
        )}
      </KitSection>

      <KitSection title={t("agency.templatesClients")} titleId="h-agency-client-apps" flush data-agency-client-apps="">
        {overview.clients.some((c) => c.apps.length) ? (
          <KitList label={t("agency.templatesClients")}>
            {overview.clients.flatMap((row) =>
              row.apps.map(({ app }) => (
                <KitRow
                  key={app.id}
                  data-agency-client-app={app.id}
                  media={<KitThumb src={app.iconAssetId ? `/api/v1/assets/${app.iconAssetId}` : null} icon="storefront" size={44} />}
                  title={<bdi>{name(app)}</bdi>}
                  meta={row.owner.name}
                  actions={copyLink(app)}
                />
              )),
            )}
          </KitList>
        ) : (
          <KitEmpty icon="apps" title={t("agency.templatesNoClientApps")} />
        )}
      </KitSection>
    </KitPage>
  );
}
