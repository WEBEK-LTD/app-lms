import { DELIVER_WITHIN_DAYS, DELIVERY_TRY_MS } from "../../../billing/delivery";
import type { PlanPayment, PlanPaymentStatus } from "../../../data/types";
import type { FormState } from "../../../forms";
import { PROVIDER_NAME } from "../../../payments/provider";
import type { Status } from "../../../owner/content/types";
import { planName, type Plan, type PlanInfo } from "../../../plans";
import { deliveryNote } from "@/app/admin/payments/labels";
import { appLabel } from "../../../app/label";
import { planReceiptPdf } from "../../../receipts/service";
import type { FileOut } from "../../../owner/content/types";
import { status, word, type Words } from "../build";
import type { AdminContent, Says } from "../types";
import { periodWord } from "./money-kit";
import { yallaName } from "./plans-yalla-words";

/** 326 What Admin › Payments and Admin › Invoices share on the phone: a payment in words, its state and its receipt. */

const STATES: Record<PlanPaymentStatus, readonly [words: readonly [string, string, string], badge: string]> = {
  pending: [["Not completed", "لم تكتمل", "Tamamlanmadı"], "warn"],
  paid: [["Paid", "مدفوعة", "Ödendi"], "success"],
  failed: [["Failed", "فشلت", "Başarısız"], "danger"],
};

/** Its badge: a free trial says so, and one that's paid and not given yet too. */
export function paymentState(c: AdminContent, p: PlanPayment): Status {
  if (deliveryNote(p, c.now)) return status(c.w("Paid, not delivered yet", "مدفوعة ولم تُسلَّم بعد", "Ödendi, henüz teslim edilmedi"), "danger");
  if (p.trialDays && p.status === "paid") return status(c.w("Trial", "تجربة مجانية", "Deneme"), "info");
  const [words, badge] = STATES[p.status];
  return status(c.w(...words), badge);
}

/** What happens next with one that isn't delivered; null for any other. */
export function deliveryText(c: AdminContent, p: PlanPayment): string | null {
  if (!deliveryNote(p, c.now)) return null;
  const age = c.now.getTime() - (p.paidAt ?? p.undeliveredSince!).getTime();
  return age > DELIVERY_TRY_MS && age <= DELIVER_WITHIN_DAYS * 86_400_000
    ? c.w(`Tried again on its own, for ${DELIVER_WITHIN_DAYS} days.`, `تُعاد المحاولة تلقائيًا لمدة ${DELIVER_WITHIN_DAYS} أيام.`, `${DELIVER_WITHIN_DAYS} gün boyunca kendiliğinden yeniden denenir.`)
    : c.w("No longer tried on its own: give it on the client's page.", "لم تعد تُعاد المحاولة تلقائيًا: أعطها من صفحة العميل.", "Artık kendiliğinden denenmiyor: müşterinin sayfasından verin.");
}

/** What it paid for: "Growth · 1 year", "Storage +25 GB", "Add-on +10 pages · 1 year". */
export function paidFor(c: AdminContent, p: PlanPayment, plans: Record<Plan, PlanInfo>): string {
  const period = periodWord(c, p.months);
  const packs = (p.storagePacks ?? []).map((x) => `+${x.gb} GB`).join(c.w(" and ", " و", " ve "));
  const storage = c.w(`Storage ${packs}`, `مساحة ${packs}`, `Depolama ${packs}`);
  if (p.purpose === "storage") return storage;
  if (p.purpose === "yalla" && p.yalla) return `${yallaName(c, p.yalla.item, p.yalla.products)} · ${period}`;
  if (p.purpose === "addon" && p.addon) return `${c.w("Add-on", "إضافة", "Ek hizmet")} ${p.addon.name} · ${periodWord(c, p.addon.billing)}`;
  const plan = `${planName(p.plan, plans)} · ${period}`;
  if (p.trialDays) return `${plan} · ${c.w(`free trial, ${p.trialDays === 1 ? "1 day" : `${p.trialDays} days`}`, `تجربة مجانية، عدد الأيام ${p.trialDays}`, `ücretsiz deneme, ${p.trialDays} gün`)}`;
  return p.storagePacks?.length ? `${plan} · ${storage}` : plan;
}

