import { deleteAppUserAction, rerunBuildAction, sendClientNotificationAction, signOutAppUserAction } from "@/app/actions/admin-clients";
import { compactIn } from "../../../analytics/format";
import { loadReport, rangeFrom, type Kpis } from "../../../analytics/report";
import { appZone } from "../../../analytics/zone";
import { wordsOf } from "../../../app/kinds";
import { adminFailureDetail } from "../../../builds/failures";
import { BUILD_STATUS_LABEL, waitsForMac } from "../../../builds/view";
import type { Build } from "../../../data/types";
import { artifactLinks } from "../../../files";
import { NOTIFICATION_BODY_MAX, NOTIFICATION_TITLE_MAX } from "../../../hosted/notify";
import { count, day, dayTime, fact, field, idOf, joined, saves } from "../../../owner/content/build";
import type { Section, Status, Tile } from "../../../owner/content/types";
import { moved, status } from "../build";
import type { AdminCollection, AdminContent } from "../types";
import { appName, appOf, forApp, UUID } from "./clients-kit";
import { saysDone } from "./clients-plan";
import { formatNumber } from "@/i18n";

/** 326 What an app of a client has on pages of its own: its builds, the people in it, its notifications and how it is used. */

const ofApp = { group: "clients", permission: "view", parent: "client-apps", modern: true } as const;

const buildStatus = (c: AdminContent, b: Build): Status => status(c.k(BUILD_STATUS_LABEL[b.status]), b.status === "ready" ? "success" : b.status === "failed" ? "danger" : b.status === "building" ? "warn" : "neutral");
const buildTitle = (b: Build) => `#${b.number} · ${b.versionName} (${b.versionCode})`;

/** 151, 314 The technical cause, as the website's `BuildCause` says it. */
function causeOf(c: AdminContent, b: Build): Section[] {
  if (waitsForMac(b)) {
    const { times, since } = b.release!.macWait!;
    const at = dayTime(c, since);
    return [{ title: null, tone: "warn", text: c.w(`GitHub had no Mac for it ${times === 1 ? "once" : `${times} times`} since ${at}. It asks again by itself.`, `لم يتوفر لدى GitHub جهاز Mac لها ${times === 1 ? "مرة واحدة" : `(عدد المرات: ${times})`} منذ ${at}. يُعاد الطلب تلقائيًا.`, `${at} tarihinden beri GitHub'da ona Mac bulunamadı (${times} kez). Kendiliğinden yeniden ister.`) }];
  }
  const detail = adminFailureDetail(b);
  if (!detail) return [];
  return [
    { title: c.w("Cause", "السبب", "Neden"), tone: "bad", text: c.k(detail) },
    ...(b.failure?.log ? [{ title: c.w("What the build printed", "ما كتبته عملية البناء", "Derlemenin yazdırdıkları"), text: b.failure.log }] : []),
  ];
}

