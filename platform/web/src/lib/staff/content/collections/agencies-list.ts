import { adjustAgencyBalanceAction, endAgencyAction, makeAgencyAction, moveClientToAgencyAction, recordAgencyTopUpAction, removeClientFromAgencyAction, saveAgencyAction } from "@/app/actions/admin-agencies";
import { agencyBalance, BALANCE_CURRENCY } from "../../../agencies/billing";
import { agencyProxyConf } from "../../../agencies/proxy-conf";
import { agencyOverview } from "../../../agencies/service";
import { agencyDiscountBp, loadAgencyTiers, percentOf, tierOf } from "../../../agencies/tiers";
import type { Agency, AgencyTier } from "../../../data/types";
import { agencyAddressDomain } from "../../../env";
import type { AccountState } from "../../../license/status";
import { count, day, fact, field, joined } from "../../../owner/content/build";
import type { Field, Form, Section } from "../../../owner/content/types";
import { money, on, status, word, type Words } from "../build";
import type { AdminAct, AdminCollection, AdminContent } from "../types";
import { AGENCY_DONE, AGENCY_ERRORS, MAKE_ERRORS, endedText, movedText } from "./agencies-words";
import { good, told, wrong, type Ends } from "./contracts-kit";

/** 326 Admin › Agencies: the resellers, each one's tier, discount, addresses, balance and clients, making one and ending one. */

const STATUS: Words = { active: ["Active", "مفعّلة", "Etkin"], suspended: ["Paused", "متوقفة مؤقتًا", "Duraklatıldı"], ended: ["Ended", "منتهية", "Sona erdi"] };
const TONES = { active: "success", suspended: "warn", ended: "neutral" } as const;
const STATE: Words = { pending: ["Pending activation", "ينتظر التفعيل", "Etkinleştirme bekliyor"], active: ["Active", "نشط", "Etkin"], expired: ["Expired", "منتهٍ", "Süresi doldu"], suspended: ["Suspended", "موقوف", "Askıda"] };
const STATE_TONES: Record<AccountState, string> = { pending: "warn", active: "success", expired: "danger", suspended: "danger" };
const LEDGER: Words = { topup: ["Top-up", "شحن رصيد", "Bakiye yükleme"], charge: ["Plan paid", "دفع باقة", "Plan ödemesi"], refund: ["Money back", "استرداد", "Para iadesi"], adjust: ["Correction", "تصحيح", "Düzeltme"] };

const off = (c: AdminContent, bp: number) => c.w(`${percentOf(bp)} off`, `خصم ${percentOf(bp)}`, `${percentOf(bp)} indirim`);
export const tierField = (c: AdminContent, tiers: readonly AgencyTier[], withLabel = false): Field =>
  field.select(
    "tier",
    c.w("Tier", "الفئة", "Kademe"),
    tiers.map((t) => ({
      value: t.key,
      label: joined(c, [t.name, off(c, t.discountBp), withLabel ? (t.whiteLabel === "included" ? c.w("white label included", "العلامة الخاصة مشمولة", "beyaz etiket dahil") : c.w("white label paid", "العلامة الخاصة مدفوعة", "beyaz etiket ücretli")) : null]),
    })),
  );

/** What making an agency says, from the form here or from an application. */
export const madeEnds: Ends = (to) => {
  const error = to.get("error");
  if (error !== null && MAKE_ERRORS[error]) return wrong(MAKE_ERRORS[error].text, MAKE_ERRORS[error].field);
  return to.get("done") === "made" ? good(AGENCY_DONE.made!) : undefined;
};
const ends: Ends = (to) => {
  const error = to.get("error");
  if (error !== null && AGENCY_ERRORS[error]) return wrong(AGENCY_ERRORS[error].text, AGENCY_ERRORS[error].field);
  const done = to.get("done");
  if (done === "moved") return good(movedText(to.get("email") ?? ""));
  if (done === "ended") return good(endedText(Number(to.get("count")) || 0));
  return done !== null && AGENCY_DONE[done] ? good(AGENCY_DONE[done]) : undefined;
};
const act = (action: (data: FormData) => Promise<void>): AdminAct => ({ action: told(action, ends) });

