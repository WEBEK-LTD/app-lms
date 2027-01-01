import { lastPlanPayments, renewalDays, sumCents } from "../../../admin/command-centre";
import { waitingIn } from "../../../admin/menu-counts";
import { appsByState, appsByType, appsByWebsite, buildsByDay, buildStats, changePercent, clientsByState, hostedUsage, mainCurrency, revenue, revenueWindowStart, signUpsByWeek, signUpsSince, withoutDemo } from "../../../admin/overview";
import type { CatalogCurrency, WatchedJob } from "../../../data/types";
import { demoClientId } from "../../../demo/apps";
import { ACCOUNT_STATE_LABEL } from "../../../license/status";
import { relativeTime } from "../../../live-activity/time";
import { count, joined } from "../../../owner/content/build";
import type { Detail, Fact, Section, Tile, Tone } from "../../../owner/content/types";
import { APP_TYPE_SWITCHES, switchGroups } from "../../../switches";
import { jobStates } from "../../../watch/runs";
import { money } from "../build";
import type { AdminCollection, AdminContent } from "../types";
import { chart, dayName, list, monthName, named, row, sum, table, weekdayName } from "./analytics-kit";
import { auditId } from "./home-audit";
import { auditAction } from "./home-audit-words";
import { linksOf } from "./home-links";
import { alertTitle, homeName, jobName } from "./home-words";

/** 326 Admin › Overview: what waits, the business's numbers with their trends, the platform's health and the latest changes. */

const DAY_MS = 86_400_000;
const WATCHED: WatchedJob[] = ["daily", "frequent", "webhooks", "pipeline", "seo"];

/** The pages its numbers open. */
const AT = {
  clients: "/admin/clients",
  builds: "/admin/builds",
  payments: "/admin/payments",
  watching: "/admin/watching",
  audit: "/admin/audit",
  active: "/admin/clients?filter=active",
  pending: "/admin/clients?filter=pending",
  expired: "/admin/clients?filter=expired",
  failed: "/admin/builds?status=failed",
  queued: "/admin/builds?status=queued",
  building: "/admin/builds?status=building",
  ready: "/admin/builds?status=ready",
  publishing: "/admin/publishing",
  files: "/admin/file-requests",
  calls: "/admin/calls",
  contracts: "/admin/contracts",
  addons: "/admin/addons",
  market: "/admin/market",
  designers: "/admin/market/designers",
  payouts: "/admin/market/payouts",
  checks: "/admin/market/payouts/checks",
  deletions: "/admin/account-deletion",
  deleted: "/admin/deleted-apps",
} as const;

function greeting(c: AdminContent): string {
  // The team works in Turkey and Egypt: about UTC+3.
  const hour = (c.now.getUTCHours() + 3) % 24;
  return hour >= 5 && hour < 12 ? c.w("Good morning", "صباح الخير", "Günaydın") : hour >= 12 && hour < 18 ? c.w("Good afternoon", "مساء الخير", "İyi günler") : c.w("Good evening", "مساء الخير", "İyi akşamlar");
}

function moved(c: AdminContent, now: number, before: number, against: string): Pick<Tile, "change" | "tone"> {
  const diff = changePercent(now, before);
  if (diff === null) return { change: c.w("Nothing earlier to compare with yet", "لا يوجد ما نقارن به من قبل", "Karşılaştırılacak önceki veri yok"), tone: "neutral" };
  return { change: `${diff > 0 ? "+" : ""}${diff}% ${against}`, tone: diff > 0 ? "good" : diff < 0 ? "bad" : "neutral" };
}

