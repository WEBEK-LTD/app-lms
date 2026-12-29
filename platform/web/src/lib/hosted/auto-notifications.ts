import { appZone, zoneOf } from "../analytics/zone";
import { platformDefinition } from "./connectors/platforms";
import { dayOf } from "../analytics/days";
import { appAreas } from "../app/areas";
import { customerLangOrNull, type CustomerLang } from "../i18n/customer-lang";
import { everyLang, everyLangIn } from "../i18n/every-lang";
import { formatDate } from "@/i18n/format";
import { appCustomerLang as appLang } from "../bookings/reschedule";
import { utcToLocal } from "../bookings/time";
import type { DataStore } from "../data/store";
import { orderNumber } from "../catalog/settings";
import type { App, BookingAppointment, CatalogOrder, Client, HostedDevice, License, OrderStageEntry } from "../data/types";
import { deliveryDayLabel, slotLabel } from "../selling/delivery";
import { keepSum } from "../i18n/sums";
import { accountsOfApps } from "../jobs/accounts";
import { appIsActive } from "../license/status";
import { NOTIFICATION_BODY_MAX, NOTIFICATION_TITLE_MAX, serviceAccountOf } from "./notify";
import { pushTarget, sendPush } from "./push";

/**
 * 85.3 Notifications the app sends on its own, on the hosted API: a new
 * lesson to a course's students, an appointment confirmed and a reminder the
 * day before, a class or an event soon, a membership ending, a cart left,
 * and the daily study reminder the student turned on; 112.5 a live class in
 * the hour before it and an assignment graded. Each goes once to each
 * person and what it is about (`auto_notices`), in their phone's language
 * when we write it (else the app's), to their inbox and to their phones that
 * allow it. The owner turns each kind off on App notifications
 * (`HostedSettings.autoNotifications`). Each is counted by kind
 * (`auto_sent`: people, `auto_pushed`: phones reached); the push's `type` is
 * the kind, so the app's analytics count its opens by kind too. They aren't
 * in the hourly limit of the notifications the owner sends.
 */

export const AUTO_KINDS = [
  "new_lesson",
  "appointment_confirmed",
  "appointment_reminder",
  "class_soon",
  "event_soon",
  "membership_ending",
  "cart_left",
  "study_reminder",
  "order_update",
  "live_class_soon",
  "assignment_graded",
  // 212 A product a customer waits for is back in stock (they asked: it goes whatever the switch says).
  "back_in_stock",
] as const;
export type AutoKind = (typeof AUTO_KINDS)[number];

/** When each one goes. */
export const AUTO_TIMING = {
  /** The reminder of an appointment: in the 24 hours before it, not in the last hour. */
  appointmentHours: 24,
  classHours: 2,
  /** 112.5 A live class: in the hour before it starts. */
  liveMinutes: 60,
  eventHours: 24,
  membershipDays: 3,
  /** A cart unchanged for 3 hours, up to a week. */
  cartHours: 3,
  cartDays: 7,
  /** The study reminder: from 19:00 to 21:00 in the app's time zone. */
  studyFrom: 19,
  studyUntil: 21,
} as const;

/** The kinds this app has. */
export function autoKindsFor(app: Pick<App, "connector" | "backend" | "vertical" | "catalogSettings">): AutoKind[] {
  if (app.backend !== "hosted") return [];
  const areas = appAreas(app);
  const kinds: AutoKind[] = [];
  if (areas.courses) kinds.push("new_lesson", "study_reminder", "live_class_soon", "assignment_graded");
  if (areas.appointments) kinds.push("appointment_confirmed", "appointment_reminder");
  if (areas.memberCheckIn) kinds.push("class_soon", "membership_ending");
  if (areas.events) kinds.push("event_soon");
  if (areas.products) kinds.push("cart_left", "order_update", "back_in_stock");
  // 91.2 A shop on Shopify or another platform: its orders are watched (lib/hosted/order-watch.ts).
  else if (shopOnPlatform(app)) kinds.push("order_update", "back_in_stock");
  return AUTO_KINDS.filter((k) => kinds.includes(k));
}

/** 91.2 A Store app whose shop is on Shopify or another connected platform. */
export function shopOnPlatform(app: Pick<App, "connector" | "backend">): boolean {
  if (app.backend !== "hosted") return false;
  if (app.connector?.kind === "shopify") return true;
  return app.connector?.kind === "platform" && platformDefinition(app.connector.platform)?.appType === "store";
}

export function autoOn(app: Pick<App, "hostedSettings">, kind: AutoKind): boolean {
  return app.hostedSettings?.autoNotifications?.[kind] !== false;
}

type Values = Record<string, string>;
type Text = (v: Values) => { title: string; body: string };

