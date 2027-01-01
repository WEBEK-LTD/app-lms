import { setHostedApiAction, wordpressReadyAction } from "@/app/actions/admin";
import { addStoragePackAction, checkConnectionAction, removeStoragePackAction, setAppSwitchesAction, setReviewModeAction, setTravelPartsAction } from "@/app/actions/admin-clients";
import { appStanding } from "../../../admin/client-page";
import { contentSource } from "../../../admin/labels";
import { APP_SWITCHES, appSwitches, SWITCH_INFO } from "../../../app/switches";
import { SETUP_STEPS, stepStatus } from "../../../app/setup";
import { moveWaiting } from "../../../apps/move";
import { isLifetimeEnd } from "../../../billing/periods";
import { CATALOG_CURRENCIES } from "../../../catalog/money";
import type { ClientRow } from "../../../data/store";
import type { App } from "../../../data/types";
import { effectivePlans } from "../../../entitlements";
import { appState } from "../../../license/status";
import { packOffers } from "../../../media/packs";
import { formatBytes } from "../../../media/quota";
import { appStorage } from "../../../media/usage";
import { count, day, dayTime, fact, field, joined, saves } from "../../../owner/content/build";
import type { Action, Option, Row, Section } from "../../../owner/content/types";
import { LANGUAGE_NAMES } from "../../../pages/types";
import { planName } from "../../../plans";
import { reviewCodeWho, reviewSignInKind } from "../../../publishing/review-account";
import { newestBuildFor, PLATFORM_LABEL, REVIEW_MODE_CHOICES, REVIEW_MODE_DAYS, REVIEW_PLATFORMS, reviewModeAllowed, reviewModeChoice, reviewModeSide, reviewSignInNotes } from "../../../publishing/review-mode";
import { getPlans, platformSetting } from "../../../settings/platform";
import { getSwitches, websiteOf, websiteOn } from "../../../switches";
import { travelSettingsOf } from "../../../travel/settings";
import { FLIGHT_SOURCES, HOTEL_SOURCES, type SourceInfo } from "../../../travel/sources";
import { choices, on, status, word, type Words } from "../build";
import type { AdminCollection, AdminContent } from "../types";
import { accountStatus, appName, appOf, appType, forApp, none, notSet, standing, webAddress } from "./clients-kit";
import { planActs, planSection, saysDone } from "./clients-plan";

/** 326 Admin › Clients › a client › an app: its plan, where its content comes from, its switches, storage, store review and travel parts. */

