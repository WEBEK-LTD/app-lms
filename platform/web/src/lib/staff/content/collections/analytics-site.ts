import { demoClientId } from "../../../demo/apps";
import { count } from "../../../owner/content/build";
import type { Line, Section, To, Tone } from "../../../owner/content/types";
import type { FilterParam } from "../../../site-analytics/filters";
import { accountSteps, journeysBySource, SETUP_STEPS, signUpsIn, visitSteps, type JourneyStep, type SourceJourney } from "../../../site-analytics/journey";
import { change, percent, sinceOf, type Period } from "../../../site-analytics/period";
import { breakdown, byDay, byHour, clickName, countedSince, filterOf, filterValues, hourName, SPEED_LIMITS, speedOf, speedRating, type Compared, type SpeedMeasure, weekdayOf } from "../../../site-analytics/report";
import { SITE_TABLES, siteTables, type SiteTables } from "../../../site-analytics/tables";
import { DEVICES, LIVE_MS, type Channel, type SpeedRow, type VisitGroup, type VisitKey, type VisitTotals } from "../../../site-analytics/types";
import { linksOf } from "./home-links";
import type { AdminContent } from "../types";
import { against, analyticsPage, chart, cut, dayName, daysText, type Folds, language, list, monthName, more, moved, named, oneDecimal, rank, row, type RankRow, type Report, sitePicks, type Some, spent, table, tiles, visitName, weekdayName, words } from "./analytics-kit";

/** 326 Admin › Analytics, the website: who visits, when, from where and what they do (app/admin/analytics). */

const each = (a: number, b: number) => (b ? a / b : 0);
/** The same page (or another), narrowed to one more value. */
const narrowed = (c: AdminContent, collection: string, more: Partial<Record<FilterParam, string>>): To => ({ collection, picks: { ...c.picked, ...more } });

const site = (x: { id: string; kind: SiteTables; home?: boolean; build: (c: AdminContent, p: { period: Period; filter: ReturnType<typeof filterOf>; since: string | null }, folds: Folds) => Promise<Omit<Report, "since">> }) =>
  analyticsPage({
    id: x.id,
    home: x.home,
    csv: { title: SITE_TABLES[x.kind], tables: (c, period) => siteTables(c.store, x.kind, period, filterValues(c.picked)) },
    picks: sitePicks,
    build: async (c, period, folds) => {
      const since = await countedSince(c.store, period);
      return { ...(await x.build(c, { period, filter: filterOf(filterValues(c.picked)), since }, folds)), since };
    },
  });

function totalsTiles(c: AdminContent, now: VisitTotals, before: VisitTotals, period: Period): Section {
  const was = (n: number) => (before.visits ? n : null);
  const w = words(c);
  return tiles(c, null, period, [
    { label: w.visitors, value: count(c, now.visitors), now: now.visitors, before: was(before.visitors), hint: period.days > 1 && named(c, "Each person once a day") },
    { label: w.visits, value: count(c, now.visits), now: now.visits, before: was(before.visits) },
    { label: c.w("Pages seen", "الصفحات المشاهدة", "Görülen sayfa"), value: count(c, now.views), now: now.views, before: was(before.views) },
    { label: c.w("Accounts made", "الحسابات الجديدة", "Açılan hesap"), value: count(c, now.signUps), now: now.signUps, before: was(before.signUps), hint: c.w(`${percent(now.signUps, now.visitors)} of the visitors`, `${percent(now.signUps, now.visitors)} من الزوار`, `Ziyaretçilerin ${percent(now.signUps, now.visitors)} kadarı`) },
    { label: c.w("Pages in a visit", "الصفحات في الزيارة", "Ziyaret başına sayfa"), value: oneDecimal(c, each(now.views, now.visits)), now: each(now.views, now.visits), before: was(each(before.views, before.visits)) },
    { label: c.w("Time in a visit", "مدة الزيارة", "Ziyaret süresi"), value: spent(c, each(now.seconds, now.visits)), now: each(now.seconds, now.visits), before: was(each(before.seconds, before.visits)), hint: c.w("With the page in front of them", "والصفحة أمام الزائر", "Sayfa önlerindeyken") },
    { label: c.w("Left after one page", "غادروا بعد صفحة واحدة", "Tek sayfadan sonra ayrılan"), value: percent(now.bounces, now.visits), now: each(now.bounces, now.visits), before: was(each(before.bounces, before.visits)), goodWhenUp: false, hint: c.w("And clicked nothing we count", "ولم ينقروا على شيء نحسبه", "Saydığımız bir şeye de tıklamadı") },
    { label: c.w("Clicks that matter", "النقرات المهمة", "Önemli tıklamalar"), value: count(c, now.clicks), now: now.clicks, before: was(before.clicks), hint: c.w("Sign up, WhatsApp, stores…", "التسجيل وWhatsApp والمتاجر…", "Kayıt, WhatsApp, mağazalar…") },
  ]);
}

const PARAM_OF: Partial<Record<VisitKey, FilterParam>> = { country: "country", city: "city", channel: "channel", source: "source", campaign: "campaign", device: "device", os: "os", browser: "browser", language: "lang", entryPath: "page" };
const fullColumns = (c: AdminContent) => [words(c).visits, c.w("Pages each", "صفحات لكل زيارة", "Ziyaret başına sayfa"), c.w("Time each", "مدة الزيارة", "Ziyaret süresi"), words(c).onePage, words(c).accounts];
const groupCells = (c: AdminContent, g: VisitGroup): string[] => [
  count(c, g.visits),
  oneDecimal(c, each(g.views, g.visits)),
  spent(c, each(g.seconds, g.visits)),
  percent(g.bounces, g.visits),
  g.signUps ? `${count(c, g.signUps)} (${percent(g.signUps, g.visitors)})` : "0",
];
const noVisits = (c: AdminContent) => c.w("No visits here yet.", "لا توجد زيارات هنا بعد.", "Burada henüz ziyaret yok.");

/** Visitors by one of their values, each of them narrowing the page to it. `brief`: for the overview. */
function groups(c: AdminContent, x: { page: string; by: VisitKey; title: string; first: string; rows: Compared[]; total: number; brief?: boolean; text?: Some<string>; limit?: number; draw?: "share"; link?: Parameters<typeof more>; note?: Some<string> }): Section {
  const param = PARAM_OF[x.by];
  return rank(c, {
    title: x.title,
    text: x.text,
    first: x.first,
    unit: words(c).visitors,
    columns: x.brief ? [words(c).change] : [...fullColumns(c), words(c).change],
    total: x.total,
    limit: x.limit,
    draw: x.draw,
    note: x.note,
    empty: noVisits(c),
    facts: x.link ? [more(...x.link)] : undefined,
    rows: x.rows.map((g): RankRow => ({ name: visitName(c, x.by, g.key), value: g.visitors, cells: [...(x.brief ? [] : groupCells(c, g)), against(c, g.visitors, g.before)], to: param ? narrowed(c, x.page, { [param]: g.key ?? "-" }) : undefined })),
  });
}

const withSince = (days: { day: string; n: number }[], since: string | null) => days.map((d) => (since && d.day < since ? null : d.n));
const hourly = (c: AdminContent, hours: number[], title: string, text?: string): Section => ({ title, text, chart: chart("columns", hours.map((_, h) => hourName(h)), [[words(c).visitors, hours]]) });