/** The words, in English, Arabic, Turkish and French. */
export const AUTO_TEXT: Record<AutoKind, Record<CustomerLang, Text>> = everyLangIn<AutoKind, Text>({
  new_lesson: {
    en: (v) => ({ title: `New lesson in ${v.course}`, body: `${v.lesson} is ready for you.` }),
    ar: (v) => ({ title: `درس جديد في ${v.course}`, body: `${v.lesson} جاهز لك الآن.` }),
    tr: (v) => ({ title: `${v.course}: yeni ders`, body: `${v.lesson} sizi bekliyor.` }),
    fr: (v) => ({ title: `Nouvelle leçon : ${v.course}`, body: `${v.lesson} vous attend.` }),
  },
  appointment_confirmed: {
    en: (v) => ({ title: "Your appointment is confirmed", body: `${v.service} with ${v.staff}, ${v.when}.` }),
    ar: (v) => ({ title: "تم تأكيد موعدك", body: `${v.service} مع ${v.staff}، ${v.when}.` }),
    tr: (v) => ({ title: "Randevunuz onaylandı", body: `${v.staff} ile ${v.service}, ${v.when}.` }),
    fr: (v) => ({ title: "Rendez-vous confirmé", body: `${v.service} avec ${v.staff}, ${v.when}.` }),
  },
  appointment_reminder: {
    en: (v) => ({ title: "Your appointment is coming up", body: `${v.service} with ${v.staff}, ${v.when}.` }),
    ar: (v) => ({ title: "تذكير بموعدك", body: `${v.service} مع ${v.staff}، ${v.when}.` }),
    tr: (v) => ({ title: "Randevu hatırlatması", body: `${v.staff} ile ${v.service}, ${v.when}.` }),
    fr: (v) => ({ title: "Votre rendez-vous approche", body: `${v.service} avec ${v.staff}, ${v.when}.` }),
  },
  class_soon: {
    en: (v) => ({ title: `${v.class} starts soon`, body: `${v.class} with ${v.coach} starts at ${v.time}.` }),
    ar: (v) => ({ title: `${v.class} يبدأ قريبًا`, body: `يبدأ ${v.class} مع ${v.coach} الساعة ${v.time}.` }),
    tr: (v) => ({ title: `${v.class} birazdan başlıyor`, body: `${v.coach} ile ${v.class}. Başlangıç: ${v.time}.` }),
    fr: (v) => ({ title: `${v.class} commence bientôt`, body: `${v.class} avec ${v.coach} commence à ${v.time}.` }),
  },
  event_soon: {
    en: (v) => ({ title: `${v.event} is coming up`, body: `It starts ${v.when}. Your tickets are in the app.` }),
    ar: (v) => ({ title: `${v.event} قريبًا`, body: `يبدأ ${v.when}. تذاكرك في التطبيق.` }),
    tr: (v) => ({ title: `${v.event} yaklaşıyor`, body: `Başlangıç: ${v.when}. Biletleriniz uygulamada.` }),
    fr: (v) => ({ title: `${v.event} approche`, body: `Début : ${v.when}. Vos billets sont dans l'appli.` }),
  },
  membership_ending: {
    en: (v) => ({ title: "Your membership ends soon", body: `${v.plan} ends on ${v.date}. Renew it in the app to keep booking classes.` }),
    ar: (v) => ({ title: "عضويتك تنتهي قريبًا", body: `تنتهي ${v.plan} في ${v.date}. جدّدها من التطبيق لتواصل حجز الحصص.` }),
    tr: (v) => ({ title: "Üyeliğiniz yakında bitiyor", body: `${v.plan}, ${v.date} tarihinde bitiyor. Ders ayırmaya devam etmek için uygulamadan yenileyin.` }),
    fr: (v) => ({ title: "Abonnement bientôt terminé", body: `${v.plan} se termine le ${v.date}. Renouvelez dans l'appli pour continuer à réserver des cours.` }),
  },
  cart_left: {
    en: () => ({ title: "You left something in your cart", body: "Your cart is waiting for you. Finish your order whenever you're ready." }),
    ar: () => ({ title: "نسيت شيئًا في سلتك", body: "سلتك بانتظارك. أكمل طلبك متى شئت." }),
    tr: () => ({ title: "Sepetinizde ürün kaldı", body: "Sepetiniz sizi bekliyor. Hazır olduğunuzda siparişinizi tamamlayın." }),
    fr: () => ({ title: "Votre panier vous attend", body: "Il reste des articles dans votre panier. Finalisez votre commande quand vous voulez." }),
  },
  study_reminder: {
    en: (v) => ({ title: "Time to study", body: `A few minutes today keeps you going in ${v.course}.` }),
    ar: (v) => ({ title: "حان وقت الدراسة", body: `دقائق قليلة اليوم تُبقيك مستمرًا في ${v.course}.` }),
    tr: (v) => ({ title: "Ders zamanı", body: `Bugün birkaç dakika, ${v.course} kursunda ilerlemenizi sürdürür.` }),
    fr: (v) => ({ title: "C'est l'heure d'étudier", body: `Quelques minutes aujourd'hui pour avancer dans ${v.course}.` }),
  },
  // 112.5
  live_class_soon: {
    en: (v) => ({ title: `Live class at ${v.time}`, body: `${v.live} in ${v.course}. Open it in the app to join.` }),
    ar: (v) => ({ title: `حصة مباشرة الساعة ${v.time}`, body: `${v.live} في ${v.course}. افتحها في التطبيق للانضمام.` }),
    tr: (v) => ({ title: `Canlı ders saat ${v.time}`, body: `${v.course}: ${v.live}. Katılmak için uygulamada açın.` }),
    fr: (v) => ({ title: `Cours en direct à ${v.time}`, body: `${v.live} dans ${v.course}. Ouvrez-le dans l'appli pour le rejoindre.` }),
  },
  back_in_stock: {
    en: (v) => ({ title: "Back in stock", body: `${v.product} is back. Order it before it runs out again.` }),
    ar: (v) => ({ title: "عاد إلى المخزون", body: `عاد ${v.product} متوفرًا. اطلبه قبل أن ينفد مرة أخرى.` }),
    tr: (v) => ({ title: "Yeniden stokta", body: `${v.product} yeniden stokta. Tükenmeden sipariş verin.` }),
    fr: (v) => ({ title: "De nouveau disponible", body: `${v.product} est de nouveau disponible. Commandez-le avant qu'il ne soit épuisé.` }),
  },
  assignment_graded: {
    en: (v) => ({
      title: v.returned === "1" ? `${v.assignment}: try again` : `${v.assignment} is graded`,
      body: v.returned === "1" ? `Your teacher sent it back with a note. Open ${v.course} to see it.` : `You got ${v.score}. Open ${v.course} to see your teacher's note.`,
    }),
    ar: (v) => ({
      title: v.returned === "1" ? `${v.assignment}: أعد المحاولة` : `تم تقييم ${v.assignment}`,
      body: v.returned === "1" ? `أعاده معلمك مع ملاحظة. افتح ${v.course} لتراها.` : `حصلت على ${v.score}. افتح ${v.course} لترى ملاحظة معلمك.`,
    }),
    tr: (v) => ({
      title: v.returned === "1" ? `${v.assignment}: tekrar deneyin` : `${v.assignment} notlandırıldı`,
      body: v.returned === "1" ? `Öğretmeniniz bir notla geri gönderdi. Görmek için ${v.course} kursunu açın.` : `Puanınız: ${v.score}. Öğretmeninizin notu için ${v.course} kursunu açın.`,
    }),
    fr: (v) => ({
      title: v.returned === "1" ? `${v.assignment} : à refaire` : `Note disponible : ${v.assignment}`,
      body: v.returned === "1" ? `Votre enseignant vous l'a renvoyé avec un commentaire. Ouvrez ${v.course} pour le voir.` : `Vous avez obtenu ${v.score}. Ouvrez ${v.course} pour lire le commentaire de votre enseignant.`,
    }),
  },
  // 91.2 An order shipped (connected platforms; the shops' own are told by lib/catalog/shipping.ts), completed, cancelled or refunded.
  order_update: {
    en: (v) => ({
      title: `Order ${v.number}`,
      body:
        v.status === "return_approved"
          ? `Your return was approved.${v.reply ? ` ${v.reply}` : ""}`
          : v.status === "return_declined"
            ? `Your return was declined.${v.reply ? ` ${v.reply}` : ""}`
            : v.status === "shipped"
          ? `Your order is on its way${v.tracking ? `: ${v.tracking}` : ""}.${v.email ? "" : " Tap to follow it."}`
          : v.status === "cancelled"
            ? "Your order was cancelled."
            : v.status === "refunded"
              ? "Your order was refunded."
              : v.status === "refund_sent"
                ? `We refunded ${v.amount}. It may take a few days to reach you.`
              : v.status === "delivered"
                ? "Your order was delivered. Thank you!"
                : v.status === "postponed"
                  ? `Your delivery moved to ${v.day}${v.why ? ` (${v.why})` : ""}.`
                  : v.status === "failed"
                    ? `We couldn't deliver your order${v.why ? `: ${v.why}` : ""}. ${v.next === "retry" ? `We'll try again on ${v.day}.` : v.next === "return" ? "It's going back to the shop, which will contact you." : "The order was cancelled."}`
                    : "Your order is complete. Thank you!",
    }),
    ar: (v) => ({
      title: `الطلب ${v.number}`,
      body:
        v.status === "return_approved"
          ? `تمت الموافقة على إرجاع طلبك.${v.reply ? ` ${v.reply}` : ""}`
          : v.status === "return_declined"
            ? `تم رفض إرجاع طلبك.${v.reply ? ` ${v.reply}` : ""}`
            : v.status === "shipped"
          ? `طلبك في الطريق${v.tracking ? `: ${v.tracking}` : ""}.${v.email ? "" : " اضغط لتتبّعه."}`
          : v.status === "cancelled"
            ? "تم إلغاء طلبك."
            : v.status === "refunded"
              ? "تم استرداد قيمة طلبك."
              : v.status === "refund_sent"
                ? `أعدنا إليك ${keepSum(v.amount ?? "")}. قد يستغرق وصول المبلغ بضعة أيام.`
              : v.status === "delivered"
                ? "تم توصيل طلبك. شكرًا لك!"
                : v.status === "postponed"
                  ? `تم تأجيل توصيل طلبك إلى ${stageDay("ar", v)}${STAGE_REASON.ar[v.reason ?? ""] ? ` ${STAGE_REASON.ar[v.reason!]}` : ""}.`
                  : v.status === "failed"
                    ? `تعذّر توصيل طلبك${STAGE_REASON.ar[v.reason ?? ""] ? `: ${STAGE_REASON.ar[v.reason!]}` : ""}. ${v.next === "retry" ? `سنحاول مجددًا يوم ${stageDay("ar", v)}.` : v.next === "return" ? "سيعود الطلب إلى المتجر، وسيتواصل معك." : "تم إلغاء الطلب."}`
                    : "اكتمل طلبك. شكرًا لك!",
    }),
    tr: (v) => ({
      title: `Sipariş ${v.number}`,
      body:
        v.status === "return_approved"
          ? `İade talebiniz onaylandı.${v.reply ? ` ${v.reply}` : ""}`
          : v.status === "return_declined"
            ? `İade talebiniz reddedildi.${v.reply ? ` ${v.reply}` : ""}`
            : v.status === "shipped"
          ? `Siparişiniz yolda${v.tracking ? `: ${v.tracking}` : ""}.${v.email ? "" : " Takip etmek için dokunun."}`
          : v.status === "cancelled"
            ? "Siparişiniz iptal edildi."
            : v.status === "refunded"
              ? "Siparişiniz iade edildi."
              : v.status === "refund_sent"
                ? `${v.amount} iade edildi. Hesabınıza geçmesi birkaç gün sürebilir.`
              : v.status === "delivered"
                ? "Siparişiniz teslim edildi. Teşekkürler!"
                : v.status === "postponed"
                  ? `Teslimatınız ${stageDay("tr", v)} tarihine ertelendi${STAGE_REASON.tr[v.reason ?? ""] ? ` (${STAGE_REASON.tr[v.reason!]})` : ""}.`
                  : v.status === "failed"
                    ? `Siparişiniz teslim edilemedi${STAGE_REASON.tr[v.reason ?? ""] ? `: ${STAGE_REASON.tr[v.reason!]}` : ""}. ${v.next === "retry" ? `${stageDay("tr", v)} tarihinde tekrar deneyeceğiz.` : v.next === "return" ? "Sipariş mağazaya dönüyor; mağaza sizinle iletişime geçecek." : "Sipariş iptal edildi."}`
                    : "Siparişiniz tamamlandı. Teşekkürler!",
    }),
    fr: (v) => ({ title: `Commande ${v.number}`, body: orderUpdateFr(v) }),
  },
});

