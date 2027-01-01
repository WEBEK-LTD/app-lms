import { firebaseSummary } from "@/app/admin/settings/firebase/summary";
import { OTHER_SETTINGS, SETTINGS_GROUPS, SETTINGS_PAGES, type SettingsPageHref } from "@/app/admin/settings/pages";
import { settingsSummary } from "@/app/admin/settings/summary";
import { smtpConfig } from "../../../env";
import { platformSettings } from "../../../settings/platform";
import { status, word, type Words } from "../build";
import type { AdminArea, AdminCollection } from "../types";
import { settingsAppDefaults, settingsCourier, settingsFonts, settingsMaps, settingsStorePlatforms } from "./settings-apps";
import { cardSays, settingsCards, settingsCardWork } from "./settings-cards";
import { aboutSettings, now } from "./settings-kit";
import { settingsAds, settingsContact, settingsEmail, settingsSignInCodes, smtpMissing } from "./settings-messages";
import { settingsPaymentAccounts, settingsPayments } from "./settings-payments";
import { SETTINGS_SAYS } from "./settings-says";
import { settingsCurrencies, settingsFirebase, settingsInvoices, settingsServer } from "./settings-system";

/** 326 Settings: each page is a collection of its own; the first one lists them all with what is set now. */

const GROUPS: Words = { Money: ["Money", "الأموال", "Para"], Messages: ["Messages", "الرسائل", "Mesajlar"], Apps: ["Apps", "التطبيقات", "Uygulamalar"], System: ["System", "النظام", "Sistem"] };

type Three = readonly [english: string, arabic: string, turkish: string];
/** Each page's words: its name and what it is for. */
const PAGES: Record<SettingsPageHref, { name: Three; about: Three }> = {
  "/admin/settings/payments": { name: ["Payments", "المدفوعات", "Ödemeler"], about: ["The gateway for Yallapp's plans and its iyzico, Kashier and Fawaterk accounts.", "بوابة دفع باقات Yallapp وحساباته لدى iyzico وKashier وFawaterk.", "Yallapp planlarının ödeme geçidi ve iyzico, Kashier ve Fawaterk hesapları."] },
  "/admin/settings/email": { name: ["Email", "البريد", "E-posta"], about: ["The SMTP server every email goes out through.", "خادم SMTP الذي تُرسل عبره كل الرسائل.", "Her e-postanın çıktığı SMTP sunucusu."] },
  "/admin/settings/sign-in-codes": { name: ["Sign-in codes", "رموز تسجيل الدخول", "Giriş kodları"], about: ["How apps on the hosted API send their 6-digit codes (waabek, WhatsApp or a webhook).", "كيف ترسل التطبيقات التي تعمل على Yallapp رموزها المكوّنة من 6 أرقام (waabek أو WhatsApp أو webhook).", "Barındırılan API'deki uygulamaların 6 haneli kodlarını nasıl gönderdiği (waabek, WhatsApp veya webhook)."] },
  "/admin/settings/contact": { name: ["Contact & publishing", "التواصل والنشر", "İletişim ve yayınlama"], about: ["How clients reach Yallapp, and the publishing team's email.", "كيف يتواصل العملاء مع Yallapp، وبريد فريق النشر.", "Müşterilerin Yallapp'e nasıl ulaştığı ve yayın ekibinin e-postası."] },
  "/admin/settings/ads": { name: ["Ads & pixels", "الإعلانات والبكسل", "Reklamlar ve pikseller"], about: ["The Meta, Google and TikTok pixels on the website, behind its cookie banner.", "وحدات بكسل Meta وGoogle وTikTok في الموقع، بعد موافقة الزائر على ملفات تعريف الارتباط.", "Web sitesindeki Meta, Google ve TikTok pikselleri, çerez bildiriminin arkasında."] },
  "/admin/settings/cards": { name: ["Business cards", "البطاقات التعريفية", "Kartvizitler"], about: ["What the NFC cards open: yallapp.com.tr/card and each person's or company's card.", "ما تفتحه بطاقات NFC: ‏yallapp.com.tr/card وبطاقة كل شخص أو شركة.", "NFC kartların açtığı sayfalar: yallapp.com.tr/card ve her kişinin veya şirketin kartı."] },
  "/admin/settings/publishing-accounts": { name: ["Publishing accounts", "حسابات النشر", "Yayınlama hesapları"], about: ["The accounts clients invite as admin to Google Play and App Store Connect, each app on one, with each account's limit.", "الحسابات التي يدعوها العملاء كمسؤول إلى Google Play وApp Store Connect، كل تطبيق على حساب واحد، مع حد كل حساب.", "Müşterilerin Google Play ve App Store Connect'e yönetici olarak davet ettiği hesaplar; her uygulama birinde, her hesabın sınırıyla."] },
  "/admin/settings/invoices": { name: ["Invoices", "الفواتير", "Faturalar"], about: ["The company lines on Yallapp's receipts and invoices.", "أسطر الشركة في إيصالات Yallapp وفواتيره.", "Yallapp makbuz ve faturalarındaki şirket satırları."] },
  "/admin/settings/store-platforms": { name: ["Store platforms", "منصات المتاجر", "Mağaza platformları"], about: ["The Salla and Zid partner apps stores connect through.", "تطبيقات الشركاء في سلة وزد التي تُربط المتاجر من خلالها.", "Mağazaların bağlandığı Salla ve Zid iş ortağı uygulamaları."] },
  "/admin/settings/app-defaults": { name: ["New apps", "التطبيقات الجديدة", "Yeni uygulamalar"], about: ["The look and languages a new app starts with.", "الشكل واللغات التي يبدأ بها كل تطبيق جديد.", "Yeni bir uygulamanın başladığı görünüm ve diller."] },
  "/admin/settings/maps": { name: ["Maps", "الخرائط", "Haritalar"], about: ["The map ride, delivery and food apps open on.", "الخريطة التي تفتح عليها تطبيقات الركاب والتوصيل والطعام.", "Araç çağırma, teslimat ve yemek uygulamalarının açıldığı harita."] },
  "/admin/settings/currencies": { name: ["Currencies", "العملات", "Para birimleri"], about: ["The day's exchange rates customers see prices with, Refresh now, and the team's own rates.", "أسعار الصرف اليومية التي يرى بها المشترون الأسعار، وتحديثها الآن، وأسعار الفريق.", "Müşterilerin fiyatları gördüğü günlük kurlar, Şimdi yenile ve ekibin kendi kurları."] },
  "/admin/settings/yallapp-courier": { name: ["Yallapp Courier", "Yallapp Courier", "Yallapp Courier"], about: ["The stores' review account of Yallapp Courier, and its store links once published.", "حساب مراجعة المتاجر لتطبيق Yallapp Courier، وروابطه في المتاجر بعد النشر.", "Yallapp Courier'ın mağaza inceleme hesabı ve yayınlanınca mağaza bağlantıları."] },
  "/admin/settings/firebase": { name: ["Yallapp Firebase projects", "مشاريع Firebase الخاصة بـ Yallapp", "Yallapp Firebase projeleri"], about: ["The Firebase projects Yallapp registers its clients' apps in, how full they are, and Check.", "مشاريع Firebase التي يسجّل فيها Yallapp تطبيقات عملائه، ومدى امتلائها، والفحص.", "Yallapp'in müşterilerinin uygulamalarını kaydettiği Firebase projeleri, doluluk durumları ve Kontrol."] },
  "/admin/settings/server": { name: ["Server", "الخادم", "Sunucu"], about: ["What comes from the Netlify variables, and the media server check.", "ما يأتي من متغيرات Netlify، وفحص خادم الوسائط.", "Netlify değişkenlerinden gelenler ve medya sunucusu kontrolü."] },
};

