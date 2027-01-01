import type { TeamAlert, WatchedJob } from "../../../data/types";
import { JOB_LABEL } from "../../../watch/runs";
import { sayer } from "../says";
import type { AdminContent, Says } from "../types";
import { once } from "./analytics-kit";

/** 326 What the platform's watch, its health check and the Overview call things, in Arabic and Turkish. */
const NAMES: readonly Says[] = [
  ["Daily job", "المهمة اليومية", "Günlük iş"],
  ["Frequent job (every 5 minutes)", "المهمة المتكررة (كل 5 دقائق)", "Sık çalışan iş (5 dakikada bir)"],
  ["API webhooks (every 5 minutes)", "إشعارات API للخوادم (كل 5 دقائق)", "API webhook'ları (5 dakikada bir)"],
  ["Build pipeline (asks for builds)", "خط بناء النسخ (يطلب النسخ)", "Derleme hattı (derleme ister)"],
  ["Encryption keys (moving values to the current key)", "مفاتيح التشفير (نقل القيم إلى المفتاح الحالي)", "Şifreleme anahtarları (değerler güncel anahtara taşınıyor)"],
  ["SEO bot (website titles and descriptions)", "روبوت SEO (عناوين الموقع وأوصافه)", "SEO botu (site başlıkları ve açıklamaları)"],
  ["Pending activation", "بانتظار التفعيل", "Etkinleştirme bekliyor"],
  ["Active", "نشط", "Etkin"],
  ["Expired", "منتهٍ", "Süresi doldu"],
  ["Suspended", "موقوف", "Askıda"],
  // The alerts' titles.
  ["Build {} stopped", "توقفت النسخة {}", "{} derlemesi durdu"],
  ["Build {} waits for the pipeline", "النسخة {} تنتظر خط البناء", "{} derlemesi hattı bekliyor"],
  ["Build {}: GitHub had no Mac for the iPhone app", "النسخة {}: لا يوجد جهاز Mac متاح لدى GitHub لتطبيق iPhone", "{} derlemesi: GitHub'da iPhone uygulaması için Mac yoktu"],
  ["{} crashes more today", "أعطال {} زادت اليوم", "{} bugün daha çok çöküyor"],
  ["Scheduled notifications failed", "فشلت إشعارات مجدولة", "Zamanlanmış bildirimler başarısız oldu"],
  ["A payment is paid but not delivered", "دفعة تم سدادها ولم يُسلَّم مقابلها", "Bir ödeme alındı ama teslim edilmedi"],
  ["{} payments are paid but not delivered", "دفعات تم سدادها ولم يُسلَّم مقابلها: {}", "{} ödeme alındı ama teslim edilmedi"],
  ["A renewal couldn't be stopped", "تعذّر إيقاف تجديد", "Bir yenileme durdurulamadı"],
  ["{} renewals couldn't be stopped", "تجديدات تعذّر إيقافها: {}", "{} yenileme durdurulamadı"],
  ["A renewal is over 2 days late", "تجديد متأخر أكثر من يومين", "Bir yenileme 2 günden fazla gecikti"],
  ["{} renewals are over 2 days late", "تجديدات متأخرة أكثر من يومين: {}", "{} yenileme 2 günden fazla gecikti"],
  ["{} asks for a file: {}", "{} يطلب ملفًا: {}", "{} bir dosya istiyor: {}"],
  ["Yallapp's next Firebase project couldn't be made ({})", "تعذّر إنشاء مشروع Firebase التالي لـ Yallapp ({})", "Yallapp'in sonraki Firebase projesi oluşturulamadı ({})"],
  ["Apps are waiting for room in Yallapp's Firebase", "تطبيقات تنتظر مكانًا في Firebase الخاص بـ Yallapp", "Uygulamalar Yallapp'in Firebase'inde yer bekliyor"],
  ["{}: notifications couldn't be pushed", "{}: تعذّر إرسال الإشعارات", "{}: bildirimler gönderilemedi"],
  ["Every publishing account is full", "كل حسابات النشر ممتلئة", "Tüm yayın hesapları dolu"],
  ["{} failed its daily check", "{}: فشل الفحص اليومي", "{} günlük kontrolü geçemedi"],
  ["Studio Market payouts of {} are ready to prepare", "مستحقات سوق الاستوديو ليوم {} جاهزة للتحضير", "{} tarihli Studio Market ödemeleri hazırlanmaya hazır"],
  ["Pushes to Yallapp Business failed", "فشل إرسال إشعارات Yallapp Business", "Yallapp Business bildirimleri başarısız oldu"],
  ["Email campaign “{}” is sending slowly", "حملة البريد «{}» تُرسل ببطء", "“{}” e-posta kampanyası yavaş gönderiliyor"],
  // The health check.
  ["Database", "قاعدة البيانات", "Veritabanı"],
  ["Media gate", "بوابة الوسائط", "Medya kapısı"],
  ["Files host (builds)", "خادم الملفات (النسخ)", "Dosya sunucusu (derlemeler)"],
  ["Email", "البريد الإلكتروني", "E-posta"],
  ["Pushes to Yallapp Business", "إشعارات Yallapp Business", "Yallapp Business bildirimleri"],
  ["Build pipeline", "خط بناء النسخ", "Derleme hattı"],
  ["Encryption keys", "مفاتيح التشفير", "Şifreleme anahtarları"],
  ["Answers.", "تستجيب.", "Yanıt veriyor."],
  ["Doesn't answer: {}", "لا تستجيب: {}", "Yanıt vermiyor: {}"],
  ["Files are kept on this server (local runs).", "تُحفظ الملفات على هذا الخادم (تشغيل محلي).", "Dosyalar bu sunucuda tutuluyor (yerel çalıştırma)."],
  ["{} answers.", "{} تستجيب.", "{} yanıt veriyor."],
  ["Answered {}, not the gate.", "كان الرد {}، وليست هذه البوابة.", "Yanıt {}; bu kapı değil."],
  ["Answered {}.", "كان الرد {}.", "Yanıt: {}."],
  ["Unreachable: {}", "تعذّر الوصول: {}", "Ulaşılamıyor: {}"],
  ["SMTP is set.", "تم ضبط SMTP.", "SMTP ayarlı."],
  ["SMTP isn't set: no email reaches anyone (Admin › Settings).", "لم يُضبط SMTP: لا تصل أي رسالة إلى أحد (الإعدادات).", "SMTP ayarlı değil: kimseye e-posta ulaşmaz (Ayarlar)."],
  ["The Firebase key is set.", "تم ضبط مفتاح Firebase.", "Firebase anahtarı ayarlı."],
  ["OWNER_PUSH_FIREBASE_SERVICE_ACCOUNT isn't a Firebase service account key.", "القيمة OWNER_PUSH_FIREBASE_SERVICE_ACCOUNT ليست مفتاح حساب خدمة Firebase.", "OWNER_PUSH_FIREBASE_SERVICE_ACCOUNT bir Firebase hizmet hesabı anahtarı değil."],
  ["OWNER_PUSH_FIREBASE_SERVICE_ACCOUNT isn't set: owners get no pushes.", "لم تُضبط القيمة OWNER_PUSH_FIREBASE_SERVICE_ACCOUNT: لا تصل الإشعارات إلى أصحاب التطبيقات.", "OWNER_PUSH_FIREBASE_SERVICE_ACCOUNT ayarlı değil: sahiplere bildirim gitmez."],
  ["BUILD_PIPELINE_TOKEN isn't set: the pipeline can't take builds.", "لم تُضبط القيمة BUILD_PIPELINE_TOKEN: لا يستطيع خط البناء استلام النسخ.", "BUILD_PIPELINE_TOKEN ayarlı değil: hat derleme alamaz."],
  ["BUILD_PIPELINE_TOKEN is shorter than 32 characters: make a new one (openssl rand -hex 32) and set it in Netlify and in GitHub's secrets.", "القيمة BUILD_PIPELINE_TOKEN أقصر من 32 حرفًا: أنشئ قيمة جديدة (openssl rand -hex 32) وضعها في Netlify وفي أسرار GitHub.", "BUILD_PIPELINE_TOKEN 32 karakterden kısa: yenisini oluşturun (openssl rand -hex 32), Netlify'a ve GitHub gizli değerlerine koyun."],
  ["GITHUB_DISPATCH_TOKEN isn't set: builds wait for GitHub's hourly schedule, often hours late.", "لم تُضبط القيمة GITHUB_DISPATCH_TOKEN: تنتظر النسخ موعد GitHub كل ساعة، وغالبًا يتأخر ساعات.", "GITHUB_DISPATCH_TOKEN ayarlı değil: derlemeler GitHub'ın çoğu zaman saatlerce geciken saatlik planını bekler."],
  ["It last asked for builds {}.", "آخر مرة طلب فيها النسخ: {}.", "Son derleme isteği: {}."],
  ["Last asked for builds {}.", "آخر مرة طلب فيها النسخ: {}.", "Son derleme isteği: {}."],
  ["Set; it hasn't asked for builds since this was first recorded.", "مضبوط، ولم يطلب أي نسخ منذ بدأنا التسجيل.", "Ayarlı; kayıt başladığından beri derleme istemedi."],
  ["ENCRYPTION_KEY isn't set or isn't 32 bytes.", "لم تُضبط القيمة ENCRYPTION_KEY أو طولها ليس 32 بايت.", "ENCRYPTION_KEY ayarlı değil veya 32 bayt değil."],
  ["The current key's ID is {}. The frequent job checks every stored value is on it.", "معرّف المفتاح الحالي: {}. تتحقق المهمة المتكررة من أن كل القيم المحفوظة تستخدمه.", "Güncel anahtarın kimliği {}. Sık çalışan iş, saklanan her değerin onda olduğunu denetler."],
  ["The current key's ID is {}. {} stored values couldn't be moved to it (their context wasn't found): keep ENCRYPTION_KEY_OLD set.", "معرّف المفتاح الحالي: {}. قيم محفوظة تعذّر نقلها إليه لأن سياقها غير موجود: {}. أبقِ ENCRYPTION_KEY_OLD مضبوطة.", "Güncel anahtarın kimliği {}. {} saklı değer ona taşınamadı (bağlamları bulunamadı): ENCRYPTION_KEY_OLD ayarlı kalsın."],
  ["The current key's ID is {}. {} stored values couldn't be moved to it (their context wasn't found).", "معرّف المفتاح الحالي: {}. قيم محفوظة تعذّر نقلها إليه لأن سياقها غير موجود: {}.", "Güncel anahtarın kimliği {}. {} saklı değer ona taşınamadı (bağlamları bulunamadı)."],
  ["The current key's ID is {}. Moving stored values to it: {} so far.", "معرّف المفتاح الحالي: {}. يجري نقل القيم المحفوظة إليه، تم حتى الآن: {}.", "Güncel anahtarın kimliği {}. Saklı değerler ona taşınıyor: şimdiye kadar {}."],
  ["The current key's ID is {}. Every stored value is on it ({} moved): ENCRYPTION_KEY_OLD can be removed.", "معرّف المفتاح الحالي: {}. كل القيم المحفوظة تستخدمه (نُقل منها {}): يمكن حذف ENCRYPTION_KEY_OLD.", "Güncel anahtarın kimliği {}. Saklanan her değer onda ({} taşındı): ENCRYPTION_KEY_OLD kaldırılabilir."],
  ["The current key's ID is {}. Every stored value is on it.", "معرّف المفتاح الحالي: {}. كل القيم المحفوظة تستخدمه.", "Güncel anahtarın kimliği {}. Saklanan her değer onda."],
  ["Last good run {}.", "آخر تشغيل ناجح: {}.", "Son başarılı çalışma: {}."],
  ["Late: last good run {}.", "متأخرة: آخر تشغيل ناجح {}.", "Gecikti: son başarılı çalışma {}."],
  ["No run recorded yet.", "لا يوجد تشغيل مسجّل بعد.", "Henüz kayıtlı çalışma yok."],
];

export const homeName = (c: AdminContent, english: string): string => once(c, "home names", () => sayer(c.lang, NAMES, c.k))(english);
export const jobName = (c: AdminContent, job: WatchedJob): string => homeName(c, JOB_LABEL[job]);
/** The problems of the pipeline come one after the other in one text. */
export const healthText = (c: AdminContent, text: string): string => {
  const whole = homeName(c, text);
  if (whole !== text || c.lang === "en") return whole;
  const parts = text.split(/(?<=\.) (?=(?:BUILD_|GITHUB_|It last))/);
  return parts.length > 1 ? parts.map((p) => homeName(c, p)).join(" ") : text;
};
export function alertTitle(c: AdminContent, a: TeamAlert): string {
  const job = a.kind === "job_missing" ? (a.key.slice("job_missing:".length) as WatchedJob) : null;
  return job && JOB_LABEL[job] ? c.w(a.title, `لم تعمل: ${jobName(c, job)}`, `Çalışmadı: ${jobName(c, job)}`) : homeName(c, a.title);
}