async function detail(c: AdminContent): Promise<Detail> {
  const { store, now } = c;
  const n = (value: number) => count(c, value);
  // 13 months of plan payments: a year's plan due in the next 14 days was paid about 12 months ago.
  const paidSince = new Date(revenueWindowStart(now).getTime() - 45 * DAY_MS);
  const [waiting, allRows, allApps, builds, payments, orders, usersByApp, demoId, log, alerts, lastRuns] = await Promise.all([
    waitingIn(store),
    store.listClients({ filter: "all", now }),
    store.listApps(),
    store.listBuildsSince(new Date(now.getTime() - 14 * DAY_MS)),
    store.listPaidPlanPaymentsSince(paidSince),
    store.listMarketplaceOrdersSince(revenueWindowStart(now)),
    store.countHostedUsersByApp(),
    demoClientId(store),
    store.listAuditEntries({ offset: 0, limit: 8 }),
    store.listTeamAlerts({ open: true, limit: 5 }),
    store.lastGoodJobRuns(),
  ]);
  const links = await linksOf(c, [...Object.values(AT), ...alerts.flatMap((a) => (a.link ? [a.link] : []))]);
  const to = (page: keyof typeof AT) => links(AT[page]);
  const open = (page: keyof typeof AT, label: string): Fact | null => { const there = to(page); return there ? { label: c.w("More", "المزيد", "Daha fazlası"), value: label, to: there } : null; };

  // 16 The demo apps aren't clients' apps.
  const { rows, apps } = withoutDemo(allRows, allApps, demoId);
  const states = clientsByState(rows, now);
  const appStates = appsByState(rows, now);
  const year = revenue(payments, orders, now);
  const main = mainCurrency(year);
  const week = buildStats(builds, now, 7);
  const weekBefore = buildStats(builds, new Date(now.getTime() - 7 * DAY_MS), 7);
  const buildDays = buildsByDay(builds, now, 14);
  const weekly = signUpsByWeek(rows, now, 12);
  const new30 = signUpsSince(rows, now, 30);
  const newBefore = signUpsSince(rows, new Date(now.getTime() - 30 * DAY_MS), 30);
  const hosted = hostedUsage(apps, usersByApp);
  const typeNames = new Map(APP_TYPE_SWITCHES.map((t) => [t.id, t.label]));
  const websiteNames = new Map(switchGroups().find((g) => g.kind === "website")!.items.map((i) => [i.id, i.label]));
  websiteNames.set("hosted", "Hosted API, nothing connected");
  const studio = apps.filter((a) => a.section === "studio").length;
  const both = (amounts: { plans: number; commission: number } | undefined) => (amounts?.plans ?? 0) + (amounts?.commission ?? 0);
  const inMonth = (i: number) => (main ? both(year.months[i]?.byCurrency[main]) : 0);
  const renewals = renewalDays(rows, now, lastPlanPayments(payments));
  const busy = renewals.filter((d) => d.names.length);
  const jobs = jobStates(lastRuns, now, WATCHED);
  const moneyIn = (cents: Record<string, number>) => list(c, Object.entries(cents).map(([currency, v]) => sum(c, v, currency)));
  const firstName = (c.staff.user.name || "").split(/\s+/)[0];
  const accounts = `${c.w("Accounts", "الحسابات", "Hesap")}: ${n(rows.length)}`;
  const noMoney = c.w("No plan payments or commission in the last 12 months.", "لا توجد مدفوعات باقات أو عمولات خلال آخر 12 شهرًا.", "Son 12 ayda plan ödemesi veya komisyon yok.");
  const clientsWord = c.w("Clients", "العملاء", "Müşteriler");
  const queue = c.w("Build queue", "قائمة النسخ", "Derleme kuyruğu");
  const [ready, failed] = [c.w("Ready", "جاهزة", "Hazır"), c.w("Failed", "فشلت", "Başarısız")];
  const day = (date: Date) => date.toISOString().slice(0, 10);
  const weekday = (date: Date) => weekdayName(c, (date.getUTCDay() + 6) % 7, true);

  const waits: [string, number, keyof typeof AT][] = [
    [c.w("Clients waiting for activation", "عملاء ينتظرون التفعيل", "Etkinleştirme bekleyen müşteriler"), states.pending, "pending"],
    [c.w("Open alerts", "تنبيهات مفتوحة", "Açık uyarılar"), waiting.alerts, "watching"],
    [c.w("Publishing requests", "طلبات النشر", "Yayın istekleri"), waiting.publishing, "publishing"],
    [c.w("Upload keys and iPhone files asked for", "طلبات مفاتيح الرفع وملفات iPhone", "İstenen yükleme anahtarları ve iPhone dosyaları"), waiting.fileRequests, "files"],
    [c.w("Failed builds this week", "نسخ فشلت هذا الأسبوع", "Bu hafta başarısız derlemeler"), week.failed, "failed"],
    [c.w("Calls to confirm", "مكالمات تحتاج إلى تأكيد", "Onaylanacak görüşmeler"), waiting.calls, "calls"],
    [c.w("Contracts waiting for a signature", "عقود تنتظر التوقيع", "İmza bekleyen sözleşmeler"), waiting.unsignedContracts, "contracts"],
    [c.w("Add-on services to do", "خدمات إضافية يجب تنفيذها", "Yapılacak ek hizmetler"), waiting.addonTasks, "addons"],
    [c.w("Templates to review", "قوالب تحتاج إلى مراجعة", "İncelenecek şablonlar"), waiting.marketReviews, "market"],
    [c.w("Designers' photos and lines to review", "صور المصممين وأوصافهم للمراجعة", "İncelenecek tasarımcı fotoğrafları ve tanıtımları"), waiting.designerProfiles, "designers"],
    [c.w("Payouts to prepare or send", "مستحقات للتحضير أو الإرسال", "Hazırlanacak veya gönderilecek ödemeler"), waiting.payouts, "payouts"],
    [c.w("Payout checks to review", "بيانات مستحقات للمراجعة", "İncelenecek ödeme kontrolleri"), waiting.payoutChecks, "checks"],
    [c.w("Account deletion requests", "طلبات حذف الحسابات", "Hesap silme istekleri"), waiting.deletions, "deletions"],
    [c.w("Deleted apps to restore or delete", "تطبيقات محذوفة للاستعادة أو الحذف", "Geri getirilecek veya silinecek uygulamalar"), waiting.deletedApps, "deleted"],
  ];
  const left = waits.filter(([, value]) => value > 0);
  const total = left.reduce((a, [, value]) => a + value, 0);

  const breakdown = (title: string, rows: { name: string; count: number }[]): Section =>
    rows.length ? { title, chart: chart("bars", rows.map((r) => r.name), [[c.w("Apps", "التطبيقات", "Uygulama"), rows.map((r) => r.count)]], n) } : { title, text: c.w("No apps yet.", "لا توجد تطبيقات بعد.", "Henüz uygulama yok.") };
  const state = (key: keyof typeof ACCOUNT_STATE_LABEL, tone?: Tone): Tile => ({ label: homeName(c, ACCOUNT_STATE_LABEL[key]), value: n(states[key]), tone, to: key === "suspended" ? undefined : to(key) });

  const sections: Section[] = [
    {
      title: null,
      tiles: [
        {
          label: main ? c.w(`Revenue this month, ${main}`, `إيراد هذا الشهر، ${main}`, `Bu ayın geliri, ${main}`) : c.w("Revenue this month", "إيراد هذا الشهر", "Bu ayın geliri"),
          value: main ? money(c, inMonth(11), main) : "–",
          to: to("payments"),
          ...(main ? moved(c, inMonth(11), inMonth(10), c.w("vs last month", "مقارنةً بالشهر الماضي", "geçen aya göre")) : { detail: noMoney }),
        },
        {
          label: c.w("Active clients", "العملاء النشطون", "Etkin müşteri"),
          value: n(states.active),
          to: to("active"),
          detail: c.w(`${n(rows.length)} ${rows.length === 1 ? "account" : "accounts"} · ${n(states.pending)} waiting · ${n(states.expired)} ended`, `الحسابات: ${n(rows.length)} · تنتظر: ${n(states.pending)} · انتهت: ${n(states.expired)}`, `${n(rows.length)} hesap · ${n(states.pending)} bekliyor · ${n(states.expired)} bitti`),
        },
        { label: c.w("New clients, 30 days", "عملاء جدد، 30 يومًا", "Yeni müşteri, 30 gün"), value: n(new30), to: to("clients"), ...moved(c, new30, newBefore, c.w("vs the 30 days before", "مقارنةً بالـ 30 يومًا السابقة", "önceki 30 güne göre")) },
        {
          label: c.w("Build success, 7 days", "نجاح النسخ، 7 أيام", "Derleme başarısı, 7 gün"),
          value: week.successRate === null ? "–" : `${week.successRate}%`,
          to: to("builds"),
          detail: c.w(`${n(week.total)} ${week.total === 1 ? "build" : "builds"} queued · ${n(week.failed)} failed`, `طُلبت: ${n(week.total)} · فشلت: ${n(week.failed)}`, `${n(week.total)} derleme sıraya girdi · ${n(week.failed)} başarısız`),
          ...(week.successRate !== null && weekBefore.successRate !== null ? moved(c, week.successRate, weekBefore.successRate, c.w("vs the week before", "مقارنةً بالأسبوع السابق", "önceki haftaya göre")) : {}),
        },
      ],
    },
    left.length
      ? { title: c.w(`Needs attention: ${n(total)}`, `يحتاج إلى متابعة: ${n(total)}`, `İlgi bekleyen: ${n(total)}`), lines: left.map(([title, value, page]) => ({ title, amount: n(value), to: to(page) })) }
      : { title: c.w("Needs attention", "يحتاج إلى متابعة", "İlgi bekleyen"), tone: "good", text: c.w("Nothing is waiting for the team.", "لا يوجد ما ينتظر الفريق.", "Ekibi bekleyen bir şey yok.") },
    year.currencies.length && main
      ? {
          title: c.w("Revenue", "الإيرادات", "Gelir"),
          text: c.w(`Plans and commission by month, in ${main}`, `الباقات والعمولات حسب الشهر بعملة ${main}`, `Aya göre planlar ve komisyon, ${main}`),
          tiles: year.currencies.map((x) => ({
            label: c.w(`Last 12 months, ${x}`, `آخر 12 شهرًا، ${x}`, `Son 12 ay, ${x}`),
            value: money(c, both(year.last12Months[x]), x),
            detail: `${c.w("This month", "هذا الشهر", "Bu ay")}: ${sum(c, both(year.thisMonth[x]), x)}`,
          })),
          chart: chart("columns", year.months.map((m) => monthName(c, m.month)), [[c.w("Plans", "الباقات", "Planlar"), year.months.map((m) => m.byCurrency[main]?.plans ?? 0)], [c.w("Commission on shop sales", "عمولة مبيعات المتاجر", "Mağaza satış komisyonu"), year.months.map((m) => m.byCurrency[main]?.commission ?? 0)]], (v) => money(c, v, main)),
          facts: [
            ...year.currencies.map((x) => ({
              label: c.w(`This month, ${x}`, `هذا الشهر، ${x}`, `Bu ay, ${x}`),
              value: joined(c, [`${c.w("Plans", "الباقات", "Planlar")}: ${sum(c, year.thisMonth[x]?.plans ?? 0, x)}`, `${c.w("Commission", "العمولة", "Komisyon")}: ${sum(c, year.thisMonth[x]?.commission ?? 0, x)}`]),
            })),
            { label: c.w("Every month, every currency", "كل شهر بكل العملات", "Her ay, her para birimi"), value: c.w("See the numbers", "عرض الأرقام", "Sayıları gör"), to: { collection: "overview-revenue" } },
            open("payments", c.w("Payments", "المدفوعات", "Ödemeler")),
          ],
        }
      : { title: c.w("Revenue", "الإيرادات", "Gelir"), text: noMoney, facts: [open("payments", c.w("Payments", "المدفوعات", "Ödemeler"))] },
    {
      title: c.w("Renewals", "التجديدات", "Yenilemeler"),
      text: c.w("Plans ending in the next 14 days", "باقات تنتهي خلال 14 يومًا القادمة", "Önümüzdeki 14 günde biten planlar") + (busy.length ? "" : `\n${c.w("No plan ends in the next 14 days.", "لا تنتهي أي باقة خلال 14 يومًا القادمة.", "Önümüzdeki 14 günde biten plan yok.")}`),
      chart: busy.length ? chart("columns", renewals.map((d) => `${weekday(d.date)} ${d.day}`), [[clientsWord, renewals.map((d) => d.names.length)]]) : null,
      facts: [
        { label: c.w("Paid last time", "المدفوع في المرة السابقة", "Geçen sefer ödenen"), value: moneyIn(sumCents(renewals.map((d) => d.cents))) || c.w("Nothing due", "لا يوجد مستحق", "Bekleyen yok") },
        open("clients", clientsWord),
      ],
      lines: busy.map((d) => ({ title: list(c, [weekday(d.date), dayName(c, day(d.date))]), detail: list(c, d.names), amount: moneyIn(d.cents) || null })),
    },
    {
      title: c.w("Builds in the last 7 days", "النسخ خلال آخر 7 أيام", "Son 7 gündeki derlemeler"),
      text: c.w("The chart: ready and failed builds each day of the last 14", "الرسم: النسخ الجاهزة والفاشلة في كل يوم من آخر 14 يومًا", "Grafik: son 14 günün her günü hazır ve başarısız derlemeler"),
      tiles: [
        { label: c.w("Queued", "في الانتظار", "Sırada"), value: n(week.queued), to: to("queued") },
        { label: c.w("Building", "قيد البناء", "Derleniyor"), value: n(week.running), to: to("building") },
        { label: failed, value: n(week.failed), tone: week.failed ? "bad" : undefined, to: to("failed") },
        { label: ready, value: n(week.ready), tone: "good", to: to("ready") },
        { label: c.w("Success rate", "نسبة النجاح", "Başarı oranı"), value: week.successRate === null ? "–" : `${week.successRate}%` },
      ],
      chart: chart("columns", buildDays.map((d) => dayName(c, d.day)), [[ready, buildDays.map((d) => d.ready)], [failed, buildDays.map((d) => d.failed)], [c.w("Queued or building", "في الانتظار أو قيد البناء", "Sırada veya derleniyor"), buildDays.map((d) => d.open)]]),
      facts: [open("builds", queue)],
    },
    {
      title: clientsWord,
      text: c.w("The chart: sign-ups each week of the last 12, named by the week's last day", "الرسم: المسجّلون في كل أسبوع من آخر 12 أسبوعًا، باسم آخر يوم في الأسبوع", "Grafik: son 12 haftanın her birindeki kayıtlar, haftanın son günüyle"),
      tiles: [state("pending", states.pending ? "warn" : undefined), state("active", "good"), state("expired"), state("suspended", states.suspended ? "bad" : undefined), { label: c.w("New in 7 days", "جدد خلال 7 أيام", "7 günde yeni"), value: n(signUpsSince(rows, now, 7)) }, { label: c.w("New in 30 days", "جدد خلال 30 يومًا", "30 günde yeni"), value: n(new30) }],
      chart: chart("columns", weekly.map((_, i) => dayName(c, day(new Date(now.getTime() - (weekly.length - 1 - i) * 7 * DAY_MS)))), [[c.w("Sign-ups", "المسجّلون", "Kayıt"), weekly]]),
      facts: [open("clients", clientsWord)],
    },
    {
      title: c.w("Latest changes", "آخر التغييرات", "Son değişiklikler"),
      text: log.items.length ? c.w("What the team changed in the admin", "ما غيّره الفريق في لوحة الإدارة", "Ekibin yönetimde değiştirdikleri") : c.w("No changes recorded yet.", "لا توجد تغييرات مسجّلة بعد.", "Henüz kayıtlı değişiklik yok."),
      facts: [open("audit", c.w("Audit log", "سجل التغييرات", "Denetim günlüğü"))],
      lines: log.items.map((e) => ({ title: auditAction(c, e.action), detail: [e.summary, joined(c, [e.actorEmail, relativeTime(c.lang, e.at, now)])].filter(Boolean).join("\n"), to: { collection: "audit", item: auditId(e) } })),
    },
    {
      title: c.w("Platform health", "سلامة المنصة", "Platform sağlığı"),
      text: alerts.length ? c.w("Open alerts and the scheduled jobs' last good runs", "التنبيهات المفتوحة وآخر تشغيل ناجح للمهام المجدولة", "Açık uyarılar ve zamanlanmış işlerin son başarılı çalışmaları") : c.w("No open alerts.", "لا توجد تنبيهات مفتوحة.", "Açık uyarı yok."),
      facts: [open("watching", c.w("Watching", "المراقبة", "İzleme"))],
      lines: [
        ...alerts.map((a) => ({
          title: alertTitle(c, a),
          detail: joined(c, [relativeTime(c.lang, a.createdAt, now), a.count > 1 && c.w(`seen ${n(a.count)} times`, `عدد مرات الظهور: ${n(a.count)}`, `${n(a.count)} kez görüldü`)]),
          status: { label: c.w("Alert", "تنبيه", "Uyarı"), tone: "bad" as const },
          to: { collection: "watching", item: a.id },
        })),
        ...jobs.map((j) => ({
          title: jobName(c, j.job),
          detail: j.last ? relativeTime(c.lang, j.last, now) : null,
          status: j.last === null ? { label: c.w("No run yet", "لم تعمل بعد", "Henüz çalışmadı"), tone: "neutral" as const } : j.late ? { label: c.w("Late", "متأخرة", "Gecikti"), tone: "bad" as const } : { label: c.w("Fine", "سليم", "İyi"), tone: "good" as const },
        })),
      ],
    },
    {
      title: c.w("Apps", "التطبيقات", "Uygulamalar"),
      tiles: [
        { label: c.w("Apps", "التطبيقات", "Uygulamalar"), value: n(apps.length), detail: accounts },
        { label: c.w("Regular apps", "التطبيقات العادية", "Normal uygulamalar"), value: n(apps.length - studio) },
        { label: c.w("Yallapp Studio projects", "مشاريع Yallapp Studio", "Yallapp Studio projeleri"), value: n(studio) },
        { label: c.w("With an active plan", "بباقة نشطة", "Planı etkin"), value: n(appStates.active), tone: "good" },
        { label: c.w("Waiting for activation", "بانتظار التفعيل", "Etkinleştirme bekliyor"), value: n(appStates.pending), tone: appStates.pending ? "warn" : undefined },
        { label: c.w("Plan ended", "انتهت الباقة", "Plan bitti"), value: n(appStates.expired) },
        { label: c.w("In suspended accounts", "في حسابات موقوفة", "Askıdaki hesaplarda"), value: n(appStates.suspended) },
        { label: c.w("Apps on the hosted API", "تطبيقات على API المستضاف", "Barındırılan API'deki uygulamalar"), value: n(hosted.apps) },
        { label: c.w("Their app users", "مستخدمو هذه التطبيقات", "Uygulama kullanıcıları"), value: n(hosted.users) },
      ],
    },
    breakdown(c.w("Apps by type", "التطبيقات حسب النوع", "Türe göre uygulamalar"), appsByType(apps).map((r) => ({ name: named(c, typeNames.get(r.key) ?? r.key), count: r.count }))),
    breakdown(c.w("Apps by website or platform", "التطبيقات حسب الموقع أو المنصة", "Web sitesi veya platforma göre uygulamalar"), appsByWebsite(apps).map((r) => ({ name: named(c, websiteNames.get(r.key) ?? r.key), count: r.count }))),
  ];

  const shortcut = (page: keyof typeof AT, label: string) => { const there = to(page); return there ? [{ collection: there.collection, label, to: there }] : []; };
  return {
    title: c.w("Overview", "نظرة عامة", "Genel bakış"),
    subtitle: [
      list(c, [weekdayName(c, (now.getUTCDay() + 6) % 7), dayName(c, day(now), true)]),
      c.w(
        `${greeting(c)}${firstName ? `, ${firstName}` : ""}. Counted from the data now; amounts are per currency, nothing is converted.`,
        `${greeting(c)}${firstName ? ` ${firstName}` : ""}. الأرقام محسوبة من البيانات الآن، والمبالغ حسب كل عملة بدون تحويل.`,
        `${greeting(c)}${firstName ? ` ${firstName}` : ""}. Veriden şimdi sayıldı; tutarlar para birimine göredir, hiçbiri çevrilmez.`,
      ),
    ].join("\n"),
    children: [...shortcut("clients", clientsWord), ...shortcut("builds", queue), ...shortcut("payments", c.w("Payments", "المدفوعات", "Ödemeler")), ...shortcut("watching", c.w("Watching", "المراقبة", "İzleme"))],
    sections,
  };
}

