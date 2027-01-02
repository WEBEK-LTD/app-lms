export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatCents } from "@/lib/catalog/money";
import { dashboardText } from "@/lib/dashboard-lang";
import { hsPage, hsPictureUrl, settingsOf } from "@/lib/home-services/access";
import { hsTiles } from "@/lib/home-services/tiles";
import { nearest } from "@/lib/home-services/near";
import { mayBeGiven } from "@/lib/home-services/office";
import { getHomeServicesStore } from "@/lib/home-services/store/server";
import { HS_BUSY } from "@/lib/home-services/types";
import { orderReference } from "@/lib/home-services/views";
import { dayAndTime } from "@/lib/realty/words";
import { Refresher } from "../../../taxi/live/map";
import { HsMap } from "../../map-view";
import { Card, Face, HsPage, NotHs, Stars, State } from "../../parts";
import { GiveOrder, OrderActions } from "./work";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("homeServices.request") };
}

/** 331 One request: where it is and who is on it, every price it got, what was said, and giving it to someone or ending it. */
export default async function HsRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const desk = await hsPage("orders");
  const text = await dashboardText();
  const { t, lang } = text;
  if (!desk) return <NotHs title={t("homeServices.request")} t={t} />;
  const id = Number((await params).id);
  const hs = await getHomeServicesStore();
  const app = desk.app.id;
  const order = Number.isSafeInteger(id) && id > 0 ? await hs.getOrder(app, id) : null;
  if (!order) notFound();
  const now = new Date();
  const [settings, services, pros, offers, messages, complaints, tiles] = await Promise.all([settingsOf(desk.app), hs.listServices(app), hs.listPros(app), hs.listOffers(app, [id]), hs.listMessages(app, id), hs.listComplaints({ appId: app, orderId: id }), hsTiles()]);
  const money = (cents: number) => formatCents(cents, settings.currency, lang);
  const when = (at: Date) => dayAndTime(text, at, now, settings.timeZone);
  const service = services.find((s) => s.id === order.serviceId);
  const proOf = new Map(pros.map((p) => [p.id, p]));
  const pro = order.proId === null ? null : (proOf.get(order.proId) ?? null);
  const live = pro && HS_BUSY.includes(order.status) && pro.liveLat !== null && pro.liveLng !== null ? { lat: pro.liveLat, lng: pro.liveLng } : null;
  const candidates = order.status === "open" ? await nearest(mayBeGiven(pros, order.serviceId).map((p) => ({ ...p, radiusKm: 1e5 })), order, undefined, 200) : [];
  const around = pro ? [{ pro, at: live ?? { lat: pro.lat, lng: pro.lng } }] : candidates.slice(0, 6).map((n) => ({ pro: n.pro, at: { lat: n.pro.lat, lng: n.pro.lng } }));
  const base = "/dashboard/home-services";
  const line = (label: string, value: React.ReactNode) => (
    <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-2.5 text-[15.5px]">
      <dt className="text-(--sp-muted)">{label}</dt>
      <dd className="m-0 min-w-0 text-end font-semibold break-words">{value}</dd>
    </div>
  );
  return (
    <HsPage title={order.problem} back={{ href: `${base}/requests`, label: t("homeServices.requests") }} intro={`${service?.name.text ?? ""} · ${orderReference(order)}`} actions={<State status={order.status} t={t} />}>
      {HS_BUSY.includes(order.status) || order.status === "open" ? <Refresher seconds={12} /> : null}
      <div className="hs-two">
        <div className="flex min-w-0 flex-col gap-5">
          <HsMap tiles={tiles} small pins={[{ id: "door", kind: "door", lat: order.lat, lng: order.lng, name: order.customerName }, ...around.map((a) => ({ id: `pro-${a.pro.id}`, ...a.at, name: a.pro.name, url: hsPictureUrl(a.pro.photo), on: a.pro.id === pro?.id }))]} />
          {pro ? (
            <Card title={t("homeServices.onIt")}>
              <Link href={`${base}/professionals/${pro.id}`} className="hs-row hs-wrap !py-0">
                <Face url={hsPictureUrl(pro.photo)} name={pro.name} size={64} radius={22} />
                <span className="min-w-0">
                  <b className="block text-[19px] font-bold">
                    <bdi>{pro.name}</bdi>
                  </b>
                  <span className="text-[14.5px] text-(--sp-muted)">
                    <Stars pro={pro} t={t} />
                  </span>
                </span>
                {pro.phone ? (
                  <span dir="ltr" className="text-[15px] font-semibold">
                    {pro.phone}
                  </span>
                ) : (
                  <span />
                )}
              </Link>
            </Card>
          ) : null}
          {offers.length > 0 ? (
            <Card title={t("homeServices.offersTitle", { count: offers.length })}>
              <ul className="hs-list">
                {offers.map((f) => {
                  const by = proOf.get(f.proId);
                  return (
                    <li key={f.id} className="hs-row">
                      <Face url={by ? hsPictureUrl(by.photo) : null} name={by?.name ?? "?"} size={48} radius={17} />
                      <span className="min-w-0">
                        <b className="block truncate font-bold">
                          <bdi>{by?.name ?? "—"}</bdi>
                        </b>
                        <span className="text-[14px] text-(--sp-muted)">{t("homeServices.offerLine", { minutes: f.minutes, days: f.warrantyDays })}</span>
                        {f.note ? (
                          <span className="block text-[14px] break-words text-(--sp-muted)">
                            <bdi>{f.note}</bdi>
                          </span>
                        ) : null}
                      </span>
                      <span className="text-end">
                        <b className="block text-[17px] font-bold tabular-nums">{money(f.cents)}</b>
                        <span className={`text-[13.5px] ${f.status === "chosen" ? "font-bold text-(--rl-ink)" : "text-(--sp-muted)"}`}>{t(`homeServices.offer_${f.status}`)}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </Card>
          ) : null}
          {order.status === "open" && candidates.length > 0 ? (
            <Card title={t("homeServices.give")}>
              <p className="m-0 text-[15px] leading-relaxed text-(--sp-muted)">{t("homeServices.giveText")}</p>
              <GiveOrder id={order.id} pros={candidates.map((n) => ({ value: String(n.pro.id), label: `${n.pro.name} · ${n.km.toFixed(1)} ${t("homeServices.km")}` }))} />
            </Card>
          ) : null}
          {messages.length > 0 ? (
            <Card title={t("homeServices.messages")}>
              <ol className="m-0 flex list-none flex-col gap-2 p-0">
                {messages.map((m) => (
                  <li key={m.id} className={`max-w-[80%] rounded-3xl px-4 py-2.5 text-[15px] leading-relaxed break-words ${m.from === "customer" ? "self-start bg-(--rl-ground)" : "self-end bg-(--rl) text-(--rl-on)"}`}>
                    <bdi>{m.text}</bdi>
                    <span className="block text-[12.5px] opacity-75">{when(m.at)}</span>
                  </li>
                ))}
              </ol>
            </Card>
          ) : null}
        </div>
        <div className="flex min-w-0 flex-col gap-5">
          <Card title={t("homeServices.customer")}>
            <dl className="m-0 divide-y divide-(--sp-line)">
              {line(t("homeServices.name"), <bdi>{order.customerName}</bdi>)}
              {order.customerPhone
                ? line(
                    t("homeServices.phone"),
                    <a href={`tel:${order.customerPhone}`} dir="ltr" className="text-(--rl-ink)">
                      {order.customerPhone}
                    </a>,
                  )
                : null}
              {line(t("homeServices.address"), <bdi>{[order.address, order.details].filter(Boolean).join("، ")}</bdi>)}
              {line(t("homeServices.when"), order.at ? when(order.at) : t("homeServices.asap"))}
              {order.note ? line(t("homeServices.note"), <bdi>{order.note}</bdi>) : null}
              {order.warrantyOf !== null
                ? line(
                    t("homeServices.underWarranty"),
                    <Link href={`${base}/requests/${order.warrantyOf}`} className="text-(--rl-ink)">
                      {orderReference({ id: order.warrantyOf })}
                    </Link>,
                  )
                : null}
            </dl>
            {order.photos.length > 0 ? (
              <div className="hs-shots">
                {order.photos.map((p, i) => (
                  <a key={i} href={hsPictureUrl(p) ?? "#"} target="_blank" rel="noreferrer" className="hs-shot">
                    {/* eslint-disable-next-line @next/next/no-img-element -- a photo the customer sent. */}
                    <img src={hsPictureUrl(p) ?? ""} alt={t("homeServices.photoN", { n: i + 1 })} />
                  </a>
                ))}
              </div>
            ) : null}
          </Card>
          {order.cents !== null ? (
            <Card title={t("homeServices.money")}>
              <dl className="m-0 divide-y divide-(--sp-line)">
                {line(t("homeServices.price"), money(order.cents))}
                {line(t("homeServices.share"), money(order.commissionCents))}
                {line(t("homeServices.theirs"), money(order.cents - order.commissionCents))}
                {line(t("homeServices.pay"), `${t(`homeServices.pay_${order.payment}`)} · ${order.paidAt ? t("homeServices.paid") : t("homeServices.notPaid")}`)}
                {order.warrantyUntil ? line(t("homeServices.warrantyUntil"), when(order.warrantyUntil)) : null}
              </dl>
            </Card>
          ) : null}
          {order.stars !== null ? (
            <Card title={t("homeServices.rating")}>
              <p className="m-0 text-[26px] font-bold">{"★".repeat(order.stars)}</p>
              {order.review ? (
                <p className="m-0 text-[15.5px] leading-relaxed break-words">
                  <bdi>{order.review}</bdi>
                </p>
              ) : null}
            </Card>
          ) : null}
          {complaints.map((c) => (
            <Card key={c.id} title={t("homeServices.complaint")}>
              <p className="m-0 text-[15.5px] leading-relaxed break-words">
                <bdi>{c.text}</bdi>
              </p>
              <Link href={`${base}/complaints`} className="rl-quiet self-start">
                {t("homeServices.openComplaints")}
              </Link>
            </Card>
          ))}
          <Card title={t("homeServices.steps")}>
            <ol className="m-0 flex list-none flex-col gap-3 p-0">
              {order.steps.map((s, i) => (
                <li key={i} className="flex justify-between gap-4 text-[15px]">
                  <State status={s.status} t={t} />
                  <span className="text-(--sp-muted)">{when(new Date(s.at))}</span>
                </li>
              ))}
            </ol>
            {order.cancelledBy ? <p className="m-0 text-[14.5px] text-(--sp-muted)">{t(`homeServices.by_${order.cancelledBy}`)}</p> : null}
          </Card>
          {order.status === "open" || HS_BUSY.includes(order.status) ? <OrderActions id={order.id} /> : null}
        </div>
      </div>
    </HsPage>
  );
}
