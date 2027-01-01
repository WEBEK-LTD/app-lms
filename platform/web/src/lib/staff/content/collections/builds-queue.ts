import { markBuildFailedAction } from "@/app/actions/admin-builds";
import { rerunBuildAction } from "@/app/actions/admin-clients";
import { answerFileRequestAction } from "@/app/actions/file-requests";
import { buildStats } from "../../../admin/overview";
import { appTrial } from "../../../billing/trial";
import { adminFailureDetail } from "../../../builds/failures";
import { FILE_OPEN_DAYS, NOTE_MAX } from "../../../builds/file-requests";
import { failureReason, isStalled, waitsForMac } from "../../../builds/view";
import type { Build, BuildStatus, FileRequest, FileRequestStatus } from "../../../data/types";
import { effectivePlans } from "../../../entitlements";
import { artifactLinks } from "../../../files";
import { appPlanActive } from "../../../license/status";
import { count, dayTime, fact, field, joined, saves } from "../../../owner/content/build";
import type { Fact, Row, Section, Status } from "../../../owner/content/types";
import { planName } from "../../../plans";
import { choices, status, word, type Words } from "../build";
import type { AdminCollection, AdminContent, Says } from "../types";
import { appName, good, lookUp, ownerOf, paged, planEnd, told, unknownClient, wrong, yes } from "./contracts-kit";

/** 326 Admin › Build queue and File requests. */

const BUILD: Words = {
  queued: ["Waiting to start", "في انتظار البدء", "Başlamayı bekliyor"],
  building: ["Building", "يُبنى الآن", "Derleniyor"],
  failed: ["Didn't finish", "لم يكتمل", "Tamamlanmadı"],
  ready: ["Ready", "جاهز", "Hazır"],
};
const BUILD_TONES = { queued: "neutral", building: "warn", failed: "danger", ready: "success" } as const;
export const FILE_NAMES: Words = {
  apk: ["Android APK", "ملف أندرويد (APK)", "Android APK"],
  aab: ["Android App Bundle (.aab)", "حزمة أندرويد (.aab)", "Android App Bundle (.aab)"],
  ipa: ["iOS build (.ipa)", "ملف iPhone (.ipa)", "iOS dosyası (.ipa)"],
  keystore: ["Android upload key (keep it safe)", "مفتاح رفع أندرويد (احفظه في مكان آمن)", "Android yükleme anahtarı (güvende tutun)"],
  store_assets: ["Store assets (.zip)", "ملفات المتاجر (.zip)", "Mağaza dosyaları (.zip)"],
};

const buildStatus = (c: AdminContent, build: Build): Status => status(word(c, BUILD, build.status), BUILD_TONES[build.status]);

function took(c: AdminContent, from: Date | null, to: Date | null): string | null {
  if (!from || !to) return null;
  const minutes = Math.max(0, Math.round((to.getTime() - from.getTime()) / 60_000));
  if (minutes < 1) return c.w("under a minute", "أقل من دقيقة", "bir dakikadan az");
  const min = (n: number) => c.w(`${n} min`, `${n} د`, `${n} dk`);
  const h = (n: number) => c.w(`${n} h`, `${n} س`, `${n} sa`);
  return minutes < 60 ? min(minutes) : [h(Math.floor(minutes / 60)), minutes % 60 ? min(minutes % 60) : ""].filter(Boolean).join(" ");
}

/** The files of a build to download: each address is signed when the page is read, and works for 15 minutes. */
export function buildFiles(c: AdminContent, build: Pick<Build, "artifacts">): Section {
  const links = artifactLinks(build.artifacts, c.now);
  const open = links.filter((l) => l.href !== null);
  return {
    title: c.w("Files", "الملفات", "Dosyalar"),
    text: !links.length
      ? c.w("None yet", "لا توجد ملفات بعد", "Henüz yok")
      : open.length < links.length
        ? c.w("Downloads aren't configured yet (FILES_SIGNING_SECRET).", "التنزيل غير مُعدّ بعد (FILES_SIGNING_SECRET).", "İndirmeler henüz ayarlanmadı (FILES_SIGNING_SECRET).")
        : c.w("Each link works for 15 minutes. Pull the page down for new ones.", "يعمل كل رابط 15 دقيقة. اسحب الصفحة لأسفل للحصول على روابط جديدة.", "Her bağlantı 15 dakika çalışır. Yenileri için sayfayı aşağı çekin."),
    facts: links.map((l): Fact => (l.href ? { label: word(c, FILE_NAMES, l.kind), value: l.href, kind: "link", shown: c.w("Download", "تنزيل", "İndir") } : { label: word(c, FILE_NAMES, l.kind), value: c.w("Not available", "غير متاح", "Kullanılamıyor") })),
  };
}

