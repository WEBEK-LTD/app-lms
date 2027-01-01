import { resolveAlertAction } from "@/app/actions/admin-watching";
import type { TeamAlert } from "../../../data/types";
import { count, dayTime, joined } from "../../../owner/content/build";
import type { Row } from "../../../owner/content/types";
import { healthDeps } from "../../../watch/env";
import { deepHealth } from "../../../watch/health";
import { button } from "../build";
import type { AdminCollection, AdminContent } from "../types";
import { row, table } from "./analytics-kit";
import { linksOf } from "./home-links";
import { alertTitle, healthText, homeName, jobName } from "./home-words";

/** 326 Admin › Watching: what the platform's watch found, its health checked now, and the scheduled jobs' runs. */

const utc = (c: AdminContent, at: Date | null) => `${dayTime(c, at)} UTC`;
const stateOf = (c: AdminContent, a: TeamAlert) => (a.resolvedAt ? { label: c.w("Closed", "مغلق", "Kapandı"), tone: "neutral" as const } : { label: c.w("Open", "مفتوح", "Açık"), tone: "bad" as const });
const closedBy = (c: AdminContent, a: TeamAlert) =>
  a.resolvedAt && (a.resolvedBy === "watch" ? c.w(`closed ${utc(c, a.resolvedAt)} by itself`, `أُغلق تلقائيًا في ${utc(c, a.resolvedAt)}`, `${utc(c, a.resolvedAt)} kendiliğinden kapandı`) : c.w(`closed ${utc(c, a.resolvedAt)} by ${a.resolvedBy}`, `أغلقه ${a.resolvedBy} في ${utc(c, a.resolvedAt)}`, `${utc(c, a.resolvedAt)}, ${a.resolvedBy} kapattı`));
const seen = (c: AdminContent, a: TeamAlert) => a.count > 1 && c.w(`Seen ${count(c, a.count)} times`, `عدد مرات الظهور: ${count(c, a.count)}`, `${count(c, a.count)} kez görüldü`);
const more = (c: AdminContent) => c.w("More", "المزيد", "Daha fazlası");

const watching: AdminCollection = {
  id: "watching",
  icon: "monitoring",
  group: "overview",
  permission: "view",
  change: "builds.manage",
  modern: true,
  label: (c) => c.w("Watching", "المراقبة", "İzleme"),
  empty: (c) => c.w("Nothing to look at.", "لا يوجد ما يحتاج إلى مراجعة.", "Bakılacak bir şey yok."),
  waits: (c) => c.store.countOpenTeamAlerts(),
  filters: (c) => [
    { value: "open", label: c.w("Open alerts", "تنبيهات مفتوحة", "Açık uyarılar") },
    { value: "closed", label: c.w("Recently closed", "أُغلقت مؤخرًا", "Yakın zamanda kapananlar") },
  ],
  head: async (c) => [
    {
      title: null,
      text: c.w(
        "The platform checks builds, its scheduled jobs, crashes, pushes, and clients' payments and renewals every 5 minutes. A new problem is emailed to the team once; it closes by itself when it goes.",
        "تفحص المنصة النسخ والمهام المجدولة والأعطال والإشعارات ومدفوعات العملاء وتجديداتهم كل 5 دقائق. تُرسل المشكلة الجديدة إلى الفريق بالبريد مرة واحدة، وتُغلق تلقائيًا عند زوالها.",
        "Platform derlemeleri, zamanlanmış işlerini, çökmeleri, bildirimleri ve müşterilerin ödemeleriyle yenilemelerini 5 dakikada bir denetler. Yeni bir sorun ekibe bir kez e-postayla bildirilir; geçince kendiliğinden kapanır.",
      ),
      facts: [
        { label: c.w("Health", "سلامة المنصة", "Sağlık"), value: c.w("Check every part now", "افحص كل الأجزاء الآن", "Her parçayı şimdi denetle"), to: { collection: "watching-health" } },
        { label: c.w("Scheduled jobs", "المهام المجدولة", "Zamanlanmış işler"), value: c.w("Recent job runs", "آخر مرات التشغيل", "Son çalışmalar"), to: { collection: "watching-runs" } },
      ],
    },
  ],
  list: async (c) => {
    const [open, closed] = await Promise.all([c.store.listTeamAlerts({ open: true, limit: 100 }), c.store.listTeamAlerts({ open: false, limit: 20 })]);
    return [...open, ...closed].map(
      (a): Row => ({
        id: a.id,
        title: alertTitle(c, a),
        subtitle: a.detail,
        status: stateOf(c, a),
        waiting: !a.resolvedAt,
        meta: a.resolvedAt ? [closedBy(c, a)] : [seen(c, a), c.w(`since ${utc(c, a.createdAt)}`, `منذ ${utc(c, a.createdAt)}`, `${utc(c, a.createdAt)} tarihinden beri`)],
        filters: [a.resolvedAt ? "closed" : "open"],
        words: [a.title],
      }),
    );
  },
  detail: async (c, id) => {
    const a = (await c.store.listTeamAlerts({ open: true, limit: 500 })).find((x) => x.id === id) ?? (await c.store.listTeamAlerts({ open: false, limit: 500 })).find((x) => x.id === id);
    if (!a) return null;
    const to = a.link ? (await linksOf(c, [a.link]))(a.link) : undefined;
    const here = to?.collection === "watching";
    return {
      title: alertTitle(c, a),
      subtitle: joined(c, [seen(c, a), c.w(`since ${utc(c, a.createdAt)}`, `منذ ${utc(c, a.createdAt)}`, `${utc(c, a.createdAt)} tarihinden beri`)]),
      status: stateOf(c, a),
      actions: a.resolvedAt ? [] : [button("done", c.w("Done", "تم", "Tamam"), { tone: "primary" })],
      sections: [
        { title: c.w("What happened", "ماذا حدث", "Ne oldu"), text: a.detail },
        {
          title: null,
          facts: [
            to && !here ? { label: more(c), value: c.w("Open", "فتح", "Aç"), to } : null,
            { label: c.w("Last seen", "آخر ظهور", "Son görülme"), value: utc(c, a.lastSeenAt) },
            a.emailedAt && { label: c.w("Emailed to the team", "أُرسل إلى الفريق بالبريد", "Ekibe e-postayla bildirildi"), value: utc(c, a.emailedAt) },
            a.resolvedAt && { label: c.w("Closed", "أُغلق", "Kapandı"), value: closedBy(c, a) || "" },
          ],
        },
      ],
    };
  },
  acts: {
    done: {
      action: resolveAlertAction,
      data: (_c, id, _values, form) => form.set("alertId", id),
      shows: (c) => [{ title: null, tone: "good", text: c.w("Closed. It opens again if the problem comes back.", "تم الإغلاق. سيُفتح من جديد إذا عادت المشكلة.", "Kapatıldı. Sorun geri gelirse yeniden açılır.") }],
    },
  },
};