const SWITCHES: Words = {
  chat: ["Chat", "المحادثة", "Sohbet"],
  side_menu: ["Side menu", "القائمة الجانبية", "Yan menü"],
  block_looks: ["Block backgrounds and spacing", "خلفيات الأقسام ومسافاتها", "Blok arka planları ve boşlukları"],
  own_icons: ["Own icons", "أيقونات خاصة", "Kendi simgeleri"],
};
const SWITCH_TEXTS: Words = {
  chat: [SWITCH_INFO.chat.description, "محادثة العميل مع النشاط داخل التطبيق (إذا كانت الباقة تشملها وفعّلها صاحب التطبيق).", "Uygulamada işletmeyle sohbet (plan içeriyorsa ve sahibi açtıysa)."],
  side_menu: ["The side menu built on Pages & look.", "القائمة الجانبية التي تُصمَّم في «الصفحات والمظهر».", "Sayfalar ve görünüm'de hazırlanan yan menü."],
  block_looks: ["Each block's background and spacing.", "خلفية كل قسم ومسافاته.", "Her bloğun arka planı ve boşluğu."],
  own_icons: ["The owner's own pictures for tabs, menu entries and quick links.", "صور صاحب التطبيق للتبويبات وعناصر القائمة والروابط السريعة.", "Sekmeler, menü ve hızlı bağlantılar için sahibinin kendi görselleri."],
};
const REVIEW: Words = { off: ["Off", "متوقف", "Kapalı"], ios: ["iPhone only", "آيفون فقط", "Yalnızca iPhone"], android: ["Android only", "أندرويد فقط", "Yalnızca Android"], both: ["iPhone and Android", "آيفون وأندرويد", "iPhone ve Android"] };
const SOURCES: Words = {
  dashboard: ["Entered in the dashboard", "تُدخل في لوحة التحكم", "Panelden girilir"],
  hotel_api: ["The hotel’s own booking system", "نظام حجز الفندق نفسه", "Otelin kendi rezervasyon sistemi"],
  supplier: ["A hotel supplier account", "حساب لدى مورّد فنادق", "Otel tedarikçisi hesabı"],
  provider: ["A flight provider account", "حساب لدى مزوّد رحلات", "Uçuş sağlayıcısı hesabı"],
  fixed: ["Fixed seats from the dashboard", "مقاعد محددة من لوحة التحكم", "Panelden sabit koltuklar"],
};
const SOURCE_TEXTS: Words = {
  dashboard: ["Rooms, nightly prices, open dates, photos. No connection needed.", "الغرف وأسعار الليالي والأيام المتاحة والصور. لا يحتاج إلى ربط.", "Odalar, gecelik fiyatlar, açık tarihler, fotoğraflar. Bağlantı gerekmez."],
  hotel_api: ["Through its API, the way Custom API works today.", "عن طريق واجهته البرمجية، كما تعمل الواجهة الخاصة اليوم.", "Kendi API'si üzerinden, bugün özel API'nin çalıştığı gibi."],
  supplier: ["Thousands of hotels, on the client’s own contract.", "آلاف الفنادق بعقد العميل نفسه.", "Müşterinin kendi sözleşmesiyle binlerce otel."],
  provider: ["Live fares and seats; tickets issued by the provider or an accredited agency.", "أسعار ومقاعد مباشرة، ويصدر التذاكر المزوّد أو وكالة معتمدة.", "Canlı ücret ve koltuklar; biletleri sağlayıcı veya yetkili acente keser."],
  fixed: ["Charters, Umrah and packages with a set number of seats.", "رحلات عارضة وعمرة وباقات بعدد محدد من المقاعد.", "Belirli koltuk sayısıyla charter, umre ve paketler."],
};
const TABS: Words = {
  both: ["Explore · Stays · Flights · Trips · Account", "استكشف · الإقامات · الرحلات · رحلاتي · الحساب", "Keşfet · Konaklama · Uçuşlar · Seyahatler · Hesap"],
  hotels: ["Explore · Saved · Bookings · Messages · Account", "استكشف · المحفوظات · الحجوزات · الرسائل · الحساب", "Keşfet · Kaydedilenler · Rezervasyonlar · Mesajlar · Hesap"],
  flights: ["Search · Alerts · Trips · Help · Account", "البحث · التنبيهات · رحلاتي · المساعدة · الحساب", "Ara · Uyarılar · Seyahatler · Yardım · Hesap"],
};
const MODES: Words = { both: ["Hotels + Flights", "فنادق ورحلات", "Oteller + Uçuşlar"], hotels: ["Hotels only", "فنادق فقط", "Yalnızca oteller"], flights: ["Flights only", "رحلات فقط", "Yalnızca uçuşlar"] };
const MODE_NOTES: Words = {
  both: ["Home offers stay + flight together, with one price and one trip.", "تعرض الرئيسية الإقامة والرحلة معًا بسعر واحد ورحلة واحدة.", "Ana sayfa konaklama + uçuşu tek fiyat ve tek seyahatle birlikte sunar."],
  hotels: ["No flight screens anywhere. One hotel? The app opens on its own page.", "لا توجد شاشات رحلات. وإذا كان الفندق واحدًا يفتح التطبيق على صفحته.", "Hiçbir yerde uçuş ekranı yok. Tek otel varsa uygulama onun sayfasında açılır."],
  flights: ["No hotel screens anywhere. Alerts get their own tab.", "لا توجد شاشات فنادق، وللتنبيهات تبويب خاص.", "Hiçbir yerde otel ekranı yok. Uyarıların kendi sekmesi olur."],
};

/** The apps of one client (`parent`), or every client's for a search: what each says, its plan, and who owns it. */
async function appRows(c: AdminContent): Promise<Row[]> {
  const [rows, plans] = await Promise.all([c.store.listClients({ filter: "all", ...(c.parent ? { ids: [c.parent] } : {}), now: c.now }), getPlans(c.store)]);
  const open = new Map(c.parent ? await Promise.all(rows.flatMap((r) => r.apps.flatMap((e) => (e.app ? [e.app] : []))).map(async (a) => [a.id, await c.store.getOpenAppMoveRequest(a.id)] as const)) : []);
  const one = (r: ClientRow): Row[] =>
    r.apps.flatMap((e) => {
      const a = e.app;
      if (!a) return [];
      const request = open.get(a.id);
      return [
        {
          id: a.id,
          title: appName(c, a),
          subtitle: joined(c, [!c.parent && r.user.name, appType(c, a)]),
          image: c.asset(a.iconAssetId),
          status: standing(c, appStanding(a, e.license, e.latestBuild, r.client, c.now)),
          meta: [
            e.license ? `${planName(e.license.plan, plans)}${isLifetimeEnd(e.license.expiresAt) ? "" : ` · ${day(c, e.license.expiresAt)}`}` : c.w("no plan", "بلا باقة", "planı yok"),
            a.movedAt && c.w(`Moved ${day(c, a.movedAt)}: kept to read`, `انتقل في ${day(c, a.movedAt)}: محفوظ للقراءة`, `${day(c, a.movedAt)} tarihinde taşındı: okumak için saklanıyor`),
            request && moveWaiting(request, c.now) && (request.kind === "plan" ? c.w("plan move waiting for the owner's approval", "نقل الباقة بانتظار موافقة المالك", "plan taşıma sahibin onayını bekliyor") : c.w("move waiting for the owner's approval", "النقل بانتظار موافقة المالك", "taşıma sahibin onayını bekliyor")),
          ],
          words: [r.user.name, r.user.email, a.androidPackage, a.siteUrl],
        },
      ];
    });
  return rows.flatMap(one);
}

