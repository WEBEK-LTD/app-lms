export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import { formatCents } from "@/lib/catalog/money";
import { dashboardText } from "@/lib/dashboard-lang";
import { hsPage, hsPictureUrl, settingsOf } from "@/lib/home-services/access";
import { readHsReport, walletsOf } from "@/lib/home-services/report";
import { getHomeServicesStore } from "@/lib/home-services/store/server";
import { orderReference } from "@/lib/home-services/views";
import { dayAndTime } from "@/lib/realty/words";
import { Card, Empty, Face, HsPage, NotHs, Stats } from "../parts";
import { MoneyForm } from "./work";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("homeServices.wallets") };
}

/** 331 What is between the company and each professional: its share of the cash they took, their part of the cards it took, and what changed hands. */
export default async function HsMoneyPage() {
  const desk = await hsPage("settings");
  const text = await dashboardText();
  const { t, lang } = text;
  if (!desk) return <NotHs title={t("homeServices.wallets")} t={t} />;
  const hs = await getHomeServicesStore();
  const app = desk.app.id;
  const now = new Date();
  const settings = await settingsOf(desk.app);
  const [pros, balances, rows, month] = await Promise.all([hs.listPros(app), hs.balances(app), hs.listMoney({ appId: app, limit: 60 }), readHsReport(hs, app, "month", now, settings.timeZone)]);
  const money = (cents: number) => formatCents(cents, settings.currency, lang);
  const { owed, owing } = walletsOf(balances);
  const proOf = new Map(pros.map((p) => [p.id, p]));
  const open = pros.filter((p) => (balances.get(p.id) ?? 0) !== 0).sort((a, b) => Math.abs(balances.get(b.id)!) - Math.abs(balances.get(a.id)!));
  return (
    <HsPage title={t("homeServices.wallets")} intro={t("homeServices.walletsText")}>
      <Stats
        items={[
          { value: money(owing), label: t("homeServices.stat_owesUs"), late: owing > 0 },
          { value: money(owed), label: t("homeServices.stat_weOwe") },
          { value: money(month.shareCents), label: t("homeServices.stat_shareMonth") },
        ]}
      />
      {open.length === 0 ? (
        <Empty title={t("homeServices.allSettled")}>{t("homeServices.allSettledText")}</Empty>
      ) : (
        <Card>
          <ul className="hs-list">
            {open.map((p) => {
              const cents = balances.get(p.id)!;
              return (
                <li key={p.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4 first:pt-0 last:pb-0">
                  <Link href={`/dashboard/home-services/professionals/${p.id}`} className="flex min-w-0 items-center gap-4 text-(--sp-ink) no-underline">
                    <Face url={hsPictureUrl(p.photo)} name={p.name} />
                    <span className="min-w-0">
                      <b className="block text-[17px] font-bold">
                        <bdi>{p.name}</bdi>
                      </b>
                      <span className={`text-[14.5px] font-semibold ${cents < 0 ? "rl-late" : "text-(--sp-muted)"}`}>{t(cents < 0 ? "homeServices.owesUs" : "homeServices.weOwe", { amount: money(Math.abs(cents)) })}</span>
                    </span>
                  </Link>
                  <MoneyForm proId={p.id} owed={cents} small />
                </li>
              );
            })}
          </ul>
        </Card>
      )}
      {rows.length > 0 ? (
        <Card title={t("homeServices.moves")}>
          <ul className="hs-list">
            {rows.map((r) => (
              <li key={r.id} className="flex justify-between gap-4 py-3 text-[15px]">
                <span className="min-w-0">
                  <b className="font-bold">
                    <bdi>{proOf.get(r.proId)?.name ?? "—"}</bdi>
                  </b>
                  <span className="block text-[14px] text-(--sp-muted)">
                    <bdi>{r.note ?? t(r.kind === "job" ? (r.cents < 0 ? "homeServices.row_share" : "homeServices.row_job") : r.cents < 0 ? "homeServices.row_gave" : "homeServices.row_took")}</bdi>
                    {r.orderId !== null ? ` · ${orderReference({ id: r.orderId })}` : ""} · {dayAndTime(text, r.at, now, settings.timeZone)}
                  </span>
                </span>
                <b dir="ltr" className="self-center font-bold tabular-nums">
                  {money(r.cents)}
                </b>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </HsPage>
  );
}
