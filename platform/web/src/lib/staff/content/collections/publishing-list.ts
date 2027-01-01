import { connectPlayForAppAction, markPlaySentAction, savePublishingTeamNotesAction, updatePublishingTrackAction } from "@/app/actions/admin-publishing";
import { moveAppAccountAction } from "@/app/actions/admin-publishing-accounts";
import { appReviewNotes, publishingQueue, type WaitingVersion } from "../../../admin/publishing-queue";
import { TEAM_NOTES_MAX } from "../../../admin/quick-steps";
import { appTypeName } from "../../../app/kinds";
import { causeText } from "../../../builds/failures";
import { courierHubSetting, hubReviewCompany, hubReviewNotes, hubReviewWho } from "../../../courier-hub/review";
import { REJECTION_REASONS, type App, type Build, type PublishingAccount, type PublishingRequest, type PublishingStatus, type PublishingStore } from "../../../data/types";
import { artifactLinks } from "../../../files";
import { usesYallappFirebase } from "../../../firebase/mode";
import type { FormState } from "../../../forms";
import { smtpConfigured } from "../../../mail";
import { accountCounts, appAccountId, readAccounts } from "../../../publishing/accounts";
import { accountSteps } from "../../../publishing/account-steps";
import { onGooglePlay, PLAY_CHECK_TEXT, playKeyWait } from "../../../publishing/play-auto";
import { reviewSignIn } from "../../../publishing/review-account";
import { reviewSignInNotes } from "../../../publishing/review-mode";
import { reviewNotesFor } from "../../../publishing/review-notes";
import { publishingTeamEmail } from "../../../publishing/service";
import { checklistProgress, listingMissing, MORE_STORES, openPublishingCount, PUBLISHING_STATUSES, PUBLISHING_STORES, requestStores, statusTone, stepDone, stepsFor, trackOf } from "../../../publishing/steps";
import { count, day, dayTime, fact, field, joined, saves } from "../../../owner/content/build";
import type { Line, Option, Section } from "../../../owner/content/types";
import { choices, status, word } from "../build";
import type { AdminAct, AdminCollection, AdminContent } from "../types";
import { appName, good, ownerOf, unknownClient } from "./contracts-kit";
import { ACCOUNT_STEP, KEY_STEPS, LISTING, MODE, REASON, STEP, STORE, TRACK } from "./publishing-words";

/** 326 Admin › Publishing: the apps we publish for clients, with each store's status, the versions to send by hand and Yallapp Courier's own listing. */

const LINK: Record<PublishingStore, string> = {
  android: "https://play.google.com/store/apps/details?id=…",
  ios: "https://apps.apple.com/app/…",
  galaxy: "https://galaxystore.samsung.com/detail/…",
  huawei: "https://appgallery.huawei.com/app/…",
  xiaomi: "https://global.app.mi.com/details?id=…",
};
const SHORT: Record<PublishingStore, string> = { android: "Play", ios: "App Store", galaxy: "Galaxy", huawei: "Huawei", xiaomi: "Xiaomi" };

const trackStatus = (c: AdminContent, s: PublishingStatus) => status(word(c, TRACK, s), statusTone(s));
const noPlan = (c: AdminContent) => c.w("No paid plan", "لا توجد باقة مدفوعة", "Ücretli plan yok");
const mailFailed = (c: AdminContent) => c.w("Email to the team failed", "تعذّر إرسال البريد إلى الفريق", "Ekibe e-posta gönderilemedi");
const progressText = (c: AdminContent, p: { done: number; total: number }) => c.w(`Checklist ${p.done} of ${p.total}`, `الخطوات: ${p.done} من ${p.total}`, `Adımlar: ${p.done} / ${p.total}`);
const progressOf = (request: PublishingRequest, app: App | null) => (app ? checklistProgress(request, app) : { done: 0, total: 0, complete: false });

export const queueOf = async (c: AdminContent) => publishingQueue(c.store, await c.store.listApps(), c.now);

/** The accounts to choose from when an app moves, with how full each is. */
export const accountChoices = (c: AdminContent, accounts: readonly PublishingAccount[], counts: ReadonlyMap<string, number>): Option[] =>
  accounts.map((a) => {
    const full = c.w(`${counts.get(a.id) ?? 0} of ${a.limit}`, `${counts.get(a.id) ?? 0} من ${a.limit}`, `${counts.get(a.id) ?? 0} / ${a.limit}`);
    return { value: a.id, label: `${a.email} (${full}${a.active ? "" : c.w(", no new apps", "، لا يستقبل تطبيقات جديدة", ", yeni uygulama almıyor")})` };
  });
