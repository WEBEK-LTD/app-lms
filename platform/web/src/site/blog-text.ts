import type { Lang } from "@/i18n/config";

/** 322 The words around the blog's articles, in every language. */
export interface BlogWords {
  nav: string;
  metaTitle: string;
  metaDescription: string;
  title: string;
  intro: string;
  read: string;
  /** "{minutes}" and "{date}". */
  minutes: string;
  published: string;
  updated: string;
  by: string;
  contents: string;
  faq: string;
  related: string;
  more: string;
  /** Over the articles about a page, at that page's end. */
  about: string;
  ctaTitle: string;
  ctaText: string;
  start: string;
  prices: string;
}

export const BLOG_WORDS: Record<Lang, BlogWords> = {
  en: {
    nav: "Blog",
    metaTitle: "Mobile app guides for shops and schools",
    metaDescription: "Plain answers about getting your own mobile app: turning a WordPress or WooCommerce site into an app, what an app costs, and how to publish it on the stores.",
    title: "How to get a mobile app for your business",
    intro: "Plain answers to what people ask before they make an app: how a website becomes an app, what it costs, what you need and how it reaches Google Play and the App Store.",
    read: "Read the article",
    minutes: "{minutes} min read",
    published: "Published {date}",
    updated: "Updated {date}",
    by: "The Yallapp team",
    contents: "On this page",
    faq: "Questions people ask",
    related: "See it on Yallapp",
    more: "More articles",
    about: "Articles about it",
    ctaTitle: "See your own app before you pay",
    ctaText: "Create an account, choose your kind of app and look at it with your name, colours and content. You choose a plan when you want it built.",
    start: "Create your app",
    prices: "See the prices",
  },
  ar: {
    nav: "المدونة",
    metaTitle: "المدونة: كيف تنشئ تطبيقًا لنشاطك",
    metaDescription: "إجابات واضحة قبل أن تنشئ تطبيقك: كيف تحوّل موقع WordPress أو متجر WooCommerce إلى تطبيق، وكم يكلّف إنشاء التطبيق، وكيف تنشره على Google Play وApp Store.",
    title: "كيف تحصل على تطبيق جوال لنشاطك التجاري",
    intro: "إجابات واضحة عمّا يسأل عنه الناس قبل إنشاء تطبيق: كيف يتحوّل الموقع إلى تطبيق، وكم يكلّف، وماذا تحتاج، وكيف يصل إلى Google Play وApp Store.",
    read: "اقرأ المقال",
    minutes: "{minutes} دقائق قراءة",
    published: "نُشر في {date}",
    updated: "حُدّث في {date}",
    by: "فريق Yallapp",
    contents: "في هذه الصفحة",
    faq: "أسئلة يطرحها الناس",
    related: "شاهده على Yallapp",
    more: "مقالات أخرى",
    about: "مقالات عن هذا الموضوع",
    ctaTitle: "شاهد تطبيقك قبل أن تدفع",
    ctaText: "أنشئ حسابًا، واختر نوع تطبيقك، وشاهده باسمك وألوانك ومحتواك. وتختار الباقة عندما تريد بناءه.",
    start: "أنشئ تطبيقك",
    prices: "اطّلع على الأسعار",
  },
  tr: {
    nav: "Blog",
    metaTitle: "Mobil uygulama rehberleri: mağaza ve okul",
    metaDescription: "Uygulama yaptırmadan önce sorulanlara açık yanıtlar: WordPress veya WooCommerce siteniz nasıl uygulamaya dönüşür, maliyeti nedir, mağazalarda nasıl yayınlanır.",
    title: "İşletmeniz için mobil uygulama nasıl yapılır",
    intro: "Uygulama yaptırmadan önce sorulanlara açık yanıtlar: bir web sitesi nasıl uygulamaya dönüşür, maliyeti nedir, neler gerekir ve Google Play ile App Store'da nasıl yayınlanır.",
    read: "Yazıyı okuyun",
    minutes: "{minutes} dk okuma",
    published: "Yayın tarihi: {date}",
    updated: "Güncelleme: {date}",
    by: "Yallapp ekibi",
    contents: "Bu sayfada",
    faq: "Sık sorulanlar",
    related: "Yallapp'te görün",
    more: "Diğer yazılar",
    about: "Bu konudaki yazılar",
    ctaTitle: "Ödemeden önce uygulamanızı görün",
    ctaText: "Hesap açın, uygulama türünüzü seçin ve uygulamanızı kendi adınız, renkleriniz ve içeriğinizle görün. Paketi, uygulamanızı hazırlatmak istediğinizde seçersiniz.",
    start: "Uygulamanızı oluşturun",
    prices: "Fiyatları görün",
  },
};