/** 304 A shop order's news in French. */
function orderUpdateFr(v: Values): string {
  const reply = v.reply ? ` ${v.reply}` : "";
  const reason = STAGE_REASON.fr[v.reason ?? ""];
  switch (v.status) {
    case "return_approved":
      return `Votre retour a été accepté.${reply}`;
    case "return_declined":
      return `Votre retour a été refusé.${reply}`;
    case "shipped":
      return `Votre commande est en route${v.tracking ? ` : ${v.tracking}` : ""}.${v.email ? "" : " Touchez pour la suivre."}`;
    case "cancelled":
      return "Votre commande a été annulée.";
    case "refunded":
      return "Votre commande a été remboursée.";
    case "refund_sent":
      return `Nous vous avons remboursé ${v.amount}. Le montant peut mettre quelques jours à vous parvenir.`;
    case "delivered":
      return "Votre commande a été livrée. Merci !";
    case "postponed":
      return `Votre livraison est reportée au ${stageDay("fr", v)}${reason ? ` (${reason})` : ""}.`;
    case "failed": {
      const next = v.next === "retry" ? `Nouvelle tentative le ${stageDay("fr", v)}.` : v.next === "return" ? "Elle retourne à la boutique, qui vous contactera." : "La commande a été annulée.";
      return `Nous n'avons pas pu livrer votre commande${reason ? ` : ${reason}` : ""}. ${next}`;
    }
    default:
      return "Votre commande est terminée. Merci !";
  }
}

