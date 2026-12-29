import type { DashKey } from "@/i18n/dashboard";
import type { DashboardText } from "@/lib/dashboard-words";
import { isLate } from "@/lib/realty/leads";
import type { RealtyLead, RealtySettings } from "@/lib/realty/types";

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

export function leadWhen(text: DashboardText, lead: RealtyLead, settings: RealtySettings, now: Date): { when: string; late: boolean } {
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
