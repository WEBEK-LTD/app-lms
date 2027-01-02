export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatCents } from "@/lib/catalog/money";
import { dashboardText } from "@/lib/dashboard-lang";
import { hsPage, hsPictureUrl, paperLinks, settingsOf } from "@/lib/home-services/access";
import { getHomeServicesStore } from "@/lib/home-services/store/server";
import { hsTiles } from "@/lib/home-services/tiles";
import { HS_BUSY, type HsPicture } from "@/lib/home-services/types";
import { orderReference } from "@/lib/home-services/views";
import { dayAndTime } from "@/lib/realty/words";
import { Card, Face, HsPage, NotHs, Stars, State, Stats } from "../../parts";
import { ProForm } from "../form";
import { MoneyForm } from "../../money/work";
import { ProDecision, ProStatus } from "./work";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("homeServices.pro") };
}

/** 331 One professional: their papers to check, how they do, their wallet, and everything about them to change. */
export default async function HsProPage({ params }: { params: Promise<{ id: string }> }) {
  const desk = await hsPage("catalog");
  const text = await dashboardText();
  const { t, lang } = text;
  if (!desk) return <NotHs title={t("homeServices.pro")} t={t} />;
  const id = Number((await params).id);
  const hs = await getHomeServicesStore();
  const app = desk.app.id;
  const pro = Number.isSafeInteger(id) && id > 0 ? await hs.getPro(app, id) : null;
  if (!pro) notFound();
  const now = new Date();
  const [settings, services, tiles, papers, orders, balances, rows] = await Promise.all([settingsOf(desk.app), hs.listServices(app), hsTiles(), paperLinks(desk.app, pro.documents), hs.listOrders({ appId: app, proId: id, limit: 300 }), hs.balances(app), hs.listMoney({ appId: app, proId: id, limit: 30 })]);
  const money = (cents: number) => formatCents(cents, settings.currency, lang);
  const when = (at: Date) => dayAndTime(text, at, now, settings.timeZone);
  const owed = balances.get(id) ?? 0;
  const done = orders.items.filter((o) => o.status === "done");
  const left = orders.items.filter((o) => o.status === "cancelled" && o.cancelledBy === "pro").length;
  const over = done.length + left;
  const shot = (picture: HsPicture) => ({ picture, url: hsPictureUrl(picture) });
  const base = "/dashboard/home-services";
  const waiting = pro.status === "waiting";
  return (
    <HsPage
      title={pro.name}
      back={{ href: `${base}/professionals`, label: t("homeServices.pros") }}
      actions={
        <span className="max-sm:hidden">
          <Face url={hsPictureUrl(pro.photo)} name={pro.name} size={84} radius={28} />
        </span>
      }
      intro={
        <>
          <Stars pro={pro} t={t} /> · {t("homeServices.jobsN", { count: pro.jobs })}
          {pro.phone ? (
            <>
              {" · "}
              <a href={`tel:${pro.phone}`} dir="ltr" className="font-semibold text-(--rl-ink)">
                {pro.phone}
              </a>
            </>
          ) : null}
        </>
      }
    >
      {waiting || papers.length > 0 ? (
        <Card title={waiting ? t("homeServices.checkTitle") : t("homeServices.papers")}>
          {papers.length > 0 ? (
            <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-3">
              {papers.map((p, i) => (
                <li key={i} className="flex flex-col gap-2">
                  {p.url ? (
                    <a href={p.url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-3xl bg-(--rl-ground)">
                      {/* eslint-disable-next-line @next/next/no-img-element -- a paper behind a link signed for an hour. */}
                      <img src={p.url} alt={p.name} className="aspect-[3/2] w-full object-cover" />
                    </a>
                  ) : (
                    <span className="grid aspect-[3/2] place-items-center rounded-3xl bg-(--rl-ground) p-4 text-center text-[14px] text-(--sp-muted)">{t("homeServices.paperGone")}</span>
                  )}
                  <b className="text-[15px]">
                    <bdi>{p.name}</bdi>
                  </b>
                </li>
              ))}
            </ul>
          ) : (
            <p className="m-0 text-[15px] text-(--sp-muted)">{t("homeServices.noPapers")}</p>
          )}
          {waiting ? <ProDecision id={id} /> : null}
        </Card>
      ) : null}
      {pro.status === "refused" && pro.reason ? (
        <Card title={t("homeServices.state_refused")}>
          <p className="m-0 text-[15px]">
            <bdi>{pro.reason}</bdi>
          </p>
        </Card>
      ) : null}
      {waiting ? null : (
        <Stats
          items={[
            { value: done.length, label: t("homeServices.stat_jobs") },
            { value: money(done.reduce((n, o) => n + (o.cents ?? 0), 0)), label: t("homeServices.stat_sales_all") },
            { value: over ? `${Math.round((done.length / over) * 100)}%` : "—", label: t("homeServices.stat_kept") },
            ...(desk.settings ? [{ value: money(Math.abs(owed)), label: t(owed < 0 ? "homeServices.stat_owesUs" : "homeServices.stat_weOwe"), late: owed < 0 }] : []),
          ]}
        />
      )}
      <ProForm
        id={id}
        tiles={tiles}
        share={settings.commissionPercent}
        services={services.map((s) => ({ id: s.id, name: s.name.text }))}
        initial={{ name: pro.name, phone: pro.phone ?? "", services: pro.services, lat: pro.lat, lng: pro.lng, address: pro.address ?? "", radiusKm: String(pro.radiusKm), commissionPercent: pro.commissionPercent === null ? "" : String(pro.commissionPercent), bio: pro.bio ?? "", photo: pro.photo ? [shot(pro.photo)] : [], works: pro.works.map(shot) }}
      />
      <div className="hs-two">
        <Card title={t("homeServices.theirJobs")}>
          {orders.items.length === 0 ? (
            <p className="m-0 text-[15px] text-(--sp-muted)">{t("homeServices.noJobs")}</p>
          ) : (
            <ul className="hs-list">
              {orders.items.slice(0, 12).map((o) => (
                <li key={o.id}>
                  <Link href={`${base}/requests/${o.id}`} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 text-(--sp-ink) no-underline">
                    <span className="min-w-0">
                      <b className="block truncate font-bold">
                        <bdi>{o.problem}</bdi>
                      </b>
                      <span className="text-[14px] text-(--sp-muted)">
                        {orderReference(o)} · {when(o.doneAt ?? o.createdAt)}
                        {o.stars ? ` · ${o.stars}★` : ""}
                      </span>
                      {o.review ? (
                        <span className="block text-[14px] break-words">
                          <bdi>{o.review}</bdi>
                        </span>
                      ) : null}
                    </span>
                    {HS_BUSY.includes(o.status) || o.status !== "done" ? <State status={o.status} t={t} /> : <b className="tabular-nums">{money(o.cents ?? 0)}</b>}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <div className="flex min-w-0 flex-col gap-5">
          {desk.settings && !waiting ? (
            <Card title={t("homeServices.wallet")}>
              <MoneyForm proId={id} owed={owed} />
              {rows.length > 0 ? (
                <ul className="hs-list">
                  {rows.map((r) => (
                    <li key={r.id} className="flex justify-between gap-4 py-2.5 text-[15px]">
                      <span className="min-w-0">
                        <bdi>{r.note ?? t(r.kind === "job" ? (r.cents < 0 ? "homeServices.row_share" : "homeServices.row_job") : r.cents < 0 ? "homeServices.row_gave" : "homeServices.row_took")}</bdi>
                        <span className="block text-[13.5px] text-(--sp-muted)">{when(r.at)}</span>
                      </span>
                      <b dir="ltr" className="tabular-nums">
                        {money(r.cents)}
                      </b>
                    </li>
                  ))}
                </ul>
              ) : null}
            </Card>
          ) : null}
          {waiting ? null : <ProStatus id={id} status={pro.status} jobs={orders.total} />}
        </div>
      </div>
    </HsPage>
  );
}
