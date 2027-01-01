import { accountOnlyTagsWithoutDefault, MERGE_TAGS } from "../../../mailing/merge";
import type { MailAccountState, MailBlockType, MailCampaignStatus, MailContactSource, MailFont, MailLang, MailRecipientStatus, MailSuppressionReason } from "../../../mailing/types";
import { LANG_INFO } from "@/i18n/config";
import type { Option, Section } from "../../../owner/content/types";
import { choices, word, type Words } from "../build";
import type { AdminContent, Says } from "../types";
import { LANG_WORDS } from "./content-editing";

/** 326 Email campaigns: the names of things in the three languages, and what the actions answer. */

export const STATUS: Record<MailCampaignStatus, readonly [string, string, string]> = {
  draft: ["Draft", "مسودة", "Taslak"],
  scheduled: ["Scheduled", "مجدولة", "Planlandı"],
  sending: ["Sending", "قيد الإرسال", "Gönderiliyor"],
  paused: ["Paused", "متوقفة مؤقتًا", "Duraklatıldı"],
  sent: ["Sent", "أُرسلت", "Gönderildi"],
  cancelled: ["Cancelled", "أُلغيت", "İptal edildi"],
};
export const STATUS_TONE: Record<MailCampaignStatus, string> = { draft: "neutral", scheduled: "info", sending: "warn", paused: "warn", sent: "success", cancelled: "danger" };

export const RECIPIENT: Record<MailRecipientStatus, readonly [string, string, string]> = {
  queued: ["Waiting", "في الانتظار", "Bekliyor"],
  sending: ["Sending", "قيد الإرسال", "Gönderiliyor"],
  sent: ["Sent", "أُرسلت", "Gönderildi"],
  failed: ["Failed", "فشلت", "Başarısız"],
  skipped: ["Skipped", "لم تُرسل", "Atlandı"],
};
export const RECIPIENT_TONE: Record<MailRecipientStatus, string> = { queued: "neutral", sending: "info", sent: "success", failed: "danger", skipped: "warn" };

export const SUPPRESSED: Record<MailSuppressionReason, readonly [string, string, string]> = {
  unsubscribed: ["Unsubscribed", "ألغى الاشتراك", "Abonelikten çıktı"],
  bounced: ["Bounced", "ارتدت الرسالة", "Geri döndü"],
  complained: ["Marked as spam", "أبلغ أنها مزعجة", "Spam olarak işaretlendi"],
  admin: ["Kept out by the team", "استبعده الفريق", "Ekip hariç tuttu"],
};
export const SUPPRESSED_TONE: Record<MailSuppressionReason, string> = { unsubscribed: "warn", bounced: "danger", complained: "danger", admin: "neutral" };

export const ACCOUNT_STATES: Record<MailAccountState, readonly [string, string, string]> = {
  active: ["Active", "نشط", "Etkin"],
  pending: ["Waiting for activation", "ينتظر التفعيل", "Etkinleştirme bekliyor"],
  expired: ["Plan ended", "انتهت باقته", "Planı bitti"],
  suspended: ["Suspended", "موقوف", "Askıda"],
};

export const SOURCES: Record<MailContactSource, readonly [string, string, string]> = {
  customer: ["Existing customer", "عميل حالي", "Mevcut müşteri"],
  met: ["Met in person / call", "لقاء أو مكالمة", "Yüz yüze veya telefonla"],
  event: ["Event", "فعالية", "Etkinlik"],
  website: ["Website form", "نموذج في الموقع", "Web sitesi formu"],
  other: ["Other", "غير ذلك", "Diğer"],
};

