export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import type { DashKey } from "@/i18n/dashboard";
import { dashboardText } from "@/lib/dashboard-lang";
import { maySee, realtyPage, realtyPeople, settingsOf } from "@/lib/realty/access";
import { hasWish, matchUnits } from "@/lib/realty/match";
import { priceField, realtyMoney, unitSize } from "@/lib/realty/pricing";
import { getRealtyStore } from "@/lib/realty/store/server";
import type { RealtyEvent, RealtyEventKind, RealtyUnit } from "@/lib/realty/types";
import { Card, NotRealty, RealtyPage } from "../../parts";
import { ago, dayAndTime, leadWhen } from "../words";
import { AddVisit, VisitAnswers } from "../../visits/work";
import { AgentPicker, ClientDetails, ContactForm, Stages, TakeUnit } from "./work";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("realty.client") };
}

const ICONS: Record<RealtyEventKind, IconName> = { created: "person_add", asked: "chat", note: "edit_note", call: "call", whatsapp: "chat", stage: "flag", assigned: "person", followup: "schedule", unit: "home", viewing: "event", contract: "assignment" };

/** 310 A client: call or write, what was said, what they want, and the units that suit them. */
export default async function RealtyClientPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ again?: string }> }) {
  const desk = await realtyPage("messages");
  const text = await dashboardText();
  const { t, lang } = text;
  if (!desk) return <NotRealty title={t("realty.client")} t={t} />;
  const id = Number((await params).id);
  const store = await getRealtyStore();
  const app = desk.app.id;
  const lead = Number.isSafeInteger(id) && id > 0 ? await store.getLead(app, id) : null;
  if (!lead || !maySee(desk, lead)) notFound();
  const now = new Date();
  const [settings, people, events, projects, unit, free, visits, contracts] = await Promise.all([
    settingsOf(desk.app),
    realtyPeople(desk.context),
    store.listEvents(app, id),
    store.listProjects(app),
    lead.unitId === null ? null : store.getUnit(app, lead.unitId),
    hasWish(lead.wish) ? store.listUnits({ appId: app, status: "available", active: true }) : [],
    store.listViewings({ appId: app, leadId: id }),
    store.listContracts({ appId: app, leadId: id }),
  ]);
  const models = (await Promise.all([...new Set([...free, ...(unit ? [unit] : [])].flatMap((u) => (u.projectId === null ? [] : [u.projectId])))].map((p) => store.listModels(app, p)))).flat();
  const matches = matchUnits(lead.wish, free, projects, models).filter((m) => m.unit.id !== lead.unitId);
  const nameOf = new Map(people.map((p) => [p.id, p.name]));
  const projectOf = new Map(projects.map((p) => [p.id, p.name]));
  const { when, late } = leadWhen(text, lead, settings, now);
  const unitLine = (u: RealtyUnit) => {
    const size = unitSize(u, models.find((m) => m.id === u.modelId));
    return [u.projectId === null ? u.title : projectOf.get(u.projectId), size.area ? t(`realty.area_${settings.areaUnit}`, { area: size.area }) : null, size.bedrooms !== null ? t("realty.bedroomsN", { count: size.bedrooms }) : null, u.floor !== null ? t("realty.floorN", { floor: u.floor }) : null].filter(Boolean).join(" · ");
  };
  const said = (e: RealtyEvent): string => {
    const { data } = e;
    if (e.kind === "stage") return t("realty.ev_stage", { stage: t(`realty.stage_${data.to ?? "new"}` as DashKey) });
    if (e.kind === "assigned") return data.agentId ? t("realty.ev_assigned", { name: nameOf.get(data.agentId) ?? t("realty.someone") }) : t("realty.ev_unassigned");
    if (e.kind === "unit") return data.unitId ? t("realty.ev_unit", { code: data.unit ?? "" }) : t("realty.ev_noUnit");
    if (e.kind === "viewing" && data.viewing) return t(`realty.ev_viewing_${data.viewing.status}`, { what: data.unit ?? "", when: dayAndTime(text, new Date(data.viewing.at), now, settings.timeZone) });
    if (e.kind === "contract" && data.contract) return t(`realty.ev_contract_${data.contract.status}`, { number: data.contract.number, unit: data.unit ?? "" });
    if (e.kind === "created" || e.kind === "asked") return t(`realty.ev_${e.kind}`, { source: t(`realty.source_${data.source ?? "other"}` as DashKey) });
    const what = t(`realty.ev_${e.kind}` as DashKey);
    return data.result ? `${what}: ${t(`realty.result_${data.result}` as DashKey)}` : what;
  };
  const places = [...(unit ? [{ value: `unit:${unit.id}`, label: [t("realty.unitN", { code: unit.title ?? unit.code }), unit.projectId === null ? null : projectOf.get(unit.projectId)].filter(Boolean).join(" · ") }] : []), ...projects.filter((p) => p.status === "published").map((p) => ({ value: `project:${p.id}`, label: p.name })), { value: "office:", label: t("realty.visitOffice") }];
  const openVisits = visits.filter((v) => v.status === "requested" || v.status === "confirmed").sort((a, b) => a.at.getTime() - b.at.getTime());
  // One contract at a time for a unit: a cancelled one leaves it free for another.
  const mayWrite = unit !== null && unit.purpose === "sale" && lead.stage !== "lost" && (unit.leadId === null || unit.leadId === lead.id) && !contracts.some((c) => c.unitId === unit.id && c.status !== "cancelled");
  const whatsapp = lead.phone?.replace(/\D/g, "");
  return (
    <RealtyPage
      back={{ href: "/dashboard/realty/clients", label: t("realty.clients") }}
      title={lead.name}
      intro={
        <>
          <span className={late ? "rl-late" : undefined}>{when}</span> · {t(`realty.source_${lead.source}` as DashKey)}
        </>
      }
      actions={
        lead.phone ? (
          <>
            <a href={`tel:${lead.phone}`} className="rl-quiet">
              <Icon name="call" size={19} />
              <bdi dir="ltr">{lead.phone}</bdi>
            </a>
            <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className="rl-btn">
              <Icon name="chat" size={19} />
              {t("realty.writeWhatsapp")}
            </a>
          </>
        ) : null
      }
    >
      {(await searchParams).again ? (
        <p role="status" className="rl-card m-0 px-5 py-4 text-[15px]">
          {t("realty.alreadyClient")}
        </p>
      ) : null}
      <Stages id={id} stage={lead.stage} />
      <div className="rl-two">
        <div>
          <Card title={t("realty.logContact")}>
            <ContactForm id={id} />
          </Card>
          <Card title={t("realty.history")}>
            <ol className="rl-history">
              {events.map((e) => (
                <li key={e.id}>
                  <i aria-hidden="true">
                    <Icon name={ICONS[e.kind]} size={18} />
                  </i>
                  <div className="min-w-0 pt-1.5">
                    <p className="m-0 text-[15px] font-semibold">{said(e)}</p>
                    {e.text ? <p className="m-0 mt-0.5 text-[15px] leading-relaxed break-words whitespace-pre-line">{e.text}</p> : null}
                    {e.data.nextAt ? <p className="m-0 mt-0.5 text-[14px] text-(--sp-muted)">{t("realty.nextIs", { when: dayAndTime(text, new Date(e.data.nextAt), now, settings.timeZone) })}</p> : null}
                    <p className="m-0 mt-0.5 text-[13px] text-(--sp-muted)">
                      {[e.by ? nameOf.get(e.by) : null, ago(text, e.createdAt, now)].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>
        <div>
          <Card title={t("realty.theirUnit")}>
            {unit ? (
              <>
                <div>
                  <p className="m-0 flex items-center gap-2 text-[18px] font-bold">
                    <span className="rl-dot" data-s={unit.status} />
                    {t("realty.unitN", { code: unit.code })}
                  </p>
                  <p className="m-0 mt-1 text-[14.5px] text-(--sp-muted)">{unitLine(unit)}</p>
                  {unit.priceCents !== null ? <p className="m-0 mt-1 text-[17px] font-semibold">{realtyMoney(unit.priceCents, settings.currency, lang)}</p> : null}
                  <p className="m-0 mt-2 text-[14px] text-(--sp-muted)">{t(unit.leadId === lead.id ? `realty.held_${unit.status}` as DashKey : unit.leadId !== null || unit.status === "sold" ? "realty.takenByOther" : "realty.heldLater")}</p>
                </div>
                {lead.stage === "won" ? null : (
                  <div>
                    <TakeUnit id={id} unitId={null} quiet>
                      {t("realty.dropUnit")}
                    </TakeUnit>
                  </div>
                )}
              </>
            ) : (
              <p className="m-0 text-[15px] text-(--sp-muted)">{t("realty.noUnitYet")}</p>
            )}
          </Card>
          {contracts.length || mayWrite ? (
            <Card title={t("realty.contracts")}>
              {contracts.length ? (
                <ul className="m-0 flex list-none flex-col gap-3 p-0">
                  {contracts.map((c) => (
                    <li key={c.id} className="flex flex-wrap items-baseline justify-between gap-3">
                      <Link href={`/dashboard/realty/contracts/${c.id}`} className="text-[16px] font-bold text-(--sp-ink)">
                        {t("realty.contractN", { number: c.number })}
                      </Link>
                      <span className="text-[14.5px] text-(--sp-muted)">{[c.unit, t(`realty.contract_${c.status}` as DashKey)].join(" · ")}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              {mayWrite ? (
                <Link href={`/dashboard/realty/contracts/new?client=${id}`} className="rl-btn self-start">
                  {t("realty.cWrite")}
                </Link>
              ) : null}
            </Card>
          ) : null}
          <Card title={t("realty.visits")}>
            {openVisits.length ? (
              <ul className="m-0 flex list-none flex-col gap-4 p-0">
                {openVisits.map((v) => (
                  <li key={v.id} className="flex flex-col gap-2.5">
                    <div>
                      <p className="m-0 text-[16px] font-bold">{dayAndTime(text, v.at, now, settings.timeZone)}</p>
                      <p className="m-0 text-[14.5px] text-(--sp-muted)">
                        <bdi>{v.what}</bdi> · {t(`realty.visit_${v.status}` as DashKey)}
                      </p>
                    </div>
                    <span className="self-start">
                      <VisitAnswers id={v.id} answers={v.at <= now ? ["done", "missed"] : v.status === "requested" ? ["confirmed", "cancelled"] : ["cancelled"]} />
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
            <AddVisit leadId={id} places={places} />
          </Card>
          {lead.stage === "won" ? null : (
            <Card title={t("realty.suits")}>
              {matches.length ? (
                <ul className="m-0 flex list-none flex-col gap-4 p-0">
                  {matches.map(({ unit: u, over }) => (
                    <li key={u.id} className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="m-0 text-[16px] font-bold">{t("realty.unitN", { code: u.code })}</p>
                        <p className="m-0 text-[14px] text-(--sp-muted)">{unitLine(u)}</p>
                        {u.priceCents !== null ? (
                          <p className="m-0 text-[15px]">
                            {realtyMoney(u.priceCents, settings.currency, lang)} {over ? <span className="rl-late text-[13px]">{t("realty.overBudget")}</span> : null}
                          </p>
                        ) : null}
                      </div>
                      <TakeUnit id={id} unitId={u.id} quiet>
                        {t("realty.pickUnit")}
                      </TakeUnit>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="m-0 text-[15px] text-(--sp-muted)">{t(hasWish(lead.wish) ? "realty.noSuits" : "realty.sayWish")}</p>
              )}
            </Card>
          )}
          {desk.all ? (
            <Card>
              <AgentPicker id={id} agentId={lead.agentId} people={people} />
            </Card>
          ) : null}
          <Card title={t("realty.wishAndDetails")}>
            <ClientDetails
              id={id}
              currency={settings.currency}
              projects={projects.filter((p) => p.status !== "archived").map((p) => ({ id: p.id, name: p.name }))}
              mayDelete={desk.all}
              initial={{
                person: { name: lead.name, phone: lead.phone ?? "", email: lead.email ?? "", source: lead.source },
                wish: {
                  purpose: lead.wish.purpose ?? "",
                  budgetMin: priceField(lead.wish.budgetMinCents, settings.currency),
                  budgetMax: priceField(lead.wish.budgetMaxCents, settings.currency),
                  bedrooms: lead.wish.bedrooms?.toString() ?? "",
                  areaMin: lead.wish.areaMin?.toString() ?? "",
                  city: lead.wish.city ?? "",
                  projectIds: lead.wish.projectIds,
                  note: lead.wish.note ?? "",
                },
              }}
            />
          </Card>
        </div>
      </div>
    </RealtyPage>
  );
}
