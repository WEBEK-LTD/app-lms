import { LANG_INFO } from "@/i18n/config";
import { countryName } from "../../../account/country";
import { businessCsv, businessCsvName, HOURS, type CsvTable, type Slots } from "../../../admin/business/common";
import { addDays, dayOf } from "../../../analytics/days";
import { keepSum } from "../../../i18n/sums";
import { count } from "../../../owner/content/build";
import type { Chart, Fact, Pick, Section, Table, Tile, To, Tone } from "../../../owner/content/types";
import { change, percent, PERIODS, periodFrom, REPORT_ZONE, type Period } from "../../../site-analytics/period";
import { AREA_NAMES, CHANNEL_NAMES, DEVICE_NAMES, SITE_AREAS, type Channel, type Device, type SiteArea, type VisitKey } from "../../../site-analytics/types";
import { FILTER_LABEL, type FilterParam } from "../../../site-analytics/filters";
import { filterValues } from "../../../site-analytics/report";
import type { StaffContext } from "../../api/http";
import { money } from "../build";
import { sayer } from "../says";
import type { AdminCollection, AdminContent } from "../types";
import { ANALYTICS_NAMES } from "./analytics-words";

/** 326 What the pages of Admin › Analytics are made of on the phone: the period and the filters as choices, numbers with what they were, ranked lists, charts, and their numbers on a page of their own. */

// Read once an answer ---------------------------------------------------------

const kept = new WeakMap<StaffContext, Map<string, unknown>>();
/** What a page and its choices both need is read once. */
export function once<T>(c: AdminContent, key: string, make: () => T): T {
  const mine = kept.get(c.staff) ?? new Map<string, unknown>();
  kept.set(c.staff, mine);
  if (!mine.has(key)) mine.set(key, make());
  return mine.get(key) as T;
}

// Words -----------------------------------------------------------------------

/** A name the reports write in English, in the person's language. */
export const named = (c: AdminContent, english: string): string => once(c, "names", () => sayer(c.lang, ANALYTICS_NAMES, c.k))(english);

/** A number with its noun in Arabic: one, two, 3 to 10, and the rest. */
export function arabic(n: number, one: string, two: string, few: string, many: string): string {
  const shown = n.toLocaleString("en-US");
  if (n === 1) return one;
  if (n === 2) return two;
  const end = n % 100;
  return `${shown} ${end >= 3 && end <= 10 ? few : end >= 11 ? many : one.split(" ")[0]}`;
}
export const daysText = (c: AdminContent, n: number): string =>
  Number.isInteger(n) ? c.w(n === 1 ? "1 day" : `${count(c, n)} days`, n === 0 ? "0 يوم" : arabic(n, "يوم واحد", "يومان", "أيام", "يومًا"), `${count(c, n)} gün`) : c.w(`${n} days`, `${n} يوم`, `${count(c, n)} gün`);

const dates = (c: AdminContent, options: Intl.DateTimeFormatOptions) => once(c, `date ${JSON.stringify(options)}`, () => new Intl.DateTimeFormat(c.lang === "en" ? "en-GB" : LANG_INFO[c.lang].intl, { timeZone: "UTC", ...options }));
/** "12 Dec", "12 Dec 2026". */
export const dayName = (c: AdminContent, day: string, year = false): string => dates(c, { day: "numeric", month: "short", ...(year ? { year: "numeric" } : {}) }).format(new Date(`${day}T00:00:00Z`));
export const monthName = (c: AdminContent, month: string, year = true): string => dates(c, { month: "short", ...(year ? { year: "numeric" } : {}) }).format(new Date(`${month}-01T00:00:00Z`));
/** Monday is 0. 2024-01-01 was one. */
export const weekdayName = (c: AdminContent, n: number, short = false): string => dates(c, { weekday: short ? "short" : "long" }).format(new Date(Date.UTC(2024, 0, 1 + n)));
/** A moment in the team's time. */
export const moment = (c: AdminContent, at: Date, date = true): string => dates(c, { ...(date ? { day: "numeric", month: "short", year: "numeric" } : {}), hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: REPORT_ZONE }).format(at);

