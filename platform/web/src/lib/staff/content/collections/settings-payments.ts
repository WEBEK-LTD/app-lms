import {
  resetPlatformSettingAction,
  saveFawaterkSettingAction,
  saveIyzicoSettingAction,
  saveKashierSettingAction,
  savePaymentTestersAction,
  savePaypalSettingAction,
  saveStripeSettingAction,
  testPaymentAccountAction,
} from "@/app/actions/admin-settings";
import { realRenewals, renewalsLeft } from "../../../billing/renewal-keys";
import { PAYPAL_WEBHOOK_PATH, STRIPE_WEBHOOK_PATH } from "../../../billing/webhook-check";
import type { PlatformSetting, YallappProviderId } from "../../../data/types";
import { appUrl } from "../../../env";
import { YALLAPP_PAYPAL_EVENTS } from "../../../payments/paypal-subscriptions";
import { isYallappLocalProvider, PROVIDER_NAME } from "../../../payments/provider";
import { YALLAPP_STRIPE_EVENTS } from "../../../payments/stripe-subscriptions";
import { dayTime, field, saves } from "../../../owner/content/build";
import type { Action, Detail, Field, Line, Section } from "../../../owner/content/types";
import { billingMethods, platformSettings, poundsOfTheDay } from "../../../settings/platform";
import { on, status } from "../build";
import type { AdminAct, AdminCollection, AdminContent } from "../types";
import { note, now, page, quietly, told, type StaffRuns } from "./settings-kit";

/** 326 Settings › Payments: how Yallapp's plans are paid, who can pay with test keys, and Yallapp's own accounts with each gateway. */

/** In the order the page has them. */
const GATEWAYS: readonly YallappProviderId[] = ["stripe", "paypal", "iyzico", "kashier", "fawaterk"];
const isGateway = (id: string): id is YallappProviderId => (GATEWAYS as readonly string[]).includes(id);

/** The setting of each gateway has the gateway's name. */
type Account = PlatformSetting<"stripe"> | PlatformSetting<"paypal"> | PlatformSetting<"iyzico"> | PlatformSetting<"kashier"> | PlatformSetting<"fawaterk">;

async function paymentsNow(c: AdminContent) {
  const settings = await platformSettings(c.store, { fresh: true });
  const account = (id: YallappProviderId) => settings.get(id) as Account | undefined;
  const billing = settings.get("billing") as PlatformSetting<"billing"> | undefined;
  const planProvider = billing && isYallappLocalProvider(billing.value.planProvider) ? billing.value.planProvider : "kashier";
  const methods = billingMethods({ planProvider, methods: billing?.value.methods });
  const offered = methods.filter((m) => account(m));
  const testers = settings.get("paymentTesters") as PlatformSetting<"paymentTesters"> | undefined;
  return {
    account,
    billing,
    methods,
    offered,
    testing: offered.filter((m) => account(m)!.value.sandbox),
    typedRate: billing?.value.egpPerUsd || null,
    dayRate: poundsOfTheDay(settings),
    testers,
    emails: Array.isArray(testers?.value.emails) ? testers.value.emails : [],
  };
}
type Payments = Awaited<ReturnType<typeof paymentsNow>>;

const names = (c: AdminContent, list: readonly YallappProviderId[]) => list.map((m) => PROVIDER_NAME[m]).join(c.lang === "ar" ? "، " : ", ");
const rateText = (c: AdminContent, rate: number) => {
  const pounds = Number(rate.toFixed(4));
  return c.w(`1 US dollar = ${pounds} Egyptian pounds`, `الدولار الأمريكي = ${pounds} جنيه مصري`, `1 ABD doları = ${pounds} Mısır lirası`);
};