/**
 * 132 Why a delivery moved or failed, as the customer reads it: never the
 * team's note, never the recipient's details (a gift's sender is the
 * customer). "other" says nothing more.
 */
export const STAGE_REASON: Record<CustomerLang, Record<string, string>> = everyLang({
  en: {
    customer_asked: "as you asked",
    recipient_away: "the recipient isn't available",
    shop_asked: "at the shop's request",
    weather: "because of the weather",
    wrong_address: "the address is wrong or incomplete",
    refused: "it was refused at the door",
    unreachable: "no one answered the phone",
  },
  ar: {
    customer_asked: "بناءً على طلبك",
    recipient_away: "لعدم توفّر المستلم",
    shop_asked: "بطلب من المتجر",
    weather: "بسبب الطقس",
    wrong_address: "العنوان غير صحيح أو غير مكتمل",
    refused: "رُفض استلامه",
    unreachable: "لم يُجب أحد على الهاتف",
  },
  tr: {
    customer_asked: "isteğiniz üzerine",
    recipient_away: "alıcı müsait değil",
    shop_asked: "mağazanın isteğiyle",
    weather: "hava koşulları nedeniyle",
    wrong_address: "adres yanlış veya eksik",
    refused: "kapıda teslim alınmadı",
    unreachable: "telefona kimse cevap vermedi",
  },
  fr: {
    customer_asked: "à votre demande",
    recipient_away: "destinataire absent",
    shop_asked: "à la demande de la boutique",
    weather: "à cause de la météo",
    wrong_address: "adresse erronée ou incomplète",
    refused: "refusée à la livraison",
    unreachable: "personne n'a répondu au téléphone",
  },
});

/** "Fri 20 Nov, 10:00–13:00": a stage's new day and slot in the language. */
function stageDay(lang: CustomerLang, v: Values): string {
  const day = v.date ? deliveryDayLabel(v.date, lang) : "";
  return v.slot ? `${day}${lang === "ar" ? "، " : ", "}${v.slot}` : day;
}

/** What a kind says in a language. English, and the languages made from it, take the day and the reason already in the customer's words (`day`, `why`). */
export function autoText(kind: AutoKind, lang: CustomerLang, values: Values): { title: string; body: string } {
  return AUTO_TEXT[kind][lang]({ ...values, day: stageDay(lang, values), why: STAGE_REASON[lang][values.reason ?? ""] ?? "" });
}

