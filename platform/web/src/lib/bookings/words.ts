import { BOOKING_STATUS_LABELS } from "./setup";
import type { BookingAppointment } from "../data/types";

/**
 * 180.5 The words the hosted bookings API writes for the app, in the
 * language it asks in (`Accept-Language`): the home's section titles and an
 * appointment's state. They were English in an Arabic or Turkish app; 304 French too. The
 * app's own words for the same (app_ar.arb, app_tr.arb), Modern Standard
 * Arabic; English for any other language.
 */
type Words = { ar: string; tr: string; fr: string };

const STATUS: Record<keyof typeof BOOKING_STATUS_LABELS, Words> = {
  approved: { ar: "تمت الموافقة", tr: "Onaylandı", fr: "Confirmé" },
  pending: { ar: "قيد الانتظار", tr: "Beklemede", fr: "En attente" },
  cancelled: { ar: "ملغى", tr: "İptal edildi", fr: "Annulé" },
  rejected: { ar: "مرفوض", tr: "Reddedildi", fr: "Refusé" },
  no_show: { ar: "لم يحضر", tr: "Gelmedi", fr: "Absence" },
  completed: { ar: "مكتمل", tr: "Tamamlandı", fr: "Terminé" },
};

const TITLES = {
  next_appointment: { en: "Your next appointment", ar: "موعدك القادم", tr: "Sıradaki randevunuz", fr: "Votre prochain rendez-vous" },
  next_visit: { en: "Your next visit", ar: "زيارتك القادمة", tr: "Sıradaki ziyaretiniz", fr: "Votre prochaine visite" },
  categories: { en: "Categories", ar: "الفئات", tr: "Kategoriler", fr: "Catégories" },
  services: { en: "Services", ar: "الخدمات", tr: "Hizmetler", fr: "Services" },
  our_team: { en: "Our team", ar: "فريقنا", tr: "Ekibimiz", fr: "Notre équipe" },
  our_doctors: { en: "Our doctors", ar: "أطباؤنا", tr: "Doktorlarımız", fr: "Nos médecins" },
} as const;

function langOf(lang: string | null | undefined): "ar" | "tr" | "fr" | null {
  const code = (lang ?? "").trim().toLowerCase().slice(0, 2);
  return code === "ar" || code === "tr" || code === "fr" ? code : null;
}

export function bookingStatusLabel(status: BookingAppointment["status"], lang?: string | null): string {
  const code = langOf(lang);
  return code ? STATUS[status][code] : BOOKING_STATUS_LABELS[status];
}

export function bookingHomeTitle(key: keyof typeof TITLES, lang?: string | null): string {
  return TITLES[key][langOf(lang) ?? "en"];
}