const isNewest = async (c: AdminContent, build: Build) => (await c.store.listBuildsByApp(build.appId, 1, "all"))[0]?.id === build.id;

const RERUN = "The build is queued again.";
const RERUN_FAILED: Record<string, string> = {
  setup_incomplete: "The build can't run: the app setup isn't complete.",
  license_inactive: "The build can't run: the app's plan isn't active.",
  build_running: "The build can't run: another build is in progress.",
  version_too_low: "The build can't run: a newer version was built since.",
  invalid_config: "The build can't run: some app details aren't valid.",
  samples: "The build can't run: the app still has sample entries. The client removes them, or edits them to make them theirs, before it goes to the stores.",
};
const RERUN_GONE = "The build can't run: its app isn't there any more.";
const CLOSED = "Marked as not finished. The client can start it again, and was emailed.";

export const builds: AdminCollection = {
  id: "builds",
  icon: "build",
  group: "clients",
  permission: "view",
  change: "builds.manage",
  modern: true,
  searches: true,
  label: (c) => c.w("Build queue", "قائمة البناء", "Derleme kuyruğu"),
  empty: (c) => c.w("No builds here.", "لا توجد عمليات بناء هنا.", "Burada derleme yok."),
  head: async (c) => {
    // The last 7 days at a glance, whatever is listed.
    const week = buildStats(await c.store.listBuildsSince(new Date(c.now.getTime() - 7 * 86_400_000)), c.now, 7);
    const to = (filter: BuildStatus) => ({ collection: "builds", filter });
    return [
      {
        title: null,
        tone: "info",
        text: c.w(
          "The build pipeline picks up queued builds from GET /api/v1/builds/queue and reports progress back. A build that reports nothing for hours has stopped: mark it as not finished so the client can start it again.",
          "يأخذ نظام البناء العمليات المنتظرة من GET /api/v1/builds/queue ويبلّغ عن تقدّمها. العملية التي لا تبلّغ بشيء لساعات تكون قد توقفت: علّمها بأنها لم تكتمل ليبدأها العميل من جديد.",
          "Derleme sistemi bekleyen derlemeleri GET /api/v1/builds/queue adresinden alır ve ilerlemeyi bildirir. Saatlerce bir şey bildirmeyen derleme durmuştur: müşteri yeniden başlatabilsin diye tamamlanmadı olarak işaretleyin.",
        ),
      },
      {
        title: c.w("The last 7 days", "آخر 7 أيام", "Son 7 gün"),
        tiles: [
          { label: c.w("Queued", "في الانتظار", "Kuyrukta"), value: count(c, week.queued), to: to("queued") },
          { label: word(c, BUILD, "building"), value: count(c, week.running), to: to("building") },
          { label: word(c, BUILD, "failed"), value: count(c, week.failed), tone: week.failed ? "bad" : undefined, to: to("failed") },
          { label: word(c, BUILD, "ready"), value: count(c, week.ready), tone: "good", to: to("ready") },
          { label: c.w("Success rate", "نسبة النجاح", "Başarı oranı"), value: week.successRate === null ? "-" : `${week.successRate}%` },
        ],
      },
    ];
  },
  filters: (c) => [{ value: "queued", label: c.w("Queued", "في الانتظار", "Kuyrukta") }, ...choices(c, BUILD, ["building", "failed", "ready"])],
  pages: async (c, query) => {
    const only = (["queued", "building", "failed", "ready"] as const).find((s) => s === query.filter);
    // The queue reads oldest first, like the pipeline; finished builds newest first.
    const found = await c.store.listBuilds({ status: only, limit: 200, newestFirst: only !== "queued" && only !== "building" });
    const clients = await lookUp(found.map((b) => b.clientId), (id) => c.store.getClientById(id));
    const users = await lookUp([...clients.values()].flatMap((x) => (x ? [x.userId] : [])), (id) => c.store.getUserById(id));
    const apps = await lookUp(found.map((b) => b.appId), (id) => c.store.getAppById(id));
    return paged(
      found.map((b): Row => {
        const owner = clients.get(b.clientId);
        return {
          id: b.id,
          title: appName(c, apps.get(b.appId)),
          subtitle: joined(c, [(owner && users.get(owner.userId)?.name) || unknownClient(c), `#${b.number} · ${b.versionName} (${b.versionCode})`]),
          status: buildStatus(c, b),
          meta: [
            isStalled(b, c.now) ? c.w("Stalled: no report for hours", "متوقفة: لا تقارير منذ ساعات", "Takıldı: saatlerdir bilgi yok") : null,
            b.autoPublish ? c.w("Auto-publish", "نشر تلقائي", "Otomatik yayın") : null,
            dayTime(c, b.finishedAt ?? b.startedAt ?? b.createdAt),
          ],
          words: [b.id],
        };
      }),
      query,
    );
  },
  detail: async (c, id) => {
    const b = await c.store.getBuild(id);
    if (!b) return null;
    const [{ user }, app, newest] = await Promise.all([ownerOf(c, b.clientId), c.store.getAppById(b.appId), isNewest(c, b)]);
    const open = b.status === "queued" || b.status === "building";
    const mac = waitsForMac(b) ? b.release!.macWait! : null;
    const cause = mac ? null : adminFailureDetail(b);
    return {
      title: `${appName(c, app)} · #${b.number}`,
      subtitle: `${b.versionName} (${b.versionCode})`,
      status: buildStatus(c, b),
      actions: open
        ? [
            {
              id: "close",
              label: c.w("Mark as not finished", "تعليم بأنها لم تكتمل", "Tamamlanmadı olarak işaretle"),
              confirm: c.w("Close this build? The client can start it again, and gets an email that it didn't finish.", "إغلاق عملية البناء هذه؟ يمكن للعميل بدؤها من جديد، ويصله بريد بأنها لم تكتمل.", "Bu derleme kapatılsın mı? Müşteri yeniden başlatabilir ve tamamlanmadığına dair bir e-posta alır."),
            },
          ]
        : newest && app
          ? [{ id: "rerun", label: c.w("Run again", "تشغيل مرة أخرى", "Yeniden çalıştır"), confirm: c.w(`Build version ${b.versionName} again?`, `بناء الإصدار ${b.versionName} مرة أخرى؟`, `Sürüm ${b.versionName} yeniden derlensin mi?`) }]
          : [],
      sections: [
        isStalled(b, c.now) ? { title: null, tone: "warn", text: c.w("Stalled: no report for hours", "متوقفة: لا تقارير منذ ساعات", "Takıldı: saatlerdir bilgi yok") } : { title: null },
        mac
          ? {
              title: null,
              tone: "info",
              text: c.w(
                `GitHub had no Mac for it ${mac.times === 1 ? "once" : `${mac.times} times`} since ${dayTime(c, mac.since)}. It asks again by itself.`,
                `لم يتوفر لدى GitHub جهاز Mac لها منذ ${dayTime(c, mac.since)} (عدد المرات: ${mac.times}). تُعاد المحاولة تلقائيًا.`,
                `GitHub'da ${dayTime(c, mac.since)} tarihinden beri ${mac.times} kez Mac bulunamadı. Kendiliğinden yeniden ister.`,
              ),
            }
          : { title: null },
        b.status === "failed" ? { title: null, tone: "bad", text: c.k(failureReason(b)) } : b.message ? { title: null, tone: "info", text: c.k(b.message) } : { title: null },
        {
          title: null,
          facts: [
            { label: c.w("Client", "العميل", "Müşteri"), value: user?.name ?? unknownClient(c), to: { collection: "clients", item: b.clientId } },
            { label: c.w("App", "التطبيق", "Uygulama"), value: appName(c, app), to: { collection: "client-apps", item: b.appId, parent: b.clientId } },
            fact(c.w("Auto-publish", "نشر تلقائي", "Otomatik yayın"), b.autoPublish ? yes(c) : null),
            fact(c.w("Queued", "بدأ الانتظار", "Kuyruğa girdi"), dayTime(c, b.createdAt)),
            fact(c.w("Started", "بدأ البناء", "Başladı"), dayTime(c, b.startedAt)),
            fact(c.w("Finished", "انتهى", "Bitti"), dayTime(c, b.finishedAt)),
            fact(c.w("Took", "استغرق", "Süre"), took(c, b.startedAt, b.finishedAt)),
            fact(c.w("Build ID", "رقم عملية البناء", "Derleme kimliği"), b.id, "code"),
          ],
        },
        cause || b.logUrl
          ? {
              title: c.w("Cause", "السبب", "Neden"),
              text: cause ? c.k(cause) : null,
              facts: [fact(c.w("Build log", "سجل البناء", "Derleme günlüğü"), b.logUrl, "link"), cause ? fact(c.w("What the build printed", "ما كتبه البناء", "Derlemenin yazdıkları"), b.failure?.log, "code") : null],
            }
          : { title: null },
        buildFiles(c, b),
      ],
    };
  },
  acts: {
    close: { action: told(markBuildFailedAction, () => good(CLOSED)), data: (_c, id, _v, form) => form.set("buildId", id) },
    rerun: {
      action: told(rerunBuildAction, (to) => (to.has("rerun") ? wrong(RERUN_FAILED[to.get("rerun")!] ?? "The build can't run.") : to.get("done") === "rerun" ? good(RERUN) : to.get("done") === "rerun-failed" ? wrong(RERUN_GONE) : undefined)),
      data: async (c, id, _v, form) => {
        const b = await c.store.getBuild(id);
        form.set("clientId", b?.clientId ?? "");
        form.set("appId", b?.appId ?? "");
        form.set("buildId", id);
      },
    },
  },
};