/** Which of the phone's choices (the app's settings) allows each kind. */
function phoneAllows(device: HostedDevice, kind: AutoKind): boolean {
  const prefs = device.pushPreferences ?? {};
  if (kind === "new_lesson") return prefs.new_lessons !== false;
  // Off unless the student turned it on.
  if (kind === "study_reminder") return prefs.daily_reminder === true;
  // 91.2 Order updates, unless the phone turned them off.
  if (kind === "order_update") return prefs.orders !== false;
  // 212 Asked for by the customer: unless the phone turned offers and news off.
  return prefs.announcements !== false;
}

function langOf(devices: HostedDevice[], fallback: CustomerLang): CustomerLang {
  return customerLangOrNull(devices.find((d) => customerLangOrNull(d.language))?.language) ?? fallback;
}

export interface AutoDeps {
  store: DataStore;
  key: Buffer;
  now: Date;
  send?: typeof sendPush;
  /** 175 Emails a guest customer (no account in the app) in the app's name; without it, guests aren't emailed. */
  guestMail?: GuestMailer;
}

/** 175 An email to a customer who ordered as a guest, in the app's name (lib/email/send.ts sendAppMail). */
export type GuestMailer = (app: App, to: string, mail: { subject: string; text: string }) => Promise<unknown>;

/** 175 The words around a guest's order email, in the customer's language (Modern Standard Arabic). */
const GUEST_MAIL: Record<CustomerLang, { hello: (name: string) => string; footer: (shop: string, number: string) => string }> = everyLang({
  en: {
    hello: (name) => (name ? `Dear ${name},` : "Hello,"),
    footer: (shop, number) => `If you have a question about your order, contact ${shop} and give the order number ${number}.`,
  },
  ar: {
    hello: (name) => (name ? `مرحبًا ${name}،` : "مرحبًا،"),
    footer: (shop, number) => `إن كان لديك سؤال عن طلبك، فتواصل مع ${shop} واذكر رقم الطلب ${number}.`,
  },
  tr: {
    hello: (name) => (name ? `Sayın ${name},` : "Merhaba,"),
    footer: (shop, number) => `Siparişinizle ilgili bir sorunuz olursa ${shop} ile iletişime geçin ve sipariş numarasını (${number}) belirtin.`,
  },
  fr: {
    hello: (name) => (name ? `Bonjour ${name},` : "Bonjour,"),
    footer: (shop, number) => `Pour toute question sur votre commande, contactez ${shop} en indiquant le numéro de commande ${number}.`,
  },
});

/** 175 The language of a guest's emails: the one they checked out in when the app has it, else the app's. */
async function guestLang(store: DataStore, app: App, wanted: string | null | undefined): Promise<CustomerLang> {
  const asked = customerLangOrNull(wanted);
  if (asked) {
    const layout = await store.getAppLayout(app.id);
    const available = (layout?.published ?? layout?.draft)?.languages.available;
    if (!available || (available as readonly string[]).includes(asked)) return asked;
  }
  return appLang(store, app.id);
}

type GuestOrder = Pick<CatalogOrder, "id" | "userId"> & Partial<Pick<CatalogOrder, "customer" | "lang">>;

/**
 * 175 A guest customer has no inbox or phone in the app: what a signed-in
 * customer is told (the order_update words) goes to the email they gave at
 * checkout, in their language, once per change. False when nothing was sent
 * (a signed-in customer, no email, no mailer, the owner turned order updates
 * off).
 */
export async function mailGuestOrder(deps: AutoDeps, app: App, order: GuestOrder, values: Values, options: { always?: boolean } = {}): Promise<boolean> {
  const to = order.customer?.email?.trim();
  if (order.userId !== null || !to || !deps.guestMail) return false;
  if (!options.always && !autoOn(app, "order_update")) return false;
  if (!autoKindsFor(app).includes("order_update")) return false;
  const lang = await guestLang(deps.store, app, order.lang);
  const text = AUTO_TEXT.order_update[lang]({ ...values, email: "1" });
  const shop = app.appName?.trim() || "—";
  const words = GUEST_MAIL[lang];
  try {
    await deps.guestMail(app, to, { subject: `${shop} · ${text.title}`, text: `${words.hello(order.customer?.name?.trim() ?? "")}\n\n${text.body}\n\n${words.footer(shop, values.number ?? "")}` });
    return true;
  } catch (e) {
    console.error(`[orders] the guest's order email failed: ${e instanceof Error ? e.message : String(e)}`.slice(0, 400));
    return false;
  }
}

export interface AutoItem {
  userId: number;
  /** What it's about, so it goes once (an appointment, a lesson, a day). */
  ref: string;
  values: Values;
  /** The push's ids: `course_id`, `appointment_id`… (`type` is the kind). */
  data?: Record<string, string>;
}