/** How it was paid: the gateway or a bank transfer, with its reference. */
export function paidThrough(c: AdminContent, p: PlanPayment): { way: string; reference: string | null } {
  if (p.method === "bank_transfer") return { way: c.w("Bank transfer", "تحويل بنكي", "Banka havalesi"), reference: p.bankReference ?? null };
  return { way: PROVIDER_NAME[p.paymentProvider ?? "iyzico"], reference: p.paymentId };
}

/** Names of the clients and apps of several payments, each read once. */
export function readers(c: AdminContent) {
  const clients = new Map<string, Promise<{ name: string; email: string }>>();
  const apps = new Map<string, Promise<string>>();
  const once = <T,>(kept: Map<string, Promise<T>>, id: string, read: () => Promise<T>) => kept.get(id) ?? (kept.set(id, read()), kept.get(id)!);
  return {
    client: (id: string) =>
      once(clients, id, async () => {
        const client = await c.store.getClientById(id);
        const user = client ? await c.store.getUserById(client.userId) : null;
        return { name: user?.name ?? c.w("Deleted client", "عميل محذوف", "Silinmiş müşteri"), email: user?.email ?? "" };
      }),
    app: (id: string | null) =>
      id
        ? once(apps, id, async () => {
            const app = await c.store.getAppById(id);
            return app ? (app.appName?.trim() ? appLabel(app) : c.w("Untitled app", "تطبيق بدون اسم", "Adsız uygulama")) : c.w("Deleted app", "تطبيق محذوف", "Silinmiş uygulama");
          })
        : Promise.resolve(c.w("Before the first app", "قبل أول تطبيق", "İlk uygulamadan önce")),
  };
}

export const paymentById = async (c: AdminContent, id: string, deleted?: "with"): Promise<PlanPayment | null> => (/^[0-9a-f-]{36}$/i.test(id) ? ((await c.store.listPlanPayments({ id, deleted, limit: 1 })).find((p) => p.id === id) ?? null) : null);

/** The receipt the client got, as a PDF. */
export async function receiptFile(c: AdminContent, id: string): Promise<FileOut | null> {
  const payment = await paymentById(c, id);
  const receipt = payment && payment.status === "paid" && !payment.trialDays ? await planReceiptPdf(c.store, payment) : null;
  return receipt ? { name: receipt.filename, type: "application/pdf", content: receipt.pdf } : null;
}

const ORDER_STATES: Words = {
  pending: ["Waiting for payment", "بانتظار الدفع", "Ödeme bekleniyor"],
  processing: ["Paid", "مدفوع", "Ödendi"],
  completed: ["Completed", "مكتمل", "Tamamlandı"],
  cancelled: ["Cancelled", "ملغى", "İptal edildi"],
  failed: ["Payment failed", "فشل الدفع", "Ödeme başarısız"],
  refunded: ["Refunded", "مسترد", "İade edildi"],
};
export const orderState = (c: AdminContent, state: string): string => word(c, ORDER_STATES, state);

const NOTHING = "Nothing changed: no row was ticked, or they had changed already.";
const GIVEN = "Marked as given by hand: it isn't given on its own any more.";
const NOT_GIVEN = "Nothing changed: it was given already, or it's being given at this moment. Look again in 5 minutes.";

