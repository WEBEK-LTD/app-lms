import { releasePayoutAction } from "@/app/actions/admin";
import { deletePaymentsAction, deleteSalesAction, paymentGivenAction, restorePaymentsAction, restoreSalesAction } from "@/app/actions/admin-payments";
import { receiptNumber } from "../../../billing/receipt";
import { orderNumber, payoutDetails } from "../../../catalog/settings";
import type { CatalogOrder } from "../../../data/types";
import { encryptionKey } from "../../../env";
import { count, dayTime, fact } from "../../../owner/content/build";
import type { Action, Pick } from "../../../owner/content/types";
import { PROVIDER_NAME } from "../../../payments/provider";
import { orderReceiptPdf } from "../../../receipts/service";
import { getPlans } from "../../../settings/platform";
import { button, money, status } from "../build";
import type { AdminCollection, AdminContent, Says } from "../types";
import { noticed } from "./money-kit";
import { deliveryText, orderState, paidFor, paidThrough, paymentById, paymentNotice, paymentState, readers, receiptFile, SALES_SAYS } from "./sales-kit";

/** 326 Admin › Payments: clients' payments for their plans, and shops' sales through Yallapp's account; the deleted ones to bring back. */

const inDeleted = (c: AdminContent) => c.picked.show === "deleted";
const showPick = (c: AdminContent, label: string, now: number, deleted: number): Pick => ({
  name: "show",
  label: c.w("Show", "عرض", "Göster"),
  options: [
    { value: "now", label: `${label} (${count(c, now)})` },
    { value: "deleted", label: c.w(`Deleted (${count(c, deleted)})`, `المحذوفة (${count(c, deleted)})`, `Silinenler (${count(c, deleted)})`) },
  ],
  value: "now",
});

const ticked = (form: FormData, items: string[]) => {
  form.delete("id");
  for (const id of items) form.append("id", id);
};

const deleteWords = (c: AdminContent): readonly [string, string] => [c.w("Delete", "حذف", "Sil"), c.w("Bring back", "إرجاع", "Geri getir")];

