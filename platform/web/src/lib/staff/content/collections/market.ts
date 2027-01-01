import type { AdminArea } from "../types";
import { marketDesigners, marketHouse, marketRatings } from "./market-designers";
import { payoutChecks, payouts } from "./market-payouts";
import { marketReview, marketScreens } from "./market-review";
import { marketSales } from "./market-sales";

/** 326 Admin › Studio Market. */
export const marketArea: AdminArea = {
  collections: [marketReview, marketScreens, marketDesigners, marketRatings, marketHouse, marketSales, payouts, payoutChecks],
  says: [
    ["Write the notes to the designer: what needs a change.", "اكتب ملاحظاتك للمصمم: ما الذي يحتاج إلى تعديل.", "Tasarımcıya notları yazın: neyin değişmesi gerekiyor."],
    ["Keep the notes to 4,000 characters.", "اجعل الملاحظات في حدود 4000 حرف.", "Notlar en fazla 4.000 karakter olabilir."],
    ["Keep the team note to 2,000 characters.", "اجعل ملاحظة الفريق في حدود 2000 حرف.", "Ekip notu en fazla 2.000 karakter olabilir."],
    ["This template isn't waiting for a review anymore.", "هذا القالب لم يعد بانتظار المراجعة.", "Bu şablon artık inceleme beklemiyor."],
    ["Approved and published. The designer was emailed.", "قُبل القالب ونُشر، وأُبلغ المصمم بالبريد.", "Onaylandı ve yayınlandı. Tasarımcıya e-posta gönderildi."],
    ["Changes requested. The designer was emailed with your notes.", "طُلبت التعديلات، وأُرسلت ملاحظاتك إلى المصمم بالبريد.", "Değişiklik istendi. Notlarınız tasarımcıya e-postayla gönderildi."],
    ["Approved. The photo and line show on the designer's page.", "قُبلت الصورة والنبذة وتظهران الآن في صفحة المصمم.", "Onaylandı. Fotoğraf ve satır tasarımcının sayfasında görünüyor."],
    ["Declined. The designer sees your note in their profile.", "رُفضت، ويرى المصمم ملاحظتك في ملفه.", "Reddedildi. Tasarımcı notunuzu profilinde görür."],
    ["The page is locked: it doesn't open and isn't in the sitemap. Their templates stay on the market.", "الصفحة مقفلة: لا تفتح ولا تظهر في خريطة الموقع، وتبقى قوالب المصمم في السوق.", "Sayfa kilitlendi: açılmaz ve site haritasında yer almaz. Şablonları pazarda kalır."],
    ["The page opens again.", "عادت الصفحة للعمل.", "Sayfa yeniden açık."],
    ["The rating is hidden from the pages and the averages.", "أُخفي التقييم من الصفحات ومن المتوسط.", "Değerlendirme sayfalardan ve ortalamalardan gizlendi."],
    ["The rating shows again.", "عاد التقييم للظهور.", "Değerlendirme yeniden görünüyor."],
    ["That changed meanwhile. Look again.", "تغيّر هذا في هذه الأثناء. راجعه من جديد.", "Bu sırada değişti. Yeniden bakın."],
    ["Yallapp's own page isn't made yet: create the demo apps in Admin › Demo apps first.", "صفحة Yallapp لم تُنشأ بعد: أنشئ التطبيقات التجريبية أولًا.", "Yallapp'in kendi sayfası henüz yok: önce demo uygulamaları oluşturun."],
    ["Saved. Yallapp's page shows it now.", "تم الحفظ، ويظهر الآن في صفحة Yallapp.", "Kaydedildi. Yallapp'in sayfasında şimdi görünüyor."],
    ["The uploaded photo is removed: Yallapp's page shows the Yallapp logo.", "حُذفت الصورة المرفوعة، وتعرض صفحة Yallapp شعارها.", "Yüklenen fotoğraf kaldırıldı: Yallapp'in sayfasında Yallapp logosu görünür."],
    ["Choose a PNG or JPEG photo up to 2 MB.", "اختر صورة PNG أو JPEG حتى 2 ميجابايت.", "En fazla 2 MB PNG veya JPEG fotoğraf seçin."],
    ["Keep the line about you to 400 characters.", "اجعل النبذة في حدود 400 حرف.", "Tanıtım satırı en fazla 400 karakter olabilir."],
    ["The end date was changed.", "تغيّر تاريخ الانتهاء.", "Bitiş tarihi değiştirildi."],
    ["Enter the date and time the plan ends, in UTC.", "أدخل تاريخ ووقت انتهاء الخطة بتوقيت UTC.", "Planın biteceği tarih ve saati UTC olarak girin."],
    ["That licence has no end to change.", "هذا الترخيص ليس له تاريخ انتهاء لتغييره.", "Bu lisansın değiştirilecek bir bitişi yok."],
    ["No payout was due.", "لا توجد تحويلات مستحقة.", "Ödenecek bir şey yoktu."],
    ["Prepared {}: download the bank file, send the transfers from Yallapp's bank, then mark each one sent. Some balances changed meanwhile: they're left for the next try.", "تم التجهيز: نزّل ملف البنك، وأرسل التحويلات من بنك Yallapp، ثم سجّل كل تحويل كمُرسل. تغيّرت بعض الأرصدة في هذه الأثناء وتُركت للمحاولة التالية.", "Hazırlandı: banka dosyasını indirin, havaleleri Yallapp'in bankasından gönderin, sonra her birini gönderildi olarak işaretleyin. Bu sırada bazı bakiyeler değişti: bir sonraki denemeye bırakıldı."],
    ["Prepared {}: download the bank file, send the transfers from Yallapp's bank, then mark each one sent.", "تم التجهيز: نزّل ملف البنك، وأرسل التحويلات من بنك Yallapp، ثم سجّل كل تحويل كمُرسل.", "Hazırlandı: banka dosyasını indirin, havaleleri Yallapp'in bankasından gönderin, sonra her birini gönderildi olarak işaretleyin."],
    ["Enter the bank's reference for the transfer, 3 to 64 characters.", "أدخل الرقم المرجعي للتحويل من البنك، من 3 إلى 64 حرفًا.", "Havalenin banka referansını girin, 3 ile 64 karakter arası."],
    ["Enter the day the bank sent it, not before it was prepared nor in the future.", "أدخل يوم إرسال البنك للتحويل، ليس قبل تجهيزه ولا في المستقبل.", "Bankanın gönderdiği günü girin; hazırlanmadan önce veya gelecekte olamaz."],
    ["Say why it wasn't sent, 3 to 500 characters.", "اكتب سبب عدم الإرسال، من 3 إلى 500 حرف.", "Neden gönderilmediğini yazın, 3 ile 500 karakter arası."],
    ["This payout isn't waiting to be sent any more.", "هذا التحويل لم يعد بانتظار الإرسال.", "Bu ödeme artık gönderilmeyi beklemiyor."],
    ["This payout isn't there any more. Reload the page.", "هذا التحويل لم يعد موجودًا. حدّث الصفحة.", "Bu ödeme artık yok. Sayfayı yenileyin."],
    ["Marked as sent. The designer was emailed a receipt.", "سُجّل كمُرسل، وأُرسل إيصال إلى المصمم بالبريد.", "Gönderildi olarak işaretlendi. Tasarımcıya makbuz e-postayla gönderildi."],
    ["Cancelled. The amount is back in the designer's balance.", "أُلغي التحويل وعاد المبلغ إلى رصيد المصمم.", "İptal edildi. Tutar tasarımcının bakiyesine döndü."],
    ["These checks aren't there any more. Reload the page.", "هذه البيانات لم تعد موجودة. حدّث الصفحة.", "Bu kontroller artık yok. Sayfayı yenileyin."],
    ["Write what the designer should fix, 3 to 1000 characters.", "اكتب ما يجب على المصمم تصحيحه، من 3 إلى 1000 حرف.", "Tasarımcının neyi düzeltmesi gerektiğini yazın, 3 ile 1000 karakter arası."],
    ["The designer changed these meanwhile: look at them again.", "غيّر المصمم هذه البيانات في هذه الأثناء: راجعها من جديد.", "Tasarımcı bunları bu sırada değiştirdi: yeniden bakın."],
    ["Approved. Their payouts can go out; they were emailed.", "قُبلت البيانات ويمكن إرسال التحويلات، وأُبلغ المصمم بالبريد.", "Onaylandı. Ödemeleri gönderilebilir; kendisine e-posta gönderildi."],
    ["Sent back to the designer with your note; they were emailed.", "أُعيدت إلى المصمم مع ملاحظتك، وأُبلغ بالبريد.", "Notunuzla tasarımcıya geri gönderildi; kendisine e-posta gönderildi."],
  ],
  pages: { market: "market", "market/designers": "market-designers", "market/sales": "market-sales", "market/payouts": "payouts", "market/payouts/checks": "payout-checks" },
};
