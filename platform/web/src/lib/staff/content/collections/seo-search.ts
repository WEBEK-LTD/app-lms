import { addCompetitorAction, removeCompetitorAction, resetCompetitorsAction } from "@/app/actions/admin-seo";
import { count, dayTime, field, joined } from "../../../owner/content/build";
import type { Detail, Line, Section, Table, To } from "../../../owner/content/types";
import { comparableKeywords, compareKeyword } from "../../../seo-bot/compare-keyword";
import { USER_AGENT } from "../../../seo-bot/fetcher";
import { gscClient } from "../../../seo-bot/gsc";
import { addDays, dailySeries, latestDay, pagesForQueries, positionByDay, rankMoves, sumByQuery } from "../../../seo-bot/rankings";
import { gscSetting, MAX_COMPETITORS, seoBotSetting } from "../../../seo-bot/settings";
import type { SeoKeywordMap, SeoRankMove } from "../../../seo-bot/types";
import { word } from "../build";
import type { AdminCollection, AdminContent } from "../types";
import { address, botSaid, dayChart, fromTo, idOfText, isLang, langName, ltr, note, noted, once, only, place, plain, textOfId, toPage } from "./seo-kit";
import { searchId } from "./seo-overview";

/** 326 Admin › SEO › Rankings, Keywords and Competitors: what people search for, where our pages stand, and the competitors' words. */

const RANGES = { "28": 28, "90": 90, "365": 365 } as const;
type Range = keyof typeof RANGES;
const PER_LIST = 40;
const sum = (values: (number | null)[]) => values.reduce<number>((n, v) => n + (v ?? 0), 0);
const settingsPage: To = { collection: "seo-settings" };

const rangePick = (c: AdminContent) => ({
  name: "range",
  label: c.w("Days", "المدة", "Günler"),
  options: (Object.keys(RANGES) as Range[]).map((value) => ({ value, label: value === "365" ? c.w("12 months", "12 شهرًا", "12 ay") : c.w(`${value} days`, `${value} يومًا`, `${value} gün`) })),
  value: "28",
});

/** The days a range covers, up to the latest Search Console has; null before there are any. */
async function daysOf(c: AdminContent) {
  const today = c.now.toISOString().slice(0, 10);
  const totals = await c.store.listSeoRankDays({ from: addDays(today, -RANGES["365"] - 7), to: today, totals: true, limit: 500 });
  const to = latestDay(totals);
  if (!to) return null;
  const length = RANGES[c.picked.range as Range] ?? RANGES["28"];
  const from = addDays(to, -(length - 1));
  return { totals, from, to, length, series: dailySeries(totals.filter((r) => r.day >= from), from, to) };
}

const searchTable = (c: AdminContent, rows: Table["rows"]): Table => ({
  columns: [
    { label: c.w("Search", "البحث", "Arama") },
    { label: c.w("Page", "الصفحة", "Sayfa") },
    { label: c.w("Clicks", "النقرات", "Tıklama"), number: true },
    { label: c.w("Shown", "مرات الظهور", "Gösterim"), number: true },
    { label: c.w("Position", "الترتيب", "Sıra"), number: true },
  ],
  rows,
});

const higher = (c: AdminContent) => c.w("Average position (higher on the chart is better)", "متوسط الترتيب (كلما ارتفع الخط كان أفضل)", "Ortalama sıra (grafikte yukarısı daha iyi)");

