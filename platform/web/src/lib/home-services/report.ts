import { periodOf, type RealtyPeriod as HsPeriod } from "../realty/report";
import { utcToLocal } from "../bookings/time";
import type { HomeServicesStore } from "./store";
import type { HsMoney, HsOrder } from "./types";

export { periodOf, REALTY_PERIODS as HS_PERIODS } from "../realty/report";
export type { HsPeriod };

/** 331 How the company did in a time: what was asked for and came of it, its sales and its share, and how each professional and each service did. */
export interface HsLine {
  id: number;
  requests: number;
  done: number;
  cancelled: number;
  salesCents: number;
  shareCents: number;
  starsSum: number;
  starsCount: number;
}
export interface HsReport {
  requests: number;
  done: number;
  cancelled: number;
  /** Nobody was chosen in time. */
  expired: number;
  /** Repaired again free. */
  warranty: number;
  salesCents: number;
  shareCents: number;
  starsSum: number;
  starsCount: number;
  /** Of those that are over, how many were done, in percent; null with none. */
  rate: number | null;
  services: HsLine[];
  pros: HsLine[];
  /** Each day's sales ("2027-01-02"), none left out. */
  days: { day: string; salesCents: number; done: number }[];
}

const DAY = 86_400_000;

/** `orders`: made or done in the time. Sales are of the jobs done in it. */
export function hsReportOf(orders: readonly HsOrder[], from: Date, to: Date, now: Date, timeZone: string): HsReport {
  const services = new Map<number, HsLine>();
  const pros = new Map<number, HsLine>();
  const of = (lines: Map<number, HsLine>, id: number) => {
    let line = lines.get(id);
    if (!line) lines.set(id, (line = { id, requests: 0, done: 0, cancelled: 0, salesCents: 0, shareCents: 0, starsSum: 0, starsCount: 0 }));
    return line;
  };
  const dayOf = (at: Date) => utcToLocal(at, timeZone).date;
  const days = new Map<string, { day: string; salesCents: number; done: number }>();
  for (let at = from.getTime() + DAY / 2; at < Math.min(to.getTime(), now.getTime() + DAY / 2); at += DAY) {
    const day = dayOf(new Date(at));
    days.set(day, { day, salesCents: 0, done: 0 });
  }
  const sum = { requests: 0, done: 0, cancelled: 0, expired: 0, warranty: 0, salesCents: 0, shareCents: 0, starsSum: 0, starsCount: 0 };
  const inTime = (at: Date | null) => at !== null && at >= from && at < to;
  for (const o of orders) {
    // 331.6 The stores' reviewers' own.
    if (o.sample) continue;
    const lines = [of(services, o.serviceId), ...(o.proId === null ? [] : [of(pros, o.proId)])];
    if (inTime(o.createdAt)) {
      sum.requests += 1;
      if (o.warrantyOf !== null) sum.warranty += 1;
      if (o.status === "expired") sum.expired += 1;
      if (o.status === "cancelled") sum.cancelled += 1;
      for (const line of lines) {
        line.requests += 1;
        if (o.status === "cancelled") line.cancelled += 1;
      }
    }
    if (o.status === "done" && inTime(o.doneAt)) {
      const cents = o.cents ?? 0;
      for (const line of [sum, ...lines]) {
        line.done += 1;
        line.salesCents += cents;
        line.shareCents += o.commissionCents;
        if (o.stars !== null) {
          line.starsSum += o.stars;
          line.starsCount += 1;
        }
      }
      const day = days.get(dayOf(o.doneAt!));
      if (day) {
        day.salesCents += cents;
        day.done += 1;
      }
    }
  }
  const over = sum.done + sum.cancelled + sum.expired;
  const most = (a: HsLine, b: HsLine) => b.salesCents - a.salesCents || b.done - a.done || b.requests - a.requests;
  const listed = (lines: Map<number, HsLine>) => [...lines.values()].filter((l) => l.requests > 0 || l.done > 0).sort(most);
  return { ...sum, rate: over ? Math.round((sum.done / over) * 100) : null, services: listed(services), pros: listed(pros), days: [...days.values()] };
}

export async function readHsReport(store: HomeServicesStore, appId: string, period: HsPeriod, now: Date, timeZone: string): Promise<HsReport> {
  const { from, to } = periodOf(period, now, timeZone);
  // A job done in the time may have been asked for up to a month before it.
  const { items } = await store.listOrders({ appId, from: new Date(from.getTime() - 31 * DAY), to, limit: 20_000 });
  return hsReportOf(items, from, to, now, timeZone);
}

/** What a professional is owed (+) or owes (−), and the totals of both. */
export function walletsOf(balances: ReadonlyMap<number, number>) {
  let owed = 0;
  let owing = 0;
  for (const cents of balances.values()) {
    if (cents > 0) owed += cents;
    else owing -= cents;
  }
  return { owed, owing };
}

/** The company's share that came in a time, as its wallet rows say. */
export const rowsIn = (rows: readonly HsMoney[], from: Date) => rows.filter((r) => r.at >= from);

export function localDayStart(now: Date, timeZone: string): Date {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const of = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return new Date(now.getTime() - (of("hour") * 3600 + of("minute") * 60 + of("second")) * 1000 - now.getMilliseconds());
}
