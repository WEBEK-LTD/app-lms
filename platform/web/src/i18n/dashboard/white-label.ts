import type { DashKey } from ".";
import type { Lang } from "../config";

/**
 * 92.14 White label in the words: a client of a white-labelled agency reads
 * the agency's name where the dashboard's texts say "Yallapp"
 * (lib/agencies/words.ts puts it in). Here are the texts where that alone
 * would be wrong: the ones that stay ours, and the ones that say something an
 * agency's name would make false, in other words.
 *
 * A new text that names Yallapp needs nothing here when it stays true with
 * the agency's name in it.
 */

/** Areas that are between their reader and us, or for our own team: the agency's panel, our contracts, moving an app between accounts, the custom apps, our business cards, and the designers' side of Studio Market. */
const OUR_AREAS: ReadonlySet<string> = new Set(["agency", "cards", "contracts", "customApps", "marketMoney", "marketPage", "studioMarket", "working"]);

const OUR_TEXTS: ReadonlySet<string> = new Set<DashKey>([
  // Written for our own team, in a client's account.
  "nav.staff",
  "nav.staffApp",
  "setup.teamPartner",
  "account.known.staff",
  "security.known.staffOwn",
  "owner.known.useWebsite",
  // Who is paid, and who keeps the phones' notification codes: the law asks for the company itself.
  "license.paidTo",
  "media.paidTo",
  "setup.pushYallappPrivacy",
  // Our own website's list of customers: a white-labelled client isn't asked (components/plan-chooser.tsx).
  "license.showOnSite",
  // The plugin's setting, by its name there: "Sent by Yallapp".
  "signin.whatsappWordpress",
]);

/** Whether a text keeps our name for everyone. */
export function staysOurs(key: string): boolean {
  return OUR_TEXTS.has(key) || (OUR_AREAS.has(key.slice(0, key.indexOf("."))) && !(key in OTHER_WORDS));
}

/**
 * Texts in other words for a white-labelled agency's client, because with
 * the agency's name in them they would say what isn't so: that the agency
 * has a Firebase or a server of its own, that it takes nothing from a
 * payment, that it made our apps, that it sends offers. "Yallapp" here is
 * the agency's name too.
 */
