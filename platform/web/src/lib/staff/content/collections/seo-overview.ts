import { pauseSeoBotAction, runSeoBotAction } from "@/app/actions/admin-seo";
import { pagesData, scoreTrend } from "@/app/admin/seo/data";
import { count, day, dayTime, fact, joined } from "../../../owner/content/build";
import type { Action, Chart, Line, Section, Tile, Tone } from "../../../owner/content/types";
import { FIXABLE } from "../../../seo-bot/audit";
import { gscClient } from "../../../seo-bot/gsc";
import { gscSetting, seoBotSetting } from "../../../seo-bot/settings";
import { rate } from "../../../seo-bot/speed";
import type { SeoIssueType, SeoRunListItem, SeoRunStage, SeoWeeklyReport } from "../../../seo-bot/types";
import { word, type Words } from "../build";
import type { AdminAct, AdminCollection, AdminContent } from "../types";
import { address, botFixes, botSaid, dayChart, FIELDS, fromTo, ISSUES, note, noted, only, pagesCount, plain, place, ratingTone, toPage } from "./seo-kit";

/** 326 Admin › SEO › Overview: the bot, the score over time, the week, the pages to look at and the last runs. */

const STAGES: Record<SeoRunStage, readonly [string, string, string]> = {
  audit: ["Checking pages", "فحص الصفحات", "Sayfalar denetleniyor"],
  keywords: ["Reading keywords", "قراءة الكلمات المفتاحية", "Anahtar kelimeler okunuyor"],
  apply: ["Changing texts", "تغيير النصوص", "Metinler değiştiriliyor"],
  links: ["Checking links", "فحص الروابط", "Bağlantılar denetleniyor"],
  speed: ["Checking speed", "فحص السرعة", "Hız denetleniyor"],
  rankings: ["Reading rankings", "قراءة الترتيب في البحث", "Sıralamalar okunuyor"],
  report: ["Weekly report", "التقرير الأسبوعي", "Haftalık rapor"],
  done: ["Finished", "انتهى", "Bitti"],
};
const STATUSES: Record<SeoRunListItem["status"], readonly [string, string, string]> = { running: ["Running", "يعمل الآن", "Çalışıyor"], done: ["Done", "اكتمل", "Tamamlandı"], failed: ["Failed", "فشل", "Başarısız"] };
const TRIGGERS: Words = { schedule: ["Schedule", "حسب الجدول", "Zamanlama"], manual: ["Run now", "تشغيل يدوي", "Elle başlatıldı"] };
const stageOf = (c: AdminContent, stage: SeoRunStage) => word(c, STAGES, stage);

export const runAct: AdminAct = { action: noted(runSeoBotAction) };
export const pauseActs: Record<"pause" | "resume", AdminAct> = {
  pause: { action: noted(pauseSeoBotAction), data: (_c, _id, _v, form) => form.set("paused", "1") },
  resume: { action: noted(pauseSeoBotAction), data: (_c, _id, _v, form) => form.set("paused", "0") },
};
export const pauseButton = (c: AdminContent, paused: boolean): Action =>
  paused ? { id: "resume", label: c.w("Resume the bot", "استئناف عمل البرنامج", "Botu sürdür"), tone: "primary" } : { id: "pause", label: c.w("Pause the bot", "إيقاف البرنامج مؤقتًا", "Botu duraklat") };

/** How a figure moved since the report before; null when it didn't. */
function change(c: AdminContent, before: number | null, after: number | null, better: "up" | "down" = "up"): Pick<Tile, "change" | "tone"> {
  if (before === null || after === null || before === after) return {};
  const up = after > before;
  return { change: `${up ? "↑" : "↓"} ${count(c, Math.abs(after - before))}`, tone: (better === "up") === up ? "good" : "bad" };
}