/** "1h 04m", "3m 12s", "45s". */
export function spent(c: AdminContent, seconds: number): string {
  const s = Math.round(seconds);
  const [h, m, sec] = [c.w("h", " س", " sa"), c.w("m", " د", " dk"), c.w("s", " ث", " sn")];
  if (s < 60) return `${s}${sec}`;
  if (s < 3600) return `${Math.floor(s / 60)}${m} ${String(s % 60).padStart(2, "0")}${sec}`;
  return `${Math.floor(s / 3600)}${h} ${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}${m}`;
}
/** An amount inside a sentence. */
export const sum = (c: AdminContent, cents: number, currency: string): string => (c.lang === "ar" ? keepSum(money(c, cents, currency)) : money(c, cents, currency));
export const list = (c: AdminContent, parts: string[]): string => parts.join(c.w(", ", "، ", ", "));
export const oneDecimal = (c: AdminContent, n: number): string => count(c, Math.round(n * 10) / 10);

export const country = (c: AdminContent, code: string | null | undefined): string => (!code || code === "-" || code === "unknown" ? named(c, "Not known") : countryName(code, c.lang));
export function language(c: AdminContent, code: string | null | undefined, none = "Not known"): string {
  if (!code || code === "-" || code === "unknown") return named(c, none);
  try {
    return once(c, "languages", () => new Intl.DisplayNames([c.lang], { type: "language" })).of(code) ?? code;
  } catch {
    return code;
  }
}

/** A value of the visits in words (lib/site-analytics/report.ts `nameOf`). */
export function visitName(c: AdminContent, key: VisitKey, value: string | null): string {
  if (key === "country") return country(c, value);
  if (key === "language") return language(c, value, "Not said");
  if (key === "area") return named(c, AREA_NAMES[value as SiteArea] ?? value ?? "");
  if (key === "channel") return named(c, CHANNEL_NAMES[value as Channel] ?? value ?? "");
  if (key === "device") return named(c, DEVICE_NAMES[value as Device] ?? value ?? "");
  if (key === "signedIn") return named(c, value === "1" ? "Signed in to an account" : "Not signed in");
  if (value === null || value === "") return named(c, key === "city" ? "City not known" : "Not said");
  const inside = key === "browser" ? /^Inside (.+)$/.exec(value)?.[1] : null;
  if (inside) return c.w(value, `داخل ${inside}`, `${inside} içinde`);
  return OWN_WORDS.has(value) ? named(c, value) : value;
}
/** What the count itself writes among the names of sites, systems and browsers. */
const OWN_WORDS = new Set(["Direct", "Other", "Other assistants", "Not named", "Under 360 px", "1920 px and up"]);

/** The columns and units the pages say again and again. */
export const words = (c: AdminContent) =>
  once(c, "words", () => ({
    visitors: c.w("Visitors", "الزوار", "Ziyaretçi"),
    visits: c.w("Visits", "الزيارات", "Ziyaret"),
    pages: c.w("Pages", "الصفحات", "Sayfa"),
    page: c.w("Page", "الصفحة", "Sayfa"),
    views: c.w("Views", "المشاهدات", "Görüntüleme"),
    accounts: c.w("Accounts", "الحسابات", "Hesap"),
    clicks: c.w("Clicks", "النقرات", "Tıklama"),
    share: c.w("Share", "النسبة", "Pay"),
    change: c.w("Change", "التغير", "Değişim"),
    day: c.w("Day", "اليوم", "Gün"),
    month: c.w("Month", "الشهر", "Ay"),
    total: c.w("Total", "الإجمالي", "Toplam"),
    payments: c.w("Payments", "المدفوعات", "Ödeme"),
    money: c.w("Money", "المبلغ", "Tutar"),
    apps: c.w("Apps", "التطبيقات", "Uygulama"),
    client: c.w("Client", "العميل", "Müşteri"),
    now: c.w("This period", "هذه الفترة", "Bu dönem"),
    before: c.w("The period before", "الفترة السابقة", "Önceki dönem"),
    sameDay: c.w("The same day before", "اليوم المقابل من قبل", "Önceki dönemde aynı gün"),
    source: c.w("Source", "المصدر", "Kaynak"),
    country: c.w("Country", "الدولة", "Ülke"),
    onePage: c.w("One page", "صفحة واحدة", "Tek sayfa"),
    fresh: c.w("new", "جديد", "yeni"),
  }));

// The period and the filters --------------------------------------------------