export const moveField = (c: AdminContent, options: Option[]) => field.select("account", c.w("Move to", "النقل إلى", "Taşınacağı hesap"), options, { required: true });

/** Why a version waits for the team, and how the client wants it out. */
function whyByHand(c: AdminContent, { app, build, wait }: WaitingVersion): string {
  if (wait === "draft") return c.w("On Google Play as a draft: send it to review in Play Console.", "على Google Play كمسودة: أرسله للمراجعة من Play Console.", "Google Play'de taslak olarak duruyor: Play Console'dan incelemeye gönderin.");
  if (wait === "failed") {
    const cause = build.failure?.stage === "upload_play" ? causeText(build.failure)?.text : null;
    return `${c.w("The upload failed.", "فشل الرفع.", "Yükleme başarısız oldu.")} ${cause ? c.k(cause) : c.w("Google Play didn't take it: the build's output says why.", "لم يقبله Google Play: السبب في سجل البناء.", "Google Play kabul etmedi: nedeni derleme çıktısında.")}`;
  }
  return app.googlePlayKeyEncrypted
    ? c.w("Made before the app had its key: upload it, or start a new build.", "بُني قبل ربط مفتاح التطبيق: ارفعه أو ابدأ بناءً جديدًا.", "Uygulamanın anahtarı yokken yapıldı: yükleyin ya da yeni bir derleme başlatın.")
    : c.w("No Google Play key yet: upload it by hand.", "لا يوجد مفتاح Google Play بعد: ارفعه يدويًا.", "Henüz Google Play anahtarı yok: elle yükleyin.");
}
function shareOf(c: AdminContent, build: Build): string | null {
  const rollout = build.release?.androidRollout;
  if (rollout === null) return c.w("Internal testing only, as the client chose", "اختبار داخلي فقط، كما اختار العميل", "Müşterinin seçtiği gibi yalnızca dahili test");
  if (rollout === undefined || rollout >= 1) return null;
  const share = `${Math.round(rollout * 100)}%`;
  return c.w(`To ${share} of users first, as the client chose`, `إلى ${share} من المستخدمين أولًا، كما اختار العميل`, `Müşterinin seçtiği gibi önce kullanıcıların ${share} kadarına`);
}
const variantName = (c: AdminContent, build: Build): string | null =>
  ({ app: null, courier: c.w("courier app", "تطبيق المندوبين", "kurye uygulaması"), vendor: c.w("vendor app", "تطبيق البائعين", "satıcı uygulaması"), staff: c.w("staff app", "تطبيق الموظفين", "personel uygulaması") })[build.variant ?? "app"];
const versionName = (c: AdminContent, v: WaitingVersion) => `${appName(c, v.app)}${variantName(c, v.build) ? ` (${variantName(c, v.build)})` : ""} · ${v.build.versionName} (${v.build.versionCode})`;
const readySince = (c: AdminContent, build: Build) => {
  const at = dayTime(c, build.finishedAt ?? build.createdAt);
  return c.w(`Ready since ${at}`, `جاهز منذ ${at}`, `${at} tarihinden beri hazır`);
};

/** A store's status, the note to the client, the reason once rejected and the link once live. */
const trackAct = (which: PublishingStore): AdminAct => ({
  action: saves(updatePublishingTrackAction),
  data: (_c, id, _v, form) => {
    form.set("appId", id);
    form.set("store", which);
  },
});

/** Google's answer about a key that is saved isn't a refusal: the page shows it, with what is left to do. */
const keyAnswer = async (data: FormData): Promise<FormState> => {
  const state = await connectPlayForAppAction({}, data);
  return !state.ok && !state.errors && state.message && Object.values(PLAY_CHECK_TEXT).includes(state.message) ? good(state.message) : state;
};
const keyAct = (intent: "save" | "check" | "remove"): AdminAct => ({
  action: keyAnswer,
  data: (_c, id, _v, form) => {
    form.set("appId", id);
    form.set("intent", intent);
  },
});
const forApp: AdminAct["data"] = (_c, id, _v, form) => form.set("appId", id);