function week(c: AdminContent, report: SeoWeeklyReport | null): Section[] {
  const title = c.w("This week", "هذا الأسبوع", "Bu hafta");
  if (!report)
    return [
      plain(
        title,
        c.w(
          "The bot writes the week's report on its first run each week: what it changed, the score, new issues, keyword moves and the slowest pages.",
          "يكتب البرنامج تقرير الأسبوع في أول تشغيل من كل أسبوع: ما الذي غيّره، والتقييم، والمشكلات الجديدة، وحركة الكلمات في نتائج البحث، وأبطأ الصفحات.",
          "Bot haftanın raporunu her haftanın ilk çalışmasında yazar: neleri değiştirdiği, puan, yeni sorunlar, anahtar kelime hareketleri ve en yavaş sayfalar.",
        ),
      ),
    ];
  const d = report.data;
  const mails = report.emailedTo.length;
  const moves = [...d.keywords.winners.slice(0, 3), ...d.keywords.losers.slice(0, 2)];
  return [
    {
      title,
      text: joined(c, [
        c.w(`${day(c, d.from)} to ${day(c, d.to)}`, `من ${day(c, d.from)} إلى ${day(c, d.to)}`, `${day(c, d.from)} ile ${day(c, d.to)} arası`),
        mails ? c.w(`emailed to ${mails} ${mails === 1 ? "person" : "people"}`, `أُرسل بالبريد إلى ${mails === 1 ? "شخص واحد" : mails === 2 ? "شخصين" : `${mails} أشخاص`}`, `${mails} kişiye e-postayla gönderildi`) : null,
      ]),
      tiles: [
        { label: c.w("Health score", "تقييم الموقع", "Sağlık puanı"), value: d.score.after === null ? "-" : count(c, d.score.after), ...change(c, d.score.before, d.score.after) },
        { label: c.w("Changes", "التغييرات", "Değişiklikler"), value: count(c, d.changes.bot + d.changes.team), detail: c.w(`${d.changes.bot} bot · ${d.changes.team} team`, `البرنامج ${d.changes.bot} · الفريق ${d.changes.team}`, `${d.changes.bot} bot · ${d.changes.team} ekip`) },
        { label: c.w("Issues", "المشكلات", "Sorunlar"), value: count(c, d.issues.now), ...change(c, d.issues.before, d.issues.now, "down") },
        { label: c.w("Clicks", "النقرات", "Tıklamalar"), value: d.keywords.clicks === null ? "-" : count(c, d.keywords.clicks), ...change(c, d.keywords.clicksBefore, d.keywords.clicks) },
      ],
    },
    {
      title: c.w("Keywords that moved", "كلمات تغيّر ترتيبها", "Yeri değişen anahtar kelimeler"),
      text: !d.keywords.connected ? c.w("Search Console isn't connected.", "Search Console غير مربوط.", "Search Console bağlı değil.") : moves.length ? null : c.w("No big moves.", "لا توجد تغييرات كبيرة.", "Büyük bir hareket yok."),
      lines: d.keywords.connected
        ? moves.map((m) => ({
            title: m.query,
            detail: address(c, m.lang, m.path),
            amount: fromTo(c, place(c, m.before), place(c, m.after)),
            status: m.after < m.before ? { label: c.w("Up", "صعدت", "Yükseldi"), tone: "good" as const } : { label: c.w("Down", "هبطت", "Düştü"), tone: "bad" as const },
            to: { collection: "seo-search", item: searchId(m.lang, m.query) },
          }))
        : [],
    },
    {
      title: c.w("New issues", "مشكلات جديدة", "Yeni sorunlar"),
      text: d.issues.added.length
        ? null
        : d.issues.before === null
          ? c.w("The first report: next week's lists what's new since this one.", "هذا أول تقرير: تقرير الأسبوع القادم يعرض الجديد بعده.", "İlk rapor: gelecek haftaki, bundan sonra çıkan yenileri listeler.")
          : c.w(`None. ${d.issues.fixed} fixed.`, `لا يوجد. تم إصلاح ${d.issues.fixed}.`, `Yok. ${d.issues.fixed} düzeltildi.`),
      lines: d.issues.added.slice(0, 4).map((i) => ({ title: address(c, i.lang, i.path), detail: word(c, ISSUES, i.type), to: toPage(i.lang, i.path) })),
    },
    {
      title: c.w("Slowest on phones", "الأبطأ على الهواتف", "Telefonda en yavaş sayfalar"),
      text: d.slowest.length ? null : c.w("No speed checks yet.", "لا توجد فحوص سرعة بعد.", "Henüz hız denetimi yok."),
      lines: d.slowest.slice(0, 4).map((s) => ({ title: address(c, s.lang, s.path), amount: s.score === null ? "-" : count(c, s.score), status: scoreStatus(c, s.score), to: toPage(s.lang, s.path) })),
    },
    ...(d.changes.latest.length
      ? [{ title: c.w("What changed", "ما الذي تغيّر", "Neler değişti"), lines: d.changes.latest.map((x): Line => ({ title: address(c, x.lang, x.path), detail: `${word(c, FIELDS, x.field)}: ${botSaid(c, x.afterText)}`, to: toPage(x.lang, x.path) })) }]
      : []),
  ];
}

/** A search in a language, as `seo-search` names it. */
export const searchId = (lang: string, query: string): string => `${lang}.${Buffer.from(query, "utf8").toString("base64url")}`;