const overview = site({
  id: "analytics",
  kind: "days",
  home: true,
  build: async (c, { period, filter, since }, f) => {
    const { store } = c;
    const w = words(c);
    const totals = await store.siteTotals(period, filter);
    const before = await store.siteTotals(period.before, filter);
    const days = await byDay(store, period, filter);
    const daysBefore = await byDay(store, period.before, filter);
    const hours = period.days === 1 ? (await byHour(store, period, filter)).hours : null;
    const live = await store.listSiteVisits({ since: new Date(c.now.getTime() - LIVE_MS), filter, limit: 500 });
    const [countries, sources, devices] = [await breakdown(store, period, "country", filter, 8), await breakdown(store, period, "source", filter, 8), await breakdown(store, period, "device", filter, 3)];
    const pages = await store.siteTopPages(period, filter, 8);
    const byName = new Map<string, number>();
    for (const x of await store.siteClicks(period, filter, "target")) byName.set(x.name, (byName.get(x.name) ?? 0) + x.clicks);
    const brief = { page: "analytics", total: totals.visitors, brief: true };
    const inTable = f.add("days", c.w("Visitors by day", "الزوار حسب اليوم", "Güne göre ziyaretçiler"), table([w.day, w.visitors, w.visits, w.pages, w.accounts], [...days].reverse().map((d) => row([dayName(c, d.day, true), count(c, d.visitors), count(c, d.visits), count(c, d.views), count(c, d.signUps)]))));
    const link = more(c, "analytics-visitors", c.w("Days and hours", "الأيام والساعات", "Günler ve saatler"));
    return {
      text: c.w(
        "Who visits, when, from where and what they do, then what the business makes of it. Our own team and the programs that read the site by themselves aren't counted.",
        "من يزور الموقع ومتى ومن أين وماذا يفعل، ثم ما تحققه الأعمال من ذلك. لا نحسب فريقنا ولا البرامج التي تقرأ الموقع تلقائيًا.",
        "Kim, ne zaman, nereden geliyor ve ne yapıyor; sonra işletmeye ne kazandırıyor. Kendi ekibimiz ve siteyi kendiliğinden okuyan programlar sayılmaz.",
      ),
      sections: [
        { title: null, lines: [{ title: c.w("On the site now", "على الموقع الآن", "Şu anda sitede"), amount: count(c, new Set(live.map((v) => v.visitor)).size), status: live.length ? { label: c.w("Live", "مباشر", "Canlı"), tone: "good" } : null, to: { collection: "analytics-live", picks: c.picked } }] },
        totalsTiles(c, totals, before, period),
        hours
          ? { ...hourly(c, hours, c.w("Visitors by hour", "الزوار حسب الساعة", "Saate göre ziyaretçiler"), dayName(c, period.from, true)), facts: [inTable, link] }
          : {
              title: c.w("Visitors by day", "الزوار حسب اليوم", "Güne göre ziyaretçiler"),
              text: c.w("This period, and the one before it on the same line of days.", "هذه الفترة، والفترة السابقة على الأيام نفسها.", "Bu dönem ve aynı gün sırasında önceki dönem."),
              chart: chart("line", days.map((d) => dayName(c, d.day)), [[w.now, days.map((d) => d.visitors)], [w.before, withSince(daysBefore.map((d) => ({ day: d.day, n: d.visitors })), since)]]),
              facts: [inTable, link],
            },
        groups(c, { ...brief, by: "country", rows: countries, title: c.w("Countries", "الدول", "Ülkeler"), first: w.country, link: [c, "analytics-places", c.w("All countries and cities", "كل الدول والمدن", "Tüm ülkeler ve şehirler")] }),
        groups(c, { ...brief, by: "source", rows: sources, title: c.w("Where they came from", "من أين جاؤوا", "Nereden geldiler"), first: w.source, link: [c, "analytics-sources", c.w("Sources and campaigns", "المصادر والحملات", "Kaynaklar ve kampanyalar")] }),
        rank(c, {
          title: w.pages,
          first: w.page,
          unit: w.views,
          columns: [w.visitors, c.w("Time", "المدة", "Süre")],
          total: totals.views,
          empty: c.w("No page seen yet.", "لم تُشاهد أي صفحة بعد.", "Henüz görülen sayfa yok."),
          rows: pages.map((p) => ({ name: p.path, value: p.views, cells: [count(c, p.visitors), spent(c, p.seconds / p.views)], to: narrowed(c, "analytics", { page: p.path }) })),
          facts: [more(c, "analytics-pages", c.w("All pages", "كل الصفحات", "Tüm sayfalar"))],
        }),
        groups(c, { ...brief, by: "device", rows: devices, draw: "share", title: c.w("Devices", "الأجهزة", "Cihazlar"), first: c.w("Device", "الجهاز", "Cihaz"), link: [c, "analytics-devices", c.w("Devices and browsers", "الأجهزة والمتصفحات", "Cihazlar ve tarayıcılar")] }),
        rank(c, {
          title: c.w("What they clicked", "على ماذا نقروا", "Neye tıkladılar"),
          text: c.w("Only the clicks that lead to us, to a store or away.", "فقط النقرات التي تؤدي إلينا أو إلى متجر أو إلى خارج الموقع.", "Yalnızca bize, bir mağazaya veya dışarıya götüren tıklamalar."),
          first: c.w("On", "على", "Nereye"),
          unit: w.clicks,
          total: totals.visits,
          empty: c.w("No click yet.", "لا توجد نقرات بعد.", "Henüz tıklama yok."),
          rows: [...byName].sort((a, b) => b[1] - a[1]).map(([name, clicked]) => ({ name: named(c, clickName(name)), value: clicked })),
          note: byName.size > 0 && c.w(`The share is of the ${count(c, totals.visits)} visits.`, `النسبة من إجمالي الزيارات: ${count(c, totals.visits)}.`, `Pay, ${count(c, totals.visits)} ziyaret üzerindendir.`),
          facts: [more(c, "analytics-pages", c.w("Where they clicked", "أين نقروا", "Nerede tıkladılar"))],
        }),
        totals.visitors > 0 && { title: null, text: c.w(`${percent(totals.signUps, totals.visitors)} of the visitors made an account.`, `${percent(totals.signUps, totals.visitors)} من الزوار أنشؤوا حسابًا.`, `Ziyaretçilerin ${percent(totals.signUps, totals.visitors)} kadarı hesap açtı.`) },
      ],
    };
  },
});

