export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import type { DashKey } from "@/i18n/dashboard";
import { dashboardText } from "@/lib/dashboard-lang";
import { realtyPage, realtyPeople, settingsOf } from "@/lib/realty/access";
import { getRealtyStore } from "@/lib/realty/store/server";
import type { RealtyViewing } from "@/lib/realty/types";
import { dayAndTime } from "@/lib/realty/words";
import { Card, Empty, NotRealty, RealtyPage } from "../parts";
import { VisitAnswers } from "./work";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("realty.visits") };
}

/** 310 The office's visits: those to agree to, the ones ahead, and what became of those whose time passed. */
export default async function RealtyVisitsPage() {
  const desk = await realtyPage("messages");
  const text = await dashboardText();
  const { t } = text;
  if (!desk) return <NotRealty title={t("realty.visits")} t={t} />;
  const store = await getRealtyStore();
  const app = desk.app.id;
  const now = new Date();
  const [settings, people, visits] = await Promise.all([
    settingsOf(desk.app),
    realtyPeople(desk.context),
    store.listViewings({ appId: app, ...(desk.all ? {} : { agentId: desk.me ?? "" }), from: new Date(now.getTime() - 60 * 86_400_000), limit: 1000 }),
  ]);
  const leads = new Map((await Promise.all([...new Set(visits.map((v) => v.leadId))].map((id) => store.getLead(app, id)))).flatMap((l) => (l ? [[l.id, l] as const] : [])));
  const nameOf = new Map(people.map((p) => [p.id, p.name]));
  const open = (v: RealtyViewing) => v.status === "requested" || v.status === "confirmed";
  const by = (dir: 1 | -1) => (a: RealtyViewing, b: RealtyViewing) => (a.at.getTime() - b.at.getTime()) * dir;
  const asked = visits.filter((v) => v.status === "requested" && v.at > now).sort(by(1));
  const ahead = visits.filter((v) => v.status === "confirmed" && v.at > now).sort(by(1));
  const passed = visits.filter((v) => open(v) && v.at <= now).sort(by(-1));
  const before = visits.filter((v) => !open(v)).sort(by(-1)).slice(0, 40);

  const row = (v: RealtyViewing, answers?: ReactNode) => {
    const lead = leads.get(v.leadId);
    return (
      <li key={v.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4 first:pt-0 last:pb-0">
        <div className="min-w-0 flex-[1_1_260px]">
          <p className="m-0 text-[17px] font-bold">{dayAndTime(text, v.at, now, settings.timeZone)}</p>
          <p className="m-0 mt-0.5 text-[15px]">
            <bdi>{v.what}</bdi>
          </p>
          <p className="m-0 mt-0.5 text-[14.5px] text-(--sp-muted)">
            <Link href={`/dashboard/realty/clients/${v.leadId}`} className="font-semibold text-(--rl-ink)">
              <bdi>{lead?.name ?? t("realty.client")}</bdi>
            </Link>
            {lead?.phone ? (
              <>
                {" · "}
                <a href={`tel:${lead.phone}`} dir="ltr" className="text-(--sp-muted)">
                  {lead.phone}
                </a>
              </>
            ) : null}
            {desk.all ? ` · ${lead?.agentId ? (nameOf.get(lead.agentId) ?? t("realty.someone")) : t("realty.nobody")}` : null}
          </p>
          {v.note ? <p className="m-0 mt-1 text-[14.5px] leading-relaxed break-words">{v.note}</p> : null}
        </div>
        {answers ?? <span className={`text-[14.5px] font-semibold ${v.status === "missed" ? "rl-late" : "text-(--sp-muted)"}`}>{t(`realty.visit_${v.status}` as DashKey)}</span>}
      </li>
    );
  };
  const list = (title: string, items: RealtyViewing[], answers?: Parameters<typeof VisitAnswers>[0]["answers"]) =>
    items.length ? (
      <Card title={`${title} (${items.length})`}>
        <ul className="m-0 list-none divide-y divide-(--sp-line) p-0">{items.map((v) => row(v, answers ? <VisitAnswers id={v.id} answers={answers} /> : undefined))}</ul>
      </Card>
    ) : null;
  return (
    <RealtyPage title={t("realty.visits")}>
      {visits.length === 0 ? (
        <Empty title={t("realty.noVisits")}>{t("realty.noVisitsText")}</Empty>
      ) : (
        <>
          {list(t("realty.visitsAsked"), asked, ["confirmed", "cancelled"])}
          {list(t("realty.visitsPassed"), passed, ["done", "missed"])}
          {list(t("realty.visitsAhead"), ahead, ["cancelled"])}
          {list(t("realty.visitsBefore"), before)}
        </>
      )}
    </RealtyPage>
  );
}