const REQUEST: Words = {
  pending: ["Waiting", "في الانتظار", "Bekliyor"],
  approved: ["Approved", "تمت الموافقة", "Onaylandı"],
  rejected: ["Rejected", "مرفوض", "Reddedildi"],
};
const REQUEST_TONES = { pending: "warn", approved: "success", rejected: "neutral" } as const;
const ASKED: Words = { keystore: ["Android upload key", "مفتاح رفع أندرويد", "Android yükleme anahtarı"], ipa: ["iOS build (.ipa)", "ملف iPhone (.ipa)", "iOS dosyası (.ipa)"] };
const VARIANTS: Words = { courier: ["couriers' or drivers' app", "تطبيق المندوبين أو السائقين", "kurye veya sürücü uygulaması"], vendor: ["vendors' app", "تطبيق البائعين", "satıcı uygulaması"], staff: ["staff app", "تطبيق الموظفين", "personel uygulaması"] };
const fileAsked = (c: AdminContent, r: Pick<FileRequest, "kind" | "variant">) => `${word(c, ASKED, r.kind)}${r.variant === "app" ? "" : ` (${word(c, VARIANTS, r.variant)})`}`;

async function planOf(c: AdminContent, r: FileRequest): Promise<Status> {
  const app = await c.store.getAppById(r.appId);
  if (!app || !(await appPlanActive(c.store, app, c.now))) return status(c.w("No running plan", "لا توجد باقة سارية", "Geçerli plan yok"), "danger");
  const [license, trial, plans] = await Promise.all([c.store.getLicenseForApp(app.clientId, app.id), appTrial(c.store, app), effectivePlans(c.store)]);
  const name = license?.plan ? planName(license.plan, plans) : c.w("active", "سارية", "etkin");
  return status([`${trial ? c.w("Free trial", "فترة تجريبية", "Ücretsiz deneme") : c.w("Plan", "الباقة", "Plan")}: ${name}`, planEnd(c, license?.expiresAt)].filter(Boolean).join(c.lang === "ar" ? "، " : ", "), "success");
}

