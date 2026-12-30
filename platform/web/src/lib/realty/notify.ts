import { appCustomerLang } from "../bookings/reschedule";
import type { App } from "../data/types";
import type { DataStore } from "../data/store";
import { notifyDeps } from "../delivery/flow";
import { asLang, deliver, type Words } from "../delivery/notify";
import type { CustomerLang } from "../i18n/customer-lang";
import { everyLangIn } from "../i18n/every-lang";
import { pushToOwner, type OwnerPushDeps } from "../owner/push";
import type { RealtyConnectorDeps } from "../hosted/connectors/realty";
import { formatDate } from "@/i18n/format";

/**
 * 310 What the office's customers are told on their phones and in their
 * inbox (`realty_update`): a visit confirmed or cancelled, a contract to
 * read, and an instalment that is due soon. In the app's language.
 */
export type RealtyNews = "viewing_confirmed" | "viewing_cancelled" | "contract_sent" | "payment_due";

const WORDS: Record<RealtyNews, Record<CustomerLang, (what: string, when: string) => Words>> = everyLangIn({
  viewing_confirmed: {
    en: (what, when) => ({ title: "Your visit is confirmed", body: `${what}, ${when}. We are waiting for you.` }),
    ar: (what, when) => ({ title: "تم تأكيد المعاينة", body: `${what}، ${when}. نحن في انتظارك.` }),
    tr: (what, when) => ({ title: "Ziyaretiniz onaylandı", body: `${what}, ${when}. Sizi bekliyoruz.` }),
    fr: (what, when) => ({ title: "Visite confirmée", body: `${what}, ${when}. Nous vous attendons.` }),
  },
  viewing_cancelled: {
    en: (what, when) => ({ title: "Visit cancelled", body: `The office cancelled your visit: ${what}, ${when}. You can book another time.` }),
    ar: (what, when) => ({ title: "تم إلغاء المعاينة", body: `ألغى المكتب معاينتك: ${what}، ${when}. يمكنك حجز موعد آخر.` }),
    tr: (what, when) => ({ title: "Ziyaret iptal edildi", body: `Ofis ziyaretinizi iptal etti: ${what}, ${when}. Başka bir saat seçebilirsiniz.` }),
    fr: (what, when) => ({ title: "Visite annulée", body: `L'agence a annulé votre visite : ${what}, ${when}. Vous pouvez choisir un autre horaire.` }),
  },
  contract_sent: {
    en: (what) => ({ title: "Your contract is ready", body: `Read the contract for ${what} and agree to it in the app.` }),
    ar: (what) => ({ title: "عقدك جاهز", body: `اقرأ عقد ${what} ووافق عليه من التطبيق.` }),
    tr: (what) => ({ title: "Sözleşmeniz hazır", body: `${what} sözleşmesini okuyun ve uygulamadan onaylayın.` }),
    fr: (what) => ({ title: "Votre contrat est prêt", body: `Lisez le contrat pour ${what} et acceptez-le dans l'application.` }),
  },
  payment_due: {
    en: (what, when) => ({ title: "An instalment is due soon", body: `${what}, on ${when}.` }),
    ar: (what, when) => ({ title: "اقترب موعد القسط", body: `${what}، يوم ${when}.` }),
    tr: (what, when) => ({ title: "Taksit günü yaklaşıyor", body: `${what}, ${when}.` }),
    fr: (what, when) => ({ title: "Une échéance approche", body: `${what}, le ${when}.` }),
  },
});

export const realtyWords = (news: RealtyNews, lang: CustomerLang, what: string, when = ""): Words => WORDS[news][lang](what, when);

export async function tellClient(store: DataStore, app: App, to: { userId: number | null; lang?: string | null }, news: RealtyNews, about: { what: string | ((lang: CustomerLang) => string); at?: Date; timeZone: string; viewingId?: number; contractId?: number }, now = new Date()): Promise<number> {
  if (to.userId === null) return 0;
  try {
    const lang = asLang(to.lang ?? null) ?? (await appCustomerLang(store, app.id));
    const day = news === "payment_due";
    const when = about.at ? formatDate(lang as Parameters<typeof formatDate>[0], about.at, { weekday: "long", day: "numeric", month: "long", ...(day ? {} : { hour: "2-digit", minute: "2-digit", hourCycle: "h23" as const }), timeZone: about.timeZone }) : "";
    const data: Record<string, string> = { type: "realty_update", ...(about.viewingId ? { viewing_id: String(about.viewingId) } : {}), ...(about.contractId ? { contract_id: String(about.contractId) } : {}) };
    return await deliver(notifyDeps({ store, app, now }), to.userId, realtyWords(news, lang, typeof about.what === "string" ? about.what : about.what(lang), when), data, true);
  } catch (e) {
    console.error("[realty] tell", e instanceof Error ? e.message : e);
    return 0;
  }
}

/** The phone of whoever follows the client; nobody yet: the owner's. */
export function pushRealtyNews(deps: OwnerPushDeps, app: App, ownerId: string, timeZone: string, [lead, news]: Parameters<NonNullable<RealtyConnectorDeps["onNews"]>>): Promise<number> {
  if (app.demo) return Promise.resolve(0);
  return pushToOwner(
    deps,
    app.clientId,
    "new_message",
    (w) => {
      const when = "viewing" in news ? formatDate(w.lang, news.viewing.at, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone }) : "";
      const body = news.kind === "signed" ? news.number : "viewing" in news ? [news.viewing.what, when].filter(Boolean).join(" · ") : (news.text ?? "").replace(/\n/g, " · ").slice(0, 160) || w.t("realty.push_noText");
      return { title: w.t(`realty.push_${news.kind}`, { name: lead.name }), body };
    },
    { app_id: app.id, lead_id: String(lead.id) },
    "messages",
    [lead.agentId ?? ownerId],
  );
}