export const payments: AdminCollection = {
  id: "payments",
  icon: "payments",
  group: "money",
  permission: "view",
  change: "payments.manage",
  modern: true,
  label: (c) => c.w("Payments", "المدفوعات", "Ödemeler"),
  empty: (c) =>
    inDeleted(c)
      ? c.w("No deleted payments.", "لا توجد مدفوعات محذوفة.", "Silinmiş ödeme yok.")
      : c.w("No payments yet. They need a price in Plans and Yallapp's payment account in Settings.", "لا توجد مدفوعات بعد. تحتاج إلى سعر في الباقات وحساب دفع Yallapp في الإعدادات.", "Henüz ödeme yok. Planlar'da bir fiyat ve Ayarlar'da Yallapp'ın ödeme hesabı gerekir."),
  picksOn: "list",
  picks: async (c) => {
    const [now, deleted] = await Promise.all([c.store.countPlanPayments(), c.store.countPlanPayments({ deleted: true })]);
    return [showPick(c, c.w("Payments", "المدفوعات", "Ödemeler"), now, deleted)];
  },
  head: async (c) => {
    const deleted = inDeleted(c);
    const [paid, sales] = await Promise.all([c.store.countPlanPayments({ status: "paid" }), c.store.countMarketplaceOrders({ deleted })]);
    return [
      {
        title: null,
        text: c.w(
          "Plans paid by card into Yallapp's account (iyzico, Kashier, Fawaterk, Stripe or PayPal), each for one app. A paid one activates that app or extends its license at once.",
          "الباقات المدفوعة بالبطاقة إلى حساب Yallapp (iyzico أو Kashier أو Fawaterk أو Stripe أو PayPal)، كل دفعة لتطبيق واحد. الدفعة المكتملة تفعّل التطبيق أو تمد ترخيصه فورًا.",
          "Yallapp'ın hesabına kartla ödenen planlar (iyzico, Kashier, Fawaterk, Stripe veya PayPal), her biri bir uygulama içindir. Ödenen, o uygulamayı hemen etkinleştirir veya lisansını uzatır.",
        ),
        facts: [
          { label: c.w("Shop sales through Yallapp", "مبيعات المتاجر عبر Yallapp", "Yallapp üzerinden mağaza satışları"), value: count(c, sales), to: { collection: "shop-sales", picks: { show: deleted ? "deleted" : "now" } } },
          deleted || !paid ? null : fact(c.w("Paid", "المدفوعة", "Ödenen"), count(c, paid)),
        ],
      },
      ...(deleted || !paid
        ? []
        : [
            {
              title: null,
              text: c.w("Refunds are made in the provider's merchant panel; then shorten the client's plan on the Clients page.", "رد الأموال يتم من لوحة بوابة الدفع، ثم قلّل مدة باقة العميل من صفحة العملاء.", "İadeler ödeme sağlayıcısının panelinden yapılır; sonra müşterinin planını Müşteriler sayfasından kısaltın."),
            },
          ]),
      ...(c.may("payments.manage")
        ? [
            {
              title: null,
              tone: "info" as const,
              text: deleted
                ? c.w("What our team deleted: no list, invoice or total counts these. One a client pays after all comes back by itself.", "ما حذفه فريقنا: لا يُحسب في أي قائمة أو فاتورة أو إجمالي. الدفعة التي يكملها العميل لاحقًا ترجع تلقائيًا.", "Ekibimizin sildikleri: hiçbir liste, fatura veya toplam bunları saymaz. Müşterinin sonradan ödediği kendiliğinden geri gelir.")
                : c.w(
                    "Choose the ones to delete, like test payments. A payment and its invoice are one record, so both go. Nothing is refunded, the app keeps its plan, a renewal goes on, and a coupon used on it can be used again. Keep the ones clients really paid: the accounts need them.",
                    "اختر ما تريد حذفه، مثل المدفوعات التجريبية. الدفعة وفاتورتها سجل واحد فيُحذفان معًا. لا تُرد أموال، ويحتفظ التطبيق بباقته، ويستمر التجديد، ويمكن استخدام الكوبون مرة أخرى. احتفظ بما دفعه العملاء فعلًا: الحسابات تحتاج إليه.",
                    "Test ödemeleri gibi silineceklerini seçin. Ödeme ve faturası tek kayıttır, ikisi de gider. İade yapılmaz, uygulama planını korur, yenileme sürer, kullanılan kupon yeniden kullanılabilir. Müşterilerin gerçekten ödediklerini saklayın: muhasebe için gereklidir.",
                  ),
            },
          ]
        : []),
    ];
  },
  tools: async (c) => {
    const n = await c.store.countPlanPayments({ deleted: inDeleted(c) });
    if (inDeleted(c)) {
      return n > 1 ? [button("restore-all", c.w(`Bring all ${n} payments back`, `إرجاع كل المدفوعات (${n})`, `${n} ödemenin tümünü geri getir`), { confirm: c.w(`Bring all ${n} deleted payments back, and their invoices?`, `هل تريد إرجاع كل المدفوعات المحذوفة وعددها ${n} مع فواتيرها؟`, `Silinen ${n} ödeme ve faturaları geri gelsin mi?`) })] : [];
    }
    return n
      ? [
          button("delete-all", n === 1 ? c.w("Delete the payment", "حذف الدفعة", "Ödemeyi sil") : c.w(`Delete all ${n} payments`, `حذف كل المدفوعات (${n})`, `${n} ödemenin tümünü sil`), {
            tone: "danger",
            confirm: c.w(
              `Delete ${n === 1 ? "the one payment and its invoice" : `all ${n} payments and their invoices`}? The apps keep their plans, and you can bring them back from Deleted.`,
              `هل تريد حذف كل المدفوعات وعددها ${n} مع فواتيرها؟ تحتفظ التطبيقات بباقاتها، ويمكنك إرجاعها من المحذوفة.`,
              `${n} ödeme ve faturaları silinsin mi? Uygulamalar planlarını korur; Silinenler'den geri getirebilirsiniz.`,
            ),
          }),
        ]
      : [];
  },
  bulk: (c) => {
    const [remove, back] = deleteWords(c);
    return inDeleted(c)
      ? [button("restore", back, { confirm: c.w("Bring the chosen payments back, and their invoices?", "هل تريد إرجاع المدفوعات المختارة مع فواتيرها؟", "Seçilen ödemeler ve faturaları geri gelsin mi?") })]
      : [button("delete", remove, { tone: "danger", confirm: c.w("Delete the chosen payments and their invoices? The apps keep their plans, and you can bring them back from Deleted.", "هل تريد حذف المدفوعات المختارة مع فواتيرها؟ تحتفظ التطبيقات بباقاتها، ويمكنك إرجاعها من المحذوفة.", "Seçilen ödemeler ve faturaları silinsin mi? Uygulamalar planlarını korur; Silinenler'den geri getirebilirsiniz.") })];
  },
  pages: async (c, { page, perPage }) => {
    const deleted = inDeleted(c);
    const [list, total, plans, redemptions] = await Promise.all([c.store.listPlanPayments({ ...(deleted ? { deleted: "only" as const } : {}), limit: page * perPage }), c.store.countPlanPayments({ deleted }), getPlans(c.store), c.store.listCouponRedemptions({ deleted: "with" })]);
    const coupons = new Map(redemptions.map((r) => [r.paymentId, r]));
    const read = readers(c);
    return {
      total,
      rows: await Promise.all(
        list.slice((page - 1) * perPage).map(async (p) => {
          const coupon = coupons.get(p.id);
          return {
            id: p.id,
            title: (await read.client(p.clientId)).name,
            subtitle: `${paidFor(c, p, plans)} · ${await read.app(p.appId)}`,
            status: paymentState(c, p),
            meta: [money(c, p.amountCents, p.currency), dayTime(c, p.paidAt ?? p.createdAt), paidThrough(c, p).way, coupon ? c.w(`Coupon ${coupon.code}`, `كوبون ${coupon.code}`, `Kupon ${coupon.code}`) : null, deleted ? c.w(`Deleted ${dayTime(c, p.deletedAt)}`, `حُذفت ${dayTime(c, p.deletedAt)}`, `Silinme: ${dayTime(c, p.deletedAt)}`) : null],
          };
        }),
      ),
    };
  },
  detail: async (c, id) => {
    const p = await paymentById(c, id, "with");
    if (!p) return null;
    const [plans, redemptions] = await Promise.all([getPlans(c.store), c.store.listCouponRedemptions({ clientId: p.clientId, deleted: "with" })]);
    const read = readers(c);
    const [client, app] = [await read.client(p.clientId), await read.app(p.appId)];
    const coupon = redemptions.find((r) => r.paymentId === p.id);
    const note = deliveryText(c, p);
    const paid = paidThrough(c, p);
    const [remove, back] = deleteWords(c);
    const actions: (Action | null)[] = [
      note
        ? button("given", c.w("Given by hand", "أُعطيت يدويًا", "Elle verildi"), {
            tone: "primary",
            confirm: c.w("Did you give the client what this payment paid for yourself, on their page? It won't be given on its own any more, so they don't get it twice.", "هل أعطيت العميل ما دفع ثمنه بنفسك من صفحته؟ لن يُعطى تلقائيًا بعد الآن حتى لا يحصل عليه مرتين.", "Bu ödemenin karşılığını müşteriye kendiniz, sayfasından verdiniz mi? İki kez almaması için artık kendiliğinden verilmez."),
          })
        : null,
      p.deletedAt
        ? button("restore", back, { tone: "primary", confirm: c.w("Bring this payment back, and its invoice?", "هل تريد إرجاع هذه الدفعة مع فاتورتها؟", "Bu ödeme ve faturası geri gelsin mi?") })
        : button("delete", remove, { tone: "danger", confirm: c.w("Delete this payment and its invoice? The app keeps its plan, and you can bring the payment back from Deleted.", "هل تريد حذف هذه الدفعة مع فاتورتها؟ يحتفظ التطبيق بباقته، ويمكنك إرجاعها من المحذوفة.", "Bu ödeme ve faturası silinsin mi? Uygulama planını korur; ödemeyi Silinenler'den geri getirebilirsiniz.") }),
    ];
    return {
      title: money(c, p.amountCents, p.currency),
      subtitle: paidFor(c, p, plans),
      status: paymentState(c, p),
      sections: [
        ...(note ? [{ title: null, tone: "bad" as const, text: note }] : []),
        {
          title: c.w("The payment", "الدفعة", "Ödeme"),
          facts: [
            { label: c.w("Client", "العميل", "Müşteri"), value: client.name, to: { collection: "clients", item: p.clientId } },
            fact(c.w("Email", "البريد الإلكتروني", "E-posta"), client.email, "email"),
            fact(c.w("App", "التطبيق", "Uygulama"), app),
            fact(c.w("For", "مقابل", "Karşılığı"), paidFor(c, p, plans)),
            fact(c.w("Amount", "المبلغ", "Tutar"), money(c, p.amountCents, p.currency)),
            fact(c.w("Shown as", "ظهر للعميل", "Gösterilen"), p.shownCents && p.shownCurrency ? money(c, p.shownCents, p.shownCurrency) : null),
            coupon ? { label: c.w("Coupon", "الكوبون", "Kupon"), value: c.w(`${coupon.code}, ${money(c, coupon.discountCents, p.currency)} off`, `${coupon.code}، خصم ${money(c, coupon.discountCents, p.currency)}`, `${coupon.code}, ${money(c, coupon.discountCents, p.currency)} indirim`), to: { collection: "coupons", item: coupon.couponId } } : null,
            fact(c.w("Date", "التاريخ", "Tarih"), dayTime(c, p.paidAt ?? p.createdAt)),
            fact(c.w("Paid through", "طريقة الدفع", "Ödeme yolu"), paid.way),
            fact(c.w("Reference", "المرجع", "Referans"), paid.reference, "code"),
            fact(c.w("Recorded by", "سجّلها", "Kaydeden"), p.recordedBy),
            fact(c.w("Receipt", "الإيصال", "Makbuz"), receiptNumber(p), "code"),
            p.status === "paid" && !p.trialDays && !p.deletedAt ? { label: c.w("Receipt PDF", "الإيصال PDF", "Makbuz PDF"), value: `${receiptNumber(p)}.pdf`, file: "receipt" } : null,
            fact(c.w("Deleted", "حُذفت", "Silinme"), p.deletedAt ? [dayTime(c, p.deletedAt), p.deletedBy].filter(Boolean).join(" · ") : null),
          ],
        },
      ],
      actions: actions.filter((a): a is Action => a !== null),
    };
  },
  files: { receipt: receiptFile },
  acts: {
    delete: { action: noticed(deletePaymentsAction, paymentNotice), data: (_c, id, _v, form, { items }) => ticked(form, id ? [id] : items) },
    restore: { action: noticed(restorePaymentsAction, paymentNotice), data: (_c, id, _v, form, { items }) => ticked(form, id ? [id] : items) },
    "delete-all": { action: noticed(deletePaymentsAction, paymentNotice), data: (_c, _id, _v, form) => form.set("all", "1") },
    "restore-all": { action: noticed(restorePaymentsAction, paymentNotice), data: (_c, _id, _v, form) => form.set("all", "1") },
    given: { action: noticed(paymentGivenAction, paymentNotice) },
  },
};