const PERIOD_WORDS: Record<string, readonly [string, string]> = { today: ["اليوم", "Bugün"], yesterday: ["أمس", "Dün"], "7": ["7 أيام", "7 gün"], "30": ["30 يومًا", "30 gün"], "90": ["90 يومًا", "90 gün"], month: ["هذا الشهر", "Bu ay"], "last-month": ["الشهر الماضي", "Geçen ay"], "365": ["12 شهرًا", "12 ay"] };
export const periodLabel = (c: AdminContent, key: string): string => {
  const words = PERIOD_WORDS[key];
  const english = PERIODS.find((p) => p.key === key)?.label;
  return words && english ? c.w(english, words[0], words[1]) : c.w("Days you choose", "أيام تختارها", "Seçtiğiniz günler");
};

/** Two days chosen count only when they are asked for. */
export const periodOf = (c: AdminContent): Period => periodFrom(c.picked.p === "custom" ? { from: c.picked.from, to: c.picked.to } : { p: c.picked.p }, c.now);

export function periodPicks(c: AdminContent): Pick[] {
  const today = dayOf(c.now, REPORT_ZONE);
  return [
    { name: "p", label: c.w("Period", "الفترة", "Dönem"), options: [...PERIODS.map((p) => p.key), "custom"].map((value) => ({ value, label: periodLabel(c, value) })), value: "30" },
    ...(c.picked.p === "custom"
      ? [
          { name: "from", label: c.w("From", "من", "Başlangıç"), type: "date" as const, value: addDays(today, -29) },
          { name: "to", label: c.w("To", "إلى", "Bitiş"), type: "date" as const, value: today },
        ]
      : []),
  ];
}

const FILTER_WORDS: Record<FilterParam, readonly [string, string]> = {
  area: ["أي موقع", "Site"],
  country: ["الدولة", "Ülke"],
  city: ["المدينة", "Şehir"],
  channel: ["جاء من خلال", "Geliş yolu"],
  source: ["المصدر", "Kaynak"],
  campaign: ["الحملة", "Kampanya"],
  device: ["الجهاز", "Cihaz"],
  os: ["النظام", "Sistem"],
  browser: ["المتصفح", "Tarayıcı"],
  lang: ["اللغة", "Dil"],
  page: ["شاهد الصفحة", "Gördüğü sayfa"],
};
const filterName = (c: AdminContent, name: FilterParam, value: string) => (name === "page" ? value : visitName(c, name === "lang" ? "language" : name, value === "-" ? null : value));

/** Which of our sites, and what the page is narrowed to: each can be taken off again. */
export function sitePicks(c: AdminContent): Pick[] {
  const { area, ...chosen } = filterValues(c.picked);
  return [
    { name: "area", label: c.w("Site", "الموقع", "Site"), options: SITE_AREAS.map((value) => ({ value, label: visitName(c, "area", value) })), value: area ?? "website" },
    ...(Object.entries(chosen) as [FilterParam, string][]).map(([name, value]) => ({
      name,
      label: c.w(FILTER_LABEL[name], FILTER_WORDS[name][0], FILTER_WORDS[name][1]),
      options: [
        { value: "", label: c.w("All", "الكل", "Tümü") },
        { value, label: filterName(c, name, value) },
      ],
      value,
    })),
  ];
}

// The parts of a page ---------------------------------------------------------

export type Some<T> = T | null | undefined | false;
export const table = (head: string[], rows: Table["rows"]): Table => ({ columns: head.map((label, i) => ({ label, number: i > 0 })), rows });
export const row = (cells: (string | null)[], more: { to?: To; tone?: Tone } = {}): Table["rows"][number] => ({ cells, ...more });
const lines = (...parts: Some<string>[]) => parts.filter(Boolean).join("\n") || null;

/** "+12% vs the 30 days before" under a number, and in which colour. */
export function moved(c: AdminContent, now: number, before: number | null | undefined, period: Period, goodWhenUp = true): { change?: string; tone?: Tone } {
  if (before === null || before === undefined) return {};
  const diff = change(now, before);
  if (diff === null) return { change: c.w("Nothing earlier to compare with yet", "لا يوجد ما نقارن به من قبل", "Karşılaştırılacak önceki veri yok"), tone: "neutral" };
  const against = period.days === 1 ? c.w(`vs ${dayName(c, period.before.from)}`, `مقارنةً بيوم ${dayName(c, period.before.from)}`, `${dayName(c, period.before.from)} gününe göre`) : c.w(period.against, `مقارنةً بالفترة السابقة (${daysText(c, period.days)})`, `önceki ${period.days} güne göre`);
  return { change: `${diff > 0 ? "+" : ""}${diff}% ${against}`, tone: diff === 0 ? "neutral" : diff > 0 === goodWhenUp ? "good" : "bad" };
}

