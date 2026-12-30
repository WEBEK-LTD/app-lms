import { addDays, dayOf } from "../analytics/days";
import { appZone } from "../analytics/zone";
import { localToUtc } from "../bookings/time";
import type { App } from "../data/types";
import { isLate } from "../realty/leads";
import { startingSettings } from "../realty/settings";
import type { RealtyStore } from "../realty/store";
import { getRealtyStore } from "../realty/store/get";
import { REALTY_OPEN_STAGES, REALTY_OPEN_VIEWINGS, type RealtyLead, type RealtySettings, type RealtyViewing } from "../realty/types";
import { teamCan } from "../team/permissions";
import type { OwnerContext } from "./http";

/**
 * 310 The office's clients on a phone, for whom they are: whoever may change
 * the office's settings sees them all, anyone else only the ones given to
 * them (as lib/realty/access.ts, without a browser's session).
 */
export interface PhoneDesk {
  app: App;
  realty: RealtyStore;
  settings: RealtySettings;
  /** `users.id` of whoever holds the phone. */
  me: string;
  all: boolean;
  /** Whose clients are read: everyone's, or theirs. */
  agentId: string | undefined;
}

export async function phoneDesk(ctx: OwnerContext, app: App): Promise<PhoneDesk> {
  const realty = ctx.deps.realty ?? (await getRealtyStore());
  const settings = (await realty.getSettings(app.id)) ?? startingSettings(app, await appZone(ctx.deps.store, app));
  const all = teamCan(ctx.access, "settings", app.id);
  return { app, realty, settings, me: ctx.user.id, all, agentId: all ? undefined : ctx.user.id };
}

export const mine = (desk: Pick<PhoneDesk, "all" | "me">, lead: Pick<RealtyLead, "agentId">) => desk.all || lead.agentId === desk.me;

/** The office's day now, on its own clock. */
export function officeDay(settings: Pick<RealtySettings, "timeZone">, now: Date): { start: Date; end: Date } {
  const day = dayOf(now, settings.timeZone);
  return { start: localToUtc(day, "00:00", settings.timeZone), end: localToUtc(addDays(day, 1), "00:00", settings.timeZone) };
}

/**
 * This person's day: who nobody has called (the longest first), the visits
 * asked for, today's and those still to answer, and who to talk to by the
 * end of the day. One place each: whoever comes is under the visits.
 */
export async function readDay({ app, realty, settings, agentId }: PhoneDesk, now: Date): Promise<{ lateCount: number; late: RealtyLead[]; visits: RealtyViewing[]; due: RealtyLead[] }> {
  const { end } = officeDay(settings, now);
  const [lateCount, fresh, dueLeads, open] = await Promise.all([
    realty.countLate(app.id, new Date(now.getTime() - settings.leads.lateMinutes * 60_000), agentId),
    realty.listLeads({ appId: app.id, agentId, stages: ["new"], perPage: 200 }),
    realty.listLeads({ appId: app.id, agentId, stages: REALTY_OPEN_STAGES, dueBy: end, perPage: 50 }),
    realty.listViewings({ appId: app.id, agentId, statuses: REALTY_OPEN_VIEWINGS }),
  ]);
  const visits = open.filter((v) => v.at < end || v.status === "requested").slice(0, 50);
  const visiting = new Set(visits.map((v) => v.leadId));
  const late = fresh.items.filter((l) => isLate(l, settings.leads.lateMinutes, now)).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  return { lateCount, late, visits, due: dueLeads.items.filter((l) => !visiting.has(l.id) && !late.some((x) => x.id === l.id)) };
}

/** The same day for the app's first screen: how many of each need an answer or a call now, and who came today. */
export async function realtyWaits(ctx: OwnerContext, app: App): Promise<{ late: number; visits: number; due: number; today: number }> {
  const desk = await phoneDesk(ctx, app);
  const now = ctx.deps.now;
  const { start, end } = officeDay(desk.settings, now);
  const [day, came] = await Promise.all([readDay(desk, now), desk.realty.leadCounts(app.id, start, end)]);
  return { late: day.lateCount, visits: day.visits.filter((v) => v.status === "requested" || v.at <= now).length, due: day.due.length, today: came.reduce((n, c) => n + (desk.all || c.agentId === desk.me ? c.count : 0), 0) };
}

/** Yesterday at the office in a line, for the morning brief: who came, the visits made and the contracts signed. */
export async function realtyBrief(realty: RealtyStore, appId: string, day: { start: Date; end: Date }): Promise<{ clients: number; visits: number; contracts: number }> {
  const [came, visits, contracts] = await Promise.all([
    realty.leadCounts(appId, day.start, day.end),
    realty.listViewings({ appId, statuses: ["done"], from: day.start, to: day.end }),
    realty.listContracts({ appId, status: "signed", signedFrom: day.start, signedTo: day.end }),
  ]);
  return { clients: came.reduce((n, c) => n + c.count, 0), visits: visits.length, contracts: contracts.length };
}
