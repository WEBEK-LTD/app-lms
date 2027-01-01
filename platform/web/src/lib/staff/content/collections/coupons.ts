import { createCouponAction, setCouponActiveAction, updateCouponAction } from "@/app/actions/admin-coupons";
import { addonsOf } from "../../../addons/catalog";
import { couponFormValues, couponPoundsOnly, couponStatus, NEW_COUPON } from "../../../billing/coupons";
import { formatAmount } from "../../../billing/prices";
import type { CatalogCurrency, Coupon } from "../../../data/types";
import { count, day, dayTime, fact, field, saves, section } from "../../../owner/content/build";
import { planName, PLANS, plansInList } from "../../../plans";
import { getPlans, platformSetting } from "../../../settings/platform";
import { choices, many, money, on, status, word, type Words } from "../build";
import type { AdminArea, AdminCollection, AdminContent } from "../types";

/** 326 Admin › Coupons: discounts clients enter when they pay their plan by card. */

const PERIODS: Words = {
  "1": ["Monthly", "شهري", "Aylık"],
  "6": ["6 months", "6 أشهر", "6 ay"],
  "12": ["Yearly", "سنوي", "Yıllık"],
  "24": ["2 years", "سنتان", "2 yıl"],
  "36": ["3 years", "3 سنوات", "3 yıl"],
  "0": ["Lifetime or one-time", "مدى الحياة أو مرة واحدة", "Ömür boyu veya tek seferlik"],
};
const STATES: Words = {
  On: ["On", "يعمل", "Etkin"],
  Off: ["Off", "متوقف", "Kapalı"],
  Scheduled: ["Scheduled", "لم يبدأ بعد", "Planlandı"],
  Expired: ["Expired", "انتهى", "Süresi doldu"],
};
const USES: Words = { pending: ["On the payment page", "في صفحة الدفع", "Ödeme sayfasında"], redeemed: ["Used", "استُخدم", "Kullanıldı"], failed: ["Payment failed", "فشل الدفع", "Ödeme başarısız"] };
const USE_TONES = { pending: "warn", redeemed: "success", failed: "neutral" } as const;

function discountText(c: AdminContent, d: Coupon["discount"]): string {
  if (d.kind === "percent") return `${d.percent}%`;
  return (Object.entries(d.amounts) as [CatalogCurrency, number][]).map(([currency, cents]) => money(c, cents, currency)).join(" / ");
}
const stateOf = (c: AdminContent, coupon: Coupon) => {
  const s = couponStatus(coupon, c.now);
  return status(word(c, STATES, s.label), s.tone);
};

