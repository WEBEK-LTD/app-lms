import { recordBankTransferAction } from "@/app/actions/admin-invoices";
import { deletePaymentsAction } from "@/app/actions/admin-payments";
import { type SubscriptionState, SUBSCRIPTION_TONE, subscriptionState } from "@/app/admin/payments/labels";
import { appLabel } from "../../../app/label";
import { BANK_REFERENCE_MAX } from "../../../billing/bank-transfer";
import { isLifetimeEnd, PERIOD_MONTHS } from "../../../billing/periods";
import { receiptNumber } from "../../../billing/receipt";
import { BILLING_CURRENCIES, centsToDecimal } from "../../../catalog/money";
import type { PlanPayment, YallappSubscription } from "../../../data/types";
import type { FormState } from "../../../forms";
import { count, day, dayTime, fact, field, saves } from "../../../owner/content/build";
import { planName, planPriceOf, plansInList } from "../../../plans";
import { getPlans, platformSetting } from "../../../settings/platform";
import type { StaffContext } from "../../api/http";
import { button, choices, money, status, word, type Words } from "../build";
import type { AdminCollection, AdminContent, Says } from "../types";
import { noticed, periodWord } from "./money-kit";
import { deliveryText, paidFor, paidThrough, paymentById, paymentNotice, paymentState, readers, receiptFile } from "./sales-kit";

/** 326 Admin › Invoices: every paid payment with its PDF, and a new invoice for a client who paid by bank transfer. */

/** As many as the website's page reads. */
const ROWS = 500;

const KINDS: Words = {
  card: ["Card", "بطاقة", "Kart"],
  bank: ["Bank transfer", "تحويل بنكي", "Banka havalesi"],
  coupon: ["Coupon", "كوبون", "Kupon"],
  renewal: ["Renewed on its own", "تجديد تلقائي", "Kendiliğinden yenilendi"],
};
const kindOf = (p: PlanPayment) => (p.method === "bank_transfer" ? "bank" : p.amountCents === 0 ? "coupon" : "card");

const RENEWALS: Record<SubscriptionState, readonly [string, string, string]> = {
  Renewing: ["Renewing", "يتجدد", "Yenileniyor"],
  "Asked to stop": ["Asked to stop", "طُلب إيقافه", "Durdurulması istendi"],
  Stopping: ["Stopping", "يتوقف بنهاية المدة", "Duruyor"],
  Stopped: ["Stopped", "متوقف", "Durdu"],
  "Renewal failed": ["Renewal failed", "فشل التجديد", "Yenileme başarısız"],
  "Not started": ["Not started", "لم يبدأ", "Başlamadı"],
};

/** "Card, through Stripe", "The coupon covered the whole price". */
function paidWith(c: AdminContent, p: PlanPayment): string {
  const { way } = paidThrough(c, p);
  if (p.method === "bank_transfer") return c.w("Bank transfer to Yallapp", "تحويل بنكي إلى Yallapp", "Yallapp'a banka havalesi");
  if (p.amountCents === 0) return c.w("The coupon covered the whole price: no card payment.", "غطى الكوبون السعر كاملًا بدون دفع بالبطاقة.", "Kupon fiyatın tamamını karşıladı: kart ödemesi yok.");
  return c.w(`Card, through ${way}`, `بطاقة عبر ${way}`, `Kart, ${way} ile`);
}

const subscriptions = async (c: AdminContent): Promise<Map<string | null, YallappSubscription>> => new Map((await c.store.listYallappSubscriptions({ limit: ROWS })).map((s) => [s.firstPaymentId, s]));
const renewalText = (c: AdminContent, p: PlanPayment) => (p.renewalOf ? c.w("Renewed on its own", "تجديد تلقائي", "Kendiliğinden yenilendi") : c.w("Started renewals", "بدأ التجديد التلقائي", "Yenilemeleri başlattı"));
const renewalWord = (c: AdminContent, s: YallappSubscription) => c.w(...RENEWALS[subscriptionState(s)]);