function keySection(c: AdminContent, app: App, request: PublishingRequest): Section {
  const account = app.googlePlayKeyEncrypted ? (app.googlePlayClientEmail ?? c.w("saved", "محفوظ", "kayıtlı")) : null;
  const wait = playKeyWait(app);
  const on = account !== null && !wait;
  const state = on
    ? c.w("connected", "مربوط", "bağlı")
    : account
      ? c.w("one step left", "باقي خطوة", "bir adım kaldı")
      : onGooglePlay(app, request)
        ? c.w("to connect now", "يُربط الآن", "şimdi bağlanacak")
        : c.w("not connected", "غير مربوط", "bağlı değil");
  return {
    title: `Google Play: ${c.w("Automatic updates", "التحديثات التلقائية", "Otomatik güncellemeler")} · ${state}`,
    tone: wait ? "warn" : undefined,
    text: [
      wait ? c.k(PLAY_CHECK_TEXT[wait]) : null,
      account
        ? null
        : c.w(
            "Once per app, with its first release: then every new version goes to Google Play by itself. Google's rules don't let one Yallapp account upload every client's app, so each app has a key of its own.",
            "مرة واحدة لكل تطبيق مع أول إصدار: بعدها يُرسل كل إصدار جديد إلى Google Play تلقائيًا. لا تسمح قواعد Google بأن يرفع حساب واحد من Yallapp تطبيقات كل العملاء، لذلك لكل تطبيق مفتاحه.",
            "Uygulama başına bir kez, ilk sürümüyle: sonra her yeni sürüm Google Play'e kendiliğinden gider. Google'ın kuralları tek bir Yallapp hesabının her müşterinin uygulamasını yüklemesine izin vermez, bu yüzden her uygulamanın kendi anahtarı vardır.",
          ),
      on ? null : `${c.w("The steps", "الخطوات", "Adımlar")}\n${c.w(...KEY_STEPS(app.androidPackage ?? ""))}`,
    ]
      .filter(Boolean)
      .join("\n\n"),
    facts: [account ? fact(on ? c.w("Every new version goes to Google Play by itself with this app's key", "كل إصدار جديد يُرسل إلى Google Play تلقائيًا بمفتاح هذا التطبيق", "Her yeni sürüm bu uygulamanın anahtarıyla Google Play'e kendiliğinden gider") : c.w("This app's key", "مفتاح هذا التطبيق", "Bu uygulamanın anahtarı"), account, "code") : null],
    actions: [
      {
        id: "key-save",
        label: account ? c.w("Replace the key", "استبدال المفتاح", "Anahtarı değiştir") : c.w("Connect Google Play", "ربط Google Play", "Google Play'i bağla"),
        fields: [field.file("googlePlayFile", c.w("Key file (.json)", "ملف المفتاح (.json)", "Anahtar dosyası (.json)"), { required: true, accept: [".json"], max: 1 })],
      },
      account ? { id: "key-check", label: c.w("Check the connection", "فحص الاتصال", "Bağlantıyı kontrol et") } : null,
      account ? { id: "key-remove", label: c.w("Remove", "إزالة", "Kaldır"), tone: "danger", confirm: c.w("Remove this app's Google Play key? New versions no longer go to Google Play by themselves.", "إزالة مفتاح Google Play لهذا التطبيق؟ لن تُرسل الإصدارات الجديدة إلى Google Play تلقائيًا.", "Bu uygulamanın Google Play anahtarı kaldırılsın mı? Yeni sürümler artık Google Play'e kendiliğinden gitmez.") } : null,
    ],
  };
}

function storeSection(c: AdminContent, request: PublishingRequest, which: PublishingStore): Section {
  const track = trackOf(request, which);
  const store = word(c, STORE, which);
  return {
    title: store,
    facts: [
      { label: c.w("Status", "الحالة", "Durum"), value: word(c, TRACK, track.status), tone: trackStatus(c, track.status).tone },
      fact(c.w("Since", "منذ", "Tarihinden beri"), dayTime(c, track.updatedAt)),
      track.status === "rejected" && track.rejection ? fact(c.w("Rejection reason", "سبب الرفض", "Ret nedeni"), word(c, REASON, track.rejection)) : null,
      fact(c.w("Note to the client", "ملاحظة للعميل", "Müşteriye not"), track.note),
      fact(c.w("Link", "الرابط", "Bağlantı"), track.storeUrl, "link"),
      track.checkedAt && track.storeState ? fact("App Store Connect", joined(c, [track.storeState, c.w(`read ${dayTime(c, track.checkedAt)}`, `قُرئت ${dayTime(c, track.checkedAt)}`, `okundu: ${dayTime(c, track.checkedAt)}`)])) : null,
    ],
    actions: [
      {
        id: `store-${which}`,
        label: c.w(`Change ${store}`, `تغيير حالة ${store}`, `${store} durumunu değiştir`),
        fields: [
          field.select("status", c.w("Status", "الحالة", "Durum"), choices(c, TRACK, PUBLISHING_STATUSES), { hint: c.w("A new status is emailed to the client.", "تصل العميل رسالة بالبريد عند تغيّر الحالة.", "Yeni durum müşteriye e-postayla bildirilir.") }),
          field.url("storeUrl", c.w("Link to its store page", "رابط صفحته في المتجر", "Mağaza sayfasının bağlantısı"), { hint: LINK[which], ...(track.storeUrl ? {} : { when: { field: "status", is: ["live"] } }) }),
          field.select("rejection", c.w("Rejection reason", "سبب الرفض", "Ret nedeni"), [{ value: "", label: c.w("Choose the reason", "اختر السبب", "Nedeni seçin") }, ...choices(c, REASON, REJECTION_REASONS)], {
            when: { field: "status", is: ["rejected"] },
            hint: c.w("The client sees what it means, what to do and where, in their language. Without a reason, say why in the note.", "يرى العميل بلغته معنى السبب وما عليه فعله وأين. بدون سبب، اكتبه في الملاحظة.", "Müşteri ne anlama geldiğini, ne yapacağını ve nerede yapacağını kendi dilinde görür. Neden seçmezseniz notta yazın."),
          }),
          field.long("note", c.w("Note to the client", "ملاحظة للعميل", "Müşteriye not"), { max: 2000, hint: c.w("It goes to the client on their Publishing page and in the status email.", "تظهر للعميل في صفحة النشر وفي بريد تغيّر الحالة.", "Müşteriye Yayınlama sayfasında ve durum e-postasında gösterilir.") }),
        ],
        values: { status: track.status, note: track.note ?? "", storeUrl: track.storeUrl ?? "", rejection: track.rejection ?? "" },
      },
    ],
  };
}