const visitors = site({
  id: "analytics-visitors",
  kind: "hours",
  build: async (c, { period, filter, since }, f) => {
    const { store } = c;
    const w = words(c);
    const totals = await store.siteTotals(period, filter);
    const before = await store.siteTotals(period.before, filter);
    const days = await byDay(store, period, filter);
    const daysBefore = await byDay(store, period.before, filter);
    const { hours, weekdays, cells } = await byHour(store, period, filter);
    const counted = since ? days.filter((d) => d.day >= since) : days;
    const ofWeekday = weekdays.map((_, i) => counted.filter((d) => weekdayOf(d.day) === i).length);
    const busiestDay = [...days].sort((a, b) => b.visitors - a.visitors)[0];
    const busiestHour = hours.indexOf(Math.max(...hours));
    const busiest = [...cells].sort((a, b) => b.visitors - a.visitors)[0];
    const months = new Map<string, VisitTotals>();
    for (const d of days) {
      const m = months.get(d.day.slice(0, 7));
      months.set(d.day.slice(0, 7), m ? { ...m, visitors: m.visitors + d.visitors, visits: m.visits + d.visits, views: m.views + d.views, signUps: m.signUps + d.signUps } : { ...d });
    }
    const at = new Map(cells.map((x) => [x.weekday * 24 + x.hour, x.visitors]));
    const series = (key: "visitors" | "views") => chart("line", days.map((d) => dayName(c, d.day)), [[w.now, days.map((d) => d[key])], [w.before, withSince(daysBefore.map((d) => ({ day: d.day, n: d[key] })), since)]]);
    const inDay = hours.reduce((a, b) => a + b, 0);
    const between = `${hourName(busiestHour)} - ${hourName((busiestHour + 1) % 24)}`;
    const long = period.days > 1;
    const daily = f.add(
      "each",
      c.w("Each day", "كل يوم", "Her gün"),
      table(
        [w.day, w.visitors, w.visits, w.pages, c.w("Pages each", "صفحات لكل زيارة", "Ziyaret başına sayfa"), c.w("Time each", "مدة الزيارة", "Ziyaret süresi"), w.onePage, w.accounts],
        [...counted].reverse().map((d) => row([list(c, [weekdayName(c, weekdayOf(d.day), true), dayName(c, d.day, true)]), count(c, d.visitors), count(c, d.visits), count(c, d.views), d.visits ? oneDecimal(c, d.views / d.visits) : "–", d.visits ? spent(c, d.seconds / d.visits) : "–", d.visits ? percent(d.bounces, d.visits) : "–", count(c, d.signUps)])),
      ),
      c.w("Every day with all its numbers", "كل يوم بكل أرقامه", "Her gün, tüm sayılarıyla"),
    );
    return {
      text: c.w("When people come to the site: by day, by hour, and the hours of the week together.", "متى يأتي الزوار إلى الموقع: حسب اليوم والساعة، وساعات الأسبوع معًا.", "İnsanlar siteye ne zaman geliyor: güne, saate ve haftanın saatlerine göre."),
      sections: [
        totalsTiles(c, totals, before, period),
        totals.visitors > 0 && {
          title: null,
          facts: [
            long && busiestDay ? { label: c.w("The busiest day", "أكثر الأيام زيارة", "En yoğun gün"), value: `${list(c, [weekdayName(c, weekdayOf(busiestDay.day)), dayName(c, busiestDay.day, true)])} · ${w.visitors}: ${count(c, busiestDay.visitors)}` } : null,
            { label: c.w("Most people come between (Cairo time)", "يأتي معظم الزوار بين (بتوقيت القاهرة)", "Çoğu kişi şu saatlerde gelir (Kahire saati)"), value: between },
          ],
        },
        long && { title: c.w("Visitors by day", "الزوار حسب اليوم", "Güne göre ziyaretçiler"), chart: series("visitors") },
        long && { title: c.w("Pages seen by day", "الصفحات المشاهدة حسب اليوم", "Güne göre görülen sayfalar"), chart: series("views") },
        {
          ...hourly(c, hours, c.w("Visitors by hour", "الزوار حسب الساعة", "Saate göre ziyaretçiler"), c.w("Someone who comes back later counts in both hours.", "من يعود لاحقًا يُحسب في الساعتين.", "Daha sonra geri gelen kişi iki saatte de sayılır.")),
          facts: [f.add("hours", c.w("Visitors by hour", "الزوار حسب الساعة", "Saate göre ziyaretçiler"), table([c.w("Hour", "الساعة", "Saat"), w.visitors, w.share], hours.map((n, h) => row([`${hourName(h)} - ${hourName((h + 1) % 24)}`, count(c, n), percent(n, inDay)]))))],
        },
        long && {
          title: c.w("The hours of the week", "ساعات الأسبوع", "Haftanın saatleri"),
          text: c.w("Every week of the period together.", "كل أسابيع الفترة معًا.", "Dönemin tüm haftaları birlikte."),
          facts: [
            busiest && { label: c.w("The busiest hour", "أكثر الساعات زيارة", "En yoğun saat"), value: `${list(c, [weekdayName(c, busiest.weekday), hourName(busiest.hour)])} · ${w.visitors}: ${count(c, busiest.visitors)}` },
            f.add(
              "week",
              c.w("The hours of the week", "ساعات الأسبوع", "Haftanın saatleri"),
              weekdays.map((_, d) => ({ title: weekdayName(c, d), chart: chart("columns", hours.map((_, h) => hourName(h)), [[w.visitors, hours.map((_, h) => at.get(d * 24 + h) ?? 0)]]), table: table([c.w("Hour", "الساعة", "Saat"), w.visitors], hours.flatMap((_, h) => { const n = at.get(d * 24 + h) ?? 0; return n ? [row([hourName(h), count(c, n)], n === busiest?.visitors ? { tone: "good" } : {})] : []; })) })),
              c.w("Each weekday, hour by hour", "كل يوم من أيام الأسبوع ساعة بساعة", "Haftanın her günü, saat saat"),
            ),
          ],
        },
        long && {
          title: c.w("Visitors by weekday", "الزوار حسب يوم الأسبوع", "Haftanın gününe göre ziyaretçiler"),
          text: c.w("On an average day of each, so a weekday that came once more isn't taller for it.", "في اليوم المتوسط من كل يوم، حتى لا يرتفع يوم لمجرد أنه تكرر أكثر.", "Her birinin ortalama gününde; böylece bir kez fazla gelen gün daha yüksek görünmez."),
          chart: chart("columns", weekdays.map((_, i) => weekdayName(c, i)), [[c.w("Visitors a day", "زوار في اليوم", "Günlük ziyaretçi"), weekdays.map((n, i) => (ofWeekday[i] ? Math.round((n / ofWeekday[i]!) * 10) / 10 : 0))]]),
          facts: [
            f.add(
              "weekdays",
              c.w("Visitors by weekday", "الزوار حسب يوم الأسبوع", "Haftanın gününe göre ziyaretçiler"),
              table([w.day, w.visitors, c.w("Days counted", "الأيام المحسوبة", "Sayılan gün"), c.w("A day", "في اليوم", "Günlük")], weekdays.map((n, i) => row([weekdayName(c, i), count(c, n), count(c, ofWeekday[i]!), ofWeekday[i] ? oneDecimal(c, n / ofWeekday[i]!) : "–"]))),
            ),
          ],
        },
        months.size > 1 && { title: c.w("By month", "حسب الشهر", "Aya göre"), table: table([w.month, w.visitors, w.visits, w.pages, w.accounts], [...months].reverse().map(([m, n]) => row([monthName(c, m), count(c, n.visitors), count(c, n.visits), count(c, n.views), count(c, n.signUps)]))) },
        { title: c.w("Each day", "كل يوم", "Her gün"), facts: [daily] },
        {
          title: c.w("How it is counted", "كيف نحسب", "Nasıl sayılıyor"),
          text: c.w(
            "No cookie and no saved address. A visitor is one person on one browser on one day, so someone who comes on three days counts three times, and two people on the same network with the same phone model and version can count as one. A visit ends after half an hour without a page.",
            "بدون ملفات تعريف ارتباط وبدون حفظ أي عنوان. الزائر هو شخص واحد على متصفح واحد في يوم واحد، لذلك من يأتي في ثلاثة أيام يُحسب ثلاث مرات، وقد يُحسب شخصان على الشبكة نفسها وبالهاتف والإصدار نفسيهما كشخص واحد. تنتهي الزيارة بعد نصف ساعة بدون فتح صفحة.",
            "Çerez yok, adres kaydedilmez. Ziyaretçi, bir günde bir tarayıcıdaki bir kişidir; üç gün gelen biri üç kez sayılır, aynı ağda aynı telefon modeli ve sürümüyle iki kişi tek sayılabilir. Yarım saat sayfa açılmazsa ziyaret biter.",
          ),
        },
      ],
    };
  },
});

