export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import type { DashKey } from "@/i18n/dashboard";
import { dashboardText } from "@/lib/dashboard-lang";
import { realtyPage, settingsOf } from "@/lib/realty/access";
import { realtyMoney } from "@/lib/realty/pricing";
import { getRealtyStore } from "@/lib/realty/store/server";
import { REALTY_UNIT_STATUSES } from "@/lib/realty/types";
import { pictureUrl } from "../picture";
import { Empty, NotRealty, RealtyPage } from "../parts";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("realty.properties") };
}

/** 309 What the office sells or rents one by one, outside its projects. */
export default async function RealtyPropertiesPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const desk = await realtyPage("catalog");
  const { t, lang } = await dashboardText();
  if (!desk) return <NotRealty title={t("realty.properties")} t={t} />;
  const query = await searchParams;
  const status = REALTY_UNIT_STATUSES.find((s) => s === query.status);
  const search = query.q?.trim().slice(0, 80) || undefined;
  const [settings, units] = await Promise.all([settingsOf(desk.app), (await getRealtyStore()).listUnits({ appId: desk.app.id, projectId: null, status, search })]);
  const add = (
    <Link href="/dashboard/realty/properties/new" className="rl-btn">
      {t("realty.addProperty")}
    </Link>
  );
  const filtered = Boolean(status || search);
  return (
    <RealtyPage title={t("realty.properties")} intro={t("realty.propertiesIntro")} actions={units.length || filtered ? add : null}>
      {units.length === 0 && !filtered ? (
        <Empty title={t("realty.noProperties")} action={add}>
          {t("realty.noPropertiesText")}
        </Empty>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            <form action="/dashboard/realty/properties" role="search" className="min-w-0 flex-[1_1_240px] sm:max-w-[320px]">
              <input type="search" name="q" defaultValue={search} aria-label={t("realty.searchProperties")} placeholder={t("realty.searchProperties")} className="input !h-11 !rounded-full" />
            </form>
            {[undefined, ...REALTY_UNIT_STATUSES].map((s) => (
              <Link key={s ?? "all"} href={`/dashboard/realty/properties${s ? `?status=${s}` : ""}`} className="rl-chip" aria-current={s === status ? "page" : undefined}>
                {t(s ? (`realty.unit_${s}` as DashKey) : "realty.all")}
              </Link>
            ))}
          </div>
          {units.length === 0 ? <p className="rl-card m-0 px-6 py-10 text-center text-[15px] text-(--sp-muted)">{t("realty.noMatchProperties")}</p> : null}
          <ul className="rl-projects">
            {units.map((u) => (
              <li key={u.id}>
                <Link href={`/dashboard/realty/properties/${u.id}`} className="rl-card rl-project">
                  {/* eslint-disable-next-line @next/next/no-img-element -- an uploaded picture. */}
                  <figure>{u.photos[0] ? <img src={pictureUrl(u.photos[0])} alt="" loading="lazy" /> : null}</figure>
                  <span className="flex flex-1 flex-col gap-1 p-5">
                    <b className="text-[18px] leading-snug break-words">
                      <bdi>{u.title ?? u.code}</bdi>
                    </b>
                    <span className="text-[14px] text-(--sp-muted)">{[u.city, u.area !== null ? t(`realty.area_${settings.areaUnit}`, { area: u.area }) : null, u.bedrooms !== null ? t("realty.bedroomsN", { count: u.bedrooms }) : null].filter(Boolean).join(" · ")}</span>
                    {u.priceCents !== null ? <span className="mt-1 text-[16px] font-semibold">{realtyMoney(u.priceCents, settings.currency, lang)}</span> : null}
                    <span className="mt-auto flex items-center gap-1.5 pt-2 text-[13.5px] text-(--sp-muted)">
                      <span className="rl-dot" data-s={u.status} />
                      {[t(`realty.unit_${u.status}` as DashKey), t(`realty.purpose_${u.purpose}`), u.active ? null : t("realty.hidden")].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </RealtyPage>
  );
}