/** Sends one kind to these people, once each; how many people and phones. */
export async function notifyAuto(deps: AutoDeps, app: App, kind: AutoKind, items: AutoItem[], options: { always?: boolean } = {}): Promise<{ people: number; phones: number }> {
  const { store, now } = deps;
  const out = { people: 0, phones: 0 };
  // 91.3 An answer the person asked for goes whatever the owner's switch says.
  if (items.length === 0 || (!options.always && !autoOn(app, kind)) || !autoKindsFor(app).includes(kind)) return out;
  const account = serviceAccountOf(app, deps.key);
  const fallback = await appLang(store, app.id);
  for (const item of items) {
    if (!(await store.claimAutoNotice({ appId: app.id, kind, ref: item.ref, userId: item.userId, now }))) continue;
    const devices = await store.listHostedPushDevices(app.id, [item.userId]);
    const text = autoText(kind, langOf(devices, fallback), item.values);
    const title = text.title.slice(0, NOTIFICATION_TITLE_MAX);
    const body = text.body.slice(0, NOTIFICATION_BODY_MAX);
    const data = { ...item.data, type: kind };
    await store.createHostedNotification({ appId: app.id, userId: item.userId, title, body, data, createdAt: now });
    out.people += 1;
    const targets = devices.filter((d) => phoneAllows(d, kind)).map(pushTarget);
    if (!account || targets.length === 0) continue;
    try {
      // No notification ID: its opens count by kind (`type`).
      const result = await (deps.send ?? sendPush)(account, targets, { title, body, data }, { now });
      for (const token of result.invalidTokens) await store.clearHostedPushToken(app.id, token);
      out.phones += result.sent;
    } catch {
      // The inbox has it either way.
    }
  }
  if (out.people > 0) {
    const day = dayOf(now, await appZone(store, app));
    await store.addAnalyticsDaily(app.id, day, { metric: "auto_sent", key: kind, label: kind, value: out.people });
    if (out.phones > 0) await store.addAnalyticsDaily(app.id, day, { metric: "auto_pushed", key: kind, label: kind, value: out.phones });
  }
  return out;
}

function when(lang: CustomerLang, at: Date, zone: string): string {
  return formatDate(lang, at, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: zone });
}

/** 85.3 A new lesson in a course managed in the dashboard: its students. */
export async function notifyNewLesson(deps: AutoDeps, app: App, course: { id: number; title: string; active: boolean }, lesson: { id: number; title: string }) {
  if (!course.active || !(await appMayNotify(deps.store, app, deps.now))) return { people: 0, phones: 0 };
  const students = await deps.store.listCourseEnrollments({ appId: app.id, courseId: course.id });
  return notifyAuto(
    deps,
    app,
    "new_lesson",
    students.map((s) => ({ userId: s.userId, ref: `lesson:${lesson.id}`, values: { course: course.title, lesson: lesson.title }, data: { course_id: String(course.id), lesson_id: String(lesson.id) } })),
  );
}

/** 112.5 A student's assignment graded or sent back: the student, once per grading. */
export async function notifyGraded(
  deps: AutoDeps,
  app: App,
  course: { id: number; title: string },
  assignment: { id: number; title: string; maxPoints: number },
  submission: { userId: number; status: string; score: number | null; gradedAt: Date },
) {
  if (!(await appMayNotify(deps.store, app, deps.now))) return { people: 0, phones: 0 };
  const returned = submission.status === "returned";
  return notifyAuto(deps, app, "assignment_graded", [
    {
      userId: submission.userId,
      ref: `assignment:${assignment.id}:${submission.gradedAt.toISOString()}`,
      values: { course: course.title, assignment: assignment.title, score: `${submission.score ?? 0}/${assignment.maxPoints}`, returned: returned ? "1" : "" },
      data: { course_id: String(course.id), assignment_id: String(assignment.id) },
    },
  ]);
}

/** 85.3 An appointment the business confirmed (from waiting): its customer. */
export async function notifyAppointmentConfirmed(deps: AutoDeps, app: App, appointment: BookingAppointment, zone: string) {
  if (appointment.userId === null || !(await appMayNotify(deps.store, app, deps.now))) return { people: 0, phones: 0 };
  const lang = await appLang(deps.store, app.id);
  return notifyAuto(deps, app, "appointment_confirmed", [
    {
      userId: appointment.userId,
      ref: `appointment:${appointment.id}`,
      values: { service: appointment.serviceName, staff: appointment.staffName, when: when(lang, appointment.startAt, zone) },
      data: { appointment_id: String(appointment.id) },
    },
  ]);
}

/** 132 The money of an order cancelled after a failed delivery went back: its customer, once. */
export async function notifyOrderRefund(deps: AutoDeps, app: App, order: Pick<CatalogOrder, "id" | "userId">, amount: string) {
  if (order.userId === null || !(await appMayNotify(deps.store, app, deps.now))) return { people: 0, phones: 0 };
  return notifyAuto(
    deps,
    app,
    "order_update",
    [{ userId: order.userId, ref: `order:${order.id}:refund_sent`, values: { number: orderNumber(order), status: "refund_sent", amount }, data: { order_id: String(order.id) } }],
    { always: true },
  );
}

/** 132 A store order's delivery stage (shipped, postponed, a failed attempt): its customer, once per change. */
export async function notifyOrderStage(deps: AutoDeps, app: App, order: Pick<CatalogOrder, "id" | "userId" | "stageLog"> & Partial<Pick<CatalogOrder, "customer" | "lang">>, entry: OrderStageEntry) {
  if (!(await appMayNotify(deps.store, app, deps.now))) return { people: 0, phones: 0 };
  const values = {
    number: orderNumber(order),
    status: entry.stage,
    tracking: "",
    reason: entry.reason ?? "",
    next: entry.next ?? "",
    date: entry.date ?? "",
    slot: entry.slot ? slotLabel(entry.slot) : "",
  };
  // 175 A guest is told by email (with the tracking link, when the shop gave one).
  if (order.userId === null) {
    await mailGuestOrder(deps, app, order, { ...values, tracking: entry.stage === "shipped" ? (entry.trackingUrl ?? "") : "" });
    return { people: 0, phones: 0 };
  }
  return notifyAuto(deps, app, "order_update", [{ userId: order.userId, ref: `order:${order.id}:stage:${order.stageLog?.length ?? 0}`, values, data: { order_id: String(order.id) } }]);
}