const places = site({
  id: "analytics-places",
  kind: "places",
  build: async (c, { period, filter }) => {
    const { store } = c;
    const w = words(c);
    const totals = await store.siteTotals(period, filter);
    const before = await store.siteTotals(period.before, filter);
    const countries = await breakdown(store, period, "country", filter, 300);
    const cities = (await store.siteGroups(period, ["city", "country"], filter, { limit: 500 })).filter((x) => x.key);
    const languages = await breakdown(store, period, "language", filter, 100);
    const known = countries.filter((x) => x.key);
    const top = known[0];
    const unknown = totals.visitors - known.reduce((n, x) => n + x.visitors, 0);
    const common = { page: "analytics-places", total: totals.visitors };
    return {
      text: c.w("Where visitors are and the language their browser asks for. Touch one to see its visitors alone, on this page and on the others.", "أين يوجد الزوار وما لغة متصفحاتهم. المس أي سطر لعرض زواره وحدهم، في هذه الصفحة والصفحات الأخرى.", "Ziyaretçiler nerede ve tarayıcıları hangi dili istiyor. Yalnızca onun ziyaretçilerini burada ve diğer sayfalarda görmek için birine dokunun."),
      sections: [
        tiles(c, null, period, [
          { label: c.w("Countries", "الدول", "Ülke sayısı"), value: count(c, known.length) },
          { label: c.w("First country", "الدولة الأولى", "İlk ülke"), value: top ? visitName(c, "country", top.key) : "–", hint: top && c.w(`${percent(top.visitors, totals.visitors)} of the visitors`, `${percent(top.visitors, totals.visitors)} من الزوار`, `Ziyaretçilerin ${percent(top.visitors, totals.visitors)} kadarı`) },
          { label: c.w("Cities", "المدن", "Şehir sayısı"), value: count(c, new Set(cities.map((x) => `${x.key2} ${x.key}`)).size) },
          { label: w.visitors, value: count(c, totals.visitors), now: totals.visitors, before: before.visits ? before.visitors : null },
        ]),
        groups(c, { ...common, by: "country", rows: countries, title: c.w("Countries", "الدول", "Ülkeler"), first: w.country, limit: 100, text: unknown > 0 && c.w(`${count(c, unknown)} visitors' country isn't known.`, `زوار لا نعرف دولتهم: ${count(c, unknown)}.`, `${count(c, unknown)} ziyaretçinin ülkesi bilinmiyor.`) }),
        rank(c, {
          title: c.w("Cities", "المدن", "Şehirler"),
          text: c.w("As the visitor's network says it: on a mobile network the city is often the operator's, not the person's.", "كما تقولها شبكة الزائر: على شبكات الهاتف المحمول تكون المدينة غالبًا مدينة الشركة وليست مدينة الشخص.", "Ziyaretçinin ağının söylediği gibi: mobil ağda şehir çoğu zaman kişinin değil operatörün şehridir."),
          first: c.w("City", "المدينة", "Şehir"),
          unit: w.visitors,
          columns: fullColumns(c),
          total: totals.visitors,
          limit: 100,
          empty: c.w("No city is known yet. Our server has to pass the visitor's address on to Netlify first: one line in its proxy file (README, “The visitor's country and city”).", "لا توجد مدينة معروفة بعد. يجب أن يمرر خادمنا عنوان الزائر إلى Netlify أولًا: سطر واحد في ملف الوكيل (README، قسم “The visitor's country and city”).", "Henüz bilinen şehir yok. Sunucumuz önce ziyaretçinin adresini Netlify'a iletmeli: vekil dosyasında bir satır (README, “The visitor's country and city”)."),
          rows: cities.map((x) => ({ name: x.key!, note: visitName(c, "country", x.key2), value: x.visitors, cells: groupCells(c, x), to: narrowed(c, "analytics-places", { city: x.key!, ...(x.key2 ? { country: x.key2 } : {}) }) })),
        }),
        groups(c, {
          ...common,
          by: "language",
          rows: languages,
          title: c.w("Browser's language", "لغة المتصفح", "Tarayıcının dili"),
          first: c.w("Language", "اللغة", "Dil"),
          limit: 60,
          text: c.w("The language people have their phone in, whichever language they read the site in. A language high on this list that we don't write is one worth thinking about.", "لغة هاتف الزائر، أيًا كانت اللغة التي يقرأ بها الموقع. إذا ظهرت هنا في الأعلى لغة لا نكتب بها فهي تستحق التفكير.", "Siteyi hangi dilde okurlarsa okusunlar, telefonlarının dili. Listenin üstünde yazmadığımız bir dil varsa düşünmeye değer."),
          note: languages[0]?.key && c.w(`Most: ${language(c, languages[0].key)}.`, `الأكثر: ${language(c, languages[0].key)}.`, `En çok: ${language(c, languages[0].key)}.`),
        }),
      ],
    };
  },
});

