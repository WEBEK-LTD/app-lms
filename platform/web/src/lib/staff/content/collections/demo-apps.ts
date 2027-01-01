import { buildDemoAction, demosRefreshedAction, refreshDemoAction, setDemoDownloadAction } from "@/app/actions/admin-demos";
import { BUILD_STATUS_LABEL } from "../../../builds/view";
import type { App, Build, BuildStatus } from "../../../data/types";
import { demoClient, demoSecondAppVariant, isDownloadableBuild, listDemoApps } from "../../../demo/apps";
import { ALL_DEMO_TYPES, DEMO_ACCOUNT, DEMO_RETENTION_HOURS, DEMO_SIGN_IN, DEMO_SLUGS, demoIdOf, demoKind, isStoreTemplateDemo, isStudioDemo, PREMIUM_ACADEMY_DEMO, STORE_TEMPLATE_LABELS, type DemoId } from "../../../demo/constants";
import { DEMO_BRANDS } from "../../../demo/content";
import { courierAppNameOf } from "../../../delivery/courier-app";
import { deliverySettingsOf } from "../../../delivery/settings";
import type { FormState } from "../../../forms";
import { fact, field } from "../../../owner/content/build";
import type { Action, Line } from "../../../owner/content/types";
import { staffAppNameOf } from "../../../school/staff-app";
import { many, status, type Words, word } from "../build";
import type { AdminAct, AdminCollection, AdminContent, Says } from "../types";
import { moment, noted } from "./market-kit";

/** 326 Admin › Demo apps: the apps people try on /demo, and Yallapp Studio's on /demo/studio. */

const SHOPS: Words = {
  flowers: ["Flower shop", "متجر زهور", "Çiçekçi"],
  clothes: ["Clothes shop", "متجر ملابس", "Giyim mağazası"],
  kids: ["Kids' clothes shop", "متجر ملابس أطفال", "Çocuk giyim mağazası"],
  beauty: ["Cosmetics shop", "متجر مستحضرات تجميل", "Kozmetik mağazası"],
  toys: ["Toy shop", "متجر ألعاب", "Oyuncakçı"],
  decor: ["Home decor shop", "متجر ديكور منزلي", "Ev dekorasyonu mağazası"],
  crochet: ["Crochet shop", "متجر كروشيه", "Tığ işi mağazası"],
  furniture: ["Furniture shop", "متجر أثاث", "Mobilya mağazası"],
  electronics: ["Electronics shop", "متجر إلكترونيات", "Elektronik mağazası"],
  mobiles: ["Phone shop", "متجر هواتف", "Telefon mağazası"],
  computers: ["Computers shop", "متجر حواسيب", "Bilgisayar mağazası"],
};
const BUILD_TONES: Record<BuildStatus, string> = { ready: "success", failed: "error", building: "warn", queued: "neutral" };
const DONE: Record<string, string> = {
  build: "The build is queued. It shows here, and on the build queue, as it runs.",
  download: "The demo page now offers this build for download.",
  no_download: "The demo page shows \"Coming soon\" for this app again.",
};
const ERRORS: Record<string, string> = {
  not_demo: "That isn't a demo app.",
  not_downloadable: "Only a ready build with an Android APK can be the download.",
  setup_incomplete: "The demo app's setup isn't complete. Refresh it first.",
  license_inactive: "The demo app's license isn't active. Refresh it first.",
  build_running: "A build of this app is already in progress.",
  version_too_low: "The version is lower than the last build's.",
  invalid_config: "The build config isn't valid. Refresh the demo app and try again.",
  courier_app_off: "This demo has no couriers' or drivers' app.",
  vendor_app_off: "This demo has no vendor app.",
  staff_app_off: "This demo has no staff app. Refresh it first.",
  "": "That didn't work. Please try again.",
};
const done = (query: URLSearchParams) => DONE[query.get("done") ?? ""];

