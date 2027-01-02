import { appCustomerLang } from "../bookings/reschedule";
import { formatCents } from "../catalog/money";
import type { App } from "../data/types";
import type { DataStore } from "../data/store";
import { notifyDeps } from "../delivery/flow";
import { asLang, deliver, type Words } from "../delivery/notify";
import type { sendPush } from "../hosted/push";
import type { CustomerLang } from "../i18n/customer-lang";
import { everyLangIn } from "../i18n/every-lang";
import type { HsOrder, HsPro, HsSettings } from "./types";
import { orderReference } from "./views";

/**
 * 331 What the customer and the professional are told (`home_service_update`,
 * `home_service_job`), in their phones' language or the app's: a price, the
 * professional on the way, arrived and done; a new request near the
 * professional, the job given to them, and what the other wrote.
 */
export type HsCustomerNews = "given" | "offer" | "on_the_way" | "arrived" | "done" | "left" | "company_cancelled" | "expired" | "message" | "reply";
export type HsProNews = "request" | "asked" | "chosen" | "cancelled" | "warranty" | "message" | "approved" | "refused";

type Say = (who: string, what: string) => Words;
const CUSTOMER: Record<HsCustomerNews, Record<CustomerLang, Say>> = everyLangIn<HsCustomerNews, Say>({
  offer: {
    en: (who, what) => ({ title: "A new price", body: `${who}: ${what}` }),
    ar: (who, what) => ({ title: "وصلك عرض جديد", body: `${who}: ${what}` }),
    tr: (who, what) => ({ title: "Yeni bir teklif", body: `${who}: ${what}` }),
    fr: (who, what) => ({ title: "Un nouveau prix", body: `${who} : ${what}` }),
  },
  given: {
    en: (who, what) => ({ title: `${who} has your job`, body: `The price agreed: ${what}` }),
    ar: (who, what) => ({ title: `${who} سيتولى طلبك`, body: `السعر المتفق عليه: ${what}` }),
    tr: (who, what) => ({ title: `İşinizi ${who} yapacak`, body: `Anlaşılan fiyat: ${what}` }),
    fr: (who, what) => ({ title: `${who} s'occupe de votre demande`, body: `Le prix convenu : ${what}` }),
  },
  on_the_way: {
    en: (who) => ({ title: `${who} is on the way`, body: "Follow them on the map." }),
    ar: (who) => ({ title: `${who} في الطريق إليك`, body: "تابعه على الخريطة." }),
    tr: (who) => ({ title: `${who} yolda`, body: "Haritadan takip edin." }),
    fr: (who) => ({ title: `${who} est en route`, body: "Suivez son trajet sur la carte." }),
  },
  arrived: {
    en: (who) => ({ title: `${who} has arrived`, body: "They are at your door." }),
    ar: (who) => ({ title: `وصل ${who}`, body: "الفني أمام بابك." }),
    tr: (who) => ({ title: `${who} geldi`, body: "Kapınızda." }),
    fr: (who) => ({ title: `${who} est arrivé`, body: "Votre professionnel est devant chez vous." }),
  },
  done: {
    en: (who) => ({ title: "The work is done", body: `How was ${who}?` }),
    ar: (who) => ({ title: "انتهى العمل", body: `كيف كان ${who}؟` }),
    tr: (who) => ({ title: "İş tamamlandı", body: `${who} nasıldı?` }),
    fr: (who) => ({ title: "Le travail est terminé", body: `Comment était ${who} ?` }),
  },
  left: {
    en: (who, what) => ({ title: `${who} can't come`, body: `Ask again for ${what}, and others will send their prices.` }),
    ar: (who, what) => ({ title: `اعتذر ${who} عن الحضور`, body: `اطلب ${what} مرة أخرى لتصلك عروض غيره.` }),
    tr: (who, what) => ({ title: `${who} gelemiyor`, body: `${what} için yeniden istek gönderin; başkaları teklif verecek.` }),
    fr: (who, what) => ({ title: `${who} ne peut pas venir`, body: `Refaites votre demande pour ${what} : d'autres enverront leur prix.` }),
  },
  company_cancelled: {
    en: (_, what) => ({ title: "Your request was cancelled", body: what }),
    ar: (_, what) => ({ title: "تم إلغاء طلبك", body: what }),
    tr: (_, what) => ({ title: "İsteğiniz iptal edildi", body: what }),
    fr: (_, what) => ({ title: "Votre demande a été annulée", body: what }),
  },
  expired: {
    en: (_, what) => ({ title: "Your request has ended", body: `The time for prices is over: ${what}. You can ask again.` }),
    ar: (_, what) => ({ title: "انتهت مدة طلبك", body: `انتهى وقت استقبال العروض: ${what}. يمكنك الطلب من جديد.` }),
    tr: (_, what) => ({ title: "İsteğinizin süresi doldu", body: `Teklif süresi bitti: ${what}. Yeniden istek gönderebilirsiniz.` }),
    fr: (_, what) => ({ title: "Votre demande a expiré", body: `Le délai des offres est passé : ${what}. Vous pouvez la refaire.` }),
  },
  message: { en: (who, what) => ({ title: who, body: what }), ar: (who, what) => ({ title: who, body: what }), tr: (who, what) => ({ title: who, body: what }), fr: (who, what) => ({ title: who, body: what }) },
  reply: {
    en: (_, what) => ({ title: "An answer to your complaint", body: what }),
    ar: (_, what) => ({ title: "رد على شكواك", body: what }),
    tr: (_, what) => ({ title: "Şikâyetinize yanıt", body: what }),
    fr: (_, what) => ({ title: "Réponse à votre réclamation", body: what }),
  },
});