const done = (c: AdminContent, yes: boolean) => status(yes ? c.w("Done", "تم", "Yapıldı") : c.w("To do", "لم يتم بعد", "Yapılacak"), yes ? "success" : "warn");
const missingText = (c: AdminContent) => c.w("Missing", "ناقص", "Eksik");
const notChosen = (c: AdminContent) => c.w("Not chosen", "لم تُختر", "Seçilmedi");

/** The sign-in the team enters in Play Console and App Store Connect, each value to copy. */
async function signInSections(c: AdminContent, app: App): Promise<Section[]> {
  const signIn = reviewSignIn(app, c.staff.deps.encryptionKey);
  if (!signIn) return [];
  const notes = signIn.kind === "code" ? reviewSignInNotes(app, "android", c.now) : signIn.notes;
  const more = await appReviewNotes(c.store, app);
  return [
    {
      title: null,
      text: c.w(
        "The App Store gets it with every build we upload (App Review Information). Google Play has no API for it: copy it into Play Console › App content › App access.",
        "يصل App Store مع كل إصدار نرفعه (App Review Information). لا يتيح Google Play ذلك برمجيًا: انسخه إلى Play Console › App content › App access.",
        "App Store bunu yüklediğimiz her sürümle alır (App Review Information). Google Play'in bunun için API'si yok: Play Console › App content › App access bölümüne kopyalayın.",
      ),
      facts: [
        fact(c.w("User name", "اسم المستخدم", "Kullanıcı adı"), signIn.who, "code"),
        fact(signIn.kind === "code" ? c.w("Fixed code", "الكود الثابت", "Sabit kod") : c.w("Password", "كلمة المرور", "Parola"), signIn.secret, "code"),
        fact(c.w("Notes", "ملاحظات", "Notlar"), notes, "code"),
        fact(c.w("Notes (customers' app)", "ملاحظات (تطبيق العملاء)", "Notlar (müşteri uygulaması)"), more?.customer, "code"),
        fact(c.w("Notes (courier app)", "ملاحظات (تطبيق المندوبين)", "Notlar (kurye uygulaması)"), more?.courier, "code"),
      ],
    },
  ];
}