async function noRankings(c: AdminContent): Promise<Section> {
  const connection = await gscSetting(c.store);
  const keeps = c.w("The bot then keeps each day's positions, clicks and impressions for every search and page.", "وبعدها يحفظ البرنامج ترتيب كل يوم ونقراته ومرات الظهور لكل بحث وصفحة.", "Bot sonra her arama ve sayfa için her günün sırasını, tıklamalarını ve gösterimlerini saklar.");
  if (!gscClient())
    return {
      title: c.w("Rankings need Search Console", "الترتيب يحتاج إلى Search Console", "Sıralamalar için Search Console gerekir"),
      text: `${c.w("Search Console isn't set up on this server yet: set SEARCH_CONSOLE_CLIENT_ID and SEARCH_CONSOLE_CLIENT_SECRET on Netlify, then connect it in Settings.", "Search Console غير مُعدّ على هذا الخادم بعد: أضف SEARCH_CONSOLE_CLIENT_ID وSEARCH_CONSOLE_CLIENT_SECRET في Netlify، ثم اربطه من الإعدادات.", "Search Console bu sunucuda henüz kurulmadı: Netlify'da SEARCH_CONSOLE_CLIENT_ID ve SEARCH_CONSOLE_CLIENT_SECRET ayarlayın, sonra Ayarlar'dan bağlayın.")} ${keeps}`,
    };
  if (!connection?.property)
    return {
      title: c.w("Connect Search Console", "اربط Search Console", "Search Console'u bağlayın"),
      text: `${c.w("Connect the site's Search Console in Settings.", "اربط Search Console الخاص بالموقع من الإعدادات.", "Sitenin Search Console'unu Ayarlar'dan bağlayın.")} ${keeps}`,
      lines: [{ title: c.w("Settings", "الإعدادات", "Ayarlar"), to: settingsPage }],
    };
  return {
    title: c.w("No rankings yet", "لا يوجد ترتيب بعد", "Henüz sıralama yok"),
    text: connection.lastError
      ? c.w(`Search Console answered with an error: ${connection.lastError}. Connect it again in Settings.`, `رد Search Console بخطأ: ${botSaid(c, connection.lastError)}. اربطه من جديد من الإعدادات.`, `Search Console hata verdi: ${botSaid(c, connection.lastError)}. Ayarlar'dan yeniden bağlayın.`)
      : c.w("The bot reads Search Console by day on its next run: the last 90 days the first time, then the latest days each run.", "يقرأ البرنامج بيانات Search Console اليومية في التشغيل القادم: آخر 90 يومًا في المرة الأولى، ثم أحدث الأيام في كل تشغيل.", "Bot bir sonraki çalışmasında Search Console'u gün gün okur: ilk seferde son 90 gün, sonra her çalışmada en yeni günler."),
  };
}

const moveLine = (c: AdminContent, m: SeoRankMove, up: boolean): Line => ({
  title: m.query,
  detail: address(c, m.lang, m.path),
  amount: fromTo(c, place(c, m.before), place(c, m.after)),
  status: { label: `${up ? "↑" : "↓"} ${place(c, Math.abs(m.before - m.after))}`, tone: up ? "good" : "bad" },
  to: { collection: "seo-search", item: searchId(m.lang, m.query), picks: { range: c.picked.range ?? "28" } },
});

