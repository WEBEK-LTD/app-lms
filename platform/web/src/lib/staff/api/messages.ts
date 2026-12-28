import type { Lang } from "@/i18n/config";

/** 301 What the team's API says, in Arabic and Turkish, by its English words. `{0}` is a server's name, a file's or an address, `{1}` a port, `{2}` the end of the sentence. */
const TEXTS: readonly [string, string, string][] = [
  ["Attach up to 10 files.", "أرفق حتى 10 ملفات.", "En fazla 10 dosya ekleyin."],
  ["Check the addresses: one isn't right.", "راجع العناوين: أحدها غير صحيح.", "Adresleri kontrol edin: biri doğru değil."],
  ["Choose what to do with the call.", "اختر ما تريد فعله بالمكالمة.", "Görüşmeyle ne yapılacağını seçin."],
  ["Enter the incoming server's name, like mail.example.com.", "اكتب اسم سيرفر الاستقبال، مثل mail.example.com.", "Gelen sunucunun adını yazın, örneğin mail.example.com."],
  ["Enter the mailbox's address, like info@example.com.", "اكتب عنوان البريد، مثل info@example.com.", "Posta kutusunun adresini yazın, örneğin info@example.com."],
  ["Enter the mailbox's password.", "اكتب كلمة مرور البريد.", "Posta kutusunun şifresini yazın."],
  ["Enter the outgoing server's name, like mail.example.com.", "اكتب اسم سيرفر الإرسال، مثل mail.example.com.", "Giden sunucunun adını yazın, örneğin mail.example.com."],
  ["Enter the times like 22:00 and 08:00.", "اكتب الوقتين مثل 22:00 و08:00.", "Saatleri 22:00 ve 08:00 gibi yazın."],
  ["Enter the username, usually the whole address.", "اكتب اسم المستخدم، وهو عادةً العنوان كاملًا.", "Kullanıcı adını yazın, genellikle adresin tamamıdır."],
  ["Enter who it goes to.", "اكتب لمن ترسلها.", "Kime gideceğini yazın."],
  ["Give it a name.", "اكتب له اسمًا.", "Bir ad verin."],
  ["Keep the notes under 5,000 characters.", "اجعل الملاحظات أقل من 5,000 حرف.", "Notlar 5.000 karakterden kısa olsun."],
  ["Keep the signature under 2,000 characters.", "اجعل التوقيع أقل من 2,000 حرف.", "İmza 2.000 karakterden kısa olsun."],
  ["Microsoft 365 and Outlook.com don't take a password here any more, so this mailbox can't be connected.", "لم يعد Microsoft 365 وOutlook.com يقبلان كلمة مرور هنا، فلا يمكن ربط هذا البريد.", "Microsoft 365 ve Outlook.com artık burada şifre kabul etmiyor, bu yüzden bu posta kutusu bağlanamaz."],
  ["No more mailboxes can be connected.", "لا يمكن ربط المزيد من صناديق البريد.", "Daha fazla posta kutusu bağlanamaz."],
  ["Send the phone's push token.", "أرسل رمز إشعارات الهاتف.", "Telefonun bildirim anahtarını gönderin."],
  ["Send to 50 addresses at most.", "أرسل إلى 50 عنوانًا على الأكثر.", "En fazla 50 adrese gönderin."],
  ["Send true or false for each kind of notification.", "أرسل true أو false لكل نوع إشعار.", "Her bildirim türü için true veya false gönderin."],
  ["Someone on the team answered this conversation while you were writing.", "ردّ شخص من الفريق على هذه المحادثة وأنت تكتب.", "Siz yazarken ekipten biri bu konuşmayı yanıtladı."],
  ["The attachments are too large together. Send without them.", "المرفقات كبيرة معًا. أرسل بدونها.", "Ekler birlikte çok büyük. Onlar olmadan gönderin."],
  ["The attachments are too large: 4 MB together at most.", "المرفقات كبيرة: 4 ميجابايت معًا على الأكثر.", "Ekler çok büyük: birlikte en fazla 4 MB."],
  ["The email is too long.", "الرسالة طويلة جدًا.", "E-posta çok uzun."],
  ["The mail server refused the username or password. Gmail, Yandex and Zoho need an app password here.", "رفض سيرفر البريد اسم المستخدم أو كلمة المرور. يحتاج Gmail وYandex وZoho إلى كلمة مرور تطبيقات هنا.", "Posta sunucusu kullanıcı adını veya şifreyi kabul etmedi. Gmail, Yandex ve Zoho burada uygulama şifresi ister."],
  ["The sending server refused the username or password. Gmail, Yandex and Zoho need an app password here.", "رفض سيرفر الإرسال اسم المستخدم أو كلمة المرور. يحتاج Gmail وYandex وZoho إلى كلمة مرور تطبيقات هنا.", "Giden sunucu kullanıcı adını veya şifreyi kabul etmedi. Gmail, Yandex ve Zoho burada uygulama şifresi ister."],
  ["The mailbox couldn't be checked. It's tried again by itself.", "تعذّر فحص البريد. ستُعاد المحاولة تلقائيًا.", "Posta kutusu kontrol edilemedi. Kendiliğinden yeniden denenir."],
  ["The sending server didn't accept this email: an address may be wrong, or the mailbox may not send now.", "لم يقبل سيرفر الإرسال هذه الرسالة: ربما أحد العناوين خطأ، أو لا يستطيع البريد الإرسال الآن.", "Giden sunucu bu e-postayı kabul etmedi: bir adres yanlış olabilir veya kutu şu anda gönderemiyor olabilir."],
  ["The server or username changed: type the password again.", "تغيّر السيرفر أو اسم المستخدم: اكتب كلمة المرور من جديد.", "Sunucu veya kullanıcı adı değişti: şifreyi yeniden yazın."],
  ["There are 100 ready answers already. Remove one first.", "يوجد 100 رد جاهز بالفعل. احذف واحدًا أولًا.", "Zaten 100 hazır yanıt var. Önce birini silin."],
  ["This attachment is too large to open here. Open it in your mailbox's webmail.", "هذا المرفق أكبر من أن يُفتح هنا. افتحه من موقع البريد.", "Bu ek burada açılamayacak kadar büyük. Posta kutunuzun web sayfasından açın."],
  ["This attachment isn't on the mail server any more.", "لم يعد هذا المرفق على سيرفر البريد.", "Bu ek artık posta sunucusunda değil."],
  ["This build is still going. It can be closed once it has stopped.", "هذه النسخة ما زالت تعمل. يمكن إغلاقها بعد أن تتوقف.", "Bu derleme hâlâ sürüyor. Durduktan sonra kapatılabilir."],
  ["This call isn't there any more.", "لم تعد هذه المكالمة موجودة.", "Bu görüşme artık yok."],
  ["The manager has another call at that time.", "لدى المدير مكالمة أخرى في هذا الوقت.", "Yöneticinin o saatte başka bir görüşmesi var."],
  ["Enter the new day and time, like 2026-11-20 and 14:30.", "اكتب اليوم والوقت الجديدين، مثل 2026-11-20 و14:30.", "Yeni günü ve saati yazın, örneğin 2026-11-20 ve 14:30."],
  ["This email is being sent. Look in Sent before you send it again.", "هذه الرسالة قيد الإرسال. راجع المرسل قبل أن ترسلها مرة أخرى.", "Bu e-posta gönderiliyor. Yeniden göndermeden önce Gönderilenler'e bakın."],
  ["This email was sent already.", "أُرسلت هذه الرسالة بالفعل.", "Bu e-posta zaten gönderildi."],
  ["This mailbox has no such folder on its server.", "لا يوجد هذا المجلد على سيرفر هذا البريد.", "Bu posta kutusunun sunucusunda böyle bir klasör yok."],
  ["This mailbox is connected already.", "هذا البريد مربوط بالفعل.", "Bu posta kutusu zaten bağlı."],
  ["This mailbox is turned off.", "هذا البريد متوقف.", "Bu posta kutusu kapalı."],
  ["This person doesn't use this mailbox.", "هذا الشخص لا يستخدم هذا البريد.", "Bu kişi bu posta kutusunu kullanmıyor."],
  ["Use port 465 or 587.", "استخدم المنفذ 465 أو 587.", "465 veya 587 portunu kullanın."],
  ["Use port 993 or 143.", "استخدم المنفذ 993 أو 143.", "993 veya 143 portunu kullanın."],
  ["Write its text, up to 10,000 characters.", "اكتب نصه، حتى 10,000 حرف.", "Metnini yazın, en fazla 10.000 karakter."],
  ["Write the email first.", "اكتب الرسالة أولًا.", "Önce e-postayı yazın."],
  ["Yallapp's team must use two-step sign-in. Turn it on at yallapp.com.tr, then sign in here.", "على فريق Yallapp استخدام التحقق بخطوتين. فعّله من yallapp.com.tr ثم سجّل الدخول هنا.", "Yallapp ekibi iki adımlı girişi kullanmalıdır. yallapp.com.tr'de açın, sonra buradan giriş yapın."],
  ["You can connect 5 mailboxes of your own.", "يمكنك ربط 5 صناديق بريد خاصة بك.", "Kendinize ait 5 posta kutusu bağlayabilirsiniz."],
  ["Your role on the team doesn't allow this.", "دورك في الفريق لا يسمح بهذا.", "Ekipteki rolünüz buna izin vermiyor."],
  // With a name in them.
  ["{0} looks mistyped. Did you mean {2}?", "يبدو أن {0} مكتوب خطأ. هل تقصد {2}؟", "{0} yanlış yazılmış görünüyor. {2} mi demek istediniz?"],
  ["The sending server refused {0}. Check the address. The server said: {2}", "رفض سيرفر الإرسال {0}. راجع العنوان. رد السيرفر: {2}", "Giden sunucu {0} adresini kabul etmedi. Adresi kontrol edin. Sunucunun yanıtı: {2}"],
  ["The sending server didn't accept this email. The server said: {2}", "لم يقبل سيرفر الإرسال هذه الرسالة. رد السيرفر: {2}", "Giden sunucu bu e-postayı kabul etmedi. Sunucunun yanıtı: {2}"],
  ["We couldn't find the mail server {0}. Check its name.", "لم نجد سيرفر البريد {0}. راجع الاسم.", "{0} posta sunucusunu bulamadık. Adını kontrol edin."],
  ["We couldn't find the sending server {0}. Check its name.", "لم نجد سيرفر الإرسال {0}. راجع الاسم.", "{0} giden sunucusunu bulamadık. Adını kontrol edin."],
  ["{0} points to a private address, which Yallapp doesn't connect to.", "يشير {0} إلى عنوان خاص لا يتصل به Yallapp.", "{0} özel bir adresi gösteriyor; Yallapp ona bağlanmaz."],
  ["The mail server {0} on port {1} refused the connection. Check the port.", "رفض سيرفر البريد {0} الاتصال على المنفذ {1}. راجع المنفذ.", "{0} posta sunucusu {1} portunda bağlantıyı reddetti. Portu kontrol edin."],
  ["The sending server {0} on port {1} refused the connection. Check the port.", "رفض سيرفر الإرسال {0} الاتصال على المنفذ {1}. راجع المنفذ.", "{0} giden sunucusu {1} portunda bağlantıyı reddetti. Portu kontrol edin."],
  ["The secure connection to {0} on port {1} failed: its certificate isn't for this name, or it isn't trusted. Use the server name your host gives for email.", "فشل الاتصال الآمن بـ {0} على المنفذ {1}: شهادته ليست لهذا الاسم أو غير موثوقة. استخدم اسم السيرفر الذي تعطيه لك الاستضافة للبريد.", "{0} ({1} portu) ile güvenli bağlantı kurulamadı: sertifikası bu ada ait değil veya güvenilir değil. Barındırma firmanızın e-posta için verdiği sunucu adını kullanın."],
  ["The mail server {0} on port {1} didn't answer in time.", "لم يردّ سيرفر البريد {0} على المنفذ {1} في الوقت المناسب.", "{0} posta sunucusu {1} portunda zamanında yanıt vermedi."],
  ["The sending server {0} on port {1} didn't answer in time.", "لم يردّ سيرفر الإرسال {0} على المنفذ {1} في الوقت المناسب.", "{0} giden sunucusu {1} portunda zamanında yanıt vermedi."],
  ["The connection to the mail server {0} on port {1} broke. It's tried again by itself.", "انقطع الاتصال بسيرفر البريد {0} على المنفذ {1}. ستُعاد المحاولة تلقائيًا.", "{0} posta sunucusuyla bağlantı ({1} portu) koptu. Kendiliğinden yeniden denenir."],
  ["The connection to the sending server {0} on port {1} broke.", "انقطع الاتصال بسيرفر الإرسال {0} على المنفذ {1}.", "{0} giden sunucusuyla bağlantı ({1} portu) koptu."],
  ['"{0}" couldn\'t be read from the mail server. Send without the attachments, or attach it yourself.', "تعذّرت قراءة «{0}» من سيرفر البريد. أرسل بدون المرفقات، أو أرفقه بنفسك.", "“{0}” posta sunucusundan okunamadı. Ekler olmadan gönderin veya kendiniz ekleyin."],
];

const FILLED = /\{[0-2]\}/;
const exact = new Map(TEXTS.filter(([en]) => !FILLED.test(en)).map((row) => [row[0], row]));
const patterns = TEXTS.filter(([en]) => FILLED.test(en)).map((row) => ({ row, match: new RegExp(`^${row[0].replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace("{0}", "(?<a0>.+?)").replace("{1}", "(?<a1>\\d+)").replace("{2}", "(?<a2>.+)")}$`) }));

/** An English text of the team's API in a language; null when it isn't one of them. */
export function staffText(lang: Lang, english: string): string | null {
  if (lang === "en") return english;
  const at = lang === "ar" ? 1 : 2;
  const known = exact.get(english);
  if (known) return known[at];
  for (const { row, match } of patterns) {
    const found = match.exec(english);
    if (found) return row[at].replace(/\{([0-2])\}/g, (_, i: string) => found.groups?.[`a${i}`] ?? "");
  }
  return null;
}
