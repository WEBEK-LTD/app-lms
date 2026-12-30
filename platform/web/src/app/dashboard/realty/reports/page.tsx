export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import type { DashKey } from "@/i18n/dashboard";
import { dashboardText } from "@/lib/dashboard-lang";
import { realtyPage, realtyPeople, settingsOf } from "@/lib/realty/access";
import { realtyMoney } from "@/lib/realty/pricing";
import { periodOf, REALTY_PERIODS, reportOf } from "@/lib/realty/report";
import { getRealtyStore } from "@/lib/realty/store/server";
import { CommissionButton } from "../contracts/work";
import { Card, NotRealty, RealtyPage } from "../parts";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("realty.reports") };
}

/** 310 How the office is doing: its clients and where they came from, what each of the team did and sold, and the commissions still to pay. */
export default async function RealtyReportsPage({ searchParams }: { searchParams: Promise<{ period?: string }> }) {
  const desk = await realtyPage("settings");
  const { t, lang } = await dashboardText();
  if (!desk) return <NotRealty title={t("realty.reports")} t={t} />;
  const asked = (await searchParams).period;
  const period = REALTY_PERIODS.find((p) => p === asked) ?? "month";
  const store = await getRealtyStore();
  const app = desk.app.id;
  const settings = await settingsOf(desk.app);
  const { from, to } = periodOf(period, new Date(), settings.timeZone);
  const [counts, contracts, signed, visits, people] = await Promise.all([
    store.leadCounts(app, from, to),
    store.listContracts({ appId: app, status: "signed", signedFrom: from, signedTo: to }),
    store.listContracts({ appId: app, status: "signed" }),
    store.listViewings({ appId: app, statuses: ["done"], from, to, limit: 5000 }),
    realtyPeople(desk.context),
  ]);
  const agents = new Map((await Promise.all([...new Set(visits.map((v) => v.leadId))].map((id) => store.getLead(app, id)))).flatMap((l) => (l ? [[l.id, l.agentId] as const] : [])));
  const report = reportOf(counts, contracts, visits.map((viewing) => ({ viewing, agentId: agents.get(viewing.leadId) ?? null })));
  const nameOf = new Map(people.map((p) => [p.id, p.name]));
  const who = (id: string | null) => (id === null ? t("realty.nobody") : (nameOf.get(id) ?? t("realty.someone")));
  const money = (cents: number, short = false) => realtyMoney(cents, settings.currency, lang, short);
  const owed = signed.filter((c) => c.commissionCents > 0 && c.commissionPaidAt === null);
  const most = Math.max(1, ...report.sources.map((s) => s.clients));
  return (
    <RealtyPage title={t("realty.reports")}>
      <nav aria-label={t("realty.reports")} className="flex flex-wrap gap-2">
        {REALTY_PERIODS.map((p) => (
          <Link key={p} href={`/dashboard/realty/reports?period=${p}`} className="rl-chip" aria-current={p === period ? "page" : undefined}>
            {t(`realty.period_${p}`)}
          </Link>
        ))}
      </nav>
      <ul className="rl-stats">
        {(
          [
            ["clients", String(report.clients)],
            ["visits", String(report.visits)],
            ["contracts", String(report.contracts)],
            ["sold", money(report.soldCents, true)],
          ] as const
        ).map(([key, value]) => (
          <li key={key} className="rl-card rl-stat">
            <b className={key === "sold" ? "!text-[24px]" : undefined}>{value}</b>
            <span>{t(`realty.report_${key}`)}</span>
          </li>
        ))}
      </ul>
      <Card title={t("realty.reportTeam")}>
            {report.agents.length ? (
              <div className="-mx-2 overflow-x-auto px-2">
                <table className="w-full min-w-[520px] border-collapse text-[15px]">
                  <thead>
                    <tr className="text-[13.5px] text-(--sp-muted)">
                      {(["agent", "report_clients", "report_visits", "report_contracts", "report_sold", "commission"] as const).map((k, i) => (
                        <th key={k} scope="col" className={`py-2 font-semibold ${i ? "text-end" : "text-start"}`}>
                          {t(`realty.${k}`)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {report.agents.map((a) => (
                      <tr key={a.agentId ?? "-"} className="border-t border-(--sp-line)">
                        <th scope="row" className="py-3 text-start font-bold">
                          <bdi>{who(a.agentId)}</bdi>
                        </th>
                        {[a.clients, a.visits, a.contracts, money(a.soldCents, true), money(a.commissionCents)].map((v, i) => (
                          <td key={i} className="py-3 ps-4 text-end tabular-nums">
                            {v}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="m-0 text-[15px] text-(--sp-muted)">{t("realty.reportNothing")}</p>
            )}
          </Card>
      <div className="rl-two">
        <div>
          <Card title={t("realty.commissionsOwed")}>
            {owed.length ? (
              <ul className="m-0 list-none divide-y divide-(--sp-line) p-0">
                {owed.slice(0, 100).map((c) => (
                  <li key={c.id} className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0 flex-[1_1_200px]">
                      <p className="m-0 text-[16px] font-bold">
                        <bdi>{who(c.agentId)}</bdi>
                      </p>
                      <Link href={`/dashboard/realty/contracts/${c.id}`} className="text-[14.5px] text-(--sp-muted)">
                        <bdi>{[c.unit, c.project, c.clientName].filter(Boolean).join(" · ")}</bdi>
                      </Link>
                    </div>
                    <span className="text-[16px] font-semibold tabular-nums">{money(c.commissionCents)}</span>
                    <CommissionButton id={c.id} paid={false} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="m-0 text-[15px] text-(--sp-muted)">{t("realty.commissionsNone")}</p>
            )}
          </Card>
        </div>
        <div>
          <Card title={t("realty.reportSources")}>
            {report.sources.length ? (
              <ul className="m-0 flex list-none flex-col gap-4 p-0">
                {report.sources.map((s) => (
                  <li key={s.source}>
                    <div className="flex justify-between gap-3 text-[15px]">
                      <span className="font-semibold">{t(`realty.source_${s.source}` as DashKey)}</span>
                      <span className="tabular-nums">
                        {s.clients}
                        {s.won ? <span className="text-(--sp-muted)"> · {t("realty.reportWon", { count: s.won })}</span> : null}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-(--rl-ground)" aria-hidden="true">
                      <div className="h-full rounded-full bg-(--rl)" style={{ width: `${(s.clients / most) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="m-0 text-[15px] text-(--sp-muted)">{t("realty.reportNothing")}</p>
            )}
          </Card>
        </div>
      </div>
    </RealtyPage>
  );
}