export const rankings: AdminCollection = {
  id: "seo-rankings",
  icon: "trending_up",
  group: "seo",
  permission: "view",
  page: true,
  modern: true,
  label: (c) => c.w("Search rankings", "الترتيب في البحث", "Arama sıralamaları"),
  picks: (c) => [
    rangePick(c),
    {
      name: "all",
      label: c.w("Searches", "عمليات البحث", "Aramalar"),
      options: [
        { value: "", label: c.w(`The first ${PER_LIST}`, `أول ${PER_LIST}`, `İlk ${PER_LIST}`) },
        { value: "1", label: c.w("Show all", "عرض الكل", "Tümünü göster") },
      ],
      value: "",
    },
  ],
  detail: async (c) => {
    const title = c.w("Search rankings", "الترتيب في البحث", "Arama sıralamaları");
    const days = await daysOf(c);
    if (!days) return { title, sections: [await noRankings(c)] };
    const { totals, from, to, length, series } = days;
    const before = dailySeries(totals.filter((r) => r.day < from), addDays(from, -length), addDays(from, -1));
    const clicks = sum(series.clicks);
    const clicksBefore = sum(before.clicks);
    const change = clicksBefore > 0 ? Math.round(((clicks - clicksBefore) / clicksBefore) * 100) : null;
    const positions = series.position.filter((p): p is number => p !== null);
    const average = positions.length ? Math.round((positions.reduce((n, p) => n + p, 0) / positions.length) * 10) / 10 : null;
    const [queryRows, weekRows] = await Promise.all([c.store.listSeoRankDays({ from, to, limit: 60_000 }), c.store.listSeoRankDays({ from: addDays(to, -13), to, limit: 60_000 })]);
    const moves = rankMoves(weekRows, { max: 8 });
    const byQuery = pagesForQueries(queryRows);
    const shown = c.picked.all === "1" ? byQuery : byQuery.slice(0, PER_LIST);
    return {
      title,
      subtitle: c.w(`Search Console, up to ${to} (it's about two days behind)`, `من Search Console حتى ${ltr(c, to)} (يتأخر نحو يومين)`, `Search Console, ${to} tarihine kadar (yaklaşık iki gün geriden gelir)`),
      sections: [
        {
          title: null,
          tiles: [
            {
              label: c.w("Clicks", "النقرات", "Tıklamalar"),
              value: count(c, clicks),
              change: change === null ? null : `${change >= 0 ? "+" : ""}${change}%`,
              detail: change === null ? c.w("From Google's results", "من نتائج Google", "Google sonuçlarından") : c.w(`on the ${length} days before`, `مقارنة بالأيام السابقة (${length})`, `önceki ${length} güne göre`),
              tone: change === null ? undefined : change >= 0 ? "good" : "bad",
            },
            { label: c.w("Impressions", "مرات الظهور", "Gösterimler"), value: count(c, sum(series.impressions)), detail: c.w("Times a page showed in results", "عدد مرات ظهور صفحاتنا في النتائج", "Bir sayfanın sonuçlarda göründüğü sayı") },
            { label: c.w("Average position", "متوسط الترتيب", "Ortalama sıra"), value: average === null ? "-" : place(c, average), detail: c.w("Of the site's pages in results; 1 is the top", "لصفحات الموقع في النتائج؛ 1 هو الأعلى", "Sitenin sayfalarının sonuçlardaki yeri; 1 en üsttür") },
            { label: c.w("Searches", "عمليات البحث", "Aramalar"), value: count(c, byQuery.length), detail: c.w("Different searches the site showed for", "عمليات بحث مختلفة ظهر فيها الموقع", "Sitenin göründüğü farklı aramalar") },
          ],
        },
        { title: c.w("Clicks each day, the whole site", "النقرات كل يوم للموقع كله", "Her gün tıklamalar, tüm site"), chart: dayChart(c, c.w("Clicks", "النقرات", "Tıklamalar"), series.days, series.clicks, (n) => count(c, n)) },
        { title: c.w("Impressions each day, the whole site", "مرات الظهور كل يوم للموقع كله", "Her gün gösterimler, tüm site"), chart: dayChart(c, c.w("Impressions", "مرات الظهور", "Gösterimler"), series.days, series.impressions, (n) => count(c, n)) },
        { title: higher(c), chart: dayChart(c, c.w("Position", "الترتيب", "Sıra"), series.days, series.position, (n) => place(c, n), true) },
        {
          title: c.w(`Up this week${moves.to ? ` (to ${moves.to})` : ""}`, `صعدت هذا الأسبوع${moves.to ? ` (حتى ${ltr(c, moves.to)})` : ""}`, `Bu hafta yükselenler${moves.to ? ` (${moves.to} tarihine kadar)` : ""}`),
          text: moves.winners.length ? null : c.w("No search moved up by half a place or more this week.", "لم يصعد أي بحث بنصف مركز أو أكثر هذا الأسبوع.", "Bu hafta hiçbir arama yarım sıra veya daha fazla yükselmedi."),
          lines: moves.winners.map((m) => moveLine(c, m, true)),
        },
        {
          title: c.w("Down this week", "هبطت هذا الأسبوع", "Bu hafta düşenler"),
          text: moves.losers.length ? null : c.w("No search moved down by half a place or more this week.", "لم يهبط أي بحث بنصف مركز أو أكثر هذا الأسبوع.", "Bu hafta hiçbir arama yarım sıra veya daha fazla düşmedi."),
          lines: moves.losers.map((m) => moveLine(c, m, false)),
        },
        {
          title: c.w(`Which page ranks for which search (${byQuery.length})`, `أي صفحة تظهر لأي بحث (${byQuery.length})`, `Hangi sayfa hangi aramada çıkıyor (${byQuery.length})`),
          text: c.w("The page Google shows most for each search, and any other page of ours it shows too (they compete with each other).", "الصفحة التي تعرضها Google أكثر لكل بحث، وأي صفحة أخرى لنا تظهر معها (أي تنافسها).", "Google'ın her aramada en çok gösterdiği sayfa ve onunla birlikte gösterdiği diğer sayfalarımız (birbirleriyle yarışırlar)."),
          table: searchTable(
            c,
            shown.map((r) => ({
              cells: [
                r.query,
                `${address(c, r.lang, r.path)}${r.others.length ? `\n${c.w("also", "وأيضًا", "ayrıca")} ${r.others.slice(0, 3).map((o) => address(c, o.lang, o.path)).join(c.lang === "ar" ? "، " : ", ")}` : ""}`,
                count(c, r.clicks),
                count(c, r.impressions),
                place(c, r.position),
              ],
              to: { collection: "seo-search", item: searchId(r.lang, r.query), picks: { range: c.picked.range ?? "28" } },
            })),
          ),
        },
      ],
    };
  },
};