const openText = (c: AdminContent, r: FileRequest) =>
  r.status === "approved" && r.openUntil
    ? r.openUntil > c.now
      ? c.w(`Open until ${dayTime(c, r.openUntil)}`, `مفتوح حتى ${dayTime(c, r.openUntil)}`, `${dayTime(c, r.openUntil)} tarihine kadar açık`)
      : c.w(`Closed ${dayTime(c, r.openUntil)}`, `أُغلق ${dayTime(c, r.openUntil)}`, `${dayTime(c, r.openUntil)} tarihinde kapandı`)
    : null;

const APPROVED = `Approved: they can download the file for ${FILE_OPEN_DAYS} days, and were emailed.`;
const REJECTED = "Rejected: the file stays closed, and they were emailed.";
const answers = (to: FileRequestStatus) => ({
  action: told(saves(answerFileRequestAction), (at) => (at.get("answered") === "approved" ? good(APPROVED) : at.get("answered") === "rejected" ? good(REJECTED) : undefined)),
  data: (_c: AdminContent, _id: string, _v: Record<string, string>, form: FormData) => form.set("status", to),
});

/** 316 The Android upload key and the iPhone app's file, given only when the team says yes. */
export const fileRequests: AdminCollection = {
  id: "file-requests",
  icon: "key",
  group: "clients",
  permission: "view",
  change: "builds.manage",
  modern: true,
  searches: true,
  label: (c) => c.w("File requests", "طلبات الملفات", "Dosya istekleri"),
  empty: (c) => c.w("No requests here.", "لا توجد طلبات هنا.", "Burada istek yok."),
  waits: (c) => c.store.countFileRequests("pending"),
  head: async (c) => [
    {
      title: null,
      tone: "info",
      text: c.w(
        `Clients asking for their Android upload key or their iPhone app's file (.ipa). With these an app can be updated without Yallapp, so nobody but our team can download them until you approve a request. An approved file opens for ${FILE_OPEN_DAYS} days; the client is emailed either way.`,
        `عملاء يطلبون مفتاح رفع أندرويد أو ملف تطبيق iPhone ‏(.ipa). بهذه الملفات يمكن تحديث التطبيق بدون Yallapp، لذلك لا ينزّلها غير فريقنا حتى توافق على الطلب. الملف الموافق عليه يُفتح ${FILE_OPEN_DAYS} أيام، ويصل العميل بريد في الحالتين.`,
        `Android yükleme anahtarını ya da iPhone uygulamasının dosyasını (.ipa) isteyen müşteriler. Bunlarla bir uygulama Yallapp olmadan güncellenebilir; bu yüzden siz bir isteği onaylayana kadar ekibimizden başka kimse indiremez. Onaylanan dosya ${FILE_OPEN_DAYS} gün açık kalır; müşteriye her iki durumda da e-posta gider.`,
      ),
    },
  ],
  filters: (c) => [{ value: "pending", label: c.w("To answer", "تنتظر الرد", "Yanıtlanacaklar") }, ...choices(c, REQUEST, ["approved", "rejected"])],
  pages: async (c, query) => {
    const only = (["pending", "approved", "rejected"] as const).find((s) => s === query.filter);
    const listed = await c.store.listFileRequests(only ? [only] : [], 200);
    const apps = await lookUp(listed.map((r) => r.appId), (id) => c.store.getAppById(id));
    // Oldest first while they wait, so nobody is forgotten.
    return paged(
      (only === "pending" ? [...listed].reverse() : listed).map((r): Row => ({
        id: r.id,
        title: fileAsked(c, r),
        subtitle: joined(c, [appName(c, apps.get(r.appId)), r.askedName]),
        status: status(word(c, REQUEST, r.status), REQUEST_TONES[r.status]),
        meta: [dayTime(c, r.askedAt), openText(c, r)],
        waiting: r.status === "pending",
        words: [r.askedBy],
      })),
      query,
    );
  },
  detail: async (c, id) => {
    const r = await c.store.getFileRequest(id);
    if (!r) return null;
    const [app, plan] = await Promise.all([c.store.getAppById(r.appId), planOf(c, r)]);
    const reply = field.long("answer", c.w("What to tell the client (optional; they read it with the answer)", "ما تقوله للعميل (اختياري، يقرؤه مع الرد)", "Müşteriye ne söylensin (isteğe bağlı; yanıtla birlikte okur)"), { max: NOTE_MAX });
    return {
      title: fileAsked(c, r),
      subtitle: appName(c, app),
      status: status(word(c, REQUEST, r.status), REQUEST_TONES[r.status]),
      actions:
        r.status !== "pending"
          ? []
          : [
              { id: "approve", label: c.w("Approve", "موافقة", "Onayla"), tone: "primary", confirm: c.w(`Approved, they can download it for ${FILE_OPEN_DAYS} days.`, `بعد الموافقة يمكنه تنزيل الملف ${FILE_OPEN_DAYS} أيام.`, `Onaylanınca dosyayı ${FILE_OPEN_DAYS} gün indirebilirler.`), fields: [reply] },
              { id: "reject", label: c.w("Reject", "رفض", "Reddet"), tone: "danger", fields: [reply] },
            ],
      sections: [
        {
          title: null,
          facts: [
            { label: c.w("App", "التطبيق", "Uygulama"), value: appName(c, app), to: { collection: "client-apps", item: r.appId, parent: r.clientId } },
            { label: c.w("Plan", "الباقة", "Plan"), value: plan.label, tone: plan.tone },
            { label: c.w("Asked by", "صاحب الطلب", "İsteyen"), value: r.askedName, to: { collection: "clients", item: r.clientId } },
            fact(c.w("Email", "البريد", "E-posta"), r.askedBy, "email"),
            fact(c.w("Asked", "وقت الطلب", "İstendi"), dayTime(c, r.askedAt)),
            r.answeredAt ? fact(word(c, REQUEST, r.status), `${dayTime(c, r.answeredAt)} · ${r.answeredBy ?? c.w("unknown", "غير معروف", "bilinmiyor")}`) : null,
            fact(c.w("The file", "الملف", "Dosya"), openText(c, r)),
            r.downloads ? fact(c.w("Downloaded", "مرات التنزيل", "İndirilme"), c.w(`${r.downloads === 1 ? "once" : `${r.downloads} times`}, last ${dayTime(c, r.downloadedAt)}`, `${r.downloads}، آخرها ${dayTime(c, r.downloadedAt)}`, `${r.downloads} kez, son: ${dayTime(c, r.downloadedAt)}`)) : null,
          ],
        },
        r.note ? { title: c.w("What for", "سبب الطلب", "Ne için"), text: r.note } : { title: null },
        r.answer ? { title: c.w("We told them", "ردّنا عليه", "Onlara dediğimiz"), text: r.answer } : { title: null },
      ],
    };
  },
  acts: { approve: answers("approved"), reject: answers("rejected") },
};

