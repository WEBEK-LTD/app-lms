import { CUSTOMER_LANGS, type CustomerLang } from "../i18n/customer-lang";
import { everyLangIn } from "../i18n/every-lang";
import { appCustomerLang as appLang } from "../bookings/reschedule";
import type { DataStore } from "../data/store";
import type { App, Courier, HostedDevice, PushAudience, Shipment, ShipmentStatus } from "../data/types";
import { NOTIFICATION_BODY_MAX, NOTIFICATION_TITLE_MAX } from "../hosted/notify";
import { pushTarget, sendPush, type PushMessage, type ServiceAccount } from "../hosted/push";
import { staffPushAudience } from "../school/staff-app";
import { shipmentReference } from "./service";

/**
 * 104 What the customer and the couriers are told: the customer when their
 * shipment moves to another stage (`shipment_update`), a courier when a job
 * is given to them, or, when couriers take jobs themselves, when a new one
 * waits (`courier_job`). Each goes to the person's inbox and to their phones
 * (the customer's that allow order updates), in the customer's language or
 * the app's.
 */

export interface DeliveryNotifyDeps {
  store: DataStore;
  app: App;
  account: ServiceAccount | null;
  /** 104.8.2 Yallapp Courier's own push account, for the couriers' phones on Yallapp Courier; missing: they get none. */
  courierAccount?: ServiceAccount | null;
  now: Date;
  send?: typeof sendPush;
}

export type Words = { title: string; body: string };

const CUSTOMER: Partial<Record<ShipmentStatus, Record<CustomerLang, (ref: string, courier: string) => Words>>> = everyLangIn({
  pending: {
    en: (ref) => ({ title: "We got your shipment", body: `${ref} is waiting for a courier. We'll tell you when one is on the way.` }),
    ar: (ref) => ({ title: "استلمنا شحنتك", body: `${ref} بانتظار مندوب. سنخبرك حين يكون في الطريق.` }),
    tr: (ref) => ({ title: "Gönderiniz alındı", body: `${ref} bir kurye bekliyor. Kurye yola çıkınca size haber vereceğiz.` }),
    fr: (ref) => ({ title: "Envoi bien reçu", body: `${ref} attend un livreur. Nous vous préviendrons dès qu'il sera en route.` }),
  },
  assigned: {
    en: (ref, courier) => ({ title: "A courier has your shipment", body: `${courier} is coming to pick up ${ref}.` }),
    ar: (ref, courier) => ({ title: "مندوب في طريقه إليك", body: `${courier} في الطريق لاستلام ${ref}.` }),
    tr: (ref, courier) => ({ title: "Gönderiniz bir kuryede", body: `${courier}, ${ref} gönderisini almaya geliyor.` }),
    fr: (ref, courier) => ({ title: "Un livreur prend votre colis", body: `${courier} vient chercher ${ref}.` }),
  },
  picked_up: {
    en: (ref) => ({ title: "Your parcel was picked up", body: `${ref} is with the courier.` }),
    ar: (ref) => ({ title: "تم استلام الطرد", body: `${ref} مع المندوب الآن.` }),
    tr: (ref) => ({ title: "Paketiniz alındı", body: `${ref} kuryede.` }),
    fr: (ref) => ({ title: "Colis récupéré", body: `${ref} est avec le livreur.` }),
  },
  on_the_way: {
    en: (ref) => ({ title: "Your parcel is on the way", body: `${ref} is on its way to the drop-off.` }),
    ar: (ref) => ({ title: "الطرد في الطريق", body: `${ref} في الطريق إلى مكان التسليم.` }),
    tr: (ref) => ({ title: "Paketiniz yolda", body: `${ref} teslimat adresine gidiyor.` }),
    fr: (ref) => ({ title: "Votre colis est en route", body: `${ref} est en route vers l'adresse de livraison.` }),
  },
  delivered: {
    en: (ref) => ({ title: "Delivered", body: `${ref} was delivered. Thank you for sending with us.` }),
    ar: (ref) => ({ title: "تم التسليم", body: `تم تسليم ${ref}. شكرًا لثقتك بنا.` }),
    tr: (ref) => ({ title: "Teslim edildi", body: `${ref} teslim edildi. Bizi tercih ettiğiniz için teşekkürler.` }),
    fr: (ref) => ({ title: "Colis livré", body: `${ref} a été livré. Merci de nous avoir confié votre envoi.` }),
  },
  failed: {
    en: (ref) => ({ title: "We couldn't deliver your parcel", body: `${ref} couldn't be delivered. We'll get in touch with you.` }),
    ar: (ref) => ({ title: "تعذّر تسليم الطرد", body: `تعذّر تسليم ${ref}. سنتواصل معك.` }),
    tr: (ref) => ({ title: "Paketiniz teslim edilemedi", body: `${ref} teslim edilemedi. Sizinle iletişime geçeceğiz.` }),
    fr: (ref) => ({ title: "Livraison impossible", body: `${ref} n'a pas pu être livré. Nous vous contacterons.` }),
  },
  cancelled: {
    en: (ref) => ({ title: "Shipment cancelled", body: `${ref} was cancelled.` }),
    ar: (ref) => ({ title: "تم إلغاء الشحنة", body: `تم إلغاء ${ref}.` }),
    tr: (ref) => ({ title: "Gönderi iptal edildi", body: `${ref} iptal edildi.` }),
    fr: (ref) => ({ title: "Envoi annulé", body: `${ref} a été annulé.` }),
  },
});