// Shops' sales. Orders are numbered across all apps; the app is read with it.
const saleId = (o: CatalogOrder) => `${o.appId}:${o.id}`;
const numberOf = (id: string) => id.slice(id.indexOf(":") + 1);
const isSale = (o: CatalogOrder | null): o is CatalogOrder => Boolean(o && o.paidAt && o.commissionCents !== null);

async function saleById(c: AdminContent, id: string): Promise<CatalogOrder | null> {
  const [appId, n] = [id.slice(0, id.indexOf(":")), Number(numberOf(id))];
  const order = /^[0-9a-f-]{36}$/i.test(appId) && Number.isSafeInteger(n) ? await c.store.getCatalogOrder(appId, n) : null;
  return isSale(order) ? order : null;
}

const PAYOUT_RELEASED = "Payout released. With iyzico, iyzico pays the shop its share; with Kashier or Fawaterk, transfer it to the shop's IBAN.";
const PAYOUT_FAILED = "iyzico didn't release the payout. Check the order in the iyzico merchant panel.";

const shopName = async (c: AdminContent, appId: string) => (await c.store.getAppById(appId))?.appName ?? c.w("Deleted app", "تطبيق محذوف", "Silinmiş uygulama");
const payoutState = (c: AdminContent, o: CatalogOrder) => (o.payoutApprovedAt ? status(c.w("Payout released", "صُرف المستحق", "Ödeme serbest bırakıldı"), "success") : status(c.w("Payout not released", "لم يُصرف المستحق", "Ödeme serbest bırakılmadı"), "warn"));