/** 91.2 An order of a shop without a website completed or cancelled (Orders, the Owner API): its customer; 132 delivered, when its delivery stage completed it. */
export async function notifyOrderUpdate(deps: AutoDeps, app: App, order: GuestOrder, status: "completed" | "cancelled" | "delivered") {
  if (!(await appMayNotify(deps.store, app, deps.now))) return { people: 0, phones: 0 };
  // 175 A guest is told by email.
  if (order.userId === null) {
    await mailGuestOrder(deps, app, order, { number: orderNumber(order), status });
    return { people: 0, phones: 0 };
  }
  return notifyAuto(deps, app, "order_update", [
    { userId: order.userId, ref: `order:${order.id}:${status}`, values: { number: orderNumber(order), status }, data: { order_id: String(order.id) } },
  ]);
}

/** 91.3 The shop's answer to a return the customer asked for. Always told: the customer is waiting for it. */
export async function notifyReturnDecision(deps: AutoDeps, app: App, order: Pick<CatalogOrder, "id" | "userId">, decision: "approved" | "declined", reply: string | null) {
  if (order.userId === null || !(await appMayNotify(deps.store, app, deps.now))) return { people: 0, phones: 0 };
  return notifyAuto(
    deps,
    app,
    "order_update",
    [{ userId: order.userId, ref: `return:${order.id}:${decision}`, values: { number: orderNumber(order), status: `return_${decision}`, reply: reply ?? "" }, data: { order_id: String(order.id) } }],
    { always: true },
  );
}

/** 91.2 A change to an order on a connected platform (lib/hosted/order-watch.ts): its customer, once per change. */
export async function notifyPlatformOrder(
  deps: AutoDeps,
  app: App,
  userId: number,
  order: { id: string; number: string; status: "shipped" | "completed" | "cancelled" | "refunded"; tracking: string; ref: string },
) {
  if (!(await appMayNotify(deps.store, app, deps.now))) return { people: 0, phones: 0 };
  return notifyAuto(deps, app, "order_update", [
    { userId, ref: `order:${order.ref}`, values: { number: order.number, status: order.status, tracking: order.tracking }, data: { order_id: order.id } },
  ]);
}

/** The app may send notifications now: its client is active and its licence lets it run (289.17 also the live reminders). */
export async function appMayNotify(store: DataStore, app: App, now: Date): Promise<boolean> {
  const [client, license] = await Promise.all([store.getClientById(app.clientId), store.getLicenseForApp(app.clientId, app.id)]);
  return mayNotify(client, license, now);
}

function mayNotify(client: Client | null, license: License | null, now: Date): client is Client {
  return client?.status === "active" && appIsActive(license, client, now);
}

export type AutoRunReport = Partial<Record<AutoKind, number>>;

