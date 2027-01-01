import {
  addFirebaseProjectAction,
  checkFirebaseAction,
  makeNextFirebaseProjectAction,
  retryFirebaseProjectAction,
  saveFirebaseParentAction,
  updateFirebaseProjectAction,
  type FirebaseCheckState,
} from "@/app/actions/admin-firebase";
import { saveInvoiceSettingAction } from "@/app/actions/admin-invoice";
import { checkMediaGateAction, refreshRatesAction, saveRateOverrideAction } from "@/app/actions/admin-settings";
import { serverRows } from "@/app/admin/settings/summary";
import { COMPANY_PLACE, LEGAL_COMPANY_SINCE } from "../../../company";
import type { FirebaseProject } from "../../../data/types";
import { appUrl, yallappFirebaseEnv } from "../../../env";
import { poolParent } from "../../../firebase/env";
import { DEFAULT_MAX_APPS, FIREBASE_APP_LIMIT, POOL_LOW_ROOM, poolLow, poolOf, poolRoom } from "../../../firebase/pool";
import { PROJECT_STEPS, stepText } from "../../../firebase/projects";
import { oidcIssuer } from "../../../google/platform-keys";
import { currencyDigits, currencyOptions, ISO_CURRENCIES } from "../../../money/currencies";
import { RATES_ATTRIBUTION, RATES_SOURCE, ratesOf } from "../../../money/rates";
import { count, day, dayTime, fact, field, saves } from "../../../owner/content/build";
import type { Line } from "../../../owner/content/types";
import { INVOICE_LINES_MAX } from "../../../receipts/invoice-setting";
import { choices, status, word, type Words } from "../build";
import type { AdminCollection, AdminContent } from "../types";
import { note, now, quietly, savedBy, savedSetting, told, type StaffRuns } from "./settings-kit";

/** 326 Settings › Invoices, Currencies, Yallapp Firebase projects and Server. */

const okOrCheck = (c: AdminContent, ok: boolean) => (ok ? status(c.w("OK", "سليم", "Tamam"), "success") : status(c.w("Check", "راجع", "Kontrol edin"), "warn"));

export const settingsInvoices: AdminCollection = {
  id: "settings-invoices",
  icon: "receipt_long",
  group: "settings",
  permission: "view",
  change: "settings.edit",
  single: true,
  modern: true,
  label: (c) => c.w("Invoices", "الفواتير", "Faturalar"),
  head: async (c) => {
    const since = day(c, LEGAL_COMPANY_SINCE);
    return [
      note(
        c.w(
          `The receipts of plans and storage packs (a PDF in the payment email and in the dashboard) show Yallapp's name, the company that runs it with its number and registered office, the website and the contact details. A receipt for a payment before ${since} says ${COMPANY_PLACE} instead of the company, as it did then. Add other lines here when they should appear too, such as a VAT number: they show on every receipt, the earlier ones too.`,
          `تعرض إيصالات الباقات ومساحات التخزين (ملف PDF في رسالة الدفع وفي لوحة التحكم) اسم Yallapp والشركة التي تديره برقمها ومقرها المسجل، والموقع وبيانات التواصل. إيصال الدفعات قبل ${since} يذكر ${COMPANY_PLACE} بدلًا من الشركة كما كان وقتها. أضف هنا أي أسطر أخرى يجب أن تظهر، مثل الرقم الضريبي: تظهر في كل الإيصالات، القديمة أيضًا.`,
          `Planların ve depolama paketlerinin makbuzları (ödeme e-postasında ve panelde bir PDF) Yallapp'in adını, onu işleten şirketi numarası ve kayıtlı adresiyle, web sitesini ve iletişim bilgilerini gösterir. ${since} öncesi bir ödemenin makbuzu, o zamanki gibi şirket yerine ${COMPANY_PLACE} yazar. Vergi numarası gibi başka satırlar da görünecekse buraya ekleyin: eskiler dahil her makbuzda görünür.`,
        ),
      ),
      note(savedBy(c, await savedSetting(c, "invoice"), c.w("no lines.", "لا توجد أسطر.", "satır yok."))),
    ];
  },
  form: async (c) => ({
    fields: [
      field.long("lines", c.w("Lines under Yallapp's name", "الأسطر تحت اسم Yallapp", "Yallapp adının altındaki satırlar"), {
        hint: c.w(
          `One per line, at most ${INVOICE_LINES_MAX}, as they should appear under the company's name, number and registered office, which are there without them: a VAT number, for example. Leave it empty to add none.`,
          `سطر واحد لكل معلومة، ${INVOICE_LINES_MAX} على الأكثر، كما يجب أن تظهر تحت اسم الشركة ورقمها ومقرها المسجل الموجودة بدونها، مثل الرقم الضريبي. اتركه فارغًا لعدم إضافة شيء.`,
          `Her satıra bir tane, en fazla ${INVOICE_LINES_MAX}; zaten yer alan şirket adı, numarası ve kayıtlı adresin altında görünmesi gerektiği gibi: örneğin vergi numarası. Eklememek için boş bırakın.`,
        ),
      }),
    ],
    values: { lines: ((await savedSetting(c, "invoice"))?.value.lines ?? []).join("\n") },
  }),
  save: { action: told(saves(saveInvoiceSettingAction)) },
};