const sources = site({
  id: "analytics-sources",
  kind: "sources",
  build: async (c, { period, filter }) => {
    const { store } = c;
    const w = words(c);
    const page = "analytics-sources";
    const totals = await store.siteTotals(period, filter);
    const channels = await breakdown(store, period, "channel", filter);
    const all = await store.siteGroups(period, ["source", "channel"], filter, { limit: 500 });
    const by = async (keys: [VisitKey] | [VisitKey, VisitKey], limit: number) => (await store.siteGroups(period, keys, filter, { limit })).filter((x) => x.key);
    const campaigns = await by(["campaign", "source"], 500);
    const contents = await by(["content", "campaign"], 300);
    const terms = await by(["term"], 300);
    const media = await by(["medium"], 100);
    const referrers = await by(["referrer"], 500);
    const entries = await store.siteGroups(period, ["entryPath"], filter, { limit: 200 });
    const share = (channel: Channel) => channels.find((x) => x.key === channel)?.visitors ?? 0;
    const best = [...all].filter((s) => s.signUps).sort((a, b) => b.signUps - a.signUps)[0];
    const from = (channel: Channel, label: string) => ({ label, value: percent(share(channel), totals.visitors), hint: `${w.visitors}: ${count(c, share(channel))}` });
    const small = (title: string, first: string, rows: VisitGroup[], text?: string, empty = noVisits(c)) => rank(c, { title, text, first, unit: w.visitors, columns: [w.accounts], total: totals.visitors, empty, rows: rows.map((x) => ({ name: x.key!, note: x.key2, value: x.visitors, cells: [count(c, x.signUps)] })) });
    return {
      text: c.w("What brought visitors to the site, and which of it makes accounts.", "ما الذي جلب الزوار إلى الموقع، وأي المصادر يأتي بحسابات جديدة.", "Ziyaretçileri siteye ne getirdi ve hangisi hesap açtırıyor."),
      sections: [
        tiles(c, null, period, [
          from("search", c.w("From search", "من البحث", "Aramadan")),
          from("social", c.w("From social networks", "من شبكات التواصل", "Sosyal ağlardan")),
          from("ads", c.w("From ads", "من الإعلانات", "Reklamlardan")),
          { label: c.w("Most accounts from", "أكثر الحسابات من", "En çok hesap"), value: best ? visitName(c, "source", best.key) : "–", hint: best ? `${w.accounts}: ${count(c, best.signUps)}` : c.w("No account from a visit yet", "لا يوجد حساب من زيارة بعد", "Henüz ziyaretten hesap yok") },
        ]),
        groups(c, { page, by: "channel", rows: channels, total: totals.visitors, title: c.w("Channels", "القنوات", "Kanallar"), first: c.w("Came through", "جاء من خلال", "Geliş yolu") }),
        rank(c, {
          title: c.w("Sources", "المصادر", "Kaynaklar"),
          text: c.w("Each search engine, network, website and app by its name.", "كل محرك بحث وشبكة وموقع وتطبيق باسمه.", "Her arama motoru, ağ, web sitesi ve uygulama kendi adıyla."),
          first: w.source,
          unit: w.visitors,
          columns: fullColumns(c),
          total: totals.visitors,
          limit: 100,
          empty: noVisits(c),
          rows: all.map((s) => ({ name: visitName(c, "source", s.key), note: visitName(c, "channel", s.key2), value: s.visitors, cells: groupCells(c, s), to: narrowed(c, page, { source: s.key ?? "-" }) })),
        }),
        rank(c, {
          title: c.w("Campaigns", "الحملات", "Kampanyalar"),
          text: c.w("From the names in an ad's or a link's address (utm_campaign, utm_source…). Name a link that way before you post it, and it shows here.", "من الأسماء الموجودة في عنوان الإعلان أو الرابط (utm_campaign وutm_source…). سمِّ الرابط بهذه الطريقة قبل نشره ليظهر هنا.", "Reklamın veya bağlantının adresindeki adlardan (utm_campaign, utm_source…). Paylaşmadan önce bağlantıyı böyle adlandırın, burada görünür."),
          first: c.w("Campaign", "الحملة", "Kampanya"),
          unit: w.visitors,
          columns: fullColumns(c),
          total: totals.visitors,
          limit: 100,
          empty: c.w('No visit from a named campaign in this period. A link such as yallapp.com.tr/pricing?utm_source=facebook&utm_campaign=new-year would show here as "new-year".', 'لا توجد زيارة من حملة لها اسم في هذه الفترة. رابط مثل yallapp.com.tr/pricing?utm_source=facebook&utm_campaign=new-year سيظهر هنا باسم "new-year".', 'Bu dönemde adlı bir kampanyadan ziyaret yok. yallapp.com.tr/pricing?utm_source=facebook&utm_campaign=new-year gibi bir bağlantı burada "new-year" olarak görünür.'),
          rows: campaigns.map((x) => ({ name: x.key!, note: x.key2, value: x.visitors, cells: groupCells(c, x), to: narrowed(c, page, { campaign: x.key! }) })),
        }),
        contents.length > 0 && small(c.w("Ads and links", "الإعلانات والروابط", "Reklamlar ve bağlantılar"), c.w("Ad or link", "الإعلان أو الرابط", "Reklam veya bağlantı"), contents, c.w("utm_content: which ad of the campaign.", "utm_content: أي إعلان من الحملة.", "utm_content: kampanyanın hangi reklamı.")),
        terms.length > 0 && small(c.w("Search words of the ads", "كلمات البحث في الإعلانات", "Reklamların arama kelimeleri"), c.w("Words", "الكلمات", "Kelimeler"), terms, c.w("utm_term. Google doesn't say the words of its ordinary results: those are in Search Console.", "utm_term. لا تخبرنا Google بكلمات نتائجها العادية: تجدها في Search Console.", "utm_term. Google normal sonuçlarının kelimelerini söylemez: onlar Search Console'dadır.")),
        media.length > 0 && small(c.w("Kind of link", "نوع الرابط", "Bağlantı türü"), c.w("Medium", "الوسيط", "Ortam"), media, "utm_medium."),
        small(c.w("Websites with a link to us", "مواقع تضع رابطًا إلينا", "Bize bağlantı veren web siteleri"), c.w("Website", "الموقع", "Web sitesi"), referrers, undefined, c.w("No website sent anyone in this period.", "لم يرسل أي موقع زوارًا في هذه الفترة.", "Bu dönemde hiçbir web sitesi kimseyi göndermedi.")),
        rank(c, {
          title: c.w("The first page they saw", "أول صفحة شاهدوها", "Gördükleri ilk sayfa"),
          first: w.page,
          unit: w.visitors,
          columns: [w.onePage, w.accounts],
          total: totals.visitors,
          empty: noVisits(c),
          rows: entries.map((x) => ({ name: visitName(c, "entryPath", x.key), value: x.visitors, cells: [percent(x.bounces, x.visits), count(c, x.signUps)], to: x.key ? narrowed(c, page, { page: x.key }) : undefined })),
        }),
      ],
    };
  },
});

