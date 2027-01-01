import { updateCallAction } from "@/app/actions/admin-account-managers";
import { closeAccountDeletionAction } from "@/app/actions/admin-account-deletion";
import { setCrashStatusAction } from "@/app/actions/admin-crashes";
import { purgeDeletedAppAction, restoreDeletedAppAction } from "@/app/actions/admin-deleted-apps";
import { DELETION_DAYS, DELETION_WAIT_DAYS } from "../../../account/deletion";
import { deletionDueAt } from "../../../account/purge";
import { callRows } from "../../../admin/calls";
import { DELETED_APP_DONE } from "../../../admin/client-page";
import { APP_RESTORE_DAYS } from "../../../apps/deletion";
import type { AccountDeletionRequest, AccountDeletionStatus, AppDeletion, AppDeletionStatus, CrashIssue } from "../../../data/types";
import { count, day, dayTime, fact, field, idOf, joined, saves } from "../../../owner/content/build";
import type { Section } from "../../../owner/content/types";
import { receiptFilename } from "../../../receipts/build";
import { renderReceiptPdf, type ReceiptDocument } from "../../../receipts/pdf";
import { money, status } from "../build";
import type { AdminArea, AdminCollection, AdminContent } from "../types";
import { appName, callStatus, none, onList, told, UUID } from "./clients-kit";
import { CLIENT_TOOLS_SAYS } from "./clients-says";

/** 326 Admin › Calls, Crashes, Account deletion and Deleted apps. */

const DAY = 86_400_000;
const ofClients = { group: "clients", permission: "view", modern: true } as const;
const by = (c: AdminContent, who: string | null) => who ?? c.w("unknown", "غير معروف", "bilinmiyor");

/* ------------------------------------------------------------ calls */

const calls: AdminCollection = {
  ...ofClients,
  id: "calls",
  icon: "call",
  change: "clients.edit",
  label: (c) => c.w("Calls", "المكالمات", "Görüşmeler"),
  empty: (c) => c.w("No calls asked for.", "لم تُطلب أي مكالمة.", "Görüşme istenmedi."),
  waits: async (c) => (await c.store.listAccountManagerCalls({ statuses: ["requested"], fromDate: c.now.toISOString().slice(0, 10), limit: 200 })).length,
  head: async (c) => [
    {
      title: null,
      tone: "info",
      text: c.w(
        "Calls clients asked for with their account manager in Yallapp Business, at the manager's free times. Confirm each one, or move it and tell the client.",
        "مكالمات طلبها العملاء مع مدير حسابهم من Yallapp Business في أوقات فراغه. أكّد كل مكالمة، أو غيّر موعدها وأخبر العميل.",
        "Müşterilerin Yallapp Business'tan hesap yöneticileriyle, yöneticinin boş saatlerinde istediği görüşmeler. Her birini onayla ya da ertele ve müşteriye haber ver.",
      ),
    },
  ],
  filters: (c) => [
    { value: "requested", label: c.w("Waiting for an answer", "بانتظار الرد", "Yanıt bekleyen") },
    { value: "answered", label: c.w("Answered", "تم الرد عليها", "Yanıtlanan") },
  ],
  // From today, soonest first.
  list: async (c) => {
    const rows = await callRows(c.store, await c.store.listAccountManagerCalls({ fromDate: c.now.toISOString().slice(0, 10), statuses: ["requested", "confirmed", "moved"], limit: 300 }));
    return rows.map(({ call, clientName, managerName, timezone }) => ({
      id: String(call.id),
      title: `${day(c, `${call.date}T00:00:00Z`)} ${call.time}`,
      subtitle: clientName,
      status: callStatus(c, call.status),
      waiting: call.status === "requested",
      meta: [timezone, c.w(`Asked by ${call.requesterName} for ${managerName}`, `طلبها ${call.requesterName} مع ${managerName}`, `${call.requesterName}, ${managerName} ile istedi`), call.note],
      filters: [call.status === "requested" ? "requested" : "answered"],
    }));
  },
  detail: async (c, id) => {
    const n = idOf(id);
    const call = n ? await c.store.getAccountManagerCall(n) : null;
    if (!call) return null;
    const [row] = await callRows(c.store, [call]);
    const open = call.status !== "cancelled";
    return {
      title: `${day(c, `${call.date}T00:00:00Z`)} ${call.time}`,
      subtitle: row!.timezone,
      status: callStatus(c, call.status),
      sections: [
        {
          title: null,
          facts: [
            { label: c.w("Client", "العميل", "Müşteri"), value: row!.clientName, to: { collection: "clients", item: call.clientId } },
            fact(c.w("Asked by", "طلبها", "İsteyen"), call.requesterName),
            fact(c.w("Account manager", "مدير الحساب", "Hesap yöneticisi"), row!.managerName),
            fact(c.w("Asked on", "تاريخ الطلب", "İstek tarihi"), dayTime(c, call.createdAt)),
          ],
        },
        ...(call.note ? [{ title: c.w("Note", "ملاحظة", "Not"), text: call.note }] : []),
      ],
      actions: open
        ? [
            ...(call.status !== "confirmed" ? [{ id: "confirm", label: c.w("Confirm", "تأكيد", "Onayla"), tone: "primary" as const }] : []),
            {
              id: "move",
              label: c.w("Move", "تغيير الموعد", "Ertele"),
              fields: [field.date("date", c.w("New day", "اليوم الجديد", "Yeni gün"), { required: true }), field.time("time", c.w("Time", "الوقت", "Saat"), { required: true, hint: row!.timezone ? c.w(`In the manager's time zone (${row!.timezone}).`, `بتوقيت مدير الحساب (${row!.timezone}).`, `Yöneticinin saat diliminde (${row!.timezone}).`) : undefined })],
              values: { date: call.date, time: call.time },
            },
            { id: "cancel", label: c.w("Cancel the call", "إلغاء المكالمة", "Görüşmeyi iptal et"), tone: "danger" as const, confirm: c.w("Cancel this call?", "هل تريد إلغاء هذه المكالمة؟", "Bu görüşme iptal edilsin mi?") },
          ]
        : [],
    };
  },
  acts: Object.fromEntries(
    (["confirm", "move", "cancel"] as const).map((op) => [
      op,
      {
        action: told(updateCallAction, (query) => (query.has("call_error") ? { ok: false, text: query.get("call_error")! } : { ok: true, text: "Call saved." })),
        permission: "clients.edit" as const,
        data: (_c: AdminContent, _id: string, _v: Record<string, string>, form: FormData) => {
          form.set("op", op);
          form.set("back", "/admin/calls");
        },
      },
    ]),
  ),
};