/** The blocks an email is built from, as the website's library lists them, with what each is for. */
export const BLOCKS: Record<MailBlockType, { name: readonly [string, string, string]; hint: readonly [string, string, string] }> = {
  header: { name: ["Logo & links", "الشعار والروابط", "Logo ve bağlantılar"], hint: ["Yallapp's logo at the top", "شعار Yallapp في الأعلى", "Üstte Yallapp logosu"] },
  heading: { name: ["Heading", "عنوان", "Başlık"], hint: ["A title", "عنوان كبير أو صغير", "Büyük veya küçük başlık"] },
  text: { name: ["Text", "نص", "Metin"], hint: ["Paragraphs, links, lists", "فقرات وروابط وقوائم", "Paragraflar, bağlantılar, listeler"] },
  image: { name: ["Picture", "صورة", "Görsel"], hint: ["With a link if you like", "مع رابط إن أردت", "İsterseniz bağlantılı"] },
  button: { name: ["Button", "زر", "Düğme"], hint: ["The one thing to do", "الخطوة المطلوبة من القارئ", "Yapılacak tek şey"] },
  list: { name: ["Checklist", "قائمة نقاط", "Kontrol listesi"], hint: ["Points with a check", "نقاط أمامها علامة صح", "Onay işaretli maddeler"] },
  divider: { name: ["Line", "خط فاصل", "Çizgi"], hint: ["Between parts", "بين الأجزاء", "Bölümler arasında"] },
  spacer: { name: ["Space", "مسافة", "Boşluk"], hint: ["Room to breathe", "مساحة فارغة", "Boş alan"] },
  columns: { name: ["Columns", "أعمدة", "Sütunlar"], hint: ["1, 2 or 3 side by side", "عمود أو اثنان أو ثلاثة جنبًا إلى جنب", "Yan yana 1, 2 veya 3"] },
  imageText: { name: ["Picture + text", "صورة ونص", "Görsel + metin"], hint: ["Side by side", "جنبًا إلى جنب", "Yan yana"] },
  cards: { name: ["Cards", "بطاقات", "Kartlar"], hint: ["Features, plans, steps", "مميزات أو باقات أو خطوات", "Özellikler, planlar, adımlar"] },
  coupon: { name: ["Coupon", "كوبون", "Kupon"], hint: ["A code to use", "كود للاستخدام", "Kullanılacak kod"] },
  quote: { name: ["Testimonial", "رأي عميل", "Müşteri yorumu"], hint: ["A customer's words", "كلام أحد العملاء", "Bir müşterinin sözleri"] },
  video: { name: ["Video", "فيديو", "Video"], hint: ["A thumbnail that opens it", "صورة تفتح الفيديو", "Videoyu açan küçük görsel"] },
  badges: { name: ["App stores", "متاجر التطبيقات", "Uygulama mağazaları"], hint: ["Where to get the app", "من أين يُحمّل التطبيق", "Uygulama nereden indirilir"] },
  social: { name: ["Social links", "روابط التواصل", "Sosyal bağlantılar"], hint: ["Your profiles", "حساباتكم", "Profilleriniz"] },
  html: { name: ["HTML", "كود HTML", "HTML"], hint: ["Your own code", "الكود الخاص بك", "Kendi kodunuz"] },
  footer: { name: ["Footer", "خاتمة", "Alt bilgi"], hint: ["A last word", "كلمة أخيرة", "Son söz"] },
};
export const blockName = (c: AdminContent, type: MailBlockType): string => c.w(...BLOCKS[type].name);

/** An email's direction and fonts. */
export const DIRECTIONS: Words = { ltr: ["Left to right", "من اليسار إلى اليمين", "Soldan sağa"], rtl: ["Right to left", "من اليمين إلى اليسار", "Sağdan sola"] };
export const FONTS: Record<MailFont, readonly [string, string, string]> = {
  brand: ["Clean (Segoe, Roboto, Helvetica)", "واضح (Segoe, Roboto, Helvetica)", "Sade (Segoe, Roboto, Helvetica)"],
  system: ["System (the reader's own)", "خط جهاز القارئ", "Sistem (okuyanın kendi yazı tipi)"],
  serif: ["Serif (Georgia)", "كلاسيكي (Georgia)", "Serif (Georgia)"],
  mono: ["Monospace", "متساوي العرض", "Eş aralıklı"],
};