/** The address its clients use: the ready one, and its own domain with how our proxy is set up for it. */
function addresses(c: AdminContent, agency: Agency): Section[] {
  const base = agencyAddressDomain();
  const ready = !agency.subdomain
    ? c.w("None chosen", "لم يُختر", "Seçilmedi")
    : base
      ? `${agency.subdomain}.${base}`
      : c.w(`${agency.subdomain} (AGENCY_ADDRESS_DOMAIN isn't set)`, `${agency.subdomain} ‏(AGENCY_ADDRESS_DOMAIN غير مضبوط)`, `${agency.subdomain} (AGENCY_ADDRESS_DOMAIN ayarlı değil)`);
  const domain = agency.domain;
  return [
    {
      title: c.w("Addresses", "العناوين", "Adresler"),
      facts: [
        fact(c.w("Ready address", "العنوان الجاهز", "Hazır adres"), ready),
        fact(c.w("Own domain", "نطاقها الخاص", "Kendi alan adı"), domain ?? c.w("None asked for", "لم يُطلب", "İstenmedi")),
        domain ? { label: c.w("Domain on our server", "النطاق على خادمنا", "Alan adı sunucumuzda"), value: agency.domainLive ? c.w("Set up, in use", "مُعدّ ومستخدم", "Kuruldu, kullanımda") : c.w("Not set up yet", "غير مُعدّ بعد", "Henüz kurulmadı"), tone: agency.domainLive ? "good" : "warn" } : null,
      ],
    },
    ...(domain && !agency.domainLive
      ? [
          {
            title: c.w("How to set it up", "خطوات إعداد النطاق", "Nasıl kurulur"),
            text: c.w(
              [
                `1. Check that ${domain} points to host.webek.org (a CNAME record).`,
                `2. In cPanel on host.webek.org, add ${domain} as a domain and let AutoSSL issue its certificate.`,
                `3. Install this file as /etc/apache2/conf.d/userdata/ssl/2_4/CPANEL_USER/${domain}/agency-proxy.conf, put in the shared secret, then rebuild Apache's configuration and restart it.`,
                "4. Tick “set up on host.webek.org” in the agency's form and save.",
              ].join("\n"),
              [
                `1. تأكد أن ${domain} يشير إلى host.webek.org (سجل CNAME).`,
                `2. في cPanel على host.webek.org أضف ${domain} كنطاق واترك AutoSSL يصدر شهادته.`,
                `3. ثبّت هذا الملف في ‎/etc/apache2/conf.d/userdata/ssl/2_4/CPANEL_USER/${domain}/agency-proxy.conf وضع فيه السر المشترك، ثم أعد بناء إعدادات Apache وأعد تشغيله.`,
                "4. فعّل «النطاق مُعدّ على host.webek.org» في نموذج الوكالة واحفظ.",
              ].join("\n"),
              [
                `1. ${domain} alan adının host.webek.org adresine yönlendiğini kontrol edin (CNAME kaydı).`,
                `2. host.webek.org'daki cPanel'de ${domain} alan adını ekleyin ve AutoSSL'in sertifikasını vermesini bekleyin.`,
                `3. Bu dosyayı /etc/apache2/conf.d/userdata/ssl/2_4/CPANEL_USER/${domain}/agency-proxy.conf olarak kurun, ortak gizli anahtarı ekleyin, sonra Apache yapılandırmasını yeniden oluşturup yeniden başlatın.`,
                "4. Ajansın formunda “host.webek.org'da kuruldu” kutusunu işaretleyip kaydedin.",
              ].join("\n"),
            ),
            facts: [
              { label: c.w("The file", "الملف", "Dosya"), value: "agency-proxy.conf", file: "proxy" },
              { label: c.w("What is in it", "محتواه", "İçeriği"), value: agencyProxyConf(domain), kind: "code" as const },
            ],
          },
        ]
      : []),
  ];
}

