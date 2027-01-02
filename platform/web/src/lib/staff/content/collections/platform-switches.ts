import { saveSwitchesAction } from "@/app/actions/admin-switches";
import { field, saves, section } from "../../../owner/content/build";
import { PLANS } from "../../../plans";
import { getPlans } from "../../../settings/platform";
import { getSwitches, isOn, isStudioSwitch, switchGroups, type SwitchKind } from "../../../switches";
import { on } from "../build";
import type { AdminCollection, AdminContent, Says } from "../types";

/** 326 Admin › Switches: app types, websites and features on or off for every client, the regular apps' and Yallapp Studio's each as one form. */

const GROUPS: Record<SwitchKind, readonly [string, string, string]> = {
  app_type: ["App types", "أنواع التطبيقات", "Uygulama türleri"],
  website: ["Websites and platforms", "المواقع والمنصات", "Web siteleri ve platformlar"],
  feature: ["Features", "الميزات", "Özellikler"],
};
const TEXT: Record<"regular" | "studio", Record<SwitchKind, readonly [string, string, string]>> = {
  regular: {
    app_type: ["Switched-off types disappear from the client's app type choice.", "الأنواع المتوقفة تختفي من اختيار العميل لنوع التطبيق.", "Kapatılan türler müşterinin uygulama türü seçiminden kalkar."],
    website: [
      "Switched-off choices disappear from the client's Website step and can't be saved. Apps already using one keep working and see a notice.",
      "الخيارات المتوقفة تختفي من خطوة الموقع عند العميل ولا يمكن حفظها. التطبيقات التي تستخدم أحدها تستمر في العمل ويظهر لها تنبيه.",
      "Kapatılan seçenekler müşterinin Web sitesi adımından kalkar ve kaydedilemez. Birini zaten kullanan uygulamalar çalışmaya devam eder ve bir bildirim görür.",
    ],
    feature: [
      "Push, offline downloads and automatic publishing leave the license features; paying plans by card stops being offered.",
      "تخرج الإشعارات والتنزيل للاستخدام دون اتصال والنشر التلقائي من ميزات الترخيص، ويتوقف عرض دفع الباقات بالبطاقة.",
      "Bildirimler, çevrimdışı indirmeler ve otomatik yayınlama lisans özelliklerinden çıkar; planları kartla ödeme sunulmaz.",
    ],
  },
  studio: {
    app_type: ["Switched-off types disappear from Yallapp Studio's project type choice.", "الأنواع المتوقفة تختفي من اختيار نوع المشروع في Yallapp Studio.", "Kapatılan türler Yallapp Studio'nun proje türü seçiminden kalkar."],
    website: [
      "Switched-off content can't be chosen for new Studio projects. Projects already using it keep working and see a notice.",
      "لا يمكن اختيار المحتوى المتوقف لمشاريع Studio الجديدة. المشاريع التي تستخدمه تستمر في العمل ويظهر لها تنبيه.",
      "Kapatılan içerik yeni Studio projeleri için seçilemez. Zaten kullanan projeler çalışmaya devam eder ve bir bildirim görür.",
    ],
    feature: ["Switched-off features leave every Studio plan's features.", "الميزات المتوقفة تخرج من ميزات كل باقات Studio.", "Kapatılan özellikler tüm Studio planlarının özelliklerinden çıkar."],
  },
};

/** The switches whose names the dashboard's texts don't have, or have in another tone. */
const NAMES: Record<string, readonly [arabic: string, turkish: string]> = {
  "website:wordpress": ["موقع WordPress", "WordPress sitesi"],
  "website:custom_api": ["واجهة API خاصة بهم", "Kendi API'leri"],
  "website:setup_requested": ["موقع WordPress يُعدّه فريقنا", "Ekibimizin kurduğu WordPress"],
  "website:courses": ["بدون موقع: الدورات في لوحة التحكم", "Web sitesi yok: kurslar panelde"],
  "website:catalog": ["بدون موقع: المنتجات في لوحة التحكم", "Web sitesi yok: ürünler panelde"],
  "website:bookings": ["بدون موقع: الحجوزات في لوحة التحكم", "Web sitesi yok: rezervasyonlar panelde"],
  "website:listings": ["بدون موقع: العقارات في لوحة التحكم", "Web sitesi yok: ilanlar panelde"],
  "website:articles": ["بدون موقع: المقالات في لوحة التحكم", "Web sitesi yok: yazılar panelde"],
  "website:events": ["بدون موقع: الفعاليات في لوحة التحكم", "Web sitesi yok: etkinlikler panelde"],
  "website:campaigns": ["بدون موقع: حملات التبرع في لوحة التحكم", "Web sitesi yok: kampanyalar panelde"],
  "website:deliveries": ["بدون موقع: الشحنات في لوحة التحكم", "Web sitesi yok: gönderiler panelde"],
  "website:restaurants": ["بدون موقع: المطاعم في لوحة التحكم", "Web sitesi yok: restoranlar panelde"],
  "website:rides": ["بدون موقع: الرحلات في لوحة التحكم", "Web sitesi yok: yolculuklar panelde"],
  "website:school": ["بدون موقع: المدرسة في لوحة التحكم", "Web sitesi yok: okul panelde"],
  "website:travel": ["بدون موقع: الفنادق والرحلات الجوية في لوحة التحكم", "Web sitesi yok: oteller ve uçuşlar panelde"],
  "website:community": ["بدون موقع: مجتمع يُدار من لوحة التحكم", "Web sitesi yok: panelden yönetilen topluluk"],
  "website:showroom": ["بدون موقع: معرض سيارات في لوحة التحكم", "Web sitesi yok: otomobil galerisi panelde"],
  "website:realty": ["بدون موقع: شركة عقارات في لوحة التحكم", "Web sitesi yok: emlak şirketi panelde"],
  "website:home_services": ["بدون موقع: شركة خدمات منزلية في لوحة التحكم", "Web sitesi yok: ev hizmetleri şirketi panelde"],
  "website:rss": ["خلاصة RSS", "RSS akışı"],
  "feature:studio_templates": ["حفظ الصفحات كقوالب خاصة", "Sayfaları kendi şablonu olarak kaydetme"],
  "feature:courier_app": ["تطبيق ثانٍ للمناديب", "Kuryeler için ikinci uygulama"],
  "feature:food": ["توصيل الطعام من مطاعم متعددة", "Birçok restorandan yemek teslimatı"],
  "feature:market": ["سوق: مطاعم ومتاجر بقالة ومتاجر أخرى", "Pazar yeri: restoranlar, marketler ve mağazalar"],
  "feature:instructors": ["أكاديميات بعدة مدرسين", "Birçok öğretmenli akademiler"],
  "feature:school": ["المدارس", "Okullar"],
  "feature:university": ["الجامعات", "Üniversiteler"],
  "feature:taxi": ["سيارات أجرة مباشرة على الخريطة", "Haritada canlı taksi"],
  "feature:plan_card_payments": ["دفع الباقات بالبطاقة", "Planları kartla ödeme"],
};
const nameOf = (c: AdminContent, key: string, english: string) => (NAMES[key] ? c.w(english, NAMES[key][0], NAMES[key][1]) : c.k(english));