/** One search: its position each day and the pages that show for it. */
export const search: AdminCollection = {
  id: "seo-search",
  icon: "trending_up",
  group: "seo",
  permission: "view",
  listed: false,
  modern: true,
  label: (c) => c.w("A search", "عملية بحث", "Bir arama"),
  picks: (c) => [rangePick(c)],
  detail: async (c, id): Promise<Detail | null> => {
    const [lang, packed] = id.split(".");
    const query = textOfId(packed ?? "").slice(0, 200);
    if (!isLang(lang) || !query) return null;
    const days = await daysOf(c);
    const rows = days ? (await c.store.listSeoRankDays({ from: days.from, to: days.to, limit: 60_000 })).filter((r) => r.query === query && r.lang === lang) : [];
    const pages = sumByQuery(rows).sort((a, b) => b.impressions - a.impressions);
    return {
      title: query,
      subtitle: langName(c, lang),
      sections: only<Section>([
        rows.length && days ? { title: higher(c), chart: dayChart(c, c.w("Position", "الترتيب", "Sıra"), days.series.days, positionByDay(rows, days.series.days), (n) => place(c, n), true) } : note(c.w("The site didn't show for this search in these days.", "لم يظهر الموقع في هذا البحث خلال هذه المدة.", "Site bu günlerde bu aramada görünmedi.")),
        pages.length
          ? {
              title: c.w("The pages that show for it", "الصفحات التي تظهر لهذا البحث", "Bu aramada çıkan sayfalar"),
              lines: pages.map((r) => ({
                title: address(c, r.lang, r.path),
                detail: c.w(`${r.clicks} clicks · ${r.impressions} shown`, `النقرات ${count(c, r.clicks)} · مرات الظهور ${count(c, r.impressions)}`, `${r.clicks} tıklama · ${r.impressions} gösterim`),
                amount: place(c, r.position),
                to: toPage(r.lang, r.path),
              })),
            }
          : null,
      ]),
    };
  },
};

const SOURCES: Record<SeoKeywordMap["source"], readonly [string, string, string]> = { gsc: ["Search Console", "Search Console", "Search Console"], competitor: ["Competitors", "المنافسون", "Rakipler"], suggest: ["Google suggestions", "اقتراحات Google", "Google önerileri"] };
const keywordRun = (c: AdminContent) => once(c, "keywords", async () => (await c.store.latestSeoRunWith("keywords"))?.keywords ?? null);
const choiceId = (k: Pick<SeoKeywordMap, "lang" | "keyword">) => searchId(k.lang, k.keyword);

