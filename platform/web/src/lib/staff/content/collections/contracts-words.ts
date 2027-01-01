import type { AdminContent, Says } from "../types";
import type { Words } from "../build";
import { word } from "../build";

/** 326 The words of Admin › Contracts on the phone, and what its actions answer. */

export const STATUS: Words = {
  draft: ["Draft", "مسودة", "Taslak"],
  sent: ["Sent", "أُرسل", "Gönderildi"],
  opened: ["Opened", "فُتح", "Açıldı"],
  signed: ["Signed", "وُقّع", "İmzalandı"],
  new_version: ["New version waiting", "نسخة جديدة تنتظر التوقيع", "Yeni sürüm bekliyor"],
  cancelled: ["Cancelled", "أُلغي", "İptal edildi"],
};
export const STATUS_TONE = { draft: "neutral", sent: "info", opened: "info", signed: "success", new_version: "warn", cancelled: "danger" } as const;

export const VERSION: Words = {
  draft: STATUS.draft!,
  sent: STATUS.sent!,
  opened: STATUS.opened!,
  signed: STATUS.signed!,
  superseded: ["Replaced", "حلّت محلها نسخة أحدث", "Yenisiyle değişti"],
  cancelled: STATUS.cancelled!,
};
export const VERSION_TONE = { draft: "info", sent: "info", opened: "info", signed: "success", superseded: "neutral", cancelled: "neutral" } as const;

export const LANGUAGE: Words = { en: ["English", "الإنجليزية", "İngilizce"], ar: ["Arabic", "العربية", "Arapça"], tr: ["Turkish", "التركية", "Türkçe"] };

export const METHOD: Words = {
  typed: ["typed", "توقيع مكتوب", "yazılarak"],
  drawn: ["drawn", "توقيع مرسوم", "çizilerek"],
  touch: ["touch", "توقيع باللمس", "dokunarak"],
};

export const EVENT: Words = {
  created: ["Created", "أُنشئ", "Oluşturuldu"],
  edited: ["Draft changed", "تغيّرت المسودة", "Taslak değişti"],
  sent: ["Sent", "أُرسل", "Gönderildi"],
  resent: ["Sent again", "أُرسل مرة أخرى", "Yeniden gönderildi"],
  opened: ["Opened by the client", "فتحه العميل", "Müşteri açtı"],
  code_sent: ["Email code sent", "أُرسل كود البريد", "E-posta kodu gönderildi"],
  code_verified: ["Email confirmed with the code", "تأكد البريد بالكود", "E-posta kodla onaylandı"],
  signed: ["Signed", "وُقّع", "İmzalandı"],
  new_version: ["New version", "نسخة جديدة", "Yeni sürüm"],
  cancelled: ["Cancelled", "أُلغي", "İptal edildi"],
};
/** Who did it, when it isn't a person of the team (an email). */
const ACTOR: Words = { signer: ["the signer", "الموقّع", "imzalayan"], system: ["the system", "النظام", "sistem"] };
export const actor = (c: AdminContent, who: string): string => word(c, ACTOR, who);