export const appBuilds: AdminCollection = {
  ...ofApp,
  id: "client-app-builds",
  icon: "build",
  label: (c) => c.w("Builds", "النسخ", "Derlemeler"),
  empty: (c) => c.w("No builds yet.", "لا توجد نسخ بعد.", "Henüz derleme yok."),
  list: async (c) =>
    (c.parent ? await c.store.listBuildsByApp(c.parent, 50, "all") : []).map((b) => ({
      id: b.id,
      title: buildTitle(b),
      subtitle: b.message ? c.k(b.message) : null,
      status: buildStatus(c, b),
      meta: [dayTime(c, b.createdAt), b.autoPublish && c.w("auto-publish", "نشر تلقائي", "otomatik yayın")],
    })),
  detail: async (c, id) => {
    const b = UUID.test(id) ? await c.store.getBuild(id) : null;
    const found = b ? await appOf(c, b.appId) : null;
    if (!b || !found || (c.parent && b.appId !== c.parent)) return null;
    const latest = (await c.store.listBuildsByApp(b.appId, 1, "all"))[0];
    const links = artifactLinks(b.artifacts, c.now);
    return {
      title: buildTitle(b),
      subtitle: appName(c, found.app),
      status: buildStatus(c, b),
      actions: latest?.id === b.id && (b.status === "failed" || b.status === "ready") ? [{ id: "rerun", label: c.w("Run again", "إعادة البناء", "Yeniden çalıştır"), tone: "primary", confirm: c.w("Queue this build again with the same version?", "هل تريد إعادة بناء هذه النسخة بالإصدار نفسه؟", "Bu derleme aynı sürümle yeniden sıraya alınsın mı?") }] : [],
      sections: [
        ...(b.message ? [{ title: null, text: c.k(b.message) }] : []),
        ...causeOf(c, b),
        {
          title: c.w("The build", "النسخة", "Derleme"),
          facts: [
            fact(c.w("Version", "الإصدار", "Sürüm"), `${b.versionName} (${b.versionCode})`),
            fact(c.w("Queued", "أُضيفت إلى الانتظار", "Sıraya alındı"), dayTime(c, b.createdAt)),
            fact(c.w("Finished", "انتهت", "Bitti"), dayTime(c, b.finishedAt)),
            b.autoPublish ? fact(c.w("Auto-publish", "النشر التلقائي", "Otomatik yayın"), c.w("Yes", "نعم", "Evet")) : null,
            { label: c.w("All builds", "كل النسخ", "Tüm derlemeler"), value: c.w("Open in the build queue", "فتح في قائمة البناء", "Derleme sırasında aç"), to: { collection: "builds", item: b.id } },
          ],
        },
        {
          title: c.w("Files", "الملفات", "Dosyalar"),
          text: links.length ? (links.some((l) => !l.href) ? c.w("Downloads aren't configured yet", "لم يُضبط تنزيل الملفات بعد", "İndirmeler henüz ayarlanmadı") : c.w("Each link works for 15 minutes.", "يعمل كل رابط لمدة 15 دقيقة.", "Her bağlantı 15 dakika çalışır.")) : none_(c),
          facts: [...links.map((l) => (l.href ? { label: c.k(l.label), value: l.href, kind: "link" as const, shown: c.w("Download", "تنزيل", "İndir") } : fact(c.k(l.label), c.w("Not available", "غير متاح", "Kullanılamıyor")))), fact(c.w("Build log", "سجل البناء", "Derleme günlüğü"), b.logUrl, "link")],
        },
      ],
    };
  },
  acts: {
    rerun: {
      action: saysDone(rerunBuildAction),
      permission: "builds.manage",
      data: async (c, id, _v, form) => {
        const b = await c.store.getBuild(id);
        await forApp(c, b?.appId ?? null, form);
        form.set("buildId", id);
      },
    },
  },
};
const none_ = (c: AdminContent) => c.w("None", "لا توجد", "Yok");

/** The app user's row in the forms of this page. */
const forUser = async (c: AdminContent, id: string, form: FormData) => {
  await forApp(c, c.parent, form);
  form.set("userId", id);
};

export const appUsers: AdminCollection = {
  ...ofApp,
  id: "client-app-users",
  icon: "group",
  change: "clients.edit",
  label: (c) => c.w("App users", "مستخدمو التطبيق", "Uygulama kullanıcıları"),
  empty: (c) => c.w("No app users yet.", "لا يوجد مستخدمون بعد.", "Henüz uygulama kullanıcısı yok."),
  searches: true,
  pages: async (c, q) => {
    if (!c.parent) return { rows: [], total: 0 };
    const { items, total } = await c.store.listHostedUsers({ appId: c.parent, query: q.search ?? "", offset: (q.page - 1) * q.perPage, limit: q.perPage });
    return { rows: items.map((u) => ({ id: String(u.id), title: u.name, subtitle: joined(c, [u.phone, u.email]), meta: [c.w(`joined ${day(c, u.createdAt)}`, `انضم في ${day(c, u.createdAt)}`, `${day(c, u.createdAt)} tarihinde katıldı`)] })), total };
  },
  detail: async (c, id) => {
    const n = idOf(id);
    const u = n && c.parent ? await c.store.getHostedUser(c.parent, n) : null;
    if (!u) return null;
    return {
      title: u.name,
      sections: [{ title: null, facts: [fact(c.w("Phone", "الهاتف", "Telefon"), u.phone, "phone"), fact(c.w("Email", "البريد الإلكتروني", "E-posta"), u.email, "email"), fact(c.w("Joined", "تاريخ الانضمام", "Katılım"), dayTime(c, u.createdAt))] }],
      actions: [{ id: "sign-out", label: c.w("Sign out of every device", "تسجيل الخروج من كل الأجهزة", "Tüm cihazlardan çıkar") }],
      deleteText: c.w(`Delete ${u.name} with their devices and notifications? This can't be undone.`, `هل تريد حذف ${u.name} مع أجهزته وإشعاراته؟ لا يمكن التراجع عن ذلك.`, `${u.name}, cihazları ve bildirimleriyle silinsin mi? Bu geri alınamaz.`),
    };
  },
  // The app's client is found with the app, which the delete has as its `parent`.
  remove: {
    action: async (data, who) => {
      const app = await who.deps.store.getAppById(String(data.get("parent")));
      data.set("clientId", app?.clientId ?? "");
      data.set("appId", app?.id ?? "");
      data.set("userId", String(data.get("id")));
      data.set("from", "app");
      return saysDone(deleteAppUserAction)(data, who);
    },
  },
  acts: { "sign-out": { action: saysDone(signOutAppUserAction), permission: "clients.edit", data: (c, id, _v, form) => forUser(c, id, form) } },
};