/** Our page beside the competitors' pages that say the keyword. */
async function usAndThem(c: AdminContent): Promise<Section[]> {
  const data = (await keywordRun(c))!;
  const choices = comparableKeywords(data);
  const chosen = choices.find((k) => choiceId(k) === c.picked.k) ?? choices[0];
  if (!chosen) return [];
  const facts = (await c.store.latestSeoRunWith("audit"))?.facts ?? [];
  const page = facts.find((f) => f.lang === chosen.lang && f.path === chosen.path) ?? null;
  const compared = compareKeyword(chosen.keyword, chosen.lang, page, data.pages ?? []);
  const says = (yes: boolean, good: string, bad: string) => ({ title: yes ? good : bad, status: { label: yes ? c.w("Yes", "نعم", "Evet") : c.w("No", "لا", "Hayır"), tone: yes ? ("good" as const) : ("warn" as const) } });
  return only<Section>([
    {
      title: c.w("Us and competitors, by keyword", "نحن والمنافسون لكل كلمة", "Anahtar kelimeye göre biz ve rakipler"),
      text: `${c.w("Our page's title and description next to the competitor pages the bot read that say the keyword, and the words they use that we don't. Choose the keyword above.", "عنوان صفحتنا ووصفها بجانب صفحات المنافسين التي تذكر الكلمة، والكلمات التي يستخدمونها ولا نستخدمها. اختر الكلمة من الأعلى.", "Sayfamızın başlığı ve açıklaması, botun okuduğu ve anahtar kelimeyi söyleyen rakip sayfaların yanında; ayrıca onların kullanıp bizim kullanmadığımız kelimeler. Anahtar kelimeyi yukarıdan seçin.")}\n${c.w("Keyword", "الكلمة", "Anahtar kelime")}: ${chosen.keyword}`,
    },
    {
      title: c.w("Our page", "صفحتنا", "Bizim sayfamız"),
      text: page ? null : c.w("The page shows here after the next audit.", "تظهر الصفحة هنا بعد الفحص القادم.", "Sayfa bir sonraki denetimden sonra burada görünür."),
      lines: page
        ? [
            { title: page.title, detail: `${address(c, page.lang, page.path)}\n${page.description}`, status: { label: langName(c, page.lang), tone: "neutral" }, to: toPage(page.lang, page.path) },
            says(compared.oursSays.title, c.w("Title says it", "العنوان يذكر الكلمة", "Başlık söylüyor"), c.w("Not in the title", "غير موجودة في العنوان", "Başlıkta yok")),
            says(compared.oursSays.description, c.w("Description says it", "الوصف يذكر الكلمة", "Açıklama söylüyor"), c.w("Not in the description", "غير موجودة في الوصف", "Açıklamada yok")),
          ]
        : [],
    },
    {
      title: c.w("Competitors that say it", "منافسون يذكرونها", "Bunu söyleyen rakipler"),
      text: data.pages === undefined ? c.w("The competitor pages show here after the bot's next run.", "تظهر صفحات المنافسين هنا بعد التشغيل القادم.", "Rakip sayfaları botun bir sonraki çalışmasından sonra burada görünür.") : compared.theirs.length ? null : c.w("None of the competitor pages read says it.", "لا تذكرها أي من صفحات المنافسين التي قُرئت.", "Okunan rakip sayfalarının hiçbiri söylemiyor."),
      facts: compared.theirs.map((p) => ({ label: `${p.site}: ${p.title || c.w("(no title)", "(بدون عنوان)", "(başlık yok)")}${p.description ? `\n${p.description}` : ""}`, value: p.url, kind: "link" as const })),
    },
    compared.gap.length
      ? {
          title: c.w("Words they use that our page doesn't", "كلمات يستخدمونها وليست في صفحتنا", "Onların kullanıp sayfamızın kullanmadığı kelimeler"),
          table: {
            columns: [{ label: c.w("Word", "الكلمة", "Kelime") }, { label: c.w("Pages", "الصفحات", "Sayfa"), number: true }],
            rows: compared.gap.map((g) => ({ cells: [g.word, count(c, g.pages)] })),
          },
        }
      : null,
  ]);
}