/* ------------------------------------------------------------ crashes */

const crashStatus = (c: AdminContent, x: CrashIssue) => (x.status === "open" ? status(c.w("Open", "مفتوح", "Açık"), "warn") : status(c.w("Resolved", "تم حله", "Çözüldü"), "success"));

const crashes: AdminCollection = {
  ...ofClients,
  id: "crashes",
  icon: "warning",
  change: "builds.manage",
  label: (c) => c.w("Crashes", "الأعطال", "Çökmeler"),
  empty: (c) => c.w("No crashes here.", "لا توجد أعطال هنا.", "Burada çökme yok."),
  head: async (c) => [
    {
      title: null,
      tone: "info",
      text: c.w(
        "What went wrong in the apps, grouped by the error and where it happened in our code. Reports carry no personal data: names, numbers, emails, tokens and query strings are removed on the phone and again here.",
        "ما حدث من أعطال في التطبيقات، مجمّعًا حسب الخطأ ومكانه في الشيفرة. لا تحتوي التقارير على بيانات شخصية: تُحذف الأسماء والأرقام والبريد والرموز من الهاتف ثم هنا مرة أخرى.",
        "Uygulamalarda ters giden şeyler, hataya ve kodumuzda olduğu yere göre gruplanır. Raporlarda kişisel veri yoktur: adlar, numaralar, e-postalar ve belirteçler telefonda ve burada yeniden silinir.",
      ),
    },
  ],
  picksOn: "list",
  picks: async (c) => {
    if (!onList(c, "crashes")) return [];
    const ids = [...new Set((await c.store.listCrashIssues({ limit: 1000 })).map((x) => x.appId))];
    const options = (await Promise.all(ids.map(async (id) => ({ value: id, label: appName(c, await c.store.getAppById(id)) })))).sort((a, b) => a.label.localeCompare(b.label));
    return [{ name: "app", label: c.w("App", "التطبيق", "Uygulama"), value: "", options: [{ value: "", label: c.w("Every app", "كل التطبيقات", "Tüm uygulamalar") }, ...options] }];
  },
  filters: (c) => [
    { value: "open", label: c.w("Open", "مفتوحة", "Açık") },
    { value: "resolved", label: c.w("Resolved", "تم حلها", "Çözülen") },
  ],
  // The open ones first, as the website's page starts.
  list: async (c) => {
    const appId = c.picked.app || undefined;
    const issues = (await Promise.all((["open", "resolved"] as const).map((s) => c.store.listCrashIssues({ appId, status: s, limit: 200 })))).flat();
    const apps = new Map(await Promise.all([...new Set(issues.map((i) => i.appId))].map(async (id) => [id, await c.store.getAppById(id)] as const)));
    return issues.map((x) => ({
      id: x.id,
      title: x.title,
      subtitle: joined(c, [appName(c, apps.get(x.appId)), x.screen && c.w(`on ${x.screen}`, `في ${x.screen}`, `${x.screen} ekranında`), x.library]),
      status: x.status === "open" && x.fatal ? status(c.w("Stopped the app", "أوقف التطبيق", "Uygulamayı durdurdu"), "danger") : crashStatus(c, x),
      meta: [c.w(`${count(c, x.count)} ${x.count === 1 ? "report" : "reports"}`, `التقارير: ${count(c, x.count)}`, `${count(c, x.count)} rapor`), c.w(`last seen ${dayTime(c, x.lastSeenAt)}`, `آخر ظهور ${dayTime(c, x.lastSeenAt)}`, `son görülme ${dayTime(c, x.lastSeenAt)}`)],
      filters: [x.status],
      words: [x.fingerprint, ...x.versions],
    }));
  },
  detail: async (c, id) => {
    const x = UUID.test(id) ? await c.store.getCrashIssue(id) : null;
    if (!x) return null;
    const app = await c.store.getAppById(x.appId);
    return {
      title: x.title,
      subtitle: joined(c, [x.screen && c.w(`on ${x.screen}`, `في ${x.screen}`, `${x.screen} ekranında`), x.library]),
      status: crashStatus(c, x),
      sections: [
        {
          title: null,
          facts: [
            x.fatal ? { label: c.w("Effect", "الأثر", "Etki"), value: c.w("Stopped the app", "أوقف التطبيق", "Uygulamayı durdurdu"), tone: "bad" } : null,
            { label: c.w("App", "التطبيق", "Uygulama"), value: appName(c, app), ...(app ? { to: { collection: "client-apps", item: app.id, parent: app.clientId } } : {}) },
            app ? { label: c.w("Client", "العميل", "Müşteri"), value: c.w("Open the client", "فتح صفحة العميل", "Müşteriyi aç"), to: { collection: "clients", item: app.clientId } } : null,
            { label: c.w("This app's crashes", "أعطال هذا التطبيق", "Bu uygulamanın çökmeleri"), value: c.w("Show only these", "عرضها وحدها", "Yalnızca bunları göster"), to: { collection: "crashes", picks: { app: x.appId } } },
            fact(c.w("Reports", "التقارير", "Raporlar"), count(c, x.count)),
            fact(c.w("First seen", "أول ظهور", "İlk görülme"), dayTime(c, x.firstSeenAt)),
            fact(c.w("Last seen", "آخر ظهور", "Son görülme"), dayTime(c, x.lastSeenAt)),
            fact(c.w("Versions", "الإصدارات", "Sürümler"), x.versions.join(", ")),
            fact(c.w("Systems", "الأنظمة", "Sistemler"), joined(c, [x.platforms.map((p) => (p === "ios" ? "iOS" : "Android")).join(", "), x.lastOs && c.w(`last ${x.lastOs}`, `الأخير ${x.lastOs}`, `son ${x.lastOs}`)])),
          ],
        },
        { title: c.w("Stack trace", "تتبّع الخطأ", "Yığın izi"), text: x.stack || c.w("No stack trace.", "لا يوجد تتبّع.", "Yığın izi yok.") },
      ],
      actions: [x.status === "open" ? { id: "resolve", label: c.w("Mark resolved", "تحديد كمحلول", "Çözüldü olarak işaretle"), tone: "primary" } : { id: "reopen", label: c.w("Open again", "فتحه مرة أخرى", "Yeniden aç") }],
    };
  },
  acts: Object.fromEntries(
    (
      [
        ["resolve", "resolved"],
        ["reopen", "open"],
      ] as const
    ).map(([id, to]) => [
      id,
      {
        action: setCrashStatusAction,
        permission: "builds.manage" as const,
        data: (_c: AdminContent, issue: string, _v: Record<string, string>, form: FormData) => {
          form.delete("id");
          form.set("issueId", issue);
          form.set("status", to);
          form.set("back", "/admin/crashes");
        },
      },
    ]),
  ),
};