export interface Shown {
  label: string;
  value: string;
  now?: number;
  before?: number | null;
  goodWhenUp?: boolean;
  hint?: Some<string>;
  tone?: Tone;
  to?: To;
}
/** What a tile has room for; a longer line goes under them all, in full. */
const TILE_LINE = 60;
export function tiles(c: AdminContent, title: string | null, period: Period, shown: Some<Shown>[]): Section {
  const all = shown.filter((s): s is Shown => Boolean(s));
  return {
    title,
    tiles: all.map((s): Tile => ({ label: s.label, value: s.value, to: s.to, tone: s.tone, ...(s.now === undefined ? {} : moved(c, s.now, s.before, period, s.goodWhenUp)), detail: s.hint && s.hint.length <= TILE_LINE ? s.hint : null })),
    text: lines(...all.map((s) => s.hint && s.hint.length > TILE_LINE && `${s.label}: ${s.hint}`)),
  };
}

/** "+12%", "new" or "–" in a table. */
export function against(c: AdminContent, now: number, before: number): string {
  const diff = change(now, before);
  return diff === null ? (now ? words(c).fresh : "–") : `${diff > 0 ? "+" : ""}${diff}%`;
}

/** The chart of a series over the period, its values written as `text` says. */
export const chart = (kind: Chart["kind"], labels: string[], series: [name: string, values: (number | null)[]][], text?: (n: number) => string): Chart => ({
  kind,
  labels,
  // What nobody counted stands at zero, and says so.
  series: series.filter(([, values], i) => i === 0 || values.some((v) => v !== null)).map(([name, values]) => ({ name, values: values.map((v) => v ?? 0), ...(text || values.includes(null) ? { texts: values.map((v) => (v === null ? "–" : text ? text(v) : String(v))) } : {}) })),
});

export interface RankRow {
  name: string;
  /** Beside the name. */
  note?: string | null;
  value: number;
  cells?: string[];
  to?: To;
}
/** A ranked list: its first ones as bars (or the parts of a whole), and all of it as a table with each one's share. */
export function rank(c: AdminContent, x: { title: string | null; text?: Some<string>; first: string; unit: string; columns?: string[]; rows: RankRow[]; total?: number; format?: (n: number) => string; empty: string; limit?: number; draw?: "bars" | "share"; facts?: Some<Fact>[]; note?: Some<string> }): Section {
  const { rows, limit = 50, format = (n: number) => count(c, n) } = x;
  if (!rows.length) return { title: x.title, text: lines(x.text, x.empty), facts: x.facts };
  const whole = x.total ?? rows.reduce((n, r) => n + r.value, 0);
  const shown = rows.slice(0, limit);
  const drawn = shown.filter((r) => r.value > 0).slice(0, 6);
  return {
    title: x.title,
    text: lines(x.text, cut(c, shown.length, rows.length), x.note),
    chart: drawn.length > 1 ? chart(x.draw && drawn.length === rows.length ? x.draw : "bars", drawn.map((r) => r.name), [[x.unit, drawn.map((r) => r.value)]], format) : null,
    facts: x.facts,
    table: table([x.first, x.unit, words(c).share, ...(x.columns ?? [])], shown.map((r) => row([r.note ? `${r.name} · ${r.note}` : r.name, format(r.value), percent(r.value, whole), ...(r.cells ?? [])], { to: r.to }))),
  };
}

/** Under what shows only the first of its rows. */
export const cut = (c: AdminContent, shown: number, all: number): string | null =>
  all > shown ? c.w(`The first ${count(c, shown)} of ${count(c, all)}. The CSV has them all.`, `أول ${count(c, shown)} من ${count(c, all)}. ملف CSV فيه الكل.`, `${count(c, all)} satırdan ilk ${count(c, shown)}. Hepsi CSV dosyasında.`) : null;

// The numbers of a chart, on a page of their own ------------------------------