export function scoreStatus(c: AdminContent, score: number | null): Line["status"] {
  const rating = rate("score", score);
  const tone = ratingTone(rating);
  if (!rating || !tone) return null;
  return { label: rating === "good" ? c.w("Good", "جيدة", "İyi") : rating === "improve" ? c.w("Needs improvement", "تحتاج إلى تحسين", "İyileştirilmeli") : c.w("Poor", "ضعيفة", "Kötü"), tone };
}

/** What a run did, as its line in the list. */
function runLine(c: AdminContent, run: SeoRunListItem): Line {
  const s = run.summary;
  const p = s.progress;
  return {
    title: dayTime(c, run.startedAt)!,
    detail: [
      joined(c, [word(c, TRIGGERS, run.trigger), run.startedBy]),
      run.status === "running" ? joined(c, [stageOf(c, run.stage), p ? c.w(`${p.done} of ${p.total}`, `${p.done} من ${p.total}`, `${p.done} / ${p.total}`) : null]) : null,
      joined(c, [
        pagesCount(c, s.pages),
        s.paused ? c.w("paused", "متوقف مؤقتًا", "duraklatıldı") : c.w(`${s.changes} changes`, `التغييرات ${s.changes}`, `${s.changes} değişiklik`),
        s.brokenLinks !== undefined ? c.w(`${s.brokenLinks} broken links`, `الروابط المعطلة ${s.brokenLinks}`, `${s.brokenLinks} kırık bağlantı`) : null,
        s.speedChecked ? c.w(`${s.speedChecked} speed checks`, `فحوص السرعة ${s.speedChecked}`, `${s.speedChecked} hız denetimi`) : null,
      ]),
      ...s.notes.map((n) => botSaid(c, n)),
    ]
      .filter(Boolean)
      .join("\n"),
    amount: s.scoreBefore === null ? "-" : s.scoreAfter !== null && s.scoreAfter !== s.scoreBefore ? fromTo(c, count(c, s.scoreBefore), count(c, s.scoreAfter)) : count(c, s.scoreBefore),
    status: { label: word(c, STATUSES, run.status), tone: run.status === "done" ? "good" : run.status === "failed" ? "bad" : "info" },
  };
}

