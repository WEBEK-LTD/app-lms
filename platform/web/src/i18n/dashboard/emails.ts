import type { Strings } from "../types";

/**
 * 56 The lines that go into an email's {{placeholders}} (lib/email): written
 * in the client's language when the email is (lib/email/templates-lang.ts).
 */
export const en = {
  paidCoupon: "Paid with a coupon: no card payment.",
  paid: "Paid: {amount} by card through {provider}.",
  paidAbout: "Paid: {amount} (about {shown}) by card through {provider}.",
  paidBank: "Paid: {amount} by bank transfer to Yallapp.",
  receipt: "Receipt: {url}",
  // 320 In the email a free trial starts with.
  trialHold: "During the free trial you have the app as an Android APK file. Publishing to the stores, the other files and the licence codes in the plan open with the first payment. You can start the plan now on the same page.",
  licenseKey: "License key: {key}",
  note: "Note: {note}",
  yourApp: "Your app: {url}",
  shipping: "Shipping: {amount}",
  // 91.1
  coupon: "Coupon {code}: -{amount}",
  points: "Loyalty points ({points}): -{amount}",
  offer: "{offer}: -{amount}",
  includes: "Includes",
  deliveryFee: "Delivery fee: {amount}",
  withAddress: "{line}: {address}",
  phone: "Phone",
  email: "Email",
  emailLine: "Email: {email}",
  intake: "See the intake answers on your dashboard.",
  approval: "It waits for your approval.",
  phoneNotGiven: "Not given (signed in by email)",
  yourAppName: "your app",
  // 99.4 A form's answers
  formSubject: "{app}: new answers to {form}",
  formIntro: "Someone sent the form \"{form}\" in {app}:",
  formFrom: "Sent by {name}{email}.",
  formAnonymous: "Sent by someone who wasn't signed in. Reply to the email address in the answers, if there is one.",
  unlimited: "unlimited",
} as const;

type Messages = Strings<typeof en>;

export const ar: Messages = {
  paidCoupon: "دُفع بقسيمة: لا دفع بالبطاقة.",
  paid: "المدفوع: {amount} بالبطاقة عبر {provider}.",
  paidAbout: "المدفوع: {amount} (نحو {shown}) بالبطاقة عبر {provider}.",
  paidBank: "المدفوع: {amount} بتحويل بنكي إلى Yallapp.",
  receipt: "الإيصال: {url}",
  trialHold: "خلال الفترة التجريبية يتوفر تطبيقك كملف APK لأجهزة Android. أما النشر في المتاجر وبقية الملفات وأكواد الترخيص المشمولة في الباقة فتُفتح مع أول دفعة. ويمكنك بدء الباقة الآن من الصفحة نفسها.",
  licenseKey: "مفتاح الترخيص: {key}",
  note: "ملاحظة: {note}",
  yourApp: "تطبيقك: {url}",
  shipping: "الشحن: {amount}",
  coupon: "القسيمة {code}: -{amount}",
  points: "نقاط الولاء ({points}): -{amount}",
  offer: "{offer}: -{amount}",
  includes: "يشمل",
  deliveryFee: "رسوم التوصيل: {amount}",
  withAddress: "{line}: {address}",
  phone: "الهاتف",
  email: "البريد الإلكتروني",
  emailLine: "البريد الإلكتروني: {email}",
  intake: "اطّلع على إجابات الاستمارة في لوحة التحكم.",
  approval: "ينتظر موافقتك.",
  phoneNotGiven: "غير متوفر (سجّل الدخول بالبريد الإلكتروني)",
  yourAppName: "تطبيقك",
  // 99.4 A form's answers
  formSubject: "{app}: إجابات جديدة على {form}",
  formIntro: "أرسل أحدهم النموذج \"{form}\" في {app}:",
  formFrom: "أرسلها {name}{email}.",
  formAnonymous: "أرسلها شخص لم يسجّل الدخول. ردّ على البريد الإلكتروني الموجود في الإجابات إن وُجد.",
  unlimited: "غير محدودة",
};

export const tr: Messages = {
  paidCoupon: "Kuponla ödendi: kartla ödeme yok.",
  paid: "Ödenen: {amount}, {provider} üzerinden kartla.",
  paidAbout: "Ödenen: {amount} (yaklaşık {shown}), {provider} üzerinden kartla.",
  paidBank: "Ödenen: {amount}, Yallapp hesabına banka havalesiyle.",
  receipt: "Makbuz: {url}",
  trialHold: "Ücretsiz deneme sırasında uygulamanızı Android APK dosyası olarak alırsınız. Mağazalarda yayınlama, diğer dosyalar ve pakete dahil lisans kodları ilk ödemeyle açılır. Aynı sayfadan paketi hemen başlatabilirsiniz.",
  licenseKey: "Lisans anahtarı: {key}",
  note: "Not: {note}",
  yourApp: "Uygulamanız: {url}",
  shipping: "Kargo: {amount}",
  coupon: "Kupon {code}: -{amount}",
  points: "Sadakat puanları ({points}): -{amount}",
  offer: "{offer}: -{amount}",
  includes: "Dahil",
  deliveryFee: "Teslimat ücreti: {amount}",
  withAddress: "{line}: {address}",
  phone: "Telefon",
  email: "E-posta",
  emailLine: "E-posta: {email}",
  intake: "Form yanıtlarını panelinizde görün.",
  approval: "Onayınızı bekliyor.",
  phoneNotGiven: "Verilmedi (e-postayla giriş yaptı)",
  yourAppName: "uygulamanız",
  // 99.4 A form's answers
  formSubject: "{app}: {form} için yeni yanıtlar",
  formIntro: "Biri {app} içinde \"{form}\" formunu gönderdi:",
  formFrom: "Gönderen: {name}{email}.",
  formAnonymous: "Giriş yapmamış biri gönderdi. Yanıtlarda bir e-posta adresi varsa ona yanıt verin.",
  unlimited: "sınırsız",
};
