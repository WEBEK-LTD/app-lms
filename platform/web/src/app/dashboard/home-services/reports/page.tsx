export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import { formatCents } from "@/lib/catalog/money";
import { dashboardText } from "@/lib/dashboard-lang";
import { hsPage, hsPictureUrl, settingsOf } from "@/lib/home-services/access";
import { HS_PERIODS, readHsReport, type HsLine } from "@/lib/home-services/report";
import { getHomeServicesStore } from "@/lib/home-services/store/server";
import type { HsPicture } from "@/lib/home-services/types";
import { Card, Empty, Face, HsPage, NotHs, Stats } from "../parts";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("homeServices.reports") };
}

/** 331 How the company does: its sales and its share day by day, and how each service and each professional does. */
export default async function HsReportsPage({ searchParams }: { searchParams: Promise<{ period?: string }> }) {
  const desk = await hsPage("settings");
  const { t, lang } = await dashboardText();
  if (!desk) return <NotHs title={t("homeServices.reports")} t={t} />;
  const asked = (await searchParams).period;
  const period = HS_PERIODS.find((p) => p === asked) ?? "month";
  const hs = await getHomeServicesStore();
  const app = desk.app.id;
  const settings = await settingsOf(desk.app);
  const [report, services, pros] = await Promise.all([readHsReport(hs, app, period, new Date(), settings.timeZone), hs.listServices(app), hs.listPros(app)]);
  const money = (cents: number) => formatCents(cents, settings.currency, lang);
  // A bar a day, a week once there are many, so each can be seen on a phone.
  const step = report.days.length > 45 ? 7 : 1;
  const bars = report.days.flatMap((d, i) => (i % step ? [] : [{ day: d.day, salesCents: report.days.slice(i, i + step).reduce((sum, x) => sum + x.salesCents, 0) }]));
  const most = Math.max(1, ...bars.map((d) => d.salesCents));
  const stars = (l: { starsSum: number; starsCount: number }) => (l.starsCount ? `★ ${(l.starsSum / l.starsCount).toFixed(1)}` : "—");
  const day = new Intl.DateTimeFormat(lang, { day: "numeric", month: "short", timeZone: "UTC" });
  const table = (title: string, lines: HsLine[], who: Map<number, { name: string; picture: HsPicture | null }>, people: boolean) => (
    <Card title={title}>
      <div className="-mx-2 overflow-x-auto px-2">
        <table className="w-full min-w-[620px] border-collapse text-[15px]">
          <thead>
            <tr className="text-[13.5px] text-(--sp-muted)">
              {([people ? "pro" : "service", "col_requests", "col_done", "col_off", "col_rating", "col_sales", "share"] as const).map((k, i) => (
                <th key={k} scope="col" className={`py-2 font-semibold ${i ? "ps-4 text-end" : "text-start"}`}>
                  {t(`homeServices.${k}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lines.map((l) => {
              const of = who.get(l.id);
              return (
                <tr key={l.id} className="border-t border-(--sp-line)">
                  <th scope="row" className="py-2.5 text-start font-bold">
                    <span className="flex items-center gap-3">
                      <Face url={hsPictureUrl(of?.picture ?? null)} name={of?.name ?? "?"} size={40} radius={14} />
                      <bdi>{of?.name ?? "—"}</bdi>
                    </span>
                  </th>
                  {[l.requests, l.done, l.cancelled, stars(l), money(l.salesCents), money(l.shareCents)].map((v, i) => (
                    <td key={i} className="py-2.5 ps-4 text-end tabular-nums">
                      {v}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
  return (
    <HsPage title={t("homeServices.reports")}>
      <nav aria-label={t("homeServices.reports")} className="flex flex-wrap gap-2">
        {HS_PERIODS.map((p) => (
          <Link key={p} href={`/dashboard/home-services/reports?period=${p}`} className="rl-chip" aria-current={p === period ? "page" : undefined}>
            {t(`homeServices.period_${p}`)}
          </Link>
        ))}
      </nav>
      <Stats
        items={[
          { value: money(report.salesCents), label: t("homeServices.stat_sales_all") },
          { value: money(report.shareCents), label: t("homeServices.share") },
          { value: report.done, label: t("homeServices.stat_jobs") },
          { value: report.rate === null ? "—" : `${report.rate}%`, label: t("homeServices.stat_rate") },
          { value: stars(report), label: t("homeServices.stat_rating") },
          { value: report.warranty, label: t("homeServices.stat_warranty") },
        ]}
      />
      {report.requests === 0 && report.done === 0 ? (
        <Empty title={t("homeServices.noReport")}>{t("homeServices.noReportText")}</Empty>
      ) : (
        <>
          <Card title={t("homeServices.salesByDay")}>
            <div className="hs-days" role="img" aria-label={t("homeServices.salesByDayAlt", { total: money(report.salesCents) })}>
              {bars.map((d) => (
                <i key={d.day} data-none={d.salesCents === 0 || undefined} style={{ height: `${Math.max(2, (d.salesCents / most) * 100)}%` }} title={`${day.format(new Date(`${d.day}T00:00:00Z`))}: ${money(d.salesCents)}`} />
              ))}
            </div>
            <p className="m-0 flex justify-between text-[13.5px] text-(--sp-muted)">
              <span>{report.days[0] ? day.format(new Date(`${report.days[0].day}T00:00:00Z`)) : ""}</span>
              <span>{report.days.length ? day.format(new Date(`${report.days.at(-1)!.day}T00:00:00Z`)) : ""}</span>
            </p>
          </Card>
          {table(t("homeServices.byPro"), report.pros, new Map(pros.map((p) => [p.id, { name: p.name, picture: p.photo }])), true)}
          {table(t("homeServices.byService"), report.services, new Map(services.map((s) => [s.id, { name: s.name.text, picture: s.image }])), false)}
        </>
      )}
    </HsPage>
  );
}
