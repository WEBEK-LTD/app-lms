import { count, joined } from "../../../owner/content/build";
import type { Line, Row, Section } from "../../../owner/content/types";
import { clickName, countedSince, filterOf, filterValues } from "../../../site-analytics/report";
import { SITE_TABLES, siteTables } from "../../../site-analytics/tables";
import { LIVE_MS, type SiteArea, SITE_AREAS, type SiteVisit } from "../../../site-analytics/types";
import type { AdminCollection, AdminContent } from "../types";
import { csvFile, language, moment, named, opening, periodOf, periodPicks, rank, sitePicks, spent, tabLabel, tabs, tiles, visitName, words } from "./analytics-kit";

/** 326 Admin › Analytics › Live: who is on the site now, then every visit one by one with its pages and clicks. */

const LIVE = "analytics-live";
/** Shown one by one of those on the site now. */
const A_PAGE = 50;
const ICON_WORD = (c: AdminContent, v: SiteVisit) => (v.device === "phone" ? c.w("Phone", "هاتف", "Telefon") : v.device === "tablet" ? c.w("Tablet", "جهاز لوحي", "Tablet") : c.w("Computer", "كمبيوتر", "Bilgisayar"));

/** A visit is found again by its day and site: the store reads them by those. */
const idOf = (v: SiteVisit) => `${v.id}~${v.day}~${v.area}`;
async function visitOf(c: AdminContent, id: string): Promise<SiteVisit | null> {
  const [visit, day, area] = id.split("~");
  if (!visit || !/^\d{4}-\d{2}-\d{2}$/.test(day ?? "") || !SITE_AREAS.includes(area as SiteArea)) return null;
  for (let offset = 0; offset < 20_000; offset += 1000) {
    const some = await c.store.listSiteVisits({ days: { from: day!, to: day! }, filter: { area: area as SiteArea }, limit: 1000, offset });
    const found = some.find((v) => v.id === visit);
    if (found || some.length < 1000) return found ?? null;
  }
  return null;
}

const placeOf = (c: AdminContent, v: SiteVisit) => [v.city, visitName(c, "country", v.country)].filter(Boolean).join(c.w(", ", "، ", ", "));
const sourceOf = (c: AdminContent, v: SiteVisit) => `${visitName(c, "source", v.source)}${v.campaign ? ` (${v.campaign})` : ""}`;
const length = (c: AdminContent, v: SiteVisit) => `${words(c).pages}: ${count(c, v.views)} · ${spent(c, v.seconds)}`;
const made = (c: AdminContent, v: SiteVisit) => (v.signedUp ? { label: c.w("Account made", "أنشأ حسابًا", "Hesap açıldı"), tone: "good" as const } : null);

const rowOf = (c: AdminContent, v: SiteVisit): Row => ({
  id: idOf(v),
  title: `${placeOf(c, v)} · ${sourceOf(c, v)}`,
  subtitle: v.entryPath === v.exitPath ? v.entryPath : c.w(`${v.entryPath} to ${v.exitPath}`, `من ${v.entryPath} إلى ${v.exitPath}`, `${v.entryPath} - ${v.exitPath}`),
  status: made(c, v),
  meta: [moment(c, v.startedAt), ICON_WORD(c, v), length(c, v)],
});
const lineOf = (c: AdminContent, v: SiteVisit): Line => ({
  title: `${placeOf(c, v)} · ${sourceOf(c, v)}`,
  detail: joined(c, [c.w(`On ${v.exitPath}`, `في ${v.exitPath}`, `Sayfa: ${v.exitPath}`), c.w(`since ${moment(c, v.startedAt, false)}`, `منذ ${moment(c, v.startedAt, false)}`, `${moment(c, v.startedAt, false)}'den beri`), ICON_WORD(c, v), length(c, v)]),
  status: made(c, v),
  to: { collection: LIVE, item: idOf(v), picks: c.picked },
});

