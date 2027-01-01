import { day } from "../../../owner/content/build";
import type { AdminContent } from "../types";

/** 326 Admin › Website content in Arabic and Turkish: its pages (the guides' names are the website's own translation) and its fields. A test asks for the ones a new page adds. */

type Two = readonly [arabic: string, turkish: string];

export const PAGE_WORDS: Record<string, Two> = {
  home: ["الصفحة الرئيسية", "Ana sayfa"],
  "contact-band": ["الشريط الختامي في كل صفحة", "Her sayfadaki kapanış bandı"],
  solutions: ["الحلول", "Çözümler"],
  "solution-academy": ["الحلول: الأكاديمية", "Çözümler: Akademi"],
  "solution-store": ["الحلول: المتجر", "Çözümler: Mağaza"],
  "solution-restaurant": ["الحلول: المطعم والمقهى", "Çözümler: Restoran ve kafe"],
  "solution-bookings": ["الحلول: الحجوزات", "Çözümler: Randevular"],
  "solution-clinic": ["الحلول: العيادة", "Çözümler: Klinik"],
  "solution-fitness": ["الحلول: النادي الرياضي", "Çözümler: Spor salonu"],
  "solution-services": ["الحلول: الخدمات والشركات", "Çözümler: Hizmetler ve şirketler"],
  "solution-real-estate": ["الحلول: العقارات", "Çözümler: Emlak"],
  "solution-news": ["الحلول: الأخبار والمدونات", "Çözümler: Haber ve blog"],
  "solution-events": ["الحلول: الفعاليات والتذاكر", "Çözümler: Etkinlik ve bilet"],
  "solution-charity": ["الحلول: الجمعيات والتبرعات", "Çözümler: Hayır kurumu ve bağış"],
  "solution-delivery": ["الحلول: التوصيل", "Çözümler: Teslimat"],
  "solution-food": ["الحلول: توصيل الطعام", "Çözümler: Yemek siparişi"],
  "solution-multi-vendor": ["الحلول: متعدد البائعين", "Çözümler: Çok satıcılı"],
  "solution-rides": ["الحلول: المشاوير والتاكسي", "Çözümler: Yolculuk ve taksi"],
  "solution-school": ["الحلول: المدرسة", "Çözümler: Okul"],
  "solution-university": ["الحلول: الجامعة", "Çözümler: Üniversite"],
  "solution-instructors": ["الحلول: أكاديمية بعدة مدرسين", "Çözümler: Çok öğretmenli akademi"],
  "solution-car-showroom": ["الحلول: معرض السيارات", "Çözümler: Oto galeri"],
  "solution-real-estate-company": ["الحلول: شركة عقارية", "Çözümler: Emlak şirketi"],
  features: ["المميزات", "Özellikler"],
  integrations: ["الربط مع الخدمات", "Entegrasyonlar"],
  "how-it-works": ["كيف يعمل", "Nasıl çalışır"],
  pricing: ["الأسعار", "Fiyatlar"],
  faq: ["الأسئلة الشائعة", "Sık sorulan sorular"],
  contact: ["تواصل معنا", "İletişim"],
  docs: ["مركز المساعدة", "Dokümanlar"],
  developers: ["مرجع الواجهة البرمجية (API)", "API referansı"],
  privacy: ["سياسة الخصوصية", "Gizlilik politikası"],
  terms: ["شروط الخدمة", "Hizmet şartları"],
  refund: ["سياسة الاسترداد", "İade politikası"],
};

const MARKS: Two = [
  "سطر فارغ بين الفقرات، و## للعنوان، و- لعناصر القائمة، و**عريض** و*مائل* و`كود` و[رابط](https://…). كود HTML غير مسموح.",
  "Paragraflar arasında boş satır, başlık için ##, liste için -, **kalın**, *eğik*, `kod` ve [bağlantı](https://…). HTML kullanılamaz.",
];
const CONTACTS: Two = [
  "{{contact_email}} و{{contact_whatsapp}} و{{contact_whatsapp_url}} (رقم واتساب الدولي)، و{{contact_whatsapp_turkiye}} و{{contact_whatsapp_turkiye_url}} (في تركيا)، و{{contact_whatsapp_egypt}} و{{contact_whatsapp_egypt_url}} (في مصر) تعرض بيانات التواصل من الإعدادات.",
  "{{contact_email}}, {{contact_whatsapp}} ve {{contact_whatsapp_url}} (uluslararası WhatsApp numarası), {{contact_whatsapp_turkiye}} ve {{contact_whatsapp_turkiye_url}} (Türkiye'de), {{contact_whatsapp_egypt}} ve {{contact_whatsapp_egypt_url}} (Mısır'da) Ayarlar'daki iletişim bilgilerini gösterir.",
];