/** What is set on its own page of the admin; `to`: where the phone has it. */
const OTHERS: Record<(typeof OTHER_SETTINGS)[number]["href"], { name: Three; about: Three; to: string }> = {
  "/admin/plans": { to: "plans", name: ["Plans and prices", "الباقات والأسعار", "Planlar ve fiyatlar"], about: ["What each plan costs and includes, on the pricing page at once.", "سعر كل باقة وما تتضمنه، ويظهر فورًا في صفحة الأسعار.", "Her planın fiyatı ve içeriği, fiyat sayfasında hemen."] },
  "/admin/switches": { to: "switches", name: ["Switches", "المفاتيح", "Anahtarlar"], about: ["App types, websites and platforms, and features on or off for every client.", "تشغيل أو إيقاف أنواع التطبيقات والمواقع والمنصات والميزات لكل العملاء.", "Uygulama türleri, web siteleri, platformlar ve özellikler; tüm müşteriler için açık veya kapalı."] },
  "/admin/emails": { to: "emails", name: ["Email texts", "نصوص الرسائل", "E-posta metinleri"], about: ["What the platform sends to clients and to the team.", "ما ترسله المنصة إلى العملاء وإلى الفريق.", "Platformun müşterilere ve ekibe gönderdikleri."] },
  "/admin/seo/settings": { to: "seo-settings", name: ["SEO settings", "إعدادات الظهور في البحث", "SEO ayarları"], about: ["Search Console, the SEO bot, titles, indexing, the sitemap, robots, structured data, social sharing and verification.", "Search Console وروبوت SEO والعناوين والفهرسة وخريطة الموقع وrobots والبيانات المنظمة والمشاركة والتحقق.", "Search Console, SEO botu, başlıklar, dizine ekleme, site haritası, robots, yapılandırılmış veriler, sosyal paylaşım ve doğrulama."] },
  "/admin/live-activity": { to: "live-activity", name: ["Live activity", "النشاط المباشر", "Canlı etkinlik"], about: ["The website's live activity card and what it shows.", "بطاقة النشاط المباشر في الموقع وما تعرضه.", "Web sitesindeki canlı etkinlik kartı ve gösterdikleri."] },
  "/admin/team": { to: "team", name: ["Team and roles", "الفريق والأدوار", "Ekip ve roller"], about: ["Who can open the admin, and what they can change.", "من يستطيع فتح الإدارة، وما الذي يمكنه تغييره.", "Yönetimi kimin açabildiği ve neyi değiştirebildiği."] },
  "/admin/account": { to: "account", name: ["Your account", "حسابك", "Hesabınız"], about: ["Your two-step sign-in, and signing out of all devices.", "تسجيل الدخول بخطوتين، وتسجيل الخروج من جميع الأجهزة.", "İki adımlı girişiniz ve tüm cihazlardan çıkış."] },
};