export interface Fold {
  title: string;
  sections: Section[];
}
/** What the website folds under a chart ("See the numbers in a table"): here a line that opens it. */
export class Folds {
  readonly all = new Map<string, Fold>();
  constructor(
    private readonly c: AdminContent,
    private readonly page: string,
  ) {}
  add(key: string, title: string, content: Table | Section[], label?: string): Fact {
    const { c } = this;
    this.all.set(key, { title, sections: Array.isArray(content) ? content : [{ title: null, table: content }] });
    return { label: label ? title : c.w("In a table", "في جدول", "Tablo olarak"), value: label ?? c.w("See the numbers", "عرض الأرقام", "Sayıları gör"), to: { collection: NUMBERS, item: `${this.page}.${key}`, picks: c.picked } };
  }
}
export const NUMBERS = "analytics-numbers";

/** How many of something over the period: a line a day beside the period before, or a column a month when it is long. */
export function overTime(c: AdminContent, f: Folds, x: { key: string; title: string | null; text?: Some<string>; unit: string; slots: Slots; now: number[]; before?: number[] | null; empty: string; total?: boolean }): Section {
  const { slots, now, before } = x;
  const w = words(c);
  const added = (values: readonly number[]) => values.reduce((n, v) => n + v, 0);
  if (added(now) === 0 && added(before ?? []) === 0) return { title: x.title, text: lines(x.text, x.empty) };
  const names = slotNames(c, slots);
  const daily = slots.by === "day" && before ? before : null;
  const numbers = table(
    [slots.by === "day" ? w.day : w.month, x.unit, ...(daily ? [w.sameDay] : [])],
    [
      ...names.map((name, i) => row([name, count(c, now[i] ?? 0), ...(daily ? [count(c, daily[i] ?? 0)] : [])])),
      ...(x.total === false ? [] : [row([w.total, count(c, added(now)), ...(daily ? [count(c, added(daily))] : [])], { tone: "info" })]),
    ],
  );
  const single = slots.by === "month" || slots.keys.length === 1;
  return {
    title: x.title,
    text: x.text || null,
    chart: single ? chart("columns", names, [[x.unit, now]]) : chart("line", names, [[w.now, now], ...(before ? [[w.before, before] as [string, number[]]] : [])]),
    facts: [f.add(x.key, x.title ?? x.unit, numbers)],
  };
}
export const slotNames = (c: AdminContent, slots: Slots): string[] => slots.keys.map((k) => (slots.by === "day" ? dayName(c, k) : monthName(c, k)));

/** At what hour of the day and on which weekday something happens. */
export function rhythm(c: AdminContent, f: Folds, x: { hourTitle: string; weekdayTitle: string; unit: string; text?: string; hours: number[]; weekdays: number[]; empty: string }): Section[] {
  const all = x.hours.reduce((n, v) => n + v, 0);
  const text = x.text ?? c.w("Cairo time.", "بتوقيت القاهرة.", "Kahire saati.");
  if (!all) return [{ title: x.hourTitle, text: lines(text, x.empty) }];
  const part = (key: string, title: string, first: string, names: string[], values: number[], says: string | null): Section => ({
    title,
    text: says,
    chart: chart("columns", names, [[x.unit, values]]),
    facts: [f.add(key, title, table([first, x.unit, words(c).share], names.map((name, i) => row([name, count(c, values[i]!), percent(values[i]!, all)]))))],
  });
  return [
    part("hours", x.hourTitle, c.w("Hour", "الساعة", "Saat"), HOURS, x.hours, text),
    part("weekdays", x.weekdayTitle, c.w("Weekday", "يوم الأسبوع", "Haftanın günü"), x.weekdays.map((_, i) => weekdayName(c, i)), x.weekdays, null),
  ];
}

// The pages -------------------------------------------------------------------