export const invoices: AdminCollection = {
  id: "invoices",
  icon: "receipt_long",
  group: "money",
  permission: "view",
  change: "payments.manage",
  modern: true,
  label: (c) => c.w("Invoices", "الفواتير", "Faturalar"),
  empty: (c) => c.w("No invoices yet.", "لا توجد فواتير بعد.", "Henüz fatura yok."),
  filters: (c) => choices(c, KINDS),
  head: async (c) => {
    const deleted = await c.store.countPlanPayments({ status: "paid", trial: false, deleted: true });
    const manage = c.may("payments.manage");
    return [
      {
        title: null,
        text: c.w(
          "Every invoice of Yallapp's plans and storage packs: paid by card, covered by a coupon, or a bank transfer the team recorded. Renewals a Stripe or PayPal subscription charged on its own show its state. Each is the PDF the client got by email and finds on their Plan page.",
          "كل فواتير باقات Yallapp وحزم المساحة: مدفوعة بالبطاقة، أو غطاها كوبون، أو تحويل بنكي سجّله الفريق. التجديد الذي خصمه اشتراك Stripe أو PayPal تلقائيًا تظهر حالته. كل فاتورة هي ملف PDF الذي وصل العميل بالبريد ويجده في صفحة باقته.",
          "Yallapp planlarının ve depolama paketlerinin tüm faturaları: kartla ödenen, kuponla karşılanan veya ekibin kaydettiği banka havalesi. Stripe veya PayPal aboneliğinin kendiliğinden çektiği yenilemelerin durumu görünür. Her biri, müşterinin e-postayla aldığı ve Plan sayfasında bulduğu PDF'tir.",
        ),
      },
      ...(manage
        ? [
            {
              title: c.w("New invoice for a bank transfer", "فاتورة جديدة لتحويل بنكي", "Banka havalesi için yeni fatura"),
              text: c.w("For a client who paid into Yallapp's bank account. Record it once the money has arrived: the invoice is made as paid.", "لعميل دفع إلى حساب Yallapp البنكي. سجّله بعد وصول المبلغ: تصدر الفاتورة كمدفوعة.", "Yallapp'ın banka hesabına ödeyen müşteri için. Para geldikten sonra kaydedin: fatura ödenmiş olarak oluşturulur."),
              actions: [button("bank", c.w("Find the client", "البحث عن العميل", "Müşteriyi bul"), { tone: "primary", fields: [field.find("client", c.w("Client", "العميل", "Müşteri"), { collection: "clients" }, { required: true })], values: { client: "" } })],
            },
            {
              title: null,
              tone: "info" as const,
              text: c.w(
                "Choose the ones to delete, like test invoices. An invoice and its payment are one record, so both go. Nothing is refunded, the app keeps its plan and a renewal goes on. Keep the ones clients really paid: the accounts need them.",
                "اختر ما تريد حذفه، مثل الفواتير التجريبية. الفاتورة ودفعتها سجل واحد فيُحذفان معًا. لا تُرد أموال، ويحتفظ التطبيق بباقته، ويستمر التجديد. احتفظ بما دفعه العملاء فعلًا: الحسابات تحتاج إليه.",
                "Test faturaları gibi silineceklerini seçin. Fatura ve ödemesi tek kayıttır, ikisi de gider. İade yapılmaz, uygulama planını korur, yenileme sürer. Müşterilerin gerçekten ödediklerini saklayın: muhasebe için gereklidir.",
              ),
              facts: [deleted ? { label: c.w("Deleted", "المحذوفة", "Silinenler"), value: count(c, deleted), to: { collection: "payments", picks: { show: "deleted" } } } : null],
            },
          ]
        : []),
    ];
  },
  tools: async (c) => {
    const n = await c.store.countPlanPayments({ status: "paid", trial: false });
    return n
      ? [
          button("delete-all", n === 1 ? c.w("Delete the invoice", "حذف الفاتورة", "Faturayı sil") : c.w(`Delete all ${n} invoices`, `حذف كل الفواتير (${n})`, `${n} faturanın tümünü sil`), {
            tone: "danger",
            confirm: c.w(
              `Delete ${n === 1 ? "the one invoice and its payment" : `all ${n} invoices and their payments`}? The apps keep their plans, and you can bring them back from Payments, under Deleted.`,
              `هل تريد حذف كل الفواتير وعددها ${n} مع دفعاتها؟ تحتفظ التطبيقات بباقاتها، ويمكنك إرجاعها من المدفوعات تحت المحذوفة.`,
              `${n} fatura ve ödemeleri silinsin mi? Uygulamalar planlarını korur; Ödemeler'de Silinenler'den geri getirebilirsiniz.`,
            ),
          }),
        ]
      : [];
  },
  bulk: (c) => [
    button("delete", c.w("Delete", "حذف", "Sil"), {
      tone: "danger",
      confirm: c.w("Delete the chosen invoices and their payments? The apps keep their plans, and you can bring them back from Payments, under Deleted.", "هل تريد حذف الفواتير المختارة مع دفعاتها؟ تحتفظ التطبيقات بباقاتها، ويمكنك إرجاعها من المدفوعات تحت المحذوفة.", "Seçilen faturalar ve ödemeleri silinsin mi? Uygulamalar planlarını korur; Ödemeler'de Silinenler'den geri getirebilirsiniz."),
    }),
  ],
  list: async (c) => {
    const [list, plans, subs] = await Promise.all([c.store.listPlanPayments({ status: "paid", trial: false, limit: ROWS }), getPlans(c.store), subscriptions(c)]);
    const read = readers(c);
    return Promise.all(
      list.map(async (p) => {
        const client = await read.client(p.clientId);
        const sub = subs.get(p.renewalOf ?? p.id);
        return {
          id: p.id,
          title: client.name,
          subtitle: `${receiptNumber(p)} · ${paidFor(c, p, plans)}`,
          // Every invoice is paid: its badge is how, or that it isn't delivered yet.
          status: deliveryText(c, p) ? paymentState(c, p) : status(word(c, KINDS, kindOf(p)), kindOf(p) === "card" ? "success" : "info"),
          meta: [money(c, p.amountCents, p.currency), dayTime(c, p.paidAt ?? p.createdAt), await read.app(p.appId), sub ? `${renewalText(c, p)}: ${renewalWord(c, sub)}` : null],
          filters: [kindOf(p), ...(p.renewalOf ? ["renewal"] : [])],
          words: [client.email, p.bankReference, p.paymentId],
        };
      }),
    );
  },
  detail: async (c, id) => {
    const p = await paymentById(c, id);
    if (!p || p.status !== "paid" || p.trialDays) return null;
    const [plans, subs] = await Promise.all([getPlans(c.store), subscriptions(c)]);
    const read = readers(c);
    const [client, app] = [await read.client(p.clientId), await read.app(p.appId)];
    const sub = subs.get(p.renewalOf ?? p.id);
    const late = deliveryText(c, p);
    return {
      title: receiptNumber(p),
      subtitle: `${money(c, p.amountCents, p.currency)} · ${paidFor(c, p, plans)}`,
      status: paymentState(c, p),
      sections: [
        ...(late ? [{ title: null, tone: "bad" as const, text: late }] : []),
        {
          title: c.w("The invoice", "الفاتورة", "Fatura"),
          facts: [
            { label: c.w("Invoice PDF", "الفاتورة PDF", "Fatura PDF"), value: `${receiptNumber(p)}.pdf`, file: "invoice" },
            fact(c.w("Date", "التاريخ", "Tarih"), dayTime(c, p.paidAt ?? p.createdAt)),
            { label: c.w("Client", "العميل", "Müşteri"), value: client.name, to: { collection: "clients", item: p.clientId } },
            fact(c.w("Email", "البريد الإلكتروني", "E-posta"), client.email, "email"),
            fact(c.w("App", "التطبيق", "Uygulama"), app),
            fact(c.w("For", "مقابل", "Karşılığı"), paidFor(c, p, plans)),
            fact(c.w("Amount", "المبلغ", "Tutar"), money(c, p.amountCents, p.currency)),
            fact(c.w("Paid with", "طريقة الدفع", "Ödeme yolu"), paidWith(c, p)),
            fact(c.w("Reference", "المرجع", "Referans"), paidThrough(c, p).reference, "code"),
            fact(c.w("Recorded by", "سجّلها", "Kaydeden"), p.recordedBy),
            sub ? { label: renewalText(c, p), value: renewalWord(c, sub), tone: status("", SUBSCRIPTION_TONE[subscriptionState(sub)]).tone } : null,
            { label: c.w("Its payment", "دفعتها", "Ödemesi"), value: receiptNumber(p), to: { collection: "payments", item: p.id } },
          ],
        },
      ],
      actions: [
        button("delete", c.w("Delete", "حذف", "Sil"), {
          tone: "danger",
          confirm: c.w("Delete this invoice and its payment? The app keeps its plan, and you can bring it back from Payments, under Deleted.", "هل تريد حذف هذه الفاتورة مع دفعتها؟ يحتفظ التطبيق بباقته، ويمكنك إرجاعها من المدفوعات تحت المحذوفة.", "Bu fatura ve ödemesi silinsin mi? Uygulama planını korur; Ödemeler'de Silinenler'den geri getirebilirsiniz."),
        }),
      ],
    };
  },
  files: { invoice: receiptFile },
  acts: {
    delete: {
      action: noticed(deletePaymentsAction, paymentNotice),
      data: (_c, id, _v, form, { items }) => {
        form.set("from", "invoices");
        form.delete("id");
        for (const one of id ? [id] : items) form.append("id", one);
      },
    },
    "delete-all": { action: noticed(deletePaymentsAction, paymentNotice), data: (_c, _id, _v, form) => (form.set("from", "invoices"), form.set("all", "1")) },
    bank: {
      action: async (data, staff) => {
        const client = await staff.deps.store.getClientById(String(data.get("client") ?? ""));
        return client ? { ok: true, values: { client: client.id } } : { errors: { client: "This client no longer exists." } };
      },
      // The form needs the client's own apps: it opens from here.
      shows: async (c, state) => {
        const id = (state || {}).values?.client ?? "";
        const client = await readers(c).client(id);
        return [{ title: client.name, text: client.email, facts: [{ label: c.w("New invoice for a bank transfer", "فاتورة جديدة لتحويل بنكي", "Banka havalesi için yeni fatura"), value: c.w("Write its details", "كتابة بياناتها", "Bilgilerini yaz"), to: { collection: "bank-transfer", parent: id } }] }];
      },
    },
  },
};