export const shopSales: AdminCollection = {
  id: "shop-sales",
  icon: "storefront",
  group: "money",
  permission: "view",
  change: "payments.manage",
  modern: true,
  listed: false,
  label: (c) => c.w("Shop sales through Yallapp", "مبيعات المتاجر عبر Yallapp", "Yallapp üzerinden mağaza satışları"),
  empty: (c) => (inDeleted(c) ? c.w("No deleted shop sales.", "لا توجد مبيعات محذوفة.", "Silinmiş mağaza satışı yok.") : c.w("No shop sales through Yallapp yet.", "لا توجد مبيعات متاجر عبر Yallapp بعد.", "Henüz Yallapp üzerinden mağaza satışı yok.")),
  picksOn: "list",
  picks: async (c) => {
    const [now, deleted] = await Promise.all([c.store.countMarketplaceOrders(), c.store.countMarketplaceOrders({ deleted: true })]);
    return [showPick(c, c.w("Sales", "المبيعات", "Satışlar"), now, deleted)];
  },
  head: async (c) => [
    {
      title: null,
      text: c.w(
        "Orders paid into Yallapp's account by shops without their own payment account. The payout is released when the shop completes the order, or here. With iyzico, iyzico then pays each shop its share; with Kashier or Fawaterk, transfer the share to the IBAN shown.",
        "طلبات مدفوعة إلى حساب Yallapp لمتاجر ليس لها حساب دفع خاص. يُصرف مستحق المتجر عندما يكمل الطلب، أو من هنا. مع iyzico يدفع iyzico لكل متجر نصيبه، ومع Kashier أو Fawaterk حوّل النصيب إلى رقم IBAN الظاهر.",
        "Kendi ödeme hesabı olmayan mağazaların Yallapp hesabına ödenen siparişleri. Ödeme, mağaza siparişi tamamlayınca veya buradan serbest bırakılır. iyzico ile her mağazaya payını iyzico öder; Kashier veya Fawaterk ile payı gösterilen IBAN'a aktarın.",
      ),
    },
    ...(c.may("payments.manage") && !inDeleted(c)
      ? [
          {
            title: null,
            tone: "info" as const,
            text: c.w(
              "Deleting one takes it off this list and Yallapp's totals: the shop keeps its order, and its payout is still released when the shop completes it. A share you still owe a shop (Kashier or Fawaterk) stays yours to transfer: the IBAN is then in Deleted.",
              "الحذف يزيل العملية من هذه القائمة ومن إجماليات Yallapp: يحتفظ المتجر بطلبه، ويُصرف مستحقه عندما يكمله. النصيب الذي ما زال عليك للمتجر (Kashier أو Fawaterk) يبقى عليك تحويله، وتجد رقم IBAN في المحذوفة.",
              "Silmek, satışı bu listeden ve Yallapp toplamlarından çıkarır: mağaza siparişini korur, tamamlayınca ödemesi yine serbest bırakılır. Mağazaya hâlâ borçlu olduğunuz payı (Kashier veya Fawaterk) aktarmanız gerekir: IBAN o zaman Silinenler'dedir.",
            ),
          },
        ]
      : []),
  ],
  tools: async (c) => {
    const n = await c.store.countMarketplaceOrders({ deleted: inDeleted(c) });
    if (inDeleted(c)) {
      return n > 1 ? [button("restore-all", c.w(`Bring all ${n} sales back`, `إرجاع كل المبيعات (${n})`, `${n} satışın tümünü geri getir`), { confirm: c.w(`Bring all ${n} deleted shop sales back to the list and the totals?`, `هل تريد إرجاع كل المبيعات المحذوفة وعددها ${n} إلى القائمة والإجماليات؟`, `Silinen ${n} mağaza satışı listeye ve toplamlara geri gelsin mi?`) })] : [];
    }
    return n
      ? [
          button("delete-all", n === 1 ? c.w("Delete the sale", "حذف عملية البيع", "Satışı sil") : c.w(`Delete all ${n} sales`, `حذف كل المبيعات (${n})`, `${n} satışın tümünü sil`), {
            tone: "danger",
            confirm: c.w(
              `Delete ${n === 1 ? "the one shop sale" : `all ${n} shop sales`} from this list and Yallapp's totals? The shops keep their orders, and you can bring them back from Deleted.`,
              `هل تريد حذف كل المبيعات وعددها ${n} من هذه القائمة ومن إجماليات Yallapp؟ تحتفظ المتاجر بطلباتها، ويمكنك إرجاعها من المحذوفة.`,
              `${n} mağaza satışı bu listeden ve Yallapp toplamlarından silinsin mi? Mağazalar siparişlerini korur; Silinenler'den geri getirebilirsiniz.`,
            ),
          }),
        ]
      : [];
  },
  bulk: (c) => {
    const [remove, back] = deleteWords(c);
    return inDeleted(c)
      ? [button("restore", back, { confirm: c.w("Bring the chosen shop sales back to the list and the totals?", "هل تريد إرجاع المبيعات المختارة إلى القائمة والإجماليات؟", "Seçilen mağaza satışları listeye ve toplamlara geri gelsin mi?") })]
      : [button("delete", remove, { tone: "danger", confirm: c.w("Delete the chosen shop sales from the list and Yallapp's totals? The shops keep their orders, and you can bring them back from Deleted.", "هل تريد حذف المبيعات المختارة من القائمة ومن إجماليات Yallapp؟ تحتفظ المتاجر بطلباتها، ويمكنك إرجاعها من المحذوفة.", "Seçilen mağaza satışları listeden ve Yallapp toplamlarından silinsin mi? Mağazalar siparişlerini korur; Silinenler'den geri getirebilirsiniz.") })];
  },
  pages: async (c, { page, perPage }) => {
    const deleted = inDeleted(c);
    const [list, total] = await Promise.all([c.store.listMarketplaceOrders(page * perPage, { deleted }), c.store.countMarketplaceOrders({ deleted })]);
    return {
      total,
      rows: await Promise.all(
        list.slice((page - 1) * perPage).map(async (o) => ({
          id: saleId(o),
          title: await shopName(c, o.appId),
          subtitle: `${orderNumber(o)} · ${orderState(c, o.status)}`,
          status: payoutState(c, o),
          meta: [
            money(c, o.totalCents, o.currency),
            c.w(`Commission ${money(c, o.commissionCents ?? 0, o.currency)}`, `العمولة ${money(c, o.commissionCents ?? 0, o.currency)}`, `Komisyon ${money(c, o.commissionCents ?? 0, o.currency)}`),
            dayTime(c, o.paidAt),
            deleted ? c.w(`Deleted ${dayTime(c, o.saleDeletedAt)}`, `حُذفت ${dayTime(c, o.saleDeletedAt)}`, `Silinme: ${dayTime(c, o.saleDeletedAt)}`) : null,
          ],
        })),
      ),
    };
  },
  detail: async (c, id) => {
    const o = await saleById(c, id);
    if (!o) return null;
    const manage = c.may("payments.manage");
    const app = await c.store.getAppById(o.appId);
    const byHand = o.paymentProvider && o.paymentProvider !== "iyzico";
    // Who the team transfers the share to, for those who manage payments.
    const payee = app && manage && byHand ? payoutDetails(app, encryptionKey()) : null;
    const [remove, back] = deleteWords(c);
    return {
      title: orderNumber(o),
      subtitle: await shopName(c, o.appId),
      status: payoutState(c, o),
      sections: [
        {
          title: c.w("The sale", "عملية البيع", "Satış"),
          facts: [
            app ? { label: c.w("Shop", "المتجر", "Mağaza"), value: await shopName(c, o.appId), to: { collection: "clients", item: app.clientId } } : fact(c.w("Shop", "المتجر", "Mağaza"), await shopName(c, o.appId)),
            fact(c.w("Order", "الطلب", "Sipariş"), orderNumber(o), "code"),
            fact(c.w("Paid", "تاريخ الدفع", "Ödeme tarihi"), dayTime(c, o.paidAt)),
            fact(c.w("Status", "الحالة", "Durum"), orderState(c, o.status)),
            fact(c.w("Total", "الإجمالي", "Toplam"), money(c, o.totalCents, o.currency)),
            fact(c.w("Commission", "العمولة", "Komisyon"), money(c, o.commissionCents ?? 0, o.currency)),
            fact(c.w("Shop's share", "نصيب المتجر", "Mağazanın payı"), money(c, o.totalCents - (o.commissionCents ?? 0), o.currency)),
            { label: c.w("Receipt PDF", "الإيصال PDF", "Makbuz PDF"), value: `${orderNumber(o)}.pdf`, file: "receipt" },
            fact(c.w("Deleted", "حُذفت", "Silinme"), dayTime(c, o.saleDeletedAt)),
          ],
        },
        {
          title: c.w("Payout", "مستحق المتجر", "Mağaza ödemesi"),
          facts: [
            fact(c.w("Paid through", "طريقة الدفع", "Ödeme yolu"), PROVIDER_NAME[o.paymentProvider ?? "iyzico"]),
            fact(c.w("Released", "صُرف في", "Serbest bırakıldı"), dayTime(c, o.payoutApprovedAt) ?? c.w("Not released", "لم يُصرف", "Serbest bırakılmadı")),
            fact(c.w("Transfer to", "التحويل إلى", "Alıcı"), payee?.name),
            fact("IBAN", payee?.iban, "code"),
          ],
          actions: [!o.payoutApprovedAt && !o.saleDeletedAt && (o.status === "processing" || o.status === "completed") ? button("release", c.w("Release payout", "صرف المستحق", "Ödemeyi serbest bırak"), { tone: "primary" }) : null],
        },
      ],
      actions: [
        o.saleDeletedAt
          ? button("restore", back, { tone: "primary", confirm: c.w("Bring this shop sale back to the list and the totals?", "هل تريد إرجاع عملية البيع هذه إلى القائمة والإجماليات؟", "Bu mağaza satışı listeye ve toplamlara geri gelsin mi?") })
          : button("delete", remove, { tone: "danger", confirm: c.w("Delete this shop sale from the list and Yallapp's totals? The shop keeps its order, and you can bring the sale back from Deleted.", "هل تريد حذف عملية البيع هذه من القائمة ومن إجماليات Yallapp؟ يحتفظ المتجر بطلبه، ويمكنك إرجاعها من المحذوفة.", "Bu mağaza satışı listeden ve Yallapp toplamlarından silinsin mi? Mağaza siparişini korur; satışı Silinenler'den geri getirebilirsiniz.") }),
      ],
    };
  },
  files: {
    receipt: async (c, id) => {
      const o = await saleById(c, id);
      const app = o ? await c.store.getAppById(o.appId) : null;
      const receipt = o && app ? await orderReceiptPdf(c.store, app, o) : null;
      return receipt ? { name: receipt.filename, type: "application/pdf", content: receipt.pdf } : null;
    },
  },
  acts: {
    delete: { action: noticed(deleteSalesAction, paymentNotice), data: (_c, id, _v, form, { items }) => ticked(form, (id ? [id] : items).map(numberOf)) },
    restore: { action: noticed(restoreSalesAction, paymentNotice), data: (_c, id, _v, form, { items }) => ticked(form, (id ? [id] : items).map(numberOf)) },
    "delete-all": { action: noticed(deleteSalesAction, paymentNotice), data: (_c, _id, _v, form) => form.set("all", "1") },
    "restore-all": { action: noticed(restoreSalesAction, paymentNotice), data: (_c, _id, _v, form) => form.set("all", "1") },
    release: {
      action: noticed(releasePayoutAction, (to) => {
        const done = to.searchParams.get("done");
        return done === "payout-released" ? { ok: true, message: PAYOUT_RELEASED } : done === "payout-failed" ? { message: PAYOUT_FAILED } : null;
      }),
      data: (_c, id, _v, form) => (form.set("appId", id.slice(0, id.indexOf(":"))), form.set("orderId", numberOf(id))),
    },
  },
};

export const PAYMENT_SAYS: Says[] = [
  ...SALES_SAYS,
  [PAYOUT_RELEASED, "صُرف المستحق. مع iyzico يدفع iyzico للمتجر نصيبه، ومع Kashier أو Fawaterk حوّله إلى رقم IBAN الخاص بالمتجر.", "Ödeme serbest bırakıldı. iyzico ile mağazaya payını iyzico öder; Kashier veya Fawaterk ile payı mağazanın IBAN'ına aktarın."],
  [PAYOUT_FAILED, "لم يصرف iyzico المستحق. راجع الطلب في لوحة تاجر iyzico.", "iyzico ödemeyi serbest bırakmadı. Siparişi iyzico üye iş yeri panelinden kontrol edin."],
];