export const agencies: AdminCollection = {
  id: "agencies",
  icon: "business_center",
  group: "clients",
  permission: "view",
  change: "agencies.manage",
  modern: true,
  label: (c) => c.w("Agencies", "الوكالات", "Ajanslar"),
  addLabel: (c) => c.w("Make an account an agency", "تحويل حساب إلى وكالة", "Bir hesabı ajans yap"),
  empty: (c) => c.w("No agencies yet. Make a client's account an agency.", "لا توجد وكالات بعد. حوّل حساب عميل إلى وكالة.", "Henüz ajans yok. Bir müşterinin hesabını ajans yapın."),
  head: async (c) => {
    const [applications, tiers] = await Promise.all([c.store.countAgencyApplications(), loadAgencyTiers(c.store)]);
    return [
      {
        title: null,
        tone: "info",
        text: c.w(
          "Resellers: an agency's people run their clients' accounts from their own panel and buy their plans at their tier's discount. An agency that ends leaves its clients with Yallapp.",
          "شركاء البيع: يدير فريق الوكالة حسابات عملائه من لوحته ويشتري باقاتهم بخصم فئته. وعند انتهاء الوكالة يبقى عملاؤها مع Yallapp.",
          "Bayiler: bir ajansın ekibi müşterilerinin hesaplarını kendi panelinden yönetir ve planlarını kademesinin indirimiyle alır. Sona eren bir ajansın müşterileri Yallapp'ta kalır.",
        ),
      },
      {
        title: null,
        facts: [
          {
            label: c.w("Applications", "طلبات الانضمام", "Başvurular"),
            value: applications.new ? c.w(`${count(c, applications.new)} new`, `الجديدة: ${count(c, applications.new)}`, `${count(c, applications.new)} yeni`) : c.w("None new", "لا جديد", "Yeni yok"),
            tone: applications.new ? "warn" : undefined,
            to: { collection: "agency-applications", ...(applications.new ? { filter: "new" } : {}) },
          },
          { label: c.w("Tiers and how agencies pay", "الفئات وطرق دفع الوكالات", "Kademeler ve ajansların ödemesi"), value: tiers.map((t) => t.name).join(", "), to: { collection: "agency-tiers" } },
        ],
      },
    ];
  },
  filters: (c) => Object.keys(STATUS).map((value) => ({ value, label: word(c, STATUS, value) })),
  list: async (c) => {
    const [all, tiers] = await Promise.all([c.store.listAgencies(), loadAgencyTiers(c.store)]);
    return Promise.all(
      all.map(async (a) => {
        const [account, clients] = await Promise.all([c.store.getClientById(a.clientId), c.store.listAgencyClients(a.id)]);
        const owner = account ? await c.store.getUserById(account.userId) : null;
        return {
          id: a.id,
          title: a.name,
          subtitle: owner?.email ?? a.clientId,
          status: status(word(c, STATUS, a.status), TONES[a.status]),
          meta: [
            tierOf(a, tiers).name,
            `${off(c, agencyDiscountBp(a, tiers))}${a.discountBp !== null ? c.w(" (its own)", " (خاص بها)", " (kendi indirimi)") : ""}`,
            c.w(`Clients: ${count(c, clients.length)}`, `العملاء: ${count(c, clients.length)}`, `Müşteri: ${count(c, clients.length)}`),
            a.noContact ? c.w("Don't contact its clients", "لا تراسل عملاءها", "Müşterileriyle iletişim kurmayın") : null,
          ],
          filters: [a.status],
        };
      }),
    );
  },
  detail: async (c, id) => {
    const a = await c.store.getAgency(id);
    if (!a) return null;
    const [tiers, clients, account, balance, ledger] = await Promise.all([loadAgencyTiers(c.store), c.store.listAgencyClients(id), c.store.getClientById(a.clientId), agencyBalance(c.store, id), c.store.listAgencyLedger(id, 20)]);
    const owner = account ? await c.store.getUserById(account.userId) : null;
    const ended = a.status === "ended";
    const tier = tierOf(a, tiers);
    const n = clients.length;
    return {
      title: a.name,
      subtitle: joined(c, [tier.name, off(c, agencyDiscountBp(a, tiers)), a.endedAt ? c.w(`ended ${day(c, a.endedAt)}`, `انتهت ${day(c, a.endedAt)}`, `${day(c, a.endedAt)} tarihinde sona erdi`) : null]),
      status: status(word(c, STATUS, a.status), TONES[a.status]),
      canEdit: !ended,
      children: [{ collection: "agency-clients", label: c.w("Its clients", "عملاؤها", "Müşterileri"), count: n, detail: n ? null : c.w("No clients under this agency.", "لا يوجد عملاء تحت هذه الوكالة.", "Bu ajansın müşterisi yok.") }],
      sections: [
        {
          title: c.w("The agency", "الوكالة", "Ajans"),
          facts: [
            { label: c.w("Its account", "حسابها", "Hesabı"), value: owner?.email ?? a.clientId, to: { collection: "clients", item: a.clientId } },
            fact(c.w("Tier", "الفئة", "Kademe"), tier.name),
            fact(c.w("Its own discount", "خصمها الخاص", "Kendi indirimi"), a.discountBp === null ? c.w(`None: the tier's (${percentOf(tier.discountBp)})`, `لا يوجد: خصم الفئة (${percentOf(tier.discountBp)})`, `Yok: kademeninki (${percentOf(tier.discountBp)})`) : percentOf(a.discountBp)),
            fact(c.w("White label", "العلامة الخاصة", "Beyaz etiket"), tier.whiteLabel === "included" ? c.w("Included in its tier", "مشمولة في فئتها", "Kademesine dahil") : a.whiteLabelOn ? c.w("Paid for, on", "مدفوعة ومفعّلة", "Ücretli, açık") : c.w("Off", "متوقفة", "Kapalı")),
            fact(c.w("Contacting its clients", "مراسلة عملائها", "Müşterileriyle iletişim"), a.noContact ? c.w("Only updates and maintenance notices", "التحديثات وإشعارات الصيانة فقط", "Yalnızca güncelleme ve bakım bildirimleri") : c.w("As usual", "كالمعتاد", "Her zamanki gibi")),
          ],
        },
        ...(ended ? [] : addresses(c, a)),
        {
          title: c.w("Balance", "الرصيد", "Bakiye"),
          tiles: [{ label: c.w("Now", "الآن", "Şu anda"), value: money(c, balance, BALANCE_CURRENCY) }],
          text: ledger.length ? null : c.w("Nothing on the balance yet.", "لا توجد حركات على الرصيد بعد.", "Bakiyede henüz hareket yok."),
          lines: ledger.map((l) => ({ title: joined(c, [word(c, LEDGER, l.kind), l.note]), detail: joined(c, [day(c, l.createdAt), l.createdBy]), amount: `${l.amountCents > 0 ? "+" : ""}${money(c, l.amountCents, l.currency)}` })),
          actions: ended
            ? []
            : [
                {
                  id: "topup",
                  label: c.w("Record a bank transfer", "تسجيل تحويل بنكي", "Banka havalesi kaydet"),
                  fields: [
                    field.money("amount", c.w("Amount (EGP)", "المبلغ (بالجنيه)", "Tutar (EGP)"), { required: true, unit: "EGP", hint: c.w("From EGP 1,000. It is added to the balance.", "من 1,000 جنيه. يُضاف إلى الرصيد.", "En az 1.000 EGP. Bakiyeye eklenir.") }),
                    field.text("reference", c.w("Reference", "رقم مرجع التحويل", "Referans"), { required: true, max: 120 }),
                  ],
                },
                {
                  id: "adjust",
                  label: c.w("Correct the balance", "تصحيح الرصيد", "Bakiyeyi düzelt"),
                  fields: [
                    field.text("amount", c.w("Change (EGP, a minus to take off)", "التغيير (بالجنيه، وعلامة ناقص للخصم)", "Değişiklik (EGP, düşmek için eksi)"), { required: true, max: 20, hint: c.w("For example -250.", "مثل ‎-250.", "Örneğin -250.") }),
                    field.text("reason", c.w("Reason (the agency reads it)", "السبب (تقرؤه الوكالة)", "Neden (ajans okur)"), { required: true, max: 200 }),
                  ],
                },
              ],
        },
        ended
          ? { title: null }
          : {
              title: c.w("End the agency", "إنهاء الوكالة", "Ajansı sonlandır"),
              text: c.w(
                `For an agency that stops or leaves. Its ${n === 1 ? "client becomes" : `${n} clients become`} Yallapp's own: their apps keep working until their plans end, and they pay Yallapp from their next renewal. Each one gets an email. This can't be undone.`,
                `للوكالة التي تتوقف أو تغادر. يصبح عملاؤها (${n}) عملاء Yallapp مباشرة: تستمر تطبيقاتهم حتى تنتهي باقاتهم، ويدفعون لـ Yallapp من التجديد القادم. يصل كل منهم بريد. لا يمكن التراجع عن ذلك.`,
                `Duran ya da ayrılan bir ajans için. ${n} müşterisi doğrudan Yallapp'ın müşterisi olur: uygulamaları planları bitene kadar çalışır ve bir sonraki yenilemeden itibaren Yallapp'a öderler. Her birine e-posta gider. Bu geri alınamaz.`,
              ),
              actions: [
                {
                  id: "end",
                  label: c.w("End the agency", "إنهاء الوكالة", "Ajansı sonlandır"),
                  tone: "danger",
                  confirm: c.w("This can't be undone.", "لا يمكن التراجع عن ذلك.", "Bu geri alınamaz."),
                  fields: [field.text("confirm", c.w(`Type “${a.name}” to confirm`, `اكتب «${a.name}» للتأكيد`, `Onaylamak için “${a.name}” yazın`), { required: true, max: 120 })],
                },
              ],
            },
      ],
    };
  },
  form: async (c, id): Promise<Form | null> => {
    const tiers = await loadAgencyTiers(c.store);
    if (!id) {
      return {
        fields: [
          field.info("about", c.w("The account's owner and its managers get the agency's panel in their dashboard. They can add clients there, or you move accounts under it from the agency's page.", "تظهر لوحة الوكالة لصاحب الحساب ومديريه في لوحة التحكم. يضيفون العملاء منها، أو تنقل أنت الحسابات إليها من صفحة الوكالة.", "Hesabın sahibi ve yöneticileri panellerinde ajans panelini görür. Müşterileri oradan ekleyebilirler ya da siz ajansın sayfasından hesapları altına taşırsınız.")),
          field.email("email", c.w("The account's email", "بريد الحساب", "Hesabın e-postası"), { required: true, max: 191 }),
          field.text("name", c.w("The agency's name", "اسم الوكالة", "Ajansın adı"), { required: true, max: 120 }),
          tierField(c, tiers),
        ],
        values: { tier: tiers[0]?.key ?? "" },
      };
    }
    const a = await c.store.getAgency(id);
    if (!a || a.status === "ended") return null;
    const tier = tierOf(a, tiers);
    return {
      fields: [
        field.text("name", c.w("Name", "الاسم", "Ad"), { required: true, max: 120 }),
        tierField(c, tiers, true),
        field.decimal("discount", c.w("Its own discount (%)", "خصمها الخاص (%)", "Kendi indirimi (%)"), { unit: "%", hint: c.w(`Empty: the tier's (${percentOf(tier.discountBp)})`, `فارغ: خصم الفئة (${percentOf(tier.discountBp)})`, `Boşsa: kademeninki (${percentOf(tier.discountBp)})`) }),
        field.select("status", c.w("Status", "الحالة", "Durum"), [
          { value: "active", label: word(c, STATUS, "active") },
          { value: "suspended", label: c.w("Paused: it sees its clients but can't open their accounts or add any", "متوقفة مؤقتًا: ترى عملاءها ولا تفتح حساباتهم ولا تضيف غيرهم", "Duraklatıldı: müşterilerini görür ama hesaplarını açamaz, yenisini ekleyemez") },
        ]),
        field.switch("noContact", c.w("Don't contact its clients: no offers, announcements or marketing emails from Yallapp to them, only updates and maintenance notices", "لا تراسل عملاءها: لا عروض ولا إعلانات ولا رسائل تسويقية من Yallapp، بل التحديثات وإشعارات الصيانة فقط", "Müşterileriyle iletişim kurmayın: Yallapp'tan teklif, duyuru ya da pazarlama e-postası gitmez, yalnızca güncelleme ve bakım bildirimleri")),
        field.switch(
          "whiteLabelOn",
          tier.whiteLabel === "included"
            ? c.w("White label: included in its tier (its clients see its brand once it sets it)", "العلامة الخاصة: مشمولة في فئتها (يرى عملاؤها علامتها بعد أن تضيفها)", "Beyaz etiket: kademesine dahil (ayarladığında müşterileri onun markasını görür)")
            : c.w("White label is paid for: its clients see its name, logo and colour instead of Yallapp's", "العلامة الخاصة مدفوعة: يرى عملاؤها اسمها وشعارها ولونها بدلًا من Yallapp", "Beyaz etiket ücreti ödendi: müşterileri Yallapp yerine onun adını, logosunu ve rengini görür"),
        ),
        ...(a.domain ? [field.switch("domainLive", c.w(`${a.domain} is set up on host.webek.org with its certificate (its clients use it from now on)`, `النطاق ${a.domain} مُعدّ على host.webek.org بشهادته (يستخدمه عملاؤها من الآن)`, `${a.domain}, sertifikasıyla host.webek.org'da kuruldu (müşterileri bundan sonra onu kullanır)`))] : []),
      ],
      values: { name: a.name, tier: tier.key, discount: a.discountBp === null ? "" : String(a.discountBp / 100), status: a.status, noContact: on(a.noContact), whiteLabelOn: on(a.whiteLabelOn === true), domainLive: on(a.domainLive === true) },
    };
  },
  save: { action: (data) => (data.has("id") ? told(saveAgencyAction, ends) : told(makeAgencyAction, madeEnds))(data) },
  files: {
    proxy: async (c, id) => {
      const domain = (await c.store.getAgency(id))?.domain;
      return domain ? { name: "agency-proxy.conf", type: "text/plain", content: Buffer.from(agencyProxyConf(domain)) } : null;
    },
  },
  acts: { topup: act(recordAgencyTopUpAction), adjust: act(adjustAgencyBalanceAction), end: act(endAgencyAction) },
};