/* ------------------------------------------------------------ account deletion */

const DELETION: Record<AccountDeletionStatus, { words: readonly [string, string, string]; badge: string }> = {
  pending: { words: ["Open", "مفتوح", "Açık"], badge: "warn" },
  done: { words: ["Done", "تم", "Tamamlandı"], badge: "success" },
  cancelled: { words: ["Cancelled", "ملغى", "İptal edildi"], badge: "neutral" },
};
const overdue = (c: AdminContent, r: AccountDeletionRequest) => r.status === "pending" && r.requestedAt.getTime() + DELETION_DAYS * DAY < c.now.getTime();
const deletionStatus = (c: AdminContent, r: AccountDeletionRequest) => (overdue(c, r) ? status(c.w("Overdue", "متأخر", "Gecikti"), "danger") : status(c.w(...DELETION[r.status].words), DELETION[r.status].badge));

const accountDeletion: AdminCollection = {
  ...ofClients,
  id: "account-deletion",
  icon: "delete_forever",
  change: "clients.suspend",
  label: (c) => c.w("Account deletion", "حذف الحسابات", "Hesap silme"),
  empty: (c) => c.w("No requests here.", "لا توجد طلبات هنا.", "Burada istek yok."),
  waits: async (c) => (await c.store.listAccountDeletionRequests(["pending"], 200)).length,
  head: async (c) => [
    {
      title: null,
      tone: "info",
      text: c.w(
        `Clients who asked to delete their Yallapp account from their dashboard (confirmed with their password), oldest first. We promise to delete within ${DELETION_DAYS} days. The daily job deletes each account ${DELETION_WAIT_DAYS} days after the request (the client can cancel until then), or press Delete now. Requests by email must come from the account's own address: check that, then ask the client to confirm from their dashboard, or delete it here.`,
        `عملاء طلبوا حذف حسابهم في Yallapp من لوحة التحكم (وأكدوا بكلمة المرور)، الأقدم أولًا. نعد بالحذف خلال ${DELETION_DAYS} يومًا. تحذف المهمة اليومية كل حساب بعد ${DELETION_WAIT_DAYS} أيام من الطلب (ويمكن للعميل الإلغاء حتى ذلك الحين)، أو اضغط «الحذف الآن». الطلبات بالبريد يجب أن تأتي من عنوان الحساب نفسه: تحقق من ذلك ثم اطلب من العميل التأكيد من لوحة التحكم، أو احذفه هنا.`,
        `Panellerinden Yallapp hesaplarını silmeyi isteyen (parolalarıyla onaylayan) müşteriler, en eskisi önce. ${DELETION_DAYS} gün içinde silmeye söz veriyoruz. Günlük görev her hesabı istekten ${DELETION_WAIT_DAYS} gün sonra siler (müşteri o zamana kadar vazgeçebilir) ya da Şimdi sil'e bas. E-postayla gelen istekler hesabın kendi adresinden olmalı: bunu kontrol et, sonra müşteriden panelinden onaylamasını iste veya burada sil.`,
      ),
    },
    {
      title: c.w("What a deletion does", "ماذا يحدث عند الحذف", "Silme ne yapar"),
      lines: [
        { title: c.w("The billing records the law requires are kept: every paid plan payment, who paid, its coupon and its receipt (listed under Done, with the PDF).", "تُحفظ سجلات الفواتير التي يطلبها القانون: كل دفعة باقة ومن دفعها وكوبونها وإيصالها (تظهر ضمن الطلبات المنتهية مع ملف PDF).", "Yasanın istediği fatura kayıtları saklanır: ödenen her plan ödemesi, ödeyen, kuponu ve makbuzu (Tamamlanan altında PDF'siyle listelenir).") },
        { title: c.w("The files go: each app's Media files, its build folders on the files host (any it doesn't confirm are listed in Deleted apps and tried again daily) and the account's uploads.", "تُحذف الملفات: وسائط كل تطبيق ومجلدات نسخه على خادم الملفات (ما لم يؤكد حذفه يظهر في «التطبيقات المحذوفة» وتُعاد المحاولة يوميًا) وكل ما رفعه الحساب.", "Dosyalar gider: her uygulamanın medya dosyaları, dosya sunucusundaki derleme klasörleri (onaylanmayanlar Silinen uygulamalar'da listelenir ve her gün yeniden denenir) ve hesabın yüklemeleri.") },
        { title: c.w("The owner's user is deleted, and with it the client, its apps, licenses, builds, payments, team, sessions, two-step sign-in, content and app users. Team members keep their own sign-ins.", "يُحذف مستخدم المالك ومعه العميل وتطبيقاته وتراخيصه ونسخه ومدفوعاته وفريقه وجلساته والدخول بخطوتين والمحتوى ومستخدمو التطبيق. ويحتفظ أعضاء الفريق بحساباتهم.", "Sahibin kullanıcısı silinir; onunla birlikte müşteri, uygulamaları, lisansları, derlemeleri, ödemeleri, ekibi, oturumları, iki adımlı girişi, içeriği ve uygulama kullanıcıları da. Ekip üyeleri kendi girişlerini korur.") },
        { title: c.w("The request is marked done and the person who asked is emailed, in their language, that it was deleted.", "يُحدَّد الطلب كمنتهٍ وتصل صاحب الطلب رسالة بلغته بأن الحساب حُذف.", "İstek tamamlandı olarak işaretlenir ve isteyene kendi dilinde silindiği e-postayla bildirilir.") },
      ],
    },
  ],
  filters: (c) => [
    { value: "pending", label: c.w("Open", "مفتوحة", "Açık") },
    { value: "done", label: c.w("Done", "منتهية", "Tamamlanan") },
    { value: "cancelled", label: c.w("Cancelled", "ملغاة", "İptal edilen") },
  ],
  // The open ones first, the oldest of them on top.
  list: async (c) => {
    const [open, closed] = await Promise.all([c.store.listAccountDeletionRequests(["pending"], 200), c.store.listAccountDeletionRequests(["done", "cancelled"], 200)]);
    return [...[...open].reverse(), ...closed].map((r) => ({
      id: r.id,
      title: r.name,
      subtitle: r.email,
      status: deletionStatus(c, r),
      waiting: r.status === "pending",
      meta: [c.w(`Asked ${day(c, r.requestedAt)}`, `طلب في ${day(c, r.requestedAt)}`, `${day(c, r.requestedAt)} tarihinde istedi`), r.status === "pending" ? c.w(`deleted after ${day(c, deletionDueAt(r))}`, `يُحذف بعد ${day(c, deletionDueAt(r))}`, `${day(c, deletionDueAt(r))} sonrası silinir`) : null],
      filters: [r.status],
    }));
  },
  detail: async (c, id) => {
    const r = UUID.test(id) ? await c.store.getAccountDeletionRequest(id) : null;
    if (!r) return null;
    const client = r.status === "pending" ? await c.store.getClientById(r.clientId) : null;
    const kept = r.status === "done" ? await c.store.listKeptBillingRecords({ clientId: r.clientId, limit: 200 }) : [];
    const sections: Section[] = [
      {
        title: null,
        facts: [
          fact(c.w("Email", "البريد الإلكتروني", "E-posta"), r.email, "email"),
          client ? fact(c.w("WhatsApp", "واتساب", "WhatsApp"), client.whatsapp, "phone") : null,
          client ? { label: c.w("Client", "العميل", "Müşteri"), value: c.w("Open the client", "فتح صفحة العميل", "Müşteriyi aç"), to: { collection: "clients", item: r.clientId } } : null,
          fact(c.w("Asked", "تاريخ الطلب", "İstek tarihi"), dayTime(c, r.requestedAt)),
          r.status === "pending" ? fact(c.w("Deleted automatically after", "يُحذف تلقائيًا بعد", "Şundan sonra kendiliğinden silinir"), dayTime(c, deletionDueAt(r))) : null,
          r.status === "pending" ? { label: c.w("Promised by", "وعدنا به قبل", "Söz verilen tarih"), value: dayTime(c, new Date(r.requestedAt.getTime() + DELETION_DAYS * DAY))!, ...(overdue(c, r) ? { tone: "bad" as const } : {}) } : null,
          r.closedAt ? fact(c.w(...DELETION[r.status].words), c.w(`${dayTime(c, r.closedAt)} by ${by(c, r.closedBy)}`, `${dayTime(c, r.closedAt)} بواسطة ${by(c, r.closedBy)}`, `${dayTime(c, r.closedAt)}, ${by(c, r.closedBy)}`)) : null,
        ],
      },
      ...(r.reason ? [{ title: c.w("Reason", "السبب", "Neden"), text: r.reason }] : []),
      ...(r.teamNote ? [{ title: c.w("Our note", "ملاحظتنا", "Notumuz"), text: c.k(r.teamNote) }] : []),
    ];
    if (r.status === "pending") {
      if (!client) sections.push({ title: null, tone: "warn", text: c.w("The account is no longer in the database. Delete now closes the request and emails them.", "لم يعد الحساب موجودًا في قاعدة البيانات. «الحذف الآن» يغلق الطلب ويرسل إليهم رسالة.", "Hesap artık veritabanında yok. Şimdi sil, isteği kapatır ve onlara e-posta gönderir.") });
      else {
        const [apps, payments, team] = await Promise.all([
          c.store.listAppsByClient(client.id),
          // 291.11 As the purge keeps them: also the ones deleted from the lists.
          c.store.listPlanPayments({ clientId: client.id, status: "paid", trial: false, deleted: "with", limit: 10_000 }),
          c.store.listTeamMembers(client.id),
        ]);
        const builds = (await Promise.all(apps.map((a) => c.store.listBuildsByApp(a.id, 500, "all")))).flat();
        sections.push({
          title: c.w("What belongs to the account", "ما يخص الحساب", "Hesaba ait olanlar"),
          facts: [
            fact(c.w("User ID", "معرّف المستخدم", "Kullanıcı kimliği"), r.userId, "code"),
            fact(c.w("Client ID", "معرّف العميل", "Müşteri kimliği"), r.clientId, "code"),
            fact(c.w("Uploads folder", "مجلد الملفات المرفوعة", "Yükleme klasörü"), `assets/${r.clientId}/`, "code"),
            fact(c.w("Apps", "التطبيقات", "Uygulamalar"), apps.map((a) => `${appName(c, a)} (${a.id})`).join("\n") || none(c)),
            fact(c.w("Build folders", "مجلدات النسخ", "Derleme klasörleri"), builds.map((b) => `builds/${b.id}/`).join("\n") || none(c)),
            { label: c.w("Payments", "المدفوعات", "Ödemeler"), value: c.w(`${count(c, payments.length)} paid (kept for billing)`, `${count(c, payments.length)} مدفوعة (تُحفظ للفواتير)`, `${count(c, payments.length)} ödendi (fatura için saklanır)`), to: { collection: "client-payments", parent: client.id } },
            fact(c.w("Team", "الفريق", "Ekip"), team.length ? c.w(`${count(c, team.length)} members (they keep their own sign-ins)`, `الأعضاء: ${count(c, team.length)} (يحتفظون بحساباتهم)`, `${count(c, team.length)} üye (kendi girişlerini korurlar)`) : none(c)),
          ],
        });
      }
    }
    return {
      title: r.name,
      subtitle: r.email,
      status: deletionStatus(c, r),
      sections,
      children: kept.length ? [{ collection: "kept-payments", label: c.w("Billing records kept", "سجلات الفواتير المحفوظة", "Saklanan fatura kayıtları"), count: kept.length }] : [],
      actions:
        r.status === "pending"
          ? [
              {
                id: "delete",
                label: c.w("Delete now", "الحذف الآن", "Şimdi sil"),
                tone: "danger",
                fields: [field.switch("confirm", c.w("Delete the account now", "حذف الحساب الآن", "Hesabı şimdi sil"), { hint: c.w("Its billing records are kept, everything else is deleted, and the person who asked is emailed. This can't be undone.", "تُحفظ سجلات الفواتير ويُحذف كل شيء آخر، وتصل صاحب الطلب رسالة. لا يمكن التراجع عن ذلك.", "Fatura kayıtları saklanır, geri kalan her şey silinir ve isteyene e-posta gider. Bu geri alınamaz.") })],
              },
              { id: "cancel", label: c.w("Cancel the request", "إلغاء الطلب", "İsteği iptal et"), fields: [field.long("note", c.w("Note for the team (optional)", "ملاحظة للفريق (اختيارية)", "Ekip notu (isteğe bağlı)"), { max: 1000 })] },
            ]
          : [],
    };
  },
  acts: {
    delete: { action: deletionSaid, permission: "clients.suspend", data: (_c, _id, _v, form) => form.set("status", "done") },
    cancel: { action: deletionSaid, permission: "clients.suspend", data: (_c, _id, _v, form) => form.set("status", "cancelled") },
  },
};