/** The ways clients pay now, and what is wrong with them. */
function planPayments(c: AdminContent, p: Payments): Section {
  const way = names(c, p.methods);
  const rate = p.typedRate
    ? rateText(c, p.typedRate)
    : p.dayRate
      ? c.w(`No rate typed, so the day's is used: ${rateText(c, p.dayRate)} (Settings › Currencies)`, `لم يُكتب سعر، فيُستخدم سعر اليوم: ${rateText(c, p.dayRate)} (الإعدادات › العملات)`, `Kur yazılmadı, günün kuru kullanılıyor: ${rateText(c, p.dayRate)} (Ayarlar › Para birimleri)`)
      : c.w("No exchange rate: only prices with their own dollar figure show in dollars", "لا يوجد سعر صرف: تظهر بالدولار فقط الأسعار التي لها قيمة بالدولار", "Kur yok: yalnızca kendi dolar tutarı olan fiyatlar dolar gösterir");
  const none = c.w("The default", "الوضع الافتراضي", "Varsayılan");
  return {
    title: c.w("Yallapp's plan payments", "دفع باقات Yallapp", "Yallapp planlarının ödemeleri"),
    text: c.w(
      "Clients choose how to pay Yallapp's plans and add-ons among the ways turned on here. Stripe (card) and PayPal charge the dollar price, and renew each period on their own until the client stops it (PayPal: monthly and yearly; its other periods and lifetime are paid once). Kashier and Fawaterk charge the pound price; iyzico takes no pounds, so with iyzico the dollar price is charged. These are paid by hand each period. Payments already started finish with the account they started with.",
      "يختار العملاء طريقة دفع باقات Yallapp وإضافاتها من بين الطرق المفعّلة هنا. يخصم Stripe (بالبطاقة) وPayPal السعر بالدولار، ويتجدد الدفع تلقائيًا كل مدة حتى يوقفه العميل (في PayPal: الشهري والسنوي فقط، أما المدد الأخرى ومدى الحياة فتُدفع مرة واحدة). يخصم Kashier وFawaterk السعر بالجنيه، ولا يقبل iyzico الجنيه فيُخصم به السعر بالدولار. هذه الطرق تُدفع يدويًا كل مدة. المدفوعات التي بدأت بالفعل تكتمل بالحساب الذي بدأت به.",
      "Müşteriler Yallapp planlarını ve ek hizmetlerini burada açık olan yollardan seçerek öder. Stripe (kart) ve PayPal dolar fiyatını alır ve müşteri durdurana kadar her dönem kendiliğinden yenilenir (PayPal: aylık ve yıllık; diğer dönemler ve ömür boyu bir kez ödenir). Kashier ve Fawaterk Mısır lirası fiyatını alır; iyzico Mısır lirası almadığı için onunla dolar fiyatı alınır. Bunlar her dönem elle ödenir. Başlamış ödemeler, başladıkları hesapla tamamlanır.",
    ),
    facts: [
      { label: c.w("Clients choose from", "يختار العملاء من", "Müşterilerin seçenekleri"), value: way || c.w("None", "لا شيء", "Yok"), to: page("plan-payments") },
      { label: c.w("Saved", "الحفظ", "Kayıt"), value: p.billing ? c.w(`By ${p.billing.updatedBy}, ${dayTime(c, p.billing.updatedAt)}`, `بواسطة ${p.billing.updatedBy}، ${dayTime(c, p.billing.updatedAt)}`, `${p.billing.updatedBy}, ${dayTime(c, p.billing.updatedAt)}`) : none },
      { label: c.w("Exchange rate", "سعر الصرف", "Kur"), value: rate, to: page("settings-currencies") },
      ...p.methods
        .filter((m) => !p.account(m))
        .map((m) => ({
          label: PROVIDER_NAME[m],
          tone: "warn" as const,
          value: p.offered.length ? c.w("Yallapp's account isn't set: it isn't offered", "حساب Yallapp غير مضبوط: لا يظهر للعملاء", "Yallapp'in hesabı ayarlı değil: sunulmuyor") : c.w("Yallapp's account isn't set: card payments for plans are off", "حساب Yallapp غير مضبوط: الدفع بالبطاقة للباقات متوقف", "Yallapp'in hesabı ayarlı değil: planlar için kartla ödeme kapalı"),
          to: page("settings-payment-accounts", m),
        })),
    ],
  };
}

function testKeysNote(c: AdminContent, p: Payments): Section[] {
  if (!p.testing.length) return [];
  const who = names(c, p.testing);
  const n = p.emails.length;
  return [
    note(
      n
        ? c.w(
            `${who}: test keys, so only the ${n === 1 ? "account" : `${n} accounts`} listed below can pay that way. Clients can once live keys are saved.`,
            `${who}: مفاتيح اختبار، فلا يستطيع الدفع بها إلا ${n === 1 ? "الحساب المذكور" : `الحسابات المذكورة وعددها ${n}`} أدناه. يستطيع العملاء ذلك بعد حفظ المفاتيح الفعلية.`,
            `${who}: test anahtarları, bu yolla yalnızca aşağıdaki ${n === 1 ? "hesap" : `${n} hesap`} ödeyebilir. Canlı anahtarlar kaydedilince müşteriler de ödeyebilir.`,
          )
        : c.w(
            `${who}: test keys, so nobody can pay that way: no account is listed below. Clients can once live keys are saved.`,
            `${who}: مفاتيح اختبار، فلا يستطيع أحد الدفع بها لأنه لا يوجد حساب مذكور أدناه. يستطيع العملاء ذلك بعد حفظ المفاتيح الفعلية.`,
            `${who}: test anahtarları, aşağıda hesap olmadığından bu yolla kimse ödeyemez. Canlı anahtarlar kaydedilince müşteriler ödeyebilir.`,
          ),
      "warn",
    ),
  ];
}

const keysSaved = (c: AdminContent, id: YallappProviderId, a: Account): string => {
  const live = !a.value.sandbox;
  const kind =
    id === "paypal"
      ? live
        ? c.w("Live app", "تطبيق فعلي", "Canlı uygulama")
        : c.w("Sandbox app", "تطبيق اختبار", "Sandbox uygulaması")
      : live
        ? c.w("Live keys", "مفاتيح فعلية", "Canlı anahtarlar")
        : c.w("Test keys", "مفاتيح اختبار", "Test anahtarları");
  const whose = a.key === "kashier" ? ` ${a.value.merchantId}` : a.key === "paypal" ? ` ${a.value.clientId.slice(0, 8)}…` : "";
  return c.w(`${kind}${whose}, saved by ${a.updatedBy}, ${dayTime(c, a.updatedAt)}`, `${kind}${whose}، حفظها ${a.updatedBy}، ${dayTime(c, a.updatedAt)}`, `${kind}${whose}, kaydeden: ${a.updatedBy}, ${dayTime(c, a.updatedAt)}`);
};