/** A language with its own name: "Arabic · العربية". */
export const langName = (c: AdminContent, lang: MailLang): string => (word(c, LANG_WORDS, lang) === LANG_INFO[lang].nativeName ? LANG_INFO[lang].nativeName : `${word(c, LANG_WORDS, lang)} · ${LANG_INFO[lang].nativeName}`);
export const langOptions = (c: AdminContent, langs?: readonly MailLang[]): Option[] => choices(c, LANG_WORDS, langs ?? Object.keys(LANG_WORDS));
export const langCodes = (contents: object): string => Object.keys(contents).map((l) => l.toUpperCase()).join(" · ");

export function percent(part: number, whole: number): string {
  if (!whole) return "–";
  const value = (part / whole) * 100;
  return `${value >= 10 || value === 0 ? Math.round(value) : value.toFixed(1)}%`;
}

const TAG_WORDS: Record<string, { label: readonly [string, string, string]; contact: readonly [string, string, string] | null }> = {
  first_name: { label: ["First name", "الاسم الأول", "Ad"], contact: ["The first word of the contact's name", "أول كلمة من اسم جهة الاتصال", "Kişinin adının ilk sözcüğü"] },
  name: { label: ["Full name", "الاسم الكامل", "Ad soyad"], contact: ["The contact's name", "اسم جهة الاتصال", "Kişinin adı"] },
  email: { label: ["Email", "البريد الإلكتروني", "E-posta"], contact: ["The contact's address", "بريد جهة الاتصال", "Kişinin adresi"] },
  business_name: { label: ["Business name", "اسم النشاط", "İşletme adı"], contact: ["The contact's company", "شركة جهة الاتصال", "Kişinin şirketi"] },
  app_name: { label: ["App name", "اسم التطبيق", "Uygulama adı"], contact: null },
  plan: { label: ["Plan", "الباقة", "Plan"], contact: null },
  expiry_date: { label: ["Plan end date", "تاريخ انتهاء الباقة", "Plan bitiş tarihi"], contact: null },
  sign_in_link: { label: ["Sign-in link", "رابط تسجيل الدخول", "Giriş bağlantısı"], contact: ["The sign-up page (they have no account yet)", "صفحة إنشاء الحساب (ليس لديه حساب بعد)", "Kayıt sayfası (henüz hesabı yok)"] },
  unsubscribe_link: { label: ["Unsubscribe link", "رابط إلغاء الاشتراك", "Abonelikten çıkma bağlantısı"], contact: ["Their own unsubscribe link", "رابط إلغاء الاشتراك الخاص به", "Kendi abonelikten çıkma bağlantısı"] },
};

/** What each merge tag becomes for an account and for a contact. */
export const mergeTagHelp = (c: AdminContent): Section => ({
  title: c.w("How merge tags fill in", "كيف تُملأ الكلمات المتغيرة", "Değişken alanlar nasıl dolar"),
  text: c.w(
    "Write {{first_name}} to put in each person's value, or {{first_name|there}} to write “there” when they have none. Contacts have no Yallapp account, so the tags marked “accounts only” are empty for them: give those a default, or leave them out of emails that go to contacts.",
    "اكتب {{first_name}} ليظهر اسم كل شخص، أو {{first_name|صديقنا}} لتظهر كلمة «صديقنا» إذا لم يكن له اسم. جهات الاتصال ليس لديها حساب في Yallapp، لذلك الكلمات المكتوب أمامها «للحسابات فقط» تكون فارغة لديهم: ضع لها بديلًا، أو لا تستخدمها في الرسائل الموجهة إلى جهات الاتصال.",
    "Her kişinin değerini koymak için {{first_name}} yazın; değeri yoksa başka bir sözcük görünsün istiyorsanız {{first_name|dostumuz}} yazın. Kişilerin Yallapp hesabı yoktur; bu yüzden “yalnızca hesaplar” yazan alanlar onlarda boş kalır: bunlara bir varsayılan verin veya kişilere giden e-postalarda kullanmayın.",
  ),
  table: {
    columns: [{ label: c.w("Tag", "الكلمة", "Alan") }, { label: c.w("Accounts", "الحسابات", "Hesaplar") }, { label: c.w("Contacts", "جهات الاتصال", "Kişiler") }],
    rows: MERGE_TAGS.map((t) => {
      const words = TAG_WORDS[t.tag]!;
      return { cells: [`{{${t.tag}}}`, c.w(...words.label), words.contact ? c.w(...words.contact) : c.w("Empty (accounts only): the default after | shows", "فارغة (للحسابات فقط): يظهر البديل المكتوب بعد |", "Boş (yalnızca hesaplar): | işaretinden sonraki varsayılan görünür")] };
    }),
  },
});
export const tagsHint = (c: AdminContent, before?: string): string => [before, c.w("Merge tags work here, like {{first_name|there}}.", "يمكنك استخدام الكلمات المتغيرة هنا، مثل {{first_name|صديقنا}}.", "Burada değişken alanlar çalışır, örneğin {{first_name|dostumuz}}.")].filter(Boolean).join(" ");