/** 73 The paid payments of a deleted account, kept for billing with their receipts. */
const keptRecords = async (c: AdminContent) => {
  const request = c.parent && UUID.test(c.parent) ? await c.store.getAccountDeletionRequest(c.parent) : null;
  return request ? await c.store.listKeptBillingRecords({ clientId: request.clientId, limit: 200 }) : [];
};
const keptPayments: AdminCollection = {
  ...ofClients,
  id: "kept-payments",
  icon: "receipt_long",
  parent: "account-deletion",
  label: (c) => c.w("Billing records kept", "سجلات الفواتير المحفوظة", "Saklanan fatura kayıtları"),
  empty: (c) => c.w("No payments were kept.", "لا توجد مدفوعات محفوظة.", "Saklanan ödeme yok."),
  list: async (c) => (await keptRecords(c)).map((k) => ({ id: k.id, title: money(c, k.amountCents, k.currency), subtitle: k.receiptNumber, meta: [dayTime(c, k.paidAt), k.details.appName] })),
  detail: async (c, id) => {
    const k = (await keptRecords(c)).find((x) => x.id === id);
    if (!k) return null;
    return {
      title: money(c, k.amountCents, k.currency),
      subtitle: k.receiptNumber,
      sections: [
        {
          title: null,
          facts: [
            fact(c.w("Paid", "تاريخ الدفع", "Ödeme tarihi"), dayTime(c, k.paidAt)),
            fact(c.w("Who paid", "من دفع", "Ödeyen"), k.buyerName),
            fact(c.w("Email", "البريد الإلكتروني", "E-posta"), k.buyerEmail, "email"),
            fact(c.w("App", "التطبيق", "Uygulama"), k.details.appName),
            k.receipt ? { label: c.w("Receipt", "الإيصال", "Makbuz"), value: c.w("Receipt PDF", "الإيصال بصيغة PDF", "Makbuz PDF"), file: "receipt" } : null,
          ],
        },
      ],
    };
  },
  files: {
    // Made again from the one kept with it.
    receipt: async (c, id) => {
      const k = (await keptRecords(c)).find((x) => x.id === id);
      return k?.receipt ? { name: receiptFilename(k.receiptNumber), type: "application/pdf", content: await renderReceiptPdf(k.receipt as unknown as ReceiptDocument) } : null;
    },
  },
};