/** The tabs of Admin › Analytics (app/admin/analytics/tabs.tsx). */
const TABS: readonly { id: string; site: boolean; icon: string; label: readonly [string, string, string] }[] = [
  { id: "analytics", site: true, icon: "trending_up", label: ["Overview", "نظرة عامة", "Genel bakış"] },
  { id: "analytics-live", site: true, icon: "visibility", label: ["Live", "مباشر الآن", "Canlı"] },
  { id: "analytics-visitors", site: true, icon: "calendar_month", label: ["Days and hours", "الأيام والساعات", "Günler ve saatler"] },
  { id: "analytics-places", site: true, icon: "public", label: ["Countries and cities", "الدول والمدن", "Ülkeler ve şehirler"] },
  { id: "analytics-sources", site: true, icon: "hub", label: ["Sources", "المصادر", "Kaynaklar"] },
  { id: "analytics-pages", site: true, icon: "web", label: ["Pages", "الصفحات", "Sayfalar"] },
  { id: "analytics-devices", site: true, icon: "devices", label: ["Devices", "الأجهزة", "Cihazlar"] },
  { id: "analytics-speed", site: true, icon: "bolt", label: ["Speed", "السرعة", "Hız"] },
  { id: "analytics-funnel", site: false, icon: "route", label: ["From visit to payment", "من الزيارة إلى الدفع", "Ziyaretten ödemeye"] },
  { id: "analytics-sales", site: false, icon: "payments", label: ["Sales", "المبيعات", "Satışlar"] },
  { id: "analytics-clients", site: false, icon: "groups", label: ["Clients", "العملاء", "Müşteriler"] },
  { id: "analytics-apps", site: false, icon: "build", label: ["Apps and builds", "التطبيقات والنسخ", "Uygulamalar ve derlemeler"] },
  { id: "analytics-app-users", site: false, icon: "smartphone", label: ["The apps' users", "مستخدمو التطبيقات", "Uygulamaların kullanıcıları"] },
  { id: "analytics-market", site: false, icon: "storefront", label: ["Studio Market", "سوق الاستوديو", "Studio Market"] },
  { id: "analytics-emails", site: false, icon: "mail", label: ["Emails", "رسائل البريد", "E-postalar"] },
];
export const tabOf = (id: string) => TABS.find((t) => t.id === id)!;
export const tabLabel = (c: AdminContent, id: string): string => c.w(...tabOf(id).label);

/** The other pages, for the same days and filters. */
export const tabs = (c: AdminContent, own: string, which: (site: boolean) => boolean = () => true): Section[] =>
  [true, false].filter(which).map((site) => ({
    title: site ? c.w("The website", "الموقع", "Web sitesi") : c.w("The business", "الأعمال", "İşletme"),
    lines: TABS.filter((t) => t.site === site && t.id !== own).map((t) => ({ title: c.w(...t.label), to: { collection: t.id, picks: c.picked } })),
  }));
export const businessChildren = (c: AdminContent) => TABS.filter((t) => !t.site).map((t) => ({ collection: t.id, label: c.w(...t.label), to: { collection: t.id, picks: c.picked } }));

/** To another page of Analytics, for the same days and filters. */
export const more = (c: AdminContent, id: string, label: string): Fact => ({ label: c.w("More", "المزيد", "Daha fazlası"), value: label, to: { collection: id, picks: c.picked } });

const CSV = "csv";
const csvName = (id: string) => (id === "analytics" ? "visitors" : id === "analytics-live" ? "visits" : id === "analytics-visitors" ? "hours" : id.slice("analytics-".length));
/** The days, what they are compared with, the file of it all, and since when visits are counted. */
export function opening(c: AdminContent, id: string, period: Period, since?: string | null): Section[] {
  const span = (d: { from: string; to: string }) => (d.from === d.to ? dayName(c, d.from, true) : c.w(`${dayName(c, d.from, true)} to ${dayName(c, d.to, true)}`, `من ${dayName(c, d.from, true)} إلى ${dayName(c, d.to, true)}`, `${dayName(c, d.from, true)} - ${dayName(c, d.to, true)}`));
  const open = period.to === period.today;
  const chosen = Object.keys(filterValues(c.picked)).filter((name) => name !== "area");
  const clear = Object.fromEntries(Object.entries(c.picked).map(([name, value]) => [name, chosen.includes(name) ? "" : value]));
  return [
    {
      title: null,
      text: c.w(
        `${span(period)}, compared with ${span(period.before)}. Days and hours are Cairo time.${open ? " Today isn't over yet." : ""}`,
        `${span(period)}، مقارنةً بـ ${span(period.before)}. الأيام والساعات بتوقيت القاهرة.${open ? " اليوم لم ينتهِ بعد." : ""}`,
        `${span(period)}, şununla karşılaştırıldı: ${span(period.before)}. Günler ve saatler Kahire saatiyledir.${open ? " Bugün henüz bitmedi." : ""}`,
      ),
      facts: [
        { label: c.w("All the numbers as a file (CSV)", "كل الأرقام في ملف (CSV)", "Tüm sayılar dosya olarak (CSV)"), value: businessCsvName(csvName(id), period), file: CSV },
        chosen.length > 1 && { label: c.w("Filters", "عوامل التصفية", "Filtreler"), value: c.w("Clear all", "مسح الكل", "Hepsini temizle"), to: { collection: id, picks: clear } },
      ],
    },
    ...(since ? [{ title: null, tone: "info" as const, text: c.w(`Visits are counted since ${dayName(c, since, true)}. The days before it aren't zero: nobody counted them.`, `تُحسب الزيارات منذ ${dayName(c, since, true)}. الأيام السابقة ليست صفرًا، لكنها لم تكن تُحسب.`, `Ziyaretler ${dayName(c, since, true)} tarihinden beri sayılıyor. Önceki günler sıfır değil: kimse saymıyordu.`) }] : []),
  ];
}
export const csvFile = (title: string, tables: (c: AdminContent, period: Period) => Promise<CsvTable[]>, id: string): NonNullable<AdminCollection["files"]> => ({
  [CSV]: async (c) => {
    const period = periodOf(c);
    return { name: businessCsvName(csvName(id), period), type: "text/csv; charset=utf-8", content: Buffer.from(businessCsv(title, period, await tables(c, period)), "utf8") };
  },
});

