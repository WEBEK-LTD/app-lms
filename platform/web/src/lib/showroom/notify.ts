import type { CustomerLang } from "../i18n/customer-lang";
import { everyLangIn } from "../i18n/every-lang";
import { appCustomerLang as appLang } from "../bookings/reschedule";
import type { DataStore } from "../data/store";
import type { App, ShowroomInquiry, ShowroomRental, ShowroomSellRequest, ShowroomTestDrive } from "../data/types";
import { notifyDeps } from "../delivery/flow";
import { asLang, deliver, type DeliveryNotifyDeps, type Words } from "../delivery/notify";

/**
 * 260 What the showroom's customers are told on their phones and in their
 * inbox (`showroom_update`): a rental confirmed (paid) or cancelled by the
 * showroom, a test drive confirmed or cancelled, an offer for a car they
 * want to sell, an answer to their inquiry. In the person's language or the
 * app's.
 */

export type ShowroomNews = "rental_confirmed" | "rental_cancelled" | "test_drive_confirmed" | "test_drive_cancelled" | "sell_offer" | "sell_reply" | "inquiry_answered";

const WORDS: Record<ShowroomNews, Record<CustomerLang, (what: string, extra: string) => Words>> = everyLangIn({
  rental_confirmed: {
    en: (ref) => ({ title: "Your rental is confirmed", body: `${ref} is confirmed. The car is waiting for you.` }),
    ar: (ref) => ({ title: "تم تأكيد حجز الإيجار", body: `تم تأكيد الحجز ${ref}. السيارة بانتظارك.` }),
    tr: (ref) => ({ title: "Kiralamanız onaylandı", body: `${ref} onaylandı. Araç sizi bekliyor.` }),
    fr: (ref) => ({ title: "Location confirmée", body: `${ref} est confirmée. La voiture vous attend.` }),
  },
  rental_cancelled: {
    en: (ref) => ({ title: "Rental cancelled", body: `${ref} was cancelled by the showroom. Anything you paid is refunded to you.` }),
    ar: (ref) => ({ title: "تم إلغاء حجز الإيجار", body: `ألغى المعرض الحجز ${ref}، وسيُرد إليك ما دفعته.` }),
    tr: (ref) => ({ title: "Kiralama iptal edildi", body: `${ref} galeri tarafından iptal edildi. Ödediğiniz tutar size iade edilir.` }),
    fr: (ref) => ({ title: "Location annulée", body: `Le showroom a annulé ${ref}. Tout montant payé vous est remboursé.` }),
  },
  test_drive_confirmed: {
    en: (car, when) => ({ title: "Your test drive is confirmed", body: `${car}, ${when}. Bring your driving licence.` }),
    ar: (car, when) => ({ title: "تم تأكيد تجربة القيادة", body: `${car}، ${when}. أحضر رخصة القيادة.` }),
    tr: (car, when) => ({ title: "Test sürüşünüz onaylandı", body: `${car}, ${when}. Ehliyetinizi yanınızda getirin.` }),
    fr: (car, when) => ({ title: "Essai confirmé", body: `${car}, ${when}. Apportez votre permis de conduire.` }),
  },
  test_drive_cancelled: {
    en: (car, note) => ({ title: "Test drive cancelled", body: note ? `${car}: ${note}` : `The showroom cancelled your test drive of the ${car}.` }),
    ar: (car, note) => ({ title: "تم إلغاء تجربة القيادة", body: note ? `${car}: ${note}` : `ألغى المعرض تجربة قيادة ${car}.` }),
    tr: (car, note) => ({ title: "Test sürüşü iptal edildi", body: note ? `${car}: ${note}` : `Galeri ${car} test sürüşünüzü iptal etti.` }),
    fr: (car, note) => ({ title: "Essai annulé", body: note ? `${car} : ${note}` : `Le showroom a annulé votre essai : ${car}.` }),
  },
  sell_offer: {
    en: (car, offer) => ({ title: "An offer for your car", body: `The showroom offers ${offer} for your ${car}.` }),
    ar: (car, offer) => ({ title: "عرض لشراء سيارتك", body: `يعرض المعرض ${offer} مقابل ${car}.` }),
    tr: (car, offer) => ({ title: "Aracınız için bir teklif", body: `Galeri ${car} için ${offer} teklif ediyor.` }),
    fr: (car, offer) => ({ title: "Une offre pour votre voiture", body: `Le showroom propose ${offer} pour ${car}.` }),
  },
  sell_reply: {
    en: (car, note) => ({ title: "About your car", body: `${car}: ${note}` }),
    ar: (car, note) => ({ title: "بخصوص سيارتك", body: `${car}: ${note}` }),
    tr: (car, note) => ({ title: "Aracınız hakkında", body: `${car}: ${note}` }),
    fr: (car, note) => ({ title: "À propos de votre voiture", body: `${car} : ${note}` }),
  },
  inquiry_answered: {
    en: (name, reply) => ({ title: `${name} replied`, body: reply }),
    ar: (name, reply) => ({ title: `ردّ ${name} على رسالتك`, body: reply }),
    tr: (name, reply) => ({ title: `${name} yanıt verdi`, body: reply }),
    fr: (name, reply) => ({ title: `Réponse de ${name}`, body: reply }),
  },
});

/** The words of a piece of news in a language (the tests read them). */
export const showroomWords = (news: ShowroomNews, lang: CustomerLang, what: string, extra = ""): Words => WORDS[news][lang](what, extra);

type About = { rental: ShowroomRental } | { testDrive: ShowroomTestDrive } | { sell: ShowroomSellRequest } | { inquiry: ShowroomInquiry };

/** Tells the customer; returns the phones reached (the inbox has it either way). */
export async function tellShowroomCustomer(deps: DeliveryNotifyDeps, about: About, news: ShowroomNews, what: string, extra = ""): Promise<number> {
  const row = "rental" in about ? about.rental : "testDrive" in about ? about.testDrive : "sell" in about ? about.sell : about.inquiry;
  if (row.userId === null) return 0;
  const lang = asLang(row.lang) ?? (await appLang(deps.store, deps.app.id));
  const data: Record<string, string> =
    "rental" in about
      ? { type: "showroom_update", rental_id: String(about.rental.id) }
      : "testDrive" in about
        ? { type: "showroom_update", test_drive_id: String(about.testDrive.id) }
        : "sell" in about
          ? { type: "showroom_update", sell_request_id: String(about.sell.id) }
          : { type: "showroom_update", inquiry_id: String(about.inquiry.id) };
  return deliver(deps, row.userId, showroomWords(news, lang, what, extra), data, news.startsWith("rental") || news.startsWith("test_drive"));
}

/** The same from the dashboard's actions and the paid order: the app's push account, failures ignored. */
export async function tellShowroom(store: DataStore, app: App, about: About, news: ShowroomNews, what: string, extra = "", now = new Date()): Promise<number> {
  return tellShowroomCustomer(notifyDeps({ store, app, now }), about, news, what, extra).catch(() => 0);
}
