export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import { SampleEntries, type SampleQuery } from "@/components/samples";
import type { DashKey } from "@/i18n/dashboard";
import { dashboardText } from "@/lib/dashboard-lang";
import { realtyPage } from "@/lib/realty/access";
import { getRealtyStore } from "@/lib/realty/store/server";
import { pictureUrl } from "../picture";
import { Empty, NO_UNITS, NotRealty, RealtyPage, UnitsBar, type UnitCounts } from "../parts";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("realty.projects") };
}

/** 310 The company's projects, each with its picture and how much of it is sold. */
export default async function RealtyProjectsPage({ searchParams }: { searchParams: Promise<SampleQuery> }) {
  const desk = await realtyPage("catalog");
  const { t } = await dashboardText();
  if (!desk) return <NotRealty title={t("realty.projects")} t={t} />;
  const store = await getRealtyStore();
  const [projects, counts] = await Promise.all([store.listProjects(desk.app.id), store.countUnits(desk.app.id)]);
  const of = new Map<number, UnitCounts>();
  for (const c of counts) if (c.projectId !== null) of.set(c.projectId, { ...(of.get(c.projectId) ?? NO_UNITS), [c.status]: c.count });
  const add = (
    <Link href="/dashboard/realty/projects/new" className="rl-btn">
      {t("realty.addProject")}
    </Link>
  );
  return (
    <RealtyPage title={t("realty.projects")} actions={projects.length ? add : null}>
      {/* The sample projects and properties it started with, and removing them. */}
      <SampleEntries app={desk.app} list="realty_projects" query={await searchParams} />
      {projects.length === 0 ? (
        <Empty title={t("realty.noProjects")} action={add}>
          {t("realty.noProjectsText")}
        </Empty>
      ) : (
        <ul className="rl-projects">
          {projects.map((p) => {
            const cover = p.photos[0] ?? p.picture;
            return (
              <li key={p.id}>
                <Link href={`/dashboard/realty/projects/${p.id}`} className="rl-card rl-project">
                  {/* eslint-disable-next-line @next/next/no-img-element -- an uploaded picture. */}
                  <figure>{cover ? <img src={pictureUrl(cover)} alt="" loading="lazy" /> : null}</figure>
                  <span className="flex flex-1 flex-col gap-3 p-5">
                    <span className="flex items-start justify-between gap-3">
                      <span className="min-w-0">
                        <b className="block text-[19px] leading-snug break-words">
                          <bdi>{p.name}</bdi>
                        </b>
                        {p.city ? <span className="text-[14px] text-(--sp-muted)">{p.city}</span> : null}
                      </span>
                      <span className="shrink-0 text-[13.5px] font-semibold text-(--sp-muted)">{t(`realty.project_${p.status}` as DashKey)}</span>
                    </span>
                    <span className="mt-auto">
                      <UnitsBar counts={of.get(p.id) ?? NO_UNITS} t={t} />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </RealtyPage>
  );
}
