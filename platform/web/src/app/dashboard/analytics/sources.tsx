import { BarList, DataTable } from "@/components/analytics-report";
import { Icon } from "@/components/icon";
import { QrCode } from "@/components/qr-code";
import { btn } from "@/components/ui";
import { relabel } from "@/lib/analytics/localize";
import type { SourcesReport } from "@/lib/analytics/report";
import { CAMPAIGN_NAME, qrSvg, shareLinks } from "@/lib/analytics/share-links";
import type { DashboardText } from "@/lib/dashboard-lang";

export { CAMPAIGN_NAME, shareLinks };

const qrFile = (value: string): string => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qrSvg(value))}`;

function Names({ rows, head, caption, text }: { rows: { name: string; opens: number }[]; head: string; caption: string; text: DashboardText }) {
  return <DataTable caption={caption} head={[head, text.t("analytics.linkOpens")]} rows={rows.map((r) => [r.name, text.num(r.opens)])} />;
}

export function SourcesSection({ sources, text }: { sources: SourcesReport; text: DashboardText }) {
  const { t, lang } = text;
  if (sources.installs.length === 0 && sources.opens.length === 0) return <p className="m-0 text-sm text-muted">{t("analytics.noSources")}</p>;
  return (
    <div className="flex flex-col gap-5">
      <div className="grid items-start gap-6 [grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr))]">
        <div className="flex flex-col gap-2">
          <h3 className="m-0 text-sm font-semibold text-ink-3">{t("analytics.installStores")}</h3>
          <BarList items={relabel(sources.installs, text, "other")} label={t("analytics.installStores")} lang={lang} />
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="m-0 text-sm font-semibold text-ink-3">{t("analytics.opensBy")}</h3>
          <BarList items={sources.opens.map((s) => ({ ...s, label: t(`analytics.source.${s.key}`) }))} label={t("analytics.opensBy")} lang={lang} />
        </div>
      </div>
      {sources.campaigns.length === 0 ? (
        <p className="m-0 text-sm text-muted">{t("analytics.noCampaigns")}</p>
      ) : (
        <div className="grid items-start gap-6 [grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr))]">
          <Names rows={sources.campaigns} head={t("analytics.campaign")} caption={t("analytics.campaigns")} text={text} />
          {sources.referrers.length > 0 ? <Names rows={sources.referrers} head={t("analytics.referrer")} caption={t("analytics.referrers")} text={text} /> : null}
        </div>
      )}
    </div>
  );
}

export function ShareCard({ links, campaign, invalid, text }: { links: { link: string; qr: string }; campaign: string; invalid: boolean; text: DashboardText }) {
  const { t } = text;
  return (
    <div className="flex flex-wrap items-start gap-5">
      <QrCode value={links.qr} label={t("analytics.qrLabel", { link: links.qr })} size={152} />
      <div className="flex min-w-0 flex-1 flex-col gap-3 [min-width:min(260px,100%)]">
        <form action="/dashboard/analytics#share" className="flex flex-wrap items-end gap-2" aria-label={t("analytics.shareTitle")}>
          <label className="flex min-w-0 flex-col gap-1 text-xs font-semibold text-muted">
            {t("analytics.campaignName")}
            <input
              name="campaign"
              defaultValue={campaign}
              maxLength={40}
              pattern="[a-z0-9][a-z0-9._\-]{0,39}"
              aria-describedby="campaign-hint"
              aria-invalid={invalid || undefined}
              className="input input-sm h-9 w-[220px] max-w-full"
              dir="ltr"
            />
          </label>
          <button type="submit" className={`${btn.secondary} h-9 px-3 text-sm`}>
            {t("analytics.makeLink")}
          </button>
        </form>
        <p id="campaign-hint" className={`m-0 text-xs ${invalid ? "font-semibold text-danger" : "text-muted"}`}>
          {invalid ? t("analytics.campaignNameInvalid") : t("analytics.campaignNameHint")}
        </p>
        <dl className="m-0 grid gap-2 text-sm">
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs font-semibold text-muted">{t("analytics.appLink")}</dt>
            <dd className="m-0 break-all">
              <code dir="ltr" data-share="link">
                {links.link}
              </code>
            </dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs font-semibold text-muted">{t("analytics.qrLink")}</dt>
            <dd className="m-0 break-all">
              <code dir="ltr" data-share="qr">
                {links.qr}
              </code>
            </dd>
          </div>
        </dl>
        <a href={qrFile(links.qr)} download={`qr-${campaign || "app"}.svg`} className={`${btn.secondary} h-10 self-start px-3 text-sm`}>
          <Icon name="download" size={20} />
          {t("analytics.downloadQr")}
        </a>
      </div>
    </div>
  );
}
