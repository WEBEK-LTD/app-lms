import { makeAgencyAction, saveAgencyBillingAction, saveAgencyTiersAction, setAgencyApplicationStatusAction } from "@/app/actions/admin-agencies";
import { countryName } from "../../../account/country";
import { APPLICATION_STATUSES } from "../../../agencies/apply";
import { agencyBilling } from "../../../agencies/billing";
import { loadAgencyTiers, percentOf, TIER_KEYS } from "../../../agencies/tiers";
import type { AgencyApplication } from "../../../data/types";
import { dayTime, fact, field, joined } from "../../../owner/content/build";
import type { Detail } from "../../../owner/content/types";
import { choices, on, status, word, type Words } from "../build";
import type { AdminCollection, AdminContent } from "../types";
import { madeEnds, tierField } from "./agencies-list";
import { APPLICATION_ERRORS, APPLICATION_SAVED } from "./agencies-words";
import { good, said, told, wrong } from "./contracts-kit";

/** 326 Admin › Agencies: the applications from the resellers page, and the tiers with how agencies pay. */

const STATUS: Words = {
  new: ["New", "جديد", "Yeni"],
  contacted: ["Contacted", "تم التواصل", "İletişime geçildi"],
  accepted: ["Accepted", "مقبول", "Kabul edildi"],
  declined: ["Declined", "مرفوض", "Reddedildi"],
};
const TONES = { new: "warn", contacted: "info", accepted: "success", declined: "neutral" } as const;
const PAGES: Words = { en: ["English page", "الصفحة الإنجليزية", "İngilizce sayfa"], ar: ["Arabic page", "الصفحة العربية", "Arapça sayfa"], tr: ["Turkish page", "الصفحة التركية", "Türkçe sayfa"] };
const CLIENTS: Words = {
  "0": ["None yet", "لا يوجد بعد", "Henüz yok"],
  "1-5": ["1 to 5", "من 1 إلى 5", "1 ile 5 arası"],
  "6-20": ["6 to 20", "من 6 إلى 20", "6 ile 20 arası"],
  "21-50": ["21 to 50", "من 21 إلى 50", "21 ile 50 arası"],
  "51+": ["More than 50", "أكثر من 50", "50'den fazla"],
};

/** Whether who applied has a Yallapp account already, and whether it is an agency: making an agency needs the account. */
async function accountOf(c: AdminContent, a: AgencyApplication) {
  const user = await c.store.getUserByEmail(a.email);
  const client = user ? await c.store.getClientByUserId(user.id) : null;
  return { client, agency: client ? await c.store.getAgencyByClient(client.id) : null };
}

