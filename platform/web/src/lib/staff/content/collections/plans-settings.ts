import { savePlanExtrasAction, savePlanTrialAction } from "@/app/actions/admin-plans";
import { savePlanBillingAction, saveStoragePacksAction } from "@/app/actions/admin-settings";
import { centsToDecimal } from "../../../catalog/money";
import type { PlatformSetting } from "../../../data/types";
import { encryptionKey } from "../../../env";
import { packOffers } from "../../../media/packs";
import { dayTime, fact, field, saves, section } from "../../../owner/content/build";
import type { Section } from "../../../owner/content/types";
import { isYallappLocalProvider, PROVIDER_NAME } from "../../../payments/provider";
import { cleanLimitDefs } from "../../../plans";
import { MAX_TRIAL_DAYS, planTrial } from "../../../billing/trial";
import { billingMethods, getPlans, platformSetting, platformSettings, poundsOfTheDay, yallappAccountFor, yallappBilling } from "../../../settings/platform";
import { many, on } from "../build";
import type { AdminCollection, Says } from "../types";
import { note, poundsOnlyText, spoken } from "./money-kit";

/** 326 The rest of Admin › Plans (storage packs, limits and lifetime, the free trial), and how Yallapp's plans are paid (Settings › Payments). */

export const planPacks: AdminCollection = {
  id: "plan-packs",
  icon: "photo_library",
  group: "money",
  permission: "view",
  change: "plans.edit",
  modern: true,
  listed: false,
  single: true,
  label: (c) => c.w("Storage packs", "حزم المساحة", "Depolama paketleri"),
  head: async (c) => {
    const [packs, billing] = await Promise.all([platformSetting(c.store, "storagePacks", { fresh: true }), yallappBilling(c.store, { fresh: true })]);
    return [
      note(
        c.w(
          "Extra storage on top of a plan's, for an app's videos, pictures and PDFs. A pack runs until the app's plan period ends (a month's price times the months left) and renews with the plan when the client renews by card. Priced in US dollars like the plans, with pounds optional (empty: the dollars at the rate). A plan's own storage is set with its limits.",
          "مساحة إضافية فوق مساحة الباقة لفيديوهات التطبيق وصوره وملفات PDF. تعمل الحزمة حتى نهاية مدة الباقة (سعر الشهر مضروبًا في الأشهر المتبقية)، وتُجدد مع الباقة عندما يجدد العميل بالبطاقة. السعر بالدولار مثل الباقات، والجنيه اختياري (لو تُرك فارغًا يُحسب من الدولار حسب سعر الصرف). مساحة الباقة نفسها تُحدد مع حدودها.",
          "Uygulamanın videoları, resimleri ve PDF'leri için planın üzerine ek depolama. Paket, uygulamanın plan dönemi bitene kadar çalışır (aylık fiyat x kalan ay) ve müşteri kartla yenilediğinde planla birlikte yenilenir. Planlar gibi ABD doları ile fiyatlanır, EGP isteğe bağlıdır (boşsa doların kur karşılığı). Planın kendi depolaması sınırlarıyla belirlenir.",
        ),
      ),
      ...packOffers(packs?.value).flatMap((o, i): Section[] => {
        const marked = poundsOnlyText(c, o.price, billing.egpPerUsd);
        return marked ? [note(`${c.w(`Pack ${i + 1}`, `الحزمة ${i + 1}`, `Paket ${i + 1}`)}: ${marked}`, "warn")] : [];
      }),
    ];
  },
  form: async (c) => {
    const [packs, billing] = await Promise.all([platformSetting(c.store, "storagePacks", { fresh: true }), yallappBilling(c.store, { fresh: true })]);
    const offers = packOffers(packs?.value);
    return {
      fields: offers.flatMap((_, i) =>
        section(c.w(`Pack ${i + 1}`, `الحزمة ${i + 1}`, `Paket ${i + 1}`), [
          field.whole(`gb${i}`, c.w("Gigabytes", "عدد الجيجابايت", "Gigabayt"), { unit: "GB", required: true }),
          field.money(`usd${i}`, c.w("Monthly price in USD", "السعر الشهري بالدولار", "Aylık USD fiyatı"), {
            unit: "USD",
            hint: c.w("What everyone sees and is charged by card. Empty, with the pounds: not sold by card (add it by hand on the client's page).", "ما يراه الجميع ويُدفع بالبطاقة. لو تُرك فارغًا مع الجنيه فلا تُباع بالبطاقة (تُضاف يدويًا من صفحة العميل).", "Herkesin gördüğü ve karttan çekilen tutar. EGP ile birlikte boşsa kartla satılmaz (müşterinin sayfasından elle ekleyin)."),
          }),
          field.money(`egp${i}`, c.w("Monthly price in EGP (optional)", "السعر الشهري بالجنيه (اختياري)", "Aylık EGP fiyatı (isteğe bağlı)"), {
            unit: "EGP",
            hint: billing.egpPerUsd
              ? c.w("For paying in pounds. Empty: the dollars at the exchange rate.", "للدفع بالجنيه. لو تُرك فارغًا: سعر الدولار حسب سعر الصرف.", "EGP ile ödeme için. Boşsa: doların kur karşılığı.")
              : c.w("For paying in pounds. No exchange rate is set (Settings › Payments): enter it here.", "للدفع بالجنيه. لا يوجد سعر صرف محدد (الإعدادات › المدفوعات)، فاكتب السعر هنا.", "EGP ile ödeme için. Kur ayarlı değil (Ayarlar › Ödemeler): buraya girin."),
          }),
        ]),
      ),
      values: Object.fromEntries(offers.flatMap((o, i) => [[`gb${i}`, String(o.gb)], [`usd${i}`, o.price?.usdCents ? centsToDecimal(o.price.usdCents) : ""], [`egp${i}`, o.price ? centsToDecimal(o.price.egpCents) : ""]])),
    };
  },
  save: {
    action: saves(saveStoragePacksAction),
    data: async (c, _sent, _id, form) => packOffers((await platformSetting(c.store, "storagePacks", { fresh: true }))?.value).forEach((o, i) => form.set(`id${i}`, o.id)),
  },
};