export const publishing: AdminCollection = {
  id: "publishing",
  icon: "publish",
  group: "clients",
  permission: "view",
  change: "publishing.manage",
  modern: true,
  label: (c) => c.w("Publishing", "النشر", "Yayınlama"),
  empty: (c) => c.w("No apps here.", "لا توجد تطبيقات هنا.", "Burada uygulama yok."),
  waits: async (c) => openPublishingCount(await c.store.listManagedPublishingRequests()),
  head: async (c) => {
    const [{ all, tabOf, byHand }, teamEmail, smtp] = await Promise.all([queueOf(c), publishingTeamEmail(c.store), smtpConfigured(c.store)]);
    const tracks = all.filter((r) => tabOf(r) === "open").flatMap((r) => requestStores(r).map((which) => trackOf(r, which).status));
    return [
      {
        title: null,
        tone: "info",
        text: c.w(
          `Apps we publish for clients, oldest request first. Clients invite their app's publishing account (Settings › Publishing accounts; without one, ${teamEmail}) to their store accounts; a new status emails them.`,
          `التطبيقات التي ننشرها للعملاء، الأقدم طلبًا أولًا. يدعو العميل حساب النشر الخاص بتطبيقه (الإعدادات › حسابات النشر، وبدونه ${teamEmail}) إلى حساباته في المتاجر، ويصله بريد عند تغيّر الحالة.`,
          `Müşteriler için yayınladığımız uygulamalar, en eski istek önce. Müşteriler uygulamalarının yayın hesabını (Ayarlar › Yayın hesapları; yoksa ${teamEmail}) mağaza hesaplarına davet eder; yeni durum onlara e-postayla bildirilir.`,
        ),
      },
      smtp
        ? { title: null }
        : {
            title: null,
            tone: "warn",
            text: c.w("Email isn't set up. New requests aren't emailed to the publishing team, and clients don't get their emails.", "البريد غير مُعدّ. لا تصل الطلبات الجديدة إلى فريق النشر بالبريد، ولا تصل العملاء رسائلهم.", "E-posta ayarlanmadı. Yeni istekler yayın ekibine e-postayla gitmez ve müşteriler e-postalarını almaz."),
          },
      {
        title: c.w("Open requests by store status", "الطلبات الجارية حسب حالة المتجر", "Mağaza durumuna göre açık istekler"),
        tiles: PUBLISHING_STATUSES.map((s) => ({ label: word(c, TRACK, s), value: count(c, tracks.filter((t) => t === s).length) })),
      },
      byHand.length
        ? {
            title: `${c.w("To send on Google Play", "إصدارات تُرسل إلى Google Play", "Google Play'e gönderilecekler")} (${count(c, byHand.length)})`,
            lines: byHand.map((v) => ({ title: versionName(c, v), detail: whyByHand(c, v), to: { collection: "publishing-versions", item: v.build.id } })),
          }
        : { title: null },
      {
        title: null,
        facts: [
          smtp ? null : { label: c.w("Email settings", "إعدادات البريد", "E-posta ayarları"), value: c.w("Set up SMTP", "إعداد SMTP", "SMTP'yi ayarla"), to: { collection: "settings-email" } },
          { label: "Yallapp Courier", value: c.w("Its own listing, and the reviewers' sign-in", "صفحته في المتاجر وحساب المراجعين", "Kendi mağaza sayfası ve inceleyen girişi"), to: { collection: "publishing-courier" } },
          { label: c.w("Publishing accounts", "حسابات النشر", "Yayın hesapları"), value: c.w("Open", "فتح", "Aç"), to: { collection: "publishing-accounts" } },
        ],
      },
    ];
  },
  filters: (c) => [
    { value: "open", label: c.w("In progress", "جارية", "Devam edenler") },
    { value: "live", label: c.w("Live everywhere", "منشورة في كل المتاجر", "Her yerde yayında") },
    { value: "unpaid", label: c.w("Waiting for a plan", "تنتظر الباقة", "Plan bekleyenler") },
  ],
  list: async (c) => {
    const [{ all, tabOf }, accounts, teamEmail] = await Promise.all([queueOf(c), readAccounts(c.store, true), publishingTeamEmail(c.store)]);
    return Promise.all(
      all.map(async (r) => {
        const [{ user }, app] = await Promise.all([ownerOf(c, r.clientId), c.store.getAppById(r.appId)]);
        const account = app ? accounts.find((a) => a.id === appAccountId(app)) : null;
        const unpaid = tabOf(r) === "unpaid";
        return {
          id: r.appId,
          title: appName(c, app),
          subtitle: joined(c, [user?.name ?? unknownClient(c), app ? c.k(appTypeName(app)) : null]),
          status: r.teamEmailFailedAt ? status(mailFailed(c), "danger") : unpaid ? status(noPlan(c), "warn") : r.readyAt ? status(c.w("Ready", "جاهز", "Hazır"), "success") : status(progressText(c, progressOf(r, app))),
          meta: [
            ...requestStores(r).map((which) => `${SHORT[which]}: ${word(c, TRACK, trackOf(r, which).status)}`),
            r.teamEmailFailedAt && unpaid ? noPlan(c) : null,
            c.w(`Asked ${day(c, r.requestedAt)}`, `طُلب ${day(c, r.requestedAt)}`, `İstendi: ${day(c, r.requestedAt)}`),
            account?.email ?? teamEmail,
          ],
          filters: [tabOf(r)],
          words: [user?.email],
        };
      }),
    );
  },
  detail: async (c, id) => {
    const request = (await c.store.listManagedPublishingRequests()).find((r) => r.appId === id);
    if (!request) return null;
    const [{ client, user }, app, events, accounts, teamEmail, apps] = await Promise.all([ownerOf(c, request.clientId), c.store.getAppById(id), c.store.listPublishingEvents(id), readAccounts(c.store, true), publishingTeamEmail(c.store), c.store.listApps()]);
    const builds = app ? await c.store.listBuildsByApp(app.id, 20, "all") : [];
    const account = app ? (accounts.find((a) => a.id === appAccountId(app)) ?? null) : null;
    const missing = app ? listingMissing(app, request.listing) : [];
    const yallapp = app ? usesYallappFirebase(app) : false;
    const progress = progressOf(request, app);
    const signIn = app ? reviewSignIn(app, c.staff.deps.encryptionKey) : null;
    return {
      title: appName(c, app),
      subtitle: joined(c, [user?.name ?? unknownClient(c), app ? c.k(appTypeName(app)) : null]),
      status: request.readyAt ? status(c.w("Ready", "جاهز", "Hazır"), "success") : status(progressText(c, progress)),
      sections: [
        request.teamEmailFailedAt ? { title: null, tone: "bad", text: `${mailFailed(c)} · ${dayTime(c, request.teamEmailFailedAt)}` } : { title: null },
        {
          title: null,
          facts: [
            { label: c.w("Client", "العميل", "Müşteri"), value: user?.name ?? unknownClient(c), to: { collection: "clients", item: request.clientId } },
            { label: c.w("App", "التطبيق", "Uygulama"), value: appName(c, app), to: { collection: "client-apps", item: request.appId, parent: request.clientId } },
            fact(c.w("Email", "البريد", "E-posta"), user?.email, "email"),
            fact("WhatsApp", client?.whatsapp, "phone"),
            fact(c.w("Asked", "وقت الطلب", "İstendi"), dayTime(c, request.requestedAt)),
            fact(c.w("Client ready", "جاهزية العميل", "Müşteri hazır"), request.readyAt ? dayTime(c, request.readyAt) : progressText(c, progress)),
          ],
        },
        {
          title: c.w("Publishing account", "حساب النشر", "Yayın hesabı"),
          text: account ? null : c.w("No account yet: the client sees the publishing team email.", "لا يوجد حساب بعد: يرى العميل بريد فريق النشر.", "Henüz hesap yok: müşteri yayın ekibinin e-postasını görür."),
          facts: [fact(c.w("Email", "البريد", "E-posta"), account?.email ?? teamEmail, "code")],
          lines: (app ? accountSteps({ app, builds, request }) : []).map((s): Line => ({ title: word(c, ACCOUNT_STEP, s.id), status: done(c, s.state === "done") })),
          actions: app && accounts.length ? [{ id: "move", label: c.w("Move to another account", "النقل إلى حساب آخر", "Başka bir hesaba taşı"), fields: [moveField(c, accountChoices(c, accounts, accountCounts(apps)))], values: { account: account?.id ?? "" } }] : [],
        },
        ...requestStores(request).flatMap((which) => [storeSection(c, request, which), ...(which === "android" && app ? [keySection(c, app, request)] : [])]),
        {
          title: c.w("Client's steps", "خطوات العميل", "Müşterinin adımları"),
          lines: [
            ...stepsFor(request).map((s): Line => ({
              title: word(c, STEP, s.id === "firebase" && yallapp ? "firebase_yallapp" : s.id === "firebase" && request.firebaseBy === "team" ? "firebase_team" : s.id),
              status: done(c, stepDone(request, s.id, yallapp)),
            })),
            {
              title: missing.length ? `${c.w("Listing: missing", "بيانات الصفحة الناقصة", "Mağaza sayfasında eksikler")}: ${missing.map((m) => word(c, LISTING, m)).join(c.lang === "ar" ? "، " : ", ")}` : c.w("Listing details complete", "بيانات الصفحة مكتملة", "Mağaza bilgileri tamam"),
              status: done(c, !missing.length),
            },
          ],
        },
        {
          title: c.w("Listing", "صفحة المتجر", "Mağaza sayfası"),
          facts: [
            fact(c.w("Name", "الاسم", "Ad"), app?.storeTitle ?? missingText(c)),
            fact(c.w("Package", "اسم الحزمة (أندرويد)", "Paket adı"), app?.androidPackage ?? missingText(c), app?.androidPackage ? "code" : undefined),
            fact(c.w("Bundle ID", "معرّف الحزمة (iPhone)", "Bundle ID"), app?.iosBundleId ?? missingText(c), app?.iosBundleId ? "code" : undefined),
            fact(c.w("Google Play category", "فئة Google Play", "Google Play kategorisi"), request.listing.playCategory ?? notChosen(c)),
            fact(c.w("App Store category", "فئة App Store", "App Store kategorisi"), request.listing.appStoreCategory ?? notChosen(c)),
            fact(c.w("Screenshots", "لقطات الشاشة", "Ekran görüntüleri"), `${count(c, app?.phoneScreenshotIds.length ?? 0)} Google Play · ${count(c, app?.iphoneScreenshotIds.length ?? 0)} App Store`),
            fact(c.w("Content rating", "التصنيف العمري", "İçerik derecelendirmesi"), request.listing.contentRatingNotes ?? c.w("Not given", "لم يُذكر", "Verilmedi")),
            fact(c.w("For reviewers", "للمراجعين", "İnceleyenler için"), (app && reviewNotesFor(app, request.listing.reviewNotes)) || c.w("Nothing", "لا شيء", "Yok")),
          ],
        },
        signIn
          ? { title: c.w("Store review account", "حساب مراجعي المتاجر", "Mağaza inceleme hesabı"), facts: [fact(c.w("User name", "اسم المستخدم", "Kullanıcı adı"), signIn.who, "code")], actions: [{ id: "reviewer", label: c.w("Show the sign-in and notes", "عرض بيانات الدخول والملاحظات", "Giriş bilgilerini ve notları göster") }] }
          : { title: c.w("Store review account", "حساب مراجعي المتاجر", "Mağaza inceleme hesabı"), tone: "bad", text: missingText(c) },
        {
          title: c.w("Team notes (only the team sees these)", "ملاحظات الفريق (لا يراها غير الفريق)", "Ekip notları (yalnızca ekip görür)"),
          text: request.teamNotes || c.w("No notes yet.", "لا توجد ملاحظات بعد.", "Henüz not yok."),
          actions: [{ id: "notes", label: c.w("Change the notes", "تعديل الملاحظات", "Notları değiştir"), fields: [field.long("teamNotes", c.w("Team notes", "ملاحظات الفريق", "Ekip notları"), { max: TEAM_NOTES_MAX })], values: { teamNotes: request.teamNotes ?? "" } }],
        },
        events.length
          ? {
              title: `${c.w("History", "السجل", "Geçmiş")} (${count(c, events.length)})`,
              lines: events.map((e) => ({
                title: e.store === "mode" ? word(c, MODE, e.status) : `${word(c, STORE, e.store)}: ${word(c, TRACK, e.status)}`,
                detail: [joined(c, [dayTime(c, e.at), e.actorEmail]), e.note].filter(Boolean).join("\n"),
              })),
            }
          : { title: null },
      ],
    };
  },
  acts: {
    ...Object.fromEntries([...PUBLISHING_STORES, ...MORE_STORES].map((which) => [`store-${which}`, trackAct(which)])),
    "key-save": keyAct("save"),
    "key-check": keyAct("check"),
    "key-remove": keyAct("remove"),
    notes: { action: saves(savePublishingTeamNotesAction), data: forApp },
    move: { action: saves(moveAppAccountAction), data: forApp },
    // Only reads it: what the page shows when it's opened there.
    reviewer: {
      permission: "view",
      action: async () => undefined,
      shows: async (c, _state, id) => {
        const app = await c.store.getAppById(id);
        return app ? signInSections(c, app) : [];
      },
    },
  },
};