export function contactTagsNote(c: AdminContent, contents: unknown): string | null {
  const tags = accountOnlyTagsWithoutDefault(JSON.stringify(contents));
  if (!tags.length) return null;
  const names = tags.map((t) => `{{${t}}}`).join(", ");
  return c.w(
    `Contacts have no account, so ${names} ${tags.length === 1 ? "is" : "are"} empty for them. Give ${tags.length === 1 ? "it" : "them"} a default, like {{${tags[0]}|…}}.`,
    `جهات الاتصال ليس لديها حساب، لذلك تكون ${names} فارغة لديهم. ضع بديلًا مثل {{${tags[0]}|…}}.`,
    `Kişilerin hesabı yoktur; bu yüzden ${names} onlarda boş kalır. Bir varsayılan verin, örneğin {{${tags[0]}|…}}.`,
  );
}

export const CAMPAIGN_SAYS: readonly Says[] = [
  // Campaigns
  ["This campaign no longer exists.", "هذه الحملة لم تعد موجودة.", "Bu kampanya artık yok."],
  ["This campaign has started: duplicate it to change it.", "بدأ إرسال هذه الحملة. انسخها لتعدّل النسخة.", "Bu kampanya başladı: değiştirmek için kopyalayın."],
  ["The reply-to address isn't an email address.", "عنوان الرد ليس بريدًا إلكترونيًا صحيحًا.", "Yanıt adresi bir e-posta adresi değil."],
  ["Campaign saved.", "تم حفظ الحملة.", "Kampanya kaydedildi."],
  ["Save the campaign first.", "احفظ الحملة أولًا.", "Önce kampanyayı kaydedin."],
  ["Write at least one email address.", "اكتب بريدًا إلكترونيًا واحدًا على الأقل.", "En az bir e-posta adresi yazın."],
  ["Write a subject and the email first.", "اكتب عنوان الرسالة ونصها أولًا.", "Önce konuyu ve e-postayı yazın."],
  ["The test didn't go: {}", "لم تُرسل رسالة التجربة: {}", "Deneme gönderilemedi: {}"],
  ["Test sent. Check the inbox (and its spam folder).", "أُرسلت رسالة التجربة. راجع البريد الوارد ومجلد الرسائل المزعجة.", "Deneme gönderildi. Gelen kutusuna (ve spam klasörüne) bakın."],
  ["Fix these before sending.", "أصلح هذه الملاحظات قبل الإرسال.", "Göndermeden önce bunları düzeltin."],
  ["This campaign has already started.", "بدأ إرسال هذه الحملة بالفعل.", "Bu kampanya zaten başladı."],
  ["Sending. The report shows it as it goes.", "بدأ الإرسال. تابع التقدم في التقرير.", "Gönderiliyor. Rapor ilerledikçe gösterir."],
  ["Pick the date and time.", "اختر التاريخ والوقت.", "Tarih ve saati seçin."],
  ["Pick a time at least a minute from now.", "اختر وقتًا بعد دقيقة من الآن على الأقل.", "En az bir dakika sonrası için bir zaman seçin."],
  ["Pick a time within the next year.", "اختر وقتًا خلال سنة من الآن.", "Önümüzdeki bir yıl içinde bir zaman seçin."],
  ["That time zone isn't known.", "هذه المنطقة الزمنية غير معروفة.", "Bu saat dilimi bilinmiyor."],
  ["Scheduled. It goes by itself at that time.", "تمت الجدولة. ستُرسل تلقائيًا في هذا الوقت.", "Planlandı. O saatte kendiliğinden gider."],
  ["It isn't scheduled any more.", "لم تعد مجدولة.", "Artık planlı değil."],
  ["Taken off the schedule: it's a draft again.", "أُلغيت الجدولة وعادت الحملة مسودة.", "Plandan çıkarıldı: yeniden taslak."],
  ["It isn't sending.", "ليست قيد الإرسال.", "Gönderilmiyor."],
  ["Paused.", "توقف الإرسال مؤقتًا.", "Duraklatıldı."],
  ["It isn't paused.", "ليست متوقفة مؤقتًا.", "Duraklatılmış değil."],
  ["Sending again.", "استؤنف الإرسال.", "Gönderim sürüyor."],
  ["It has already finished.", "انتهت بالفعل.", "Zaten bitti."],
  ["Cancelled. Nobody else gets it.", "أُلغيت الحملة، ولن تصل إلى أحد آخر.", "İptal edildi. Başka kimseye gitmez."],
  ["Duplicated: the copy is a draft.", "تم النسخ، والنسخة مسودة.", "Kopyalandı: kopya bir taslaktır."],
  ["Cancel or finish it first.", "ألغها أو انتظر حتى تنتهي أولًا.", "Önce iptal edin veya bitmesini bekleyin."],
  ["Archived.", "نُقلت إلى الأرشيف.", "Arşivlendi."],
  ["Restored.", "أُعيدت من الأرشيف.", "Geri alındı."],
  ["Only drafts can be deleted. Archive it instead.", "يمكن حذف المسودات فقط. انقلها إلى الأرشيف بدلًا من ذلك.", "Yalnızca taslaklar silinebilir. Bunun yerine arşivleyin."],
  ["Deleted.", "تم الحذف.", "Silindi."],
  ["Choose a template.", "اختر تصميمًا.", "Bir şablon seçin."],
  ["That template isn't there.", "هذا التصميم غير موجود.", "Bu şablon yok."],
  ["The campaign is made from this design.", "أُنشئت حملة من هذا التصميم.", "Kampanya bu tasarımdan oluşturuldu."],
  // What stops it from going
  ["Give the campaign a name.", "اكتب اسمًا للحملة.", "Kampanyaya bir ad verin."],
  ["The main language has no email yet.", "لا توجد رسالة باللغة الأساسية بعد.", "Ana dilde henüz e-posta yok."],
  ["Write a subject.", "اكتب عنوان الرسالة.", "Bir konu yazın."],
  ["The email has no blocks.", "الرسالة فارغة.", "E-postada blok yok."],
  ["The email's HTML is empty.", "كود HTML الخاص بالرسالة فارغ.", "E-postanın HTML'i boş."],
  ["Replace {}: Yallapp can't fill it in.", "استبدل {}: لا يستطيع Yallapp ملأها.", "{} yerine gerçek metni yazın: Yallapp bunu dolduramaz."],
  ["Replace {}: Yallapp can't fill them in.", "استبدل {}: لا يستطيع Yallapp ملأها.", "{} yerine gerçek metinleri yazın: Yallapp bunları dolduramaz."],
  ["The email is {} KB; Gmail cuts emails past about 100 KB. Make it shorter.", "حجم الرسالة {} كيلوبايت، وGmail يقطع الرسائل الأكبر من حوالي 100 كيلوبايت. اختصرها.", "E-posta {} KB; Gmail yaklaşık 100 KB'ı aşan e-postaları keser. Kısaltın."],
  // Editing
  ["From {} to {}.", "من {} إلى {}.", "{} ile {} arasında."],
  ["The email couldn't be read. Nothing was saved.", "تعذرت قراءة الرسالة، ولم يُحفظ شيء.", "E-posta okunamadı. Hiçbir şey kaydedilmedi."],
  ["That block isn't there any more.", "هذا الجزء لم يعد موجودًا.", "Bu blok artık yok."],
  ["A color like #0E0D24.", "لون مثل ‎#0E0D24.", "#0E0D24 gibi bir renk."],
  ["Choose a language.", "اختر لغة.", "Bir dil seçin."],
  ["The main language can't be removed.", "لا يمكن حذف اللغة الأساسية.", "Ana dil kaldırılamaz."],
  ["An email can have 200 blocks, a column 20.", "تتسع الرسالة إلى 200 جزء، والعمود إلى 20.", "Bir e-postada 200, bir sütunda 20 blok olabilir."],
  ["Saved.", "تم الحفظ.", "Kaydedildi."],
  ["Added. Open it to write its content.", "تمت الإضافة. افتحه لكتابة محتواه.", "Eklendi. İçeriğini yazmak için açın."],
  ["Duplicated.", "تم النسخ.", "Kopyalandı."],
  ["There is nothing to undo.", "لا يوجد ما يمكن التراجع عنه.", "Geri alınacak bir şey yok."],
  ["There is nothing to redo.", "لا يوجد ما يمكن إعادته.", "Yinelenecek bir şey yok."],
  ["The last change is undone.", "تم التراجع عن آخر تعديل.", "Son değişiklik geri alındı."],
  ["The change is back.", "أُعيد التعديل.", "Değişiklik geri geldi."],
  ["The email is its HTML now.", "أصبحت الرسالة بكود HTML.", "E-posta artık HTML."],
  ["The email is made of blocks again.", "عادت الرسالة إلى الأجزاء.", "E-posta yeniden bloklardan oluşuyor."],
  ["Yallapp's colors are back.", "عادت ألوان Yallapp.", "Yallapp'ın renkleri geri geldi."],
  ["Saved in Templates. It's there for your next campaigns.", "حُفظ في التصاميم، وستجده في حملاتك القادمة.", "Şablonlara kaydedildi. Sonraki kampanyalarınızda orada."],
  ["The template has no email.", "التصميم لا يحتوي على رسالة.", "Şablonda e-posta yok."],
  ["Choose a picture.", "اختر صورة.", "Bir görsel seçin."],
  ["The picture is over 5 MB. Make it smaller.", "الصورة أكبر من 5 ميجابايت. صغّرها.", "Görsel 5 MB'ın üzerinde. Küçültün."],
  ["Use a PNG, JPEG or GIF picture (inboxes don't all show the others).", "استخدم صورة PNG أو JPEG أو GIF، لأن بعض برامج البريد لا تعرض غيرها.", "PNG, JPEG veya GIF görsel kullanın (gelen kutularının hepsi diğerlerini göstermez)."],
  // Audiences and addresses
  ["The audience is saved.", "تم حفظ الجمهور.", "Hedef kitle kaydedildi."],
  ["Choose an audience.", "اختر جمهورًا محفوظًا.", "Bir hedef kitle seçin."],
  ["Write its name.", "اكتب اسمه.", "Adını yazın."],
  ["That isn't an email address.", "هذا ليس بريدًا إلكترونيًا صحيحًا.", "Bu bir e-posta adresi değil."],
  ["No campaign goes to this address now.", "لن تصل أي حملة إلى هذا العنوان.", "Artık bu adrese kampanya gitmez."],
  ["Campaigns can go to this address again.", "يمكن أن تصل الحملات إلى هذا العنوان من جديد.", "Bu adrese yeniden kampanya gidebilir."],
  ["This person unsubscribed. Only they can subscribe again, from the email's link or their account's settings.", "هذا الشخص ألغى الاشتراك. هو فقط من يستطيع الاشتراك من جديد، من رابط الرسالة أو إعدادات حسابه.", "Bu kişi abonelikten çıktı. Yalnızca kendisi, e-postadaki bağlantıdan veya hesap ayarlarından yeniden abone olabilir."],
  ["This address bounced. Allow it only if you're sure.", "ارتدت رسالة من هذا العنوان. اسمح به فقط إذا كنت متأكدًا.", "Bu adresten e-posta geri döndü. Yalnızca eminseniz izin verin."],
  ["This address marked an email as spam. Allow it only if you're sure.", "أبلغ صاحب هذا العنوان أن إحدى الرسائل مزعجة. اسمح به فقط إذا كنت متأكدًا.", "Bu adres bir e-postayı spam olarak işaretledi. Yalnızca eminseniz izin verin."],
  // Contacts
  ["Check the highlighted fields.", "راجع الحقول المحددة.", "İşaretli alanları kontrol edin."],
  ["Write the email address.", "اكتب البريد الإلكتروني.", "E-posta adresini yazın."],
  ["Keep the name under {} characters.", "اجعل الاسم أقل من {} حرفًا.", "Adı {} karakterin altında tutun."],
  ["Keep the company under {} characters.", "اجعل اسم الشركة أقل من {} حرفًا.", "Şirketi {} karakterin altında tutun."],
  ["Choose English, Arabic or Turkish.", "اختر الإنجليزية أو العربية أو التركية.", "İngilizce, Arapça veya Türkçe seçin."],
  ["Choose a country from the list.", "اختر دولة من القائمة.", "Listeden bir ülke seçin."],
  ["Choose where you know them from.", "اختر من أين تعرفهم.", "Onları nereden tanıdığınızı seçin."],
  ["Write where you know them from.", "اكتب من أين تعرفهم.", "Onları nereden tanıdığınızı yazın."],
  ["Keep where they're from under {} characters.", "اجعل هذا النص أقل من {} حرفًا.", "Bu metni {} karakterin altında tutun."],
  ["Tick “These people are our customers or business contacts, or agreed to receive our emails” to add them.", "فعّل الإقرار «هؤلاء عملاؤنا أو معارفنا في العمل، أو وافقوا على استلام رسائلنا» لإضافتهم.", "Eklemek için “Bu kişiler müşterilerimiz veya iş bağlantılarımız ya da e-postalarımızı almayı kabul etti” seçeneğini işaretleyin."],
  ["{} has a Yallapp account: campaigns to accounts reach it, so it isn't added as a contact.", "لدى {} حساب في Yallapp، وتصله الحملات الموجهة إلى الحسابات، لذلك لا يُضاف كجهة اتصال.", "{} bir Yallapp hesabına sahip: hesaplara giden kampanyalar ona ulaşır, bu yüzden kişi olarak eklenmez."],
  ["{} has a Yallapp account.", "لدى {} حساب في Yallapp.", "{} bir Yallapp hesabına sahip."],
  ["Has a Yallapp account.", "لديه حساب في Yallapp.", "Yallapp hesabı var."],
  ["{} is a contact already.", "{} موجود بالفعل في جهات الاتصال.", "{} zaten kişilerde."],
  ["Already a contact.", "موجود بالفعل في جهات الاتصال.", "Zaten kişilerde."],
  ["{} is another contact's address.", "{} مسجل لجهة اتصال أخرى.", "{} başka bir kişinin adresi."],
  ["Another contact has it.", "مسجل لجهة اتصال أخرى.", "Başka bir kişide var."],
  ["This contact no longer exists.", "جهة الاتصال هذه لم تعد موجودة.", "Bu kişi artık yok."],
  ["Contact added.", "تمت إضافة جهة الاتصال.", "Kişi eklendi."],
  ["Contact saved.", "تم حفظ جهة الاتصال.", "Kişi kaydedildi."],
  ["Write a tag.", "اكتب وسمًا.", "Bir etiket yazın."],
  ["Tagged {} contacts.", "أُضيف الوسم إلى {} من جهات الاتصال.", "{} kişi etiketlendi."],
  ["Untagged {} contacts.", "أُزيل الوسم من {} من جهات الاتصال.", "{} kişiden etiket kaldırıldı."],
  ["Deleted {} contacts.", "تم حذف {} من جهات الاتصال.", "{} kişi silindi."],
  ["The file is over 2 MB. Split it into smaller files.", "الملف أكبر من 2 ميجابايت. قسّمه إلى ملفات أصغر.", "Dosya 2 MB'ın üzerinde. Daha küçük dosyalara bölün."],
  ["The file isn't UTF-8 text. In Excel, save it as “CSV UTF-8 (comma delimited)”.", "الملف ليس نصًا بترميز UTF-8. من Excel احفظه بصيغة «CSV UTF-8 (comma delimited)».", "Dosya UTF-8 metni değil. Excel'de “CSV UTF-8 (comma delimited)” olarak kaydedin."],
  ["The file is empty.", "الملف فارغ.", "Dosya boş."],
  ["Choose the file.", "اختر الملف.", "Dosyayı seçin."],
  ["Paste at least one contact.", "الصق جهة اتصال واحدة على الأقل.", "En az bir kişi yapıştırın."],
  ["The first row must name the columns (email, name, company, language, country, tags). It looks like a contact: add a row of column names above it.", "يجب أن يحتوي الصف الأول على أسماء الأعمدة (email, name, company, language, country, tags). يبدو أنه جهة اتصال: أضف فوقه صفًا بأسماء الأعمدة.", "İlk satır sütun adları olmalı (email, name, company, language, country, tags). Bir kişiye benziyor: üstüne sütun adlarını içeren bir satır ekleyin."],
  ["No email column: the first row must name the columns, one of them email.", "لا يوجد عمود email: يجب أن يحتوي الصف الأول على أسماء الأعمدة ومنها email.", "email sütunu yok: ilk satır, biri email olan sütun adları olmalı."],
  ["That's {} rows: import up to {} at a time.", "عدد الصفوف {}، والحد الأقصى في المرة الواحدة {}.", "{} satır var: bir seferde en fazla {} satır aktarın."],
  ["No new contacts to add.", "لا توجد جهات اتصال جديدة لإضافتها.", "Eklenecek yeni kişi yok."],
  ["Added {} contacts.", "تمت إضافة {} من جهات الاتصال.", "{} kişi eklendi."],
  ["Added {} contacts. {} rows weren't added (already contacts, accounts, listed twice or with problems).", "تمت إضافة {} من جهات الاتصال. لم يُضف {} من الصفوف (موجودة بالفعل، أو لها حسابات، أو مكررة، أو بها أخطاء).", "{} kişi eklendi. {} satır eklenmedi (zaten kişi, hesap, iki kez listelenmiş veya sorunlu)."],
  // The check of an import, row by row
  ["No email address", "لا يوجد بريد إلكتروني", "E-posta adresi yok"],
  ["“{}” isn't an email address", "«{}» ليس بريدًا إلكترونيًا", "“{}” bir e-posta adresi değil"],
  ["The name is over {} characters", "الاسم أطول من {} حرفًا", "Ad {} karakterden uzun"],
  ["The company is over {} characters", "اسم الشركة أطول من {} حرفًا", "Şirket {} karakterden uzun"],
  ["Unknown language “{}”: use en, ar or tr", "لغة غير معروفة «{}»: استخدم en أو ar أو tr", "Bilinmeyen dil “{}”: en, ar veya tr kullanın"],
  ["Unknown country “{}”: use a two-letter code like EG or TR", "دولة غير معروفة «{}»: استخدم رمزًا من حرفين مثل EG أو TR", "Bilinmeyen ülke “{}”: EG veya TR gibi iki harfli bir kod kullanın"],
  ["Listed again (first on line {})", "مكرر (ورد أولًا في السطر {})", "Yeniden listelenmiş (ilk olarak {}. satırda)"],
  ["Has a Yallapp account: campaigns to accounts reach them", "لديه حساب في Yallapp: تصله الحملات الموجهة إلى الحسابات", "Yallapp hesabı var: hesaplara giden kampanyalar ona ulaşır"],
  ["Already a contact", "موجود بالفعل في جهات الاتصال", "Zaten kişilerde"],
];