const NOTE_LANGS = ["en", "ar", "tr"] as const;

export const planLimits: AdminCollection = {
  id: "plan-limits",
  icon: "straighten",
  group: "money",
  permission: "view",
  change: "plans.edit",
  modern: true,
  listed: false,
  single: true,
  label: (c) => c.w("Limits and lifetime", "الحدود ومدى الحياة", "Sınırlar ve ömür boyu"),
  head: async (c) => {
    const [extras, plans] = await Promise.all([platformSetting(c.store, "planExtras", { fresh: true }), getPlans(c.store)]);
    const used = cleanLimitDefs(extras?.value).map((d) => fact(d.name, Object.values(plans).filter((p) => p.extraLimits && d.id in p.extraLimits).map((p) => p.name).join(", ")));
    return [
      note(
        c.w(
          "Limits of your own, like builds per month or apps: name them here, then give each plan its number with its features and limits. They show on the pricing page and the Plan page, and quantity add-ons can add to them; the team keeps to them (nothing in the platform counts them). Storage, pages, app users, languages and the others are already limits of every plan.",
          "حدود خاصة بكم، مثل عدد النسخ في الشهر أو عدد التطبيقات: سمّها هنا، ثم حدد رقمها لكل باقة مع مزاياها وحدودها. تظهر في صفحة الأسعار وصفحة الباقة، ويمكن للإضافات زيادتها، والفريق هو من يلتزم بها (المنصة لا تعدّها). المساحة والصفحات والمستخدمون واللغات وغيرها حدود موجودة في كل باقة.",
          "Aylık derleme veya uygulama sayısı gibi kendi sınırlarınız: burada adlandırın, sonra her planın özellik ve sınırlarında sayısını verin. Fiyat sayfasında ve Plan sayfasında görünür, miktar ek hizmetleri bunları artırabilir; takibini ekip yapar (platform saymaz). Depolama, sayfalar, kullanıcılar, diller ve diğerleri zaten her planın sınırlarıdır.",
        ),
      ),
      { title: c.w("The plans that have them", "الباقات التي فيها هذه الحدود", "Bunları içeren planlar"), facts: used },
    ];
  },
  form: async (c) => {
    const extras = (await platformSetting(c.store, "planExtras", { fresh: true }))?.value;
    return {
      fields: [
        ...section(c.w("Your own limits", "حدودكم الخاصة", "Kendi sınırlarınız"), [
          field.rows(
            "limits",
            c.w("Limits", "الحدود", "Sınırlar"),
            [
              field.text("name", c.w("Name in English", "الاسم بالإنجليزية", "İngilizce ad"), { max: 40, hint: c.w("Like Builds per month.", "مثل Builds per month.", "Builds per month gibi.") }),
              field.text("ar", c.w("In Arabic (optional)", "بالعربية (اختياري)", "Arapça (isteğe bağlı)"), { max: 40 }),
              field.text("tr", c.w("In Turkish (optional)", "بالتركية (اختياري)", "Türkçe (isteğe bağlı)"), { max: 40 }),
            ],
            20,
          ),
        ]),
        ...section(c.w("What “lifetime” covers", "ما تشمله “مدى الحياة”", "“Ömür boyu” neyi kapsar"), [
          field.info(
            "lifetimeNote",
            c.w(
              "The note on the lifetime card, on the pricing page and the Plan page. Empty: the default note, which says one payment keeps the plan active for as long as Yallapp runs the service, covers what the plan includes on the day of payment, and that add-ons, the stores' fees and work outside the plan are separate.",
              "الملاحظة على بطاقة مدى الحياة في صفحة الأسعار وصفحة الباقة. لو تُركت فارغة تظهر الملاحظة الأصلية: دفعة واحدة تُبقي الباقة تعمل ما دامت Yallapp تقدم الخدمة، وتغطي ما تشمله الباقة يوم الدفع، أما الإضافات ورسوم المتاجر والأعمال خارج الباقة فمنفصلة.",
              "Fiyat sayfasındaki ve Plan sayfasındaki ömür boyu kartının notu. Boşsa varsayılan not: tek ödeme, Yallapp hizmeti sürdürdüğü sürece planı etkin tutar, ödeme günündeki plan içeriğini kapsar; ek hizmetler, mağaza ücretleri ve plan dışı işler ayrıdır.",
            ),
          ),
          field.long("note_en", c.w("In English", "بالإنجليزية", "İngilizce"), { max: 600 }),
          field.long("note_ar", c.w("In Arabic", "بالعربية", "Arapça"), { max: 600 }),
          field.long("note_tr", c.w("In Turkish", "بالتركية", "Türkçe"), { max: 600 }),
        ]),
      ],
      values: Object.fromEntries(NOTE_LANGS.map((lang) => [`note_${lang}`, extras?.lifetimeNote?.[lang] ?? ""])),
      rows: { limits: cleanLimitDefs(extras).map((d) => ({ id: d.id, name: d.name, ar: d.ar ?? "", tr: d.tr ?? "" })) },
    };
  },
  save: {
    // The website's form numbers its rows (`name0`); the phone finds a wrong one by its row.
    action: async (data) => {
      const state = await savePlanExtrasAction({}, data);
      return state.errors ? { ...state, errors: Object.fromEntries(Object.entries(state.errors).map(([name, text]) => [name.replace(/^name(\d+)$/, "limits.$1.name"), text])) } : state;
    },
    data: (_c, sent, _id, form) =>
      sent.rows.limits?.forEach((row, i) => {
        for (const name of ["id", "name", "ar", "tr"]) form.set(`${name}${i}`, row[name] ?? "");
      }),
  },
};