const isDemo = (id: string): id is DemoId => (ALL_DEMO_TYPES as readonly string[]).includes(id);
const nameOf = (id: string) => (isDemo(id) ? DEMO_BRANDS[id].appName : id);
const familyOf = (id: DemoId) => (isStudioDemo(id) ? "studio" : "regular");
const pageOf = (id: DemoId) => (isStudioDemo(id) ? "/demo/studio" : "/demo");
const kindOfDemo = (c: AdminContent, id: DemoId) => (id === PREMIUM_ACADEMY_DEMO ? c.w("Premium academy", "أكاديمية متميزة", "Premium akademi") : isStoreTemplateDemo(id) ? (SHOPS[id] ? word(c, SHOPS, id) : STORE_TEMPLATE_LABELS[id]) : c.k(demoKind(id).name));

/** 156 A refreshed demo loses what was changed on it in Studio: asked first. */
const losing = (c: AdminContent) => c.w("This puts back the demo's own design and removes any changes made to it in Studio (its pages and Studio › Screens). Continue?", "سيعيد هذا تصميم التطبيق التجريبي الأصلي ويحذف كل ما عُدّل عليه في Studio (صفحاته وشاشاته). هل تريد المتابعة؟", "Bu, demonun kendi tasarımını geri getirir ve Studio'da yapılan değişiklikleri (sayfaları ve Studio › Ekranlar) siler. Devam edilsin mi?");

const buildLine = (c: AdminContent, b: Build, live: boolean, page: string): Line => ({
  title: `#${b.number} · ${b.versionName}`,
  detail: moment(c, b.createdAt),
  amount: live ? c.w(`On ${page}`, `معروض على ${page}`, `${page} sayfasında`) : null,
  status: status(c.k(BUILD_STATUS_LABEL[b.status]), BUILD_TONES[b.status]),
});

async function downloadOf(c: AdminContent, app: App | null): Promise<Build | null> {
  const build = app?.demoBuildId ? await c.store.getBuild(app.demoBuildId) : null;
  return app && build && isDownloadableBuild(app, build) ? build : null;
}

async function refreshOne(data: FormData): Promise<FormState> {
  const outcome = await refreshDemoAction(String(data.get("id") ?? ""));
  await demosRefreshedAction();
  return outcome.ok ? { ok: true, message: outcome.created ? "Created." : "Up to date." } : { message: outcome.error };
}

/** How long one request goes on starting another demo: each one is a few hundred queries. */
const REFRESH_MS = 12_000;
const HOUR = 3_600_000;
type Outcome = { id: string; state: "created" | "done" | "failed" | "left"; error?: string };

/** The chosen demos one after another, as the page's "Refresh all" does; those there was no time for are said, and ticked the next time. */
async function refreshMany(data: FormData): Promise<FormState & { outcomes: Outcome[] }> {
  const ids = data.getAll("demos").map(String);
  if (!ids.length) return { errors: { demos: "Choose at least one demo app." }, outcomes: [] };
  const until = Date.now() + REFRESH_MS;
  const outcomes: Outcome[] = [];
  for (const id of ids) {
    if (outcomes.length && Date.now() > until) {
      outcomes.push({ id, state: "left" });
      continue;
    }
    const outcome = await refreshDemoAction(id);
    outcomes.push(outcome.ok ? { id, state: outcome.created ? "created" : "done" } : { id, state: "failed", error: outcome.error });
  }
  await demosRefreshedAction();
  const count = (state: Outcome["state"]) => outcomes.filter((o) => o.state === state).length;
  const message = count("failed")
    ? `Done, but ${count("failed")} of ${ids.length} didn't finish. Refresh those again on their own.`
    : count("left")
      ? `${ids.length - count("left")} of ${ids.length} done. Refresh again to go on with the rest: they're the ones ticked.`
      : "The demo apps are created and up to date.";
  return { ok: true, message, outcomes };
}

