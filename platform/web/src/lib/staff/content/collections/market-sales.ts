import { setLicenceEndAction } from "@/app/actions/admin-market";
import { formatAmount } from "../../../billing/prices";
import type { TemplateLicence, TemplateOrder } from "../../../data/types";
import { count, fact, field } from "../../../owner/content/build";
import { formatUsd } from "../../../studio-market/plans";
import { templateText } from "../../../studio-market/templates";
import { status, word, type Words } from "../build";
import type { AdminCollection, AdminContent } from "../types";
import { MARKET_PLANS, moment, noted } from "./market-kit";

/** 326 Admin › Studio Market › Sales: every payment for a template, its split, and the buyer's licence. */

const STATES: Words = { pending: ["Pending", "لم يكتمل الدفع", "Beklemede"], paid: ["Paid", "مدفوع", "Ödendi"], failed: ["Failed", "فشل الدفع", "Başarısız"] };
const TONES = { pending: "warn", paid: "success", failed: "neutral" } as const;
const KINDS: Words = { buy: ["Purchase", "شراء", "Satın alma"], renew: ["Renewal", "تجديد", "Yenileme"] };

const ordersOf = async (c: AdminContent) => (await c.store.listTemplateOrders({})).slice(0, 200);

async function buyerOf(c: AdminContent, clientId: string): Promise<string | null> {
  const client = await c.store.getClientById(clientId);
  const user = client ? await c.store.getUserById(client.userId) : null;
  return user ? `${user.name} · ${user.email}` : null;
}

const discountOf = (c: AdminContent, o: TemplateOrder): string | null =>
  o.discount
    ? `${o.discount.kind === "coupon" ? c.w(`Code ${o.discount.code}`, `كود ${o.discount.code}`, `Kod ${o.discount.code}`) : o.discount.kind === "flash" ? c.w("Flash sale", "عرض سريع", "Flaş indirim") : c.w("Price drop", "تخفيض السعر", "Fiyat indirimi")} · ${formatUsd(o.discount.listCents)} − ${formatUsd(o.discount.offCents)}`
    : null;

const endOf = (c: AdminContent, licence: TemplateLicence): string =>
  licence.status === "ended" ? c.w("Ended", "انتهت", "Bitti") : licence.endsAt ? c.w(`Ends ${moment(c, licence.endsAt)}`, `تنتهي ${moment(c, licence.endsAt)}`, `Bitiş: ${moment(c, licence.endsAt)}`) : c.w("Never ends", "لا تنتهي", "Süresiz");