export const planTrialPage: AdminCollection = {
  id: "plan-trial",
  icon: "redeem",
  group: "money",
  permission: "view",
  change: "plans.edit",
  modern: true,
  listed: false,
  single: true,
  label: (c) => c.w("Free trial", "التجربة المجانية", "Ücretsiz deneme"),
  head: async (c) => {
    const billing = await yallappBilling(c.store, { fresh: true });
    const ready = billing.methods?.includes("stripe") === true && (await yallappAccountFor(c.store, "stripe", encryptionKey()).catch(() => null)) !== null;
    return [
      note(
        c.w(
          "An account's first plan starts free: the client enters a card, pays nothing that day, and Stripe charges the whole period when these days are over, unless they cancel before. Once per account, for every plan and period that renews on its own. Not for a plan for life, a bank transfer, a plan the team gives by hand or an agency's payment, nor for an account that had a plan before. A coupon lowers the first charge. When the days are over the app stops until the plan is paid: at once when the client cancelled or the card is declined, and it's back as soon as it's paid.",
          "تبدأ أول باقة لكل حساب مجانًا: يُدخل العميل بطاقته ولا يدفع شيئًا في ذلك اليوم، ثم يخصم Stripe سعر المدة كاملًا بعد انتهاء هذه الأيام ما لم يلغِ قبلها. مرة واحدة لكل حساب، لكل باقة ومدة تُجدد تلقائيًا. لا تشمل باقة مدى الحياة أو التحويل البنكي أو باقة يعطيها الفريق يدويًا أو دفع الوكالة، ولا حسابًا كانت له باقة من قبل. الكوبون يخفض أول خصم. بعد انتهاء الأيام يتوقف التطبيق حتى تُدفع الباقة: فورًا إذا ألغى العميل أو رُفضت البطاقة، ويعود بمجرد الدفع.",
          "Bir hesabın ilk planı ücretsiz başlar: müşteri kartını girer, o gün hiçbir şey ödemez ve daha önce iptal etmezse bu günler bitince Stripe tüm dönemi çeker. Hesap başına bir kez; kendiliğinden yenilenen her plan ve dönem için. Ömür boyu plan, banka havalesi, ekibin elle verdiği plan, ajans ödemesi ve daha önce planı olan hesaplar için geçerli değildir. Kupon ilk tahsilatı düşürür. Günler bitince plan ödenene kadar uygulama durur: müşteri iptal ettiyse veya kart reddedildiyse hemen; ödenir ödenmez geri gelir.",
        ),
      ),
      ...(ready ? [] : [note(c.w("Clients can't pay for plans with Stripe now, so no plan starts with a free trial. Add the account in Settings › Payments.", "لا يستطيع العملاء دفع الباقات عبر Stripe الآن، لذلك لا تبدأ أي باقة بتجربة مجانية. أضف الحساب من الإعدادات › المدفوعات.", "Müşteriler şu anda planları Stripe ile ödeyemiyor, bu yüzden hiçbir plan ücretsiz denemeyle başlamıyor. Hesabı Ayarlar › Ödemeler'den ekleyin."), "warn")]),
    ];
  },
  form: async (c) => {
    const trial = await planTrial(c.store, { fresh: true });
    return {
      fields: [
        field.whole("days", c.w("Free days", "الأيام المجانية", "Ücretsiz gün"), { required: true, hint: c.w(`From 1 to ${MAX_TRIAL_DAYS}. 0 turns the free trial off.`, `من 1 إلى ${MAX_TRIAL_DAYS}. الرقم 0 يوقف التجربة المجانية.`, `1 ile ${MAX_TRIAL_DAYS} arası. 0 ücretsiz denemeyi kapatır.`) }),
        field.switch("publishing", c.w("Allow publishing during the free trial", "السماح بالنشر أثناء التجربة المجانية", "Ücretsiz deneme sırasında yayınlamaya izin ver"), {
          hint: c.w(
            "Off: until the first charge the only app file is the Android APK. Builds aren't sent to the stores, requests to publish or for a file don't reach the team, every other file (the AAB, the iPhone file, the upload key, the store kit) stays closed, and so do the licence codes and Yalla LMS downloads in a plan. The client sees why, with a button to start the plan now. Building the app and trying it on a phone work either way.",
            "عند الإيقاف: حتى أول خصم يكون ملف التطبيق الوحيد هو APK لأجهزة Android. لا تُرسل النسخ إلى المتاجر، ولا تصل طلبات النشر أو الملفات إلى الفريق، وتبقى بقية الملفات مغلقة (AAB وملف iPhone ومفتاح الرفع وملفات المتجر)، وكذلك أكواد الترخيص وتنزيلات Yalla LMS في الباقة. يرى العميل السبب مع زر لبدء الباقة الآن. بناء التطبيق وتجربته على الهاتف يعملان في الحالتين.",
            "Kapalıysa: ilk tahsilata kadar tek uygulama dosyası Android APK'dır. Derlemeler mağazalara gönderilmez, yayınlama veya dosya istekleri ekibe ulaşmaz, diğer tüm dosyalar (AAB, iPhone dosyası, yükleme anahtarı, mağaza paketi) ile plandaki lisans kodları ve Yalla LMS indirmeleri kapalı kalır. Müşteri nedenini ve planı hemen başlatma düğmesini görür. Uygulamayı derlemek ve telefonda denemek her durumda çalışır.",
          ),
        }),
      ],
      values: { days: String(trial.days), publishing: on(trial.publishing) },
    };
  },
  save: { action: saves(savePlanTrialAction) },
};