const refreshingMany: AdminAct = {
  action: refreshMany,
  shows: (c, state) => {
    const words = { created: [c.w("Created", "أُنشئ", "Oluşturuldu"), "success"], done: [c.w("Up to date", "محدّث", "Güncel"), "success"], failed: [c.w("Didn't finish", "لم يكتمل", "Tamamlanmadı"), "error"], left: [c.w("Waiting", "ينتظر دوره", "Bekliyor"), "neutral"] } as const;
    const outcomes = (state as { outcomes?: Outcome[] } | undefined)?.outcomes ?? [];
    return [{ title: c.w("Each demo app", "كل تطبيق تجريبي", "Her demo uygulama"), lines: outcomes.map((o) => ({ title: nameOf(o.id), detail: o.error ? c.k(o.error) : null, status: status(words[o.state][0], words[o.state][1]) })) }];
  },
};

const build = (variant?: "second"): AdminAct => ({
  action: noted(buildDemoAction, done, ERRORS),
  data: async (c, id, _values, form) => {
    const app = (await listDemoApps(c.store, { fresh: true })).find((a) => demoIdOf(a) === id);
    form.set("family", isDemo(id) ? familyOf(id) : "regular");
    form.set("appId", app?.id ?? "");
    if (variant && app) form.set("variant", demoSecondAppVariant(app) ?? "");
  },
});

