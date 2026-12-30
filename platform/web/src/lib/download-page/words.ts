import { CUSTOMER_LANGS } from "../i18n/customer-lang";
import { everyLang } from "../i18n/every-lang";
import { localeInfo } from "../i18n/locales";
import type { DownloadPageLang } from "../data/types";

/**
 * 262 The download page's own words (/get/<slug>), in the visitor's
 * language: what the page says around the app's texts, the "Send me the
 * link" form, the message it sends and the badge for the owner's website.
 * The app's name, headline and description are the app's own.
 */
export interface DownloadWords {
  /** The store buttons: a small line over the store's name (the stores' own badge wording). */
  appStoreLine: string;
  googlePlayLine: string;
  /** The buttons' accessible names. */
  appStoreLabel: (app: string) => string;
  googlePlayLabel: (app: string) => string;
  newTab: string;
  scanTitle: string;
  scanText: string;
  qrLabel: (app: string) => string;
  sendTitle: string;
  sendText: string;
  sendTextEmailOnly: string;
  field: string;
  fieldEmailOnly: string;
  placeholder: string;
  placeholderEmailOnly: string;
  send: string;
  sending: string;
  privacy: string;
  sent: string;
  sentText: (to: string) => string;
  sendAnother: string;
  errors: Record<"invalid" | "invalid_email" | "unavailable" | "rate_limited" | "already_sent" | "failed", string>;
  screenshots: (app: string) => string;
  screenshot: (n: number, total: number) => string;
  /** 262.7 The hero's small QR card. */
  scanHint: string;
  scanHintText: string;
  /** The screens, one by one. */
  inside: string;
  previous: string;
  next: string;
  highlights: (app: string) => string;
  getTitle: (app: string) => string;
  getText: string;
  /** The sections' small numbered labels. */
  labels: { screens: string; highlights: string; download: string };
  /** The footer's links. */
  privacyPolicy: string;
  support: string;
  deleteAccount: string;
  languages: string;
  madeWith: string;
  /** "Made with" around Yallapp's wordmark: the words before it and after it. */
  madeWithAround: [string, string];
  /** The WhatsApp message with the link, and the same without the name (a name with a long number in it). */
  message: (app: string, url: string) => string;
  messageNoName: (url: string) => string;
  /** The badge for the owner's website. */
  badgeLine: string;
  badgeAlt: (app: string) => string;
  /** The email with the link. */
  email: {
    subject: (app: string) => string;
    preheader: (app: string) => string;
    pill: string;
    title: (app: string) => string;
    intro: (app: string) => string;
    button: string;
    orCopy: string;
    why: (app: string) => string;
    footer: (app: string) => string;
  };
}

