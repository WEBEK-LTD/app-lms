import type { DashKey } from "@/i18n/dashboard";
import type { DashboardText } from "../dashboard-words";
import { isLate } from "./leads";
import { unitSize } from "./pricing";
import type { RealtyEvent, RealtyLead, RealtyModel, RealtySettings, RealtyUnit } from "./types";

/** 310 When a client came, is due or is late, as a person says it, on the office's own clock. */

export function ago(text: Pick<DashboardText, "lang" | "t">, from: Date, now: Date): string {
  const minutes = Math.round((from.getTime() - now.getTime()) / 60_000);
  if (minutes === 0) return text.t("realty.now");
  const [n, unit] = Math.abs(minutes) < 60 ? ([minutes, "minute"] as const) : Math.abs(minutes) < 60 * 24 ? ([Math.round(minutes / 60), "hour"] as const) : ([Math.round(minutes / 1440), "day"] as const);
  return new Intl.RelativeTimeFormat(text.lang === "ar" ? "ar-EG-u-nu-latn" : text.lang, { numeric: "auto" }).format(n, unit);
}

const dayOf = (at: Date, timeZone: string) => new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(at);

/** "Today 11:00", "Tomorrow 11:00", "3 Jan 11:00". */
export function dayAndTime(text: Pick<DashboardText, "t" | "date">, at: Date, now: Date, timeZone: string): string {
  const time = text.date(at, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone });
  const day = dayOf(at, timeZone);
  if (day === dayOf(now, timeZone)) return text.t("realty.todayAt", { time });
  if (day === dayOf(new Date(now.getTime() + 86_400_000), timeZone)) return text.t("realty.tomorrowAt", { time });
  return `${text.date(at, { day: "numeric", month: "short", timeZone })} ${time}`;
}

export function leadWhen(text: Pick<DashboardText, "lang" | "t" | "date">, lead: RealtyLead, settings: RealtySettings, now: Date): { when: string; late: boolean } {
  if (isLate(lead, settings.leads.lateMinutes, now)) return { when: text.t("realty.lateSince", { time: ago(text, lead.createdAt, now) }), late: true };
  if (lead.nextAt) return { when: dayAndTime(text, lead.nextAt, now, settings.timeZone), late: lead.nextAt < now };
  return { when: ago(text, lead.lastContactAt ?? lead.createdAt, now), late: false };
}

/** "3 bedrooms, New Cairo". */
export function wishLine(text: Pick<DashboardText, "t" | "lang">, lead: Pick<RealtyLead, "wish">): string | null {
  const { bedrooms, areaMin, city, note, purpose } = lead.wish;
  const parts = [bedrooms !== null ? text.t("realty.bedroomsN", { count: bedrooms }) : null, areaMin !== null ? text.t("realty.fromArea", { area: areaMin }) : null, city, purpose === "rent" ? text.t("realty.purpose_rent" as DashKey) : null].filter(Boolean);
  return parts.length ? parts.join(text.lang === "ar" ? "، " : ", ") : note ? (note.length > 70 ? `${note.slice(0, 70)}…` : note) : null;
}

/** One line of a client's history: "Call: Interested", "Visit confirmed: Unit A-702, tomorrow 11:00". */
export function eventLine({ t, date }: Pick<DashboardText, "t" | "date">, e: RealtyEvent, about: { nameOf: ReadonlyMap<string, string>; now: Date; timeZone: string }): string {
  const { data } = e;
  if (e.kind === "stage") return t("realty.ev_stage", { stage: t(`realty.stage_${data.to ?? "new"}` as DashKey) });
  if (e.kind === "assigned") return data.agentId ? t("realty.ev_assigned", { name: about.nameOf.get(data.agentId) ?? t("realty.someone") }) : t("realty.ev_unassigned");
  if (e.kind === "unit") return data.unitId ? t("realty.ev_unit", { code: data.unit ?? "" }) : t("realty.ev_noUnit");
  if (e.kind === "viewing" && data.viewing) return t(`realty.ev_viewing_${data.viewing.status}`, { what: data.unit ?? "", when: dayAndTime({ t, date }, new Date(data.viewing.at), about.now, about.timeZone) });
  if (e.kind === "contract" && data.contract) return t(`realty.ev_contract_${data.contract.status}`, { number: data.contract.number, unit: data.unit ?? "" });
  if (e.kind === "created" || e.kind === "asked") return t(`realty.ev_${e.kind}`, { source: t(`realty.source_${data.source ?? "other"}` as DashKey) });
  const what = t(`realty.ev_${e.kind}` as DashKey);
  return data.result ? `${what}: ${t(`realty.result_${data.result}` as DashKey)}` : what;
}

/** "Unit A-702", or a property's own title: "A villa with a garden". */
export const unitName = ({ t }: Pick<DashboardText, "t">, u: Pick<RealtyUnit, "title" | "code">) => u.title ?? t("realty.unitN", { code: u.code });

/** "Nasma · 145 m² · 3 bedrooms · Floor 7". */
export function unitLine({ t }: Pick<DashboardText, "t">, u: RealtyUnit, about: { projectOf: ReadonlyMap<number, string>; models: RealtyModel[]; areaUnit: RealtySettings["areaUnit"] }): string {
  const size = unitSize(u, about.models.find((m) => m.id === u.modelId));
  return [u.projectId === null ? u.title : about.projectOf.get(u.projectId), size.area ? t(`realty.area_${about.areaUnit}`, { area: size.area }) : null, size.bedrooms !== null ? t("realty.bedroomsN", { count: size.bedrooms }) : null, u.floor !== null ? t("realty.floorN", { floor: u.floor }) : null].filter(Boolean).join(" · ");
}

/** The same under its own name: a property's city in place of the title it repeats. */
export const unitDetails = (text: Pick<DashboardText, "t">, u: RealtyUnit, about: Parameters<typeof unitLine>[2]) => (u.projectId === null ? unitLine(text, { ...u, title: u.city }, about) : unitLine(text, u, about));

/** What a client can be shown: the unit they are taking, each project in the app, or the office itself. */
export function visitPlaces({ t }: Pick<DashboardText, "t">, unit: RealtyUnit | null, projects: { id: number; name: string; status: string }[]): { unitId: number | null; projectId: number | null; label: string }[] {
  const of = unit && projects.find((p) => p.id === unit.projectId);
  return [
    ...(unit ? [{ unitId: unit.id, projectId: null, label: [unitName({ t }, unit), of?.name].filter(Boolean).join(" · ") }] : []),
    ...projects.filter((p) => p.status === "published").map((p) => ({ unitId: null, projectId: p.id, label: p.name })),
    { unitId: null, projectId: null, label: t("realty.visitOffice") },
  ];
}
