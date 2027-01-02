export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import { formatCents } from "@/lib/catalog/money";
import { dashboardText } from "@/lib/dashboard-lang";
import { hsPage, hsPictureUrl, settingsOf } from "@/lib/home-services/access";
import { getHomeServicesStore } from "@/lib/home-services/store/server";
import { HS_PRO_STATUSES, type HsProStatus } from "@/lib/home-services/types";
import { Empty, Face, HsPage, NotHs, Stars } from "../parts";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("homeServices.pros") };
}

/** 331 Who works for the company, by their faces; those who applied first, to check. */
export default async function HsProsPage({ searchParams }: { searchParams: Promise<{ show?: string; q?: string }> }) {
  const desk = await hsPage("catalog");
  const { t, lang } = await dashboardText();
  if (!desk) return <NotHs title={t("homeServices.pros")} t={t} />;
  const asked = await searchParams;
  const hs = await getHomeServicesStore();
  const app = desk.app.id;
  const [settings, services, pros, balances] = await Promise.all([settingsOf(desk.app), hs.listServices(app), hs.listPros(app), hs.balances(app)]);
  const count = (s: HsProStatus) => pros.filter((p) => p.status === s).length;
  const show = HS_PRO_STATUSES.find((s) => s === asked.show) ?? (count("waiting") > 0 && !asked.show ? "waiting" : "active");
  const q = asked.q?.trim().toLowerCase() ?? "";
  const shown = pros.filter((p) => (q ? `${p.name} ${p.phone ?? ""}`.toLowerCase().includes(q) : p.status === show));
  const nameOf = new Map(services.map((s) => [s.id, s.name.text]));
  const base = "/dashboard/home-services/professionals";
  return (
    <HsPage
      title={t("homeServices.pros")}
      actions={
        <Link href={`${base}/new`} className="rl-btn">
          {t("homeServices.addPro")}
        </Link>
      }
    >
      {pros.length === 0 ? (
        <Empty title={t("homeServices.noPros")}>{t("homeServices.noProsText")}</Empty>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav aria-label={t("homeServices.pros")} className="flex flex-wrap gap-2">
              {(["active", "waiting", "paused", "refused"] as const).map((s) => (
                <Link key={s} href={`${base}?show=${s}`} className="rl-chip" aria-current={!q && s === show ? "page" : undefined}>
                  {t(`homeServices.pro_${s}`)} <b className="tabular-nums">{count(s)}</b>
                </Link>
              ))}
            </nav>
            <form role="search" action={base} className="min-w-0 flex-[0_1_280px]">
              <label className="sr-only" htmlFor="hs-q">
                {t("homeServices.searchPros")}
              </label>
              <input id="hs-q" name="q" type="search" defaultValue={asked.q ?? ""} placeholder={t("homeServices.searchPros")} className="input" />
            </form>
          </div>
          {shown.length === 0 ? (
            <Empty title={t("homeServices.nobodyHere")} />
          ) : (
            <section className="rl-card px-5 py-2 sm:px-6">
              <ul className="hs-list">
                {shown.map((p) => {
                  const owed = balances.get(p.id) ?? 0;
                  return (
                    <li key={p.id}>
                      <Link href={`${base}/${p.id}`} className="hs-row hs-wrap">
                        <Face url={hsPictureUrl(p.photo)} name={p.name} />
                        <span className="min-w-0">
                          <b className="block truncate text-[17px] font-bold">
                            <bdi>{p.name}</bdi>
                          </b>
                          <span className="block truncate text-[14.5px] text-(--sp-muted)">{p.services.map((s) => nameOf.get(s)).filter(Boolean).join(" · ")}</span>
                          <span className="text-[14px] text-(--sp-muted)">
                            <Stars pro={p} t={t} /> · {t("homeServices.jobsN", { count: p.jobs })}
                          </span>
                        </span>
                        <span className="flex flex-col items-end gap-1 text-end">
                          <span className="hs-state" data-s={p.status === "active" && p.online ? "done" : p.status === "waiting" ? "open" : p.status === "refused" ? "bad" : undefined}>
                            {p.status === "active" ? t(p.online ? "homeServices.online" : "homeServices.offline") : t(`homeServices.state_${p.status}`)}
                          </span>
                          {desk.settings && owed !== 0 ? <span className={`text-[14px] font-semibold tabular-nums ${owed < 0 ? "rl-late" : "text-(--sp-muted)"}`}>{t(owed < 0 ? "homeServices.owesUs" : "homeServices.weOwe", { amount: formatCents(Math.abs(owed), settings.currency, lang) })}</span> : null}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </>
      )}
    </HsPage>
  );
}