const sourceOptions = (c: AdminContent, sources: readonly SourceInfo<string>[]): Option[] => sources.map((s) => ({ value: s.id, label: `${word(c, SOURCES, s.id)}${s.connected ? "" : ` (${c.w("coming soon, ask Yallapp", "قريبًا، اسأل Yallapp", "yakında, Yallapp'e sor")})`}` }));
const sourceHint = (c: AdminContent, sources: readonly SourceInfo<string>[]) => sources.map((s) => `${word(c, SOURCES, s.id)}: ${word(c, SOURCE_TEXTS, s.id)}`).join("\n");

async function appDetail(c: AdminContent, id: string) {
  const found = await appOf(c, id);
  if (!found || (c.parent && found.client.id !== c.parent)) return null;
  const { app, client, user } = found;
  const [license, plans, switches, effective] = await Promise.all([c.store.getLicenseForApp(client.id, id), getPlans(c.store), getSwitches(c.store).catch(() => null), effectivePlans(c.store)]);
  const [activation, builds, users, broadcasts, storage, packs, move] = await Promise.all([
    license ? c.store.getActivation(license.id) : null,
    c.store.listBuildsByApp(id, 50, "all"),
    app.backend === "hosted" ? c.store.countHostedUsers(id) : null,
    app.backend === "hosted" ? c.store.listHostedBroadcasts(id, 50) : [],
    appStorage(c.store, app, effective, c.now),
    platformSetting(c.store, "storagePacks"),
    c.store.getOpenAppMoveRequest(id),
  ]);
  const steps = stepStatus(app, license?.plan ?? null);
  const latest = builds[0] ?? null;
  const offers = packOffers(packs?.value);
  const waiting = move && moveWaiting(move, c.now) ? move : null;
  const live = !app.movedAt;
  const connector = app.connector;
  const travel = connector?.kind === "travel" ? await travelSection(c, id) : null;
  const sections: Section[] = [
    {
      title: null,
      tone: "warn",
      text: [
        app.movedAt ? c.w("This app moved to another account: it's kept here to read.", "انتقل هذا التطبيق إلى حساب آخر، وهو محفوظ هنا للقراءة فقط.", "Bu uygulama başka bir hesaba taşındı: burada okumak için saklanıyor.") : null,
        websiteOn(switches, websiteOf(app), license?.plan ?? null) ? null : c.w("This app's website or platform is switched off for new apps. The app keeps working with it.", "موقع هذا التطبيق أو منصته متوقف للتطبيقات الجديدة، ويستمر هذا التطبيق في العمل به.", "Bu uygulamanın sitesi veya platformu yeni uygulamalara kapalı. Uygulama onunla çalışmaya devam eder."),
      ]
        .filter(Boolean)
        .join("\n\n"),
    },
    {
      title: null,
      tiles: [
        { label: c.w("Plan", "الباقة", "Plan"), value: license ? planName(license.plan, plans) : c.w("No plan yet", "بلا باقة حتى الآن", "Henüz planı yok"), detail: license ? (isLifetimeEnd(license.expiresAt) ? c.w("for life", "مدى الحياة", "ömür boyu") : license.expiresAt > c.now ? c.w(`renews ${day(c, license.expiresAt)}`, `تتجدد ${day(c, license.expiresAt)}`, `${day(c, license.expiresAt)} yenilenir`) : c.w(`ended ${day(c, license.expiresAt)}`, `انتهت ${day(c, license.expiresAt)}`, `${day(c, license.expiresAt)} bitti`)) : null },
        { label: c.w("Users", "المستخدمون", "Kullanıcılar"), value: users === null ? "-" : count(c, users), detail: users === null ? c.w("on their website", "على موقعهم", "kendi sitelerinde") : c.w("app users", "مستخدمو التطبيق", "uygulama kullanıcısı") },
        { label: c.w("Latest build", "آخر نسخة", "Son derleme"), value: latest?.versionName ?? none(c), detail: latest ? `${c.k(latest.status === "ready" ? "Ready" : latest.status === "failed" ? "Didn't finish" : latest.status === "building" ? "Building" : "Waiting to start")} · ${day(c, latest.finishedAt ?? latest.createdAt)}` : null, tone: latest?.status === "failed" ? "bad" : undefined },
        { label: c.w("Content from", "مصدر المحتوى", "İçerik kaynağı"), value: app.backend === "hosted" ? "Yallapp" : app.backend === "custom_api" ? c.w("Their API", "واجهتهم البرمجية", "Kendi API'leri") : app.backend === "setup_requested" ? c.w("Waiting", "بالانتظار", "Bekliyor") : "WordPress", detail: app.siteUrl?.replace(/^https?:\/\//, "") ?? null },
      ],
    },
    await planSection(c, { client, app, license }),
    {
      title: c.w("App", "التطبيق", "Uygulama"),
      facts: [
        { label: c.w("Client", "العميل", "Müşteri"), value: user.name, to: { collection: "clients", item: client.id } },
        fact(c.w("Type", "النوع", "Tür"), appType(c, app)),
        fact(c.w("Name", "الاسم", "Ad"), app.appName ? `${app.appName}${app.shortName ? ` (${app.shortName})` : ""}` : notSet(c)),
        fact(c.w("Android package", "حزمة أندرويد", "Android paketi"), app.androidPackage ?? notSet(c), app.androidPackage ? "code" : undefined),
        fact(c.w("iOS bundle ID", "معرّف iOS", "iOS paket kimliği"), app.iosBundleId ?? notSet(c), app.iosBundleId ? "code" : undefined),
        fact(c.w("Setup", "الإعداد", "Kurulum"), c.w(`${SETUP_STEPS.filter((s) => steps[s]).length} of ${SETUP_STEPS.length} steps`, `${SETUP_STEPS.filter((s) => steps[s]).length} من ${SETUP_STEPS.length} خطوات`, `${SETUP_STEPS.length} adımdan ${SETUP_STEPS.filter((s) => steps[s]).length}`)),
        fact(c.w("Added", "تاريخ الإضافة", "Eklenme"), day(c, app.createdAt)),
        fact(c.w("Look", "المظهر", "Görünüm"), joined(c, [app.primaryColor, c.w(`${app.template} template`, `قالب ${app.template}`, `${app.template} şablonu`), app.font])),
        fact(c.w("Content from", "مصدر المحتوى", "İçerik kaynağı"), c.k(contentSource(app))),
        app.backend === "custom_api"
          ? fact(c.w("API address", "عنوان الواجهة البرمجية", "API adresi"), app.apiBaseUrl ?? notSet(c), app.apiBaseUrl ? "link" : undefined)
          : fact(c.w("API address", "عنوان الواجهة البرمجية", "API adresi"), app.siteUrl ? webAddress(app.siteUrl) : none(c), app.siteUrl ? "link" : undefined),
      ],
      actions: [
        { id: "check", label: c.w("Check the connection now", "فحص الاتصال الآن", "Bağlantıyı şimdi kontrol et") },
        app.backend === "setup_requested"
          ? {
              id: "wordpress-ready",
              label: c.w("WordPress is ready", "ووردبريس جاهز", "WordPress hazır"),
              tone: "primary",
              fields: [
                field.url("siteUrl", c.w("Their new WordPress site", "موقعهم الجديد على ووردبريس", "Yeni WordPress siteleri"), {
                  required: true,
                  hint: c.w(
                    "The app moves to this site, and the client gets an email and a notice on their dashboard. Activating their license in the plugin on this site does the same.",
                    "ينتقل التطبيق إلى هذا الموقع، وتصل العميل رسالة وتنبيه في لوحة التحكم. وتفعيل الترخيص في الإضافة على هذا الموقع يؤدي الأمر نفسه.",
                    "Uygulama bu siteye geçer; müşteriye bir e-posta ve panelinde bir bildirim gider. Lisansını bu sitedeki eklentide etkinleştirmek de aynısını yapar.",
                  ),
                }),
              ],
              values: { siteUrl: activation ? `https://${activation.siteUrl}` : (app.siteUrl ?? "") },
            }
          : null,
        app.backend === "hosted"
          ? { id: "unhost", label: c.w("Stop the hosted API", "إيقاف الاستضافة على Yallapp", "Yallapp API'sini durdur"), tone: "danger", confirm: c.w("Stop the hosted API for this app? The client chooses a website on their Website step.", "هل تريد إيقاف استضافة Yallapp لهذا التطبيق؟ سيختار العميل موقعًا في خطوة الموقع.", "Bu uygulama için Yallapp API'si durdurulsun mu? Müşteri Web sitesi adımında bir site seçer.") }
          : { id: "host", label: c.w("Use the hosted API", "الاستضافة على Yallapp", "Yallapp API'sini kullan"), confirm: c.w("Move this app to the hosted API? Its next build signs customers in through Yallapp.", "هل تريد نقل هذا التطبيق إلى استضافة Yallapp؟ في النسخة القادمة يسجّل العملاء الدخول عن طريق Yallapp.", "Bu uygulama Yallapp API'sine taşınsın mı? Sonraki derlemesi müşterileri Yallapp üzerinden giriş yaptırır.") },
      ],
    },
    await reviewSection(c, app),
    {
      title: c.w("App switches", "مفاتيح التطبيق", "Uygulama anahtarları"),
      text: c.w("Modules and new features for this app only, without a new build. Everything is on unless switched off here.", "أجزاء ومزايا جديدة لهذا التطبيق وحده دون نسخة جديدة. كل شيء يعمل ما لم يُوقف هنا.", "Yalnızca bu uygulama için modüller ve yeni özellikler, yeni derleme gerekmez. Burada kapatılmadıkça her şey açıktır."),
      facts: APP_SWITCHES.map((name) => ({ label: word(c, SWITCHES, name), value: appSwitches(app)[name] ? c.w("On", "يعمل", "Açık") : c.w("Off", "متوقف", "Kapalı"), tone: appSwitches(app)[name] ? "good" : "neutral" })),
      actions: [
        {
          id: "switches",
          label: c.w("Change the switches", "تغيير المفاتيح", "Anahtarları değiştir"),
          fields: APP_SWITCHES.map((name) =>
            field.switch(name, `${word(c, SWITCHES, name)} (${SWITCH_INFO[name].kind === "module" ? c.w("module", "جزء من التطبيق", "modül") : c.w("new feature", "ميزة جديدة", "yeni özellik")})`, { hint: word(c, SWITCH_TEXTS, name) }),
          ),
          values: Object.fromEntries(APP_SWITCHES.map((name) => [name, on(appSwitches(app)[name])])),
        },
      ],
    },
    {
      title: c.w("Media storage", "مساحة الوسائط", "Medya depolaması"),
      text: storage.packs.length ? null : c.w("No storage packs.", "لا توجد حزم تخزين.", "Depolama paketi yok."),
      facts: [
        {
          label: c.w("Used", "المستخدم", "Kullanılan"),
          value: `${c.w(`${formatBytes(storage.usedBytes)} of ${storage.limitBytes === null ? "unlimited" : formatBytes(storage.limitBytes)}`, `${formatBytes(storage.usedBytes)} من ${storage.limitBytes === null ? "مساحة بلا حد" : formatBytes(storage.limitBytes)}`, `${formatBytes(storage.usedBytes)} / ${storage.limitBytes === null ? "sınırsız" : formatBytes(storage.limitBytes)}`)}${storage.over ? ` · ${c.w("over: uploads paused", "تجاوزت الحد: الرفع متوقف", "aşıldı: yüklemeler durdu")}` : ""}`,
          ...(storage.over ? { tone: "bad" as const } : {}),
        },
      ],
      lines: storage.packs.map((p) => ({
        title: `+${p.gb} GB`,
        detail: joined(c, [c.w(`until ${day(c, p.activeUntil)}`, `حتى ${day(c, p.activeUntil)}`, `${day(c, p.activeUntil)} tarihine kadar`), p.paymentId ? c.w("paid by card", "مدفوعة بالبطاقة", "kartla ödendi") : c.w("added by the team", "أضافها الفريق", "ekip ekledi")]),
        status: p.activeUntil <= c.now ? status(c.w("Ended", "انتهت", "Bitti")) : null,
      })),
      actions: [
        {
          id: "add-pack",
          label: c.w("Add storage pack", "إضافة حزمة تخزين", "Depolama paketi ekle"),
          fields: [field.select("offer", c.w("Pack", "الحزمة", "Paket"), offers.map((o) => ({ value: o.id, label: `+${o.gb} GB` })), { required: true }), field.date("until", c.w("Until", "حتى", "Bitiş"))],
          values: { offer: offers[0]?.id ?? "", until: license ? license.expiresAt.toISOString().slice(0, 10) : "" },
        },
        storage.packs.length
          ? {
              id: "remove-pack",
              label: c.w("Remove a storage pack", "إزالة حزمة تخزين", "Depolama paketini kaldır"),
              tone: "danger",
              fields: [field.select("packId", c.w("Pack", "الحزمة", "Paket"), storage.packs.map((p) => ({ value: p.id, label: joined(c, [`+${p.gb} GB`, c.w(`until ${day(c, p.activeUntil)}`, `حتى ${day(c, p.activeUntil)}`, `${day(c, p.activeUntil)} tarihine kadar`)]) })), { required: true })],
              values: { packId: storage.packs[0]!.id },
            }
          : null,
      ],
    },
    ...(travel ? [travel] : []),
  ];
  return {
    title: appName(c, app),
    subtitle: joined(c, [user.name, appType(c, app)]),
    images: [c.asset(app.iconAssetId)],
    status: accountStatus(c, appState(client, license, c.now)),
    sections,
    children: [
      ...(c.may("clients.edit") ? [{ collection: "as-client", label: c.w("Open the app as the client", "فتح التطبيق كما يراه العميل", "Uygulamayı müşteri gibi aç"), detail: c.w("Its content, look, sign-in, builds and stores", "محتواه ومظهره وتسجيل الدخول والنسخ والمتاجر", "İçeriği, görünümü, girişi, derlemeleri ve mağazaları"), to: { collection: "as-client", item: app.id } }] : []),
      { collection: "client-app-builds", label: c.w("Builds", "النسخ", "Derlemeler"), count: builds.length },
      ...(app.backend === "hosted"
        ? [
            { collection: "client-app-users", label: c.w("App users", "مستخدمو التطبيق", "Uygulama kullanıcıları"), count: users },
            { collection: "client-app-notifications", label: c.w("Notifications", "الإشعارات", "Bildirimler"), count: broadcasts.length },
          ]
        : []),
      { collection: "client-app-analytics", label: c.w("Analytics, last 30 days", "التحليلات، آخر 30 يومًا", "Analizler, son 30 gün") },
      ...(live && c.may("apps.transfer") ? [{ collection: "client-app-move", label: c.w("Move to another account", "نقل إلى حساب آخر", "Başka hesaba taşı"), detail: waiting?.kind === "app" ? c.w("Waiting for the owner's approval", "بانتظار موافقة المالك", "Sahibin onayını bekliyor") : null }] : []),
      ...(live && c.may("apps.copy") ? [{ collection: "client-app-copy", label: c.w("Copy", "نسخ التطبيق", "Kopyala") }] : []),
      ...(live && license && c.may("apps.transfer") ? [{ collection: "client-plan-move", label: c.w("Move this plan to another app", "نقل هذه الباقة إلى تطبيق آخر", "Bu planı başka uygulamaya taşı"), detail: waiting?.kind === "plan" ? c.w("Waiting for the owner's approval", "بانتظار موافقة المالك", "Sahibin onayını bekliyor") : null }] : []),
    ],
  };
}

/** 259 Reviewer sign-in: the store reviewers' own button on the app's sign-in screen. */
async function reviewSection(c: AdminContent, app: App): Promise<Section> {
  const title = c.w("Reviewer sign-in", "دخول مراجعي المتاجر", "İncelemeci girişi");
  const about = c.w(
    `While it's on for a platform, the app's sign-in screen shows “Sign in as reviewer”: one tap signs in the store review account, with no number and no code. Only builds numbered as the newest build Yallapp had made for the platform when you turned it on, or later, show it: older versions on the stores never do. It turns itself off after ${REVIEW_MODE_DAYS} days, and the iPhone side as soon as App Store Connect says the version was approved (apps our team publishes; otherwise after the ${REVIEW_MODE_DAYS} days). Turn it on once the build sent for review is made.`,
    `عند تشغيله لنظام ما تعرض شاشة الدخول زر «الدخول كمراجع»: لمسة واحدة تفتح حساب مراجعة المتجر بلا رقم ولا رمز. لا يظهر إلا في النسخ التي رقمها هو رقم أحدث نسخة وقت التشغيل أو بعدها، أما النسخ الأقدم في المتاجر فلا يظهر فيها أبدًا. يتوقف وحده بعد ${REVIEW_MODE_DAYS} يومًا، ويتوقف جانب آيفون فور موافقة App Store Connect على النسخة (للتطبيقات التي ينشرها فريقنا، وإلا فبعد ${REVIEW_MODE_DAYS} يومًا). شغّله بعد بناء النسخة التي سترسل للمراجعة.`,
    `Bir platform için açıkken uygulamanın giriş ekranında “İncelemeci olarak giriş yap” görünür: tek dokunuşla, numara ve kod olmadan mağaza inceleme hesabına girilir. Yalnızca açtığın andaki en yeni derleme numarası ve sonrası gösterir; mağazalardaki eski sürümlerde hiç görünmez. ${REVIEW_MODE_DAYS} gün sonra kendiliğinden kapanır; iPhone tarafı App Store Connect sürümü onaylar onaylamaz kapanır (ekibimizin yayınladığı uygulamalarda; diğerlerinde ${REVIEW_MODE_DAYS} gün sonra). İncelemeye gönderilecek derleme hazır olunca aç.`,
  );
  const why = app.demo
    ? c.w("Demo apps keep the public demo number: no reviewer sign-in.", "التطبيقات التجريبية تستخدم الرقم التجريبي العام، فلا دخول للمراجعين فيها.", "Demo uygulamalar herkese açık demo numarasını kullanır: incelemeci girişi yok.")
    : reviewSignInKind(app) === "account"
      ? c.w("This app's reviewers sign in with an account of its own website or API: a button would give its password away, so it has no reviewer sign-in.", "يدخل مراجعو هذا التطبيق بحساب من موقعه أو واجهته البرمجية، والزر سيكشف كلمة المرور، لذلك لا يتوفر فيه دخول المراجعين.", "Bu uygulamanın incelemecileri kendi sitesinin veya API'sinin hesabıyla girer: düğme parolasını açığa çıkarırdı, bu yüzden incelemeci girişi yok.")
      : !reviewCodeWho(app)
        ? c.w("Store review number (or email) and code: missing. The owner sets them on App sign-in.", "رقم مراجعة المتجر (أو بريدها) ورمزها غير محددين. يحددهما المالك في «الدخول إلى التطبيق».", "Mağaza inceleme numarası (veya e-postası) ve kodu eksik. Sahibi bunları Uygulama girişi'nde belirler.")
        : null;
  if (why) return { title, text: `${about}\n\n${why}` };
  const allowed = reviewModeAllowed(app);
  const builds = allowed ? await c.store.listBuildsByApp(app.id, 50, "app") : [];
  const mode = app.hostedSettings?.reviewMode ?? null;
  const notes = allowed ? reviewSignInNotes(app, "ios", c.now) : null;
  return {
    title,
    text: notes ? `${about}\n\n${c.w("What the App Store reviewers read", "ما يقرؤه مراجعو App Store", "App Store incelemecilerinin okuduğu")}:\n${notes}` : about,
    facts: [
      ...REVIEW_PLATFORMS.map((platform) => {
        const side = reviewModeSide(app, platform, c.now);
        const was = mode?.[platform] ?? null;
        return {
          label: PLATFORM_LABEL[platform] === "iPhone" ? c.w("iPhone", "آيفون", "iPhone") : c.w("Android", "أندرويد", "Android"),
          value: side
            ? c.w(
                `On for build ${side.fromBuild} and later, until ${dayTime(c, side.until)} (turned on by ${side.by} on ${dayTime(c, side.since)})`,
                `يعمل للنسخة ${side.fromBuild} وما بعدها، حتى ${dayTime(c, side.until)} (شغّله ${side.by} في ${dayTime(c, side.since)})`,
                `${side.fromBuild} ve sonraki derlemeler için açık, ${dayTime(c, side.until)} tarihine kadar (${side.by}, ${dayTime(c, side.since)} tarihinde açtı)`,
              )
            : was
              ? c.w(`Off: it ended on ${dayTime(c, was.until)}`, `متوقف: انتهى في ${dayTime(c, was.until)}`, `Kapalı: ${dayTime(c, was.until)} tarihinde bitti`)
              : c.w("Off", "متوقف", "Kapalı"),
          tone: side ? ("good" as const) : undefined,
        };
      }),
      fact(c.w("Newest builds now", "أحدث النسخ الآن", "Şu anki en yeni derlemeler"), joined(c, REVIEW_PLATFORMS.map((p) => `${PLATFORM_LABEL[p]} ${newestBuildFor(builds, p) || none(c)}`))),
    ],
    actions: [
      app.movedAt
        ? null
        : {
            id: "review",
            label: c.w("Change reviewer sign-in", "تغيير دخول المراجعين", "İncelemeci girişini değiştir"),
            fields: [field.select("reviewMode", c.w("Show “Sign in as reviewer”", "إظهار «الدخول كمراجع»", "“İncelemeci olarak giriş yap” göster"), choices(c, REVIEW, REVIEW_MODE_CHOICES), { required: true })],
            values: { reviewMode: reviewModeChoice(app, c.now) },
          },
    ],
  };
}

/** 126 A travel project's parts: hotels, flights or both, and where each comes from. */
async function travelSection(c: AdminContent, appId: string): Promise<Section> {
  const [saved, layout] = await Promise.all([c.store.getTravelSettings(appId), c.store.getAppLayout(appId)]);
  const travel = travelSettingsOf(saved);
  const languages = ((layout?.published ?? layout?.draft)?.languages.available ?? ["en"]).map((l) => LANGUAGE_NAMES[l] ?? l).join(" · ");
  const mode = travel.hotels && travel.flights ? "both" : travel.hotels ? "hotels" : "flights";
  const edit: Action = {
    id: "travel",
    label: c.w("Change what the app does", "تغيير ما يقدمه التطبيق", "Uygulamanın yaptığını değiştir"),
    fields: [
      field.switch("hotels", c.w("Hotels", "الفنادق", "Oteller"), { hint: c.w("Search, rooms, checkout, bookings, messages", "البحث والغرف والدفع والحجوزات والرسائل", "Arama, odalar, ödeme, rezervasyonlar, mesajlar") }),
      field.select("hotelSource", c.w("Where the hotels come from", "مصدر الفنادق", "Oteller nereden gelir"), sourceOptions(c, HOTEL_SOURCES), { hint: sourceHint(c, HOTEL_SOURCES), when: { field: "hotels", is: ["on"] } }),
      field.switch("flights", c.w("Flights", "الرحلات الجوية", "Uçuşlar"), { hint: c.w("Search, fares, seats, boarding passes, price alerts", "البحث والأسعار والمقاعد وبطاقات الصعود وتنبيهات الأسعار", "Arama, ücretler, koltuklar, biniş kartları, fiyat uyarıları") }),
      field.select("flightSource", c.w("Where the flights come from", "مصدر الرحلات", "Uçuşlar nereden gelir"), sourceOptions(c, FLIGHT_SOURCES), { hint: sourceHint(c, FLIGHT_SOURCES), when: { field: "flights", is: ["on"] } }),
      field.info("travelNote", c.w("At least one part stays on: the app needs hotels or flights.", "يجب أن يبقى جزء واحد على الأقل يعمل: يحتاج التطبيق إلى فنادق أو رحلات.", "En az bir bölüm açık kalır: uygulamanın otellere veya uçuşlara ihtiyacı var.")),
    ],
    values: { hotels: on(travel.hotels), flights: on(travel.flights), hotelSource: travel.hotelSource, flightSource: travel.flightSource },
  };
  return {
    title: c.w("Travel: what this app does", "السفر: ما يقدمه هذا التطبيق", "Seyahat: bu uygulama ne yapar"),
    text: `${c.w("Turn on hotels, flights or both. The app builds its tabs and home from what is on; changes reach the app on its next start.", "شغّل الفنادق أو الرحلات أو كليهما. يبني التطبيق تبويباته وصفحته الرئيسية مما يعمل، وتصل التغييرات عند تشغيله التالي.", "Otelleri, uçuşları veya ikisini aç. Uygulama sekmelerini ve ana sayfasını açık olanlardan kurar; değişiklikler sonraki açılışta ulaşır.")}\n\n${word(c, MODE_NOTES, mode)}`,
    facts: [
      fact(c.w("On now", "يعمل الآن", "Şu an açık"), word(c, MODES, mode)),
      fact(c.w("The app's tabs", "تبويبات التطبيق", "Uygulamanın sekmeleri"), word(c, TABS, mode)),
      travel.hotels ? fact(c.w("Where the hotels come from", "مصدر الفنادق", "Oteller nereden gelir"), word(c, SOURCES, travel.hotelSource)) : null,
      travel.flights ? fact(c.w("Where the flights come from", "مصدر الرحلات", "Uçuşlar nereden gelir"), word(c, SOURCES, travel.flightSource)) : null,
      fact(c.w("Payments", "المدفوعات", "Ödemeler"), c.w("The client's own gateway", "بوابة دفع العميل نفسه", "Müşterinin kendi ödeme altyapısı")),
      fact(c.w("Yallapp commission", "عمولة Yallapp", "Yallapp komisyonu"), none(c)),
      fact(c.w("Currencies", "العملات", "Para birimleri"), c.w(`Every currency (${CATALOG_CURRENCIES.length})`, `كل العملات (${CATALOG_CURRENCIES.length})`, `Tüm para birimleri (${CATALOG_CURRENCIES.length})`)),
      fact(c.w("Languages", "اللغات", "Diller"), languages),
    ],
    actions: [edit],
  };
}

const whose = (c: AdminContent, id: string, form: FormData) => forApp(c, id, form);

export const clientApps: AdminCollection = {
  id: "client-apps",
  icon: "smartphone",
  group: "clients",
  permission: "view",
  change: "clients.edit",
  parent: "clients",
  modern: true,
  label: (c) => c.w("Apps", "التطبيقات", "Uygulamalar"),
  empty: (c) => c.w("The client hasn't chosen an app type yet.", "لم يختر العميل نوع التطبيق بعد.", "Müşteri henüz bir uygulama türü seçmedi."),
  list: appRows,
  detail: appDetail,
  acts: {
    ...planActs(whose),
    check: {
      permission: "view",
      action: async (data) => {
        const { status: answer } = await checkConnectionAction({ status: null }, data);
        return { ok: true, values: { ok: answer?.ok ? "yes" : "", message: answer?.message ?? "", problems: JSON.stringify(answer?.problems ?? []) } };
      },
      data: (c, id, _v, form) => whose(c, id, form),
      shows: (c, state) => {
        const good = state?.values?.ok === "yes";
        // "The address is valid: Use https…": each part has its own words.
        const problems = (JSON.parse(state?.values?.problems ?? "[]") as string[]).map((p) => {
          const at = p.indexOf(": ");
          return at < 0 ? { title: c.k(p) } : { title: c.k(p.slice(0, at)), detail: c.k(p.slice(at + 2)) };
        });
        return [{ title: c.w("Connection", "الاتصال", "Bağlantı"), tone: good ? "good" : "bad", text: c.k(state?.values?.message ?? ""), lines: problems }];
      },
    },
    "wordpress-ready": { action: saysDone(saves(wordpressReadyAction)), permission: "clients.edit", data: (c, id, _v, form) => whose(c, id, form) },
    host: { action: saysDone(setHostedApiAction), permission: "clients.edit", data: async (c, id, _v, form) => (await whose(c, id, form), form.set("hosted", "1")) },
    unhost: { action: saysDone(setHostedApiAction), permission: "clients.edit", data: async (c, id, _v, form) => (await whose(c, id, form), form.set("hosted", "0")) },
    review: { action: saves(setReviewModeAction), permission: "publishing.manage", data: (c, id, _v, form) => whose(c, id, form) },
    switches: { action: saves(setAppSwitchesAction), permission: "switches.edit", data: (c, id, _v, form) => whose(c, id, form) },
    travel: { action: saves(setTravelPartsAction), permission: "switches.edit", data: (c, id, _v, form) => whose(c, id, form) },
    "add-pack": { action: saysDone(addStoragePackAction), permission: "clients.license", data: (c, id, _v, form) => whose(c, id, form) },
    "remove-pack": { action: saysDone(removeStoragePackAction), permission: "clients.license", data: (c, id, _v, form) => whose(c, id, form) },
  },
};
