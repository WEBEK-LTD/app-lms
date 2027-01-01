import { dashboardMessages } from "@/i18n/dashboard";
import { appsReport, appsTables, readApps, type AppsRow, type OutcomeRow } from "../../../admin/business/apps";
import { shareText } from "../../../admin/business/common";
import { count } from "../../../owner/content/build";
import type { Section } from "../../../owner/content/types";
import { PUBLISHING_STATUS_LABEL, PUBLISHING_STATUSES } from "../../../publishing/steps";
import { percent, type Period } from "../../../site-analytics/period";
import type { AdminContent } from "../types";
import { analyticsPage, arabic, chart, named, once, overTime, rank, rhythm, row, slotNames, table, tiles, words } from "./analytics-kit";
import { linksOf } from "./home-links";

/** 326 Admin › Analytics › Apps: the apps clients have, their builds, and where they stand in the stores. */

const read = (c: AdminContent, period: Period) => once(c, "apps", () => readApps({ store: c.store, period, now: c.now }).then((facts) => appsReport(facts, period, c.now)));
const minutes = (c: AdminContent, n: number | null) => (n === null ? "–" : c.w(n === 1 ? "1 minute" : `${count(c, n)} minutes`, arabic(n, "دقيقة واحدة", "دقيقتان", "دقائق", "دقيقة"), `${count(c, n)} dakika`));

/** A Studio template's name, from its English one. */
function templateName(c: AdminContent, english: string): string {
  const names = once(c, "templates", () => {
    const [from, to] = [dashboardMessages("en").studio, dashboardMessages(c.lang).studio] as Record<string, unknown>[];
    return new Map(Object.entries(from!).flatMap(([key, text]) => (key.startsWith("tpl_") && typeof text === "string" && typeof to![key] === "string" ? [[text, to![key] as string]] : [])));
  });
  return names.get(english) ?? named(c, english);
}

