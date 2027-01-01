import { DEFAULT_ACCOUNT_LIMIT } from "../../../publishing/accounts";
import { PLAY_CHECK_TEXT } from "../../../publishing/play-auto";
import type { Words } from "../build";
import type { Says } from "../types";

/** 326 The words of Admin › Publishing and Settings › Publishing accounts on the phone, and what their actions answer. */

export const STORE: Words = {
  android: ["Google Play", "Google Play", "Google Play"],
  ios: ["App Store", "App Store", "App Store"],
  galaxy: ["Samsung Galaxy Store", "Samsung Galaxy Store", "Samsung Galaxy Store"],
  huawei: ["Huawei AppGallery", "Huawei AppGallery", "Huawei AppGallery"],
  xiaomi: ["Xiaomi GetApps", "Xiaomi GetApps", "Xiaomi GetApps"],
};
export const TRACK: Words = {
  waiting_client: ["Waiting for the client", "في انتظار العميل", "Müşteri bekleniyor"],
  accounts_ready: ["Accounts ready", "الحسابات جاهزة", "Hesaplar hazır"],
  submitted: ["Submitted", "أُرسل للمراجعة", "Gönderildi"],
  in_review: ["In review", "قيد المراجعة", "İncelemede"],
  live: ["Live", "منشور", "Yayında"],
  rejected: ["Rejected", "مرفوض", "Reddedildi"],
};
export const MODE: Words = {
  managed: ["Asked us to publish the app", "طلب منا نشر التطبيق", "Uygulamayı bizim yayınlamamızı istedi"],
  self: ["Will publish the app themselves", "سينشر التطبيق بنفسه", "Uygulamayı kendisi yayınlayacak"],
};
/** The client's steps (lib/publishing/steps.ts), as the team reads them. */
export const STEP: Words = {
  play_account: ["Create your Google Play developer account", "إنشاء حساب مطوّر في Google Play", "Google Play geliştirici hesabı oluşturma"],
  play_invite: ["Invite our team to Google Play Console", "دعوة فريقنا إلى Google Play Console", "Ekibimizi Google Play Console'a davet etme"],
  apple_account: ["Join the Apple Developer Program", "الاشتراك في Apple Developer Program", "Apple Developer Program'a katılma"],
  apple_invite: ["Invite our team to App Store Connect", "دعوة فريقنا إلى App Store Connect", "Ekibimizi App Store Connect'e davet etme"],
  firebase: ["Create a Firebase project and add our team", "إنشاء مشروع Firebase وإضافة فريقنا", "Firebase projesi oluşturup ekibimizi ekleme"],
  firebase_yallapp: ["Firebase: Yallapp's, set up by the platform", "Firebase: من Yallapp وتُعدّه المنصة", "Firebase: Yallapp'ın, platform kurar"],
  firebase_team: ["Firebase project: we create it", "مشروع Firebase: ننشئه نحن", "Firebase projesi: biz oluştururuz"],
};
/** What the listing still misses (`listingMissing`). */
export const LISTING: Words = {
  "App name on the stores": ["App name on the stores", "اسم التطبيق في المتاجر", "Mağazalardaki uygulama adı"],
  "Short description": ["Short description", "الوصف القصير", "Kısa açıklama"],
  "Full description": ["Full description", "الوصف الكامل", "Tam açıklama"],
  "Support email": ["Support email", "بريد الدعم", "Destek e-postası"],
  "Privacy policy URL": ["Privacy policy URL", "رابط سياسة الخصوصية", "Gizlilik politikası adresi"],
  "Google Play category": ["Google Play category", "فئة Google Play", "Google Play kategorisi"],
  "App Store category": ["App Store category", "فئة App Store", "App Store kategorisi"],
  "Content rating notes": ["Content rating notes", "ملاحظات التصنيف العمري", "İçerik derecelendirme notları"],
};
/** 138 What the app's publishing account does by hand, once per app. */
export const ACCOUNT_STEP: Words = {
  play_first_release: [
    "Send the app's first Google Play release by hand in Play Console (Google wants the first one by hand).",
    "أرسل أول إصدار للتطبيق إلى Google Play يدويًا من Play Console (تطلب Google أن يكون الأول يدويًا).",
    "Uygulamanın Google Play'deki ilk sürümünü Play Console'dan elle gönderin (Google ilkini elle ister).",
  ],
  play_key: [
    "Connect Google Play with a key made for this app only (its steps are below): every update after the first then goes out by itself. Until then, upload each one by hand.",
    "اربط Google Play بمفتاح مخصص لهذا التطبيق فقط (الخطوات بالأسفل): بعدها يُنشر كل تحديث تلقائيًا. وحتى ذلك الحين ارفع كل تحديث يدويًا.",
    "Google Play'i yalnızca bu uygulama için oluşturulmuş bir anahtarla bağlayın (adımlar aşağıda): ilkinden sonraki her güncelleme kendiliğinden gider. O zamana kadar her birini elle yükleyin.",
  ],
  app_privacy: [
    "Answer App Privacy in App Store Connect for the app's first iPhone version (Apple's API can't).",
    "أجب عن أسئلة App Privacy في App Store Connect لأول إصدار iPhone (لا تتيح Apple ذلك برمجيًا).",
    "Uygulamanın ilk iPhone sürümü için App Store Connect'te App Privacy'yi yanıtlayın (Apple'ın API'si bunu yapamaz).",
  ],
  apns_key: [
    "Make the iPhone notifications key (APNs .p8) once in the client's Apple team, as admin, and have it saved on the app's Notifications page (Apple has no API for it).",
    "أنشئ مفتاح إشعارات iPhone ‏(APNs .p8) مرة واحدة في فريق Apple الخاص بالعميل بصلاحية Admin، واطلب حفظه في صفحة إشعارات التطبيق (لا تتيح Apple ذلك برمجيًا).",
    "iPhone bildirim anahtarını (APNs .p8) müşterinin Apple ekibinde yönetici olarak bir kez oluşturun ve uygulamanın Bildirimler sayfasına kaydedilmesini sağlayın (Apple'ın bunun için API'si yok).",
  ],
};
/** 88.3 The common reasons a store turns an app down, with their guidelines. */
export const REASON: Words = {
  sign_in: ["App Store 2.1 · Google Play App access", "تسجيل دخول المراجعين: App Store 2.1 · Google Play App access", "İnceleyen girişi: App Store 2.1 · Google Play App access"],
  incomplete: ["App Store 2.1 · Google Play Broken functionality", "تطبيق غير مكتمل: App Store 2.1 · Google Play Broken functionality", "Eksik uygulama: App Store 2.1 · Google Play Broken functionality"],
  metadata: ["App Store 2.3 · Google Play Metadata", "بيانات الصفحة: App Store 2.3 · Google Play Metadata", "Mağaza bilgileri: App Store 2.3 · Google Play Metadata"],
  purchases: ["App Store 3.1.1 · Google Play Payments", "المشتريات: App Store 3.1.1 · Google Play Payments", "Satın almalar: App Store 3.1.1 · Google Play Payments"],
  account_deletion: ["App Store 5.1.1(v) · Google Play Account deletion", "حذف الحساب: App Store 5.1.1(v) · Google Play Account deletion", "Hesap silme: App Store 5.1.1(v) · Google Play Account deletion"],
  privacy: ["App Store 5.1.1 · Google Play Data safety", "الخصوصية: App Store 5.1.1 · Google Play Data safety", "Gizlilik: App Store 5.1.1 · Google Play Data safety"],
  minimum: ["App Store 4.2 · Google Play Minimum functionality", "وظائف قليلة: App Store 4.2 · Google Play Minimum functionality", "Yetersiz işlev: App Store 4.2 · Google Play Minimum functionality"],
  content_rating: ["Google Play Content rating", "التصنيف العمري في Google Play", "Google Play içerik derecelendirmesi"],
  binary: ["App Store: invalid binary", "App Store: ملف غير صالح", "App Store: geçersiz dosya"],
  other: ["Another reason", "سبب آخر", "Başka bir neden"],
};
export const KEY_STEPS = (app: string): readonly [string, string, string] => [
  [
    "1. Google Cloud console: a new project for this client only. In APIs & Services › Library, enable Google Play Android Developer API.",
    "2. IAM & Admin › Service accounts › Create service account. It needs no roles.",
    "3. Open it, then Keys › Add key › Create new key › JSON: a .json file downloads.",
    `4. The client's Play Console: Users and permissions › Invite new users, with the service account's email. App permissions: ${app || "this app"} only, with Release to production, exclude devices, and use Play App Signing; Release apps to testing tracks; Manage store presence.`,
    "5. Upload the .json file here, then delete it from your device.",
  ].join("\n"),
  [
    "1. Google Cloud console: مشروع جديد لهذا العميل فقط. من APIs & Services › Library فعّل Google Play Android Developer API.",
    "2. من IAM & Admin › Service accounts اختر Create service account. لا يحتاج إلى أي أدوار.",
    "3. افتحه ثم Keys › Add key › Create new key › JSON: يُنزَّل ملف ‎.json.",
    `4. في Play Console الخاص بالعميل: Users and permissions › Invite new users ببريد service account. صلاحيات التطبيق: ${app || "هذا التطبيق"} فقط، مع Release to production, exclude devices, and use Play App Signing وRelease apps to testing tracks وManage store presence.`,
    "5. ارفع ملف ‎.json هنا ثم احذفه من جهازك.",
  ].join("\n"),
  [
    "1. Google Cloud console: yalnızca bu müşteri için yeni bir proje. APIs & Services › Library'de Google Play Android Developer API'yi açın.",
    "2. IAM & Admin › Service accounts › Create service account. Rol gerekmez.",
    "3. Açın, sonra Keys › Add key › Create new key › JSON: bir .json dosyası iner.",
    `4. Müşterinin Play Console'u: Users and permissions › Invite new users, service account'ın e-postasıyla. Uygulama izinleri: yalnızca ${app || "bu uygulama"}; Release to production, exclude devices, and use Play App Signing; Release apps to testing tracks; Manage store presence.`,
    "5. .json dosyasını buraya yükleyin, sonra cihazınızdan silin.",
  ].join("\n"),
];