const accountState = (c: AdminContent, a: Account | undefined) =>
  !a ? status(c.w("Not set", "غير مضبوط", "Ayarlı değil")) : a.value.sandbox ? status(c.w("Test keys", "مفاتيح اختبار", "Test anahtarları"), "warn") : status(c.w("Live", "فعلي", "Canlı"), "success");

const accountLine = (c: AdminContent, p: Payments, id: YallappProviderId): Line => {
  const a = p.account(id);
  return { title: PROVIDER_NAME[id], detail: a ? keysSaved(c, id, a) : null, status: accountState(c, a), to: page("settings-payment-accounts", id) };
};

export const settingsPayments: AdminCollection = {
  id: "settings-payments",
  icon: "credit_card",
  group: "settings",
  permission: "view",
  change: "payments.manage",
  page: true,
  modern: true,
  label: (c) => c.w("Payments", "المدفوعات", "Ödemeler"),
  waits: async (c) => {
    const p = await paymentsNow(c);
    return p.offered.length ? p.testing.length : 1;
  },
  detail: async (c) => {
    const p = await paymentsNow(c);
    return {
      title: c.w("Payments", "المدفوعات", "Ödemeler"),
      subtitle: c.w("The gateway for Yallapp's plans and its own accounts.", "بوابة دفع باقات Yallapp وحساباته لدى بوابات الدفع.", "Yallapp planlarının ödeme geçidi ve kendi hesapları."),
      sections: [
        planPayments(c, p),
        ...testKeysNote(c, p),
        {
          title: c.w("Accounts that can pay with test keys", "الحسابات التي يمكنها الدفع بمفاتيح الاختبار", "Test anahtarlarıyla ödeyebilen hesaplar"),
          text: c.w(
            "Test keys take no money, but what is paid for with them is really given: with a gateway's public test card, anyone could have a plan for free. So while an account below has test keys, only the accounts listed here can pay through it, and nobody else sees that way to pay. List your own test account, try a payment, then save the live keys.",
            "مفاتيح الاختبار لا تأخذ مالًا، لكن ما يُدفع ثمنه بها يُعطى فعلًا: ببطاقة الاختبار المعلنة لبوابة الدفع يمكن لأي شخص الحصول على باقة مجانًا. لذلك ما دام أحد الحسابات أدناه يستخدم مفاتيح اختبار، فلا يدفع به إلا الحسابات المذكورة هنا، ولا يرى غيرها هذه الطريقة. أضف حساب الاختبار الخاص بك، وجرّب عملية دفع، ثم احفظ المفاتيح الفعلية.",
            "Test anahtarları para çekmez ama onlarla ödenen şey gerçekten verilir: geçidin herkese açık test kartıyla herkes bedava plan alabilirdi. Bu yüzden aşağıdaki bir hesapta test anahtarı varken yalnızca buradaki hesaplar onunla ödeyebilir; başkası bu yolu görmez. Kendi test hesabınızı ekleyin, bir ödeme deneyin, sonra canlı anahtarları kaydedin.",
          ),
          facts: [
            {
              label: c.w("Now", "الآن", "Şu anda"),
              value: p.emails.length
                ? c.w(`${p.emails.length === 1 ? "1 account" : `${p.emails.length} accounts`}, saved by ${p.testers!.updatedBy}, ${dayTime(c, p.testers!.updatedAt)}`, `عدد الحسابات ${p.emails.length}، حفظها ${p.testers!.updatedBy}، ${dayTime(c, p.testers!.updatedAt)}`, `${p.emails.length} hesap, kaydeden: ${p.testers!.updatedBy}, ${dayTime(c, p.testers!.updatedAt)}`)
                : c.w("Nobody", "لا أحد", "Kimse"),
            },
          ],
          lines: p.emails.map((title) => ({ title })),
          actions: [
            {
              id: "testers",
              label: c.w("Change the accounts", "تغيير الحسابات", "Hesapları değiştir"),
              fields: [field.long("emails", c.w("Emails these accounts sign in with", "البريد الذي تسجّل به هذه الحسابات الدخول", "Bu hesapların giriş yaptığı e-postalar"), { hint: c.w("One a line. Leave it empty so nobody can.", "بريد واحد في كل سطر. اتركه فارغًا حتى لا يستطيع أحد.", "Her satıra bir tane. Kimse ödeyemesin diye boş bırakın.") })],
              values: { emails: p.emails.join("\n") },
            },
          ],
        },
        { title: c.w("Yallapp's own accounts", "حسابات Yallapp لدى بوابات الدفع", "Yallapp'in kendi hesapları"), lines: GATEWAYS.map((id) => accountLine(c, p, id)) },
      ],
    };
  },
  acts: { testers: { action: told(saves(savePaymentTestersAction)) } },
};

/* ------------------------------------------------------------ one gateway's account */

const TITLES: Record<YallappProviderId, (c: AdminContent) => string> = {
  stripe: (c) => c.w("Yallapp's Stripe account", "حساب Yallapp على Stripe", "Yallapp'in Stripe hesabı"),
  paypal: (c) => c.w("Yallapp's PayPal account", "حساب Yallapp على PayPal", "Yallapp'in PayPal hesabı"),
  iyzico: (c) => c.w("Yallapp's iyzico account", "حساب Yallapp على iyzico", "Yallapp'in iyzico hesabı"),
  kashier: (c) => c.w("Yallapp's Kashier account", "حساب Yallapp على Kashier", "Yallapp'in Kashier hesabı"),
  fawaterk: (c) => c.w("Yallapp's Fawaterk account", "حساب Yallapp على Fawaterk", "Yallapp'in Fawaterk hesabı"),
};