export const keywords: AdminCollection = {
  id: "seo-keywords",
  icon: "sell",
  group: "seo",
  permission: "view",
  page: true,
  modern: true,
  label: (c) => c.w("Keywords", "الكلمات المفتاحية", "Anahtar kelimeler"),
  picks: async (c) => {
    const data = await keywordRun(c);
    const choices = data ? comparableKeywords(data) : [];
    return choices.length ? [{ name: "k", label: c.w("Keyword", "الكلمة", "Anahtar kelime"), options: choices.map((k) => ({ value: choiceId(k), label: `${k.keyword} (${langName(c, k.lang)}${c.lang === "ar" ? "، " : ", "}${word(c, SOURCES, k.source)})` })), value: choiceId(choices[0]!) }] : [];
  },
  detail: async (c) => {
    const title = c.w("Keywords", "الكلمات المفتاحية", "Anahtar kelimeler");
    const [data, gsc] = await Promise.all([keywordRun(c), gscSetting(c.store)]);
    const noPage = c.w("No page fits", "لا توجد صفحة مناسبة", "Uygun sayfa yok");
    const pageCell = (k: Pick<SeoKeywordMap, "path" | "lang">) => (k.path ? address(c, k.lang, k.path) : noPage);
    const phrase = c.w("Phrase", "العبارة", "İfade");
    const language = c.w("Language", "اللغة", "Dil");
    const gscRows = data?.gsc.slice(0, 150) ?? [];
    return {
      title,
      subtitle: data ? c.w(`Read ${dayTime(c, data.at)}`, `قُرئت ${dayTime(c, data.at)}`, `Okundu: ${dayTime(c, data.at)}`) : null,
      sections: only<Section>([
        data
          ? {
              title: null,
              tiles: [
                { label: c.w("Search Console rows", "نتائج Search Console", "Search Console satırları"), value: count(c, data.gsc.length) },
                { label: c.w("Competitor pages", "صفحات المنافسين", "Rakip sayfaları"), value: count(c, data.pagesRead), detail: c.w(`${data.pagesSkipped.length} skipped`, `لم تُقرأ ${data.pagesSkipped.length}`, `${data.pagesSkipped.length} atlandı`) },
                { label: c.w("Phrases", "العبارات", "İfadeler"), value: count(c, data.competitors.length) },
                { label: c.w("In the gap", "غير مستخدمة لدينا", "Bizde olmayan"), value: count(c, data.gap.length) },
              ],
            }
          : null,
        ...(data ? await usAndThem(c) : []),
        {
          title: c.w("Our searches (Search Console, last 28 days)", "ما يبحث عنه الناس (Search Console، آخر 28 يومًا)", "Aramalarımız (Search Console, son 28 gün)"),
          text: !gsc
            ? gscClient()
              ? c.w("Search Console isn't connected. Connect it in Settings to see the words people search for that show our pages.", "Search Console غير مربوط. اربطه من الإعدادات لترى الكلمات التي يبحث عنها الناس وتظهر فيها صفحاتنا.", "Search Console bağlı değil. İnsanların arayıp sayfalarımızı gördüğü kelimeler için Ayarlar'dan bağlayın.")
              : c.w("Search Console isn't set up on the server yet (Settings says what it needs).", "Search Console غير مُعدّ على الخادم بعد (توضح الإعدادات ما يحتاجه).", "Search Console sunucuda henüz kurulmadı (Ayarlar ne gerektiğini söyler).")
            : data?.gscError
              ? c.w(`Search Console didn't answer on the last run: ${data.gscError}`, `لم يرد Search Console في آخر تشغيل: ${botSaid(c, data.gscError)}`, `Search Console son çalışmada yanıt vermedi: ${botSaid(c, data.gscError)}`)
              : gscRows.length
                ? null
                : c.w("No queries yet.", "لا توجد عمليات بحث بعد.", "Henüz sorgu yok."),
          tone: !gsc ? undefined : data?.gscError ? "warn" : undefined,
          lines: gsc ? [] : [{ title: c.w("SEO settings", "إعدادات SEO", "SEO ayarları"), to: settingsPage }],
          table: gsc && gscRows.length
            ? {
                columns: [
                  { label: c.w("Search", "البحث", "Arama") },
                  { label: c.w("Page", "الصفحة", "Sayfa") },
                  { label: c.w("Clicks", "النقرات", "Tıklama"), number: true },
                  { label: c.w("Impressions", "مرات الظهور", "Gösterim"), number: true },
                  { label: c.w("CTR", "نسبة النقر", "Tıklama oranı"), number: true },
                  { label: c.w("Position", "الترتيب", "Sıra"), number: true },
                ],
                rows: gscRows.map((r) => ({ cells: [r.query, address(c, r.lang, r.path), count(c, r.clicks), count(c, r.impressions), `${place(c, r.ctr * 100)}%`, place(c, r.position)], to: toPage(r.lang, r.path) })),
              }
            : null,
        },
        ...(data
          ? [
              {
                title: c.w("The gap: competitors' words none of our pages targets", "كلمات المنافسين التي لا تستهدفها أي من صفحاتنا", "Boşluk: hiçbir sayfamızın hedeflemediği rakip kelimeleri"),
                text: data.gap.length
                  ? c.w("Ideas for you: the bot never writes one on its own. To use one, open the page and set it as its focus keyword.", "أفكار لك: لا يكتب البرنامج أيًا منها بنفسه. لاستخدام كلمة منها، افتح الصفحة وضعها ككلمة أساسية لها.", "Sizin için fikirler: bot hiçbirini kendiliğinden yazmaz. Birini kullanmak için sayfayı açıp odak anahtar kelimesi yapın.")
                  : c.w("No gap: our pages say every phrase the competitors lean on.", "لا ينقصنا شيء: تذكر صفحاتنا كل العبارات التي يعتمد عليها المنافسون.", "Boşluk yok: sayfalarımız rakiplerin dayandığı her ifadeyi söylüyor."),
                table: { columns: [{ label: phrase }, { label: language }, { label: c.w("Best page for it", "أنسب صفحة لها", "En uygun sayfa") }], rows: data.gap.slice(0, 100).map((g) => ({ cells: [g.keyword, langName(c, g.lang), pageCell(g)], to: g.path ? toPage(g.lang, g.path) : undefined })) },
              },
              {
                title: c.w("Competitors' phrases", "عبارات المنافسين", "Rakiplerin ifadeleri"),
                text: data.competitors.length ? null : c.w("No competitor pages were read on the last run.", "لم تُقرأ أي صفحة للمنافسين في آخر تشغيل.", "Son çalışmada rakip sayfası okunmadı."),
                table: {
                  columns: [{ label: phrase }, { label: language }, { label: c.w("Sites", "المواقع", "Site"), number: true }, { label: c.w("Weight", "الأهمية", "Ağırlık"), number: true }, { label: c.w("Seen on", "ظهرت في", "Görüldüğü yer") }],
                  rows: data.competitors.slice(0, 120).map((p) => ({ cells: [p.phrase, langName(c, p.lang), count(c, p.sites), count(c, p.weight), p.sources.map((s) => ltr(c, s)).join("\n")] })),
                },
              },
              {
                title: c.w("Every keyword and its page", "كل كلمة وصفحتها", "Her anahtar kelime ve sayfası"),
                text: data.mapped.length ? null : c.w("No keywords.", "لا توجد كلمات.", "Anahtar kelime yok."),
                table: {
                  columns: [{ label: c.w("Keyword", "الكلمة", "Anahtar kelime") }, { label: c.w("From", "المصدر", "Kaynak") }, { label: c.w("Page", "الصفحة", "Sayfa") }, { label: c.w("Targeted", "مستهدفة", "Hedefleniyor") }],
                  rows: data.mapped.slice(0, 200).map((m) => ({ cells: [m.keyword, word(c, SOURCES, m.source), pageCell(m), m.targeted ? c.w("Yes", "نعم", "Evet") : c.w("Not yet", "ليس بعد", "Henüz değil")], tone: m.targeted ? ("good" as const) : ("warn" as const), to: m.path ? toPage(m.lang, m.path) : undefined })),
                },
              },
              data.suggestions.length ? plain(c.w("Google suggestions", "اقتراحات Google", "Google önerileri"), data.suggestions.join(" · ")) : null,
              data.pagesSkipped.length ? { title: c.w(`Competitor pages skipped (${data.pagesSkipped.length})`, `صفحات منافسين لم تُقرأ (${data.pagesSkipped.length})`, `Atlanan rakip sayfaları (${data.pagesSkipped.length})`), lines: data.pagesSkipped.map((s) => ({ title: ltr(c, s.url), detail: botSaid(c, s.why) })) } : null,
            ]
          : [note(c.w("No keywords yet. The bot reads them on its next run (Run now on the Overview).", "لا توجد كلمات بعد. يقرؤها البرنامج في التشغيل القادم («تشغيل الآن» في النظرة العامة).", "Henüz anahtar kelime yok. Bot bir sonraki çalışmasında okur (Genel bakışta Şimdi çalıştır)."))]),
      ]),
    };
  },
};

