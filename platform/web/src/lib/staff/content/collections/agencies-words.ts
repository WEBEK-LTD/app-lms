import type { Says } from "../types";

/** 326 What the actions of Admin › Agencies say: their pages' words for each `?done=` and `?error=`. */

interface Wrong {
  text: string;
  field?: string;
}
const NAME: Wrong = { text: "Enter the agency's name.", field: "name" };
export const MAKE_ERRORS: Record<string, Wrong> = {
  name: NAME,
  "no-account": { text: "There's no client account with this email. The agency signs up first (or add it from Clients), then make it an agency here.", field: "email" },
  "is-client": { text: "This account is a client of an agency. Take it out of that agency first.", field: "email" },
  taken: { text: "This account is an agency already.", field: "email" },
};
export const AGENCY_ERRORS: Record<string, Wrong> = {
  name: NAME,
  discount: { text: "Enter the discount as a percentage from 0 to 90, or leave it empty for the tier's.", field: "discount" },
  "no-account": { text: "There's no client account with this email.", field: "email" },
  "is-agency": { text: "This account is an agency itself.", field: "email" },
  own_account: { text: "This is the agency's own account.", field: "email" },
  ended: { text: "This agency ended: it takes no clients.", field: "email" },
  not_found: { text: "That account isn't one of this agency's clients." },
  confirm: { text: "Type the agency's name exactly to end it.", field: "confirm" },
  topup: { text: "Enter the amount transferred, from EGP 1,000.", field: "amount" },
  reference: { text: "Enter the transfer's reference.", field: "reference" },
  adjust: { text: "Enter the change as an amount, with a minus to take off (for example -250).", field: "amount" },
  reason: { text: "Write the reason the agency will read.", field: "reason" },
  below: { text: "That would take the balance below zero.", field: "amount" },
};
export const AGENCY_DONE: Record<string, string> = {
  made: "It's an agency now. Its owner and managers see the Agency panel in their dashboard.",
  saved: "Saved.",
  removed: "The account left the agency: it's Yallapp's own client again.",
  topup: "The top-up is on the agency's balance.",
  adjust: "The balance is corrected.",
};
export const movedText = (email: string) => `${email} is under this agency now.`;
export const endedText = (n: number) => (n === 1 ? "The agency ended. Its client is Yallapp's own now and told by email." : `The agency ended. Its ${n} clients are Yallapp's own now and told by email.`);
export const APPLICATION_ERRORS: Record<string, string> = { not_found: "That application isn't there any more.", status: "Choose a status." };
export const APPLICATION_SAVED: Record<string, string> = { new: "Saved: new.", contacted: "Saved: contacted.", accepted: "Saved: accepted.", declined: "Saved: declined." };