export const demos: AdminCollection = {
  id: "demos",
  icon: "smartphone",
  group: "content",
  permission: "view",
  change: "demos.manage",
  modern: true,
  label: (c) => c.w("Demo apps", "التطبيقات التجريبية", "Demo uygulamalar"),
  head: async (c) => [
    {
      title: null,
      text: c.w(
        `One app per type on the hosted API, for people to try before they pay. They belong to the account ${DEMO_ACCOUNT.email} on the Business plan without an end date, and are left out of the overview's numbers.`,
        `تطبيق لكل نوع ليجرّبه الناس قبل الدفع. تتبع الحساب ${DEMO_ACCOUNT.email} على باقة Business بدون تاريخ انتهاء، ولا تُحسب في أرقام النظرة العامة.`,
        `İnsanların ödemeden önce denemesi için her türden bir uygulama. ${DEMO_ACCOUNT.email} hesabına aittir, bitiş tarihi olmayan Business planındadır ve genel bakış sayılarına katılmaz.`,
      ),
      facts: [fact(c.w("The demo page", "صفحة التجربة", "Demo sayfası"), c.link("/demo"), "link"), fact(c.w("Yallapp Studio's demo page", "صفحة تجربة Yallapp Studio", "Yallapp Studio'nun demo sayfası"), c.link("/demo/studio"), "link")],
    },
    {
      title: c.w("How visitors sign in", "كيف يسجل الزوار الدخول", "Ziyaretçiler nasıl giriş yapar"),
      facts: [fact(c.w("Number", "الرقم", "Numara"), DEMO_SIGN_IN.display, "code"), fact(c.w("Code", "الرمز", "Kod"), DEMO_SIGN_IN.code, "code")],
      text: c.w(
        `Shown on the demo page. No message is sent. It works in the demo apps only, never in a client's app, and is limited per visitor and per app. Visitors share one account; what they add (orders, bookings, messages, favorites, progress) is deleted by the daily job after ${DEMO_RETENTION_HOURS} hours. Checkout in a demo app never asks for a card.`,
        `يظهران في صفحة التجربة ولا تُرسل أي رسالة. يعملان في التطبيقات التجريبية فقط وليس في تطبيق أي عميل، بحد لكل زائر ولكل تطبيق. يتشارك الزوار حسابًا واحدًا، وما يضيفونه (طلبات وحجوزات ورسائل ومفضلة وتقدم) يُحذف يوميًا بعد ${DEMO_RETENTION_HOURS} ساعة. الدفع في التطبيق التجريبي لا يطلب بطاقة أبدًا.`,
        `Demo sayfasında gösterilir. Mesaj gönderilmez. Yalnızca demo uygulamalarda çalışır, müşteri uygulamalarında asla; ziyaretçi ve uygulama başına sınırlıdır. Ziyaretçiler tek hesabı paylaşır; ekledikleri (siparişler, rezervasyonlar, mesajlar, favoriler, ilerleme) ${DEMO_RETENTION_HOURS} saat sonra günlük işle silinir. Demo uygulamada ödeme asla kart istemez.`,
      ),
    },
  ],
  tools: async (c) => {
    const apps = await listDemoApps(c.store, { fresh: true });
    const appOf = (id: DemoId) => apps.find((a) => demoIdOf(a) === id);
    return (["regular", "studio"] as const).map((family): Action => {
      const ids = ALL_DEMO_TYPES.filter((id) => familyOf(id) === family);
      // Ticked: those not refreshed within the hour, so a second time goes on with the rest.
      const left = ids.filter((id) => c.now.getTime() - (appOf(id)?.updatedAt.getTime() ?? 0) > HOUR);
      const some = ids.some(appOf);
      return {
        id: `refresh-${family}`,
        label:
          family === "studio"
            ? some
              ? c.w("Refresh Studio's demo apps", "تحديث تطبيقات Studio التجريبية", "Studio demolarını yenile")
              : c.w("Create Studio's demo apps", "إنشاء تطبيقات Studio التجريبية", "Studio demolarını oluştur")
            : some
              ? c.w("Refresh the regular demo apps", "تحديث التطبيقات التجريبية العادية", "Normal demoları yenile")
              : c.w("Create the regular demo apps", "إنشاء التطبيقات التجريبية العادية", "Normal demoları oluştur"),
        confirm: some ? losing(c) : undefined,
        fields: [
          field.many("demos", c.w("Demo apps", "التطبيقات التجريبية", "Demo uygulamalar"), ids.map((id) => ({ value: id, label: nameOf(id) })), {
            hint: c.w("Safe to run again: it updates the apps and their content, never duplicates them. One demo at a time; those there is no time for stay ticked for the next time.", "يمكن تكراره بأمان: يحدّث التطبيقات ومحتواها ولا يكررها. تطبيق واحد في كل مرة، وما لم يكفِ الوقت له يبقى مختارًا للمرة التالية.", "Yeniden çalıştırmak güvenlidir: uygulamaları ve içeriklerini günceller, asla çoğaltmaz. Her seferinde bir demo; vakit yetmeyenler sonraki sefer için işaretli kalır."),
          }),
        ],
        values: { demos: many(left.length ? left : ids) },
      };
    });
  },
  filters: (c) => [
    { value: "regular", label: c.w("Regular apps", "التطبيقات العادية", "Normal uygulamalar") },
    { value: "studio", label: "Yallapp Studio" },
  ],
  list: async (c) => {
    const apps = await listDemoApps(c.store, { fresh: true });
    return Promise.all(
      ALL_DEMO_TYPES.map(async (id) => {
        const app = apps.find((a) => demoIdOf(a) === id) ?? null;
        const [newest] = app ? await c.store.listBuildsByApp(app.id, 1) : [];
        return {
          id,
          title: nameOf(id),
          subtitle: kindOfDemo(c, id),
          status: app ? ((await downloadOf(c, app)) ? status(c.w("Download live", "التنزيل متاح", "İndirme yayında"), "success") : status(c.w("Coming soon", "قريبًا", "Yakında"))) : status(c.w("Not created yet", "لم يُنشأ بعد", "Henüz oluşturulmadı"), "warn"),
          meta: [newest ? `#${newest.number} · ${newest.versionName} · ${c.k(BUILD_STATUS_LABEL[newest.status])}` : null],
          filters: [familyOf(id)],
        };
      }),
    );
  },
  detail: async (c, id) => {
    if (!isDemo(id)) return null;
    const [client, apps] = await Promise.all([demoClient(c.store, { fresh: true }), listDemoApps(c.store, { fresh: true })]);
    const app = apps.find((a) => demoIdOf(a) === id) ?? null;
    const page = pageOf(id);
    const head = { title: nameOf(id), subtitle: c.w(`${kindOfDemo(c, id)} demo`, `تجريبي: ${kindOfDemo(c, id)}`, `${kindOfDemo(c, id)} demosu`) };
    if (!app)
      return {
        ...head,
        status: status(c.w("Not created yet", "لم يُنشأ بعد", "Henüz oluşturulmadı"), "warn"),
        actions: [{ id: "create", label: c.w("Create", "إنشاء", "Oluştur"), tone: "primary" }],
        sections: [{ title: null, text: c.w("Made on its own: the other demos keep what was changed on them.", "يُنشأ وحده: تحتفظ التطبيقات الأخرى بما عُدّل عليها.", "Tek başına oluşturulur: diğer demolar üzerlerindeki değişiklikleri korur.") }],
      };
    const variant = demoSecondAppVariant(app);
    const [builds, live, delivery, seconds] = await Promise.all([c.store.listBuildsByApp(app.id, 8), downloadOf(c, app), variant === "courier" ? c.store.getDeliverySettings(app.id) : null, variant ? c.store.listBuildsByApp(app.id, 4, variant) : []]);
    const second = variant === "staff" ? staffAppNameOf(app) : variant ? courierAppNameOf(app, deliverySettingsOf(delivery)) : null;
    const address = c.link(`/demo/download/${DEMO_SLUGS[id]}`);
    const ready = builds.filter((b) => isDownloadableBuild(app, b));
    const actions: Action[] = [
      { id: "refresh", label: c.w("Refresh", "تحديث", "Yenile"), confirm: losing(c) },
      { id: "build", label: c.w("Start a build", "بدء بناء نسخة", "Derleme başlat"), tone: "primary" },
    ];
    return {
      ...head,
      status: live ? status(c.w("Download live", "التنزيل متاح", "İndirme yayında"), "success") : status(c.w(`Coming soon on ${page}`, `قريبًا على ${page}`, `${page} sayfasında yakında`)),
      actions,
      sections: [
        {
          title: c.w("Public download", "التنزيل العام", "Herkese açık indirme"),
          text: c.w(`Ready builds with an APK, offered on ${page}.`, `النسخ الجاهزة التي بها ملف APK، تُعرض على ${page}.`, `APK'sı olan hazır derlemeler ${page} sayfasında sunulur.`),
          facts: [fact(c.w("Build", "النسخة", "Derleme"), live ? `#${live.number} (${live.versionName})` : c.w("None: shows \"Coming soon\"", "لا توجد: يظهر \"قريبًا\"", "Yok: \"Yakında\" görünür")), fact(c.w("Link for everyone", "رابط للجميع", "Herkes için bağlantı"), address, "link")],
          actions: [
            {
              id: "download",
              label: c.w("Choose the download", "اختيار نسخة التنزيل", "İndirmeyi seç"),
              fields: [
                field.select("buildId", c.w("Public download", "التنزيل العام", "Herkese açık indirme"), [
                  { value: "", label: c.w("None: show \"Coming soon\"", "لا توجد: إظهار \"قريبًا\"", "Yok: \"Yakında\" göster") },
                  // The one offered now may be older than the builds listed.
                  ...(live && !ready.some((b) => b.id === live.id) ? [live, ...ready] : ready).map((b) => ({ value: b.id, label: c.w(`Build #${b.number} (${b.versionName}), ${moment(c, b.finishedAt ?? b.createdAt)}`, `النسخة #${b.number} (${b.versionName})، ${moment(c, b.finishedAt ?? b.createdAt)}`, `Derleme #${b.number} (${b.versionName}), ${moment(c, b.finishedAt ?? b.createdAt)}`) })),
                ]),
              ],
              values: { buildId: live?.id ?? "" },
            },
          ],
        },
        { title: c.w("Builds", "النسخ", "Derlemeler"), text: builds.length ? null : c.w("No builds yet. Start one once the build setup in build/README.md is done.", "لا توجد نسخ بعد. ابدأ واحدة بعد إتمام إعداد البناء الموضح في build/README.md.", "Henüz derleme yok. build/README.md'deki kurulum bitince bir tane başlatın."), lines: builds.map((b) => buildLine(c, b, live?.id === b.id, page)) },
        ...(second
          ? [
              {
                title: second,
                text:
                  variant === "staff"
                    ? c.w("The teachers' and staff's own app: the main app is for students and parents only, so offer both. The demo number signs in to both. Its newest ready build is offered next to the app.", "تطبيق المدرسين والموظفين: التطبيق الأساسي للطلاب وأولياء الأمور فقط، فاعرض الاثنين. رقم التجربة يعمل في كليهما، وتُعرض أحدث نسخة جاهزة منه بجانب التطبيق.", "Öğretmenlerin ve personelin kendi uygulaması: ana uygulama yalnızca öğrenciler ve veliler içindir, ikisini de sunun. Demo numarası ikisinde de geçerlidir. En yeni hazır derlemesi uygulamanın yanında sunulur.")
                    : c.w("The couriers' or drivers' own app: the customers' app has no Courier or Driver mode, so offer both. Its newest ready build is offered next to the app.", "تطبيق المناديب أو السائقين: تطبيق العملاء ليس به وضع المندوب أو السائق، فاعرض الاثنين. تُعرض أحدث نسخة جاهزة منه بجانب التطبيق.", "Kuryelerin veya sürücülerin kendi uygulaması: müşteri uygulamasında Kurye veya Sürücü modu yoktur, ikisini de sunun. En yeni hazır derlemesi uygulamanın yanında sunulur."),
                facts: [fact(c.w("Link for everyone", "رابط للجميع", "Herkes için bağlantı"), `${address}?app=second`, "link")],
                lines: seconds.map((b) => buildLine(c, b, false, page)),
                actions: [{ id: "build-second", label: c.w(`Start a build of ${second}`, `بدء بناء نسخة من ${second}`, `${second} derlemesi başlat`) }],
              },
            ]
          : []),
        { title: null, facts: client && c.may("clients.edit") ? [{ label: c.w("The demo account", "حساب التجربة", "Demo hesabı"), value: c.w("Open its apps", "فتح تطبيقاته", "Uygulamalarını aç"), to: { collection: "clients", item: client.id } }] : [] },
      ],
    };
  },
  acts: {
    create: { action: refreshOne },
    refresh: { action: refreshOne },
    build: build(),
    "build-second": build("second"),
    download: {
      action: noted(setDemoDownloadAction, done, ERRORS),
      data: async (c, id, _values, form) => {
        form.set("family", isDemo(id) ? familyOf(id) : "regular");
        form.set("appId", (await listDemoApps(c.store, { fresh: true })).find((a) => demoIdOf(a) === id)?.id ?? "");
      },
    },
    "refresh-regular": refreshingMany,
    "refresh-studio": refreshingMany,
  },
};