const ABOUT: Record<YallappProviderId, (c: AdminContent) => string> = {
  stripe: (c) =>
    c.w(
      "Yallapp's own Stripe account, for cards in US dollars. Stripe also shows each client the price in their own currency when Adaptive Pricing is on in its payment settings and US dollars are one of the account's settlement currencies. Only the webhook below is made in Stripe's Dashboard beforehand: each payment carries what it pays for. The webhook tells Yallapp of each renewal at once (the invoice is then read back from Stripe), and an hourly check catches any it missed.",
      "حساب Stripe الخاص بـ Yallapp، للدفع بالبطاقة بالدولار الأمريكي. يعرض Stripe السعر لكل عميل بعملته إذا كان Adaptive Pricing مفعّلًا في إعدادات الدفع وكان الدولار من عملات التسوية في الحساب. لا يلزم إعداد شيء مسبقًا في Stripe سوى الـ webhook أدناه: كل دفعة تحمل ما تُدفع ثمنًا له. يُبلغ الـ webhook موقع Yallapp بكل تجديد فورًا (ثم تُقرأ الفاتورة من Stripe)، ويلتقط فحص كل ساعة ما فاته.",
      "Yallapp'in kendi Stripe hesabı; ABD doları ile kart ödemeleri için. Ödeme ayarlarında Adaptive Pricing açıksa ve ABD doları hesabın takas para birimlerinden biriyse Stripe fiyatı her müşteriye kendi para biriminde de gösterir. Stripe panelinde önceden yalnızca aşağıdaki webhook oluşturulur: her ödeme neyin ödendiğini taşır. Webhook her yenilemeyi Yallapp'e hemen bildirir (fatura sonra Stripe'tan okunur), saatlik denetim kaçanları yakalar.",
    ),
  paypal: (c) =>
    c.w(
      "Yallapp's own PayPal REST app, in US dollars. Monthly and yearly payments are PayPal subscriptions: the product and plan for each price are made through PayPal's API the first time it's sold. The webhook below tells Yallapp of each renewal at once: PayPal verifies each one before it's read.",
      "تطبيق PayPal REST الخاص بـ Yallapp، بالدولار الأمريكي. الدفع الشهري والسنوي اشتراكات في PayPal: يُنشأ المنتج والخطة لكل سعر عبر واجهة PayPal عند أول عملية بيع. يُبلغ الـ webhook أدناه موقع Yallapp بكل تجديد فورًا، ويتحقق PayPal من كل إشعار قبل قراءته.",
      "Yallapp'in kendi PayPal REST uygulaması; ABD doları ile. Aylık ve yıllık ödemeler PayPal abonelikleridir: her fiyatın ürünü ve planı ilk satışta PayPal API'siyle oluşturulur. Aşağıdaki webhook her yenilemeyi Yallapp'e hemen bildirir: okunmadan önce her birini PayPal doğrular.",
    ),
  iyzico: (c) =>
    c.w(
      "Yallapp's own iyzico merchant account (Türkiye), for plan payments when iyzico is the gateway above. Clients take their own customers' payments in their own accounts, on their Products page: Yallapp never collects payments for them.",
      "حساب التاجر الخاص بـ Yallapp على iyzico (تركيا)، لدفع الباقات عندما يكون iyzico هو البوابة المختارة. يستقبل العملاء مدفوعات عملائهم في حساباتهم الخاصة من صفحة المنتجات، ولا يحصّل Yallapp أي مدفوعات نيابة عنهم.",
      "Yallapp'in kendi iyzico üye iş yeri hesabı (Türkiye); geçit iyzico olduğunda plan ödemeleri için. Müşteriler kendi müşterilerinin ödemelerini Ürünler sayfasından kendi hesaplarında alır: Yallapp onlar adına ödeme toplamaz.",
    ),
  kashier: (c) =>
    c.w(
      `Yallapp's own Kashier account (Egypt): its merchant ID, and the Payment API key and secret key from Kashier's dashboard (test and live keys differ). Payments come back to ${appUrl()}/api/pay/kashier/… and are confirmed by reading them back from Kashier. Payments made with test keys show in Kashier's dashboard in its Test mode only.`,
      `حساب Yallapp على Kashier (مصر): رقم التاجر ومفتاح Payment API والمفتاح السري من لوحة تحكم Kashier (مفاتيح الاختبار تختلف عن الفعلية). تعود المدفوعات إلى ${appUrl()}/api/pay/kashier/… وتُؤكَّد بقراءتها من Kashier. المدفوعات بمفاتيح الاختبار تظهر في لوحة Kashier في وضع الاختبار فقط.`,
      `Yallapp'in kendi Kashier hesabı (Mısır): üye iş yeri numarası ile Kashier panelindeki Payment API anahtarı ve gizli anahtar (test ve canlı anahtarlar farklıdır). Ödemeler ${appUrl()}/api/pay/kashier/… adresine döner ve Kashier'den okunarak onaylanır. Test anahtarlarıyla yapılan ödemeler Kashier panelinde yalnızca Test modunda görünür.`,
    ),
  fawaterk: (c) =>
    c.w(
      `Yallapp's own Fawaterk account (Egypt): the API key from Fawaterk's dashboard (staging and live keys differ). Payments come back to ${appUrl()}/api/pay/fawaterk/… and are confirmed by reading the invoice back from Fawaterk.`,
      `حساب Yallapp على Fawaterk (مصر): مفتاح API من لوحة تحكم Fawaterk (مفتاح الاختبار يختلف عن الفعلي). تعود المدفوعات إلى ${appUrl()}/api/pay/fawaterk/… وتُؤكَّد بقراءة الفاتورة من Fawaterk.`,
      `Yallapp'in kendi Fawaterk hesabı (Mısır): Fawaterk panelindeki API anahtarı (test ve canlı anahtarlar farklıdır). Ödemeler ${appUrl()}/api/pay/fawaterk/… adresine döner ve fatura Fawaterk'ten okunarak onaylanır.`,
    ),
};