/** 283.11 The versions that need the team on Google Play: why, the file, and one press once it's sent. */
export const publishingVersions: AdminCollection = {
  id: "publishing-versions",
  icon: "upload",
  group: "clients",
  permission: "view",
  change: "publishing.manage",
  listed: false,
  modern: true,
  label: (c) => c.w("To send on Google Play", "إصدارات تُرسل إلى Google Play", "Google Play'e gönderilecekler"),
  empty: (c) => c.w("Nothing waits: every version went by itself.", "لا شيء ينتظر: كل الإصدارات أُرسلت تلقائيًا.", "Bekleyen yok: her sürüm kendiliğinden gitti."),
  head: async (c) => [
    {
      title: null,
      tone: "info",
      text: c.w(
        "New versions that didn't go by themselves. In the client's Play Console: Production › Create new release, upload the file, send it to review. Connect an app's key and its next versions go by themselves.",
        "إصدارات جديدة لم تُرسل تلقائيًا. في Play Console الخاص بالعميل: Production › Create new release، ارفع الملف ثم أرسله للمراجعة. اربط مفتاح التطبيق وتُرسل إصداراته القادمة تلقائيًا.",
        "Kendiliğinden gitmeyen yeni sürümler. Müşterinin Play Console'unda: Production › Create new release, dosyayı yükleyin, incelemeye gönderin. Uygulamanın anahtarını bağlarsanız sonraki sürümleri kendiliğinden gider.",
      ),
    },
  ],
  list: async (c) => (await queueOf(c)).byHand.map((v) => ({ id: v.build.id, title: versionName(c, v), subtitle: whyByHand(c, v), meta: [readySince(c, v.build), shareOf(c, v.build)] })),
  detail: async (c, id) => {
    const v = (await queueOf(c)).byHand.find((one) => one.build.id === id);
    if (!v) return null;
    const file = v.wait === "draft" ? undefined : artifactLinks(v.build.artifacts, c.now).find((l) => l.kind === "aab");
    return {
      title: versionName(c, v),
      subtitle: readySince(c, v.build),
      actions: [
        {
          id: "sent",
          label: c.w("Sent to Google Play", "أُرسل إلى Google Play", "Google Play'e gönderildi"),
          tone: "primary",
          confirm: c.w(
            `Did you send version ${v.build.versionName} of ${appName(c, v.app)} to Google's review in Play Console?`,
            `هل أرسلت الإصدار ${v.build.versionName} من ${appName(c, v.app)} إلى مراجعة Google من Play Console؟`,
            `${appName(c, v.app)} uygulamasının ${v.build.versionName} sürümünü Play Console'dan Google'ın incelemesine gönderdiniz mi?`,
          ),
        },
      ],
      sections: [
        { title: null, tone: "warn", text: whyByHand(c, v) },
        {
          title: null,
          facts: [
            { label: c.w("App", "التطبيق", "Uygulama"), value: appName(c, v.app), to: { collection: "publishing", item: v.app.id } },
            fact(c.w("Release", "طريقة الإطلاق", "Yayın"), shareOf(c, v.build)),
            file ? (file.href ? fact(c.w("Download the file (.aab), works for 15 minutes", "تنزيل الملف (.aab)، يعمل 15 دقيقة", "Dosyayı indir (.aab), 15 dakika çalışır"), file.href, "link") : fact(c.w("The file (.aab)", "الملف (.aab)", "Dosya (.aab)"), c.w("Downloads aren't configured yet", "التنزيل غير مُعدّ بعد", "İndirmeler henüz ayarlanmadı"))) : null,
            { label: c.w("Build", "عملية البناء", "Derleme"), value: `#${v.build.number}`, to: { collection: "builds", item: v.build.id } },
          ],
        },
      ],
    };
  },
  acts: {
    sent: {
      action: saves(markPlaySentAction),
      data: async (c, id, _v, form) => {
        form.set("buildId", id);
        form.set("appId", (await c.store.getBuild(id))?.appId ?? "");
      },
    },
  },
};