const overview: AdminCollection = {
  id: "overview",
  icon: "space_dashboard",
  group: "overview",
  permission: "view",
  page: true,
  modern: true,
  label: (c) => c.w("Overview", "نظرة عامة", "Genel bakış"),
  detail,
};

/** What the Overview folds under its chart: each month in each currency. */
const revenueMonths: AdminCollection = {
  id: "overview-revenue",
  icon: "payments",
  group: "overview",
  permission: "view",
  page: true,
  modern: true,
  listed: false,
  label: (c) => c.w("Revenue by month", "الإيرادات حسب الشهر", "Aya göre gelir"),
  detail: async (c) => {
    const since = revenueWindowStart(c.now);
    const [payments, orders] = await Promise.all([c.store.listPaidPlanPaymentsSince(since), c.store.listMarketplaceOrdersSince(since)]);
    const year = revenue(payments, orders, c.now);
    const amount = (cents: number | undefined, currency: CatalogCurrency) => money(c, cents ?? 0, currency);
    return {
      title: c.w("Revenue by month", "الإيرادات حسب الشهر", "Aya göre gelir"),
      subtitle: c.w("Every month, every currency", "كل شهر بكل العملات", "Her ay, her para birimi"),
      sections: [
        year.currencies.length
          ? {
              title: null,
              table: table(
                [c.w("Month", "الشهر", "Ay"), ...year.currencies.map((x) => c.w(`Plans ${x}`, `الباقات ${x}`, `Planlar ${x}`)), ...year.currencies.map((x) => c.w(`Commission ${x}`, `العمولة ${x}`, `Komisyon ${x}`))],
                [...year.months].reverse().map((m) => row([monthName(c, m.month), ...year.currencies.map((x) => amount(m.byCurrency[x]?.plans, x)), ...year.currencies.map((x) => amount(m.byCurrency[x]?.commission, x))])),
              ),
            }
          : { title: null, text: c.w("No plan payments or commission in the last 12 months.", "لا توجد مدفوعات باقات أو عمولات خلال آخر 12 شهرًا.", "Son 12 ayda plan ödemesi veya komisyon yok.") },
      ],
    };
  },
};

export const OVERVIEW = [overview, revenueMonths];