const pagesPage = site({
  id: "analytics-pages",
  kind: "pages",
  build: async (c, { period, filter }) => {
    const { store } = c;
    const w = words(c);
    const totals = await store.siteTotals(period, filter);
    const pages = await store.siteTopPages(period, filter, 500);
    const before = new Map((await store.siteTopPages(period.before, filter, 1000)).map((p) => [p.path, p.views]));
    const entries = await store.siteGroups(period, ["entryPath"], filter, { limit: 200 });
    const exits = await store.siteGroups(period, ["exitPath"], filter, { limit: 200 });
    const clicks = await store.siteClicks(period, filter, "path");
    const targets = (await store.siteClicks(period, filter, "target")).filter((x) => x.target);
    const names = new Map<string, number>();
    for (const x of clicks) names.set(x.name, (names.get(x.name) ?? 0) + x.clicks);
    const missing = pages.filter((p) => p.missing).sort((a, b) => b.missing - a.missing);
    const real = pages.filter((p) => p.missing < p.views);
    const read = real.reduce((n, p) => n + p.seconds, 0) / Math.max(1, totals.views);
    const top = real[0];
    const to = (path: string | null) => (path ? narrowed(c, "analytics-pages", { page: path }) : undefined);
    const noClick = c.w("No click yet.", "لا توجد نقرات بعد.", "Henüz tıklama yok.");
    return {
      text: c.w("Every page of the site: how often it is seen, how long and how far it is read, and what people click on it. A page counts once in all three languages.", "كل صفحات الموقع: كم مرة شوهدت، وكم من الوقت وإلى أي حد قُرئت، وعلى ماذا ينقر الزوار فيها. تُحسب الصفحة مرة واحدة باللغات الثلاث.", "Sitenin her sayfası: ne sıklıkta görülüyor, ne kadar süre ve nereye kadar okunuyor, neye tıklanıyor. Bir sayfa üç dilde birlikte bir kez sayılır."),
      sections: [
        tiles(c, null, period, [
          { label: c.w("Pages seen", "الصفحات المشاهدة", "Görülen sayfa"), value: count(c, totals.views) },
          { label: c.w("Different pages", "صفحات مختلفة", "Farklı sayfa"), value: count(c, real.length) },
          { label: c.w("Time on a page", "المدة في الصفحة", "Sayfadaki süre"), value: spent(c, read), hint: c.w("With the page in front of them", "والصفحة أمام الزائر", "Sayfa önlerindeyken") },
          { label: c.w("Addresses not found", "عناوين غير موجودة", "Bulunamayan adres"), value: count(c, missing.reduce((n, p) => n + p.missing, 0)), hint: missing.length ? c.w(`${count(c, missing.length)} different ones, below`, `عدد العناوين المختلفة: ${count(c, missing.length)}، في الأسفل`, `${count(c, missing.length)} farklı adres, aşağıda`) : c.w("None", "لا يوجد", "Yok") },
        ]),
        rank(c, {
          title: c.w("All pages", "كل الصفحات", "Tüm sayfalar"),
          text: top && c.w(`The most seen is ${top.path}.`, `الأكثر مشاهدة: ${top.path}`, `En çok görülen: ${top.path}`),
          first: w.page,
          unit: w.views,
          columns: [w.visitors, c.w("Time", "المدة", "Süre"), c.w("Read to", "قُرئت إلى", "Okunan bölüm"), w.change],
          total: totals.views,
          limit: 150,
          empty: c.w("No page seen yet.", "لم تُشاهد أي صفحة بعد.", "Henüz görülen sayfa yok."),
          rows: real.map((p) => ({ name: p.path, value: p.views, cells: [count(c, p.visitors), spent(c, p.seconds / p.views), p.scroll ? `${Math.round(p.scroll)}%` : "–", against(c, p.views, before.get(p.path) ?? 0)], to: to(p.path) })),
        }),
        rank(c, {
          title: c.w("Where visits begin", "أين تبدأ الزيارات", "Ziyaretler nerede başlıyor"),
          text: c.w("A page many people land on and leave at once deserves a look.", "الصفحة التي يدخلها كثيرون ويغادرونها فورًا تستحق المراجعة.", "Çok kişinin gelip hemen ayrıldığı sayfaya bakmaya değer."),
          first: w.page,
          unit: w.visits,
          columns: [w.onePage],
          total: totals.visits,
          empty: noVisits(c),
          rows: entries.map((e) => ({ name: visitName(c, "entryPath", e.key), value: e.visits, cells: [percent(e.bounces, e.visits)], to: to(e.key) })),
        }),
        rank(c, {
          title: c.w("Where visits end", "أين تنتهي الزيارات", "Ziyaretler nerede bitiyor"),
          text: c.w("The last page of each visit.", "آخر صفحة في كل زيارة.", "Her ziyaretin son sayfası."),
          first: w.page,
          unit: w.visits,
          total: totals.visits,
          empty: noVisits(c),
          rows: exits.map((e) => ({ name: visitName(c, "exitPath", e.key), value: e.visits, to: to(e.key) })),
        }),
        rank(c, {
          title: c.w("What they clicked", "على ماذا نقروا", "Neye tıkladılar"),
          text: c.w("The clicks that lead to us, to a store or away.", "النقرات التي تؤدي إلينا أو إلى متجر أو إلى خارج الموقع.", "Bize, bir mağazaya veya dışarıya götüren tıklamalar."),
          first: c.w("On", "على", "Nereye"),
          unit: w.clicks,
          total: totals.clicks,
          empty: noClick,
          rows: [...names].sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name: named(c, clickName(name)), value: n })),
        }),
        rank(c, {
          title: c.w("Where the links led", "إلى أين أدت الروابط", "Bağlantılar nereye götürdü"),
          text: c.w("The store's app, the file, or the other website.", "التطبيق في المتجر أو الملف أو الموقع الآخر.", "Mağazadaki uygulama, dosya veya diğer web sitesi."),
          first: c.w("To", "إلى", "Hedef"),
          unit: w.clicks,
          columns: [w.visitors],
          total: totals.clicks,
          empty: c.w("No click to a store, a file or another website yet.", "لا توجد نقرات إلى متجر أو ملف أو موقع آخر بعد.", "Henüz mağazaya, dosyaya veya başka web sitesine tıklama yok."),
          rows: targets.map((x) => ({ name: x.target!, note: named(c, clickName(x.name)), value: x.clicks, cells: [count(c, x.visitors)] })),
        }),
        rank(c, {
          title: c.w("Clicks by page", "النقرات حسب الصفحة", "Sayfaya göre tıklamalar"),
          text: c.w("Which page makes people start an account or write to us.", "أي صفحة تدفع الناس إلى إنشاء حساب أو مراسلتنا.", "Hangi sayfa insanlara hesap açtırıyor veya bize yazdırıyor."),
          first: w.page,
          unit: w.clicks,
          columns: [w.visitors, c.w("Of its views", "من مشاهداتها", "Görüntülemelerinden")],
          total: totals.clicks,
          empty: noClick,
          rows: clicks.map((x) => { const views = pages.find((p) => p.path === x.path)?.views ?? 0; return { name: x.path ?? "–", note: named(c, clickName(x.name)), value: x.clicks, cells: [count(c, x.visitors), views ? percent(x.clicks, views) : "–"], to: to(x.path) }; }),
        }),
        rank(c, {
          title: c.w("Addresses that don't exist", "عناوين غير موجودة", "Var olmayan adresler"),
          text: c.w("Someone followed an old or a wrong link. If one is asked for often, tell us to send it to the right page.", "فتح أحدهم رابطًا قديمًا أو خاطئًا. إذا تكرر طلب عنوان كثيرًا فأخبرنا لنحوّله إلى الصفحة الصحيحة.", "Biri eski veya yanlış bir bağlantıyı açtı. Biri sık isteniyorsa doğru sayfaya yönlendirmemiz için bize söyleyin."),
          first: c.w("Address", "العنوان", "Adres"),
          unit: c.w("Times", "المرات", "Kez"),
          columns: [w.visitors],
          empty: c.w("Nobody met a missing page in this period.", "لم يصل أحد إلى صفحة غير موجودة في هذه الفترة.", "Bu dönemde kimse eksik bir sayfayla karşılaşmadı."),
          rows: missing.map((p) => ({ name: p.path, value: p.missing, cells: [count(c, p.visitors)] })),
        }),
      ],
    };
  },
});

const devicesPage = site({
  id: "analytics-devices",
  kind: "devices",
  build: async (c, { period, filter }) => {
    const { store } = c;
    const w = words(c);
    const totals = await store.siteTotals(period, filter);
    const devices = await breakdown(store, period, "device", filter);
    const systems = await breakdown(store, period, "os", filter, 60);
    const browsers = await breakdown(store, period, "browser", filter, 80);
    const screens = await breakdown(store, period, "screen", filter, 40);
    const signedIn = await breakdown(store, period, "signedIn", filter);
    const of = (key: string) => devices.find((d) => d.key === key)?.visitors ?? 0;
    const on = (key: string, label: string) => ({ label, value: percent(of(key), totals.visitors), hint: `${w.visitors}: ${count(c, of(key))}` });
    const common = { page: "analytics-devices", total: totals.visitors };
    return {
      text: c.w("What people visit with. Browsers inside Facebook, Instagram and WhatsApp are named as such: people there see the site inside that app.", "بماذا يزور الناس الموقع. المتصفحات داخل Facebook وInstagram وWhatsApp تظهر بأسمائها: يشاهد الزائر الموقع هناك داخل التطبيق نفسه.", "İnsanlar neyle ziyaret ediyor. Facebook, Instagram ve WhatsApp içindeki tarayıcılar öyle adlandırılır: oradakiler siteyi o uygulamanın içinde görür."),
      sections: [
        tiles(c, null, period, [
          on("phone", c.w("On phones", "من الهواتف", "Telefondan")),
          on("computer", c.w("On computers", "من أجهزة الكمبيوتر", "Bilgisayardan")),
          on("tablet", c.w("On tablets", "من الأجهزة اللوحية", "Tabletten")),
          { label: c.w("Had an account already", "لديهم حساب من قبل", "Zaten hesabı olan"), value: percent(signedIn.find((s) => s.key === "1")?.visitors ?? 0, totals.visitors), hint: c.w("Signed in when the visit began", "سجّلوا الدخول قبل بدء الزيارة", "Ziyaret başladığında giriş yapmıştı") },
        ]),
        groups(c, { ...common, by: "device", rows: devices, draw: "share", title: c.w("Devices", "الأجهزة", "Cihazlar"), first: c.w("Device", "الجهاز", "Cihaz") }),
        groups(c, { ...common, by: "os", rows: systems, brief: true, title: c.w("Systems", "أنظمة التشغيل", "Sistemler"), first: c.w("System", "النظام", "Sistem") }),
        groups(c, { ...common, by: "browser", rows: browsers, brief: true, title: c.w("Browsers", "المتصفحات", "Tarayıcılar"), first: c.w("Browser", "المتصفح", "Tarayıcı") }),
        groups(c, { ...common, by: "screen", rows: screens, brief: true, title: c.w("Screen's width", "عرض الشاشة", "Ekran genişliği"), first: c.w("Width", "العرض", "Genişlik"), text: c.w("What a page must fit in.", "المساحة التي يجب أن تناسبها الصفحة.", "Bir sayfanın sığması gereken alan.") }),
        groups(c, { ...common, by: "signedIn", rows: signedIn, brief: true, draw: "share", title: c.w("With an account or without", "بحساب أو بدون حساب", "Hesabı olan veya olmayan"), first: c.w("Visitor", "الزائر", "Ziyaretçi") }),
      ],
    };
  },
});