/** An agency's clients and their apps: one more moved under it, or one taken out. */
export const agencyClients: AdminCollection = {
  id: "agency-clients",
  parent: "agencies",
  icon: "groups",
  group: "clients",
  permission: "view",
  change: "agencies.manage",
  modern: true,
  label: (c) => c.w("Its clients", "عملاؤها", "Müşterileri"),
  addLabel: (c) => c.w("Move an account under this agency", "نقل حساب إلى هذه الوكالة", "Bir hesabı bu ajansın altına taşı"),
  empty: (c) => c.w("No clients under this agency.", "لا يوجد عملاء تحت هذه الوكالة.", "Bu ajansın müşterisi yok."),
  list: async (c) => {
    const a = c.parent ? await c.store.getAgency(c.parent) : null;
    if (!a) return [];
    return (await agencyOverview(c.store, a, c.now)).clients.map((r) => ({
      id: r.client.id,
      title: r.owner.name,
      subtitle: r.owner.email,
      meta: r.apps.length ? r.apps.map((x) => `${x.name}: ${word(c, STATE, x.state)}`) : [c.w("No apps yet", "لا توجد تطبيقات بعد", "Henüz uygulama yok")],
    }));
  },
  detail: async (c, id) => {
    const a = c.parent ? await c.store.getAgency(c.parent) : null;
    const r = a ? (await agencyOverview(c.store, a, c.now)).clients.find((one) => one.client.id === id) : null;
    if (!a || !r) return null;
    return {
      title: r.owner.name,
      subtitle: r.owner.email,
      canEdit: false,
      actions: [
        {
          id: "take-out",
          label: c.w("Take out of the agency", "إخراجه من الوكالة", "Ajanstan çıkar"),
          tone: "danger",
          confirm: c.w(`Take ${r.owner.name} out of ${a.name}? They become Yallapp's own client again.`, `إخراج ${r.owner.name} من ${a.name}؟ يعود عميلًا مباشرًا لدى Yallapp.`, `${r.owner.name}, ${a.name} ajansından çıkarılsın mı? Yeniden doğrudan Yallapp'ın müşterisi olur.`),
        },
      ],
      sections: [
        { title: null, facts: [{ label: c.w("Client", "العميل", "Müşteri"), value: r.owner.name, to: { collection: "clients", item: id } }, fact(c.w("Email", "البريد", "E-posta"), r.owner.email, "email")] },
        {
          title: c.w("Apps", "التطبيقات", "Uygulamalar"),
          text: r.apps.length ? null : c.w("No apps yet", "لا توجد تطبيقات بعد", "Henüz uygulama yok"),
          lines: r.apps.map((x) => ({
            title: x.name,
            detail: x.license ? c.w(`until ${day(c, x.license.expiresAt)}`, `حتى ${day(c, x.license.expiresAt)}`, `${day(c, x.license.expiresAt)} tarihine kadar`) : null,
            status: status(word(c, STATE, x.state), STATE_TONES[x.state]),
            to: { collection: "client-apps", item: x.app.id, parent: id },
          })),
        },
      ],
    };
  },
  form: async (c, id) => (id ? null : { fields: [field.email("email", c.w("The account's email", "بريد الحساب", "Hesabın e-postası"), { required: true, max: 191 })], values: {} }),
  save: { action: told(moveClientToAgencyAction, ends), data: (c, _sent, _id, form) => form.set("id", c.parent ?? "") },
  acts: {
    "take-out": {
      action: told(removeClientFromAgencyAction, ends),
      data: (c, id, _v, form) => {
        form.set("id", c.parent ?? "");
        form.set("clientId", id);
      },
    },
  },
};