export const live: AdminCollection = {
  id: LIVE,
  icon: "visibility",
  group: "overview",
  permission: "view",
  modern: true,
  listed: false,
  label: (c) => tabLabel(c, LIVE),
  empty: (c) => c.w("No visit in this period.", "لا توجد زيارات في هذه الفترة.", "Bu dönemde ziyaret yok."),
  picks: (c) => [...periodPicks(c), ...sitePicks(c)],
  files: csvFile(SITE_TABLES.visits, (c, period) => siteTables(c.store, "visits", period, filterValues(c.picked)), LIVE),
  head: async (c) => {
    const period = periodOf(c);
    const filter = filterOf(filterValues(c.picked));
    const since = await countedSince(c.store, period);
    const now = await c.store.listSiteVisits({ since: new Date(c.now.getTime() - LIVE_MS), filter, limit: 200 });
    const halfHour = await c.store.listSiteVisits({ since: new Date(c.now.getTime() - 30 * 60_000), filter, limit: 1000 });
    const people = (visits: SiteVisit[]) => new Set(visits.map((v) => v.visitor)).size;
    const top = (key: "exitPath" | "country") => {
      const seen = new Map<string | null, Set<string>>();
      for (const v of now) seen.set(v[key], (seen.get(v[key]) ?? new Set()).add(v.visitor));
      return [...seen].map(([value, who]) => ({ name: visitName(c, key, value), value: who.size })).sort((a, b) => b.value - a.value);
    };
    const unit = c.w("People", "الأشخاص", "Kişi");
    const none = c.w("None.", "لا يوجد.", "Yok.");
    const sections: Section[] = [
      { title: null, text: c.w("Who is on the site now, then every visit one by one with its pages and clicks.", "من على الموقع الآن، ثم كل زيارة على حدة بصفحاتها ونقراتها.", "Şu anda sitede kimler var, sonra sayfaları ve tıklamalarıyla her ziyaret tek tek.") },
      ...opening(c, LIVE, period, since),
      tiles(c, null, period, [
        { label: c.w("On the site now", "على الموقع الآن", "Şu anda sitede"), value: count(c, people(now)), hint: c.w("A page opened or read in the last 5 minutes", "فتح صفحة أو قرأها خلال آخر 5 دقائق", "Son 5 dakikada sayfa açan veya okuyan") },
        { label: c.w("In the last half hour", "خلال آخر نصف ساعة", "Son yarım saatte"), value: count(c, people(halfHour)) },
        { label: c.w("Pages open now", "الصفحات المفتوحة الآن", "Şu anda açık sayfa"), value: count(c, new Set(now.map((v) => v.exitPath)).size) },
        { label: c.w("Countries now", "الدول الآن", "Şu andaki ülke"), value: count(c, new Set(now.map((v) => v.country).filter(Boolean)).size) },
      ]),
      {
        title: c.w("On the site now", "على الموقع الآن", "Şu anda sitede"),
        text: now.length ? c.w("Pull the page down to read it again.", "اسحب الصفحة إلى الأسفل للتحديث.", "Yenilemek için sayfayı aşağı çekin.") : c.w("Nobody is on the site at this moment.", "لا أحد على الموقع في هذه اللحظة.", "Şu anda sitede kimse yok."),
        lines: now.slice(0, A_PAGE).map((v) => lineOf(c, v)),
      },
      ...(now.length
        ? [
            rank(c, { title: c.w("Pages open now", "الصفحات المفتوحة الآن", "Şu anda açık sayfalar"), first: words(c).page, unit, rows: top("exitPath"), empty: none }),
            rank(c, { title: c.w("Where they are", "أين هم", "Neredeler"), first: words(c).country, unit, rows: top("country"), empty: none }),
          ]
        : []),
      ...tabs(c, LIVE, (site) => site),
      { title: c.w("Every visit", "كل الزيارات", "Her ziyaret"), text: c.w("The latest first. Open one to see its pages in order.", "الأحدث أولًا. افتح أي زيارة لعرض صفحاتها بالترتيب.", "En yenisi önce. Sayfalarını sırayla görmek için birini açın.") },
    ];
    return sections;
  },
  pages: async (c, { page, perPage }) => {
    const period = periodOf(c);
    const filter = filterOf(filterValues(c.picked));
    const { visits: total } = await c.store.siteTotals(period, filter);
    const rows = await c.store.listSiteVisits({ days: period, filter, limit: perPage, offset: (page - 1) * perPage });
    return { rows: rows.map((v) => rowOf(c, v)), total };
  },
  detail: async (c, id) => {
    const v = await visitOf(c, id);
    if (!v) return null;
    const steps = await c.store.listSiteHits([v.id]);
    const facts: [string, string | null][] = [
      [c.w("Came through", "جاء من خلال", "Geliş yolu"), visitName(c, "channel", v.channel)],
      [c.w("From", "من", "Nereden"), v.referrer ?? named(c, "Not said")],
      [words(c).source, sourceOf(c, v)],
      [c.w("Device", "الجهاز", "Cihaz"), [visitName(c, "device", v.device), visitName(c, "os", v.os), visitName(c, "browser", v.browser), v.screen && visitName(c, "screen", v.screen)].filter(Boolean).join(c.w(", ", "، ", ", "))],
      [c.w("Browser's language", "لغة المتصفح", "Tarayıcının dili"), language(c, v.language, "Not said")],
      [c.w("Region", "المنطقة", "Bölge"), v.region],
      [c.w("Medium", "الوسيط", "Ortam"), v.medium],
      [c.w("Ad or link", "الإعلان أو الرابط", "Reklam veya bağlantı"), v.content],
      [c.w("Search words", "كلمات البحث", "Arama kelimeleri"), v.term],
      [c.w("Length", "المدة", "Süre"), length(c, v)],
    ];
    return {
      title: placeOf(c, v),
      subtitle: moment(c, v.startedAt),
      status: made(c, v),
      sections: [
        { title: null, facts: facts.map(([label, value]) => (value ? { label, value } : null)) },
        {
          title: c.w("Its pages and clicks, in order", "صفحاته ونقراته بالترتيب", "Sayfaları ve tıklamaları, sırayla"),
          lines: steps.map((h): Line =>
            h.kind === "view"
              ? {
                  title: h.path,
                  detail: joined(c, [moment(c, h.at, false), h.lang === "ar" ? c.w("Arabic", "بالعربية", "Arapça") : h.lang === "tr" ? c.w("Turkish", "بالتركية", "Türkçe") : null, h.seconds ? c.w(`${spent(c, h.seconds)}, read to ${h.scroll}%`, `${spent(c, h.seconds)}، قُرئت إلى ${h.scroll}%`, `${spent(c, h.seconds)}, %${h.scroll} kadarı okundu`) : null]),
                  status: h.missing ? { label: c.w("page not found", "صفحة غير موجودة", "sayfa bulunamadı"), tone: "bad" } : null,
                  to: { collection: LIVE, picks: { ...c.picked, page: h.path } },
                }
              : { title: `${c.w("Clicked", "نقر على", "Tıkladı")}: ${named(c, clickName(h.name ?? ""))}${h.target ? ` (${h.target})` : ""}`, detail: moment(c, h.at, false), status: { label: c.w("Click", "نقرة", "Tıklama"), tone: "info" } },
          ),
        },
      ],
    };
  },
};