/** What the website's page says once it's recorded: the invoice, and the plan it gave. */
async function recordedText(staff: StaffContext, id: string): Promise<string> {
  const { store } = staff.deps;
  const w = (en: string, ar: string, tr: string) => (staff.lang === "ar" ? ar : staff.lang === "tr" ? tr : en);
  const c = { lang: staff.lang, store, w } as AdminContent;
  const p = await paymentById(c, id);
  if (!p) return "";
  const [plans, license] = await Promise.all([getPlans(store), store.getLicenseForApp(p.clientId, p.appId)]);
  const [no, amount] = [receiptNumber(p), money(c, p.amountCents, p.currency)];
  const first = w(`Invoice ${no} recorded: ${amount}.`, `تم تسجيل الفاتورة ${no}: ${amount}.`, `${no} faturası kaydedildi: ${amount}.`);
  if (p.undeliveredSince) {
    return `${first} ${w("Its plan couldn't be given just now: it's tried again on its own every few minutes, and the client gets the invoice by email then. Don't record it again.", "لم يمكن إعطاء الباقة الآن: تُعاد المحاولة تلقائيًا كل بضع دقائق، وتصل الفاتورة إلى العميل بالبريد عندها. لا تسجلها مرة أخرى.", "Planı şu anda verilemedi: birkaç dakikada bir kendiliğinden yeniden denenir ve müşteri faturayı o zaman e-postayla alır. Yeniden kaydetmeyin.")}`;
  }
  const end = license?.expiresAt;
  const plan = planName(license?.plan, plans);
  const until = !end ? null : isLifetimeEnd(end) ? w(`It's on ${plan} for life.`, `الباقة الآن ${plan} مدى الحياة.`, `Plan: ${plan}, ömür boyu.`) : w(`It's on ${plan} until ${day(c, end)}.`, `الباقة الآن ${plan} حتى ${day(c, end)}.`, `Plan: ${plan}, ${day(c, end)} tarihine kadar.`);
  return [first, until, w("The client got the invoice by email.", "وصلت الفاتورة إلى العميل بالبريد.", "Müşteri faturayı e-postayla aldı.")].filter(Boolean).join(" ");
}