export const DOWNLOAD_WORDS: Record<DownloadPageLang, DownloadWords> = everyLang({
  en: {
    appStoreLine: "Download on the",
    googlePlayLine: "Get it on",
    appStoreLabel: (app) => `Download ${app} on the App Store`,
    googlePlayLabel: (app) => `Get ${app} on Google Play`,
    newTab: "(opens in a new tab)",
    scanTitle: "Scan to download",
    scanText: "Point your phone's camera at the code. It opens the right store for your phone.",
    qrLabel: (app) => `QR code to download ${app}`,
    sendTitle: "Send the link to your phone",
    sendText: "Enter your WhatsApp number or your email, and we'll send you the download link.",
    sendTextEmailOnly: "Enter your email, and we'll send you the download link.",
    field: "WhatsApp number or email",
    fieldEmailOnly: "Email",
    placeholder: "+90 532 123 45 67 or you@example.com",
    placeholderEmailOnly: "you@example.com",
    send: "Send me the link",
    sending: "Sending…",
    privacy: "Used once to send this link, and not kept.",
    sent: "Sent",
    sentText: (to) => `The link is on its way to ${to}. Open it on your phone.`,
    sendAnother: "Send to another number or email",
    errors: {
      invalid: "Enter a WhatsApp number with its country code, like +90 532 123 45 67, or an email address.",
      invalid_email: "Enter an email address, like you@example.com.",
      unavailable: "We can't send to WhatsApp right now. Enter your email instead.",
      rate_limited: "Too many tries. Please wait a little and try again.",
      already_sent: "We already sent the link there today. Check your messages, or scan the code.",
      failed: "The link couldn't be sent just now. Try again, or scan the code.",
    },
    screenshots: (app) => `Screenshots of ${app}`,
    screenshot: (n, total) => `Screenshot ${n} of ${total}`,
    scanHint: "Scan with your phone's camera",
    scanHintText: "It opens the right store.",
    inside: "Inside the app",
    previous: "Previous screens",
    next: "Next screens",
    highlights: (app) => `What you get with ${app}`,
    getTitle: (app) => `Get ${app}`,
    getText: "On your phone in a moment: tap your store, scan the code or have the link sent to you.",
    labels: { screens: "Screens", highlights: "Highlights", download: "Download" },
    privacyPolicy: "Privacy policy",
    support: "Support",
    deleteAccount: "Delete your account",
    languages: "Language",
    madeWith: "Made with Yallapp",
    madeWithAround: ["Made with", ""],
    message: (app, url) => `Here's the link to download ${app}:\n${url}`,
    messageNoName: (url) => `Here's the link to download the app:\n${url}`,
    badgeLine: "Get the app",
    badgeAlt: (app) => `Get the ${app} app`,
    email: {
      subject: (app) => `Your link to download ${app}`,
      preheader: (app) => `Open this email on your phone to get ${app}.`,
      pill: "Download link",
      title: (app) => `Get ${app} on your phone`,
      intro: (app) => `Open this email on your phone and tap the button. It takes you to ${app} on your phone's store.`,
      button: "Download the app",
      orCopy: "Or open this link on your phone:",
      why: (app) => `You asked for this link on ${app}'s download page. Your address was used only to send it, and isn't kept.`,
      footer: (app) => `Sent for ${app}`,
    },
  },
  ar: {
    appStoreLine: "حمّله من",
    googlePlayLine: "احصل عليه من",
    appStoreLabel: (app) => `حمّل ${app} من App Store`,
    googlePlayLabel: (app) => `احصل على ${app} من Google Play`,
    newTab: "(يُفتح في علامة تبويب جديدة)",
    scanTitle: "امسح الرمز للتنزيل",
    scanText: "وجّه كاميرا هاتفك إلى الرمز، فيفتح المتجر المناسب لهاتفك.",
    qrLabel: (app) => `رمز QR لتنزيل ${app}`,
    sendTitle: "أرسل الرابط إلى هاتفك",
    sendText: "أدخل رقمك على WhatsApp أو بريدك الإلكتروني، وسنرسل إليك رابط التنزيل.",
    sendTextEmailOnly: "أدخل بريدك الإلكتروني، وسنرسل إليك رابط التنزيل.",
    field: "رقم WhatsApp أو البريد الإلكتروني",
    fieldEmailOnly: "البريد الإلكتروني",
    placeholder: "‎+20 100 123 4567 أو you@example.com",
    placeholderEmailOnly: "you@example.com",
    send: "أرسل إليّ الرابط",
    sending: "جارٍ الإرسال…",
    privacy: "يُستخدم مرة واحدة لإرسال هذا الرابط، ولا يُحتفظ به.",
    sent: "تم الإرسال",
    sentText: (to) => `الرابط في طريقه إلى ${to}. افتحه على هاتفك.`,
    sendAnother: "أرسله إلى رقم أو بريد آخر",
    errors: {
      invalid: "أدخل رقم WhatsApp مع رمز الدولة، مثل ‎+20 100 123 4567، أو عنوان بريد إلكتروني.",
      invalid_email: "أدخل عنوان بريد إلكتروني، مثل you@example.com.",
      unavailable: "لا يمكننا الإرسال عبر WhatsApp الآن. أدخل بريدك الإلكتروني بدلًا منه.",
      rate_limited: "محاولات كثيرة. انتظر قليلًا ثم حاول مرة أخرى.",
      already_sent: "أرسلنا الرابط إلى هناك اليوم. راجع رسائلك، أو امسح الرمز.",
      failed: "تعذّر إرسال الرابط الآن. حاول مرة أخرى، أو امسح الرمز.",
    },
    screenshots: (app) => `لقطات شاشة من ${app}`,
    screenshot: (n, total) => `لقطة الشاشة ${n} من ${total}`,
    scanHint: "امسح الرمز بكاميرا هاتفك",
    scanHintText: "يفتح المتجر المناسب لهاتفك.",
    inside: "داخل التطبيق",
    previous: "الشاشات السابقة",
    next: "الشاشات التالية",
    highlights: (app) => `ما يقدّمه لك ${app}`,
    getTitle: (app) => `احصل على ${app}`,
    getText: "على هاتفك خلال لحظات: اضغط متجرك، أو امسح الرمز، أو اطلب إرسال الرابط إليك.",
    labels: { screens: "الشاشات", highlights: "المزايا", download: "التنزيل" },
    privacyPolicy: "سياسة الخصوصية",
    support: "الدعم",
    deleteAccount: "حذف حسابك",
    languages: "اللغة",
    madeWith: "صُنع باستخدام Yallapp",
    madeWithAround: ["صُنع باستخدام", ""],
    message: (app, url) => `إليك رابط تنزيل ${app}:\n${url}`,
    messageNoName: (url) => `إليك رابط تنزيل التطبيق:\n${url}`,
    badgeLine: "حمّل التطبيق",
    badgeAlt: (app) => `حمّل تطبيق ${app}`,
    email: {
      subject: (app) => `رابط تنزيل ${app}`,
      preheader: (app) => `افتح هذا البريد على هاتفك لتحصل على ${app}.`,
      pill: "رابط التنزيل",
      title: (app) => `احصل على ${app} على هاتفك`,
      intro: (app) => `افتح هذا البريد على هاتفك واضغط الزر، فينقلك إلى ${app} في متجر هاتفك.`,
      button: "نزّل التطبيق",
      orCopy: "أو افتح هذا الرابط على هاتفك:",
      why: (app) => `طلبت هذا الرابط من صفحة تنزيل ${app}. استُخدم عنوانك لإرساله فقط، ولا يُحتفظ به.`,
      footer: (app) => `أُرسل نيابةً عن ${app}`,
    },
  },
  tr: {
    appStoreLine: "Şuradan indirin",
    googlePlayLine: "Şuradan edinin",
    appStoreLabel: (app) => `${app} uygulamasını App Store'dan indirin`,
    googlePlayLabel: (app) => `${app} uygulamasını Google Play'den edinin`,
    newTab: "(yeni sekmede açılır)",
    scanTitle: "İndirmek için tarayın",
    scanText: "Telefonunuzun kamerasını koda tutun. Telefonunuza uygun mağaza açılır.",
    qrLabel: (app) => `${app} uygulamasını indirmek için QR kod`,
    sendTitle: "Bağlantıyı telefonunuza gönderin",
    sendText: "WhatsApp numaranızı veya e-postanızı girin, indirme bağlantısını size gönderelim.",
    sendTextEmailOnly: "E-postanızı girin, indirme bağlantısını size gönderelim.",
    field: "WhatsApp numarası veya e-posta",
    fieldEmailOnly: "E-posta",
    placeholder: "+90 532 123 45 67 veya siz@ornek.com",
    placeholderEmailOnly: "siz@ornek.com",
    send: "Bağlantıyı gönder",
    sending: "Gönderiliyor…",
    privacy: "Yalnızca bu bağlantıyı göndermek için bir kez kullanılır ve saklanmaz.",
    sent: "Gönderildi",
    sentText: (to) => `Bağlantı ${to} adresine gönderiliyor. Telefonunuzda açın.`,
    sendAnother: "Başka bir numaraya veya e-postaya gönderin",
    errors: {
      invalid: "Ülke koduyla bir WhatsApp numarası (+90 532 123 45 67 gibi) veya bir e-posta adresi girin.",
      invalid_email: "siz@ornek.com gibi bir e-posta adresi girin.",
      unavailable: "Şu anda WhatsApp'tan gönderemiyoruz. Bunun yerine e-postanızı girin.",
      rate_limited: "Çok fazla deneme oldu. Biraz bekleyip yeniden deneyin.",
      already_sent: "Bağlantıyı bugün oraya zaten gönderdik. Mesajlarınıza bakın veya kodu tarayın.",
      failed: "Bağlantı şu anda gönderilemedi. Yeniden deneyin veya kodu tarayın.",
    },
    screenshots: (app) => `${app} ekran görüntüleri`,
    screenshot: (n, total) => `Ekran görüntüsü ${n} / ${total}`,
    scanHint: "Telefonunuzun kamerasıyla tarayın",
    scanHintText: "Doğru mağaza açılır.",
    inside: "Uygulamanın içinden",
    previous: "Önceki ekranlar",
    next: "Sonraki ekranlar",
    highlights: (app) => `${app} size neler sunuyor`,
    getTitle: (app) => `${app} uygulamasını edinin`,
    getText: "Birkaç saniyede telefonunuzda: mağazanıza dokunun, kodu tarayın ya da bağlantıyı size gönderelim.",
    labels: { screens: "Ekranlar", highlights: "Öne çıkanlar", download: "İndirin" },
    privacyPolicy: "Gizlilik politikası",
    support: "Destek",
    deleteAccount: "Hesabınızı silin",
    languages: "Dil",
    madeWith: "Yallapp ile yapıldı",
    madeWithAround: ["", "ile yapıldı"],
    message: (app, url) => `${app} uygulamasını indirme bağlantınız:\n${url}`,
    messageNoName: (url) => `Uygulamayı indirme bağlantınız:\n${url}`,
    badgeLine: "Uygulamayı indirin",
    badgeAlt: (app) => `${app} uygulamasını indirin`,
    email: {
      subject: (app) => `${app} indirme bağlantınız`,
      preheader: (app) => `${app} uygulamasını edinmek için bu e-postayı telefonunuzda açın.`,
      pill: "İndirme bağlantısı",
      title: (app) => `${app} telefonunuzda`,
      intro: (app) => `Bu e-postayı telefonunuzda açın ve düğmeye dokunun. Sizi telefonunuzun mağazasında ${app} uygulamasına götürür.`,
      button: "Uygulamayı indirin",
      orCopy: "Ya da bu bağlantıyı telefonunuzda açın:",
      why: (app) => `Bu bağlantıyı ${app} indirme sayfasında istediniz. Adresiniz yalnızca göndermek için kullanıldı ve saklanmıyor.`,
      footer: (app) => `${app} adına gönderildi`,
    },
  },
  fr: {
    appStoreLine: "Télécharger dans l'",
    googlePlayLine: "Disponible sur",
    appStoreLabel: (app) => `Télécharger ${app} dans l'App Store`,
    googlePlayLabel: (app) => `Obtenir ${app} sur Google Play`,
    newTab: "(s'ouvre dans un nouvel onglet)",
    scanTitle: "Scannez pour télécharger",
    scanText: "Visez le code avec l'appareil photo de votre téléphone. La bonne boutique d'applications s'ouvre.",
    qrLabel: (app) => `Code QR pour télécharger ${app}`,
    sendTitle: "Envoyer le lien sur votre téléphone",
    sendText: "Saisissez votre numéro WhatsApp ou votre e-mail pour recevoir le lien de téléchargement.",
    sendTextEmailOnly: "Saisissez votre e-mail pour recevoir le lien de téléchargement.",
    field: "Numéro WhatsApp ou e-mail",
    fieldEmailOnly: "E-mail",
    placeholder: "+33 6 12 34 56 78 ou vous@example.com",
    placeholderEmailOnly: "vous@example.com",
    send: "Recevoir le lien",
    sending: "Envoi…",
    privacy: "Utilisé une seule fois pour envoyer ce lien, puis oublié.",
    sent: "Envoyé",
    sentText: (to) => `Le lien est en route vers ${to}. Ouvrez-le sur votre téléphone.`,
    sendAnother: "Envoyer à un autre numéro ou e-mail",
    errors: {
      invalid: "Saisissez un numéro WhatsApp avec l'indicatif du pays, comme +33 6 12 34 56 78, ou une adresse e-mail.",
      invalid_email: "Saisissez une adresse e-mail, comme vous@example.com.",
      unavailable: "L'envoi par WhatsApp est impossible pour le moment. Saisissez plutôt votre e-mail.",
      rate_limited: "Trop de tentatives. Patientez un peu, puis réessayez.",
      already_sent: "Le lien a déjà été envoyé à cette adresse aujourd'hui. Consultez vos messages ou scannez le code.",
      failed: "Impossible d'envoyer le lien pour le moment. Réessayez ou scannez le code.",
    },
    screenshots: (app) => `Captures d'écran de ${app}`,
    screenshot: (n, total) => `Capture d'écran ${n} sur ${total}`,
    scanHint: "Scannez avec l'appareil photo",
    scanHintText: "La bonne boutique s'ouvre.",
    inside: "Dans l'application",
    previous: "Écrans précédents",
    next: "Écrans suivants",
    highlights: (app) => `Ce que ${app} vous offre`,
    getTitle: (app) => `Obtenir ${app}`,
    getText: "Sur votre téléphone en un instant : touchez votre boutique, scannez le code ou recevez le lien.",
    labels: { screens: "Écrans", highlights: "Points forts", download: "Télécharger" },
    privacyPolicy: "Politique de confidentialité",
    support: "Assistance",
    deleteAccount: "Supprimer votre compte",
    languages: "Langue",
    madeWith: "Créé avec Yallapp",
    madeWithAround: ["Créé avec", ""],
    message: (app, url) => `Voici le lien pour télécharger ${app} :\n${url}`,
    messageNoName: (url) => `Voici le lien pour télécharger l'application :\n${url}`,
    badgeLine: "Télécharger l'appli",
    badgeAlt: (app) => `Télécharger l'application ${app}`,
    email: {
      subject: (app) => `Votre lien pour télécharger ${app}`,
      preheader: (app) => `Ouvrez cet e-mail sur votre téléphone pour obtenir ${app}.`,
      pill: "Lien de téléchargement",
      title: (app) => `${app} sur votre téléphone`,
      intro: (app) => `Ouvrez cet e-mail sur votre téléphone et touchez le bouton. Il vous mène à ${app} dans la boutique d'applications de votre téléphone.`,
      button: "Télécharger l'application",
      orCopy: "Ou ouvrez ce lien sur votre téléphone :",
      why: (app) => `Vous avez demandé ce lien sur la page de téléchargement de ${app}. Votre adresse a seulement servi à l'envoyer et n'est pas conservée.`,
      footer: (app) => `Envoyé pour ${app}`,
    },
  },
});

/** The page's languages, in the switcher's order. */
export const DOWNLOAD_LANGS: readonly DownloadPageLang[] = CUSTOMER_LANGS;

/** Each language's own name, for the switcher. */
export const DOWNLOAD_LANG_NAMES: Record<DownloadPageLang, string> = Object.fromEntries(CUSTOMER_LANGS.map((l) => [l, localeInfo(l)?.nativeName ?? l])) as Record<DownloadPageLang, string>;

/** What the "Send me the link" form shows, in its language: texts alone (`{to}` where the number or email goes), for the browser. */
export function sendFormWords(w: DownloadWords) {
  return {
    sendTitle: w.sendTitle,
    sendText: w.sendText,
    sendTextEmailOnly: w.sendTextEmailOnly,
    field: w.field,
    fieldEmailOnly: w.fieldEmailOnly,
    placeholder: w.placeholder,
    placeholderEmailOnly: w.placeholderEmailOnly,
    send: w.send,
    sending: w.sending,
    privacy: w.privacy,
    sent: w.sent,
    sentText: w.sentText("{to}"),
    sendAnother: w.sendAnother,
    errors: w.errors,
  };
}
export type SendFormWords = ReturnType<typeof sendFormWords>;