export const apps = analyticsPage({
  id: "analytics-apps",
  csv: { title: "Apps", tables: async (c, period) => appsTables(await read(c, period), PUBLISHING_STATUS_LABEL) },
  build: async (c, period, f) => {
    const r = await read(c, period);
    const b = r.builds;
    const w = words(c);
    const n = (value: number) => count(c, value);
    const running = r.states.find((s) => s.key === "active")!.count;
    const byDay = r.slots.by === "day";
    const noApps = c.w("There are no apps yet.", "لا توجد تطبيقات بعد.", "Henüz uygulama yok.");
    const noBuilds = c.w("Nothing was built in these days.", "لم تُبنَ أي نسخة في هذه الأيام.", "Bu günlerde hiçbir şey derlenmedi.");
    const noneFailed = c.w("No build failed in these days.", "لم تفشل أي نسخة في هذه الأيام.", "Bu günlerde başarısız derleme yok.");
    const unit = c.w("Builds", "النسخ", "Derleme");
    const [worked, failed] = [c.w("Worked", "نجحت", "Başarılı"), c.w("Failed", "فشلت", "Başarısız")];
    const fresh = c.w("New apps", "تطبيقات جديدة", "Yeni uygulama");
    const publishing = (await linksOf(c, ["/admin/publishing"]))("/admin/publishing");
    const groups = (title: string, first: string, rows: AppsRow[], name: (english: string) => string = (x) => named(c, x), text?: string) =>
      rank(c, { title, text, first, unit: w.apps, columns: [c.w("New", "جديدة", "Yeni"), c.w("Plan running", "باقتها تعمل", "Planı çalışan")], empty: noApps, rows: rows.map((x) => ({ name: name(x.name), value: x.apps, cells: [n(x.added), n(x.running)] })) });
    const outcomes = (title: string, first: string, rows: OutcomeRow[], text: string): Section => ({ title, text: rows.length ? text : `${text}\n${noBuilds}`, table: table([first, worked, failed, c.w("Worked, share", "نسبة النجاح", "Başarı payı")], rows.map((x) => row([named(c, x.name), n(x.done), n(x.failed), shareText(x.rate)]))) });
    const names = slotNames(c, r.slots);
    const buildsTitle = byDay ? c.w("Builds by day", "النسخ حسب اليوم", "Güne göre derlemeler") : c.w("Builds by month", "النسخ حسب الشهر", "Aya göre derlemeler");
    const asked = c.w("By the day each was asked for.", "حسب يوم طلب كل نسخة.", "Her birinin istendiği güne göre.");
    return {
      text: c.w("The apps clients have made, how their builds go, and where they stand in the stores. Demo apps are left out.", "التطبيقات التي صنعها العملاء، وكيف تسير نسخها، وأين وصلت في المتاجر. لا تدخل التطبيقات التجريبية.", "Müşterilerin yaptığı uygulamalar, derlemelerinin nasıl gittiği ve mağazalardaki durumları. Demo uygulamalar dahil değildir."),
      sections: [
        tiles(c, null, period, [
          { label: fresh, value: n(r.added), now: r.added, before: r.addedBefore },
          { label: c.w("Apps now", "التطبيقات الآن", "Şu andaki uygulama"), value: n(r.total), hint: c.w(`${n(running)} with a plan running`, `باقاتها تعمل: ${n(running)}`, `Planı çalışan: ${n(running)}`) },
          { label: unit, value: n(b.total), now: b.total, before: r.buildsBefore.total, hint: c.w(`Of ${n(b.apps)} ${b.apps === 1 ? "app" : "apps"}`, `عدد تطبيقاتها: ${n(b.apps)}`, `${n(b.apps)} uygulamanın`) },
          { label: c.w("Builds that worked", "نسخ نجحت", "Başarılı derleme"), value: shareText(b.rate), hint: c.w(`${n(b.worked)} worked, ${n(b.failed)} failed. Before: ${shareText(r.buildsBefore.rate)}`, `نجحت ${n(b.worked)} وفشلت ${n(b.failed)}. من قبل: ${shareText(r.buildsBefore.rate)}`, `${n(b.worked)} başarılı, ${n(b.failed)} başarısız. Önce: ${shareText(r.buildsBefore.rate)}`) },
          { label: c.w("Time to build", "مدة البناء", "Derleme süresi"), value: minutes(c, b.minutes), hint: c.w(`The middle one of those that worked. Before: ${minutes(c, r.buildsBefore.minutes)}`, `الوسيط بين النسخ الناجحة. من قبل: ${minutes(c, r.buildsBefore.minutes)}`, `Başarılıların ortadaki değeri. Önce: ${minutes(c, r.buildsBefore.minutes)}`) },
          { label: c.w("Wait for a machine", "انتظار جهاز البناء", "Makine bekleme"), value: minutes(c, b.waited), hint: c.w(`The middle one. Before: ${minutes(c, r.buildsBefore.waited)}`, `الوسيط. من قبل: ${minutes(c, r.buildsBefore.waited)}`, `Ortadaki değer. Önce: ${minutes(c, r.buildsBefore.waited)}`) },
          { label: c.w("Live in a store", "منشورة في متجر", "Mağazada yayında"), value: n(r.live.now), hint: c.w("Apps our team publishes, now", "التطبيقات التي ينشرها فريقنا الآن", "Ekibimizin yayınladığı uygulamalar, şu anda") },
          { label: c.w("Went live", "نُشرت", "Yayına çıkan"), value: n(r.live.since), now: r.live.since, before: r.live.before, hint: c.w("Apps in a store for the first time", "تطبيقات وصلت إلى متجر لأول مرة", "İlk kez mağazaya çıkan uygulamalar") },
        ]),
        overTime(c, f, { key: "by-day", title: byDay ? c.w("New apps by day", "التطبيقات الجديدة حسب اليوم", "Güne göre yeni uygulamalar") : c.w("New apps by month", "التطبيقات الجديدة حسب الشهر", "Aya göre yeni uygulamalar"), text: c.w("By the day each app was made. A deleted app isn't counted.", "حسب يوم إنشاء كل تطبيق. لا يُحسب التطبيق المحذوف.", "Her uygulamanın yapıldığı güne göre. Silinen uygulama sayılmaz."), unit: fresh, slots: r.slots, now: r.bySlot, before: r.bySlotBefore, empty: c.w("No app was made in these days or the ones before.", "لم يُنشأ أي تطبيق في هذه الأيام أو ما قبلها.", "Bu günlerde veya öncekilerde uygulama yapılmadı.") }),
        groups(c.w("Kinds", "الأنواع", "Türler"), c.w("Kind", "النوع", "Tür"), r.byKind),
        groups(c.w("What they run on", "على ماذا تعمل", "Neyle çalışıyorlar"), c.w("Website", "الموقع", "Web sitesi"), r.byWebsite, undefined, c.w("The website or platform the app reads from, or the content written in the dashboard.", "الموقع أو المنصة التي يقرأ منها التطبيق، أو المحتوى المكتوب في لوحة التحكم.", "Uygulamanın okuduğu web sitesi veya platform ya da panelde yazılan içerik.")),
        groups(c.w("Where they are made", "أين تُصنع", "Nerede yapılıyorlar"), c.w("Editor", "المحرر", "Düzenleyici"), r.bySection),
        rank(c, { title: c.w("Where their plan stands", "حالة باقاتها", "Planlarının durumu"), first: c.w("State", "الحالة", "Durum"), unit: w.apps, empty: noApps, rows: r.total ? r.states.map((s) => ({ name: named(c, s.name), value: s.count })) : [] }),
        groups(c.w("Templates", "القوالب", "Şablonlar"), c.w("Template", "القالب", "Şablon"), r.byTemplate, (x) => templateName(c, x), c.w("The template an app started from. An app without one counts under the look it uses.", "القالب الذي بدأ منه التطبيق. التطبيق بدون قالب يُحسب ضمن الشكل الذي يستخدمه.", "Uygulamanın başladığı şablon. Şablonu olmayan, kullandığı görünümde sayılır.")),
        b.total
          ? {
              title: buildsTitle,
              text: [asked, b.open > 0 && c.w(`${n(b.open)} more ${b.open === 1 ? "isn't" : "aren't"} finished: waiting for a machine, or being built.`, `نسخ لم تنتهِ بعد: ${n(b.open)}، تنتظر جهازًا أو يجري بناؤها.`, `Bitmemiş ${n(b.open)} derleme daha var: makine bekliyor veya derleniyor.`)].filter(Boolean).join("\n"),
              chart: chart("columns", names, [[worked, r.worked], [failed, r.failed]]),
              facts: [f.add("builds", buildsTitle, table([byDay ? w.day : w.month, worked, failed], [...names.map((name, i) => row([name, n(r.worked[i]!), n(r.failed[i]!)])), row([w.total, n(b.worked), n(b.failed)], { tone: "info" })]))],
            }
          : { title: buildsTitle, text: `${asked}\n${noBuilds}` },
        ...rhythm(c, f, { hourTitle: c.w("The hour builds are asked for", "الساعة التي تُطلب فيها النسخ", "Derlemelerin istendiği saat"), weekdayTitle: c.w("The weekday builds are asked for", "اليوم الذي تُطلب فيه النسخ", "Derlemelerin istendiği gün"), unit, hours: r.hours, weekdays: r.weekdays, empty: noBuilds }),
        outcomes(c.w("Each stage", "كل مرحلة", "Her aşama"), c.w("Stage", "المرحلة", "Aşama"), r.stages, c.w("A build makes the Android and iPhone apps, then sends them to the stores it is set to. A stage counts when it ended.", "تبني كل نسخة تطبيقي Android وiPhone ثم ترسلهما إلى المتاجر المحددة. تُحسب المرحلة عند انتهائها.", "Derleme Android ve iPhone uygulamalarını yapar, sonra ayarlı mağazalara gönderir. Aşama bittiğinde sayılır.")),
        rank(c, { title: c.w("Where failed builds stopped", "أين توقفت النسخ الفاشلة", "Başarısız derlemeler nerede durdu"), text: c.w("The first stage that failed.", "أول مرحلة فشلت.", "Başarısız olan ilk aşama."), first: c.w("Stage", "المرحلة", "Aşama"), unit, empty: noneFailed, rows: r.failedAt.map((x) => ({ name: named(c, x.name), value: x.count })) }),
        rank(c, { title: c.w("Why they failed", "لماذا فشلت", "Neden başarısız oldular"), text: c.w("What the build's own check found.", "ما وجده فحص النسخة نفسها.", "Derlemenin kendi kontrolünün bulduğu."), first: c.w("Cause", "السبب", "Neden"), unit, empty: noneFailed, rows: r.causes.map((x) => ({ name: named(c, x.name), value: x.count })) }),
        rank(c, { title: c.w("Apps whose builds failed most", "التطبيقات الأكثر فشلًا في البناء", "Derlemeleri en çok başarısız olan uygulamalar"), first: c.w("App", "التطبيق", "Uygulama"), unit: failed, columns: [unit], empty: noneFailed, rows: r.failing.map((x) => ({ name: named(c, x.name), value: x.failed, cells: [n(x.builds)], to: { collection: "clients", item: x.clientId } })) }),
        outcomes(c.w("What started them", "ما الذي بدأها", "Onları ne başlattı"), c.w("Started by", "بدأت بسبب", "Başlatan"), r.startedBy, c.w("Whether the client, our team or a saved change asked for a build isn't kept, so those are one line.", "لا نحفظ إن كان العميل أو فريقنا أو تعديل محفوظ هو من طلب النسخة، لذلك تظهر في سطر واحد.", "Derlemeyi müşterinin mi, ekibimizin mi yoksa kaydedilen bir değişikliğin mi istediği saklanmaz; bu yüzden tek satırdadır.")),
        outcomes(c.w("Which app was built", "أي تطبيق بُني", "Hangi uygulama derlendi"), c.w("App", "التطبيق", "Uygulama"), r.variants, c.w("Some apps have a second one, for their couriers, vendors or staff.", "لبعض التطبيقات تطبيق ثانٍ للمناديب أو البائعين أو الموظفين.", "Bazı uygulamaların kuryeleri, satıcıları veya personeli için ikinci bir uygulaması vardır.")),
        {
          title: c.w("In the stores, now", "في المتاجر الآن", "Şu anda mağazalarda"),
          text: c.w("Only the apps our team publishes: where each stands in each store. A client who publishes on their own doesn't tell us when their app is accepted.", "فقط التطبيقات التي ينشرها فريقنا: حالة كل منها في كل متجر. العميل الذي ينشر بنفسه لا يخبرنا عند قبول تطبيقه.", "Yalnızca ekibimizin yayınladıkları: her birinin her mağazadaki durumu. Kendi yayınlayan müşteri, uygulaması kabul edilince bize söylemez.") + (r.stores.length ? "" : `\n${c.w("Our team isn't publishing any app yet.", "لا ينشر فريقنا أي تطبيق بعد.", "Ekibimiz henüz uygulama yayınlamıyor.")}`),
          facts: [publishing && { label: c.w("More", "المزيد", "Daha fazlası"), value: c.w("Open Publishing", "فتح النشر", "Yayınlamayı aç"), to: publishing }],
          table: table([c.w("Store", "المتجر", "Mağaza"), ...PUBLISHING_STATUSES.map((s) => named(c, PUBLISHING_STATUS_LABEL[s]))], r.stores.map((s) => row([s.name, ...PUBLISHING_STATUSES.map((k) => n(s.counts[k]))]))),
        },
        {
          title: c.w("Who publishes", "من ينشر", "Kim yayınlıyor"),
          text: c.w("Sent: a build of these days put the app in a store's console, for review or for testing.", "«أُرسلت»: نسخة من هذه الأيام وصلت إلى لوحة المتجر للمراجعة أو للتجربة.", "Gönderilen: bu günlerin bir derlemesi uygulamayı inceleme veya test için mağaza konsoluna koydu.") + (r.total ? "" : `\n${noApps}`),
          table: table([c.w("Who", "من", "Kim"), w.apps, w.share, c.w("Sent in these days", "أُرسلت في هذه الأيام", "Bu günlerde gönderilen")], r.total ? r.publishers.map((p) => row([named(c, p.name), n(p.apps), percent(p.apps, r.total), n(p.sent)])) : []),
        },
      ],
    };
  },
});
