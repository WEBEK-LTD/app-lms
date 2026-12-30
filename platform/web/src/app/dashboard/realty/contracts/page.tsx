export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import type { DashKey } from "@/i18n/dashboard";
import { addDays, utcToLocal } from "@/lib/bookings/time";
import { dashboardText } from "@/lib/dashboard-lang";
import { realtyPage, realtyPeople, settingsOf } from "@/lib/realty/access";
import { realtyMoney } from "@/lib/realty/pricing";
import { getRealtyStore } from "@/lib/realty/store/server";
import { REALTY_CONTRACT_STATUSES } from "@/lib/realty/types";
import { Card, Empty, NotRealty, RealtyPage } from "../parts";
import { PaidButton } from "./work";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("realty.contracts") };
}

/** Payments shown: late ones, and those of the next days. */
const AHEAD_DAYS = 30;

/** 310 The office's contracts, and the money that is due on them. */
export default async function RealtyContractsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const desk = await realtyPage("messages");
  const { t, lang, date } = await dashboardText();
  if (!desk) return <NotRealty title={t("realty.contracts")} t={t} />;
  const store = await getRealtyStore();
  const app = desk.app.id;
  const settings = await settingsOf(desk.app);
  const today = utcToLocal(new Date(), settings.timeZone).date;
  const [all, due, people] = await Promise.all([store.listContracts({ appId: app, ...(desk.all ? {} : { agentId: desk.me ?? "" }) }), store.listInstalments({ appId: app, open: true, dueBy: addDays(today, AHEAD_DAYS), limit: 500 }), realtyPeople(desk.context)]);
  const { status: asked } = await searchParams;
  const status = REALTY_CONTRACT_STATUSES.find((s) => s === asked);
  const shown = status ? all.filter((c) => c.status === status) : all.filter((c) => c.status !== "cancelled");
  const of = new Map(all.map((c) => [c.id, c]));
  const nameOf = new Map(people.map((p) => [p.id, p.name]));
  // Someone who sees only their own hears only of theirs.
  const payments = due.filter((p) => of.has(p.contractId));
  const late = payments.filter((p) => p.dueOn < today);
  const money = (cents: number, short = false) => realtyMoney(cents, settings.currency, lang, short);
  const sum = (list: { amountCents: number }[]) => list.reduce((n, p) => n + p.amountCents, 0);
  const day = (iso: string) => date(new Date(`${iso}T12:00:00Z`), { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  return (
    <RealtyPage title={t("realty.contracts")} intro={t("realty.contractsIntro")}>
      {all.length === 0 ? (
        <Empty
          title={t("realty.noContracts")}
          action={
            <Link href="/dashboard/realty/clients" className="rl-btn">
              {t("realty.clients")}
            </Link>
          }
        >
          {t("realty.noContractsText")}
        </Empty>
      ) : (
        <>
          <ul className="rl-stats">
            <li className="rl-card rl-stat">
              <b>{all.filter((c) => c.status === "signed").length}</b>
              <span>{t("realty.contractsSigned")}</span>
            </li>
            <li className="rl-card rl-stat">
              <b className="!text-[24px]">{money(sum(payments) - sum(late), true)}</b>
              <span>{t("realty.dueSoon", { days: AHEAD_DAYS })}</span>
            </li>
            <li className="rl-card rl-stat" data-late={late.length ? "" : undefined}>
              <b className="!text-[24px]">{money(sum(late), true)}</b>
              <span>{t("realty.lateMoney")}</span>
            </li>
          </ul>
          {payments.length ? (
            <Card title={t("realty.paymentsDue")}>
              <ul className="m-0 list-none divide-y divide-(--sp-line) p-0">
                {payments.slice(0, 100).map((p) => {
                  const c = of.get(p.contractId)!;
                  return (
                    <li key={p.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3.5 first:pt-0 last:pb-0">
                      <div className="min-w-0 flex-[1_1_240px]">
                        <Link href={`/dashboard/realty/contracts/${c.id}`} className="text-[16px] font-bold text-(--sp-ink)">
                          <bdi>{c.clientName}</bdi>
                        </Link>
                        <p className="m-0 text-[14.5px] text-(--sp-muted)">
                          <bdi>{[c.unit, c.project].filter(Boolean).join(" · ")}</bdi>
                        </p>
                      </div>
                      <div className="text-end">
                        <p className="m-0 text-[16px] font-semibold tabular-nums">{money(p.amountCents)}</p>
                        <p className={`m-0 text-[14px] ${p.dueOn < today ? "rl-late" : "text-(--sp-muted)"}`}>{p.dueOn < today ? t("realty.lateOn", { day: day(p.dueOn) }) : day(p.dueOn)}</p>
                      </div>
                      {desk.all ? <PaidButton contractId={c.id} id={p.id} paid={false} /> : null}
                    </li>
                  );
                })}
              </ul>
            </Card>
          ) : null}
          <nav aria-label={t("realty.contracts")} className="flex flex-wrap gap-2">
            <Link href="/dashboard/realty/contracts" className="rl-chip" aria-current={status ? undefined : "page"}>
              {t("realty.all")}
            </Link>
            {REALTY_CONTRACT_STATUSES.map((s) => (
              <Link key={s} href={`/dashboard/realty/contracts?status=${s}`} className="rl-chip" aria-current={status === s ? "page" : undefined}>
                {t(`realty.contract_${s}` as DashKey)} {all.filter((c) => c.status === s).length}
              </Link>
            ))}
          </nav>
          {shown.length ? (
            <ul className="rl-card m-0 flex list-none flex-col divide-y divide-(--sp-line) p-0">
              {shown.map((c) => (
                <li key={c.id}>
                  <Link href={`/dashboard/realty/contracts/${c.id}`} className="grid gap-x-4 gap-y-0.5 px-5 py-3.5 text-(--sp-ink) no-underline hover:bg-(--sp-soft) sm:grid-cols-[1.4fr_1.4fr_1fr_1fr] sm:items-center">
                    <b className="text-[16px] break-words">
                      <bdi>{c.clientName}</bdi>
                    </b>
                    <span className="text-[14.5px]">
                      <bdi>{[c.unit, c.project].filter(Boolean).join(" · ")}</bdi>
                    </span>
                    <span className="text-[14.5px] text-(--sp-muted)">
                      {t(`realty.contract_${c.status}` as DashKey)}
                      {desk.all && c.agentId ? ` · ${nameOf.get(c.agentId) ?? t("realty.someone")}` : null}
                    </span>
                    <span className="text-[15px] font-semibold tabular-nums sm:text-end">{money(c.priceCents)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rl-card m-0 px-6 py-10 text-center text-[15px] text-(--sp-muted)">{t("realty.noMatch")}</p>
          )}
        </>
      )}
    </RealtyPage>
  );
}
