import { addDays, isDate, localToUtc, minutesOf, timeOf, utcToLocal, weekdayOf } from "../bookings/time";
import { isOpenStage, moveLead, type Deps } from "./leads";
import { REALTY_LIMITS, REALTY_OPEN_VIEWINGS, type RealtyLead, type RealtySettings, type RealtyViewing, type RealtyViewingStatus } from "./types";

/**
 * 310 Visits: a slot in the office's hours, as many at once as it takes.
 * Asked for in the app or written by the office, confirmed, then done (or
 * nobody came). The client's follow-up is the visit's time, and confirming
 * one moves them to the viewing stage.
 */

/** How long before its slot a visit can still be asked. */
export const NOTICE_MINUTES = 60;

export interface Slot {
  time: string;
  at: Date;
  free: boolean;
}

/** A day's slots; none on a closed day, beyond the days ahead, or already past. */
export function slotsOf(settings: Pick<RealtySettings, "viewings" | "timeZone">, date: string, booked: Pick<RealtyViewing, "at" | "status">[], now: Date): Slot[] {
  const v = settings.viewings;
  if (!isDate(date)) return [];
  const today = utcToLocal(now, settings.timeZone).date;
  if (!v.on || v.closedDays.includes(weekdayOf(date)) || date < today || date > addDays(today, v.daysAhead)) return [];
  const [opens, closes] = [minutesOf(v.opens), minutesOf(v.closes)];
  if (opens === null || closes === null) return [];
  const slots: Slot[] = [];
  for (let m = opens; m + v.minutes <= closes; m += v.minutes) {
    const time = timeOf(m);
    const at = localToUtc(date, time, settings.timeZone);
    if (at.getTime() < now.getTime() + NOTICE_MINUTES * 60_000) continue;
    const meets = booked.filter((b) => (REALTY_OPEN_VIEWINGS as readonly RealtyViewingStatus[]).includes(b.status) && Math.abs(b.at.getTime() - at.getTime()) < v.minutes * 60_000);
    slots.push({ time, at, free: meets.length < v.atOnce });
  }
  return slots;
}

export interface ViewingAsk {
  unitId: number | null;
  projectId: number | null;
  what: string;
  at: Date;
  note?: string | null;
  userId?: number | null;
  lang?: string | null;
  /** The office writes one that is already agreed. */
  status?: "requested" | "confirmed";
}

export async function bookViewing(deps: Deps, lead: RealtyLead, ask: ViewingAsk, settings: RealtySettings): Promise<RealtyViewing | "full" | "many"> {
  const { store, now, by } = deps;
  const { minutes, atOnce } = settings.viewings;
  // The office may put as many as it wants in a slot.
  const limits = by === null ? { minutes, atOnce, perPerson: REALTY_LIMITS.openViewingsPerPerson } : { minutes, atOnce: 1000, perPerson: 1000 };
  const made = await store.createViewing({ appId: lead.appId, leadId: lead.id, userId: ask.userId ?? lead.userId, unitId: ask.unitId, projectId: ask.projectId, at: ask.at, status: ask.status ?? "requested", what: ask.what.slice(0, 255), note: ask.note?.trim().slice(0, 1000) || null, lang: ask.lang ?? null }, limits, now);
  if (typeof made === "string") return made;
  await store.addEvent({ appId: lead.appId, leadId: lead.id, kind: "viewing", by, text: made.note, data: { viewing: { at: made.at.toISOString(), status: made.status }, unit: made.what }, createdAt: now });
  await store.updateLead(lead.appId, lead.id, { nextAt: made.at, ...(lead.unitId === null && ask.unitId !== null && lead.stage !== "negotiation" && isOpenStage(lead.stage) ? { unitId: ask.unitId } : {}) }, now);
  if (made.status === "confirmed") await toViewing(deps, lead);
  return made;
}

async function toViewing(deps: Deps, lead: Pick<RealtyLead, "appId" | "id">) {
  const now = await deps.store.getLead(lead.appId, lead.id);
  if (now && (now.stage === "new" || now.stage === "contacted")) await moveLead(deps, lead.appId, lead.id, "viewing");
}

/** Which way a visit can go. */
const FROM: Record<Exclude<RealtyViewingStatus, "requested">, readonly RealtyViewingStatus[]> = { confirmed: ["requested"], done: ["requested", "confirmed"], missed: ["requested", "confirmed"], cancelled: ["requested", "confirmed"] };

export async function setViewing(deps: Deps, appId: string, id: number, status: Exclude<RealtyViewingStatus, "requested">): Promise<RealtyViewing | null> {
  const { store, now, by } = deps;
  if (!(await store.moveViewing(appId, id, FROM[status], { status }, now))) return null;
  const viewing = (await store.getViewing(appId, id))!;
  await store.addEvent({ appId, leadId: viewing.leadId, kind: "viewing", by, text: null, data: { viewing: { at: viewing.at.toISOString(), status }, unit: viewing.what }, createdAt: now });
  if (status === "confirmed" || status === "done") await toViewing(deps, { appId, id: viewing.leadId });
  // Its time isn't a follow-up any more.
  const lead = await store.getLead(appId, viewing.leadId);
  if (status !== "confirmed" && lead?.nextAt?.getTime() === viewing.at.getTime()) await store.updateLead(appId, lead.id, { nextAt: null }, now);
  return viewing;
}
