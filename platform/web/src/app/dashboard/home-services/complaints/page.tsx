export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import { dashboardText } from "@/lib/dashboard-lang";
import { hsPage, hsPictureUrl, settingsOf } from "@/lib/home-services/access";
import { getHomeServicesStore } from "@/lib/home-services/store/server";
import { orderReference } from "@/lib/home-services/views";
import { dayAndTime } from "@/lib/realty/words";
import { Card, Empty, HsPage, NotHs } from "../parts";
import { ComplaintAnswer } from "./work";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("homeServices.complaints") };
}

/** 331 What customers weren't happy with: those nobody answered first. */
export default async function HsComplaintsPage() {
  const desk = await hsPage("messages");
  const text = await dashboardText();
  const { t } = text;
  if (!desk) return <NotHs title={t("homeServices.complaints")} t={t} />;
  const hs = await getHomeServicesStore();
  const app = desk.app.id;
  const now = new Date();
  const [settings, complaints, pros] = await Promise.all([settingsOf(desk.app), hs.listComplaints({ appId: app }), hs.listPros(app)]);
  const shown = complaints.slice(0, 200);
  const orders = new Map((await Promise.all([...new Set(shown.map((c) => c.orderId))].map((id) => hs.getOrder(app, id)))).flatMap((o) => (o ? [[o.id, o] as const] : [])));
  const proOf = new Map(pros.map((p) => [p.id, p.name]));
  const rank = { open: 0, answered: 1, closed: 2 } as const;
  shown.sort((a, b) => rank[a.status] - rank[b.status] || b.createdAt.getTime() - a.createdAt.getTime());
  return (
    <HsPage title={t("homeServices.complaints")}>
      {shown.length === 0 ? (
        <Empty title={t("homeServices.noComplaints")}>{t("homeServices.noComplaintsText")}</Empty>
      ) : (
        shown.map((c) => {
          const order = orders.get(c.orderId);
          return (
            <Card key={c.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <b className="block text-[18px] font-bold">
                    <bdi>{order?.customerName ?? "—"}</bdi>
                  </b>
                  <Link href={`/dashboard/home-services/requests/${c.orderId}`} className="text-[14.5px] font-semibold text-(--rl-ink)">
                    <bdi>{[order?.problem, orderReference({ id: c.orderId }), order?.proId ? proOf.get(order.proId) : null].filter(Boolean).join(" · ")}</bdi>
                  </Link>
                </div>
                <span className="flex flex-col items-end gap-1">
                  <span className="hs-state" data-s={c.status === "open" ? "bad" : c.status === "answered" ? "live" : "done"}>
                    {t(`homeServices.complaint_${c.status}`)}
                  </span>
                  <span className="text-[13.5px] text-(--sp-muted)">{dayAndTime(text, c.createdAt, now, settings.timeZone)}</span>
                </span>
              </div>
              <p className="m-0 text-[16px] leading-relaxed break-words">
                <bdi>{c.text}</bdi>
              </p>
              {c.photos.length > 0 ? (
                <div className="hs-shots">
                  {c.photos.map((p, i) => (
                    <a key={i} href={hsPictureUrl(p) ?? "#"} target="_blank" rel="noreferrer" className="hs-shot">
                      {/* eslint-disable-next-line @next/next/no-img-element -- a photo the customer sent. */}
                      <img src={hsPictureUrl(p) ?? ""} alt={t("homeServices.photoN", { n: i + 1 })} />
                    </a>
                  ))}
                </div>
              ) : null}
              <ComplaintAnswer id={c.id} reply={c.reply} closed={c.status === "closed"} />
            </Card>
          );
        })
      )}
    </HsPage>
  );
}