/** The webhook, one step after the other as the gateway's dashboard asks for it, then every address and event to copy. */
function webhookSteps(c: AdminContent, id: "stripe" | "paypal"): Section[] {
  const steps =
    id === "stripe"
      ? [
          c.w("In Stripe, open Developers › Webhooks in the same mode as your key (test or live) and add an event destination. For Events from, choose Your account.", "في Stripe افتح Developers › Webhooks في وضع المفتاح نفسه (اختبار أو فعلي) وأضف وجهة للأحداث. في Events from اختر Your account.", "Stripe'ta anahtarınızla aynı modda (test veya canlı) Developers › Webhooks'u açın ve bir olay hedefi ekleyin. Events from için Your account'u seçin."),
          c.w(`Choose these ${YALLAPP_STRIPE_EVENTS.length} events: search for each name and tick it. Any other you tick is ignored.`, `اختر الأحداث المذكورة أدناه وعددها ${YALLAPP_STRIPE_EVENTS.length}: ابحث عن كل اسم وحدّده. أي حدث آخر يُتجاهل.`, `Aşağıdaki ${YALLAPP_STRIPE_EVENTS.length} olayı seçin: her adı arayıp işaretleyin. Başka işaretledikleriniz yok sayılır.`),
          c.w("If Stripe asks for a payload style, choose Snapshot, not Thin: a Thin event doesn't hold the payment. Leave the API version as it is.", "إذا طلب Stripe نوع البيانات (payload style) فاختر Snapshot وليس Thin: أحداث Thin لا تحتوي على الدفعة. اترك إصدار API كما هو.", "Stripe payload style sorarsa Thin değil Snapshot'ı seçin: Thin olayı ödemeyi içermez. API sürümünü olduğu gibi bırakın."),
          c.w("For the destination type, choose Webhook endpoint, and paste the endpoint URL below.", "في نوع الوجهة اختر Webhook endpoint والصق العنوان الموجود أدناه.", "Hedef türü için Webhook endpoint'i seçip aşağıdaki adresi yapıştırın."),
          c.w("Create it, reveal its signing secret (whsec_…), and paste it here with the secret key. Then press Test connection: it says whether anything is missing in Stripe.", "أنشئه، ثم اعرض سر التوقيع (whsec_…) والصقه هنا مع المفتاح السري. بعد ذلك اضغط «اختبار الاتصال»: يخبرك إن كان شيء ناقصًا في Stripe.", "Oluşturun, imza anahtarını (whsec_…) gösterip gizli anahtarla birlikte buraya yapıştırın. Sonra Bağlantıyı test et'e basın: Stripe'ta eksik bir şey varsa söyler."),
        ]
      : [
          c.w("On developer.paypal.com, open Apps & Credentials, choose Sandbox or Live, and open your app (or create one). Its client ID and secret go here.", "في developer.paypal.com افتح Apps & Credentials، واختر Sandbox أو Live، ثم افتح تطبيقك (أو أنشئ تطبيقًا). معرّف العميل والسر يُكتبان هنا.", "developer.paypal.com'da Apps & Credentials'ı açın, Sandbox veya Live'ı seçin ve uygulamanızı açın (ya da oluşturun). İstemci kimliği ve gizli anahtarı buraya girilir."),
          c.w("On the app's page, add a webhook with the address below.", "في صفحة التطبيق أضف webhook بالعنوان الموجود أدناه.", "Uygulamanın sayfasında aşağıdaki adresle bir webhook ekleyin."),
          c.w(`Tick these ${YALLAPP_PAYPAL_EVENTS.length} events. Any other you tick is ignored.`, `حدّد الأحداث المذكورة أدناه وعددها ${YALLAPP_PAYPAL_EVENTS.length}. أي حدث آخر يُتجاهل.`, `Aşağıdaki ${YALLAPP_PAYPAL_EVENTS.length} olayı işaretleyin. Başka işaretledikleriniz yok sayılır.`),
          c.w("Save it, and paste its Webhook ID here with the client ID and secret. Then press Test connection: it says whether anything is missing in PayPal.", "احفظه، ثم الصق معرّف الـ webhook هنا مع معرّف العميل والسر. بعد ذلك اضغط «اختبار الاتصال»: يخبرك إن كان شيء ناقصًا في PayPal.", "Kaydedin ve Webhook kimliğini istemci kimliği ve gizli anahtarla buraya yapıştırın. Sonra Bağlantıyı test et'e basın: PayPal'da eksik bir şey varsa söyler."),
        ];
  const events: readonly string[] = id === "stripe" ? YALLAPP_STRIPE_EVENTS : YALLAPP_PAYPAL_EVENTS;
  return [
    {
      title: id === "stripe" ? c.w("Set up the webhook in Stripe", "إعداد الـ webhook في Stripe", "Stripe'ta webhook'u kurun") : c.w("Set up the app and its webhook in PayPal", "إعداد التطبيق والـ webhook في PayPal", "PayPal'da uygulamayı ve webhook'unu kurun"),
      lines: steps.map((detail, i) => ({ title: c.w(`Step ${i + 1}`, `الخطوة ${i + 1}`, `${i + 1}. adım`), detail })),
    },
    {
      title: c.w("To copy there", "للنسخ هناك", "Oraya kopyalanacaklar"),
      facts: [
        { label: c.w("Endpoint URL", "عنوان الـ webhook", "Uç nokta adresi"), value: `${appUrl()}${id === "stripe" ? STRIPE_WEBHOOK_PATH : PAYPAL_WEBHOOK_PATH}`, kind: "code" },
        ...events.map((value, i) => ({ label: c.w(`Event ${i + 1}`, `الحدث ${i + 1}`, `Olay ${i + 1}`), value, kind: "code" as const })),
      ],
    },
    note(
      id === "stripe"
        ? c.w(
            "In Stripe's dashboard, turn on cancelling the subscription when a client disputes a payment (Settings › Billing › Subscriptions and emails, under “Manage disputed payments”): the webhook tells Yallapp of it. Never change a subscription's price or period there: press Stop renewing on the client's page, under Payments, and the client pays the new one.",
            "في لوحة Stripe فعّل إلغاء الاشتراك عندما يعترض العميل على دفعة (Settings › Billing › Subscriptions and emails تحت “Manage disputed payments”): يُبلغ الـ webhook موقع Yallapp بذلك. لا تغيّر سعر الاشتراك أو مدته هناك أبدًا: اضغط «إيقاف التجديد» في صفحة العميل تحت المدفوعات، ثم يدفع العميل الاشتراك الجديد.",
            "Stripe panelinde, müşteri bir ödemeye itiraz ettiğinde aboneliğin iptal edilmesini açın (Settings › Billing › Subscriptions and emails, “Manage disputed payments” altında): webhook bunu Yallapp'e bildirir. Aboneliğin fiyatını veya dönemini orada asla değiştirmeyin: müşterinin sayfasında Ödemeler altında Yenilemeyi durdur'a basın, müşteri yenisini öder.",
          )
        : c.w("In PayPal, a dispute doesn't stop the renewal it's about: press Stop renewing on the client's page, under Payments.", "في PayPal لا يوقف الاعتراض التجديد المتعلق به: اضغط «إيقاف التجديد» في صفحة العميل تحت المدفوعات.", "PayPal'da itiraz, ilgili yenilemeyi durdurmaz: müşterinin sayfasında Ödemeler altında Yenilemeyi durdur'a basın."),
    ),
  ];
}