const PROVIDERS = ["iyzico", "kashier", "fawaterk", "stripe", "paypal"] as const;

export const planPayments: AdminCollection = {
  id: "plan-payments",
  icon: "credit_card",
  group: "settings",
  permission: "view",
  change: "payments.manage",
  modern: true,
  // Reached from Plans and from Settings › Payments.
  listed: false,
  single: true,
  label: (c) => c.w("Plan payments", "دفع الباقات", "Plan ödemeleri"),
  head: async (c) => {
    const settings = await platformSettings(c.store, { fresh: true });
    const billing = settings.get("billing") as PlatformSetting<"billing"> | undefined;
    const testers = settings.get("paymentTesters") as PlatformSetting<"paymentTesters"> | undefined;
    const planProvider = billing && isYallappLocalProvider(billing.value.planProvider) ? billing.value.planProvider : "kashier";
    const methods = billingMethods({ planProvider, methods: billing?.value.methods });
    const saved = Object.fromEntries(PROVIDERS.map((p) => [p, settings.get(p) as { value: { sandbox?: boolean } } | undefined]));
    const offered = methods.filter((m) => saved[m]);
    const missing = methods.filter((m) => !saved[m]).map((m) => PROVIDER_NAME[m]);
    const testing = offered.filter((m) => saved[m]?.value.sandbox).map((m) => PROVIDER_NAME[m]);
    const emails = Array.isArray(testers?.value.emails) ? testers.value.emails.length : 0;
    const typed = billing?.value.egpPerUsd || null;
    const day = poundsOfTheDay(settings);
    const rate = (n: number) => c.w(`1 US dollar = ${Number(n.toFixed(4))} Egyptian pounds`, `الدولار = ${Number(n.toFixed(4))} جنيه مصري`, `1 ABD doları = ${Number(n.toFixed(4))} Mısır lirası`);
    return [
      note(
        c.w(
          "Clients choose how to pay Yallapp's plans and add-ons among the ways turned on here. Stripe (card) and PayPal charge the dollar price, and renew each period on their own until the client stops it (PayPal: monthly and yearly; its other periods and lifetime are paid once). Kashier and Fawaterk charge the pound price; iyzico takes no pounds, so with iyzico the dollar price is charged. These are paid by hand each period. Payments already started finish with the account they started with.",
          "يختار العميل طريقة دفع الباقات والإضافات من الطرق المفعّلة هنا. Stripe (بطاقة) وPayPal يخصمان السعر بالدولار ويجددان كل مدة تلقائيًا حتى يوقفها العميل (PayPal: الشهري والسنوي فقط، أما بقية المدد ومدى الحياة فتُدفع مرة واحدة). Kashier وFawaterk يخصمان السعر بالجنيه، وiyzico لا يقبل الجنيه فيخصم السعر بالدولار، وهذه تُدفع يدويًا كل مدة. المدفوعات التي بدأت تكتمل بالحساب الذي بدأت به.",
          "Müşteriler Yallapp planlarını ve ek hizmetlerini burada açık olan yollardan biriyle öder. Stripe (kart) ve PayPal dolar fiyatını çeker ve müşteri durdurana kadar her dönemi kendiliğinden yeniler (PayPal: aylık ve yıllık; diğer dönemler ve ömür boyu bir kez ödenir). Kashier ve Fawaterk EGP fiyatını çeker; iyzico EGP almaz, bu yüzden dolar fiyatı çekilir. Bunlar her dönem elle ödenir. Başlamış ödemeler başladıkları hesapla tamamlanır.",
        ),
      ),
      {
        title: c.w("Now", "الآن", "Şu anda"),
        facts: [
          fact(c.w("Clients choose from", "يختار العميل من", "Müşteriler seçer"), methods.map((m) => PROVIDER_NAME[m]).join(", ")),
          fact(c.w("Set by", "حددها", "Ayarlayan"), billing ? `${billing.updatedBy}, ${dayTime(c, billing.updatedAt)}` : c.w("The default", "الإعداد الأصلي", "Varsayılan")),
          fact(
            c.w("Exchange rate", "سعر الصرف", "Döviz kuru"),
            typed
              ? rate(typed)
              : day
                ? c.w(`No rate typed, so the day's is used: ${rate(day)} (Settings › Currencies)`, `لم يُكتب سعر، لذلك يُستخدم سعر اليوم: ${rate(day)} (الإعدادات › العملات)`, `Kur yazılmadı, günün kuru kullanılıyor: ${rate(day)} (Ayarlar › Para birimleri)`)
                : c.w("None: only prices with their own dollar figure show in dollars", "لا يوجد: تظهر بالدولار فقط الأسعار التي لها سعر بالدولار", "Yok: yalnızca kendi dolar tutarı olan fiyatlar dolar olarak görünür"),
          ),
        ],
      },
      ...(missing.length
        ? [note(offered.length ? c.w(`No account saved yet for ${missing.join(", ")}: not offered.`, `لا يوجد حساب محفوظ بعد لـ ${missing.join("، ")}، فلا تُعرض هذه الطرق.`, `Henüz hesap kaydedilmedi: ${missing.join(", ")}. Sunulmuyor.`) : c.w(`No account saved yet for ${missing.join(", ")}: card payments for plans are off.`, `لا يوجد حساب محفوظ بعد لـ ${missing.join("، ")}، لذلك دفع الباقات بالبطاقة متوقف.`, `Henüz hesap kaydedilmedi: ${missing.join(", ")}. Planlar için kart ödemesi kapalı.`), "warn")]
        : []),
      ...(testing.length
        ? [
            note(
              emails
                ? c.w(`Test keys: ${testing.join(", ")}. Only the accounts listed for test payments can pay that way (${emails}). Clients can once live keys are saved.`, `مفاتيح تجريبية: ${testing.join("، ")}. لا يدفع بها إلا الحسابات المحددة للتجربة (${emails}). يستطيع العملاء الدفع بعد حفظ المفاتيح الحقيقية.`, `Test anahtarları: ${testing.join(", ")}. Bu yolla yalnızca test ödemeleri için listelenen hesaplar ödeyebilir (${emails}). Canlı anahtarlar kaydedilince müşteriler de ödeyebilir.`)
                : c.w(`Test keys: ${testing.join(", ")}. Nobody can pay that way: no account is listed for test payments. Clients can once live keys are saved.`, `مفاتيح تجريبية: ${testing.join("، ")}. لا يستطيع أحد الدفع بها لأنه لا توجد حسابات محددة للتجربة. يستطيع العملاء الدفع بعد حفظ المفاتيح الحقيقية.`, `Test anahtarları: ${testing.join(", ")}. Bu yolla kimse ödeyemez: test ödemeleri için hesap listelenmedi. Canlı anahtarlar kaydedilince müşteriler ödeyebilir.`),
              "warn",
            ),
          ]
        : []),
    ];
  },
  form: async (c) => {
    const settings = await platformSettings(c.store, { fresh: true });
    const billing = settings.get("billing") as PlatformSetting<"billing"> | undefined;
    const planProvider = billing && isYallappLocalProvider(billing.value.planProvider) ? billing.value.planProvider : "kashier";
    const methods = billingMethods({ planProvider, methods: billing?.value.methods });
    const day = poundsOfTheDay(settings);
    return {
      fields: [
        field.many("methods", c.w("Clients choose from", "يختار العميل من", "Müşteriler seçer"), [
          { value: "stripe", label: c.w("Card through Stripe, in US dollars (renews on its own each period)", "بالبطاقة عبر Stripe بالدولار (يُجدد تلقائيًا كل مدة)", "Stripe ile kart, ABD doları (her dönem kendiliğinden yenilenir)") },
          { value: "paypal", label: c.w("PayPal, in US dollars (monthly and yearly renew on their own)", "عبر PayPal بالدولار (الشهري والسنوي يُجددان تلقائيًا)", "PayPal, ABD doları (aylık ve yıllık kendiliğinden yenilenir)") },
          { value: "local", label: c.w("Kashier, Fawaterk or iyzico (paid by hand each period)", "عبر Kashier أو Fawaterk أو iyzico (يُدفع يدويًا كل مدة)", "Kashier, Fawaterk veya iyzico (her dönem elle ödenir)") },
        ]),
        field.select(
          "planProvider",
          c.w("Gateway for plans", "بوابة دفع الباقات", "Planların ödeme altyapısı"),
          [
            { value: "kashier", label: c.w("Kashier (charges in EGP)", "Kashier (الخصم بالجنيه)", "Kashier (EGP çeker)") },
            { value: "fawaterk", label: c.w("Fawaterk (charges in EGP)", "Fawaterk (الخصم بالجنيه)", "Fawaterk (EGP çeker)") },
            { value: "iyzico", label: c.w("iyzico (charges the USD price)", "iyzico (خصم السعر بالدولار)", "iyzico (USD fiyatını çeker)") },
          ],
          { hint: c.w("For the third way only: Stripe and PayPal aren't in the list, their own ticks above turn them on.", "للطريقة الثالثة فقط: Stripe وPayPal ليسا في القائمة، وتفعيلهما من الاختيارات أعلاه.", "Yalnızca üçüncü yol içindir: Stripe ve PayPal listede yoktur, yukarıdaki kendi seçimleriyle açılır.") },
        ),
        field.decimal("egpPerUsd", c.w("EGP for 1 US dollar", "كم جنيهًا للدولار الواحد", "1 ABD doları kaç EGP"), {
          hint: day
            ? c.w(
                `Works out a price's pounds when you leave them empty, and the dollars of a price saved with pounds only. Left empty, the day's rate is used (${Number(day.toFixed(4))} now), and those dollars move with it.`,
                `يحسب السعر بالجنيه عندما تتركه فارغًا، والسعر بالدولار لما حُفظ بالجنيه فقط. لو تُرك فارغًا يُستخدم سعر اليوم (${Number(day.toFixed(4))} الآن) ويتغير معه السعر بالدولار.`,
                `EGP fiyatını boş bıraktığınızda onu, yalnızca EGP ile kayıtlı fiyatlarda doları hesaplar. Boşsa günün kuru kullanılır (şu anda ${Number(day.toFixed(4))}) ve bu dolarlar onunla değişir.`,
              )
            : c.w(
                "Works out a price's pounds when you leave them empty, and the dollars of a price saved with pounds only. Left empty, the day's rate is used once Settings › Currencies has one.",
                "يحسب السعر بالجنيه عندما تتركه فارغًا، والسعر بالدولار لما حُفظ بالجنيه فقط. لو تُرك فارغًا يُستخدم سعر اليوم عندما يتوفر في الإعدادات › العملات.",
                "EGP fiyatını boş bıraktığınızda onu, yalnızca EGP ile kayıtlı fiyatlarda doları hesaplar. Boşsa, Ayarlar › Para birimleri'nde varsa günün kuru kullanılır.",
              ),
        }),
      ],
      values: { methods: many(methods.map((m) => (m === planProvider ? "local" : m))), planProvider, egpPerUsd: billing?.value.egpPerUsd ? String(billing.value.egpPerUsd) : "" },
    };
  },
  save: {
    // Its answer is one sentence, then a note for each thing left to do.
    action: async (data, staff) => {
      const state = await savePlanBillingAction({}, data);
      const notes = state.ok ? (state.message ?? "").split(/(?<=\.) (?=Add Yallapp's |No rate typed, |(?:iyzico|Kashier|Fawaterk|Stripe|PayPal)(?: and \w+)* isn't offered|[^.]+ can't be paid by card until)/) : [];
      return notes.length > 1 ? { ...state, message: notes.map(spoken(staff, PLAN_SETTINGS_SAYS)).join(" ") } : state;
    },
  },
};

export const PLAN_SETTINGS_SAYS: Says[] = [
  ["Storage packs saved.", "تم حفظ حزم المساحة.", "Depolama paketleri kaydedildi."],
  ["Nothing to save.", "لا يوجد ما يُحفظ.", "Kaydedilecek bir şey yok."],
  ["Enter a whole number of gigabytes.", "اكتب عددًا صحيحًا من الجيجابايت.", "Tam sayı olarak gigabayt girin."],
  ["Saved. The plans show these limits where a plan has a value for them.", "تم الحفظ. تظهر هذه الحدود في الباقات التي لها رقم فيها.", "Kaydedildi. Planlar bu sınırları, değeri olan planlarda gösterir."],
  ["Use letters or digits in the name.", "استخدم حروفًا أو أرقامًا إنجليزية في الاسم.", "Adda harf veya rakam kullanın."],
  ["Another limit has this name.", "يوجد حد آخر بهذا الاسم.", "Bu ad başka bir sınırda var."],
  ["Enter whole days, from 0 to {}. 0 turns the trial off.", "اكتب عدد أيام صحيحًا من 0 إلى {}. الرقم 0 يوقف التجربة.", "0 ile {} arası tam gün girin. 0 denemeyi kapatır."],
  ["Saved. New accounts' first plan starts with it; a trial already running keeps its days.", "تم الحفظ. تبدأ بها أول باقة للحسابات الجديدة، والتجربة الجارية تحتفظ بأيامها.", "Kaydedildi. Yeni hesapların ilk planı bununla başlar; süren deneme günlerini korur."],
  ["Saved. No plan starts with a free trial now; one already running keeps its days.", "تم الحفظ. لا تبدأ أي باقة بتجربة مجانية الآن، والتجربة الجارية تحتفظ بأيامها.", "Kaydedildi. Artık hiçbir plan ücretsiz denemeyle başlamıyor; süren deneme günlerini korur."],
  ["Choose a gateway.", "اختر بوابة دفع.", "Bir ödeme altyapısı seçin."],
  ["Choose at least one way to pay.", "اختر طريقة دفع واحدة على الأقل.", "En az bir ödeme yolu seçin."],
  ["Enter how many Egyptian pounds make one US dollar, like 48.5, or leave it empty.", "اكتب كم جنيهًا مصريًا يساوي الدولار الواحد، مثل 48.5، أو اترك الخانة فارغة.", "1 ABD dolarının kaç Mısır lirası ettiğini girin, örneğin 48.5; veya boş bırakın."],
  ["Plans are paid through Yallapp's {} account.", "تُدفع الباقات عبر حساب Yallapp في {}.", "Planlar Yallapp'ın {} hesabıyla ödenir."],
  ["Plans are paid through Yallapp's {} accounts.", "تُدفع الباقات عبر حسابات Yallapp في {}.", "Planlar Yallapp'ın {} hesaplarıyla ödenir."],
  ["Add Yallapp's {} account below: until then, paying through {} is off.", "أضف حساب Yallapp في {} من الإعدادات › المدفوعات: حتى ذلك الحين يبقى الدفع عبر {} متوقفًا.", "Ayarlar › Ödemeler'den Yallapp'ın {} hesabını ekleyin: o zamana kadar {} ile ödeme kapalıdır."],
  ["{} isn't offered until its account is saved below.", "لا يُعرض {} حتى يُحفظ حسابه في الإعدادات › المدفوعات.", "{}, hesabı Ayarlar › Ödemeler'de kaydedilene kadar sunulmaz."],
  [
    "No rate typed, so the day's is used: 1 US dollar = {} Egyptian pounds. The dollar prices of {} move with it, since they're saved in pounds only: to keep them still, type a rate here, or enter their dollars on the Plans page.",
    "لم يُكتب سعر صرف، لذلك يُستخدم سعر اليوم: الدولار = {} جنيه مصري. السعر بالدولار في {} يتغير معه لأنه محفوظ بالجنيه فقط: لتثبيته اكتب سعر صرف هنا، أو اكتب السعر بالدولار في صفحة الباقات.",
    "Kur yazılmadı, günün kuru kullanılıyor: 1 ABD doları = {} Mısır lirası. {} planlarının dolar fiyatları yalnızca EGP ile kayıtlı olduğundan bununla değişir: sabit kalması için buraya kur yazın veya Planlar sayfasında dolarını girin.",
  ],
  ["{} can't be paid by card until they have a dollar price (set the rate, or a dollar price on the Plans page).", "لا يمكن دفع {} بالبطاقة حتى يكون لها سعر بالدولار (حدد سعر الصرف، أو السعر بالدولار في صفحة الباقات).", "{}, dolar fiyatı olana kadar kartla ödenemez (kuru veya Planlar sayfasında dolar fiyatını belirleyin)."],
];