/** 315 Where each client stands in Yallapp Business. */
export const IN_APP: Words = {
  late: ["Late", "متأخر", "Gecikti"],
  shown: ["In their week", "خلال الأسبوع", "Süresi içinde"],
  not_shown: ["Not seen yet", "لم يره بعد", "Henüz görmedi"],
  no_contract: ["No contract yet", "لا عقد بعد", "Henüz sözleşme yok"],
  signed: ["Signed", "وقّع", "İmzaladı"],
};
export const IN_APP_TEXT: Words = {
  late: ["The week is over: Yallapp Business opens only to the contract.", "انتهى الأسبوع: يفتح Yallapp Business على العقد فقط.", "Bir hafta doldu: Yallapp Business yalnızca sözleşmeyi açar."],
  shown: ["They saw it in Yallapp Business and can still use the app.", "رأوه في Yallapp Business وما زالوا يستخدمون التطبيق.", "Yallapp Business'ta gördüler ve uygulamayı hâlâ kullanabiliyorlar."],
  not_shown: ["Sent; they haven't opened Yallapp Business since.", "أُرسل، ولم يفتحوا Yallapp Business بعدها.", "Gönderildi; o günden beri Yallapp Business'ı açmadılar."],
  no_contract: ["They have a plan and get theirs by themselves: see “Subscribers who will get theirs” for when.", "لديهم باقة ويصلهم العقد تلقائيًا: الموعد في «مشتركون سيصلهم العقد».", "Bir planları var ve sözleşmeleri kendiliğinden gider: zamanı “Sözleşmesi gidecek aboneler” sayfasında."],
  signed: ["Agreed and signed.", "وافقوا ووقّعوا.", "Kabul edip imzaladılar."],
};
export const IN_APP_TONE = { late: "danger", shown: "warn", not_shown: "neutral", no_contract: "neutral", signed: "success" } as const;

/** What the page says after a step, by the `done` of its address. */
export const DONE: Record<string, string> = {
  created: "The draft is made. Check its words below, then send it.",
  saved: "The draft is saved.",
  sent: "Sent. The client gets an email with the link; they confirm their email with a code before signing.",
  resent: "Sent again with a new link. The earlier link no longer works.",
  version: "The new version is saved and sent. The client signs it again; the versions before it are kept as they were.",
  cancelled: "The contract is cancelled. Its signed versions stay as they were.",
  auto: "This account has a subscription: its automatic contract, made from its services, is ready.",
  auto_failed: "The note is saved, but the new version couldn't be made. See Needs attention on the Contracts page.",
};
export const RETRIED: Record<string, string> = {
  created: "Done: the contract was made and sent.",
  new_version: "Done: a new version was made and sent.",
  unchanged: "Done: the contract already matches the account's services.",
  no_subscription: "The account has no plan now, or needs no contract: there is nothing to make.",
  cancelled: "The account's contract was cancelled: nothing was made.",
  failed: "It failed again. The page says why.",
};
export const PARTY_FIRST = "Saved. New contracts and new versions use these details, and every subscriber without a contract gets theirs by itself. Mark the accounts that need none before then.";
export const TEMPLATE_SAVED = "Saved as a new version. New contracts and new versions use it.";
export const TEMPLATE_MARKED = { reviewed: "Marked as reviewed by a lawyer.", draft: "Marked as a draft again." };
export const NEEDED = {
  no: "Done: no contract goes to this account, and Yallapp Business never asks for one.",
  yes: "Done: this account gets its contract by itself, like everyone.",
  many_no: (n: number) => `Done: no contract goes to these ${n} accounts, and Yallapp Business never asks for one.`,
  many_yes: (n: number) => `Done: these ${n} accounts get their contracts by themselves, like everyone.`,
};
export const SENT_TO_ALL = {
  none: "Every current subscriber has a contract: nothing was sent.",
  all: (asked: string, sent: string) => `${asked} asked for: ${sent} sent now.`,
  some: (asked: string, sent: string) => `${asked} asked for: ${sent} sent now, the rest in the next minutes (or under Needs attention).`,
};
export const WHO_HAS_PLAN = "This client has a plan, so their contract is made from it. Choose “A client with a plan” above.";
export const WHO_HAS_NO_PLAN = "This client has no plan now. Choose “A client on Yallapp” above and fill in the contract.";