const familyOf = (c: AdminContent) => (c.picked.family === "studio" ? "studio" : "regular");

export const switches: AdminCollection = {
  id: "switches",
  icon: "tune",
  group: "platform",
  permission: "view",
  change: "switches.edit",
  single: true,
  modern: true,
  label: (c) => c.w("Switches", "التشغيل والإيقاف", "Anahtarlar"),
  picks: (c) => [
    {
      name: "family",
      label: c.w("Which apps", "أي تطبيقات", "Hangi uygulamalar"),
      value: "regular",
      options: [
        { value: "regular", label: c.w("Regular apps", "التطبيقات العادية", "Normal uygulamalar") },
        { value: "studio", label: "Yallapp Studio" },
      ],
    },
  ],
  head: async (c) => [
    {
      title: null,
      text: [
        c.w("Turn app types, websites and platforms, and features on or off for every client. What each plan offers is set on the Plans page.", "شغّل أو أوقف أنواع التطبيقات والمواقع والمنصات والميزات لكل العملاء. ما تقدمه كل باقة يُحدد في صفحة الباقات.", "Uygulama türlerini, web sitelerini, platformları ve özellikleri tüm müşteriler için açın veya kapatın. Her planın sunduğu, Planlar sayfasında ayarlanır."),
        familyOf(c) === "studio" ? c.w("Studio projects of the regular types (a store, a clinic…) follow the regular apps' switches.", "مشاريع Studio من الأنواع العادية (متجر، عيادة…) تتبع إعدادات التطبيقات العادية.", "Normal türlerdeki Studio projeleri (mağaza, klinik…) normal uygulamaların anahtarlarını izler.") : null,
      ].filter(Boolean).join(" "),
      facts: [{ label: c.w("What each plan offers", "ما تقدمه كل باقة", "Her planın sunduğu"), value: c.w("Plans", "الباقات", "Planlar"), to: { collection: "plans" } }],
    },
  ],
  form: async (c) => {
    const [setting, plans] = await Promise.all([getSwitches(c.store, { fresh: true }), getPlans(c.store)]);
    const family = familyOf(c);
    const groups = switchGroups()
      .map((g) => ({ kind: g.kind, items: g.items.filter((i) => isStudioSwitch(i.key) === (family === "studio")) }))
      .filter((g) => g.items.length);
    return {
      fields: groups.flatMap((g) => {
        const options = g.items.map((i) => {
          const off = PLANS.filter((plan) => setting?.offByPlan[plan]?.includes(i.key)).map((plan) => plans[plan].name);
          const label = nameOf(c, i.key, i.label);
          return { value: i.key, label: off.length ? `${label} (${c.w(`Off on ${off.join(", ")}`, `متوقف في ${off.join("، ")}`, `Kapalı: ${off.join(", ")}`)})` : label };
        });
        return section(c.w(...GROUPS[g.kind]), [field.checks(`switches_${g.kind}`, c.w(...GROUPS[g.kind]), options, { hint: c.w(...TEXT[family][g.kind]) })]);
      }),
      values: Object.fromEntries(groups.flatMap((g) => g.items.map((i) => [i.key, on(isOn(setting, i.key))]))),
    };
  },
  save: {
    action: saves(saveSwitchesAction),
    // The page's boxes are all named `on`, with the switch as their value.
    data: (c, sent, _id, data) => {
      data.set("family", familyOf(c));
      for (const [key, value] of Object.entries(sent.values)) if (value === "on") data.append("on", key);
    },
  },
};

export const switchSays: Says[] = [
  ["Switches saved. The dashboard follows them now.", "تم الحفظ، وتتبعه لوحة التحكم الآن.", "Anahtarlar kaydedildi. Panel artık bunlara uyuyor."],
  ["Nothing changed.", "لم يتغير شيء.", "Hiçbir şey değişmedi."],
];