/* ------------------------------------------------------------ currencies */

const utc = (c: AdminContent, iso: string) => `${dayTime(c, iso)} UTC`;

export const settingsCurrencies: AdminCollection = {
  id: "settings-currencies",
  icon: "currency_exchange",
  group: "settings",
  permission: "view",
  change: "settings.edit",
  page: true,
  modern: true,
  label: (c) => c.w("Currencies", "العملات", "Para birimleri"),
  waits: async (c) => {
    const table = (await savedSetting(c, "exchangeRates"))?.value;
    return Number(!table || Boolean(table.failedAt));
  },
  detail: async (c) => {
    const table = (await savedSetting(c, "exchangeRates"))?.value ?? null;
    const rates = ratesOf(table, (await savedSetting(c, "rateOverrides"))?.value ?? null);
    const options = currencyOptions(c.lang);
    const withRate = options.filter((o) => rates.perDollar[o.code]);
    const without = options.filter((o) => !rates.perDollar[o.code]);
    const currency = c.w("Currency", "العملة", "Para birimi");
    return {
      title: c.w("Currencies", "العملات", "Para birimleri"),
      sections: [
        {
          title: c.w("The day's rates", "أسعار اليوم", "Günün kurları"),
          text: c.w(
            `Apps sell in any of the ${ISO_CURRENCIES.length} ISO 4217 currencies. Customers see prices in their own currency at these rates (the app asks with its region or the customer's choice), and pay in the shop's unless the shop charges in theirs. The daily job reads the rates once a day from ${RATES_SOURCE}'s open access endpoint (no key; caching and commercial conversion allowed with the attribution below, and the table itself isn't passed on). When a read fails, the last good rates stay.`,
            `تبيع التطبيقات بأي من عملات ISO 4217 وعددها ${ISO_CURRENCIES.length}. يرى المشتري الأسعار بعملته بهذه الأسعار (بحسب منطقة التطبيق أو اختياره)، ويدفع بعملة المتجر ما لم يكن المتجر يحصّل بعملة المشتري. تقرأ المهمة اليومية الأسعار مرة كل يوم من واجهة ${RATES_SOURCE} المفتوحة (بدون مفتاح؛ يُسمح بالتخزين والتحويل التجاري مع ذكر المصدر أدناه، ولا يُعاد نشر الجدول نفسه). إذا فشلت القراءة تبقى آخر أسعار صحيحة.`,
            `Uygulamalar ${ISO_CURRENCIES.length} ISO 4217 para biriminin herhangi biriyle satış yapar. Müşteriler fiyatları bu kurlarla kendi para biriminde görür (uygulama bölgesine veya müşterinin seçimine göre sorar) ve mağaza onların para biriminde tahsil etmiyorsa mağazanınkiyle öder. Günlük görev kurları günde bir kez ${RATES_SOURCE} açık erişim uç noktasından okur (anahtar gerekmez; aşağıdaki kaynak bilgisiyle önbelleğe almaya ve ticari dönüşüme izin verilir, tablonun kendisi paylaşılmaz). Okuma başarısız olursa son doğru kurlar kalır.`,
          ),
          facts: [
            fact(c.w("Rates of", "أسعار يوم", "Kur tarihi"), table ? table.date : c.w("None yet: press Refresh now, or wait for the daily job.", "لا توجد بعد: اضغط «تحديث الآن» أو انتظر المهمة اليومية.", "Henüz yok: Şimdi yenile'ye basın veya günlük görevi bekleyin.")),
            fact(c.w("Read", "وقت القراءة", "Okunma"), table ? c.w(`${utc(c, table.fetchedAt)} from ${table.source}`, `${utc(c, table.fetchedAt)} من ${table.source}`, `${utc(c, table.fetchedAt)}, ${table.source}`) : c.w("Never", "لم تُقرأ", "Hiç")),
            fact(c.w("Currencies with a rate", "العملات التي لها سعر", "Kuru olan para birimleri"), c.w(`${count(c, withRate.length)} of ${count(c, options.length)}`, `${count(c, withRate.length)} من ${count(c, options.length)}`, `${count(c, withRate.length)} / ${count(c, options.length)}`)),
            table?.failedAt ? { label: c.w("Last failed read", "آخر قراءة فاشلة", "Son başarısız okuma"), value: `${utc(c, table.failedAt)}: ${now(c, table.failure ?? "")}`, tone: "bad" } : null,
            { label: c.w("Source", "المصدر", "Kaynak"), value: RATES_ATTRIBUTION.text },
            { label: c.w("Its website", "موقع المصدر", "Web sitesi"), value: RATES_ATTRIBUTION.href, kind: "link" },
          ],
          actions: [{ id: "refresh", label: c.w("Refresh now", "تحديث الآن", "Şimdi yenile"), tone: "primary" }],
        },
        {
          title: c.w("The team's rates", "أسعار الفريق", "Ekibin kurları"),
          text: [
            c.w("A rate set here replaces the day's for that currency in every app until it's removed (save it empty). Units of the currency for one US dollar.", "السعر المحدد هنا يحل محل سعر اليوم لهذه العملة في كل التطبيقات حتى تُزيله (احفظه فارغًا). عدد وحدات العملة مقابل دولار أمريكي واحد.", "Burada belirlenen kur, kaldırılana kadar (boş kaydedin) her uygulamada o para birimi için günün kurunun yerini alır. Bir ABD doları için para biriminin birim sayısı."),
            rates.overridden.length ? null : c.w("None: every currency uses the day's rate.", "لا يوجد: كل عملة تستخدم سعر اليوم.", "Yok: her para birimi günün kurunu kullanıyor."),
          ].filter(Boolean).join("\n\n"),
          lines: rates.overridden.map((code) => ({ title: `1 USD = ${rates.perDollar[code]} ${code}`, detail: table?.rates[code] ? c.w(`The day's: ${table.rates[code]}`, `سعر اليوم: ${table.rates[code]}`, `Günün kuru: ${table.rates[code]}`) : null })),
          actions: [
            {
              id: "rate",
              label: c.w("Set a rate", "تحديد سعر", "Kur belirle"),
              fields: [
                field.select("code", currency, options.filter((o) => o.code !== "USD").map((o) => ({ value: o.code, label: [o.name, o.code, o.symbol && o.symbol !== o.code ? o.symbol : null].filter(Boolean).join(" · ") })), { required: true }),
                field.decimal("rate", c.w("Units for 1 USD", "عدد الوحدات مقابل 1 USD", "1 USD karşılığı"), { hint: c.w("Like 48.75. Empty: the day's rate.", "مثل 48.75. إذا تُرك فارغًا: سعر اليوم.", "Örneğin 48.75. Boş: günün kuru.") }),
              ],
              values: { code: "EGP", rate: "" },
            },
          ],
        },
        {
          title: c.w("Every currency", "كل العملات", "Tüm para birimleri"),
          text: c.w("Each currency's rate for one US dollar, and its digits after the point. A currency without a rate is shown to customers in the shop's own.", "سعر كل عملة مقابل دولار أمريكي واحد، وعدد الأرقام بعد الفاصلة. العملة التي ليس لها سعر تظهر أسعارها للمشتري بعملة المتجر.", "Her para biriminin bir ABD doları karşılığı ve virgülden sonraki basamak sayısı. Kuru olmayan para biriminde müşteriye mağazanın kendi para birimi gösterilir."),
          table: {
            columns: [{ label: currency }, { label: c.w("Code", "الرمز", "Kod") }, { label: c.w("Digits", "الأرقام العشرية", "Basamak"), number: true }, { label: "1 USD =", number: true }],
            rows: [...withRate, ...without].map((o) => ({
              cells: [
                o.name,
                o.code,
                String(currencyDigits(o.code)),
                rates.perDollar[o.code] ? `${rates.perDollar[o.code]}${rates.overridden.includes(o.code) ? ` ${c.w("(team)", "(الفريق)", "(ekip)")}` : ""}` : c.w("no rate", "بلا سعر", "kur yok"),
              ],
            })),
          },
        },
      ],
    };
  },
  acts: { refresh: { action: told(() => refreshRatesAction()) }, rate: { action: told(saves(saveRateOverrideAction)) } },
};