const PRO: Record<HsProNews, Record<CustomerLang, Say>> = everyLangIn<HsProNews, Say>({
  request: {
    en: (where, what) => ({ title: "A new request near you", body: `${what}, ${where}` }),
    ar: (where, what) => ({ title: "طلب جديد قريب منك", body: `${what}، ${where}` }),
    tr: (where, what) => ({ title: "Yakınınızda yeni istek", body: `${what}, ${where}` }),
    fr: (where, what) => ({ title: "Nouvelle demande près de vous", body: `${what}, ${where}` }),
  },
  asked: {
    en: (where, what) => ({ title: "A customer asked for you", body: `${what}, ${where}` }),
    ar: (where, what) => ({ title: "عميل يطلبك أنت", body: `${what}، ${where}` }),
    tr: (where, what) => ({ title: "Bir müşteri sizi istiyor", body: `${what}, ${where}` }),
    fr: (where, what) => ({ title: "Un client vous demande", body: `${what}, ${where}` }),
  },
  chosen: {
    en: (who, what) => ({ title: "The job is yours", body: `${who} chose your price: ${what}` }),
    ar: (who, what) => ({ title: "المهمة لك", body: `اختار ${who} عرضك: ${what}` }),
    tr: (who, what) => ({ title: "İş sizin", body: `${who} teklifinizi seçti: ${what}` }),
    fr: (who, what) => ({ title: "Le travail est pour vous", body: `${who} a choisi votre prix : ${what}` }),
  },
  cancelled: {
    en: (_, what) => ({ title: "The job was cancelled", body: what }),
    ar: (_, what) => ({ title: "تم إلغاء المهمة", body: what }),
    tr: (_, what) => ({ title: "İş iptal edildi", body: what }),
    fr: (_, what) => ({ title: "Le travail est annulé", body: what }),
  },
  warranty: {
    en: (who, what) => ({ title: "Back under your warranty", body: `${who}: ${what}` }),
    ar: (who, what) => ({ title: "طلب إعادة ضمن ضمانك", body: `${who}: ${what}` }),
    tr: (who, what) => ({ title: "Garantinizden yeni istek", body: `${who}: ${what}` }),
    fr: (who, what) => ({ title: "Retour sous votre garantie", body: `${who} : ${what}` }),
  },
  message: { en: (who, what) => ({ title: who, body: what }), ar: (who, what) => ({ title: who, body: what }), tr: (who, what) => ({ title: who, body: what }), fr: (who, what) => ({ title: who, body: what }) },
  approved: {
    en: () => ({ title: "Welcome to the team", body: "Your account is checked. Turn yourself on to get requests." }),
    ar: () => ({ title: "أهلًا بك في الفريق", body: "تم توثيق حسابك. فعّل حالتك لتصلك الطلبات." }),
    tr: () => ({ title: "Ekibe hoş geldiniz", body: "Hesabınız onaylandı. İstek almak için kendinizi açık yapın." }),
    fr: () => ({ title: "Bienvenue dans l'équipe", body: "Votre compte est vérifié. Passez en ligne pour recevoir des demandes." }),
  },
  refused: {
    en: (_, what) => ({ title: "Your application", body: what }),
    ar: (_, what) => ({ title: "بخصوص طلب انضمامك", body: what }),
    tr: (_, what) => ({ title: "Başvurunuz hakkında", body: what }),
    fr: (_, what) => ({ title: "Votre candidature", body: what }),
  },
});

export const customerWords = (news: HsCustomerNews, lang: CustomerLang, who = "", what = "") => CUSTOMER[news][lang](who, what);
export const proWords = (news: HsProNews, lang: CustomerLang, who = "", what = "") => PRO[news][lang](who, what);

export interface TellDeps {
  store: DataStore;
  app: App;
  now: Date;
  send?: typeof sendPush;
}

const safely = async (work: () => Promise<number>): Promise<number> => {
  try {
    return await work();
  } catch (e) {
    console.error("[home-services] tell", e instanceof Error ? e.message : e);
    return 0;
  }
};

export function tellCustomer(deps: TellDeps, order: HsOrder, news: HsCustomerNews, who = "", what: string | null = null): Promise<number> {
  const userId = order.userId;
  if (userId === null) return Promise.resolve(0);
  return safely(async () => {
    const lang = asLang(order.lang) ?? (await appCustomerLang(deps.store, deps.app.id));
    return deliver(notifyDeps(deps), userId, customerWords(news, lang, who, what ?? `${order.problem} · ${orderReference(order)}`), { type: "home_service_update", service_request_id: String(order.id), ...(news === "message" ? { service_about: "message" } : {}) }, true);
  });
}

/** A professional the company added by number is told from the first time they sign in with it; one without an account yet, nothing. */
export function tellPro(deps: TellDeps, pro: Pick<HsPro, "userId" | "phone">, news: HsProNews, order: HsOrder | null, who = "", what: string | null = null): Promise<number> {
  return safely(async () => {
    const userId = pro.userId ?? (pro.phone ? ((await deps.store.getHostedUserByPhone(deps.app.id, pro.phone))?.id ?? null) : null);
    if (userId === null || userId === order?.userId) return 0;
    const devices = await deps.store.listHostedPushDevices(deps.app.id, [userId], "customers");
    const lang = asLang(devices[0]?.language) ?? (await appCustomerLang(deps.store, deps.app.id));
    return deliver(notifyDeps(deps), userId, proWords(news, lang, who, what ?? order?.problem ?? ""), { type: "home_service_job", ...(order ? { service_request_id: String(order.id) } : {}), ...(news === "message" ? { service_about: "message" } : {}) }, false);
  });
}

export const priceText = (cents: number, settings: Pick<HsSettings, "currency">, lang: string | null) => formatCents(cents, settings.currency, lang);