function deletionSaid(data: FormData, who: AdminContent["staff"]) {
  return told(saves(closeAccountDeletionAction), (query) => ({
    ok: true,
    text: query.get("closed") === "done" ? "The account was deleted, its billing records kept, and the person who asked was emailed." : "The request was cancelled.",
  }))(data, who);
}

/* ------------------------------------------------------------ deleted apps */

const APP_DELETION: Record<AppDeletionStatus, { words: readonly [string, string, string]; badge: string }> = {
  waiting: { words: ["Waiting", "بالانتظار", "Bekliyor"], badge: "warn" },
  purged: { words: ["Deleted for good", "حُذف نهائيًا", "Kalıcı olarak silindi"], badge: "neutral" },
  restored: { words: ["Restored", "تمت استعادته", "Geri yüklendi"], badge: "success" },
};
const appDeletionStatus = (c: AdminContent, d: AppDeletion) => status(c.w(...APP_DELETION[d.status].words), APP_DELETION[d.status].badge);
const appDeletionSaid = (action: (data: FormData) => Promise<void>) =>
  told(action, (query) => {
    const done = DELETED_APP_DONE[query.get("done") ?? ""];
    return done ? { ok: done.tone === "success", text: done.text } : null;
  });

const deletedApps: AdminCollection = {
  ...ofClients,
  id: "deleted-apps",
  icon: "restore_from_trash",
  change: "clients.suspend",
  label: (c) => c.w("Deleted apps", "التطبيقات المحذوفة", "Silinen uygulamalar"),
  empty: (c) => c.w("No apps here.", "لا توجد تطبيقات هنا.", "Burada uygulama yok."),
  waits: async (c) => (await c.store.listAppDeletions({ statuses: ["waiting"], limit: 200 })).length,
  head: async (c) => [
    {
      title: null,
      tone: "info",
      text: c.w(
        `Apps their owners deleted from the dashboard. A deleted app stops at once (its API answers not found, its WordPress license is refused) and is deleted for good ${APP_RESTORE_DAYS} days later by the daily job: its rows, its Media files, its build folders on the files host and the images only it used. Until then "Restore" brings it back as it was. Its plan payments are kept for billing either way. Apps deleted with their account are listed under Deleted for good.`,
        `تطبيقات حذفها أصحابها من لوحة التحكم. يتوقف التطبيق المحذوف فورًا (لا تجيب واجهته البرمجية ويُرفض ترخيص ووردبريس) ثم تحذفه المهمة اليومية نهائيًا بعد ${APP_RESTORE_DAYS} أيام: بياناته ووسائطه ومجلدات نسخه على خادم الملفات والصور التي يستخدمها وحده. وحتى ذلك الحين تعيده «استعادة» كما كان. وتبقى مدفوعات باقته محفوظة للفواتير في الحالتين. التطبيقات المحذوفة مع حسابها تظهر ضمن «حُذفت نهائيًا».`,
        `Sahiplerinin panelden sildiği uygulamalar. Silinen uygulama hemen durur (API'si bulunamadı yanıtı verir, WordPress lisansı reddedilir) ve ${APP_RESTORE_DAYS} gün sonra günlük görevce kalıcı olarak silinir: satırları, medya dosyaları, dosya sunucusundaki derleme klasörleri ve yalnızca onun kullandığı görseller. O zamana kadar "Geri yükle" onu olduğu gibi geri getirir. Plan ödemeleri her durumda fatura için saklanır. Hesabıyla silinen uygulamalar Kalıcı olarak silinenler altında listelenir.`,
      ),
    },
  ],
  filters: (c) => [
    { value: "waiting", label: c.w("Waiting", "بالانتظار", "Bekleyen") },
    { value: "purged", label: c.w("Deleted for good", "حُذفت نهائيًا", "Kalıcı olarak silinen") },
    { value: "restored", label: c.w("Restored", "تمت استعادتها", "Geri yüklenen") },
  ],
  list: async (c) => {
    const [waiting, closed] = await Promise.all([c.store.listAppDeletions({ statuses: ["waiting"], limit: 200 }), c.store.listAppDeletions({ statuses: ["purged", "restored"], limit: 200 })]);
    return [...waiting, ...closed].map((d) => ({
      id: d.id,
      title: d.appName,
      subtitle: d.deletedBy,
      status: appDeletionStatus(c, d),
      waiting: d.status === "waiting",
      meta: [
        c.w(`Deleted ${day(c, d.deletedAt)}`, `حُذف في ${day(c, d.deletedAt)}`, `${day(c, d.deletedAt)} tarihinde silindi`),
        d.status === "waiting" ? c.w(`for good after ${day(c, d.purgeAfter)}`, `نهائيًا بعد ${day(c, d.purgeAfter)}`, `kalıcı silme: ${day(c, d.purgeAfter)} sonrası`) : null,
        d.pendingBuilds.length ? c.w("files left on the host", "ملفات باقية على الخادم", "sunucuda dosya kaldı") : null,
      ],
      filters: [d.status],
      words: [d.appId],
    }));
  },
  detail: async (c, id) => {
    const d = UUID.test(id) ? await c.store.getAppDeletion(id) : null;
    if (!d) return null;
    return {
      title: d.appName,
      status: appDeletionStatus(c, d),
      sections: [
        {
          title: null,
          facts: [
            { label: c.w("Deleted by", "حذفه", "Silen"), value: d.deletedBy, ...(d.status === "purged" ? {} : { to: { collection: "clients", item: d.clientId } }) },
            fact(c.w("How", "كيف", "Nasıl"), d.reason === "account" ? c.w("With their account", "مع الحساب", "Hesabıyla birlikte") : c.w("By the owner", "حذفه المالك", "Sahibi sildi")),
            fact(c.w("Deleted", "تاريخ الحذف", "Silinme"), dayTime(c, d.deletedAt)),
            d.status === "waiting" ? fact(c.w("Deleted for good after", "يُحذف نهائيًا بعد", "Kalıcı silinme tarihi"), dayTime(c, d.purgeAfter)) : fact(c.w(...APP_DELETION[d.status].words), c.w(`${dayTime(c, d.closedAt)} by ${by(c, d.closedBy)}`, `${dayTime(c, d.closedAt)} بواسطة ${by(c, d.closedBy)}`, `${dayTime(c, d.closedAt)}, ${by(c, d.closedBy)}`)),
            fact(c.w("App ID", "معرّف التطبيق", "Uygulama kimliği"), d.appId, "code"),
          ],
        },
        ...(d.pendingBuilds.length
          ? [{ title: c.w("Left on the files host", "باقية على خادم الملفات", "Dosya sunucusunda kalanlar"), tone: "warn" as const, text: c.w("The daily job tries again; or delete them there by hand.", "تعيد المهمة اليومية المحاولة، أو احذفها هناك يدويًا.", "Günlük görev yeniden dener; ya da orada elle sil."), lines: d.pendingBuilds.map((b) => ({ title: `builds/${b}/` })) }]
          : []),
      ],
      actions:
        d.status === "waiting"
          ? [
              { id: "restore", label: c.w("Restore", "استعادة", "Geri yükle"), tone: "primary", confirm: c.w(`Bring ${d.appName} back as it was?`, `هل تريد استعادة ${d.appName} كما كان؟`, `${d.appName} olduğu gibi geri getirilsin mi?`) },
              { id: "purge", label: c.w("Delete now", "الحذف الآن", "Şimdi sil"), tone: "danger", fields: [field.switch("confirm", c.w("Delete its rows and files now; this can't be undone", "حذف بياناته وملفاته الآن؛ لا يمكن التراجع عن ذلك", "Satırlarını ve dosyalarını şimdi sil; bu geri alınamaz"))] },
            ]
          : [],
    };
  },
  acts: {
    restore: { action: appDeletionSaid(restoreDeletedAppAction), permission: "clients.suspend" },
    purge: { action: appDeletionSaid(purgeDeletedAppAction), permission: "clients.suspend" },
  },
};

export const clientToolsArea: AdminArea = {
  collections: [calls, crashes, accountDeletion, keptPayments, deletedApps],
  says: CLIENT_TOOLS_SAYS,
  pages: { calls: "calls", crashes: "crashes", "account-deletion": "account-deletion", "deleted-apps": "deleted-apps" },
};