/* ------------------------------------------------------------ Yallapp's Firebase projects */

const PROJECT_STATES: Words = {
  open: ["Open", "مفتوح", "Açık"],
  full: ["Full", "ممتلئ", "Dolu"],
  closed: ["Closed", "مغلق", "Kapalı"],
  creating: ["Being made", "يُنشأ الآن", "Oluşturuluyor"],
};
const STATE_TONES: Record<FirebaseProject["status"], string> = { open: "success", full: "warn", closed: "neutral", creating: "info" };
const CHECKS: Words = {
  "Push sender": ["Push sender", "مرسل الإشعارات", "Bildirim gönderen hesap"],
  "Apps account": ["Apps account", "حساب التطبيقات", "Uygulama hesabı"],
  "Creating projects": ["Creating projects", "إنشاء المشاريع", "Proje oluşturma"],
};

const poolNow = async (c: AdminContent) => poolOf(await c.store.listFirebaseProjects(), await c.store.countAppFirebaseAppsByProject());
const stepOf = (c: AdminContent, p: FirebaseProject): string | null => {
  const step = p.creation && PROJECT_STEPS.indexOf(p.creation.step) + 1;
  if (!p.creation || !step) return null;
  const what = now(c, stepText(p.creation.step));
  const waiting = Boolean(p.creation.operation);
  return c.w(
    `Step ${step} of ${PROJECT_STEPS.length}: ${what}${waiting ? ", waiting for Google" : ""}`,
    `الخطوة ${step} من ${PROJECT_STEPS.length}: ${what}${waiting ? "، في انتظار Google" : ""}`,
    `${step}/${PROJECT_STEPS.length}. adım: ${what}${waiting ? ", Google bekleniyor" : ""}`,
  );
};
const roomText = (c: AdminContent, used: number, most: number, room: number) =>
  c.w(`${used} of ${most} apps · room for ${room} more`, `${used} من ${most} تطبيقًا · يتسع لـ ${room} أخرى`, `${used}/${most} uygulama · ${room} uygulamalık yer`);