/** Shown only while clients renew there: keys that don't know those renewals are refused without it. */
const anyway = (c: AdminContent): Field =>
  field.switch("anyway", c.w("Change it anyway", "غيّرها رغم ذلك", "Yine de değiştir"), {
    hint: c.w("Only if the save was refused because these keys don't know the automatic renewals going now.", "فقط إذا رُفض الحفظ لأن هذه المفاتيح لا تعرف التجديدات التلقائية الجارية.", "Yalnızca bu anahtarlar süren otomatik yenilemeleri bilmediği için kayıt reddedildiyse."),
  });

/** The gateway's form: its keys are typed again each time, as on the website. */
function keysForm(c: AdminContent, id: YallappProviderId, a: Account | undefined, renews: boolean): Pick<Action, "fields" | "values"> {
  const again = a ? c.w("Keys are saved. Saving replaces them, so type them again.", "المفاتيح محفوظة. الحفظ يستبدلها، لذلك اكتبها من جديد.", "Anahtarlar kayıtlı. Kaydetmek onları değiştirir; yeniden yazın.") : undefined;
  const sandbox = (label: string): Field => field.switch("sandbox", label);
  if (id === "stripe")
    return {
      fields: [
        field.secret("secretKey", c.w("Secret key", "المفتاح السري", "Gizli anahtar"), {
          required: true,
          hint: [
            c.w("sk_live_… or sk_test_…. Test keys (sk_test_…) take test payments only. The publishable key isn't needed: clients pay on Stripe's own page.", "يبدأ بـ sk_live_… أو sk_test_…. مفاتيح الاختبار (sk_test_…) للمدفوعات التجريبية فقط. لا حاجة إلى المفتاح العام: يدفع العملاء في صفحة Stripe نفسها.", "sk_live_… veya sk_test_…. Test anahtarları (sk_test_…) yalnızca test ödemeleri alır. Yayınlanabilir anahtar gerekmez: müşteriler Stripe'ın kendi sayfasında öder."),
            again,
          ].filter(Boolean).join(" "),
        }),
        field.secret("webhookSecret", c.w("Webhook signing secret", "سر توقيع الـ webhook", "Webhook imza anahtarı"), {
          hint:
            a?.key === "stripe" && a.value.webhookSecretEncrypted
              ? c.w("Leave it empty to keep the one saved. A key of the other mode (test or live) or of another account needs its own.", "اتركه فارغًا للاحتفاظ بالمحفوظ. المفتاح من الوضع الآخر (اختبار أو فعلي) أو من حساب آخر يحتاج إلى سر خاص به.", "Kayıtlı olanı korumak için boş bırakın. Diğer modun (test veya canlı) ya da başka bir hesabın anahtarı kendi imza anahtarını ister.")
              : c.w("whsec_…, from the webhook endpoint, in the same mode as the key.", "whsec_… من الـ webhook، في وضع المفتاح نفسه.", "whsec_…, webhook uç noktasından, anahtarla aynı modda."),
        }),
        ...(renews ? [anyway(c)] : []),
      ],
    };
  if (id === "paypal") {
    const v = a?.key === "paypal" ? a.value : null;
    return {
      fields: [
        field.text("clientId", c.w("Client ID", "معرّف العميل", "İstemci kimliği"), { required: true }),
        field.secret("secret", c.w("Secret", "السر", "Gizli anahtar"), { required: true, hint: again }),
        field.text("webhookId", c.w("Webhook ID", "معرّف الـ webhook", "Webhook kimliği"), { hint: c.w("Shown next to the webhook on the app's page in PayPal. Without it, renewals are found by the hourly check only.", "يظهر بجانب الـ webhook في صفحة التطبيق في PayPal. بدونه تُكتشف التجديدات بالفحص الذي يجري كل ساعة فقط.", "PayPal'daki uygulama sayfasında webhook'un yanında görünür. Onsuz yenilemeler yalnızca saatlik denetimle bulunur.") }),
        sandbox(c.w("Sandbox app (test payments)", "تطبيق اختبار (مدفوعات تجريبية)", "Sandbox uygulaması (test ödemeleri)")),
        ...(renews ? [anyway(c)] : []),
      ],
      values: { clientId: v?.clientId ?? "", webhookId: v?.webhookId ?? "", sandbox: on(v?.sandbox ?? true) },
    };
  }
  if (id === "kashier")
    return {
      fields: [
        field.text("merchantId", c.w("Merchant ID", "رقم التاجر", "Üye iş yeri numarası"), { required: true, hint: c.w("Like MID-1234-567.", "مثل MID-1234-567.", "Örneğin MID-1234-567.") }),
        field.secret("apiKey", c.w("Payment API key", "مفتاح Payment API", "Payment API anahtarı"), { required: true, hint: again }),
        field.secret("secretKey", c.w("Secret key", "المفتاح السري", "Gizli anahtar"), { required: true }),
        sandbox(c.w("Test mode keys (test payments)", "مفاتيح وضع الاختبار (مدفوعات تجريبية)", "Test modu anahtarları (test ödemeleri)")),
      ],
      values: { merchantId: a?.key === "kashier" ? a.value.merchantId : "", sandbox: on(a?.value.sandbox ?? true) },
    };
  if (id === "fawaterk")
    return {
      fields: [
        field.secret("apiKey", c.w("API key", "مفتاح API", "API anahtarı"), { required: true, hint: again }),
        sandbox(c.w("Staging key (test payments)", "مفتاح اختبار (مدفوعات تجريبية)", "Test anahtarı (test ödemeleri)")),
      ],
      values: { sandbox: on(a?.value.sandbox ?? true) },
    };
  return {
    fields: [
      field.secret("apiKey", c.w("API key", "مفتاح API", "API anahtarı"), { required: true, hint: again }),
      field.secret("secretKey", c.w("Secret key", "المفتاح السري", "Gizli anahtar"), { required: true }),
      sandbox(c.w("Sandbox keys (test payments)", "مفاتيح اختبار (مدفوعات تجريبية)", "Sandbox anahtarları (test ödemeleri)")),
    ],
    values: { sandbox: on(a?.value.sandbox ?? true) },
  };
}