export const overview: AdminCollection = {
  id: "seo",
  icon: "travel_explore",
  group: "seo",
  permission: "view",
  change: "seo.manage",
  page: true,
  modern: true,
  label: (c) => c.w("SEO overview", "نظرة عامة على SEO", "SEO'ya genel bakış"),
  detail: async (c) => {
    const { store } = c;
    const [runs, { run: latest, rows }, setting, gsc, recent, reports] = await Promise.all([store.listSeoRuns(60), pagesData(store), seoBotSetting(store), gscSetting(store), store.listSeoChanges({ offset: 0, limit: 1 }), store.listSeoReports(1)]);
    const audit = latest?.audit ?? null;
    const current = runs[0]?.status === "running" ? runs[0] : null;
    const progress = current?.summary.progress ?? null;
    const links = runs.find((r) => r.summary.brokenLinks !== undefined)?.summary ?? null;
    const counts = audit ? (Object.entries(audit.counts) as [SeoIssueType, number][]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]) : [];
    const kinds: (Line & { n: number })[] = [
      ...counts.map(([type, n]) => ({ n, title: word(c, ISSUES, type), status: botFixes(c, type), to: { collection: "seo-audit", picks: { type } } })),
      ...(links?.brokenLinks ? [{ n: links.brokenLinks, title: c.w("Broken links", "الروابط المعطلة", "Kırık bağlantılar"), status: { label: c.w("For the team", "للفريق", "Ekip için"), tone: "bad" as const }, to: { collection: "seo-links" } }] : []),
      ...(links?.orphans ? [{ n: links.orphans, title: c.w("Pages few others link to", "صفحات تشير إليها صفحات قليلة", "Az sayfanın bağlantı verdiği sayfalar"), status: { label: c.w("For the team", "للفريق", "Ekip için"), tone: "neutral" as const }, to: { collection: "seo-links" } }] : []),
    ];
    const worst = rows
      .filter((r) => r.cost > 0)
      .sort((a, b) => b.cost - a.cost || b.priority - a.priority)
      .slice(0, 6);
    const trend = scoreTrend(runs);
    const scored = rows.filter((r) => r.mobile?.score !== null && r.mobile?.score !== undefined);
    const speed = scored.length ? Math.round(scored.reduce((n, r) => n + r.mobile!.score!, 0) / scored.length) : null;
    const gscState = gsc ? (gsc.property ? c.w("connected", "مربوط", "bağlı") : c.w("connected, no property", "مربوط بدون موقعنا", "bağlı, mülk yok")) : gscClient() ? c.w("not connected", "غير مربوط", "bağlı değil") : c.w("not set up", "غير مُعدّ", "kurulmadı");
    const healthTone: Tone | undefined = audit ? (audit.score >= 85 ? "good" : audit.score >= 60 ? "warn" : "bad") : undefined;
    const bars: Chart = { kind: "bars", labels: kinds.map((k) => k.title), series: [{ name: c.w("Issues", "المشكلات", "Sorunlar"), values: kinds.map((k) => k.n) }] };
    return {
      title: "SEO",
      subtitle: c.w(
        "The public website's titles and descriptions in English, Arabic and Turkish.",
        "عناوين صفحات الموقع وأوصافها بالإنجليزية والعربية والتركية.",
        "Herkese açık sitenin İngilizce, Arapça ve Türkçe başlıkları ve açıklamaları.",
      ),
      status: setting.paused ? { label: c.w("Paused: it checks, and changes nothing", "متوقف مؤقتًا: يفحص ولا يغيّر شيئًا", "Duraklatıldı: denetler, hiçbir şeyi değiştirmez"), tone: "warn" } : { label: c.w("Working: fixes by itself", "يعمل: يصلح المشكلات بنفسه", "Çalışıyor: kendi kendine düzeltir"), tone: "good" },
      actions: [{ id: "run", label: c.w("Run now", "تشغيل الآن", "Şimdi çalıştır"), tone: "primary" }, pauseButton(c, setting.paused)],
      sections: only<Section>([
        plain(
          null,
          c.w(
            "The SEO bot checks every page of the sitemap each day, fixes what its rules can, brings in the words people search for and competitors use, and logs every change with an undo. It never touches the dashboard, sign-in or payment pages.",
            "يفحص برنامج SEO كل صفحات خريطة الموقع يوميًا، ويصلح ما تسمح به قواعده، ويضيف الكلمات التي يبحث عنها الناس ويستخدمها المنافسون، ويسجل كل تغيير مع إمكانية التراجع عنه. ولا يغيّر لوحة التحكم أو صفحات الدخول أو الدفع أبدًا.",
            "SEO botu site haritasındaki her sayfayı her gün denetler, kurallarının yettiğini düzeltir, insanların aradığı ve rakiplerin kullandığı kelimeleri ekler ve her değişikliği geri alma seçeneğiyle kaydeder. Panele, giriş ve ödeme sayfalarına asla dokunmaz.",
          ),
        ),
        current && {
          title: c.w("A run is going on", "البرنامج يعمل الآن", "Bir çalışma sürüyor"),
          facts: [
            fact(c.w("Now", "الآن", "Şu an"), stageOf(c, current.stage)),
            fact(c.w("Started", "بدأ", "Başladı"), joined(c, [dayTime(c, current.startedAt), word(c, TRIGGERS, current.trigger)])),
            progress && fact(progress.stage === "links" ? c.w("Pages read for links", "صفحات قُرئت روابطها", "Bağlantıları okunan sayfalar") : c.w("Pages checked", "صفحات فُحصت", "Denetlenen sayfalar"), c.w(`${progress.done} of ${progress.total}`, `${progress.done} من ${progress.total}`, `${progress.done} / ${progress.total}`)),
          ],
          text: progress ? null : c.w("It goes on in steps: on the schedule, or with Run now.", "يكمل على خطوات: حسب الجدول أو عند الضغط على «تشغيل الآن».", "Adım adım sürer: zamanlamayla ya da Şimdi çalıştır ile."),
        },
        {
          title: null,
          tiles: [
            { label: c.w("Health score", "تقييم الموقع", "Sağlık puanı"), value: audit ? count(c, audit.score) : "-", detail: audit ? c.w("out of 100", "من 100", "100 üzerinden") : c.w("No audit yet", "لا يوجد فحص بعد", "Henüz denetim yok"), tone: healthTone, to: { collection: "seo-audit" } },
            { label: c.w("Pages", "الصفحات", "Sayfalar"), value: audit ? count(c, audit.pages) : "-", detail: c.w("Each in English, Arabic and Turkish", "كل صفحة بالإنجليزية والعربية والتركية", "Her biri İngilizce, Arapça ve Türkçe"), to: { collection: "seo-pages" } },
            {
              label: c.w("Issues", "المشكلات", "Sorunlar"),
              value: audit ? count(c, audit.issues.length) : "-",
              detail: audit ? ((n) => c.w(`${n} the bot can fix`, `${n} يستطيع البرنامج إصلاحها`, `${n} tanesini bot düzeltebilir`))(audit.issues.filter((i) => FIXABLE.has(i.type)).length) : null,
              to: { collection: "seo-audit" },
            },
            {
              label: c.w("Broken links", "الروابط المعطلة", "Kırık bağlantılar"),
              value: links ? count(c, links.brokenLinks ?? 0) : "-",
              detail: links ? c.w("From the last link check", "من آخر فحص للروابط", "Son bağlantı denetiminden") : c.w("After the first link check", "بعد أول فحص للروابط", "İlk bağlantı denetiminden sonra"),
              tone: links ? (links.brokenLinks ? "bad" : "good") : undefined,
              to: { collection: "seo-links" },
            },
            { label: c.w("Speed on phones", "السرعة على الهواتف", "Telefonda hız"), value: speed === null ? "-" : count(c, speed), detail: scored.length ? c.w(`Average of ${scored.length} pages`, `متوسط ${pagesCount(c, scored.length)}`, `${scored.length} sayfanın ortalaması`) : c.w("After the first checks", "بعد أول الفحوص", "İlk denetimlerden sonra"), to: { collection: "seo-speed" } },
            { label: c.w("Changes", "التغييرات", "Değişiklikler"), value: count(c, recent.total), detail: c.w(`Each with an undo · Search Console: ${gscState}`, `يمكن التراجع عن كل منها · Search Console: ${gscState}`, `Her biri geri alınabilir · Search Console: ${gscState}`), to: { collection: "seo-changes" } },
          ],
        },
        gsc?.lastError ? note(`Search Console: ${botSaid(c, gsc.lastError)}`, "warn") : null,
        ...week(c, reports[0] ?? null),
        {
          title: c.w("Health score over time", "تقييم الموقع مع الوقت", "Zaman içinde sağlık puanı"),
          text: trend.days.length > 1 ? c.w("After each day's last run, out of 100.", "بعد آخر تشغيل في كل يوم، من 100.", "Her günün son çalışmasından sonra, 100 üzerinden.") : c.w("The trend shows after a second day of runs.", "يظهر الرسم بعد يوم ثانٍ من التشغيل.", "Eğilim, ikinci çalışma gününden sonra görünür."),
          chart: trend.days.length > 1 ? dayChart(c, c.w("Health score", "تقييم الموقع", "Sağlık puanı"), trend.days, trend.values, (n) => count(c, n)) : null,
        },
        {
          title: c.w("Issues by kind", "المشكلات حسب النوع", "Türüne göre sorunlar"),
          text: kinds.length
            ? c.w("The bot fixes some of these. The others are for the team.", "يصلح البرنامج بعضها، والباقي على الفريق.", "Bunların bazılarını bot düzeltir. Diğerleri ekip içindir.")
            : audit
              ? c.w("No issues on the last audit.", "لا توجد مشكلات في آخر فحص.", "Son denetimde sorun yok.")
              : c.w("Press Run now, or wait for the bot's daily run.", "اضغط «تشغيل الآن» أو انتظر التشغيل اليومي.", "Şimdi çalıştır'a basın ya da botun günlük çalışmasını bekleyin."),
          chart: kinds.length ? bars : null,
          lines: kinds.map(({ n, ...line }) => ({ ...line, amount: count(c, n) })),
        },
        worst.length
          ? {
              title: c.w("Pages to look at", "صفحات تحتاج إلى مراجعة", "Bakılması gereken sayfalar"),
              text: c.w("The issues that cost the score most.", "المشكلات الأكثر تأثيرًا في التقييم.", "Puanı en çok düşüren sorunlar."),
              lines: [
                ...worst.map((r): Line => ({ title: address(c, r.lang, r.path), detail: joined(c, r.issues.map((i) => word(c, ISSUES, i.type))), amount: `−${count(c, r.cost)}`, to: toPage(r.lang, r.path) })),
                { title: c.w("All pages with issues", "كل الصفحات التي بها مشكلات", "Sorunlu tüm sayfalar"), to: { collection: "seo-pages", picks: { issues: "any" } } },
              ],
            }
          : null,
        { title: c.w("Last runs", "آخر مرات التشغيل", "Son çalışmalar"), text: runs.length ? null : c.w("The bot hasn't run yet.", "لم يعمل البرنامج بعد.", "Bot henüz çalışmadı."), lines: runs.slice(0, 8).map((run) => runLine(c, run)) },
      ]),
    };
  },
  acts: { run: runAct, ...pauseActs },
};