export const appNotifications: AdminCollection = {
  ...ofApp,
  id: "client-app-notifications",
  icon: "notifications",
  change: "clients.edit",
  label: (c) => c.w("Notifications", "الإشعارات", "Bildirimler"),
  addLabel: (c) => c.w("Send to the app's users", "إرسال إلى مستخدمي التطبيق", "Uygulama kullanıcılarına gönder"),
  empty: (c) => c.w("None sent yet.", "لم يُرسل شيء بعد.", "Henüz gönderilmedi."),
  list: async (c) => (c.parent ? await c.store.listHostedBroadcasts(c.parent, 50) : []).map((n) => ({ id: String(n.id), title: n.title, subtitle: n.body, meta: [dayTime(c, n.createdAt)] })),
  detail: async (c, id) => {
    const n = (c.parent ? await c.store.listHostedBroadcasts(c.parent, 50) : []).find((x) => String(x.id) === id);
    return n ? { title: n.title, subtitle: dayTime(c, n.createdAt), canEdit: false, sections: [{ title: null, text: n.body }] } : null;
  },
  form: async (c, id) =>
    id
      ? null
      : {
          fields: [field.text("title", c.w("Title", "العنوان", "Başlık"), { required: true, max: NOTIFICATION_TITLE_MAX }), field.long("body", c.w("Message", "الرسالة", "Mesaj"), { required: true, max: NOTIFICATION_BODY_MAX })],
          values: { title: "", body: "" },
        },
  save: { action: saves(sendClientNotificationAction), data: (c, _sent, _id, form) => forApp(c, c.parent, form) },
};

const KPIS: Record<keyof Kpis, { label: readonly [string, string, string]; hint: readonly [string, string, string] }> = {
  installs: { label: ["Installs", "مرات التثبيت", "Yüklemeler"], hint: ["First opens", "أول مرة يُفتح فيها التطبيق", "İlk açılışlar"] },
  activeAvg: { label: ["Active a day", "النشطون يوميًا", "Günlük etkin"], hint: ["Average for the days", "متوسط الأيام", "Günlerin ortalaması"] },
  weekly: { label: ["Active, 7 days", "النشطون خلال 7 أيام", "7 günde etkin"], hint: ["Up to the last day", "حتى آخر يوم", "Son güne kadar"] },
  monthly: { label: ["Active, 30 days", "النشطون خلال 30 يومًا", "30 günde etkin"], hint: ["Up to the last day", "حتى آخر يوم", "Son güne kadar"] },
  sessions: { label: ["Sessions", "الجلسات", "Oturumlar"], hint: ["Times the app was used", "عدد مرات استخدام التطبيق", "Uygulamanın kullanılma sayısı"] },
  sessionsPerUser: { label: ["Sessions per person", "الجلسات لكل شخص", "Kişi başına oturum"], hint: ["A day", "في اليوم", "Günde"] },
};
const percent = (c: AdminContent, rate: number | null) => (rate === null ? "–" : formatNumber(c.lang, rate, { style: "percent", maximumFractionDigits: 0 }));