/** The latest measured pages: plenty for a percentile, and one bounded read. */
const ROWS = 20_000;
/** Under this many views a page's percentile says little. */
const ENOUGH = 5;
const MEASURES: SpeedMeasure[] = ["lcp", "inp", "cls", "ttfb"];
const TONES: Record<"good" | "middling" | "poor", Tone> = { good: "good", middling: "warn", poor: "bad" };
const seconds = (c: AdminContent, measure: SpeedMeasure, value: number | null): string =>
  value === null ? "–" : measure === "cls" ? count(c, Math.round(value / 10) / 100) : value >= 1000 ? `${oneDecimal(c, value / 1000)} ${c.w("s", "ث", "sn")}` : `${value} ${c.w("ms", "مللي ثانية", "ms")}`;

const speed = site({
  id: "analytics-speed",
  kind: "speed",
  build: async (c, { period, filter }) => {
    const rows = await c.store.siteSpeed(period, filter, ROWS);
    const before = speedOf(await c.store.siteSpeed(period.before, filter, ROWS));
    const all = speedOf(rows);
    const by = (key: (r: SpeedRow) => string) => {
      const found = new Map<string, SpeedRow[]>();
      for (const r of rows) found.set(key(r), [...(found.get(key(r)) ?? []), r]);
      return found;
    };
    const devices = by((r) => r.device);
    const pages = [...by((r) => r.path)].map(([path, one]) => ({ path, ...speedOf(one) })).sort((a, b) => b.views - a.views);
    const slow = pages.filter((p) => p.views >= ENOUGH && p.lcp !== null && speedRating("lcp", p.lcp) !== "good").sort((a, b) => b.lcp! - a.lcp!);
    const said: Record<"good" | "middling" | "poor", string> = { good: c.w("Good", "جيد", "İyi"), middling: c.w("Could be better", "يمكن تحسينه", "Daha iyi olabilir"), poor: c.w("Slow", "بطيء", "Yavaş") };
    const names: Record<SpeedMeasure, [string, string]> = {
      lcp: [c.w("The page shows", "ظهور الصفحة", "Sayfa görünür"), c.w("Until its biggest part is on the screen (LCP)", "حتى يظهر أكبر جزء منها على الشاشة (LCP)", "En büyük bölümü ekrana gelene kadar (LCP)")],
      inp: [c.w("It answers a touch", "الاستجابة للمس", "Dokunuşa yanıt"), c.w("From a tap to something changing (INP)", "من اللمس حتى يتغير شيء (INP)", "Dokunuştan bir şey değişene kadar (INP)")],
      cls: [c.w("It stays still", "ثبات الصفحة", "Sabit durur"), c.w("How much things jump while it opens (CLS)", "مدى تحرك العناصر أثناء الفتح (CLS)", "Açılırken öğelerin ne kadar oynadığı (CLS)")],
      ttfb: [c.w("The server answers", "رد الخادم", "Sunucu yanıtı"), c.w("Until its first byte arrives (TTFB)", "حتى يصل أول بايت (TTFB)", "İlk bayt gelene kadar (TTFB)")],
    };
    const rated = (measure: SpeedMeasure, value: number | null) => { const rating = speedRating(measure, value); return rating ? `${seconds(c, measure, value)} (${said[rating]})` : "–"; };
    const head = (first: string) => [first, words(c).views, c.w("Shows", "الظهور", "Görünme"), c.w("Answers a touch", "الاستجابة للمس", "Dokunuşa yanıt"), c.w("Moves", "الحركة", "Oynama"), c.w("Server", "الخادم", "Sunucu")];
    const line = (name: string, s: { views: number } & Record<SpeedMeasure, number | null>, to?: To) => row([name, count(c, s.views), ...MEASURES.map((m) => rated(m, s[m]))], { to });
    const byPage = (list: typeof pages) => table(head(words(c).page), list.map((p) => line(p.path, p)));
    return {
      text: c.w("How fast the site is on visitors' own phones and networks. Each number is what three views in four are under, which is how Google judges a page.", "سرعة الموقع على هواتف الزوار وشبكاتهم. كل رقم هو ما تقل عنه ثلاث مشاهدات من كل أربع، وهكذا تقيّم Google الصفحات.", "Ziyaretçilerin kendi telefonlarında ve ağlarında site ne kadar hızlı. Her sayı, dört görüntülemeden üçünün altında kaldığı değerdir; Google sayfayı böyle değerlendirir."),
      sections: [
        { title: null, tiles: MEASURES.map((m) => { const rating = speedRating(m, all[m]); return { label: names[m][0], value: seconds(c, m, all[m]), detail: rating ? said[rating] : null, tone: rating ? TONES[rating] : undefined }; }) },
        {
          title: c.w("What they measure", "ماذا تقيس", "Ne ölçüyorlar"),
          facts: MEASURES.map((m) => ({
            label: names[m][0],
            value: [`${names[m][1]}. ${c.w("Good: up to", "جيد: حتى", "İyi: en çok")} ${seconds(c, m, SPEED_LIMITS[m][0])}.`, before[m] !== null && `${words(c).before}: ${seconds(c, m, before[m])}`].filter(Boolean).join("\n"),
          })),
        },
        rows.length
          ? { title: c.w("By device", "حسب الجهاز", "Cihaza göre"), table: table(head(c.w("Device", "الجهاز", "Cihaz")), DEVICES.filter((d) => devices.has(d)).map((d) => line(visitName(c, "device", d), speedOf(devices.get(d)!)))) }
          : { title: c.w("By device", "حسب الجهاز", "Cihaza göre"), text: c.w("No page has been measured in this period.", "لم تُقَس أي صفحة في هذه الفترة.", "Bu dönemde hiçbir sayfa ölçülmedi.") },
        slow.length > 0 && { title: c.w("Pages to make faster", "صفحات تحتاج إلى تسريع", "Hızlandırılacak sayfalar"), text: [c.w(`Slower to show than Google's limit, with ${ENOUGH} views or more: the slowest first.`, `أبطأ في الظهور من حد Google، ولها ${ENOUGH} مشاهدات أو أكثر: الأبطأ أولًا.`, `Google'ın sınırından yavaş görünen, en az ${ENOUGH} görüntülemeli sayfalar: en yavaşı önce.`), cut(c, 20, slow.length)].filter(Boolean).join("\n"), table: byPage(slow.slice(0, 20)) },
        pages.length > 0 && { title: c.w("Page by page", "صفحة بصفحة", "Sayfa sayfa"), text: [c.w("The most seen first.", "الأكثر مشاهدة أولًا.", "En çok görülen önce."), cut(c, 60, pages.length)].filter(Boolean).join("\n"), table: byPage(pages.slice(0, 60)) },
        { title: null, text: c.w(`From the latest ${count(c, rows.length)} measured pages. Safari doesn't report every measure, so iPhones can be missing from some of them.`, `من آخر الصفحات المقيسة، وعددها ${count(c, rows.length)}. لا يرسل Safari كل القياسات، لذلك قد تغيب أجهزة iPhone عن بعضها.`, `Ölçülen son ${count(c, rows.length)} sayfadan. Safari her ölçümü bildirmez; bu yüzden bazılarında iPhone'lar eksik olabilir.`) },
      ],
    };
  },
});