/** The fields' names and hints, by their English text (lib/content/site.ts). */
export const FIELD_WORDS: Record<string, Two> = {
  "Label above the title": ["الكلمة فوق العنوان", "Başlığın üstündeki etiket"],
  Title: ["العنوان", "Başlık"],
  "Title: words that take turns": ["العنوان: كلمات تتبدل", "Başlık: sırayla değişen sözcükler"],
  "Separated by commas. Shown in colour one after another, after the title's first part (up to its first comma). They turn only with the title they were written for: the default title, or a title you edit together with these words. Screen readers and search engines read the title as it is.": [
    "بينها فواصل. تظهر ملونة واحدة بعد الأخرى بعد الجزء الأول من العنوان (حتى أول فاصلة). تتبدل فقط مع العنوان الذي كُتبت له: العنوان الأصلي، أو عنوان تعدّله مع هذه الكلمات. قارئات الشاشة ومحركات البحث تقرأ العنوان كما هو.",
    "Virgülle ayrılır. Başlığın ilk bölümünden (ilk virgüle kadar) sonra renkli olarak sırayla görünür. Yalnızca yazıldıkları başlıkla değişirler: varsayılan başlık veya bu sözcüklerle birlikte düzenlediğiniz bir başlık. Ekran okuyucular ve arama motorları başlığı olduğu gibi okur.",
  ],
  Introduction: ["المقدمة", "Giriş"],
  "WhatsApp button": ["زر واتساب", "WhatsApp düğmesi"],
  "Second button": ["الزر الثاني", "İkinci düğme"],
  "Opens How it works.": ["يفتح صفحة «كيف يعمل».", "Nasıl çalışır sayfasını açar."],
  "App types: title": ["أنواع التطبيقات: العنوان", "Uygulama türleri: başlık"],
  "App types: text": ["أنواع التطبيقات: النص", "Uygulama türleri: metin"],
  "Features: title": ["المميزات: العنوان", "Özellikler: başlık"],
  "Features: text": ["المميزات: النص", "Özellikler: metin"],
  "Integrations: title": ["الربط مع الخدمات: العنوان", "Entegrasyonlar: başlık"],
  "Integrations: text": ["الربط مع الخدمات: النص", "Entegrasyonlar: metin"],
  "Dashboard: title": ["لوحة التحكم: العنوان", "Panel: başlık"],
  "Dashboard: text": ["لوحة التحكم: النص", "Panel: metin"],
  "Comparison: title": ["المقارنة: العنوان", "Karşılaştırma: başlık"],
  "Comparison: text": ["المقارنة: النص", "Karşılaştırma: metin"],
  "Steps: title": ["الخطوات: العنوان", "Adımlar: başlık"],
  "Plans: title": ["الباقات: العنوان", "Planlar: başlık"],
  "Plans: text": ["الباقات: النص", "Planlar: metin"],
  Text: ["النص", "Metin"],
  "Questions and answers": ["الأسئلة والأجوبة", "Sorular ve cevaplar"],
  "## starts a group of questions, ### a question, and the text under it is the answer (Markdown). a blank line between paragraphs, ## for a heading, - for a list, **bold**, *italic*, `code` and [a link](https://…). HTML isn't allowed. {{contact_email}}, {{contact_whatsapp}} and {{contact_whatsapp_url}} (the international WhatsApp number), {{contact_whatsapp_turkiye}} and {{contact_whatsapp_turkiye_url}} (in Türkiye), {{contact_whatsapp_egypt}} and {{contact_whatsapp_egypt_url}} (in Egypt) show the contact details from Settings. The free trial's question comes after “How do I pay?” on its own, while Admin › Plans gives one; and the built-in answers name PayPal only while plans can be paid with it (Admin › Settings).": [
    `## تبدأ مجموعة أسئلة، و### تبدأ سؤالًا، والنص تحته هو الإجابة. ${MARKS[0]} ${CONTACTS[0]} يظهر سؤال التجربة المجانية تلقائيًا بعد «كيف أدفع؟» ما دامت الباقات تقدم تجربة، وتذكر الإجابات الأصلية PayPal فقط عندما يكون الدفع به متاحًا (الإعدادات).`,
    `## bir soru grubu, ### bir soru başlatır; altındaki metin cevaptır (Markdown). ${MARKS[1]} ${CONTACTS[1]} Ücretsiz deneme sorusu, Planlar deneme verdiği sürece “Nasıl öderim?” sorusundan sonra kendiliğinden gelir; yerleşik cevaplar PayPal'ı yalnızca planlar onunla ödenebildiğinde anar (Ayarlar).`,
  ],
  Description: ["الوصف", "Açıklama"],
  "Shown in the documentation's index, to search engines and in link previews.": ["يظهر في فهرس مركز المساعدة ولمحركات البحث وفي معاينة الروابط.", "Doküman dizininde, arama motorlarında ve bağlantı önizlemelerinde görünür."],
  Article: ["المقال", "Makale"],
  "Text before the first ## heading is the introduction. A “## Before you start” section becomes the checklist box, every other ## section is a part of the article (numbered in step-by-step articles) and gets its own link, ### starts a smaller heading, > lines are notes, a line of ~~~ before and after shows code as it is, and text after a last --- line ends the article. a blank line between paragraphs, ## for a heading, - for a list, **bold**, *italic*, `code` and [a link](https://…). HTML isn't allowed.": [
    `النص قبل أول عنوان ## هو المقدمة. قسم «## قبل أن تبدأ» يصبح صندوق القائمة، وكل قسم ## آخر جزء من المقال (مرقّم في مقالات الخطوات) وله رابط خاص. ### تبدأ عنوانًا أصغر، والأسطر التي تبدأ بـ > ملاحظات، وسطر ~~~ قبل الكود وبعده يعرضه كما هو، والنص بعد آخر سطر --- يختم المقال. ${MARKS[0]}`,
    `İlk ## başlığından önceki metin giriştir. “## Başlamadan önce” bölümü kontrol listesi kutusu olur; diğer her ## bölümü makalenin bir parçasıdır (adım adım makalelerde numaralı) ve kendi bağlantısını alır. ### daha küçük bir başlık başlatır, > satırları nottur, öncesinde ve sonrasında ~~~ satırı kodu olduğu gibi gösterir ve son --- satırından sonraki metin makaleyi bitirir. ${MARKS[1]}`,
  ],
  "Last updated": ["آخر تحديث", "Son güncelleme"],
  "Shown under the title, like 12 October 2026.": ["يظهر تحت العنوان، مثل 12 أكتوبر 2026.", "Başlığın altında görünür, örneğin 12 Ekim 2026."],
  "Markdown: a blank line between paragraphs, ## for a heading, - for a list, **bold**, *italic*, `code` and [a link](https://…). HTML isn't allowed. {{contact_email}}, {{contact_whatsapp}} and {{contact_whatsapp_url}} (the international WhatsApp number), {{contact_whatsapp_turkiye}} and {{contact_whatsapp_turkiye_url}} (in Türkiye), {{contact_whatsapp_egypt}} and {{contact_whatsapp_egypt_url}} (in Egypt) show the contact details from Settings.": [`${MARKS[0]} ${CONTACTS[0]}`, `Markdown: ${MARKS[1]} ${CONTACTS[1]}`],
};

/** "18 November 2026", the day a default changed, in the person's language. */
export const legalDay = (c: AdminContent, english: string): string => {
  const at = new Date(`${english} 12:00 UTC`);
  return Number.isNaN(at.getTime()) ? english : (day(c, at) ?? english);
};