export const marketSales: AdminCollection = {
  id: "market-sales",
  icon: "payments",
  group: "market",
  permission: "view",
  change: "clients.license",
  modern: true,
  label: (c) => c.w("Sales", "المبيعات", "Satışlar"),
  empty: (c) => c.w("No sales yet.", "لا توجد مبيعات بعد.", "Henüz satış yok."),
  head: async (c) => {
    const paid = (await ordersOf(c)).filter((o) => o.status === "paid");
    const sum = (pick: (o: TemplateOrder) => number) => formatUsd(paid.reduce((n, o) => n + pick(o), 0));
    return [
      {
        title: null,
        text: c.w(
          "Payments for templates, through Yallapp's own account. Each sale is split: 75% the designer's, 25% Yallapp's (taxes and the gateway's and transfers' fees included). The designers' 75% goes into their ledger, paid out monthly from Payouts.",
          "مدفوعات القوالب عبر حساب Yallapp. تُقسم كل عملية بيع: 75% للمصمم و25% لـ Yallapp (شاملة الضرائب ورسوم بوابة الدفع والتحويلات). تُضاف حصة المصممين إلى رصيدهم وتُحوّل شهريًا من صفحة التحويلات.",
          "Şablon ödemeleri Yallapp'in kendi hesabından geçer. Her satış bölünür: %75 tasarımcının, %25 Yallapp'in (vergiler, ödeme altyapısı ve havale ücretleri dahil). Tasarımcıların %75'i hesaplarına yazılır ve her ay Tasarımcı ödemeleri sayfasından gönderilir.",
        ),
        tiles: [
          { label: c.w("Paid sales", "عمليات البيع المدفوعة", "Ödenen satışlar"), value: count(c, paid.length) },
          { label: c.w("Sales", "إجمالي المبيعات", "Satışlar"), value: sum((o) => o.grossCents) },
          { label: c.w("Designers' 75%", "حصة المصممين 75%", "Tasarımcıların %75'i"), value: sum((o) => o.designerCents), to: { collection: "payouts" } },
          { label: c.w("Yallapp's 25%", "حصة Yallapp 25%", "Yallapp'in %25'i"), value: sum((o) => o.yallappCents) },
        ],
      },
    ];
  },
  filters: (c) => (["paid", "pending", "failed"] as const).map((value) => ({ value, label: word(c, STATES, value) })),
  list: async (c) => {
    const orders = await ordersOf(c);
    const [templates, designers, buyers] = await Promise.all([
      c.store.listMarketTemplates({ ids: [...new Set(orders.map((o) => o.templateId))] }),
      c.store.listTemplateDesigners([...new Set(orders.map((o) => o.designerId))]),
      Promise.all([...new Set(orders.map((o) => o.clientId))].map(async (id) => [id, await buyerOf(c, id)] as const)).then((all) => new Map(all)),
    ]);
    return orders.map((o) => {
      const template = templates.find((t) => t.id === o.templateId);
      return {
        id: o.id,
        title: template ? templateText(template, c.lang).title : "—",
        subtitle: buyers.get(o.clientId),
        status: status(word(c, STATES, o.status), TONES[o.status]),
        meta: [formatUsd(o.grossCents), `${word(c, MARKET_PLANS, o.plan)} · ${word(c, KINDS, o.kind)}`, designers.find((d) => d.id === o.designerId)?.name, moment(c, o.paidAt ?? o.createdAt)],
        filters: [o.status],
      };
    });
  },
  detail: async (c, id) => {
    const o = await c.store.getTemplateOrder(id);
    if (!o) return null;
    const [template, designer, buyer, licence] = await Promise.all([c.store.getMarketTemplate(o.templateId), c.store.getTemplateDesigner(o.designerId), buyerOf(c, o.clientId), o.licenceId ? c.store.getTemplateLicence(o.licenceId) : null]);
    return {
      title: template ? templateText(template, c.lang).title : "—",
      subtitle: moment(c, o.paidAt ?? o.createdAt),
      status: status(word(c, STATES, o.status), TONES[o.status]),
      sections: [
        {
          title: c.w("The sale", "عملية البيع", "Satış"),
          facts: [
            { label: c.w("Designer", "المصمم", "Tasarımcı"), value: designer?.name ?? "", to: designer ? { collection: "market-designers", item: designer.id } : undefined },
            { label: c.w("Buyer", "المشتري", "Alıcı"), value: buyer ?? "—", to: buyer ? { collection: "clients", item: o.clientId } : undefined },
            fact(c.w("Plan", "الخطة", "Plan"), word(c, MARKET_PLANS, o.plan)),
            fact(c.w("Kind", "النوع", "Tür"), word(c, KINDS, o.kind)),
            fact(c.w("Sale", "قيمة البيع", "Satış tutarı"), formatUsd(o.grossCents)),
            fact(c.w("Discount", "الخصم", "İndirim"), discountOf(c, o)),
            fact(c.w("Designer 75%", "المصمم 75%", "Tasarımcı %75"), formatUsd(o.designerCents)),
            fact("Yallapp 25%", formatUsd(o.yallappCents)),
            fact(c.w("Charged", "المبلغ المدفوع", "Tahsil edilen"), formatAmount(o.amountCents, o.currency)),
            o.egpPerUsd ? fact(c.w("Rate", "سعر الصرف", "Kur"), c.w(`At ${o.egpPerUsd} EGP/USD`, `${o.egpPerUsd} جنيه للدولار`, `1 USD = ${o.egpPerUsd} EGP`)) : fact(c.w("Through", "عبر", "Aracı"), o.paymentProvider),
          ],
        },
        {
          title: c.w("Licence", "الترخيص", "Lisans"),
          text: licence ? null : "—",
          facts: [licence && fact(c.w("Plan's end", "نهاية الخطة", "Plan sonu"), endOf(c, licence))],
          actions: [
            licence?.status === "active" && licence.endsAt
              ? { id: "end", label: c.w("Change end", "تغيير تاريخ الانتهاء", "Bitişi değiştir"), fields: [field.datetime("ends", c.w("End (UTC)", "الانتهاء (بتوقيت UTC)", "Bitiş (UTC)"), { required: true })], values: { ends: licence.endsAt.toISOString().slice(0, 16) } }
              : null,
          ],
        },
      ],
    };
  },
  acts: {
    end: {
      action: noted(setLicenceEndAction, () => "The end date was changed.", { date: "Enter the date and time the plan ends, in UTC.", licence: "That licence has no end to change." }),
      data: async (c, id, _values, form) => form.set("licence", (await c.store.getTemplateOrder(id))?.licenceId ?? ""),
    },
  },
};