const index: AdminCollection = {
  id: "settings",
  icon: "settings",
  group: "settings",
  permission: "view",
  page: true,
  modern: true,
  label: (c) => c.w("All settings", "كل الإعدادات", "Tüm ayarlar"),
  detail: async (c) => {
    const settings = await platformSettings(c.store, { fresh: true });
    const summary = settingsSummary(settings, await firebaseSummary(c.store));
    return {
      title: c.w("Settings", "الإعدادات", "Ayarlar"),
      subtitle: aboutSettings(c),
      sections: [
        ...(settings.get("smtp") || smtpConfig() ? [] : [smtpMissing(c)]),
        ...SETTINGS_GROUPS.map((group) => {
          const pages = SETTINGS_PAGES.filter((p) => p.group === group);
          const toCheck = pages.filter((p) => summary[p.href].attention).length;
          return {
            title: word(c, GROUPS, group),
            text: toCheck ? c.w(`${toCheck} to check`, `${toCheck} تحتاج إلى مراجعة`, `${toCheck} tanesi kontrol edilmeli`) : null,
            lines: pages.map(({ href }) => {
              const state = summary[href];
              const { name, about } = PAGES[href];
              return {
                title: c.w(...name),
                detail: `${c.w(...about)} ${c.w("Now:", "الآن:", "Şu anda:")} ${now(c, state.now)}`,
                status: state.attention ? status(c.w("Check", "راجع", "Kontrol edin"), "warn") : status(c.w("OK", "سليم", "Tamam"), "success"),
                to: { collection: href === "/admin/settings/publishing-accounts" ? "publishing-accounts" : `settings-${href.slice("/admin/settings/".length)}` },
              };
            }),
          };
        }),
        {
          title: c.w("On their own pages", "في صفحاتها الخاصة", "Kendi sayfalarında"),
          lines: OTHER_SETTINGS.map(({ href }) => ({ title: c.w(...OTHERS[href].name), detail: c.w(...OTHERS[href].about), to: { collection: OTHERS[href].to } })),
        },
      ],
    };
  },
};

export const settingsArea: AdminArea = {
  collections: [
    index,
    settingsPayments,
    settingsPaymentAccounts,
    settingsInvoices,
    settingsCurrencies,
    settingsEmail,
    settingsSignInCodes,
    settingsContact,
    settingsAds,
    settingsCards,
    settingsCardWork,
    settingsStorePlatforms,
    settingsAppDefaults,
    settingsFonts,
    settingsMaps,
    settingsCourier,
    settingsFirebase,
    settingsServer,
  ],
  // The ones with a `{2}` in them are only for the settings' own way of telling (settings-kit.ts).
  says: [...SETTINGS_SAYS.filter((s) => !/\{\d\}/.test(s.join(""))), ...cardSays],
  pages: {
    settings: "settings",
    "settings/payments": "settings-payments",
    "settings/invoices": "settings-invoices",
    "settings/currencies": "settings-currencies",
    "settings/email": "settings-email",
    "settings/sign-in-codes": "settings-sign-in-codes",
    "settings/contact": "settings-contact",
    "settings/ads": "settings-ads",
    "settings/cards": "settings-cards",
    "settings/store-platforms": "settings-store-platforms",
    "settings/app-defaults": "settings-app-defaults",
    "settings/maps": "settings-maps",
    "settings/yallapp-courier": "settings-yallapp-courier",
    "settings/firebase": "settings-firebase",
    "settings/server": "settings-server",
  },
};