export const agencyApplications: AdminCollection = {
  id: "agency-applications",
  icon: "inbox",
  group: "clients",
  permission: "view",
  change: "agencies.manage",
  listed: false,
  modern: true,
  label: (c) => c.w("Agency applications", "طلبات الوكالات", "Ajans başvuruları"),
  empty: (c) => c.w("No applications here. They come from the resellers page.", "لا توجد طلبات هنا. تأتي الطلبات من صفحة شركاء البيع.", "Burada başvuru yok. Başvurular bayiler sayfasından gelir."),
  head: async (c) => [
    {
      title: null,
      tone: "info",
      text: c.w(
        "Agencies that applied to resell Yallapp on the resellers page, newest first. Contact them, mark where each one is, and once you agree, make their account an agency: the form opens filled in, and the application is marked accepted.",
        "وكالات طلبت بيع Yallapp من صفحة شركاء البيع، الأحدث أولًا. تواصل معها وحدّد حالة كل طلب، وبعد الاتفاق حوّل حسابها إلى وكالة: يفتح النموذج مملوءًا ويُعلّم الطلب كمقبول.",
        "Bayiler sayfasında Yallapp'ı satmak için başvuran ajanslar, en yenisi önce. Onlarla iletişime geçin, her birinin durumunu işaretleyin; anlaşınca hesaplarını ajans yapın: form dolu açılır ve başvuru kabul edildi olarak işaretlenir.",
      ),
    },
  ],
  filters: (c) => choices(c, STATUS, APPLICATION_STATUSES),
  list: async (c) =>
    (await c.store.listAgencyApplications({ limit: 2000 })).map((a) => ({
      id: a.id,
      title: a.agencyName,
      subtitle: joined(c, [a.name, countryName(a.country, c.lang)]),
      status: status(word(c, STATUS, a.status), TONES[a.status]),
      meta: [dayTime(c, a.createdAt), c.w(`Clients: ${word(c, CLIENTS, a.clients)}`, `العملاء: ${word(c, CLIENTS, a.clients)}`, `Müşteri: ${word(c, CLIENTS, a.clients)}`)],
      waiting: a.status === "new",
      filters: [a.status],
      words: [a.email, a.phone],
    })),
  detail: async (c, id): Promise<Detail | null> => {
    const a = await c.store.getAgencyApplication(id);
    if (!a) return null;
    const [{ client, agency }, tiers] = await Promise.all([accountOf(c, a), loadAgencyTiers(c.store)]);
    return {
      title: a.agencyName,
      subtitle: a.name,
      status: status(word(c, STATUS, a.status), TONES[a.status]),
      actions: [
        ...(agency || a.status === "accepted" || a.status === "declined"
          ? []
          : [
              {
                id: "make",
                label: c.w("Make it an agency", "تحويله إلى وكالة", "Ajans yap"),
                tone: "primary" as const,
                confirm: client
                  ? undefined
                  : c.w(
                      "Their Yallapp account must exist first: if they have none, ask them to sign up with this email, or add it from Clients.",
                      "يجب أن يكون لهم حساب على Yallapp أولًا: إن لم يوجد، اطلب منهم التسجيل بهذا البريد أو أضفه من العملاء.",
                      "Önce Yallapp hesapları olmalı: yoksa bu e-postayla kaydolmalarını isteyin ya da Müşteriler'den ekleyin.",
                    ),
                fields: [
                  field.email("email", c.w("The account's email", "بريد الحساب", "Hesabın e-postası"), { required: true, max: 191 }),
                  field.text("name", c.w("The agency's name", "اسم الوكالة", "Ajansın adı"), { required: true, max: 120 }),
                  tierField(c, tiers),
                ],
                values: { email: a.email, name: a.agencyName, tier: tiers[0]?.key ?? "" },
              },
            ]),
        { id: "status", label: c.w("Change the status", "تغيير الحالة", "Durumu değiştir"), fields: [field.select("status", c.w("Status", "الحالة", "Durum"), choices(c, STATUS, APPLICATION_STATUSES))], values: { status: a.status } },
      ],
      sections: [
        {
          title: null,
          facts: [
            fact(c.w("Applied", "تاريخ الطلب", "Başvuru"), joined(c, [dayTime(c, a.createdAt), word(c, PAGES, a.lang)])),
            a.statusBy && a.statusAt ? fact(word(c, STATUS, a.status), joined(c, [dayTime(c, a.statusAt), a.statusBy])) : null,
            fact(c.w("Email", "البريد", "E-posta"), a.email, "email"),
            agency
              ? { label: c.w("Account", "الحساب", "Hesap"), value: c.w("An agency already", "وكالة بالفعل", "Zaten bir ajans"), to: { collection: "agencies", item: agency.id } }
              : client
                ? { label: c.w("Account", "الحساب", "Hesap"), value: c.w("Has a Yallapp account", "له حساب على Yallapp", "Yallapp hesabı var"), to: { collection: "clients", item: client.id } }
                : fact(c.w("Account", "الحساب", "Hesap"), c.w("No Yallapp account yet", "لا يوجد حساب على Yallapp بعد", "Henüz Yallapp hesabı yok")),
            fact(c.w("Phone or WhatsApp", "الهاتف أو WhatsApp", "Telefon veya WhatsApp"), a.phone, "phone"),
            fact(c.w("Country", "الدولة", "Ülke"), countryName(a.country, c.lang)),
            a.website ? fact(c.w("Website", "الموقع", "Web sitesi"), a.website, "link") : fact(c.w("Website", "الموقع", "Web sitesi"), c.w("None given", "لم يُذكر", "Verilmedi")),
            fact(c.w("Clients", "عدد العملاء", "Müşteri sayısı"), word(c, CLIENTS, a.clients)),
          ],
        },
        { title: c.w("Message", "الرسالة", "Mesaj"), text: a.message },
      ],
    };
  },
  acts: {
    make: { action: told(makeAgencyAction, madeEnds), data: (_c, id, _v, form) => form.set("application", id) },
    status: {
      action: told(setAgencyApplicationStatusAction, (to) => {
        const error = to.get("error");
        return error !== null && APPLICATION_ERRORS[error] ? wrong(APPLICATION_ERRORS[error], error === "status" ? "status" : undefined) : said(APPLICATION_SAVED, to.get("done"));
      }),
    },
  },
};

const SAVED = (to: URLSearchParams) => (to.has("done") ? good("Saved.") : undefined);