const LOCAL_WAY = (c: AdminContent) => c.w("Kashier, Fawaterk or iyzico (paid by hand each period)", "Kashier أو Fawaterk أو iyzico (دفع يدوي كل مدة)", "Kashier, Fawaterk veya iyzico (her dönem elle ödenir)");
const WAY: Partial<Record<YallappProviderId, (c: AdminContent) => string>> = {
  stripe: (c) => c.w("Card through Stripe, in US dollars", "بطاقة عبر Stripe بالدولار الأمريكي", "Stripe ile kart, ABD doları"),
  paypal: (c) => c.w("PayPal, in US dollars", "PayPal بالدولار الأمريكي", "PayPal, ABD doları"),
};

async function gateway(c: AdminContent, id: YallappProviderId): Promise<Detail> {
  const [p, renewals] = await Promise.all([paymentsNow(c), realRenewals(c.store)]);
  const a = p.account(id);
  const own = id === "stripe" || id === "paypal";
  const left = own ? renewalsLeft(renewals, id) : null;
  const late = c.w("renewals are found by the hourly check only, so they can show an hour late", "تُكتشف التجديدات بالفحص الذي يجري كل ساعة فقط، فقد تتأخر ساعة", "yenilemeler yalnızca saatlik denetimle bulunur, bir saat geç görünebilir");
  return {
    title: TITLES[id](c),
    status: accountState(c, a),
    sections: [
      { title: null, text: ABOUT[id](c) },
      {
        title: c.w("Now", "الآن", "Şu anda"),
        text: a ? null : c.w("Not set.", "غير مضبوط.", "Ayarlı değil."),
        facts: a
          ? [
              { label: c.w("Keys", "المفاتيح", "Anahtarlar"), value: keysSaved(c, id, a) },
              a.key === "stripe" && { label: c.w("Webhook signing secret", "سر توقيع الـ webhook", "Webhook imza anahtarı"), value: a.value.webhookSecretEncrypted ? c.w("Saved", "محفوظ", "Kayıtlı") : c.w(`Not yet: ${late}`, `ليس بعد: ${late}`, `Henüz yok: ${late}`), tone: a.value.webhookSecretEncrypted ? "good" : "warn" },
              a.key === "paypal" && { label: c.w("Webhook ID", "معرّف الـ webhook", "Webhook kimliği"), value: a.value.webhookId ?? c.w(`Not yet: ${late}`, `ليس بعد: ${late}`, `Henüz yok: ${late}`), ...(a.value.webhookId ? { kind: "code" as const } : { tone: "warn" as const }) },
            ]
          : [],
      },
      ...(a && WAY[id] && !p.methods.includes(id)
        ? [
            note(
              c.w(`Clients can't pay this way yet: under “Yallapp's plan payments”, tick “${WAY[id]!(c)}” and save.`, `لا يمكن للعملاء الدفع بهذه الطريقة بعد: في «دفع باقات Yallapp» فعّل «${WAY[id]!(c)}» ثم احفظ.`, `Müşteriler henüz bu yolla ödeyemez: “Yallapp planlarının ödemeleri” altında “${WAY[id]!(c)}” seçeneğini işaretleyip kaydedin.`),
              "warn",
              { facts: [{ label: c.w("Where", "المكان", "Nerede"), value: c.w("Yallapp's plan payments", "دفع باقات Yallapp", "Yallapp planlarının ödemeleri"), to: page("plan-payments") }] },
            ),
          ]
        : []),
      ...(!own && !p.methods.includes(id) ? [note(c.w(`Used for plans only while it is the gateway chosen for “${LOCAL_WAY(c)}”.`, `يُستخدم للباقات فقط عندما يكون البوابة المختارة في «${LOCAL_WAY(c)}».`, `Planlar için yalnızca “${LOCAL_WAY(c)}” yolunun geçidi seçildiğinde kullanılır.`))] : []),
      ...(own ? webhookSteps(c, id) : []),
    ],
    actions: [
      { id: id, label: a ? c.w("Change the keys", "تغيير المفاتيح", "Anahtarları değiştir") : c.w("Add the keys", "إضافة المفاتيح", "Anahtarları ekle"), tone: "primary", ...keysForm(c, id, a, Boolean(left)) },
      ...(a
        ? ([
            { id: "test", label: c.w("Test connection", "اختبار الاتصال", "Bağlantıyı test et") },
            {
              id: "remove",
              label: id === "fawaterk" ? c.w("Remove key", "إزالة المفتاح", "Anahtarı kaldır") : c.w("Remove keys", "إزالة المفاتيح", "Anahtarları kaldır"),
              tone: "danger",
              // While clients renew through it, what that leaves them with.
              confirm: [c.w("Remove the keys?", "هل تريد إزالة المفاتيح؟", "Anahtarlar kaldırılsın mı?"), left ? now(c, left) : null].filter(Boolean).join(" "),
            },
          ] satisfies Action[])
        : []),
    ],
  };
}