const COURIER: Record<"given" | "waiting", Record<CustomerLang, (ref: string, place: string) => Words>> = everyLangIn({
  given: {
    en: (ref, place) => ({ title: "New job for you", body: `${ref}: pick it up at ${place}.` }),
    ar: (ref, place) => ({ title: "مهمة جديدة لك", body: `${ref}: الاستلام من ${place}.` }),
    tr: (ref, place) => ({ title: "Size yeni bir iş", body: `${ref}: ${place} adresinden alın.` }),
    fr: (ref, place) => ({ title: "Nouvelle mission pour vous", body: `${ref} : retrait à cette adresse : ${place}.` }),
  },
  waiting: {
    en: (ref, place) => ({ title: "A new job is waiting", body: `${ref} from ${place}. Take it in the app.` }),
    ar: (ref, place) => ({ title: "مهمة جديدة بانتظار مندوب", body: `${ref} من ${place}. استلمها من التطبيق.` }),
    tr: (ref, place) => ({ title: "Yeni bir iş bekliyor", body: `${place} adresinden ${ref}. Uygulamadan alın.` }),
    fr: (ref, place) => ({ title: "Une mission vous attend", body: `${ref}, retrait : ${place}. Acceptez-la dans l'appli.` }),
  },
});

export const asLang = (code: string | null | undefined): CustomerLang | null => CUSTOMER_LANGS.find((l) => l === code) ?? null;

/** To the person's inbox and phones (`onlyOrders`: those that allow order updates); returns the phones reached. */
/** 112.3 The pushes for the couriers' and drivers' own app only; every other one is the customers' app's. */
export const SECOND_APP_PUSHES: readonly string[] = ["courier_job", "ride_offer"];

/** 116 The pushes to a school's or academy's teachers and staff: the staff app's when the project has one (lib/school/staff-app.ts). */
export const STAFF_PUSHES: readonly string[] = ["school_staff", "school_leave", "school_report", "uni_advisee", "teacher_course", "teacher_question"];

/** 112.3 Whose app a push of this type is for; 116 the staff's pushes go to the staff app of a project with one. */
export const pushAudienceOf = (type: string | undefined, app?: Pick<App, "appType" | "vertical" | "staffApp">): PushAudience =>
  type && SECOND_APP_PUSHES.includes(type) ? "second" : type && app && STAFF_PUSHES.includes(type) ? staffPushAudience(app) : "customers";