/** 92.2 Each tier's name, discount and white label, and 92.5 the ways agencies pay. */
export const agencyTiers: AdminCollection = {
  id: "agency-tiers",
  icon: "workspace_premium",
  group: "clients",
  permission: "view",
  change: "agencies.manage",
  listed: false,
  page: true,
  label: (c) => c.w("Agency tiers", "فئات الوكالات", "Ajans kademeleri"),
  detail: async (c) => {
    const [tiers, billing] = await Promise.all([loadAgencyTiers(c.store), agencyBilling(c.store)]);
    const label = c.w("White label", "العلامة الخاصة", "Beyaz etiket");
    const included = c.w("Included", "مشمولة", "Dahil");
    const paid = c.w("Paid for", "مدفوعة", "Ücretli");
    const discount = c.w("Discount (%)", "الخصم (%)", "İndirim (%)");
    const onOff = (yes: boolean) => ({ value: yes ? c.w("On", "مفعّل", "Açık") : c.w("Off", "متوقف", "Kapalı"), tone: yes ? ("good" as const) : ("neutral" as const) });
    const card = c.w("Each app by card, when it's paid", "كل تطبيق بالبطاقة عند الدفع", "Her uygulama, ödenirken kartla");
    const balance = c.w("From a balance the agency tops up (by card, or by bank transfer you record on its page)", "من رصيد تشحنه الوكالة (بالبطاقة، أو بتحويل بنكي تسجله في صفحتها)", "Ajansın yüklediği bakiyeden (kartla ya da sayfasında kaydettiğiniz banka havalesiyle)");
    return {
      title: c.w("Agency tiers", "فئات الوكالات", "Ajans kademeleri"),
      sections: [
        {
          title: null,
          tone: "info",
          text: c.w(
            "Each tier's discount off every plan's price, and white label: included, or paid for by the agency. An agency can also have its own discount on its page.",
            "خصم كل فئة من سعر كل باقة، والعلامة الخاصة: مشمولة أو تدفع الوكالة مقابلها. ويمكن أن يكون للوكالة خصمها الخاص في صفحتها.",
            "Her kademenin tüm plan fiyatlarındaki indirimi ve beyaz etiket: dahil ya da ajansın ödediği. Bir ajansın sayfasında kendi indirimi de olabilir.",
          ),
        },
        {
          title: c.w("Tiers", "الفئات", "Kademeler"),
          table: {
            columns: [{ label: c.w("Name", "الاسم", "Ad") }, { label: c.w("Discount", "الخصم", "İndirim"), number: true }, { label }],
            rows: tiers.map((t) => ({ cells: [t.name, percentOf(t.discountBp), t.whiteLabel === "included" ? included : paid] })),
          },
          actions: [
            {
              id: "tiers",
              label: c.w("Change the tiers", "تعديل الفئات", "Kademeleri değiştir"),
              fields: [
                field.rows(
                  "tiers",
                  c.w("Tiers", "الفئات", "Kademeler"),
                  [
                    field.text("name", c.w("Name", "الاسم", "Ad"), { required: true, max: 40 }),
                    field.decimal("discount", discount, { required: true, unit: "%" }),
                    field.select("white_label", label, [
                      { value: "paid", label: paid },
                      { value: "included", label: included },
                    ]),
                  ],
                  TIER_KEYS.length,
                  { hint: c.w("The agencies of a tier you remove then buy at the first tier's discount.", "وكالات الفئة التي تحذفها تشتري بعد ذلك بخصم الفئة الأولى.", "Kaldırdığınız kademenin ajansları ilk kademenin indirimiyle alır.") },
                ),
              ],
              rows: { tiers: tiers.map((t) => ({ id: t.key, name: t.name, discount: String(t.discountBp / 100), white_label: t.whiteLabel })) },
            },
          ],
        },
        {
          title: c.w("How agencies pay", "كيف تدفع الوكالات", "Ajanslar nasıl öder"),
          text: c.w("Agencies pay their clients' plans at their discount. Turn on one way, or both; with neither, the team activates their clients' plans.", "تدفع الوكالات باقات عملائها بخصمها. فعّل طريقة واحدة أو الطريقتين. وبدونهما يفعّل الفريق باقات عملائها.", "Ajanslar müşterilerinin planlarını kendi indirimleriyle öder. Bir yolu ya da ikisini açın; ikisi de kapalıysa planları ekip etkinleştirir."),
          facts: [
            { label: card, ...onOff(billing.perApp) },
            { label: balance, ...onOff(billing.balance) },
          ],
          actions: [{ id: "billing", label: c.w("Change how they pay", "تعديل طرق الدفع", "Ödeme yollarını değiştir"), fields: [field.switch("perApp", card), field.switch("balance", balance)], values: { perApp: on(billing.perApp), balance: on(billing.balance) } }],
        },
      ],
    };
  },
  acts: {
    tiers: {
      action: told(saveAgencyTiersAction, SAVED),
      // Each tier keeps its key, whatever line it is on now; a new one takes one no agency had, and a removed tier's only when there is no other.
      data: async (c, _id, _v, form, { sent }) => {
        const rows = (sent.rows.tiers ?? []) as Record<string, string>[];
        const kept = new Set(rows.map((r) => r.id).filter((key) => key !== undefined && TIER_KEYS.includes(key)));
        const before = new Set((await loadAgencyTiers(c.store)).map((t) => t.key));
        const unused = TIER_KEYS.filter((key) => !kept.has(key));
        const free = [...unused.filter((key) => !before.has(key)), ...unused.filter((key) => before.has(key))];
        for (const r of rows) {
          const key = r.id !== undefined && kept.delete(r.id) ? r.id : free.shift();
          if (!key) continue;
          form.set(`name_${key}`, r.name ?? "");
          form.set(`discount_${key}`, r.discount ?? "");
          form.set(`white_label_${key}`, r.white_label ?? "paid");
        }
      },
    },
    billing: { action: told(saveAgencyBillingAction, SAVED) },
  },
};
