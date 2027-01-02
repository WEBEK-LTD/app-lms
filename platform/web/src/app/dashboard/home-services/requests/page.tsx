export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import { formatCents } from "@/lib/catalog/money";
import { localDayStart } from "@/lib/home-services/report";
import { dashboardText } from "@/lib/dashboard-lang";
import { hsPage, hsPictureUrl, settingsOf } from "@/lib/home-services/access";
import { getHomeServicesStore } from "@/lib/home-services/store/server";
import { HS_BUSY, type HsOrderStatus } from "@/lib/home-services/types";
import { orderReference } from "@/lib/home-services/views";
import { dayAndTime } from "@/lib/realty/words";
import { Refresher } from "../../taxi/live/map";
import { Empty, Face, HsPage, NotHs, State, Stats } from "../parts";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("homeServices.requests") };
}

const SHOWN = { all: undefined, open: ["open"], live: HS_BUSY, done: ["done"], off: ["cancelled", "expired"] } as const satisfies Record<string, readonly HsOrderStatus[] | undefined>;
type Shown = keyof typeof SHOWN;
const PER_PAGE = 40;

/** 331 What customers asked for: those waiting for a price, those under way with who is on them, and what became of the rest. */
export default async function HsRequestsPage({ searchParams }: { searchParams: Promise<{ show?: string; page?: string }> }) {
  const desk = await hsPage("orders");
  const text = await dashboardText();
  const { t, lang } = text;
  if (!desk) return <NotHs title={t("homeServices.requests")} t={t} />;
  const asked = await searchParams;
  const show: Shown = asked.show && asked.show in SHOWN ? (asked.show as Shown) : "all";
  const page = Math.max(1, Math.min(500, Number(asked.page) || 1));
  const [hs, settings, now] = [await getHomeServicesStore(), await settingsOf(desk.app), new Date()];
  const app = desk.app.id;
  const today = localDayStart(now, settings.timeZone);
  const [list, open, live, done, services, pros] = await Promise.all([
    hs.listOrders({ appId: app, statuses: SHOWN[show], limit: PER_PAGE, offset: (page - 1) * PER_PAGE }),
    hs.listOrders({ appId: app, statuses: ["open"], limit: 1 }),
    hs.listOrders({ appId: app, statuses: HS_BUSY, limit: 1 }),
    hs.listOrders({ appId: app, statuses: ["done"], from: new Date(today.getTime() - 31 * 86_400_000), limit: 5000 }),
    hs.listServices(app),
    hs.listPros(app),
  ]);
  const doneToday = done.items.filter((o) => o.doneAt && o.doneAt >= today);
  const offers = new Map<number, number>();
  for (const f of await hs.listOffers(app, list.items.filter((o) => o.status === "open").map((o) => o.id))) if (f.status === "open") offers.set(f.orderId, (offers.get(f.orderId) ?? 0) + 1);
  const serviceOf = new Map(services.map((s) => [s.id, s]));
  const proOf = new Map(pros.map((p) => [p.id, p]));
  const money = (cents: number) => formatCents(cents, settings.currency, lang);
  const pages = Math.ceil(list.total / PER_PAGE);
  const here = (next: { show?: Shown; page?: number }) => {
    const query = new URLSearchParams();
    const s = next.show ?? show;
    if (s !== "all") query.set("show", s);
    if ((next.page ?? 1) > 1) query.set("page", String(next.page));
    return `/dashboard/home-services/requests${query.size ? `?${query}` : ""}`;
  };
  const base = "/dashboard/home-services";
  const ready = services.length > 0 && pros.some((p) => p.status === "active");
  return (
    <HsPage title={t("homeServices.requests")}>
      <Refresher seconds={20} />
      <Stats
        items={[
          { value: open.total, label: t("homeServices.stat_open") },
          { value: live.total, label: t("homeServices.stat_live") },
          { value: doneToday.length, label: t("homeServices.stat_done") },
          { value: money(doneToday.reduce((n, o) => n + (o.cents ?? 0), 0)), label: t("homeServices.stat_sales") },
        ]}
      />
      {!ready ? (
        <Empty
          title={t("homeServices.startTitle")}
          action={
            <>
              {services.length === 0 ? (
                <Link href={`${base}/services`} className="rl-btn">
                  {t("homeServices.addService")}
                </Link>
              ) : (
                <Link href={`${base}/professionals/new`} className="rl-btn">
                  {t("homeServices.addPro")}
                </Link>
              )}
              <Link href={`${base}/settings`} className="rl-quiet">
                {t("homeServices.settings")}
              </Link>
            </>
          }
        >
          {t("homeServices.startText")}
        </Empty>
      ) : null}
      {ready || list.total > 0 || show !== "all" ? (
        <nav aria-label={t("homeServices.requests")} className="flex flex-wrap gap-2">
          {(Object.keys(SHOWN) as Shown[]).map((s) => (
            <Link key={s} href={here({ show: s })} className="rl-chip" aria-current={s === show ? "page" : undefined}>
              {t(`homeServices.show_${s}`)}
            </Link>
          ))}
        </nav>
      ) : null}
      {list.items.length === 0 ? (
        ready ? (
          <Empty title={t("homeServices.noRequests")}>{t("homeServices.noRequestsText")}</Empty>
        ) : null
      ) : (
        <section className="rl-card px-5 py-2 sm:px-6">
          <ul className="hs-list">
            {list.items.map((o) => {
              const service = serviceOf.get(o.serviceId);
              const pro = o.proId === null ? null : proOf.get(o.proId);
              return (
                <li key={o.id}>
                  <Link href={`${base}/requests/${o.id}`} className="hs-row hs-wrap">
                    <Face url={pro ? hsPictureUrl(pro.photo) : hsPictureUrl(service?.image ?? null)} name={pro?.name ?? service?.name.text ?? "?"} />
                    <span className="min-w-0">
                      <b className="block truncate text-[17px] font-bold">
                        <bdi>{o.problem}</bdi>
                      </b>
                      <span className="block truncate text-[14.5px] text-(--sp-muted)">
                        <bdi>{[o.customerName, o.address, pro?.name].filter(Boolean).join(" · ")}</bdi>
                      </span>
                      <span className="block text-[13.5px] text-(--sp-muted)">
                        {orderReference(o)} · {dayAndTime(text, o.at ?? o.createdAt, now, settings.timeZone)}
                        {o.warrantyOf !== null ? ` · ${t("homeServices.underWarranty")}` : ""}
                      </span>
                    </span>
                    <span className="flex flex-col items-end gap-1 text-end">
                      <State status={o.status} t={t} />
                      <b className="text-[17px] font-bold tabular-nums">{o.cents !== null ? money(o.cents) : o.status === "open" ? t("homeServices.offersN", { count: offers.get(o.id) ?? 0 }) : ""}</b>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {pages > 1 ? (
        <nav aria-label={t("homeServices.pages")} className="flex justify-center gap-2">
          {page > 1 ? (
            <Link href={here({ page: page - 1 })} className="rl-quiet">
              {t("homeServices.newer")}
            </Link>
          ) : null}
          {page < pages ? (
            <Link href={here({ page: page + 1 })} className="rl-quiet">
              {t("homeServices.older")}
            </Link>
          ) : null}
        </nav>
      ) : null}
    </HsPage>
  );
}