/** The check's answer is its lines, right or wrong: shown, never only refused. */
const checked: StaffRuns = async () => {
  const state: FirebaseCheckState = await checkFirebaseAction();
  return state.lines ? { ...state, ok: true } : state;
};

const madeBy = (c: AdminContent, p: FirebaseProject) => (p.createdBy === "platform" ? c.w("Made by the platform", "أنشأته المنصة", "Platform oluşturdu") : c.w("Added by the team", "أضافه الفريق", "Ekip ekledi"));

export const settingsFirebase: AdminCollection = {
  id: "settings-firebase",
  icon: "local_fire_department",
  group: "settings",
  permission: "view",
  change: "settings.edit",
  modern: true,
  label: (c) => c.w("Yallapp Firebase projects", "مشاريع Firebase الخاصة بـ Yallapp", "Yallapp Firebase projeleri"),
  addLabel: (c) => c.w("Add a project made by hand", "إضافة مشروع أُنشئ يدويًا", "Elle oluşturulan projeyi ekle"),
  empty: (c) => c.w("No project yet.", "لا يوجد مشروع بعد.", "Henüz proje yok."),
  waits: async (c) => {
    if (!yallappFirebaseEnv()) return 0;
    const pool = await poolNow(c);
    return pool.filter((p) => p.project.status === "creating" && p.project.creation?.problem).length || Number(poolLow(pool));
  },
  head: async (c) => {
    const env = yallappFirebaseEnv();
    const [pool, parent, saved] = await Promise.all([poolNow(c), poolParent(c.store), savedSetting(c, "firebasePool")]);
    const room = poolRoom(pool);
    const creating = pool.find((p) => p.project.status === "creating")?.project ?? null;
    const issuer = oidcIssuer(appUrl());
    const unset = (name: string) => c.w(`${name} isn't set`, `لم يُضبط ${name}`, `${name} ayarlı değil`);
    const row = (title: string, ok: boolean, detail: string): Line => ({ title, detail, status: okOrCheck(c, ok) });
    return [
      ...(!env
        ? [
            note(
              c.w(
                "Yallapp's Firebase isn't set up on this server: every app uses its own Firebase, as before, and nothing calls Google. Set GOOGLE_WIF_PROVIDER, GOOGLE_PUSH_SERVICE_ACCOUNT and GOOGLE_FIREBASE_APPS_SERVICE_ACCOUNT in Netlify (LAUNCH-CHECKLIST 7z8).",
                "لم يُعدّ Firebase الخاص بـ Yallapp على هذا الخادم: يستخدم كل تطبيق Firebase الخاص به كما كان، ولا يُتصل بـ Google. اضبط GOOGLE_WIF_PROVIDER وGOOGLE_PUSH_SERVICE_ACCOUNT وGOOGLE_FIREBASE_APPS_SERVICE_ACCOUNT في Netlify (LAUNCH-CHECKLIST 7z8).",
                "Yallapp'in Firebase'i bu sunucuda kurulu değil: her uygulama önceki gibi kendi Firebase'ini kullanır ve Google'a çağrı yapılmaz. Netlify'da GOOGLE_WIF_PROVIDER, GOOGLE_PUSH_SERVICE_ACCOUNT ve GOOGLE_FIREBASE_APPS_SERVICE_ACCOUNT değerlerini ayarlayın (LAUNCH-CHECKLIST 7z8).",
              ),
              "info",
            ),
          ]
        : poolLow(pool)
          ? [
              note(
                `${c.w(`The pool is nearly full: room for ${room} more ${room === 1 ? "app" : "apps"} (under ${POOL_LOW_ROOM}).`, `المجموعة شبه ممتلئة: يتسع المكان لـ ${room} من التطبيقات (أقل من ${POOL_LOW_ROOM}).`, `Havuz neredeyse dolu: ${room} uygulamalık yer var (${POOL_LOW_ROOM} altında).`)} ${
                  creating
                    ? c.w(`The platform is making ${creating.projectId}.`, `تنشئ المنصة ${creating.projectId} الآن.`, `Platform ${creating.projectId} projesini oluşturuyor.`)
                    : parent
                      ? c.w("The platform makes the next project at its next run, or press “Make the next project now”.", "تنشئ المنصة المشروع التالي عند تشغيلها القادم، أو اضغط «أنشئ المشروع التالي الآن».", "Platform sıradaki projeyi bir sonraki çalışmasında oluşturur ya da “Sıradaki projeyi şimdi oluştur”a basın.")
                      : c.w("Set where new projects are made below, or add one made by hand.", "حدد أدناه أين تُنشأ المشاريع الجديدة، أو أضف مشروعًا أُنشئ يدويًا.", "Aşağıda yeni projelerin nerede oluşturulacağını belirleyin ya da elle oluşturulmuş bir proje ekleyin.")
                }`,
                "warn",
              ),
            ]
          : []),
      {
        title: c.w("The pool", "مجموعة المشاريع", "Havuz"),
        text: c.w(
          "Apps in “Yallapp sets up notifications” are registered in these projects, each client's apps in one (up to six: the customers' app and its second apps, on Android and iOS). A project takes new clients while it's open and has room; Firebase advises at most 30 apps a project.",
          "تُسجَّل في هذه المشاريع التطبيقات التي اختارت «يُعدّ Yallapp الإشعارات»، وتكون تطبيقات كل عميل في مشروع واحد (حتى ستة: تطبيق العملاء والتطبيقات الثانية على Android وiOS). يستقبل المشروع عملاء جددًا ما دام مفتوحًا وفيه مكان، وينصح Firebase بـ 30 تطبيقًا على الأكثر لكل مشروع.",
          "“Bildirimleri Yallapp kursun” seçen uygulamalar bu projelere kaydedilir; her müşterinin uygulamaları tek projededir (en fazla altı: müşteri uygulaması ve ikinci uygulamaları, Android ve iOS'ta). Proje açık olduğu ve yeri bulunduğu sürece yeni müşteri alır; Firebase proje başına en fazla 30 uygulama önerir.",
        ),
      },
      ...(env
        ? [
            {
              title: c.w("The next project", "المشروع التالي", "Sıradaki proje"),
              text: parent
                ? c.w("The platform makes the next project by itself when the pool runs low. You can start it now.", "تنشئ المنصة المشروع التالي بنفسها عندما يقل المكان. يمكنك بدء ذلك الآن.", "Havuz azaldığında platform sıradaki projeyi kendisi oluşturur. Şimdi de başlatabilirsiniz.")
                : c.w("Set where new projects are made, below, so the platform can make them by itself.", "حدد أدناه أين تُنشأ المشاريع الجديدة لتستطيع المنصة إنشاءها بنفسها.", "Platformun kendisi oluşturabilmesi için aşağıda yeni projelerin nerede oluşturulacağını belirleyin."),
              actions: [Boolean(parent) && { id: "next", label: c.w("Make the next project now", "أنشئ المشروع التالي الآن", "Sıradaki projeyi şimdi oluştur") }],
            },
          ]
        : []),
      {
        title: c.w("Check", "الفحص", "Kontrol"),
        text: c.w("Signs in to Google through Workload Identity Federation as the push sender and the apps account (no key exists anywhere), reads each project, and asks whether new projects can be made. Nothing is changed at Google.", "يسجّل الدخول إلى Google عبر Workload Identity Federation بحساب مرسل الإشعارات وحساب التطبيقات (لا يوجد مفتاح في أي مكان)، ويقرأ كل مشروع، ويسأل إن كان يمكن إنشاء مشاريع جديدة. لا يتغير شيء لدى Google.", "Workload Identity Federation ile bildirim gönderen hesap ve uygulama hesabı olarak Google'da oturum açar (hiçbir yerde anahtar yoktur), her projeyi okur ve yeni proje oluşturulup oluşturulamayacağını sorar. Google'da hiçbir şey değişmez."),
        lines: [
          row(c.w("Issuer", "جهة الإصدار", "Veren"), issuer.startsWith("https://"), issuer),
          row(c.w("Provider", "المزوّد", "Sağlayıcı"), Boolean(env), env?.provider ?? unset("GOOGLE_WIF_PROVIDER")),
          row(word(c, CHECKS, "Push sender"), Boolean(env), env?.pushAccount ?? unset("GOOGLE_PUSH_SERVICE_ACCOUNT")),
          row(word(c, CHECKS, "Apps account"), Boolean(env), env?.appsAccount ?? unset("GOOGLE_FIREBASE_APPS_SERVICE_ACCOUNT")),
          row(c.w("New projects under", "المشاريع الجديدة تحت", "Yeni projelerin yeri"), Boolean(parent), parent ?? c.w("Nowhere yet: set it below, or GOOGLE_FIREBASE_PROJECT_PARENT", "لم يُحدد بعد: حدده أدناه أو في GOOGLE_FIREBASE_PROJECT_PARENT", "Henüz yok: aşağıda ya da GOOGLE_FIREBASE_PROJECT_PARENT ile belirleyin")),
        ],
        actions: [env && { id: "check", label: c.w("Check", "فحص", "Kontrol et"), tone: "primary" }],
      },
      {
        title: c.w("Where new projects are made", "مكان إنشاء المشاريع الجديدة", "Yeni projelerin oluşturulduğu yer"),
        text: c.w("The organization or folder the apps account creates the pool's next projects in, with the Project Creator role there. Saved here, it's used over GOOGLE_FIREBASE_PROJECT_PARENT.", "المؤسسة أو المجلد الذي يُنشئ فيه حساب التطبيقات المشاريع التالية، وله هناك دور Project Creator. إذا حُفظ هنا يُستخدم بدلًا من GOOGLE_FIREBASE_PROJECT_PARENT.", "Uygulama hesabının havuzun sonraki projelerini oluşturduğu kuruluş veya klasör; orada Project Creator rolü gerekir. Burada kaydedilirse GOOGLE_FIREBASE_PROJECT_PARENT yerine kullanılır."),
        facts: [fact(c.w("Saved here", "المحفوظ هنا", "Burada kayıtlı"), saved?.value.parent ?? c.w("Nothing", "لا شيء", "Yok"))],
        actions: [
          {
            id: "parent",
            label: c.w("Change where projects are made", "تغيير مكان إنشاء المشاريع", "Projelerin yerini değiştir"),
            fields: [field.text("parent", c.w("Organization or folder", "المؤسسة أو المجلد", "Kuruluş veya klasör"), { hint: c.w("organizations/ or folders/ and its number, from Google Cloud › IAM & Admin › Settings, like organizations/123456789012. Empty: GOOGLE_FIREBASE_PROJECT_PARENT.", "اكتب organizations/ أو folders/ ثم الرقم من Google Cloud › IAM & Admin › Settings، مثل organizations/123456789012. إذا تُرك فارغًا: GOOGLE_FIREBASE_PROJECT_PARENT.", "organizations/ veya folders/ ve numarası; Google Cloud › IAM & Admin › Settings'ten, örneğin organizations/123456789012. Boş: GOOGLE_FIREBASE_PROJECT_PARENT.") })],
            values: { parent: saved?.value.parent ?? "" },
          },
        ],
      },
    ];
  },
  list: async (c) =>
    (await poolNow(c)).map(({ project: p, used, room }) => ({
      id: p.projectId,
      title: p.projectId,
      subtitle: p.status === "creating" ? stepOf(c, p) : roomText(c, used, p.maxApps, room),
      status: status(word(c, PROJECT_STATES, p.status), STATE_TONES[p.status]),
      meta: [madeBy(c, p)],
      waiting: p.status === "creating" && Boolean(p.creation?.problem),
    })),
  detail: async (c, id) => {
    const found = (await poolNow(c)).find((p) => p.project.projectId === id);
    if (!found) return null;
    const { project: p, used, room } = found;
    const creating = p.status === "creating" && p.creation;
    return {
      title: p.projectId,
      subtitle: madeBy(c, p),
      status: status(word(c, PROJECT_STATES, p.status), STATE_TONES[p.status]),
      canEdit: p.status !== "creating",
      actions: creating ? [{ id: "retry", label: c.w("Try again now", "حاول الآن مرة أخرى", "Şimdi yeniden dene"), tone: "primary" }] : [],
      sections: creating
        ? [
            { title: c.w("Being made", "يُنشأ الآن", "Oluşturuluyor"), text: stepOf(c, p) },
            ...(creating.problem
              ? [
                  note(
                    [
                      c.w(`Google said: ${creating.problem}`, `قالت Google: ${creating.problem}`, `Google'ın yanıtı: ${creating.problem}`),
                      creating.nextTryAt ? c.w(`The platform tries again after ${dayTime(c, creating.nextTryAt)}.`, `تحاول المنصة مرة أخرى بعد ${dayTime(c, creating.nextTryAt)}.`, `Platform ${dayTime(c, creating.nextTryAt)} sonrasında yeniden dener.`) : null,
                    ].filter(Boolean).join(" "),
                    "bad",
                  ),
                ]
              : []),
          ]
        : [
            {
              title: c.w("Apps in it", "التطبيقات فيه", "İçindeki uygulamalar"),
              tone: used >= p.maxApps ? "bad" : undefined,
              text: roomText(c, used, p.maxApps, room),
              chart: { kind: "share", labels: [c.w("Used", "المستخدم", "Kullanılan"), c.w("Room", "المتاح", "Boş")], series: [{ name: c.w("Apps", "التطبيقات", "Uygulamalar"), values: [used, Math.max(0, p.maxApps - used)] }] },
            },
            {
              title: c.w("The project", "المشروع", "Proje"),
              facts: [
                fact(c.w("Project ID", "معرّف المشروع", "Proje kimliği"), p.projectId, "code"),
                fact(c.w("Number", "الرقم", "Numara"), p.projectNumber, "code"),
                fact(c.w("API key ID", "معرّف مفتاح API", "API anahtarı kimliği"), p.apiKeyId, "code"),
                p.checkedAt
                  ? { label: c.w("Checked", "آخر فحص", "Kontrol"), value: `${dayTime(c, p.checkedAt)}: ${now(c, p.checkProblem ?? "Firebase answers for it.")}`, tone: p.checkProblem ? "bad" : "good" }
                  : fact(c.w("Checked", "آخر فحص", "Kontrol"), c.w("Not checked yet", "لم يُفحص بعد", "Henüz kontrol edilmedi")),
              ],
            },
          ],
    };
  },
  form: async (c, id) => {
    const most = field.whole("maxApps", c.w("Most apps", "أقصى عدد للتطبيقات", "En fazla uygulama"), { hint: c.w(`From 1 to ${FIREBASE_APP_LIMIT}. Empty: ${DEFAULT_MAX_APPS}.`, `من 1 إلى ${FIREBASE_APP_LIMIT}. إذا تُرك فارغًا: ${DEFAULT_MAX_APPS}.`, `1 ile ${FIREBASE_APP_LIMIT} arası. Boş: ${DEFAULT_MAX_APPS}.`) });
    if (id) {
      const p = await c.store.getFirebaseProject(id);
      if (!p || p.status === "creating") return null;
      return { fields: [field.select("status", c.w("Takes new clients", "استقبال عملاء جدد", "Yeni müşteri alır"), choices(c, PROJECT_STATES, ["open", "full", "closed"]), { required: true }), most], values: { status: p.status, maxApps: String(p.maxApps) } };
    }
    return {
      fields: [
        field.info("about", c.w("Only needed when the platform can't make projects itself: a project with Firebase added, its push-only API key and the two service accounts' roles (LAUNCH-CHECKLIST 7z8).", "تحتاج إليه فقط إذا لم تستطع المنصة إنشاء المشاريع بنفسها: مشروع أُضيف إليه Firebase، ومفتاح API الخاص بالإشعارات فقط، وأدوار حسابي الخدمة (LAUNCH-CHECKLIST 7z8).", "Yalnızca platform projeleri kendisi oluşturamadığında gerekir: Firebase eklenmiş bir proje, yalnızca bildirim için API anahtarı ve iki hizmet hesabının rolleri (LAUNCH-CHECKLIST 7z8).")),
        field.text("projectId", c.w("Project ID", "معرّف المشروع", "Proje kimliği"), { required: true, hint: c.w("Like yallapp-push-01.", "مثل yallapp-push-01.", "Örneğin yallapp-push-01.") }),
        field.text("projectNumber", c.w("Project number", "رقم المشروع", "Proje numarası"), { required: true, hint: c.w("Like 123456789012.", "مثل 123456789012.", "Örneğin 123456789012.") }),
        field.text("apiKeyId", c.w("API key ID", "معرّف مفتاح API", "API anahtarı kimliği"), { required: true, hint: c.w("Its uid from gcloud services api-keys list: the ID, never the key string.", "الـ uid الخاص به من الأمر gcloud services api-keys list: المعرّف وليس المفتاح نفسه.", "gcloud services api-keys list çıktısındaki uid: anahtarın kendisi değil, kimliği.") }),
        most,
      ],
      values: {} as Record<string, string>,
    };
  },
  save: { action: told((data) => saves(data.has("id") ? updateFirebaseProjectAction : addFirebaseProjectAction)(data)), data: (_c, _sent, id, form) => void (id && form.set("projectId", id)) },
  acts: {
    retry: { action: quietly(retryFirebaseProjectAction, "Tried again. Its page shows the step it is at now."), data: (_c, id, _v, form) => form.set("projectId", id) },
    next: { action: told(() => makeNextFirebaseProjectAction()) },
    parent: { action: told(saves(saveFirebaseParentAction)) },
    check: {
      action: told(checked),
      shows: (c, state) => {
        const lines = (state as FirebaseCheckState | undefined)?.lines ?? [];
        const project = (label: string) => /^Project (.+)$/.exec(label)?.[1];
        return [
          {
            title: c.w("Check results", "نتائج الفحص", "Kontrol sonuçları"),
            lines: lines.map((l) => ({ title: project(l.label) ? c.w(l.label, `المشروع ${project(l.label)}`, `Proje ${project(l.label)}`) : word(c, CHECKS, l.label), detail: now(c, l.detail), status: okOrCheck(c, l.ok) })),
          },
        ];
      },
    },
  },
};