export const bankTransfer: AdminCollection = {
  id: "bank-transfer",
  icon: "receipt",
  group: "money",
  permission: "view",
  change: "payments.manage",
  modern: true,
  listed: false,
  single: true,
  label: (c) => c.w("New invoice for a bank transfer", "فاتورة جديدة لتحويل بنكي", "Banka havalesi için yeni fatura"),
  head: async (c) => {
    if (!c.parent) return [];
    const client = await readers(c).client(c.parent);
    return [
      { title: null, facts: [{ label: c.w("Client", "العميل", "Müşteri"), value: client.name, to: { collection: "clients", item: c.parent } }, fact(c.w("Email", "البريد الإلكتروني", "E-posta"), client.email, "email")] },
      {
        title: null,
        tone: "info",
        text: c.w(
          "The app's plan is activated or extended at once, as after a card payment, and the client gets the invoice as a PDF by email. It can't be undone here.",
          "تُفعّل باقة التطبيق أو تُمد فورًا كما يحدث بعد الدفع بالبطاقة، وتصل الفاتورة إلى العميل كملف PDF بالبريد. لا يمكن التراجع عن ذلك من هنا.",
          "Kart ödemesinden sonra olduğu gibi uygulamanın planı hemen etkinleşir veya uzar, müşteri faturayı PDF olarak e-postayla alır. Buradan geri alınamaz.",
        ),
      },
    ];
  },
  form: async (c) => {
    const client = c.parent ? await c.store.getClientById(c.parent) : null;
    if (!client) return null;
    const [apps, plans, saved] = await Promise.all([c.store.listAppsByClient(client.id), getPlans(c.store), platformSetting(c.store, "plans")]);
    const license = await c.store.getLicenseForApp(client.id, apps[0]?.id ?? null);
    const plan = license?.plan ?? "growth";
    const price = planPriceOf(plans[plan]);
    return {
      fields: [
        // Before the first app, the transfer pays for the app they make first, as a card payment would.
        field.select("appId", c.w("App", "التطبيق", "Uygulama"), apps.length ? apps.map((a) => ({ value: a.id, label: appLabel(a) })) : [{ value: "", label: c.w("Their first app (not made yet)", "أول تطبيق للعميل (لم يُنشأ بعد)", "İlk uygulaması (henüz yapılmadı)") }]),
        field.select("plan", c.w("Plan", "الباقة", "Plan"), plansInList(saved?.value).map((id) => ({ value: id, label: plans[id].name }))),
        field.select("months", c.w("Pays for", "المدة المدفوعة", "Ödenen süre"), PERIOD_MONTHS.map((m) => ({ value: String(m), label: periodWord(c, m) }))),
        field.money("amount", c.w("Amount that arrived", "المبلغ الذي وصل", "Gelen tutar"), { required: true }),
        field.select("currency", c.w("Currency", "العملة", "Para birimi"), BILLING_CURRENCIES.map((value) => ({ value, label: value }))),
        field.text("reference", c.w("Bank reference", "مرجع التحويل البنكي", "Banka referansı"), { required: true, max: BANK_REFERENCE_MAX, hint: c.w("As it shows on the bank statement. It's printed on the invoice.", "كما يظهر في كشف الحساب البنكي. يُطبع على الفاتورة.", "Hesap ekstresinde göründüğü gibi. Faturaya basılır.") }),
      ],
      values: { appId: apps[0]?.id ?? "", plan, months: String(plans[plan].billingMonths), amount: price ? centsToDecimal(price.egpCents) : "", currency: "EGP", reference: "" },
    };
  },
  save: {
    action: async (data, staff): Promise<FormState | void> => {
      const state = await noticed(saves(recordBankTransferAction), (to) => (to.searchParams.has("recorded") ? { ok: true, values: { recorded: to.searchParams.get("recorded")! } } : null))(data, staff);
      return state?.ok && state.values?.recorded ? { ok: true, message: await recordedText(staff, state.values.recorded) } : state;
    },
    data: (c, _sent, _id, form) => form.set("clientId", c.parent ?? ""),
  },
};