export const OTHER_WORDS: Partial<Record<DashKey, Partial<Record<Lang, string>>>> = {
  // 92.13 They get no offers.
  "nav.updatesText": {
    en: "Updates, announcements and maintenance notices from the Yallapp team, and what happened on your account.",
    ar: "المستجدات والإعلانات وإشعارات الصيانة من فريق Yallapp، وما حدث في حسابك.",
    tr: "Yallapp ekibinden güncellemeler, duyurular ve bakım bildirimleri ile hesabınızda olanlar.",
  },
  "nav.noUpdatesText": {
    en: "When we have news about Yallapp, planned work or new features, and when something happens on your account, you'll see it here and in the bell at the top.",
    ar: "حين تكون لدينا أخبار عن Yallapp أو أعمال مجدولة أو مزايا جديدة، وحين يحدث شيء في حسابك، ستراه هنا وفي الجرس أعلى الصفحة.",
    tr: "Yallapp hakkında haberlerimiz, planlı çalışmalarımız ya da yeni özelliklerimiz olduğunda ve hesabınızda bir şey olduğunda bunu burada ve üstteki zilde görürsünüz.",
  },

  // Paying: whom a transfer went to, and for how long "for life" is, aren't the agency's to say.
  "license.lifetimeNote": {
    en: "One payment keeps this plan active for as long as the service runs, with nothing to renew. It covers what the plan includes on the day you pay. Add-ons, the app stores' own fees and work outside the plan are paid separately.",
    ar: "دفعة واحدة بتخلي الباقة دي شغالة طول ما الخدمة شغالة، من غير أي تجديد. بتشمل اللي في الباقة يوم ما تدفع. الإضافات ورسوم متاجر التطبيقات نفسها وأي شغل برّه الباقة بتتدفع لوحدها.",
    tr: "Tek bir ödeme, hizmet sürdüğü sürece bu paketi yenileme gerektirmeden etkin tutar. Ödediğiniz gün paketin içerdiklerini kapsar. Eklentiler, uygulama mağazalarının kendi ücretleri ve paketin dışındaki işler ayrıca ödenir.",
  },
  "license.known.valueBankRef": { en: "Bank transfer (reference {reference})", ar: "تحويل بنكي (المرجع {reference})", tr: "Banka havalesi (referans {reference})" },
  "license.known.valueBank": { en: "Bank transfer", ar: "تحويل بنكي", tr: "Banka havalesi" },
  "emails.paidBank": { en: "Paid: {amount} by bank transfer.", ar: "المدفوع: {amount} بتحويل بنكي.", tr: "Ödenen: {amount}, banka havalesiyle." },
  "addons.given": { en: "A gift", ar: "هدية", tr: "Hediye" },
  "account.countryText": { en: "It sets the time zone of your receipts.", ar: "يحدّد المنطقة الزمنية في إيصالاتك.", tr: "Makbuzlarınızın saat dilimini belirler." },

  // Before a shop starts: it answers for what it sells, whoever makes its app.
  "shopTypes.noticeIntro": {
    en: "We make the app; you run the shop. You are fully responsible for your app and what it sells.",
    ar: "إحنا بنعمل التطبيق، وإنت اللي بتدير المتجر. إنت مسؤول مسؤولية كاملة عن تطبيقك وعن اللي بيبيعه.",
    tr: "Uygulamayı biz yaparız, mağazayı siz yönetirsiniz. Uygulamanızdan ve sattıklarından tamamen siz sorumlusunuz.",
  },

  // Salla and Zid name our app when they ask for the access, and when it is removed.
  "setup.approve": {
    en: "You sign in to {platform} and approve the access it asks for to your products, orders and customers. Then you come back here.",
    ar: "هتدخل على {platform} وتوافق على الوصول اللي بيطلبه لمنتجاتك وطلباتك وعملائك، وبعدين ترجع هنا.",
    tr: "{platform} hesabınıza giriş yapar ve ürünlerinize, siparişlerinize ve müşterilerinize istenen erişimi onaylarsınız. Ardından buraya dönersiniz.",
  },
  "setup.known.disconnected": {
    en: "Your {platform} store is disconnected, so your app shows no products. Connect a store again, or choose another option below. To remove our access in {platform2} too, remove the Yallapp app from your {platform3} dashboard.",
    ar: "متجرك على {platform} اتفصل، فتطبيقك مش بيعرض أي منتجات. اربط متجر تاني، أو اختار حاجة تانية تحت. ولو عايز تشيل وصولنا في {platform2} كمان، امسح تطبيق Yallapp من لوحة {platform3}.",
    tr: "{platform} mağazanızın bağlantısı kesildi, bu yüzden uygulamanız ürün göstermiyor. Yeniden bir mağaza bağlayın ya da aşağıdan başka bir seçenek belirleyin. {platform2} erişimimizi de kaldırmak için Yallapp uygulamasını {platform3} panelinizden kaldırın.",
  },
  "checks.known.sallaProducts": {
    en: "Salla didn't let us read this store's products. Ask us to check the Salla app's permissions, then select Connect with Salla again.",
    ar: "لم تسمح لنا Salla بقراءة منتجات هذا المتجر. اطلب منا التحقق من صلاحيات تطبيق Salla، ثم اختر «اربط مع Salla» مجددًا.",
    tr: "Salla bu mağazanın ürünlerini okumamıza izin vermedi. Salla uygulamasının izinlerini kontrol etmemizi isteyin, sonra yeniden Salla ile bağlan'ı seçin.",
  },
  "checks.known.sallaRevoked": {
    en: "Salla no longer gives us access to this store. Select Connect with Salla again, and approve the access in Salla.",
    ar: "لم تعد Salla تمنحنا الوصول إلى هذا المتجر. اختر «اربط مع Salla» مجددًا، ووافق على الوصول في Salla.",
    tr: "Salla artık bu mağazaya erişmemize izin vermiyor. Yeniden Salla ile bağlan'ı seçin ve Salla'da erişimi onaylayın.",
  },
  "checks.known.zidProducts": {
    en: "Zid didn't let us read this store's products. Ask us to check the Zid app's permissions, then select Connect with Zid again.",
    ar: "لم تسمح لنا Zid بقراءة منتجات هذا المتجر. اطلب منا التحقق من صلاحيات تطبيق Zid، ثم اختر «اربط مع Zid» مجددًا.",
    tr: "Zid bu mağazanın ürünlerini okumamıza izin vermedi. Zid uygulamasının izinlerini kontrol etmemizi isteyin, sonra yeniden Zid ile bağlan'ı seçin.",
  },
  "checks.known.zidRevoked": {
    en: "Zid no longer gives us access to this store. Select Connect with Zid again, and approve the access in Zid.",
    ar: "لم تعد Zid تمنحنا الوصول إلى هذا المتجر. اختر «اربط مع Zid» مجددًا، ووافق على الوصول في Zid.",
    tr: "Zid artık bu mağazaya erişmemize izin vermiyor. Yeniden Zid ile bağlan'ı seçin ve Zid'de erişimi onaylayın.",
  },
  "providers.known.yallappKeys": {
    en: "{provider} didn't accept our request. Try again later, or message us on WhatsApp.",
    ar: "لم يقبل {provider} طلبنا. حاول مرة أخرى لاحقًا، أو راسلنا على WhatsApp.",
    tr: "{provider} isteğimizi kabul etmedi. Daha sonra yeniden deneyin veya bize WhatsApp'tan yazın.",
  },

  // The notifications' Firebase is ours.
  "setup.pushYallappText": {
    en: "We add your Android and iOS apps to our Firebase and put their files in every build. Nothing to create or upload.",
    ar: "إحنا بنضيف تطبيقات Android وiOS بتاعتك على Firebase بتاعنا وبنحط ملفاتها في كل إصدار. مفيش حاجة تعملها أو ترفعها.",
    tr: "Android ve iOS uygulamalarınızı kendi Firebase'imize ekler, dosyalarını her derlemeye koyarız. Oluşturmanız ya da yüklemeniz gereken bir şey yok.",
  },
  "setup.pushYallappSettingUp": {
    en: "<b>Setting up</b> · We're adding your apps to our Firebase. It takes a few minutes, and there's nothing to do on your side.",
    ar: "<b>جاري التجهيز</b> · بنضيف تطبيقاتك على Firebase بتاعنا. الموضوع بياخد كام دقيقة، ومفيش حاجة مطلوبة منك.",
    tr: "<b>Kuruluyor</b> · Uygulamalarınızı kendi Firebase'imize ekliyoruz. Birkaç dakika sürer; sizin yapmanız gereken bir şey yok.",
  },
  "setup.pushYallappReady": {
    en: "<b>Ready</b> · Your apps are in our Firebase, and their files go into every build.",
    ar: "<b>جاهز</b> · تطبيقاتك على Firebase بتاعنا، وملفاتها بتدخل في كل إصدار.",
    tr: "<b>Hazır</b> · Uygulamalarınız bizim Firebase'imizde; dosyaları her derlemeye giriyor.",
  },
  "setup.pushYallappSwitch": {
    en: "Save to switch: we then set up your apps in our Firebase and replace your Firebase files in the next build.",
    ar: "احفظ عشان تغيّر: بعدها بنجهّز تطبيقاتك في Firebase بتاعنا وبنستبدل ملفات Firebase بتاعتك في الإصدار الجاي.",
    tr: "Geçmek için kaydedin: ardından uygulamalarınızı kendi Firebase'imizde kurar, bir sonraki derlemede Firebase dosyalarınızı bizimkilerle değiştiririz.",
  },
  "publishing.firebaseYallapp": {
    en: "We set up your push notifications in our own Firebase: there's no Firebase project to create and nobody to invite. To use your own instead, choose it on the Publishing step of the setup.",
    ar: "إحنا بنجهّز إشعاراتك الفورية في Firebase بتاعنا: مفيش مشروع Firebase تعمله ولا حد تدعيه. لو عايز تستخدم بتاعك بدل كده، اختاره في خطوة «النشر» في الإعداد.",
    tr: "Anlık bildirimlerinizi kendi Firebase'imizde biz kuruyoruz: oluşturulacak bir Firebase projesi ya da davet edilecek biri yok. Bunun yerine kendinizinkini kullanmak için kurulumun Yayınlama adımında seçin.",
  },
  "integrations.reasons.yallapp_firebase": {
    en: "We set up your notifications in our own Firebase: nothing to add.",
    ar: "إحنا بنجهّز إشعاراتك في Firebase بتاعنا: مفيش حاجة تضيفها.",
    tr: "Bildirimlerinizi kendi Firebase'imizde biz kuruyoruz: eklemeniz gereken bir şey yok.",
  },
  "integrations.checks.yallapp_push_accepted": {
    en: "Our Firebase signed in to Google, without a key.",
    ar: "Firebase بتاعنا دخل على Google من غير مفتاح.",
    tr: "Firebase'imiz Google'a anahtarsız giriş yaptı.",
  },
  "integrations.checks.yallapp_push_refused": {
    en: "Our Firebase couldn't sign in to Google just now. Our team is looking at it; there's nothing to do on your side.",
    ar: "Firebase بتاعنا مقدرش يدخل على Google دلوقتي. فريقنا بيبص عليها، ومفيش حاجة مطلوبة منك.",
    tr: "Firebase'imiz şu anda Google'a giriş yapamadı. Ekibimiz ilgileniyor; sizin yapmanız gereken bir şey yok.",
  },
  "delivery.secondAppYallapp": {
    en: "We set up this app's notifications too, in our own Firebase with your customers' app: no file to upload.",
    ar: "إحنا بنجهّز إشعارات التطبيق ده كمان، في Firebase بتاعنا مع تطبيق عملائك: مفيش ملف ترفعه.",
    tr: "Bu uygulamanın bildirimlerini de müşteri uygulamanızla birlikte kendi Firebase'imizde biz kuruyoruz: yüklenecek dosya yok.",
  },
  "notify.relayText": {
    en: "Your WordPress site needs no Firebase file or key: the Yallapp plugin hands each notification to us, and we deliver it through our Firebase and keep nothing. This needs Yallapp plugin 0.4.49 or later on your site.",
    ar: "موقعك على WordPress مش محتاج ملف Firebase ولا مفتاح: إضافة Yallapp بتسلّم كل إشعار لينا، وإحنا بنوصّله من خلال Firebase بتاعنا ومبنحتفظش بحاجة. ده محتاج إضافة Yallapp إصدار 0.4.49 أو أحدث على موقعك.",
    tr: "WordPress sitenizin Firebase dosyasına veya anahtarına ihtiyacı yok: Yallapp eklentisi her bildirimi bize iletir; biz onu kendi Firebase'imiz üzerinden ulaştırır ve hiçbir şey saklamayız. Bunun için sitenizde Yallapp eklentisinin 0.4.49 veya sonraki sürümü gerekir.",
  },

  // The number and the address the codes go out from: the agency's own (92.10) or ours, "our" either way.
  "signin.whatsappFailed": {
    en: "Your WhatsApp number couldn't send codes on {date}. Customers got those codes from our number instead. Check the number and the API key in your WABEK account, then send a test code below.",
    ar: "لم يتمكن رقم WhatsApp الخاص بك من إرسال الرموز بتاريخ {date}. وصلت تلك الرموز إلى العملاء من رقمنا بدلًا منه. تحقق من الرقم ومفتاح الواجهة البرمجية في حسابك على WABEK، ثم أرسل رمزًا تجريبيًا أدناه.",
    tr: "WhatsApp numaranız {date} tarihinde kod gönderemedi. Müşteriler bu kodları onun yerine bizim numaramızdan aldı. WABEK hesabınızdaki numarayı ve API anahtarını kontrol edin, ardından aşağıdan bir test kodu gönderin.",
  },
  "signin.mailFailed": {
    en: "Your email server couldn't send an email on {date}. People got that email from our address instead. Check the settings below, then send a test email.",
    ar: "لم يتمكن خادم بريدك من إرسال رسالة بتاريخ {date}. وصلت تلك الرسالة إلى الناس من عنواننا بدلًا منه. تحقق من الإعدادات أدناه، ثم أرسل رسالة تجريبية.",
    tr: "E-posta sunucunuz {date} tarihinde bir e-posta gönderemedi. İnsanlar o e-postayı onun yerine bizim adresimizden aldı. Aşağıdaki ayarları kontrol edin, ardından bir test e-postası gönderin.",
  },
  "signin.mailFailedReason": {
    en: "Your email server couldn't send an email on {date}: {reason} People got that email from our address instead. Check the settings below, then send a test email.",
    ar: "لم يتمكن خادم بريدك من إرسال رسالة بتاريخ {date}: {reason} وصلت تلك الرسالة إلى الناس من عنواننا بدلًا منه. تحقق من الإعدادات أدناه، ثم أرسل رسالة تجريبية.",
    tr: "E-posta sunucunuz {date} tarihinde bir e-posta gönderemedi: {reason} İnsanlar o e-postayı onun yerine bizim adresimizden aldı. Aşağıdaki ayarları kontrol edin, ardından bir test e-postası gönderin.",
  },
  "signin.whatsappYallapp": {
    en: "Your app's codes go out from our WhatsApp number, with your app's name. You can send them from your own WhatsApp number instead, with a WABEK account (waabek.com).",
    ar: "تُرسَل رموز تطبيقك من رقم WhatsApp الخاص بنا، باسم تطبيقك. يمكنك إرسالها من رقم WhatsApp الخاص بك بدلًا من ذلك، بحساب على WABEK ‏(waabek.com).",
    tr: "Uygulamanızın kodları, uygulamanızın adıyla bizim WhatsApp numaramızdan gönderilir. Bir WABEK hesabıyla (waabek.com) bunları kendi WhatsApp numaranızdan da gönderebilirsiniz.",
  },
  "signin.useYallappNumber": { en: "Use our number again", ar: "العودة إلى استخدام رقمنا", tr: "Yeniden bizim numaramızı kullan" },
  "signin.mailYallapp": {
    en: "Emails to the people using your app, like sign-in codes, go out from our address with your app's name. You can send them from your own address instead, through your email server.",
    ar: "تُرسَل الرسائل إلى مستخدمي تطبيقك، مثل رموز تسجيل الدخول، من عنواننا باسم تطبيقك. يمكنك إرسالها من عنوانك الخاص بدلًا من ذلك، عبر خادم بريدك.",
    tr: "Uygulamanızı kullananlara giden giriş kodları gibi e-postalar, uygulamanızın adıyla bizim adresimizden gönderilir. Bunları e-posta sunucunuz üzerinden kendi adresinizden de gönderebilirsiniz.",
  },
  "signin.sentByYallappHint": {
    en: "From our address, with your app's name. Nothing to set up.",
    ar: "من عنواننا، باسم تطبيقك. لا يوجد ما تُعدّه.",
    tr: "Uygulamanızın adıyla bizim adresimizden. Kurulacak bir şey yok.",
  },
  "signin.known.mailYallappSaved": {
    en: "Saved. We send your app's emails, from our address with your app's name.",
    ar: "تم الحفظ. نحن نرسل رسائل تطبيقك من عنواننا باسم تطبيقك.",
    tr: "Kaydedildi. Uygulamanızın e-postalarını, uygulamanızın adıyla kendi adresimizden biz göndeririz.",
  },
  "signin.yallappNumber": { en: "Our number", ar: "رقمنا", tr: "Bizim numaramız" },
  "signin.yallappAddress": { en: "Our address", ar: "عنواننا", tr: "Bizim adresimiz" },
  "integrations.reasons.yallapp_number": { en: "Codes go out from our WhatsApp number.", ar: "تُرسَل الرموز من رقمنا على WhatsApp.", tr: "Kodlar bizim WhatsApp numaramızdan gidiyor." },
  "integrations.reasons.own_number_failed": {
    en: "Your own WhatsApp number failed on {date}; our number sent the codes instead.",
    ar: "تعطّل رقم WhatsApp الخاص بك في {date}، فأرسل رقمنا الرموز بدلاً منه.",
    tr: "Kendi WhatsApp numaranız {date} tarihinde hata verdi; kodları onun yerine bizim numaramız gönderdi.",
  },
  "integrations.reasons.yallapp_mail": { en: "Codes go out from our email address.", ar: "تُرسَل الرموز من بريدنا.", tr: "Kodlar bizim e-posta adresimizden gidiyor." },
  "integrations.reasons.own_server_failed": {
    en: "Your own email server failed on {date}; we sent the codes instead.",
    ar: "تعطّل خادم بريدك الخاص في {date}، فأرسلنا الرموز بدلاً منه.",
    tr: "Kendi e-posta sunucunuz {date} tarihinde hata verdi; kodları onun yerine biz gönderdik.",
  },

  // The servers and the domain are ours.
  "signin.keyText": {
    en: "Only our servers hold the private key. Replace it if you ever need to: new tokens use the new key, and the old one stays in the key set for a day.",
    ar: "تحتفظ خوادمنا وحدها بالمفتاح الخاص. استبدله إن احتجت إلى ذلك: تستخدم الرموز الجديدة المفتاح الجديد، ويبقى القديم في مجموعة المفاتيح ليوم واحد.",
    tr: "Özel anahtarı yalnızca sunucularımız tutar. Gerekirse değiştirin: yeni token'lar yeni anahtarı kullanır, eski anahtar ise bir gün boyunca anahtar kümesinde kalır.",
  },
  "stores.known.sitePath": {
    en: "WordPress is in {path}, so it can't serve files at {root}/.well-known. Links on our domain still work.",
    ar: "يوجد WordPress في {path}، لذا لا يستطيع تقديم ملفات على {root}/.well-known. ولا تزال الروابط على نطاقنا تعمل.",
    tr: "WordPress {path} içinde; bu yüzden {root}/.well-known altında dosya sunamaz. Alan adımızdaki bağlantılar yine çalışır.",
  },
  "studio.screensOnlyStudio": {
    en: "This is for Yallapp Studio projects on our server, or on your own API when we sign people in. Another API of yours can send them in Config.screens.",
    ar: "دي لمشاريع Yallapp Studio اللي على السيرفر بتاعنا، أو على الـ API بتاعك لما إحنا اللي بنسجّل دخول الناس. أي API تاني بتاعك يقدر يبعتها في Config.screens.",
    tr: "Bu, bizim sunucumuzdaki veya girişleri bizim yaptığımız kendi API'nizdeki Yallapp Studio projeleri içindir. Başka bir API'niz bunları Config.screens içinde gönderebilir.",
  },
  "studio.importTooNew": {
    en: "This file was made by a newer version. Reload the page and try again.",
    ar: "الملف ده معمول بنسخة أحدث. اعمل ريفريش للصفحة وجرّب تاني.",
    tr: "Bu dosya daha yeni bir sürümle yapılmış. Sayfayı yenileyip yeniden dene.",
  },

  // "Yallapp takes no share" is our promise; the agency sets its own terms with its client.
  "shop.ownText": {
    en: "The money goes straight to your own account with iyzico (Türkiye), Kashier or Fawaterk (Egypt), Stripe or PayPal. Your keys stay encrypted on our servers.",
    ar: "يذهب المال مباشرة إلى حسابك الخاص لدى iyzico (تركيا) أو Kashier أو Fawaterk (مصر) أو Stripe أو PayPal. تبقى مفاتيحك مشفّرة على خوادمنا.",
    tr: "Para doğrudan iyzico (Türkiye), Kashier veya Fawaterk (Mısır), Stripe ya da PayPal'daki kendi hesabınıza gider. Anahtarlarınız sunucularımızda şifreli kalır.",
  },
  "donations.payIntro": {
    en: "Donors pay by card on a secure page of your payment provider (iyzico, Kashier, Fawaterk, Stripe or PayPal), straight into your own merchant account.",
    ar: "يدفع المتبرعون بالبطاقة على صفحة آمنة لدى مزوّد الدفع (iyzico أو Kashier أو Fawaterk أو Stripe أو PayPal)، مباشرة إلى حساب التاجر الخاص بك.",
    tr: "Bağışçılar, ödeme sağlayıcınızın (iyzico, Kashier, Fawaterk, Stripe veya PayPal) güvenli bir sayfasında kartla öder; para doğrudan kendi üye işyeri hesabınıza gider.",
  },
  "delivery.payIntro": {
    en: "Shipments paid by card are paid on your payment page into your own iyzico, Kashier, Fawaterk, Stripe or PayPal account.",
    ar: "تُدفع الشحنات بالبطاقة على صفحة الدفع الخاصة بك إلى حسابك في iyzico أو Kashier أو Fawaterk أو Stripe أو PayPal.",
    tr: "Kartla ödenen gönderiler ödeme sayfanızda kendi iyzico, Kashier, Fawaterk, Stripe veya PayPal hesabınıza ödenir.",
  },
  "food.commissionHint": {
    en: "Of the dishes' total, before the delivery fee. You agree it with the restaurant.",
    ar: "من إجمالي الأصناف، قبل رسوم التوصيل. تتفق عليه مع المطعم.",
    tr: "Yemeklerin toplamından, teslimat ücretinden önce. Restoranla siz anlaşırsınız.",
  },
  "rides.yourShareHint": {
    en: "What you keep of a driver's fares, unless a driver has their own. You agree it with your drivers.",
    ar: "ما تحتفظ به من أجور السائق ما لم تكن له حصة خاصة. تتفق عليها مع سائقيك.",
    tr: "Kendi payı olmayan sürücülerin ücretlerinden size kalan. Sürücülerinizle siz kararlaştırırsınız.",
  },
  "rides.payIntro": {
    en: "Card fares go to your own payment account, once the ride ends.",
    ar: "تذهب أجور البطاقة إلى حساب الدفع الخاص بك بعد انتهاء الرحلة.",
    tr: "Kartla ödenen ücretler, yolculuk bitince kendi ödeme hesabınıza gider.",
  },
  "rides.vehicleTypesIntro": {
    en: "What riders choose from, like Economy, Comfort or Van, each with its fares. Every amount is yours to set.",
    ar: "ما يختار منه الركاب، مثل اقتصادي أو مريح أو فان، ولكل نوع أسعاره. كل المبالغ تحددها أنت.",
    tr: "Yolcuların seçtiği türler, örneğin Ekonomi, Konfor veya Minibüs; her birinin kendi ücretleri vardır. Tüm tutarları siz belirlersiniz.",
  },
  "school.feesByCardHint": { en: "Into your own payment account, set up below.", ar: "إلى حساب الدفع الخاص بك، المُعدّ أدناه.", tr: "Aşağıda kurduğunuz kendi ödeme hesabınıza." },
  "school.payIntro": {
    en: "Fees paid by card go to your own payment account.",
    ar: "تذهب الرسوم المدفوعة بالبطاقة إلى حساب الدفع الخاص بك.",
    tr: "Kartla ödenen ücretler kendi ödeme hesabınıza gider.",
  },
  "travel.payNowHint": { en: "Into your own account.", ar: "على حسابك إنت.", tr: "Kendi hesabınıza." },
  "inAppPay.noFee": {
    en: "The money goes straight to your own gateway account.",
    ar: "الفلوس بتروح على طول على حساب بوابة الدفع بتاعتك.",
    tr: "Para doğrudan kendi ödeme hesabınıza gider.",
  },

  // The old sales through our payment account.
  "shop.marketplaceEnded": {
    en: "Selling through our payment account has ended: we never collect payments for your sales. Customers can't pay until you add your own payment account below. Orders paid before are settled as before.",
    ar: "انتهى البيع عبر حساب الدفع الخاص بنا: لا نحصّل أبدًا مدفوعات مبيعاتك. لا يستطيع العملاء الدفع حتى تضيف حساب الدفع الخاص بك أدناه. وتُسوّى الطلبات المدفوعة من قبل كما كانت.",
    tr: "Bizim ödeme hesabımız üzerinden satış sona erdi: satışlarınızın ödemelerini asla tahsil etmeyiz. Aşağıya kendi ödeme hesabınızı ekleyene kadar müşteriler ödeme yapamaz. Daha önce ödenmiş siparişler eskisi gibi sonuçlandırılır.",
  },
  "orders.soldThrough": { en: "Sold through us: commission {commission}, your share <b>{share}</b>.", ar: "بيع عبرنا: العمولة {commission}، وحصتك <b>{share}</b>.", tr: "Bizim üzerimizden satıldı: komisyon {commission}, payınız <b>{share}</b>." },
  "orders.releasedYallapp": { en: "Released for payout on {date}; we transfer it to your IBAN.", ar: "أُتيح للصرف في {date}؛ ونحوّله إلى الآيبان الخاص بك.", tr: "{date} tarihinde ödemeye bırakıldı; IBAN'ınıza biz aktarırız." },
  "orders.pendingYallapp": {
    en: "We transfer it to your IBAN after you mark the order completed.",
    ar: "نحوّله إلى الآيبان الخاص بك بعد أن تحدد الطلب على أنه مكتمل.",
    tr: "Siparişi tamamlandı olarak işaretledikten sonra IBAN'ınıza aktarırız.",
  },
  "orders.marketplace": {
    en: "Sold through us: the refund comes out of our account, and we give the commission back in proportion.",
    ar: "بيع عبرنا: يُخصم المبلغ المسترد من حسابنا، ونعيد العمولة بالنسبة نفسها.",
    tr: "Bizim üzerimizden satıldı: iade bizim hesabımızdan yapılır ve komisyonu orantılı olarak geri veririz.",
  },
  "orders.marketplaceReleased": {
    en: "Sold through us: the refund comes out of our account, and we give the commission back in proportion. Your share was already released, so we take your share of the refund from your next transfer.",
    ar: "بيع عبرنا: يُخصم المبلغ المسترد من حسابنا، ونعيد العمولة بالنسبة نفسها. أُتيحت حصتك للصرف بالفعل، لذا نخصم حصتك من الاسترداد من تحويلك التالي.",
    tr: "Bizim üzerimizden satıldı: iade bizim hesabımızdan yapılır ve komisyonu orantılı olarak geri veririz. Payınız zaten ödemeye bırakıldığı için iadedeki payınızı bir sonraki aktarımınızdan düşeriz.",
  },
  "orders.known.yallappAccount": {
    en: "This payment is in our {provider} account: message us on WhatsApp and our team refunds it.",
    ar: "هذه الدفعة في حسابنا لدى {provider}: راسلنا على WhatsApp وسيسترد فريقنا المبلغ.",
    tr: "Bu ödeme bizim {provider} hesabımızda: bize WhatsApp'tan yazın, iadeyi ekibimiz yapsın.",
  },
  "donations.notThroughYallapp": {
    en: "Donations can't go through our account. Add your own payment keys below to take donations.",
    ar: "لا يمكن أن تمر التبرعات عبر حسابنا. أضف مفاتيح الدفع الخاصة بك أدناه لتلقي التبرعات.",
    tr: "Bağışlar bizim hesabımızdan geçemez. Bağış almak için aşağıya kendi ödeme anahtarlarınızı ekleyin.",
  },
  "integrations.reasons.marketplace": { en: "Payments go through us ({subject}).", ar: "يمرّ الدفع عبرنا ({subject}).", tr: "Ödemeler bizim üzerimizden geçiyor ({subject})." },
  "studioMarket.cardNote": {
    en: "Card details go to the payment provider ({provider}); we don't keep them.",
    ar: "بيانات الكارت بتروح لمزوّد الدفع ({provider})، وإحنا مبنحتفظش بيها.",
    tr: "Kart bilgileri ödeme sağlayıcısına ({provider}) gider; biz onları saklamayız.",
  },
  // Who left a rating without a name: someone of another business, on another agency's apps or ours.
  "marketPage.someone": { en: "A user", ar: "مستخدم", tr: "Bir kullanıcı" },

  // The contracts' page is in everyone's menu, and most of an agency's clients have none with us: only a contract itself says whose it is.
  "contracts.description": {
    en: "Your contracts: read them, sign them and download the signed copies.",
    ar: "عقودك: اقرأها ووقّعها ونزّل النسخ الموقّعة.",
    tr: "Sözleşmeleriniz: okuyun, imzalayın ve imzalı kopyalarını indirin.",
  },
  "contracts.emptyText": {
    en: "When a contract is sent to you, it shows here and in your email.",
    ar: "حين يُرسَل إليك عقد، يظهر هنا وفي بريدك الإلكتروني.",
    tr: "Size bir sözleşme gönderildiğinde burada ve e-postanızda görünür.",
  },
  "contracts.readOnly": {
    en: "A contract can't be changed here. Each change is a new version that you sign again; signed versions stay here.",
    ar: "لا يمكن تغيير العقد من هنا. وكل تغيير نسخة جديدة توقّعها من جديد، وتبقى النسخ الموقّعة هنا.",
    tr: "Sözleşmeler buradan değiştirilemez. Her değişiklik yeniden imzaladığınız yeni bir sürümdür; imzalı sürümler burada kalır.",
  },

  // Our two phone apps keep their names; the agency didn't make them.
  "owner.intro": {
    en: "Phones signed in to Yallapp Business, the app for running your app from your phone, with this account. Sign out a phone you no longer use or don't recognise.",
    ar: "الهواتف التي سجّلت الدخول إلى Yallapp Business، التطبيق الذي تدير به تطبيقك من هاتفك، بهذا الحساب. سجّل الخروج من هاتف لم تعد تستخدمه أو لا تعرفه.",
    tr: "Bu hesapla Yallapp Business'a (uygulamanızı telefonunuzdan yönetmenizi sağlayan uygulama) giriş yapmış telefonlar. Artık kullanmadığınız veya tanımadığınız bir telefonun oturumunu kapatın.",
  },
  "delivery.workHubHint": {
    en: "An app for couriers, on Google Play and coming to the App Store: you build and publish nothing for them. They see your name and logo and only your jobs.",
    ar: "تطبيق للمناديب، متاح على Google Play وفي طريقه إلى App Store: لا تنشئ لهم شيئًا ولا تنشره. يرون اسمك وشعارك ومهامك فقط.",
    tr: "Kuryeler için bir uygulama; Google Play'de, yakında App Store'da: onlar için hiçbir şey derlemez ve yayınlamazsınız. Adınızı, logonuzu ve yalnızca sizin işlerinizi görürler.",
  },

  // The account: what is kept and where they sign in, without our name or our address.
  "account.dataDeleted": {
    en: "Everything we keep for your apps is deleted: their settings, pages, builds and Media files, and the content, orders, bookings and app users kept in the dashboard.",
    ar: "يُحذف كل ما نحتفظ به لتطبيقاتك: إعداداتها وصفحاتها وإصداراتها وملفات الوسائط، والمحتوى والطلبات والحجوزات ومستخدمو التطبيق المحفوظون في لوحة التحكم.",
    tr: "Uygulamalarınız için sakladığımız her şey silinir: ayarları, sayfaları, derlemeleri ve Medya dosyaları ile panelde tutulan içerik, siparişler, rezervasyonlar ve uygulama kullanıcıları.",
  },
  "account.reasonHint": {
    en: "It helps us improve the service. Up to 1,000 characters.",
    ar: "يساعدنا ذلك على تحسين الخدمة. حتى 1,000 حرف.",
    tr: "Hizmeti geliştirmemize yardımcı olur. En fazla 1.000 karakter.",
  },
  "security.everywhereText": {
    en: "Signs you out of the dashboard in every browser, this one too, and out of Yallapp Business on every phone. Use it after signing in on a computer that isn't yours, or if you lost a phone.",
    ar: "يسجّل خروجك من لوحة التحكم في كل المتصفحات، ومنها هذا المتصفح، ومن Yallapp Business على كل الهواتف. استخدمه بعد تسجيل الدخول على حاسوب ليس لك، أو إن فقدت هاتفًا.",
    tr: "Bu tarayıcı dahil her tarayıcıda panelden ve her telefonda Yallapp Business'tan çıkış yaparsınız. Size ait olmayan bir bilgisayarda giriş yaptıktan sonra ya da bir telefonu kaybettiyseniz kullanın.",
  },
  // "لإضافة Yallapp" reads as the plugin's name there ("إضافة Yallapp"), and "Yallapp API" as the API of our developer docs.
  "security.qrLabel": { ar: "رمز QR الذي يضيف Yallapp إلى تطبيق المصادقة" },
  "setup.movedHosted": { ar: "فريقنا نقل تطبيقك على الـ API المستضاف من Yallapp، بس لسه مفيش حاجة بتمدّه بالمحتوى. اختار مصدره تحت." },
  // The example of a tag, which the client writes in its own shop.
  "selling.addonTagHint": {
    en: "The tag you give them on {platform}, like app-addon (up to 50 products).",
    ar: "التاج اللي حاطّه عليها في {platform}، زي app-addon (لحد 50 منتج).",
    tr: "{platform} üzerinde onlara verdiğiniz etiket, örneğin app-addon (en fazla 50 ürün).",
  },
  // Someone invited to a client's team may have an account of ours, or work for businesses that aren't the agency's.
  "team.inviteText": {
    en: "We email them a link to join. It works once, for 7 days. Someone who already has an account joins with their own password.",
    ar: "نرسل إليه رابطًا بالبريد للانضمام. يعمل الرابط مرة واحدة لمدة 7 أيام. من لديه حساب من قبل ينضم بكلمة مروره.",
    tr: "Katılması için e-postayla bir bağlantı göndeririz. Bağlantı bir kez ve 7 gün boyunca çalışır. Zaten hesabı olan biri kendi parolasıyla katılır.",
  },
  "team.business.intro": {
    en: "You work on more than one business. Choose one to open; you can switch any time from the menu.",
    ar: "تعمل على أكثر من نشاط. اختر واحدًا لفتحه، ويمكنك التبديل في أي وقت من القائمة.",
    tr: "Birden fazla işletmede çalışıyorsunuz. Açmak için birini seçin; menüden istediğiniz zaman geçiş yapabilirsiniz.",
  },
  "team.join.existingText": {
    en: "{email} already has an account. Enter its password to join.",
    ar: "لدى {email} حساب من قبل. أدخل كلمة مروره للانضمام.",
    tr: "{email} için zaten bir hesap var. Katılmak için parolasını girin.",
  },
  "team.join.noPasswordText": {
    en: "{email} has an account without a password. Set one with “Forgot your password?”, then open this link again.",
    ar: "لدى {email} حساب بلا كلمة مرور. عيّن واحدة من «نسيت كلمة المرور؟»، ثم افتح هذا الرابط مرة أخرى.",
    tr: "{email} için parolası olmayan bir hesap var. “Parolanızı mı unuttunuz?” ile bir parola belirleyin, sonra bu bağlantıyı yeniden açın.",
  },
  "team.join.newText": {
    en: "Choose a password for {email}. You'll sign in with it here and in Yallapp Business.",
    ar: "اختر كلمة مرور لـ {email}. ستسجّل الدخول بها هنا وفي Yallapp Business.",
    tr: "{email} için bir parola seçin. Burada ve Yallapp Business'ta bu parolayla giriş yapacaksınız.",
  },
};