const competitorOf = async (c: AdminContent, id: string) => {
  const name = textOfId(id);
  return (await seoBotSetting(c.store)).competitors.find((x) => x.name === name) ?? null;
};
const urlField = (c: AdminContent) => field.url("url", c.w("Address", "الرابط", "Adres"), { required: true, max: 300, hint: c.w("A public page, like https://www.example.com/features", "صفحة عامة، مثل https://www.example.com/features", "Herkese açık bir sayfa, https://www.example.com/features gibi") });

export const competitors: AdminCollection = {
  id: "seo-competitors",
  icon: "groups",
  group: "seo",
  permission: "view",
  change: "seo.manage",
  modern: true,
  label: (c) => c.w("Competitors", "المنافسون", "Rakipler"),
  addLabel: (c) => c.w("Add a competitor's page", "إضافة صفحة منافس", "Rakip sayfası ekle"),
  empty: (c) => c.w("No competitors. Add one, or start again from the compare pages' list.", "لا يوجد منافسون. أضف منافسًا، أو ابدأ من جديد من قائمة صفحات المقارنة.", "Rakip yok. Bir tane ekleyin ya da karşılaştırma sayfalarının listesinden yeniden başlayın."),
  head: async (c) => {
    const { pageBudget } = await seoBotSetting(c.store);
    return [
      note(
        c.w(
          `The bot reads each page's title, description and headings, at most ${pageBudget} pages a run, only where the site's robots.txt allows it, one request at a time with a pause between, as ${USER_AGENT}.`,
          `يقرأ البرنامج عنوان كل صفحة ووصفها وعناوينها الداخلية، بحد أقصى ${pageBudget} صفحة في كل تشغيل، وفقط إذا سمح ملف robots.txt في ذلك الموقع، طلبًا واحدًا كل مرة مع توقف بين الطلبات، ويعرّف نفسه بالاسم ${ltr(c, USER_AGENT)}.`,
          `Bot her sayfanın başlığını, açıklamasını ve alt başlıklarını okur; çalışma başına en fazla ${pageBudget} sayfa, yalnızca sitenin robots.txt dosyası izin veriyorsa, aralarında duraklayarak tek tek isteklerle ve ${USER_AGENT} adıyla.`,
        ),
      ),
    ];
  },
  tools: (c) => [
    {
      id: "reset",
      label: c.w("Start again from the compare pages' competitors", "البدء من جديد بمنافسي صفحات المقارنة", "Karşılaştırma sayfalarının rakiplerinden yeniden başla"),
      confirm: c.w("The list goes back to the competitors the compare pages name. Those you added are removed.", "تعود القائمة إلى المنافسين المذكورين في صفحات المقارنة، ويُحذف من أضفتهم.", "Liste karşılaştırma sayfalarının adını verdiği rakiplere döner. Eklediğiniz rakipler kaldırılır."),
    },
  ],
  list: async (c) => (await seoBotSetting(c.store)).competitors.map((x) => ({ id: idOfText(x.name), title: x.name, subtitle: x.urls.map((u) => u.replace(/^https?:\/\//, "")).join(", "), meta: [c.w(`${x.urls.length} ${x.urls.length === 1 ? "page" : "pages"}`, `الصفحات: ${x.urls.length}`, `${x.urls.length} sayfa`)] })),
  detail: async (c, id) => {
    const x = await competitorOf(c, id);
    if (!x) return null;
    return {
      title: x.name,
      canEdit: false,
      deleteText: c.w(`Remove ${x.name} and its pages from the list?`, `حذف ${x.name} وصفحاته من القائمة؟`, `${x.name} ve sayfaları listeden kaldırılsın mı?`),
      sections: [
        {
          title: c.w("Pages the bot reads", "الصفحات التي يقرؤها البرنامج", "Botun okuduğu sayfalar"),
          facts: x.urls.map((url, i) => ({ label: joined(c, [c.w(`Page ${i + 1}`, `الصفحة ${i + 1}`, `${i + 1}. sayfa`)]), value: url, kind: "link" as const })),
          actions: [
            { id: "add-page", label: c.w("Add a page", "إضافة صفحة", "Sayfa ekle"), fields: [urlField(c)] },
            { id: "remove-page", label: c.w("Remove a page", "حذف صفحة", "Sayfa kaldır"), tone: "danger", fields: [field.select("url", c.w("Page", "الصفحة", "Sayfa"), x.urls.map((url) => ({ value: url, label: url })), { required: true, hint: x.urls.length === 1 ? c.w("It is the only one: the competitor leaves the list with it.", "هي الصفحة الوحيدة: يُحذف المنافس من القائمة معها.", "Tek sayfa bu: rakip de onunla birlikte listeden çıkar.") : undefined })], values: { url: x.urls[0]! } },
          ],
        },
      ],
    };
  },
  form: async (c, id) =>
    id
      ? null
      : {
          fields: [
            field.text("name", c.w("Name", "الاسم", "Ad"), { required: true, max: 60, hint: c.w(`A name already listed gets the page added to it. Up to ${MAX_COMPETITORS} competitors, 6 pages each.`, `إذا كان الاسم موجودًا تُضاف الصفحة إليه. حتى ${MAX_COMPETITORS} منافسًا، ولكل منهم 6 صفحات.`, `Zaten listede olan bir ada sayfa eklenir. En fazla ${MAX_COMPETITORS} rakip, her biri için 6 sayfa.`) }),
            urlField(c),
          ],
          values: { name: "", url: "" },
        },
  save: { action: noted(addCompetitorAction, { competitor_invalid: "url", competitor_known: "url" }) },
  remove: { action: noted(removeCompetitorAction), data: (_c, id, form) => form.set("name", textOfId(id)) },
  acts: {
    reset: { action: noted(resetCompetitorsAction) },
    "add-page": { action: noted(addCompetitorAction, { competitor_invalid: "url", competitor_known: "url" }), data: (_c, id, _v, form) => form.set("name", textOfId(id)) },
    "remove-page": {
      action: noted(removeCompetitorAction),
      data: async (c, id, values, form) => {
        const x = await competitorOf(c, id);
        // Without a page the action removes the whole competitor: only one of its own pages goes here.
        form.set("name", x?.urls.includes(values.url ?? "") ? x.name : "");
      },
    },
  },
};