export interface Report {
  text: string;
  sections: Some<Section>[];
  since?: string | null;
}
type Build = (c: AdminContent, period: Period, folds: Folds) => Promise<Report>;
const BUILDS = new Map<string, Build>();

/** One page of Admin › Analytics. */
export function analyticsPage(x: { id: string; csv: { title: string; tables: (c: AdminContent, period: Period) => Promise<CsvTable[]> }; picks?: (c: AdminContent) => Pick[] | Promise<Pick[]>; build: Build; home?: boolean }): AdminCollection {
  const tab = tabOf(x.id);
  BUILDS.set(x.id, x.build);
  return {
    id: x.id,
    icon: tab.icon,
    group: "overview",
    permission: "view",
    page: true,
    modern: true,
    ...(x.home ? {} : { listed: false as const }),
    label: (c) => (x.home ? c.w("Analytics", "التحليلات", "Analizler") : tabLabel(c, x.id)),
    picks: async (c) => [...periodPicks(c), ...((await x.picks?.(c)) ?? [])],
    files: csvFile(x.csv.title, x.csv.tables, x.id),
    detail: async (c) => {
      const period = periodOf(c);
      const r = await x.build(c, period, new Folds(c, x.id));
      return {
        title: x.home ? c.w("Analytics", "التحليلات", "Analizler") : tabLabel(c, x.id),
        subtitle: r.text,
        children: x.home ? businessChildren(c) : undefined,
        sections: [...opening(c, x.id, period, r.since), ...r.sections.filter((s): s is Section => Boolean(s)), ...tabs(c, x.id, x.home ? (site) => site : undefined)],
      };
    },
  };
}

/** The numbers of one chart (or a long list) of any of the pages. */
export const numbers: AdminCollection = {
  id: NUMBERS,
  icon: "list_alt",
  group: "overview",
  permission: "view",
  modern: true,
  listed: false,
  label: (c) => c.w("Numbers", "الأرقام", "Sayılar"),
  picks: (c) => [
    ...periodPicks(c),
    ...(c.picked.area ? sitePicks(c) : []),
    ...(/^[A-Z]{3}$/.test(c.picked.cur ?? "") ? [{ name: "cur", label: c.w("Currency", "العملة", "Para birimi"), options: [{ value: c.picked.cur!, label: c.picked.cur! }], value: c.picked.cur! }] : []),
  ],
  detail: async (c, id) => {
    const [page = "", key = ""] = id.split(".");
    const build = BUILDS.get(page);
    if (!build) return null;
    const period = periodOf(c);
    const folds = new Folds(c, page);
    await build(c, period, folds);
    const fold = folds.all.get(key);
    return fold ? { title: fold.title, subtitle: tabLabel(c, page), sections: [opening(c, page, period).map((s) => ({ ...s, facts: [] }))[0]!, ...fold.sections] } : null;
  },
};
