export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { DashKey } from "@/i18n/dashboard";
import { dashboardText } from "@/lib/dashboard-lang";
import { realtyPage, settingsOf } from "@/lib/realty/access";
import { realtyMoney } from "@/lib/realty/pricing";
import { getRealtyStore } from "@/lib/realty/store/server";
import type { RealtyBuilding, RealtyUnit } from "@/lib/realty/types";
import { ImportSheet } from "../../import-sheet";
import { Card, Empty, NO_UNITS, NotRealty, RealtyPage, UnitsBar } from "../../parts";
import { ProjectSteps } from "./steps";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("realty.project") };
}

/** 309 A project: each building from its top storey down, every home in its state's colour. */
export default async function RealtyProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const desk = await realtyPage("catalog");
  const { t, lang } = await dashboardText();
  if (!desk) return <NotRealty title={t("realty.project")} t={t} />;
  const id = Number((await params).id);
  const store = await getRealtyStore();
  const app = desk.app.id;
  const project = Number.isSafeInteger(id) && id > 0 ? await store.getProject(app, id) : null;
  if (!project) notFound();
  const [settings, buildings, units] = await Promise.all([settingsOf(desk.app), store.listBuildings(app, id), store.listUnits({ appId: app, projectId: id })]);
  const counts = { ...NO_UNITS };
  for (const u of units) counts[u.status] += 1;
  const base = `/dashboard/realty/projects/${id}`;
  const title = (u: RealtyUnit) => [t("realty.unitN", { code: u.code }), t(`realty.unit_${u.status}` as DashKey), u.priceCents !== null ? realtyMoney(u.priceCents, settings.currency, lang) : null, u.active ? null : t("realty.hidden")].filter(Boolean).join(" · ");
  const tower = (building: RealtyBuilding | null, homes: RealtyUnit[]) => {
    const floors = [...new Set(homes.map((u) => u.floor))];
    // The building's mark is in its heading, not on every home of it.
    const starts = homes[0]?.code.split("-")[0] ?? "";
    const mark = homes.length > 1 && homes.every((u) => u.code.startsWith(`${starts}-`)) ? `${starts}-` : "";
    return (
      <section key={building?.id ?? "none"} className="flex min-w-0 flex-col gap-1.5">
        {floors.map((floor) => (
          <div key={floor ?? "none"} className="rl-floor">
            <span title={floor === null ? undefined : t("realty.floorN", { floor })}>{floor === 0 ? t("realty.ground") : floor}</span>
            <div className="rl-homes">
              {homes
                .filter((u) => u.floor === floor)
                .map((u) => (
                  <Link key={u.id} href={`${base}/units/${u.id}`} className="rl-home" data-s={u.status} data-hidden={u.active ? undefined : ""} title={title(u)} aria-label={title(u)}>
                    {u.code.slice(mark.length)}
                  </Link>
                ))}
            </div>
          </div>
        ))}
        {building ? <h3 className="m-0 border-t border-(--sp-line) pt-2 text-center text-[15px] font-semibold">{building.name}</h3> : null}
      </section>
    );
  };
  const alone = units.filter((u) => u.buildingId === null);
  return (
    <RealtyPage
      back={{ href: "/dashboard/realty/projects", label: t("realty.projects") }}
      title={project.name}
      intro={[t(`realty.project_${project.status}` as DashKey), project.city].filter(Boolean).join(" · ")}
      actions={
        <>
          <Link href={`${base}/edit`} className="rl-quiet">
            {t("realty.editProject")}
          </Link>
          <ProjectSteps id={id} name={project.name} status={project.status} />
        </>
      }
    >
      <Card
        title={t("realty.units")}
        aside={
          <div className="flex flex-wrap gap-2">
            <ImportSheet what="units" projectId={id} />
            <Link href={`${base}/units/new`} className="rl-quiet">
              {t("realty.addUnit")}
            </Link>
          </div>
        }
      >
        {units.length === 0 ? (
          <Empty
            title={t("realty.noUnits")}
            action={
              <Link href={`${base}/edit?step=buildings`} className="rl-btn">
                {t("realty.makeUnits")}
              </Link>
            }
          >
            {t("realty.noUnitsText")}
          </Empty>
        ) : (
          <>
            <UnitsBar counts={counts} t={t} />
            <div className="rl-towers mt-2">
              {buildings.map((b) => tower(b, units.filter((u) => u.buildingId === b.id)))}
              {alone.length ? tower(null, alone) : null}
            </div>
          </>
        )}
      </Card>
    </RealtyPage>
  );
}