/** What deleting, bringing back or giving by hand did, from the address the action goes to; `invoices`: in an invoice's words. */
export function paymentNotice(to: URL): FormState | null {
  const invoices = to.pathname === "/admin/invoices";
  const n = (name: string) => (/^\d{1,9}$/.test(to.searchParams.get(name) ?? "") ? Number(to.searchParams.get(name)) : null);
  const said = (count: number | null, one: string, several: (n: number) => string): FormState | null => (count === null ? null : count ? { ok: true, message: count === 1 ? one : several(count) } : { message: NOTHING });
  if (n("given") !== null) return n("given") ? { ok: true, message: GIVEN } : { message: NOT_GIVEN };
  return (
    (invoices
      ? said(n("deleted"), "1 invoice deleted, and its payment. The app keeps its plan.", (k) => `${k} invoices deleted, and their payments. The apps keep their plans.`)
      : said(n("deleted"), "1 payment deleted, and its invoice. The app keeps its plan.", (k) => `${k} payments deleted, and their invoices. The apps keep their plans.`)) ??
    said(n("restored"), "1 payment is back, and its invoice.", (k) => `${k} payments are back, and their invoices.`) ??
    said(n("deletedSales"), "1 shop sale deleted from the list and the totals. The shop keeps its order.", (k) => `${k} shop sales deleted from the list and the totals. The shops keep their orders.`) ??
    said(n("restoredSales"), "1 shop sale is back.", (k) => `${k} shop sales are back.`)
  );
}

export const SALES_SAYS: Says[] = [
  [NOTHING, "لم يتغير شيء: لم يُحدد أي سطر، أو تغيرت من قبل.", "Hiçbir şey değişmedi: satır seçilmedi veya zaten değişmişlerdi."],
  [GIVEN, "سُجلت كأنها أُعطيت يدويًا، ولن تُعطى تلقائيًا بعد الآن.", "Elle verildi olarak işaretlendi: artık kendiliğinden verilmez."],
  [NOT_GIVEN, "لم يتغير شيء: أُعطيت من قبل أو يجري إعطاؤها الآن. راجعها بعد 5 دقائق.", "Hiçbir şey değişmedi: zaten verilmiş veya şu anda veriliyor. 5 dakika sonra tekrar bakın."],
  ["1 invoice deleted, and its payment. The app keeps its plan.", "حُذفت فاتورة واحدة مع دفعتها. يحتفظ التطبيق بباقته.", "1 fatura ve ödemesi silindi. Uygulama planını korur."],
  ["{} invoices deleted, and their payments. The apps keep their plans.", "حُذفت الفواتير مع دفعاتها، وعددها {}. تحتفظ التطبيقات بباقاتها.", "{} fatura ve ödemeleri silindi. Uygulamalar planlarını korur."],
  ["1 payment deleted, and its invoice. The app keeps its plan.", "حُذفت دفعة واحدة مع فاتورتها. يحتفظ التطبيق بباقته.", "1 ödeme ve faturası silindi. Uygulama planını korur."],
  ["{} payments deleted, and their invoices. The apps keep their plans.", "حُذفت الدفعات مع فواتيرها، وعددها {}. تحتفظ التطبيقات بباقاتها.", "{} ödeme ve faturaları silindi. Uygulamalar planlarını korur."],
  ["1 payment is back, and its invoice.", "رجعت دفعة واحدة مع فاتورتها.", "1 ödeme ve faturası geri geldi."],
  ["{} payments are back, and their invoices.", "رجعت الدفعات مع فواتيرها، وعددها {}.", "{} ödeme ve faturaları geri geldi."],
  ["1 shop sale deleted from the list and the totals. The shop keeps its order.", "حُذفت عملية بيع واحدة من القائمة والإجماليات. يحتفظ المتجر بطلبه.", "1 mağaza satışı listeden ve toplamlardan silindi. Mağaza siparişini korur."],
  ["{} shop sales deleted from the list and the totals. The shops keep their orders.", "حُذفت عمليات البيع من القائمة والإجماليات، وعددها {}. تحتفظ المتاجر بطلباتها.", "{} mağaza satışı listeden ve toplamlardan silindi. Mağazalar siparişlerini korur."],
  ["1 shop sale is back.", "رجعت عملية بيع واحدة.", "1 mağaza satışı geri geldi."],
  ["{} shop sales are back.", "رجعت عمليات البيع، وعددها {}.", "{} mağaza satışı geri geldi."],
];