export const buildsSays: Says[] = [
  [CLOSED, "عُلّمت بأنها لم تكتمل. يمكن للعميل بدؤها من جديد، ووصله بريد بذلك.", "Tamamlanmadı olarak işaretlendi. Müşteri yeniden başlatabilir; kendisine e-posta gönderildi."],
  [RERUN, "أُضيفت عملية البناء إلى القائمة من جديد.", "Derleme yeniden kuyruğa alındı."],
  [RERUN_FAILED.setup_incomplete!, "لا يمكن البناء: إعداد التطبيق غير مكتمل.", "Derleme çalışamıyor: uygulama kurulumu tamamlanmadı."],
  [RERUN_FAILED.license_inactive!, "لا يمكن البناء: باقة التطبيق غير سارية.", "Derleme çalışamıyor: uygulamanın planı etkin değil."],
  [RERUN_FAILED.build_running!, "لا يمكن البناء: توجد عملية بناء أخرى جارية.", "Derleme çalışamıyor: başka bir derleme sürüyor."],
  [RERUN_FAILED.version_too_low!, "لا يمكن البناء: بُني إصدار أحدث بعدها.", "Derleme çalışamıyor: o zamandan beri daha yeni bir sürüm derlendi."],
  [RERUN_FAILED.invalid_config!, "لا يمكن البناء: بعض بيانات التطبيق غير صحيحة.", "Derleme çalışamıyor: bazı uygulama bilgileri geçerli değil."],
  [RERUN_FAILED.samples!, "لا يمكن البناء: ما زالت في التطبيق بيانات تجريبية. يحذفها العميل أو يعدّلها لتصبح بياناته قبل إرسال التطبيق إلى المتاجر.", "Derleme çalışamıyor: uygulamada hâlâ örnek kayıtlar var. Mağazalara gitmeden önce müşteri bunları siler ya da kendi bilgileriyle değiştirir."],
  ["The build can't run.", "لا يمكن البناء.", "Derleme çalışamıyor."],
  [RERUN_GONE, "لا يمكن البناء: التطبيق لم يعد موجودًا.", "Derleme çalışamıyor: uygulaması artık yok."],
  ["This build stopped without finishing, so nothing was published. Start it again with Try again.", "توقفت عملية البناء قبل أن تكتمل ولم يُنشر شيء. ابدأها من جديد.", "Bu derleme bitmeden durdu, hiçbir şey yayınlanmadı. Yeniden başlatın."],
  ["The build didn't finish.", "لم تكتمل عملية البناء.", "Derleme tamamlanmadı."],
  // The technical cause (lib/builds/failures.ts ADMIN_TEXT): "<code> (<stage>): <text>".
  [
    "{}: GitHub had no macOS runner for the iOS job: it waited in the queue and GitHub cancelled it before any step ran. Not a build failure: the iPhone app goes back to the queue by itself until GitHub has a Mac. If it takes more than a day, look at GitHub › Actions (macOS capacity, the account's spending limit or concurrency).",
    "{}: لم يتوفر لدى GitHub جهاز macOS لتطبيق iPhone، فانتظر في القائمة ثم ألغاه GitHub قبل أن تبدأ أي خطوة. ليس خطأ في البناء: يعود تطبيق iPhone إلى القائمة تلقائيًا حتى يتوفر جهاز. إذا زاد على يوم، راجع GitHub › Actions (سعة macOS، وحد إنفاق الحساب، وعدد العمليات المتزامنة).",
    "{}: GitHub'da iOS işi için macOS makinesi yoktu: kuyrukta bekledi ve hiçbir adım çalışmadan GitHub iptal etti. Derleme hatası değil: GitHub'da bir Mac olana kadar iPhone uygulaması kendiliğinden kuyruğa döner. Bir günden uzun sürerse GitHub › Actions'a bakın (macOS kapasitesi, hesabın harcama sınırı ya da eşzamanlılık).",
  ],
  ["{}: Apple refused to register the App ID: the bundle ID belongs to another team.", "{}: رفضت Apple تسجيل معرّف التطبيق لأن bundle ID يخص فريقًا آخر.", "{}: Apple, App ID'yi kaydetmeyi reddetti: bundle ID başka bir ekibe ait."],
  ["{}: fastlane couldn't create a distribution certificate: the Apple team has the most it may have.", "{}: لم يستطع fastlane إنشاء شهادة توزيع لأن فريق Apple وصل إلى الحد الأقصى.", "{}: fastlane dağıtım sertifikası oluşturamadı: Apple ekibi izin verilen sayıya ulaşmış."],
  ["{}: The upload found no app record with this bundle ID in App Store Connect.", "{}: لم يجد الرفع تطبيقًا بهذا الـ bundle ID في App Store Connect.", "{}: Yükleme, App Store Connect'te bu bundle ID ile bir uygulama kaydı bulamadı."],
  // File requests.
  [APPROVED, `تمت الموافقة: يمكنهم تنزيل الملف ${FILE_OPEN_DAYS} أيام، ووصلهم بريد بذلك.`, `Onaylandı: dosyayı ${FILE_OPEN_DAYS} gün indirebilirler; kendilerine e-posta gönderildi.`],
  [REJECTED, "تم الرفض: يبقى الملف مغلقًا، ووصلهم بريد بذلك.", "Reddedildi: dosya kapalı kalır; kendilerine e-posta gönderildi."],
  ["Choose Approve or Reject.", "اختر الموافقة أو الرفض.", "Onayla ya da Reddet'i seçin."],
  ["This request was already answered.", "تم الرد على هذا الطلب من قبل.", "Bu istek zaten yanıtlandı."],
];