const health: AdminCollection = {
  id: "watching-health",
  icon: "fact_check",
  group: "overview",
  permission: "view",
  page: true,
  modern: true,
  listed: false,
  label: (c) => c.w("Health", "سلامة المنصة", "Sağlık"),
  detail: async (c) => {
    const checks = await deepHealth(await healthDeps(c.store, c.now));
    const wrong = checks.filter((x) => !x.ok).length;
    return {
      title: c.w("Health", "سلامة المنصة", "Sağlık"),
      subtitle: c.w("Checked now: the database, the media gate, the files host, email, the owners' push key, the build pipeline, the encryption keys and the jobs.", "فُحصت الآن: قاعدة البيانات وبوابة الوسائط وخادم الملفات والبريد ومفتاح إشعارات أصحاب التطبيقات وخط بناء النسخ ومفاتيح التشفير والمهام.", "Şimdi denetlendi: veritabanı, medya kapısı, dosya sunucusu, e-posta, sahiplerin bildirim anahtarı, derleme hattı, şifreleme anahtarları ve işler."),
      status: wrong ? { label: c.w(`To look at: ${wrong}`, `تحتاج إلى مراجعة: ${wrong}`, `Bakılacak: ${wrong}`), tone: "bad" } : { label: c.w("Everything is fine", "كل شيء يعمل", "Her şey yolunda"), tone: "good" },
      sections: [
        {
          title: null,
          lines: checks.map((x) => ({ title: homeName(c, x.label), detail: healthText(c, x.detail), status: x.ok ? { label: c.w("Fine", "سليم", "İyi"), tone: "good" } : { label: c.w("Look at it", "يحتاج إلى مراجعة", "Bakın"), tone: "bad" } })),
        },
      ],
    };
  },
};

const runs: AdminCollection = {
  id: "watching-runs",
  icon: "schedule",
  group: "overview",
  permission: "view",
  page: true,
  modern: true,
  listed: false,
  label: (c) => c.w("Recent job runs", "آخر تشغيل للمهام", "Son iş çalışmaları"),
  detail: async (c) => {
    const list = await c.store.listJobRuns({ limit: 30 });
    return {
      title: c.w("Recent job runs", "آخر تشغيل للمهام", "Son iş çalışmaları"),
      subtitle: c.w("Kept 30 days.", "تُحفظ 30 يومًا.", "30 gün saklanır."),
      sections: [
        list.length
          ? {
              title: null,
              table: table(
                [c.w("Job", "المهمة", "İş"), c.w("Started", "البداية", "Başlangıç"), c.w("Took", "المدة", "Süre"), c.w("Result", "النتيجة", "Sonuç")],
                list.map((r) =>
                  row(
                    [
                      jobName(c, r.job),
                      utc(c, r.startedAt),
                      r.finishedAt ? `${count(c, Math.max(0, Math.round((r.finishedAt.getTime() - r.startedAt.getTime()) / 100) / 10))} ${c.w("s", "ث", "sn")}` : c.w("Didn't finish", "لم تنتهِ", "Bitmedi"),
                      r.ok === null ? "–" : r.ok ? c.w("Done", "تمت", "Tamam") : c.w(`Failed: ${r.error ?? ""}`, `فشلت: ${r.error ?? ""}`, `Başarısız: ${r.error ?? ""}`),
                    ],
                    { tone: r.ok === false ? "bad" : undefined },
                  ),
                ),
              ),
            }
          : { title: null, text: c.w("No runs recorded yet.", "لا توجد مرات تشغيل مسجّلة بعد.", "Henüz kayıtlı çalışma yok.") },
      ],
    };
  },
};

export const WATCHING = [watching, health, runs];