const SAMPLES = "This app still has {} sample entries. The client removes them, or edits them to make them theirs, before it goes to the stores.";

/** "Google Play is now “Live”…": each status in the person's words. */
const moved: Says[] = Object.values(TRACK).map(([en, ar, tr]) => [`{} is now “${en}”. The client has been emailed.`, `الحالة الآن في {}: «${ar}». وصل العميل بريد بذلك.`, `{} artık “${tr}”. Müşteriye e-posta gönderildi.`]);

export const publishingSays: Says[] = [
  ...moved,
  ["Nothing changed.", "لم يتغيّر شيء.", "Hiçbir şey değişmedi."],
  ["This app's publishing request isn't open any more.", "طلب نشر هذا التطبيق لم يعد مفتوحًا.", "Bu uygulamanın yayınlama isteği artık açık değil."],
  ["This app's publishing request couldn't be found.", "لم نجد طلب نشر هذا التطبيق.", "Bu uygulamanın yayınlama isteği bulunamadı."],
  ["The client no longer wants the app on {}.", "لم يعد العميل يريد التطبيق على {}.", "Müşteri uygulamayı artık {} üzerinde istemiyor."],
  [SAMPLES, "ما زال في هذا التطبيق بيانات تجريبية ({}). يحذفها العميل أو يعدّلها لتصبح بياناته قبل إرسال التطبيق إلى المتاجر.", "Bu uygulamada hâlâ {} örnek kayıt var. Mağazalara gitmeden önce müşteri bunları siler ya da kendi bilgileriyle değiştirir."],
  ["Choose a status.", "اختر الحالة.", "Bir durum seçin."],
  ["Choose a reason from the list.", "اختر سببًا من القائمة.", "Listeden bir neden seçin."],
  ["Say why it was rejected and what happens next: the client reads this.", "اكتب سبب الرفض وما سيحدث بعده: يقرؤه العميل.", "Neden reddedildiğini ve sırada ne olduğunu yazın: bunu müşteri okur."],
  ["Keep the note under 2,000 characters.", "اجعل الملاحظة أقل من 2,000 حرف.", "Notu 2.000 karakterin altında tutun."],
  ["Paste the full link to the app's store page.", "الصق الرابط الكامل لصفحة التطبيق في المتجر.", "Uygulamanın mağaza sayfasının tam bağlantısını yapıştırın."],
  ["Add the link to the app's store page.", "أضف رابط صفحة التطبيق في المتجر.", "Uygulamanın mağaza sayfasının bağlantısını ekleyin."],
  ["A Google Play link starts with https://play.google.com/.", "يبدأ رابط Google Play بـ https://play.google.com/.", "Google Play bağlantısı https://play.google.com/ ile başlar."],
  ["An App Store link starts with https://apps.apple.com/.", "يبدأ رابط App Store بـ https://apps.apple.com/.", "App Store bağlantısı https://apps.apple.com/ ile başlar."],
  ["A Galaxy Store link starts with https://galaxystore.samsung.com/.", "يبدأ رابط Galaxy Store بـ https://galaxystore.samsung.com/.", "Galaxy Store bağlantısı https://galaxystore.samsung.com/ ile başlar."],
  ["An AppGallery link starts with https://appgallery.huawei.com/.", "يبدأ رابط AppGallery بـ https://appgallery.huawei.com/.", "AppGallery bağlantısı https://appgallery.huawei.com/ ile başlar."],
  ["A Xiaomi GetApps link starts with https://global.app.mi.com/ or https://app.mi.com/.", "يبدأ رابط Xiaomi GetApps بـ https://global.app.mi.com/ أو https://app.mi.com/.", "Xiaomi GetApps bağlantısı https://global.app.mi.com/ ya da https://app.mi.com/ ile başlar."],
  ["Keep the notes under 5,000 characters.", "اجعل الملاحظات أقل من 5,000 حرف.", "Notları 5.000 karakterin altında tutun."],
  ["Notes saved.", "حُفظت الملاحظات.", "Notlar kaydedildi."],
  // The Google Play key.
  [PLAY_CHECK_TEXT.ok, "تم الربط. كل إصدار جديد يُرسل الآن إلى Google Play تلقائيًا.", "Bağlandı. Her yeni sürüm artık Google Play'e kendiliğinden gider."],
  [PLAY_CHECK_TEXT.key_refused, "لم تقبل Google هذا المفتاح. أنشئ مفتاح JSON جديدًا لـ service account (الخطوة 3) وارفعه.", "Google bu anahtarı kabul etmedi. Service account için yeni bir JSON anahtarı oluşturup (3. adım) yükleyin."],
  [PLAY_CHECK_TEXT.api_off, "حُفظ المفتاح، لكن Google Play Android Developer API متوقف في مشروع Google Cloud الخاص به. فعّله (الخطوة 1)، وانتظر بضع دقائق، ثم افحص مرة أخرى.", "Anahtar kaydedildi, ancak Google Cloud projesinde Google Play Android Developer API kapalı. Açın (1. adım), birkaç dakika bekleyin, sonra yeniden kontrol edin."],
  [PLAY_CHECK_TEXT.no_access, "حُفظ المفتاح، لكن service account لا يملك صلاحية على هذا التطبيق بعد. ادعُ بريده في Play Console بالصلاحيات الثلاث (الخطوة 4) ثم افحص مرة أخرى. قد تحتاج Google إلى بعض الوقت.", "Anahtar kaydedildi, ancak service account'ın bu uygulamaya henüz erişimi yok. E-postasını üç izinle Play Console'a davet edin (4. adım), sonra yeniden kontrol edin. Google'ın uygulaması zaman alabilir."],
  [PLAY_CHECK_TEXT.not_found, "حُفظ المفتاح، لكن Google Play لا يعرف هذا التطبيق بعد: يجب إرسال أول إصدار يدويًا من Play Console. بعدها افحص مرة أخرى.", "Anahtar kaydedildi, ancak Google Play bu uygulamayı henüz tanımıyor: ilk sürümü Play Console'dan elle gönderilmeli. Sonra yeniden kontrol edin."],
  [PLAY_CHECK_TEXT.unreachable, "حُفظ المفتاح. تعذّر الوصول إلى Google Play الآن لفحصه: افحص مرة أخرى بعد دقائق.", "Anahtar kaydedildi. Kontrol etmek için Google Play'e şu anda ulaşılamadı: birkaç dakika sonra yeniden kontrol edin."],
  ["Removed. New builds no longer go to Google Play by themselves.", "أُزيل المفتاح. لن تُرسل الإصدارات الجديدة إلى Google Play تلقائيًا.", "Kaldırıldı. Yeni sürümler artık Google Play'e kendiliğinden gitmez."],
  ["Upload the .json key first.", "ارفع ملف المفتاح (.json) أولًا.", "Önce .json anahtarını yükleyin."],
  ["This file can't be used.", "لا يمكن استخدام هذا الملف.", "Bu dosya kullanılamaz."],
  ["This file is too large for a service account key.", "هذا الملف أكبر من أن يكون مفتاح service account.", "Bu dosya bir service account anahtarı için çok büyük."],
  ["This isn't a Google Cloud service account key (JSON).", "هذا ليس مفتاح service account من Google Cloud ‏(JSON).", "Bu bir Google Cloud service account anahtarı (JSON) değil."],
  ["This file isn't valid JSON.", "هذا الملف ليس JSON صالحًا.", "Bu dosya geçerli bir JSON değil."],
  ["This version isn't waiting any more. Open the page again.", "لم يعد هذا الإصدار في الانتظار. افتح الصفحة من جديد.", "Bu sürüm artık beklemiyor. Sayfayı yeniden açın."],
  ["Version {} is marked as sent.", "عُلّم الإصدار {} بأنه أُرسل.", "Sürüm {} gönderildi olarak işaretlendi."],
  // Publishing accounts.
  ["Enter an email address.", "اكتب بريدًا إلكترونيًا.", "Bir e-posta adresi yazın."],
  ["Enter a whole number of apps, up to {}.", "اكتب عدد التطبيقات رقمًا صحيحًا، حتى {}.", "Uygulama sayısını tam sayı olarak yazın, en fazla {}."],
  ["This account is in the list already.", "هذا الحساب موجود في القائمة.", "Bu hesap zaten listede."],
  ["This account isn't in the list any more. Reload the page.", "لم يعد هذا الحساب في القائمة. حدّث الصفحة.", "Bu hesap artık listede değil. Sayfayı yenileyin."],
  ["{} added. New apps go to the account with the fewest apps.", "أُضيف {}. تذهب التطبيقات الجديدة إلى الحساب الأقل تطبيقات.", "{} eklendi. Yeni uygulamalar en az uygulaması olan hesaba gider."],
  ["{} has {} app: move them to another account in Publishing first, or deactivate it so it takes no new ones.", "على {} تطبيقات ({}): انقلها إلى حساب آخر أولًا، أو أوقف استقباله لتطبيقات جديدة.", "{} hesabında {} uygulama var: önce başka bir hesaba taşıyın ya da yeni uygulama almaması için kapatın."],
  ["{} has {} apps: move them to another account in Publishing first, or deactivate it so it takes no new ones.", "على {} تطبيقات ({}): انقلها إلى حساب آخر أولًا، أو أوقف استقباله لتطبيقات جديدة.", "{} hesabında {} uygulama var: önce başka bir hesaba taşıyın ya da yeni uygulama almaması için kapatın."],
  ["{} removed.", "أُزيل {}.", "{} kaldırıldı."],
  ["This app isn't here any more.", "لم يعد هذا التطبيق موجودًا.", "Bu uygulama artık burada değil."],
  ["Choose an account from the list.", "اختر حسابًا من القائمة.", "Listeden bir hesap seçin."],
  ["It's on this account already.", "التطبيق على هذا الحساب بالفعل.", "Zaten bu hesapta."],
  ["Moved to {}. The client's Publishing page shows it now; they invite it to their store accounts.", "نُقل إلى {}. تعرضه الآن صفحة النشر عند العميل، ويدعوه إلى حساباته في المتاجر.", "{} hesabına taşındı. Müşterinin Yayınlama sayfası artık bunu gösterir; onu mağaza hesaplarına davet eder."],
];
export const LIMIT = String(DEFAULT_ACCOUNT_LIMIT);
