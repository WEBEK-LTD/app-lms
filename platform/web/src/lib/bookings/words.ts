import { BOOKING_STATUS_LABELS } from "./setup";
import { customerLang } from "../i18n/customer-lang";
import { everyLangIn } from "../i18n/every-lang";
import type { BookingAppointment } from "../data/types";

/**
 * 180.5 The words the hosted bookings API writes for the app, in the
 * language it asks in (`Accept-Language`): the home's section titles and an
 * appointment's state. They were English in an Arabic or Turkish app; 304 French too, 307 and every
 * language Yallapp has. The app's own words for the same (app_ar.arb, app_tr.arb), Modern Standard
 * Arabic; English for any other language.
 */
const STATUS = everyLangIn({
  approved: { en: BOOKING_STATUS_LABELS.approved, ar: "تمت الموافقة", tr: "Onaylandı", fr: "Confirmé" },
  pending: { en: BOOKING_STATUS_LABELS.pending, ar: "قيد الانتظار", tr: "Beklemede", fr: "En attente" },
  cancelled: { en: BOOKING_STATUS_LABELS.cancelled, ar: "ملغى", tr: "İptal edildi", fr: "Annulé" },
  rejected: { en: BOOKING_STATUS_LABELS.rejected, ar: "مرفوض", tr: "Reddedildi", fr: "Refusé" },
  no_show: { en: BOOKING_STATUS_LABELS.no_show, ar: "لم يحضر", tr: "Gelmedi", fr: "Absence" },
  completed: { en: BOOKING_STATUS_LABELS.completed, ar: "مكتمل", tr: "Tamamlandı", fr: "Terminé" },
});

const TITLES = everyLangIn({
  next_appointment: { en: "Your next appointment", ar: "موعدك القادم", tr: "Sıradaki randevunuz", fr: "Votre prochain rendez-vous" },
  next_visit: { en: "Your next visit", ar: "زيارتك القادمة", tr: "Sıradaki ziyaretiniz", fr: "Votre prochaine visite" },
  categories: { en: "Categories", ar: "الفئات", tr: "Kategoriler", fr: "Catégories" },
  services: { en: "Services", ar: "الخدمات", tr: "Hizmetler", fr: "Services" },
  our_team: { en: "Our team", ar: "فريقنا", tr: "Ekibimiz", fr: "Notre équipe" },
  our_doctors: { en: "Our doctors", ar: "أطباؤنا", tr: "Doktorlarımız", fr: "Nos médecins" },
});

export function bookingStatusLabel(status: BookingAppointment["status"], lang?: string | null): string {
  return STATUS[status][customerLang(lang)];
}

export function bookingHomeTitle(key: keyof typeof TITLES, lang?: string | null): string {
  return TITLES[key][customerLang(lang)];
}