/** Why the keys weren't saved is said beside the tick that saves them all the same, as the website shows both. */
const withReason =
  (action: StaffRuns): StaffRuns =>
  async (data, who) => {
    const state = await action(data, who);
    return state?.errors?.anyway && state.message ? { ...state, errors: { ...state.errors, anyway: `${state.message} ${state.errors.anyway}` } } : state;
  };

const keys = (action: StaffRuns): AdminAct => ({ action: withReason(told(action)) });

export const settingsPaymentAccounts: AdminCollection = {
  id: "settings-payment-accounts",
  icon: "credit_card",
  group: "settings",
  permission: "view",
  change: "payments.manage",
  listed: false,
  modern: true,
  label: (c) => c.w("Yallapp's payment accounts", "حسابات الدفع الخاصة بـ Yallapp", "Yallapp'in ödeme hesapları"),
  list: async (c) => {
    const p = await paymentsNow(c);
    return GATEWAYS.map((id) => {
      const a = p.account(id);
      return { id, title: PROVIDER_NAME[id], subtitle: a ? keysSaved(c, id, a) : null, status: accountState(c, a) };
    });
  },
  detail: async (c, id) => (isGateway(id) ? gateway(c, id) : null),
  acts: {
    stripe: keys(saves(saveStripeSettingAction)),
    paypal: keys(saves(savePaypalSettingAction)),
    iyzico: keys(saves(saveIyzicoSettingAction)),
    kashier: keys(saves(saveKashierSettingAction)),
    fawaterk: keys(saves(saveFawaterkSettingAction)),
    test: { action: told(saves(testPaymentAccountAction)), data: (_c, id, _v, form) => form.set("provider", id) },
    remove: { action: quietly(resetPlatformSettingAction, "Keys removed."), data: (_c, id, _v, form) => form.set("key", id) },
  },
};