export const contractsSays: Says[] = [
  ["Check the fields marked below. Nothing was saved.", "راجع الحقول المحددة بالأسفل. لم يُحفظ شيء.", "Aşağıda işaretlenen alanları kontrol edin. Hiçbir şey kaydedilmedi."],
  // Yallapp's details.
  ["Enter Yallapp's legal name (at most 160 characters).", "اكتب الاسم القانوني لـ Yallapp (160 حرفًا على الأكثر).", "Yallapp'ın yasal adını yazın (en fazla 160 karakter)."],
  ["Enter the registration details (at most 300 characters).", "اكتب بيانات التسجيل (300 حرف على الأكثر).", "Sicil bilgilerini yazın (en fazla 300 karakter)."],
  ["At most {} characters.", "{} حرف على الأكثر.", "En fazla {} karakter."],
  ["Enter an email address, or leave it empty for the contact email in Settings.", "اكتب بريدًا إلكترونيًا، أو اتركه فارغًا لاستخدام بريد التواصل في الإعدادات.", "Bir e-posta adresi yazın ya da Ayarlar'daki iletişim e-postası için boş bırakın."],
  ["Saved. New contracts and new versions use these details; signed versions keep theirs.", "تم الحفظ. العقود والنسخ الجديدة تستخدم هذه البيانات، والنسخ الموقّعة تبقى ببياناتها.", "Kaydedildi. Yeni sözleşmeler ve yeni sürümler bu bilgileri kullanır; imzalı sürümler kendi bilgilerini korur."],
  [PARTY_FIRST, "تم الحفظ. العقود والنسخ الجديدة تستخدم هذه البيانات، وكل مشترك بلا عقد سيصله عقده تلقائيًا. حدّد قبلها الحسابات التي لا تحتاج إلى عقد.", "Kaydedildi. Yeni sözleşmeler ve yeni sürümler bu bilgileri kullanır ve sözleşmesi olmayan her abone kendisininkini otomatik alır. O zamana kadar sözleşme gerekmeyen hesapları işaretleyin."],
  // Templates.
  ["That template wasn't found. Reload the page.", "لم نجد هذا القالب. حدّث الصفحة.", "Bu şablon bulunamadı. Sayfayı yenileyin."],
  ["Enter a name (at most 160 characters).", "اكتب اسمًا (160 حرفًا على الأكثر).", "Bir ad yazın (en fazla 160 karakter)."],
  ["Enter a title (at most 200 characters).", "اكتب عنوانًا (200 حرف على الأكثر).", "Bir başlık yazın (en fazla 200 karakter)."],
  ["Enter the words (at most 60,000 characters).", "اكتب نص العقد (60,000 حرف على الأكثر).", "Metni yazın (en fazla 60.000 karakter)."],
  ["Unknown placeholders: {}.", "رموز غير معروفة: {}.", "Bilinmeyen yer tutucular: {}."],
  ["Someone saved this template at the same moment. Reload the page and try again.", "حفظ شخص آخر هذا القالب في اللحظة نفسها. حدّث الصفحة وحاول مرة أخرى.", "Bu şablonu aynı anda başka biri kaydetti. Sayfayı yenileyip tekrar deneyin."],
  [TEMPLATE_SAVED, "حُفظ كنسخة جديدة. العقود والنسخ الجديدة تستخدمها.", "Yeni sürüm olarak kaydedildi. Yeni sözleşmeler ve yeni sürümler bunu kullanır."],
  [TEMPLATE_MARKED.reviewed, "عُلّم بأن محاميًا راجعه.", "Bir avukatın incelediği işaretlendi."],
  [TEMPLATE_MARKED.draft, "عُلّم كمسودة من جديد.", "Yeniden taslak olarak işaretlendi."],
  // A contract's form.
  ["Choose a template.", "اختر قالبًا.", "Bir şablon seçin."],
  ["Choose the client from the list.", "اختر العميل من القائمة.", "Müşteriyi listeden seçin."],
  ["Enter the client's company.", "اكتب اسم شركة العميل.", "Müşterinin şirketini yazın."],
  ["Enter the service.", "اكتب الخدمة.", "Hizmeti yazın."],
  ["Enter the email the contract goes to, or leave it empty for the owner's.", "اكتب البريد الذي يُرسل إليه العقد، أو اتركه فارغًا لبريد صاحب الحساب.", "Sözleşmenin gideceği e-postayı yazın ya da hesap sahibininki için boş bırakın."],
  ["Enter the email the contract goes to.", "اكتب البريد الذي يُرسل إليه العقد.", "Sözleşmenin gideceği e-postayı yazın."],
  [WHO_HAS_PLAN, "لهذا العميل باقة، لذلك يُكتب عقده منها. اختر «عميل له باقة» بالأعلى.", "Bu müşterinin bir planı var, sözleşmesi ondan hazırlanır. Yukarıda “Planı olan bir müşteri”yi seçin."],
  [WHO_HAS_NO_PLAN, "ليس لهذا العميل باقة الآن. اختر «عميل على Yallapp» بالأعلى واملأ بيانات العقد.", "Bu müşterinin şu anda planı yok. Yukarıda “Yallapp'taki bir müşteri”yi seçip sözleşmeyi doldurun."],
  ["This account has a subscription, so its contract is made from its services, but it couldn't be made: {}.", "لهذا الحساب اشتراك، فعقده يُكتب من خدماته، لكن تعذّر إنشاؤه: {}.", "Bu hesabın aboneliği var, sözleşmesi hizmetlerinden hazırlanır, ancak hazırlanamadı: {}."],
  ["This account has a subscription, but its contract couldn't be made. See Needs attention on the Contracts page.", "لهذا الحساب اشتراك، لكن تعذّر إنشاء عقده. راجع «يحتاج إلى متابعة» في صفحة العقود.", "Bu hesabın aboneliği var, ancak sözleşmesi hazırlanamadı. Sözleşmeler sayfasındaki “İlgilenilmesi gerekenler”e bakın."],
  // What happened.
  [DONE.created!, "المسودة جاهزة. راجع نصها بالأسفل ثم أرسلها.", "Taslak hazır. Aşağıdaki metni kontrol edip gönderin."],
  [DONE.saved!, "حُفظت المسودة.", "Taslak kaydedildi."],
  [DONE.sent!, "أُرسل. يصل العميل بريد فيه الرابط، ويؤكد بريده بكود قبل التوقيع.", "Gönderildi. Müşteriye bağlantıyı içeren bir e-posta gider; imzalamadan önce e-postasını bir kodla onaylar."],
  [DONE.resent!, "أُرسل مرة أخرى برابط جديد. الرابط السابق لم يعد يعمل.", "Yeni bir bağlantıyla yeniden gönderildi. Önceki bağlantı artık çalışmıyor."],
  [DONE.version!, "حُفظت النسخة الجديدة وأُرسلت. يوقّعها العميل من جديد، وتبقى النسخ السابقة كما هي.", "Yeni sürüm kaydedildi ve gönderildi. Müşteri yeniden imzalar; önceki sürümler olduğu gibi kalır."],
  [DONE.cancelled!, "أُلغي العقد. تبقى نسخه الموقّعة كما هي.", "Sözleşme iptal edildi. İmzalı sürümleri olduğu gibi kalır."],
  [DONE.auto!, "لهذا الحساب اشتراك: عقده التلقائي المكتوب من خدماته جاهز.", "Bu hesabın aboneliği var: hizmetlerinden hazırlanan otomatik sözleşmesi hazır."],
  [DONE.auto_failed!, "حُفظت الملاحظة، لكن تعذّر إنشاء النسخة الجديدة. راجع «يحتاج إلى متابعة» في صفحة العقود.", "Not kaydedildi, ancak yeni sürüm hazırlanamadı. Sözleşmeler sayfasındaki “İlgilenilmesi gerekenler”e bakın."],
  // Refusals (lib/contracts/service.ts CONTRACT_REFUSALS).
  ["That contract wasn't found.", "لم نجد هذا العقد.", "Bu sözleşme bulunamadı."],
  ["This contract is cancelled. Nothing changed.", "هذا العقد ملغى. لم يتغيّر شيء.", "Bu sözleşme iptal edilmiş. Hiçbir şey değişmedi."],
  ["Save Yallapp's details (name and registration) on the Contracts page before sending.", "احفظ بيانات Yallapp (الاسم والتسجيل) من صفحة العقود قبل الإرسال.", "Göndermeden önce Sözleşmeler sayfasında Yallapp'ın bilgilerini (ad ve sicil) kaydedin."],
  ["This version was sent already: a change makes a new version.", "أُرسلت هذه النسخة من قبل: أي تغيير ينشئ نسخة جديدة.", "Bu sürüm zaten gönderildi: bir değişiklik yeni sürüm oluşturur."],
  ["There is no version waiting to be sent or signed.", "لا توجد نسخة تنتظر الإرسال أو التوقيع.", "Gönderilmeyi veya imzalanmayı bekleyen bir sürüm yok."],
  ["Someone else changed this contract at the same moment. Reload the page and try again.", "غيّر شخص آخر هذا العقد في اللحظة نفسها. حدّث الصفحة وحاول مرة أخرى.", "Bu sözleşmeyi aynı anda başka biri değiştirdi. Sayfayı yenileyip tekrar deneyin."],
  ["No {} template of the service agreement.", "لا يوجد قالب لاتفاقية الخدمة بهذه اللغة ({}).", "Hizmet sözleşmesinin bu dilde ({}) şablonu yok."],
  // Automatic contracts.
  [RETRIED.created!, "تم: أُنشئ العقد وأُرسل.", "Tamam: sözleşme hazırlandı ve gönderildi."],
  [RETRIED.new_version!, "تم: أُنشئت نسخة جديدة وأُرسلت.", "Tamam: yeni bir sürüm hazırlandı ve gönderildi."],
  [RETRIED.unchanged!, "تم: العقد مطابق لخدمات الحساب بالفعل.", "Tamam: sözleşme hesabın hizmetleriyle zaten uyumlu."],
  [RETRIED.no_subscription!, "ليس للحساب باقة الآن أو لا يحتاج إلى عقد: لا شيء لإنشائه.", "Hesabın şu anda planı yok ya da sözleşme gerekmiyor: hazırlanacak bir şey yok."],
  [RETRIED.cancelled!, "عقد الحساب ملغى: لم يُنشأ شيء.", "Hesabın sözleşmesi iptal edilmişti: hiçbir şey hazırlanmadı."],
  [RETRIED.failed!, "تعذّر مرة أخرى. السبب في الصفحة.", "Yine olmadı. Nedeni sayfada yazıyor."],
  [NEEDED.no, "تم: لن يُرسل عقد إلى هذا الحساب، ولن يطلبه Yallapp Business.", "Tamam: bu hesaba sözleşme gitmez ve Yallapp Business da istemez."],
  [NEEDED.yes, "تم: سيصل هذا الحساب عقده تلقائيًا مثل الجميع.", "Tamam: bu hesap da herkes gibi sözleşmesini otomatik alır."],
  ["Done: no contract goes to these {} accounts, and Yallapp Business never asks for one.", "تم: لن يُرسل عقد إلى هذه الحسابات ({})، ولن يطلبه Yallapp Business.", "Tamam: bu {} hesaba sözleşme gitmez ve Yallapp Business da istemez."],
  ["Done: these {} accounts get their contracts by themselves, like everyone.", "تم: ستصل هذه الحسابات ({}) عقودها تلقائيًا مثل الجميع.", "Tamam: bu {} hesap da herkes gibi sözleşmelerini otomatik alır."],
  [SENT_TO_ALL.none, "لكل مشترك عقد: لم يُرسل شيء.", "Her abonenin sözleşmesi var: hiçbir şey gönderilmedi."],
  ["{} asked for: {} sent now.", "المطلوب {}، أُرسل منها الآن {}.", "{} sözleşme istendi: {} tanesi şimdi gönderildi."],
  ["{} asked for: {} sent now, the rest in the next minutes (or under Needs attention).", "المطلوب {}، أُرسل منها الآن {}، والباقي خلال دقائق (أو في «يحتاج إلى متابعة»).", "{} sözleşme istendi: {} tanesi şimdi gönderildi, kalanı birkaç dakika içinde (ya da “İlgilenilmesi gerekenler”de)."],
];