/** 44 The app's usage over the last 30 days, as its owner sees it on Analytics: totals only. */
export const appAnalytics: AdminCollection = {
  ...ofApp,
  id: "client-app-analytics",
  icon: "monitoring",
  page: true,
  label: (c) => c.w("Analytics, last 30 days", "التحليلات، آخر 30 يومًا", "Analizler, son 30 gün"),
  detail: async (c) => {
    const found = await appOf(c, c.parent);
    if (!found) return null;
    const title = c.w("Analytics, last 30 days", "التحليلات، آخر 30 يومًا", "Analizler, son 30 gün");
    const zone = await appZone(c.store, found.app);
    const report = await loadReport(c.store, found.app.id, rangeFrom({ range: "30" }, c.now, zone), c.now, zone);
    if (!report.hasData)
      return {
        title,
        subtitle: appName(c, found.app),
        sections: [{ title: null, text: c.w("No usage yet. The app sends it from its first build made after Analytics arrived, once people open it.", "لا يوجد استخدام بعد. يرسله التطبيق ابتداءً من أول نسخة بعد إضافة التحليلات، عندما يفتحه الناس.", "Henüz kullanım yok. Uygulama, Analizler geldikten sonraki ilk derlemesinden itibaren, insanlar açınca gönderir.") }],
      };
    const value = (key: keyof Kpis) => {
      const n = report.kpis[key];
      const digits = key === "sessionsPerUser" || (key === "activeAvg" && n < 10) ? 1 : 0;
      return n >= 10_000 || (key === "activeAvg" && n >= 100) ? compactIn(c.lang, Math.round(n)) : formatNumber(c.lang, n, { minimumFractionDigits: digits, maximumFractionDigits: digits });
    };
    return {
      title,
      subtitle: appName(c, found.app),
      sections: [
        { title: null, tiles: (Object.keys(KPIS) as (keyof Kpis)[]).map((key): Tile => ({ label: c.w(...KPIS[key].label), value: value(key), detail: c.w(...KPIS[key].hint), ...moved(report.kpis[key], report.previous[key]) })), text: c.w("The change is against the 30 days before.", "التغيّر مقارنة بالأيام الثلاثين السابقة.", "Değişim önceki 30 güne göredir.") },
        {
          title: c.w("People who came back", "من عادوا إلى التطبيق", "Geri dönenler"),
          tiles: report.retention.map((p) => ({
            label: c.w(`Day ${p.days}`, `اليوم ${p.days}`, `${p.days}. gün`),
            value: percent(c, p.rate),
            detail:
              p.cohort === 0
                ? c.w(`No first opens whose day ${p.days} is over yet`, `لم يمر ${p.days} على أي فتح أول بعد`, `${p.days}. günü dolmuş ilk açılış henüz yok`)
                : c.w(`${count(c, p.returned)} of ${count(c, p.cohort)} came back`, `عاد ${count(c, p.returned)} من ${count(c, p.cohort)}`, `${count(c, p.cohort)} kişiden ${count(c, p.returned)} kişi döndü`),
          })),
        },
        {
          title: c.w("Platforms", "الأنظمة", "Platformlar"),
          text: report.platforms.length ? null : c.w("Nothing yet in this range.", "لا شيء بعد في هذه الفترة.", "Bu aralıkta henüz bir şey yok."),
          chart: report.platforms.length ? { kind: "bars", labels: report.platforms.map((p) => p.label), series: [{ name: c.w("People", "الأشخاص", "Kişi"), values: report.platforms.map((p) => p.value), texts: report.platforms.map((p) => `${compactIn(c.lang, p.value)} · ${percent(c, p.share)}`) }] } : null,
        },
        {
          title: c.w(`Top ${wordsOf(found.app).items}`, "الأكثر مشاهدة", "En çok görüntülenenler"),
          text: report.items.length ? null : c.w("None opened yet.", "لم يُفتح شيء بعد.", "Henüz hiçbiri açılmadı."),
          lines: report.items.slice(0, 5).map((i) => ({ title: i.title, amount: c.w(`${count(c, i.views)} views`, `${count(c, i.views)} مشاهدة`, `${count(c, i.views)} görüntüleme`) })),
        },
      ],
    };
  },
};