export const INVOICE_SAYS: Says[] = [
  ["This client no longer exists.", "هذا العميل لم يعد موجودًا.", "Bu müşteri artık yok."],
  ["Choose the app the transfer pays for.", "اختر التطبيق الذي يدفع التحويل ثمن باقته.", "Havalenin hangi uygulama için olduğunu seçin."],
  ["Choose one of this client's apps.", "اختر أحد تطبيقات هذا العميل.", "Bu müşterinin uygulamalarından birini seçin."],
  ["Choose a plan.", "اختر باقة.", "Bir plan seçin."],
  ["Choose how long it pays for.", "اختر المدة المدفوعة.", "Ne kadar süre için ödendiğini seçin."],
  ["Enter the amount that arrived.", "اكتب المبلغ الذي وصل.", "Gelen tutarı girin."],
  ["Enter the amount that arrived, for example 1500.", "اكتب المبلغ الذي وصل، مثل 1500.", "Gelen tutarı girin, örneğin 1500."],
  ["Choose the currency.", "اختر العملة.", "Para birimini seçin."],
  ["Enter the bank's reference for the transfer.", "اكتب المرجع البنكي للتحويل.", "Havalenin banka referansını girin."],
  ["Keep the reference under {} characters.", "اجعل المرجع أقل من {} حرف.", "Referansı {} karakterin altında tutun."],
];