const funnel = site({
  id: "analytics-funnel",
  kind: "funnel",
  build: async (c, { period, filter, since }) => {
    const { store } = c;
    const w = words(c);
    const visits = await visitSteps(store, period, filter);
    const visitsBefore = await visitSteps(store, period.before, filter);
    const milestones = await store.listMilestones({});
    const demoId = await demoClientId(store);
    const signUps = signUpsIn(milestones, period, demoId);
    const before = signUpsIn(milestones, period.before, demoId);
    const paidNow = new Set(milestones.filter((m) => m.kind === "paid" && m.clientId !== demoId && m.at >= sinceOf(period.from)).map((m) => m.clientId)).size;
    const product = (await linksOf(c, ["/admin/product"]))("/admin/product");
    const steps = (list: JourneyStep[], unit: string, old: JourneyStep[] | null): Pick<Section, "chart" | "lines"> => ({
      chart: chart("bars", list.map((s) => named(c, s.label)), [[unit, list.map((s) => s.count)]], (n) => count(c, n)),
      lines: list.map((s, i): Line => {
        const last = list[i - 1];
        const went = last && (last.count ? c.w(`${percent(s.count, last.count)} of the step above`, `${percent(s.count, last.count)} من الخطوة السابقة`, `Önceki adımın ${percent(s.count, last.count)} kadarı`) : "–");
        const days = s.days === null ? null : s.days === 0 ? c.w("the same day", "في اليوم نفسه", "aynı gün") : c.w(`usually ${daysText(c, s.days)} after the account`, `عادةً بعد ${daysText(c, s.days)} من إنشاء الحساب`, `genellikle hesaptan ${daysText(c, s.days)} sonra`);
        const diff = old ? change(s.count, old[i]!.count) : null;
        return { title: named(c, s.label), detail: [[named(c, s.text), days].filter(Boolean).join(c.w(", ", "، ", ", ")), went, diff !== null && moved(c, s.count, old![i]!.count, period).change].filter(Boolean).join("\n"), amount: count(c, s.count) };
      }),
    });
    const nobody = c.w("Nobody signed up in this period.", "لم يسجّل أحد في هذه الفترة.", "Bu dönemde kimse kaydolmadı.");
    const sourceRow = (r: SourceJourney): RankRow => ({ name: named(c, r.source), value: r.signUps, cells: [count(c, r.setUp), count(c, r.live), count(c, r.paid), percent(r.paid, r.signUps)] });
    const columns = [c.w("Set up", "أكملوا الإعداد", "Kurulumu biten"), c.w("In a store", "في متجر", "Mağazada"), c.w("Paid", "دفعوا", "Ödeyen"), c.w("Paid %", "نسبة من دفعوا", "Ödeyen %")];
    return {
      text: c.w("Where people stop between the first visit and the first payment.", "أين يتوقف الناس بين أول زيارة وأول دفعة.", "İnsanlar ilk ziyaretle ilk ödeme arasında nerede duruyor."),
      sections: [
        {
          title: c.w("On the website", "على الموقع", "Web sitesinde"),
          text: c.w("In visitors. The percentages say how many went on from the step above.", "بعدد الزوار. توضح النسب كم منهم أكمل من الخطوة السابقة.", "Ziyaretçi sayısıyla. Yüzdeler, önceki adımdan kaç kişinin devam ettiğini söyler.") + (visits[0]!.count ? "" : `\n${c.w("No visit counted in this period.", "لا توجد زيارات محسوبة في هذه الفترة.", "Bu dönemde sayılan ziyaret yok.")}`),
          ...(visits[0]!.count ? steps(visits, w.visitors, since ? null : visitsBefore) : {}),
        },
        {
          title: c.w("With an account", "بعد إنشاء الحساب", "Hesapla"),
          text: c.w("Everyone who signed up in this period, and how far they have come by today: recent accounts still have time to go on.", "كل من سجّل في هذه الفترة، وإلى أين وصل حتى اليوم: ما زال أمام الحسابات الحديثة وقت للاستمرار.", "Bu dönemde kaydolan herkes ve bugüne kadar nereye geldikleri: yeni hesapların ilerlemek için hâlâ zamanı var.") + (signUps.length ? "" : `\n${nobody}`),
          ...(signUps.length ? steps(accountSteps(signUps), w.accounts, null) : {}),
        },
        {
          title: null,
          facts: [
            { label: c.w("Signed up in the period before", "سجّلوا في الفترة السابقة", "Önceki dönemde kaydolanlar"), value: count(c, before.length) },
            { label: c.w("Made their first payment since the period began, whenever they had signed up", "دفعوا أول مرة منذ بداية الفترة، أيًا كان موعد تسجيلهم", "Ne zaman kaydolmuş olursa olsun, dönem başından beri ilk ödemesini yapanlar"), value: count(c, paidNow) },
            product && { label: c.w("Month by month", "شهرًا بشهر", "Ay ay"), value: c.w("Product", "المنتج", "Ürün"), to: product },
          ],
        },
        rank(c, {
          title: c.w("Where the setup stops", "أين يتوقف الإعداد", "Kurulum nerede duruyor"),
          text: c.w("How many of the period's accounts finished each part of it.", "كم حسابًا من هذه الفترة أنهى كل جزء.", "Dönemin hesaplarından kaçı her bölümü bitirdi."),
          first: c.w("Part of the setup", "جزء الإعداد", "Kurulum bölümü"),
          unit: w.accounts,
          total: signUps.length,
          empty: nobody,
          rows: signUps.length ? SETUP_STEPS.map((s) => ({ name: named(c, s.label), value: signUps.filter((x) => x.firsts[s.key]).length })) : [],
        }),
        rank(c, { title: c.w("By where the account came from", "حسب مصدر الحساب", "Hesabın geldiği yere göre"), text: c.w("Saved with the account when it was made, so it also covers the time before visits were counted.", "يُحفظ مع الحساب عند إنشائه، لذلك يشمل أيضًا ما قبل بدء حساب الزيارات.", "Hesap açılırken kaydedilir; bu yüzden ziyaretlerin sayılmadığı dönemi de kapsar."), first: w.source, unit: w.accounts, columns, empty: nobody, rows: journeysBySource(signUps).map(sourceRow) }),
        rank(c, { title: c.w("By campaign", "حسب الحملة", "Kampanyaya göre"), first: c.w("Campaign", "الحملة", "Kampanya"), unit: w.accounts, columns, total: signUps.length, empty: c.w("No account from a named campaign in this period.", "لا يوجد حساب من حملة لها اسم في هذه الفترة.", "Bu dönemde adlı bir kampanyadan hesap yok."), rows: journeysBySource(signUps, (s) => s.campaign).map(sourceRow) }),
      ],
    };
  },
});

export const SITE_PAGES = [overview, visitors, places, sources, pagesPage, devicesPage, speed, funnel];