export const demoSays: readonly Says[] = [
  ["The build is queued. It shows here, and on the build queue, as it runs.", "أُضيف البناء إلى الطابور، ويظهر هنا وفي طابور البناء أثناء عمله.", "Derleme sıraya alındı. Çalışırken burada ve derleme sırasında görünür."],
  ["The demo page now offers this build for download.", "تعرض صفحة التجربة هذه النسخة للتنزيل الآن.", "Demo sayfası artık bu derlemeyi indirmeye sunuyor."],
  ["The demo page shows \"Coming soon\" for this app again.", "عادت صفحة التجربة لإظهار \"قريبًا\" لهذا التطبيق.", "Demo sayfası bu uygulama için yeniden \"Yakında\" gösteriyor."],
  ["That isn't a demo app.", "هذا ليس تطبيقًا تجريبيًا.", "Bu bir demo uygulama değil."],
  ["That isn't one of the demo app types.", "هذا ليس من أنواع التطبيقات التجريبية.", "Bu, demo uygulama türlerinden biri değil."],
  ["Only a ready build with an Android APK can be the download.", "لا يصلح للتنزيل إلا نسخة جاهزة بها ملف APK لأندرويد.", "Yalnızca Android APK'sı olan hazır bir derleme indirmeye sunulabilir."],
  ["The demo app's setup isn't complete. Refresh it first.", "إعداد التطبيق التجريبي غير مكتمل. حدّثه أولًا.", "Demo uygulamanın kurulumu tamamlanmamış. Önce yenileyin."],
  ["The demo app's license isn't active. Refresh it first.", "ترخيص التطبيق التجريبي غير مفعّل. حدّثه أولًا.", "Demo uygulamanın lisansı etkin değil. Önce yenileyin."],
  ["A build of this app is already in progress.", "يجري بناء نسخة من هذا التطبيق بالفعل.", "Bu uygulamanın bir derlemesi zaten sürüyor."],
  ["The version is lower than the last build's.", "رقم الإصدار أقل من آخر نسخة.", "Sürüm, son derlemeninkinden düşük."],
  ["The build config isn't valid. Refresh the demo app and try again.", "إعدادات البناء غير صالحة. حدّث التطبيق التجريبي وحاول من جديد.", "Derleme yapılandırması geçerli değil. Demo uygulamayı yenileyip tekrar deneyin."],
  ["This demo has no couriers' or drivers' app.", "ليس لهذا التطبيق التجريبي تطبيق مناديب أو سائقين.", "Bu demonun kurye veya sürücü uygulaması yok."],
  ["This demo has no vendor app.", "ليس لهذا التطبيق التجريبي تطبيق بائعين.", "Bu demonun satıcı uygulaması yok."],
  ["This demo has no staff app. Refresh it first.", "ليس لهذا التطبيق التجريبي تطبيق موظفين. حدّثه أولًا.", "Bu demonun personel uygulaması yok. Önce yenileyin."],
  ["That didn't work. Please try again.", "لم ينجح ذلك. حاول من جديد.", "Bu işe yaramadı. Lütfen yeniden deneyin."],
  ["Created.", "تم الإنشاء.", "Oluşturuldu."],
  ["Up to date.", "محدّث.", "Güncel."],
  ["Choose at least one demo app.", "اختر تطبيقًا تجريبيًا واحدًا على الأقل.", "En az bir demo uygulama seçin."],
  ["The demo apps are created and up to date.", "التطبيقات التجريبية موجودة ومحدّثة.", "Demo uygulamalar oluşturuldu ve güncel."],
  ["Done, but {} of {} didn't finish. Refresh those again on their own.", "انتهى، لكن {} من {} لم يكتمل. حدّث كلًا منها وحده.", "Bitti, ancak {} / {} tamamlanmadı. Onları tek tek yeniden yenileyin."],
  ["{} of {} done. Refresh again to go on with the rest: they're the ones ticked.", "اكتمل {} من {}. حدّث من جديد لإكمال الباقي، وهي المختارة في القائمة.", "{} / {} tamamlandı. Kalanlar için yeniden yenileyin: işaretli olanlar onlar."],
  ["{} already belongs to another account, so the demo account can't be made with it.", "{} مستخدم في حساب آخر، فلا يمكن إنشاء حساب التجربة به.", "{} başka bir hesaba ait, bu yüzden demo hesabı onunla oluşturulamaz."],
  ["The {} pages couldn't be published: {}", "تعذّر نشر صفحات {}: {}", "{} sayfaları yayınlanamadı: {}"],
  ["It stopped with an error: {}", "توقف بسبب خطأ: {}", "Bir hatayla durdu: {}"],
];