/* ------------------------------------------------------------ the server */

const SERVER: Words = {
  "Site address": ["Site address", "عنوان الموقع", "Site adresi"],
  Database: ["Database", "قاعدة البيانات", "Veritabanı"],
  "File storage": ["File storage", "تخزين الملفات", "Dosya depolama"],
  "Media library": ["Media library", "مكتبة الوسائط", "Medya kitaplığı"],
  "Build pipeline token": ["Build pipeline token", "رمز خط البناء", "Derleme hattı anahtarı"],
  "Super admins": ["Super admins", "المديرون الرئيسيون", "Ana yöneticiler"],
};
const SERVER_VALUES: Words = {
  "MySQL over TLS": ["MySQL over TLS", "MySQL عبر اتصال مشفّر", "TLS üzerinden MySQL"],
  "In memory (development only)": ["In memory (development only)", "في الذاكرة (للتطوير فقط)", "Bellekte (yalnızca geliştirme)"],
  "Local folder (development only)": ["Local folder (development only)", "مجلد محلي (للتطوير فقط)", "Yerel klasör (yalnızca geliştirme)"],
  "Not set up: owners can't upload. Set MEDIA_BASE_URL and MEDIA_SIGNING_SECRET.": ["Not set up: owners can't upload. Set MEDIA_BASE_URL and MEDIA_SIGNING_SECRET.", "غير مُعدّ: لا يستطيع أصحاب التطبيقات رفع الملفات. اضبط MEDIA_BASE_URL وMEDIA_SIGNING_SECRET.", "Kurulu değil: uygulama sahipleri dosya yükleyemez. MEDIA_BASE_URL ve MEDIA_SIGNING_SECRET değerlerini ayarlayın."],
  Set: ["Set", "مضبوط", "Ayarlı"],
  "Not set: the pipeline API refuses every request": ["Not set: the pipeline API refuses every request", "غير مضبوط: ترفض واجهة خط البناء كل الطلبات", "Ayarlı değil: derleme hattı API'si her isteği reddeder"],
};
const serverValue = (c: AdminContent, value: string) => {
  const gate = /^Our server, through the media gate at (.+)$/.exec(value)?.[1];
  return gate ? c.w(value, `خادمنا، عبر بوابة الوسائط ${gate}`, `Sunucumuz, ${gate} adresindeki medya geçidiyle`) : word(c, SERVER_VALUES, value);
};

export const settingsServer: AdminCollection = {
  id: "settings-server",
  icon: "hub",
  group: "settings",
  permission: "view",
  change: "settings.edit",
  page: true,
  modern: true,
  label: (c) => c.w("Server", "الخادم", "Sunucu"),
  waits: async () => serverRows().filter((r) => !r.ok).length,
  detail: async (c) => ({
    title: c.w("Server", "الخادم", "Sunucu"),
    sections: [
      {
        title: null,
        text: c.w("These come from the Netlify environment variables. Change them in Netlify and redeploy.", "هذه القيم من متغيرات البيئة في Netlify. غيّرها في Netlify ثم أعد النشر.", "Bunlar Netlify ortam değişkenlerinden gelir. Netlify'da değiştirip yeniden yayınlayın."),
        lines: serverRows().map((r) => ({ title: word(c, SERVER, r.label), detail: serverValue(c, r.value), status: okOrCheck(c, r.ok) })),
        actions: [{ id: "media", label: c.w("Check the media server", "فحص خادم الوسائط", "Medya sunucusunu kontrol et") }],
      },
    ],
  }),
  acts: { media: { action: told(() => checkMediaGateAction()) } },
};
