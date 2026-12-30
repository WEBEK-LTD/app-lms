import { addDays, dayOf } from "../analytics/days";
import { appZone } from "../analytics/zone";
import { localToUtc } from "../bookings/time";
import type { App } from "../data/types";
import { startingSettings } from "../realty/settings";
import type { RealtyStore } from "../realty/store";
import { getRealtyStore } from "../realty/store/get";
import { REALTY_OPEN_STAGES, type RealtyLead, type RealtySettings } from "../realty/types";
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

/** What waits for this person: clients nobody has called, visits asked for, follow-ups due by the end of the day; and who came today. */
export async function realtyWaits(ctx: OwnerContext, app: App): Promise<{ late: number; visits: number; due: number; today: number }> {
  const desk = await phoneDesk(ctx, app);
  const { realty, settings, agentId } = desk;
  const now = ctx.deps.now;
  const { start, end } = officeDay(settings, now);
  const [late, asked, due, came] = await Promise.all([
    realty.countLate(app.id, new Date(now.getTime() - settings.leads.lateMinutes * 60_000), agentId),
    realty.listViewings({ appId: app.id, agentId, statuses: ["requested"], from: now }),
    realty.listLeads({ appId: app.id, agentId, stages: REALTY_OPEN_STAGES, dueBy: end, perPage: 1 }),
    realty.leadCounts(app.id, start, end),
  ]);
  return { late, visits: asked.length, due: due.total, today: came.reduce((n, c) => n + (desk.all || c.agentId === desk.me ? c.count : 0), 0) };
}