export async function deliver(
  deps: DeliveryNotifyDeps,
  userId: number,
  words: Words,
  data: Record<string, string>,
  onlyOrders: boolean,
  /** 116 Whose phones, when not the push type's own (a teacher's library loan goes to the staff app). */
  audience: PushAudience = pushAudienceOf(data.type, deps.app),
): Promise<number> {
  const { store, app, now } = deps;
  const title = words.title.slice(0, NOTIFICATION_TITLE_MAX);
  const body = words.body.slice(0, NOTIFICATION_BODY_MAX);
  const notification = await store.createHostedNotification({ appId: app.id, userId, title, body, data, createdAt: now });
  if (!deps.account && !deps.courierAccount) return 0;
  // 112.3 A courier's job or a driver's offer goes to the second app's phones, the customers' updates to the customers' app's.
  const devices = (await store.listHostedPushDevices(app.id, [userId], audience)).filter((d) => !onlyOrders || d.pushPreferences?.orders !== false);
  const message = { title, body, data: { ...data, notification_id: String(notification.id) } };
  // 104.8.2 Phones on Yallapp Courier get it from Yallapp Courier's Firebase project, with the company it is from.
  const own = devices.filter((d) => !d.courierDeviceId);
  const hub = devices.filter((d) => d.courierDeviceId);
  return (
    (await pushTo(deps, deps.account, own, message, false)) +
    (await pushTo(deps, deps.courierAccount ?? null, hub, { ...message, data: { ...message.data, app_id: app.id } }, true))
  );
}

/** One push to these phones; returns those reached. Tokens the service says are gone are forgotten (on Yallapp Courier too). */
async function pushTo(deps: DeliveryNotifyDeps, account: ServiceAccount | null, devices: HostedDevice[], message: PushMessage, hub: boolean): Promise<number> {
  if (!account || devices.length === 0) return 0;
  try {
    const result = await (deps.send ?? sendPush)(account, devices.map(pushTarget), message, { now: deps.now });
    for (const token of result.invalidTokens) {
      await deps.store.clearHostedPushToken(deps.app.id, token);
      if (hub) await deps.store.clearCourierPushToken(token, null);
    }
    return result.sent;
  } catch {
    // The inbox has it either way.
    return 0;
  }
}

/** Tells the customer their shipment moved to `status`; returns the phones reached. */
export async function tellCustomer(deps: DeliveryNotifyDeps, shipment: Shipment): Promise<number> {
  const text = CUSTOMER[shipment.status];
  // 105.1 A food order's courier job: the customer hears of the order itself (lib/food/notify.ts).
  if (!text || shipment.userId === null || shipment.foodOrderId) return 0;
  const lang = asLang(shipment.lang) ?? (await appLang(deps.store, deps.app.id));
  const words = text[lang](shipmentReference(shipment), shipment.courierName ?? "");
  return deliver(deps, shipment.userId, words, { type: "shipment_update", shipment_id: String(shipment.id) }, true);
}

/** The courier's account: the customer account with the courier's number (or email). */
async function courierUser(store: DataStore, courier: Courier) {
  if (courier.phone) return store.getHostedUserByPhone(courier.appId, courier.phone);
  return courier.email ? store.getHostedEmailUser(courier.appId, courier.email) : null;
}

/** Tells couriers of a job: `given` to the one who has it, `waiting` to those on duty who may take it. */
export async function tellCouriers(deps: DeliveryNotifyDeps, shipment: Shipment, couriers: Courier[], kind: "given" | "waiting"): Promise<number> {
  let pushed = 0;
  const appLanguage = await appLang(deps.store, deps.app.id);
  for (const courier of couriers) {
    if (!courier.active) continue;
    const user = await courierUser(deps.store, courier);
    if (!user) continue;
    const devices = await deps.store.listHostedPushDevices(deps.app.id, [user.id], "second");
    const lang = asLang(devices[0]?.language) ?? appLanguage;
    const words = COURIER[kind][lang](shipmentReference(shipment), shipment.pickup.address);
    pushed += await deliver(deps, user.id, words, { type: "courier_job", shipment_id: String(shipment.id) }, false);
  }
  return pushed;
}