/** The frequent job's part: what is due now, in every hosted app that has it on. */
export async function runAutoNotifications(deps: AutoDeps): Promise<AutoRunReport> {
  const { store, now } = deps;
  const report: AutoRunReport = {};
  const add = (kind: AutoKind, n: number) => {
    if (n > 0) report[kind] = (report[kind] ?? 0) + n;
  };
  const hour = 3_600_000;
  const withKinds = (await store.listApps()).flatMap((app) => {
    const kinds = app.demo ? [] : autoKindsFor(app).filter((k) => autoOn(app, k));
    return kinds.length ? [{ app, kinds }] : [];
  });
  // 274.6 Their accounts and licenses in two reads, not two or three an app every five minutes.
  const accountOf = await accountsOfApps(store, withKinds.map(({ app }) => app));
  const active = withKinds.flatMap(({ app, kinds }) => {
    const { client, license } = accountOf(app);
    return mayNotify(client, license, now) ? [{ app, kinds, zone: zoneOf(app, client) }] : [];
  });
  for (const { app, kinds, zone } of active) {
    // 274.6 The app's language is read once there is something to tell.
    let read: Promise<CustomerLang> | undefined;
    const langOf = () => (read ??= appLang(store, app.id));
    try {
      if (kinds.includes("appointment_reminder")) {
        const { items } = await store.listBookingAppointments({
          appId: app.id,
          statuses: ["approved"],
          startFrom: new Date(now.getTime() + hour),
          startBefore: new Date(now.getTime() + AUTO_TIMING.appointmentHours * hour),
          offset: 0,
          limit: 500,
        });
        const due = items.filter((a): a is BookingAppointment & { userId: number } => a.userId !== null);
        const lang = due.length ? await langOf() : "en";
        const sent = await notifyAuto(
          deps,
          app,
          "appointment_reminder",
          due.map((a) => ({
            userId: a.userId,
            ref: `appointment:${a.id}:${a.startAt.toISOString()}`,
            values: { service: a.serviceName, staff: a.staffName, when: when(lang, a.startAt, zone) },
            data: { appointment_id: String(a.id) },
          })),
        );
        add("appointment_reminder", sent.people);
      }
      if (kinds.includes("class_soon")) {
        const sessions = (await store.listClassSessions({ appId: app.id, startFrom: now, startBefore: new Date(now.getTime() + AUTO_TIMING.classHours * hour) })).filter((s) => s.status === "scheduled");
        if (sessions.length) {
          const bookings = await store.listClassBookings({ appId: app.id, sessionIds: sessions.map((s) => s.id), status: "booked" });
          const byId = new Map(sessions.map((s) => [s.id, s]));
          const items: AutoItem[] = [];
          for (const b of bookings) {
            const s = byId.get(b.sessionId);
            if (!s || b.userId === null) continue;
            items.push({ userId: b.userId, ref: `class:${s.id}`, values: { class: s.serviceName, coach: s.staffName, time: utcToLocal(s.startAt, zone).time }, data: { class_id: String(s.id) } });
          }
          add("class_soon", (await notifyAuto(deps, app, "class_soon", items)).people);
        }
      }
      if (kinds.includes("membership_ending")) {
        const until = now.getTime() + AUTO_TIMING.membershipDays * 24 * hour;
        const ending = (await store.listMemberships({ appId: app.id, limit: 2000 })).filter((m) => m.status === "active" && m.endsAt !== null && m.endsAt.getTime() > now.getTime() && m.endsAt.getTime() <= until);
        const lang = ending.length ? await langOf() : "en";
        const sent = await notifyAuto(
          deps,
          app,
          "membership_ending",
          ending.map((m) => ({
            userId: m.userId,
            ref: `membership:${m.id}:${m.endsAt!.toISOString()}`,
            values: { plan: m.planName, date: formatDate(lang, m.endsAt!, { day: "numeric", month: "long", timeZone: zone }) },
          })),
        );
        add("membership_ending", sent.people);
      }
      if (kinds.includes("event_soon")) {
        const until = now.getTime() + AUTO_TIMING.eventHours * hour;
        const events = (await store.listEvents(app.id)).filter((e) => e.status === "published" && e.startAt.getTime() > now.getTime() && e.startAt.getTime() <= until);
        for (const event of events) {
          const holders = new Set((await store.listTickets({ appId: app.id, eventId: event.id })).filter((t) => t.status === "valid" && t.userId !== null).map((t) => t.userId!));
          const lang = await langOf();
          const sent = await notifyAuto(
            deps,
            app,
            "event_soon",
            [...holders].map((userId) => ({ userId, ref: `event:${event.id}`, values: { event: event.title, when: when(lang, event.startAt, zone) }, data: { event_id: String(event.id) } })),
          );
          add("event_soon", sent.people);
        }
      }
      // 112.5 Live classes starting in the next hour: their courses' students.
      if (kinds.includes("live_class_soon")) {
        const until = now.getTime() + AUTO_TIMING.liveMinutes * 60_000;
        const soon = (app.courseSetup?.courses ?? [])
          .filter((c) => c.active && !c.teacherStage)
          .flatMap((c) => c.topics.flatMap((t) => (t.live ?? []).map((live) => ({ course: c, live }))))
          .filter(({ live }) => Date.parse(live.startsAt) > now.getTime() && Date.parse(live.startsAt) <= until);
        for (const { course, live } of soon) {
          const students = await store.listCourseEnrollments({ appId: app.id, courseId: course.id });
          const sent = await notifyAuto(
            deps,
            app,
            "live_class_soon",
            students.map((s) => ({
              userId: s.userId,
              ref: `live:${live.id}:${live.startsAt}`,
              values: { live: live.title, course: course.title, time: utcToLocal(new Date(live.startsAt), zone).time },
              data: { course_id: String(course.id), live_id: String(live.id) },
            })),
          );
          add("live_class_soon", sent.people);
        }
      }
      if (kinds.includes("study_reminder")) {
        const local = utcToLocal(now, zone);
        const hourNow = Number(local.time.slice(0, 2));
        if (hourNow >= AUTO_TIMING.studyFrom && hourNow < AUTO_TIMING.studyUntil) {
          const courses = new Map((app.courseSetup?.courses ?? []).filter((c) => c.active).map((c) => [c.id, c.title]));
          const firstCourse = new Map<number, string>();
          for (const e of await store.listCourseEnrollments({ appId: app.id })) {
            const title = courses.get(e.courseId);
            if (title && !firstCourse.has(e.userId)) firstCourse.set(e.userId, title);
          }
          // Only students one of whose phones has the reminder on.
          const on = new Set((await store.listHostedPushDevices(app.id, [...firstCourse.keys()])).filter((d) => d.pushPreferences?.daily_reminder === true).map((d) => d.userId));
          const sent = await notifyAuto(
            deps,
            app,
            "study_reminder",
            [...firstCourse].filter(([userId]) => on.has(userId)).map(([userId, course]) => ({ userId, ref: `day:${local.date}`, values: { course } })),
          );
          add("study_reminder", sent.people);
        }
      }
    } catch (error) {
      // One app's trouble never stops the others'.
      console.error("[auto-notifications]", app.id, error instanceof Error ? error.message : String(error));
    }
  }
  // Carts left: every store app's at once, oldest first.
  const carts = await store.listLeftHostedCarts(new Date(now.getTime() - AUTO_TIMING.cartDays * 24 * hour), new Date(now.getTime() - AUTO_TIMING.cartHours * hour), 200);
  const withCarts = new Map(active.filter(({ kinds }) => kinds.includes("cart_left")).map(({ app }) => [app.id, app]));
  for (const cart of carts) {
    const app = withCarts.get(cart.appId);
    if (!app || !(await store.markHostedCartReminded(app.id, cart.userId, cart.updatedAt, now))) continue;
    add("cart_left", (await notifyAuto(deps, app, "cart_left", [{ userId: cart.userId, ref: `cart:${cart.updatedAt.toISOString()}`, values: {} }])).people);
  }
  return report;
}