const coupons: AdminCollection = {
  id: "coupons",
  icon: "local_offer",
  group: "money",
  permission: "view",
  change: "plans.edit",
  modern: true,
  label: (c) => c.w("Coupons", "الكوبونات", "Kuponlar"),
  addLabel: (c) => c.w("New coupon", "كوبون جديد", "Yeni kupon"),
  empty: (c) => c.w("No coupons yet.", "لا توجد كوبونات بعد.", "Henüz kupon yok."),
  head: async (c) => [
    {
      title: null,
      tone: "info",
      text: c.w(
        "Clients enter a coupon when they pay their plan by card. A coupon for the whole price activates the plan without a payment.",
        "يكتب العميل الكوبون عند دفع باقته بالبطاقة. الكوبون الذي يغطي السعر كاملًا يفعّل الباقة بدون دفع.",
        "Müşteriler kuponu planlarını kartla öderken girer. Fiyatın tamamını karşılayan kupon, planı ödemesiz etkinleştirir.",
      ),
    },
  ],
  filters: (c) => [
    { value: "on", label: c.w("Working", "تعمل", "Çalışanlar") },
    { value: "off", label: c.w("Off or ended", "متوقفة أو منتهية", "Kapalı veya bitmiş") },
  ],
  list: async (c) => {
    const [list, plans] = await Promise.all([c.store.listCoupons(), getPlans(c.store)]);
    return Promise.all(
      list.map(async (x) => {
        const uses = (await c.store.listCouponRedemptions({ couponId: x.id })).filter((r) => r.status === "redeemed").length;
        return {
          id: x.id,
          title: x.code,
          subtitle: `${discountText(c, x.discount)} · ${x.plans ? x.plans.map((p) => plans[p].name).join(", ") : c.w("All plans", "كل الباقات", "Tüm planlar")}`,
          status: stateOf(c, x),
          meta: [
            c.w(`Used ${count(c, uses)}${x.maxRedemptions !== null ? ` of ${count(c, x.maxRedemptions)}` : ""}`, `استُخدم ${count(c, uses)}${x.maxRedemptions !== null ? ` من ${count(c, x.maxRedemptions)}` : ""}`, `Kullanım: ${count(c, uses)}${x.maxRedemptions !== null ? ` / ${count(c, x.maxRedemptions)}` : ""}`),
            x.validUntil ? c.w(`until ${day(c, x.validUntil)}`, `حتى ${day(c, x.validUntil)}`, `${day(c, x.validUntil)} tarihine kadar`) : null,
          ],
          filters: [couponStatus(x, c.now).label === "On" ? "on" : "off"],
          words: [x.note],
        };
      }),
    );
  },
  detail: async (c, id) => {
    const x = await c.store.getCoupon(id);
    if (!x) return null;
    const [plans, uses, addons] = await Promise.all([getPlans(c.store), c.store.listCouponRedemptions({ couponId: id }), platformSetting(c.store, "addons")]);
    const names = new Map<string, string>();
    for (const clientId of new Set(uses.map((u) => u.clientId))) {
      const client = await c.store.getClientById(clientId);
      names.set(clientId, (client && (await c.store.getUserById(client.userId))?.name) ?? c.w("Deleted client", "عميل محذوف", "Silinmiş müşteri"));
    }
    const none = c.w("No limit", "بلا حد", "Sınır yok");
    return {
      title: x.code,
      subtitle: c.w(`Created ${dayTime(c, x.createdAt)} by ${x.createdBy}`, `أُنشئ ${dayTime(c, x.createdAt)} بواسطة ${x.createdBy}`, `${dayTime(c, x.createdAt)} tarihinde ${x.createdBy} oluşturdu`),
      status: stateOf(c, x),
      actions: [x.active ? { id: "off", label: c.w("Turn off", "إيقاف", "Kapat"), tone: "danger" } : { id: "on", label: c.w("Turn on again", "تشغيل من جديد", "Yeniden aç"), tone: "primary" }],
      sections: [
        // 291.13 Made while plans were charged in pounds: it has no dollars to take off.
        ...(couponPoundsOnly(x.discount) ? [{ title: null, tone: "warn" as const, text: c.w("Pounds only: refused by card (Stripe) and PayPal until you enter its dollars.", "بالجنيه فقط: ترفضه البطاقة (Stripe) وPayPal حتى تكتب قيمته بالدولار.", "Yalnızca EGP: dolar tutarını girene kadar kart (Stripe) ve PayPal reddeder.") }] : []),
        {
          title: c.w("The coupon", "الكوبون", "Kupon"),
          facts: [
            fact(c.w("Code", "الكود", "Kod"), x.code, "code"),
            fact(c.w("Discount", "الخصم", "İndirim"), discountText(c, x.discount)),
            fact(c.w("Plans", "الباقات", "Planlar"), x.plans ? x.plans.map((p) => plans[p].name).join(", ") : c.w("All plans", "كل الباقات", "Tüm planlar")),
            fact(c.w("Billing periods", "مدد الدفع", "Ödeme dönemleri"), couponFormValues(x).periods.split(",").filter(Boolean).map((p) => word(c, PERIODS, p)).join(", ")),
            fact(c.w("Add-ons", "الإضافات", "Ek hizmetler"), addonsOf(addons?.value).filter((a) => couponFormValues(x).addons.split(",").includes(a.id)).map((a) => (a[c.lang as "ar" | "tr"] ?? a.en).name).join(", ")),
            fact(c.w("Valid from", "يبدأ", "Başlangıç"), day(c, x.validFrom)),
            fact(c.w("Valid until", "ينتهي", "Bitiş"), day(c, x.validUntil)),
            fact(c.w("Uses in total", "إجمالي الاستخدام", "Toplam kullanım"), x.maxRedemptions === null ? none : count(c, x.maxRedemptions)),
            fact(c.w("Uses per client", "الاستخدام لكل عميل", "Müşteri başına kullanım"), x.maxPerClient === null ? none : count(c, x.maxPerClient)),
            fact(c.w("First payment only", "أول دفعة فقط", "Yalnızca ilk ödeme"), x.firstPaymentOnly ? c.w("Yes", "نعم", "Evet") : null),
            fact(c.w("Note for the team", "ملاحظة للفريق", "Ekip notu"), x.note),
          ],
        },
        {
          title: c.w("Uses", "مرات الاستخدام", "Kullanımlar"),
          text: uses.length ? null : c.w("Not used yet.", "لم يُستخدم بعد.", "Henüz kullanılmadı."),
          lines: uses.map((u) => ({
            title: names.get(u.clientId)!,
            detail: `${planName(u.plan, plans)} · ${formatAmount(u.fullCents, u.currency)} − ${formatAmount(u.discountCents, u.currency)} · ${dayTime(c, u.redeemedAt ?? u.createdAt)}`,
            amount: formatAmount(u.fullCents - u.discountCents, u.currency),
            status: status(word(c, USES, u.status), USE_TONES[u.status]),
            to: { collection: "clients", item: u.clientId },
          })),
        },
      ],
    };
  },
  form: async (c, id) => {
    const saved = id ? await c.store.getCoupon(id) : null;
    if (id && !saved) return null;
    const [plans, shown, addons] = await Promise.all([getPlans(c.store), platformSetting(c.store, "plans"), platformSetting(c.store, "addons")]);
    const v = saved ? couponFormValues(saved) : NEW_COUPON;
    const listed = plansInList(shown?.value);
    const inList = (text: string) => text.split(",").filter(Boolean);
    const extras = addonsOf(addons?.value).map((a) => ({ value: a.id, label: (a[c.lang as "ar" | "tr"] ?? a.en).name || a.en.name! }));
    return {
      fields: [
        field.text("code", c.w("Code", "الكود", "Kod"), { required: true, max: 40, hint: c.w("Clients can type it in any case.", "يكتبه العميل بحروف كبيرة أو صغيرة.", "Müşteriler büyük veya küçük harfle yazabilir.") }),
        field.text("note", c.w("Note for the team", "ملاحظة للفريق", "Ekip notu"), { max: 200, hint: c.w("Optional, never shown to clients.", "اختيارية، لا تظهر للعملاء.", "İsteğe bağlı, müşterilere gösterilmez.") }),
        ...section(c.w("Discount", "الخصم", "İndirim"), [
          field.select("kind", c.w("Kind", "النوع", "Tür"), [
            { value: "percent", label: c.w("A percentage", "نسبة مئوية", "Yüzde") },
            { value: "fixed", label: c.w("A fixed amount", "مبلغ ثابت", "Sabit tutar") },
          ]),
          field.whole("percent", c.w("Percent off", "نسبة الخصم", "İndirim yüzdesi"), { unit: "%", when: { field: "kind", is: ["percent"] }, hint: c.w("100 makes the plan free: no card payment.", "100 تجعل الباقة مجانية بدون دفع.", "100, planı ücretsiz yapar: kart ödemesi olmaz.") }),
          field.money("amountUSD", c.w("Off in USD", "الخصم بالدولار", "USD indirimi"), { unit: "USD", when: { field: "kind", is: ["fixed"] }, hint: c.w("Off a payment by card (Stripe) or PayPal. Empty: the code is refused there.", "من دفعة بالبطاقة (Stripe) أو PayPal. لو تُرك فارغًا يُرفض الكود هناك.", "Kart (Stripe) veya PayPal ödemesinden düşer. Boşsa kod orada reddedilir.") }),
          field.money("amountEGP", c.w("Off in EGP (optional)", "الخصم بالجنيه (اختياري)", "EGP indirimi (isteğe bağlı)"), { unit: "EGP", when: { field: "kind", is: ["fixed"] }, hint: c.w("Off a payment in pounds (Kashier, Fawaterk). Empty: the code is refused there.", "من دفعة بالجنيه (كاشير أو فواتيرك). لو تُرك فارغًا يُرفض الكود هناك.", "EGP ödemesinden düşer (Kashier, Fawaterk). Boşsa kod orada reddedilir.") }),
        ]),
        ...section(c.w("What it is for", "على ماذا يعمل", "Ne için geçerli"), [
          field.many("plans", c.w("Plans", "الباقات", "Planlar"), PLANS.filter((p) => listed.includes(p) || inList(v.plans).includes(p)).map((p) => ({ value: p, label: plans[p].name }))),
          field.many("periods", c.w("Billing periods", "مدد الدفع", "Ödeme dönemleri"), choices(c, PERIODS, ["1", "6", "12", "24", "36", "0"])),
          extras.length ? field.many("addons", c.w("Add-ons", "الإضافات", "Ek hizmetler"), extras, { hint: c.w("None chosen: the coupon is for plans only. With no plan chosen, it is for these add-ons only.", "بدون اختيار: الكوبون للباقات فقط. وبدون اختيار باقة: لهذه الإضافات فقط.", "Seçilmezse kupon yalnızca planlar içindir. Plan seçilmezse yalnızca bu ek hizmetler içindir.") }) : null,
        ]),
        ...section(c.w("Limits", "الحدود", "Sınırlar"), [
          field.date("validFrom", c.w("Valid from", "يبدأ", "Başlangıç"), { hint: c.w("Optional. Days are in UTC.", "اختياري. الأيام بتوقيت UTC.", "İsteğe bağlı. Günler UTC'dir.") }),
          field.date("validUntil", c.w("Valid until", "ينتهي", "Bitiş"), { hint: c.w("Optional. Works all of that day.", "اختياري. يعمل طوال ذلك اليوم.", "İsteğe bağlı. O gün boyunca geçerlidir.") }),
          field.whole("maxRedemptions", c.w("Uses in total", "إجمالي الاستخدام", "Toplam kullanım"), { hint: c.w("Empty for no limit.", "فارغ: بلا حد.", "Boş: sınır yok.") }),
          field.whole("maxPerClient", c.w("Uses per client", "الاستخدام لكل عميل", "Müşteri başına kullanım"), { hint: c.w("Empty for no limit.", "فارغ: بلا حد.", "Boş: sınır yok.") }),
          field.switch("firstPaymentOnly", c.w("First payment only (an app that has never been activated)", "أول دفعة فقط (تطبيق لم يُفعّل من قبل)", "Yalnızca ilk ödeme (hiç etkinleştirilmemiş uygulama)")),
          field.switch("active", c.w("Clients can use it", "يمكن للعملاء استخدامه", "Müşteriler kullanabilir")),
        ]),
      ],
      values: { ...v, plans: many(inList(v.plans)), periods: many(inList(v.periods)), addons: many(inList(v.addons)), firstPaymentOnly: on(v.firstPaymentOnly), active: on(v.active) },
    };
  },
  save: { action: (data) => saves(data.has("id") ? updateCouponAction : createCouponAction)(data) },
  acts: {
    on: { action: setCouponActiveAction, data: (_c, _id, _v, form) => form.set("active", "on") },
    off: { action: setCouponActiveAction },
  },
};

export const couponsArea: AdminArea = {
  collections: [coupons],
  says: [
    ["{} saved.", "تم حفظ {}.", "{} kaydedildi."],
    ["Another coupon has this code.", "يوجد كوبون آخر بهذا الكود.", "Bu kod başka bir kuponda var."],
    ["This coupon no longer exists.", "هذا الكوبون لم يعد موجودًا.", "Bu kupon artık yok."],
  ],
  pages: { coupons: "coupons", "coupons/new": "coupons", "coupons/[id]": "coupons" },
};