/** 104.8.3 Yallapp Courier's own listing, published from Yallapp's own store accounts: the reviewers' sign-in and notes, for both stores. */
export const publishingCourier: AdminCollection = {
  id: "publishing-courier",
  icon: "delivery_dining",
  group: "clients",
  permission: "view",
  listed: false,
  page: true,
  label: () => "Yallapp Courier",
  detail: async (c) => {
    const [setting, company] = await Promise.all([courierHubSetting(c.store, { fresh: true }), hubReviewCompany(c.store)]);
    const notes = hubReviewNotes(setting, company?.appName?.trim() || null);
    const who = hubReviewWho(setting);
    return {
      title: "Yallapp Courier",
      sections: [
        {
          title: null,
          tone: "info",
          text: c.w(
            "Yallapp's own courier app, published from Yallapp's store accounts. For Google Play (App content › App access) and the App Store (App Review Information): the same sign-in and notes.",
            "تطبيق المندوبين الخاص بـ Yallapp، منشور من حسابات Yallapp في المتاجر. لـ Google Play ‏(App content › App access) وApp Store ‏(App Review Information): بيانات الدخول والملاحظات نفسها.",
            "Yallapp'ın kendi kurye uygulaması, Yallapp'ın mağaza hesaplarından yayınlanır. Google Play (App content › App access) ve App Store (App Review Information) için aynı giriş bilgileri ve notlar.",
          ),
        },
        notes && who
          ? { title: c.w("Store review account", "حساب مراجعي المتاجر", "Mağaza inceleme hesabı"), facts: [fact(c.w("User name", "اسم المستخدم", "Kullanıcı adı"), who.phone ?? who.email, "code"), fact(c.w("Fixed code", "الكود الثابت", "Sabit kod"), setting.reviewCode, "code"), fact(c.w("Notes", "ملاحظات", "Notlar"), notes, "code")] }
          : { title: null, tone: "bad", text: c.w("Store review account: missing. Set it in Settings › Yallapp Courier.", "حساب مراجعي المتاجر غير موجود. أضفه من الإعدادات › Yallapp Courier.", "Mağaza inceleme hesabı eksik. Ayarlar › Yallapp Courier'da ekleyin.") },
        { title: null, facts: [{ label: c.w("Settings", "الإعدادات", "Ayarlar"), value: "Yallapp Courier", to: { collection: "settings-yallapp-courier" } }] },
      ],
    };
  },
};