export const agenciesSays: Says[] = [
  [NAME.text, "اكتب اسم الوكالة.", "Ajansın adını yazın."],
  [MAKE_ERRORS["no-account"]!.text, "لا يوجد حساب عميل بهذا البريد. تسجّل الوكالة أولًا (أو أضفها من العملاء) ثم حوّلها إلى وكالة من هنا.", "Bu e-postayla bir müşteri hesabı yok. Önce ajans kaydolur (ya da Müşteriler'den ekleyin), sonra buradan ajans yapın."],
  [MAKE_ERRORS["is-client"]!.text, "هذا الحساب عميل لدى وكالة. أخرجه منها أولًا.", "Bu hesap bir ajansın müşterisi. Önce o ajanstan çıkarın."],
  [MAKE_ERRORS.taken!.text, "هذا الحساب وكالة بالفعل.", "Bu hesap zaten bir ajans."],
  [AGENCY_ERRORS.discount!.text, "اكتب الخصم كنسبة من 0 إلى 90، أو اتركه فارغًا لخصم الفئة.", "İndirimi 0 ile 90 arasında bir yüzde olarak yazın ya da kademeninki için boş bırakın."],
  [AGENCY_ERRORS["no-account"]!.text, "لا يوجد حساب عميل بهذا البريد.", "Bu e-postayla bir müşteri hesabı yok."],
  [AGENCY_ERRORS["is-agency"]!.text, "هذا الحساب وكالة في الأصل.", "Bu hesabın kendisi bir ajans."],
  [AGENCY_ERRORS.own_account!.text, "هذا حساب الوكالة نفسها.", "Bu, ajansın kendi hesabı."],
  [AGENCY_ERRORS.ended!.text, "انتهت هذه الوكالة ولا تستقبل عملاء.", "Bu ajans sona erdi: müşteri almaz."],
  [AGENCY_ERRORS.not_found!.text, "هذا الحساب ليس من عملاء هذه الوكالة.", "Bu hesap bu ajansın müşterilerinden değil."],
  [AGENCY_ERRORS.confirm!.text, "اكتب اسم الوكالة كما هو لإنهائها.", "Sonlandırmak için ajansın adını aynen yazın."],
  [AGENCY_ERRORS.topup!.text, "اكتب المبلغ المحوّل، من 1,000 جنيه.", "Havale edilen tutarı yazın, en az 1.000 EGP."],
  [AGENCY_ERRORS.reference!.text, "اكتب رقم مرجع التحويل.", "Havalenin referansını yazın."],
  [AGENCY_ERRORS.adjust!.text, "اكتب التغيير كمبلغ، مع علامة ناقص للخصم (مثل ‎-250).", "Değişikliği tutar olarak yazın, düşmek için eksi koyun (örneğin -250)."],
  [AGENCY_ERRORS.reason!.text, "اكتب السبب الذي ستقرؤه الوكالة.", "Ajansın okuyacağı nedeni yazın."],
  [AGENCY_ERRORS.below!.text, "سيجعل ذلك الرصيد أقل من صفر.", "Bu, bakiyeyi sıfırın altına düşürür."],
  [AGENCY_DONE.made!, "أصبح الحساب وكالة. يرى صاحبه ومديروه لوحة الوكالة في لوحة التحكم.", "Artık bir ajans. Sahibi ve yöneticileri panellerinde Ajans panelini görür."],
  [AGENCY_DONE.removed!, "خرج الحساب من الوكالة وعاد عميلًا مباشرًا لدى Yallapp.", "Hesap ajanstan ayrıldı: yeniden doğrudan Yallapp'ın müşterisi."],
  [AGENCY_DONE.topup!, "أُضيف المبلغ إلى رصيد الوكالة.", "Tutar ajansın bakiyesine eklendi."],
  [AGENCY_DONE.adjust!, "صُحّح الرصيد.", "Bakiye düzeltildi."],
  ["{} is under this agency now.", "أصبح {} تحت هذه الوكالة.", "{} artık bu ajansın altında."],
  ["The agency ended. Its client is Yallapp's own now and told by email.", "انتهت الوكالة. أصبح عميلها عميلًا مباشرًا لدى Yallapp ووصله بريد بذلك.", "Ajans sona erdi. Müşterisi artık doğrudan Yallapp'ın ve e-postayla bilgilendirildi."],
  ["The agency ended. Its {} clients are Yallapp's own now and told by email.", "انتهت الوكالة. أصبح عملاؤها ({}) عملاء مباشرين لدى Yallapp ووصلهم بريد بذلك.", "Ajans sona erdi. {} müşterisi artık doğrudan Yallapp'ın ve e-postayla bilgilendirildi."],
  [APPLICATION_ERRORS.not_found!, "لم يعد هذا الطلب موجودًا.", "Bu başvuru artık yok."],
  [APPLICATION_ERRORS.status!, "اختر الحالة.", "Bir durum seçin."],
  [APPLICATION_SAVED.new!, "تم الحفظ: جديد.", "Kaydedildi: yeni."],
  [APPLICATION_SAVED.contacted!, "تم الحفظ: تم التواصل.", "Kaydedildi: iletişime geçildi."],
  [APPLICATION_SAVED.accepted!, "تم الحفظ: مقبول.", "Kaydedildi: kabul edildi."],
  [APPLICATION_SAVED.declined!, "تم الحفظ: مرفوض.", "Kaydedildi: reddedildi."],
  ["Enter {}'s discount as a percentage from 0 to {}.", "اكتب خصم {} كنسبة من 0 إلى {}.", "{} kademesinin indirimini 0 ile {} arasında bir yüzde olarak yazın."],
  ["Keep at least one tier.", "أبقِ فئة واحدة على الأقل.", "En az bir kademe bırakın."],
];
