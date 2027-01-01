import { createAnnouncementAction, deleteAnnouncementAction, emailAnnouncementAction, endAnnouncementAction, updateAnnouncementAction } from "@/app/actions/admin-announcements";
import { announcementRecipients, quietAgencyIds } from "../../../agencies/quiet";
import { ANNOUNCEMENT_KINDS, announcementFormValues, audienceOptions, isLive } from "../../../announcements";
import { escapeHtml, markdownToHtml } from "../../../content/markdown";
import type { Announcement, AnnouncementAudience } from "../../../data/types";
import { count, dayTime, fact, field, joined, section } from "../../../owner/content/build";
import { redirectedTo } from "../../../owner/content/run";
import type { Field, Form, Section } from "../../../owner/content/types";
import { planNamesOf } from "../../../plans";
import { getPlans } from "../../../settings/platform";
import { button, choices, many, status, word, type Words } from "../build";
import type { AdminCollection, AdminContent, Says } from "../types";
import { typeName } from "./content-editing";

/** 326 Admin › Announcements: news in the bell of the clients' dashboard, as a banner and by email. */

const KINDS: Words = { update: ["Update", "تحديث", "Güncelleme"], announcement: ["Announcement", "إعلان", "Duyuru"], maintenance: ["Maintenance", "صيانة", "Bakım"], offer: ["Offer", "عرض", "Teklif"] };
const AUDIENCES: Words = {
  all: ["All clients", "كل العملاء", "Tüm müşteriler"],
  plan: ["Clients on chosen plans", "عملاء باقات محددة", "Seçili planlardaki müşteriler"],
  app_type: ["Clients with chosen app types", "عملاء أنواع تطبيقات محددة", "Seçili uygulama türlerindeki müşteriler"],
  state: ["Clients in chosen states", "عملاء بحالات محددة", "Seçili durumlardaki müşteriler"],
};
const STATES: Words = { pending: ["Pending activation", "ينتظر التفعيل", "Etkinleştirme bekliyor"], active: ["Active", "نشط", "Etkin"], expired: ["Expired", "منتهٍ", "Süresi doldu"], suspended: ["Suspended", "موقوف", "Askıda"] };

type Stage = "showing" | "scheduled" | "ended";
const stageOf = (a: Announcement, now: Date): Stage => (isLive(a, now) ? "showing" : a.startsAt > now ? "scheduled" : "ended");
const STAGES: Words = { showing: ["Showing", "ظاهر الآن", "Gösteriliyor"], scheduled: ["Scheduled", "مجدول", "Planlandı"], ended: ["Ended", "انتهى", "Bitti"] };
const STAGE_TONE: Record<Stage, string> = { showing: "success", scheduled: "warn", ended: "neutral" };
const stageStatus = (c: AdminContent, a: Announcement) => status(word(c, STAGES, stageOf(a, c.now)), STAGE_TONE[stageOf(a, c.now)]);

function audienceText(c: AdminContent, a: AnnouncementAudience, plans: Record<string, string>): string {
  const list = (values: (string | undefined)[]) => values.join(c.lang === "ar" ? "، " : ", ");
  if (a.kind === "plan") return `${c.w("Plans", "الباقات", "Planlar")}: ${list(a.plans.map((p) => plans[p]))}`;
  if (a.kind === "app_type") return `${c.w("App types", "أنواع التطبيقات", "Uygulama türleri")}: ${list(a.appTypes.map((t) => typeName(c, t)))}`;
  if (a.kind === "state") return `${c.w("States", "الحالات", "Durumlar")}: ${list(a.states.map((s) => word(c, STATES, s)))}`;
  return word(c, AUDIENCES, "all");
}

type Texts = Pick<Announcement, "title" | "body" | "titleAr" | "bodyAr" | "titleTr" | "bodyTr">;
/** The message as the dashboard shows it. */
const drawn = (c: AdminContent, title: string, body: string, rtl = false) =>
  `<!doctype html><html dir="${rtl ? "rtl" : "ltr"}"><head><meta name="viewport" content="width=device-width"></head><body style="margin:0;padding:18px;background:#FFEDE4;color:#24223a;font:16px/1.6 sans-serif"><b>${escapeHtml(title)}</b>${markdownToHtml(body, c.link(""))}</body></html>`;
function previews(c: AdminContent, x: Texts): Section[] {
  return [
    { title: c.w("The message", "الرسالة", "Mesaj"), html: drawn(c, x.title, x.body) },
    ...(x.titleAr && x.bodyAr ? [{ title: c.w("In Arabic", "بالعربية", "Arapça"), html: drawn(c, x.titleAr, x.bodyAr, true) }] : []),
    ...(x.titleTr && x.bodyTr ? [{ title: c.w("In Turkish", "بالتركية", "Türkçe"), html: drawn(c, x.titleTr, x.bodyTr) }] : []),
  ];
}

/** What the website says after its redirect. */
function notice(done: string): string {
  if (done === "created") return "Announcement published. Its clients see it on their dashboard.";
  if (done === "ended") return "Announcement ended. It's no longer on any dashboard.";
  const m = /^(created-)?emailed-(\d+)(?:-failed-(\d+))?$/.exec(done);
  if (!m) return "";
  return `${m[1] ? "Announcement published and emailed" : "Emailed"} to ${m[2]} clients.${m[3] ? ` ${m[3]} emails couldn't be sent.` : ""}`;
}
const noticed = (run: (data: FormData) => Promise<unknown>) => async (data: FormData) => {
  try {
    await run(data);
  } catch (error) {
    const done = /[?&]done=([a-z0-9-]+)/.exec(redirectedTo(error) ?? "")?.[1];
    const message = done ? notice(done) : "";
    if (!message) throw error;
    return { ok: true, message };
  }
  return undefined;
};

export const announcements: AdminCollection = {
  id: "announcements",
  icon: "campaign",
  group: "content",
  permission: "view",
  change: "settings.edit",
  modern: true,
  label: (c) => c.w("Announcements", "الإعلانات", "Duyurular"),
  addLabel: (c) => c.w("New announcement", "إعلان جديد", "Yeni duyuru"),
  empty: (c) => c.w("No announcements yet.", "لا توجد إعلانات بعد.", "Henüz duyuru yok."),
  head: async (c) => [{ title: null, tone: "info", text: c.w("In the bell of the clients' dashboard, as a banner too when you choose (until they close it), and emailed when you choose.", "تظهر في جرس لوحة تحكم العملاء، وكشريط بارز إذا اخترت ذلك (حتى يغلقه العميل)، وتُرسل بالبريد إذا أردت.", "Müşteri panelinin zilinde, seçerseniz (kapatana kadar) banner olarak da görünür ve seçerseniz e-postayla gönderilir.") }],
  filters: (c) => choices(c, STAGES),
  list: async (c) => {
    const [list, plans] = await Promise.all([c.store.listAnnouncements(), getPlans(c.store)]);
    return list.map((a) => ({
      id: a.id,
      title: a.title,
      subtitle: joined(c, [word(c, KINDS, a.kind), a.showAsBanner ? null : c.w("bell only", "في الجرس فقط", "yalnızca zil"), a.severity === "warning" ? c.w("Warning", "تحذير", "Uyarı") : null]),
      status: stageStatus(c, a),
      meta: [
        audienceText(c, a.audience, planNamesOf(plans)),
        a.endsAt ? c.w(`${dayTime(c, a.startsAt)} to ${dayTime(c, a.endsAt)}`, `من ${dayTime(c, a.startsAt)} إلى ${dayTime(c, a.endsAt)}`, `${dayTime(c, a.startsAt)} – ${dayTime(c, a.endsAt)}`) : dayTime(c, a.startsAt),
        a.emailedAt ? c.w(`${count(c, a.emailedCount)} emails sent`, `أُرسلت ${count(c, a.emailedCount)} رسالة`, `${count(c, a.emailedCount)} e-posta gönderildi`) : c.w("Not emailed", "لم يُرسل بالبريد", "E-postayla gönderilmedi"),
      ],
      filters: [stageOf(a, c.now)],
    }));
  },
  detail: async (c, id) => {
    const a = await c.store.getAnnouncement(id);
    if (!a) return null;
    const [plans, recipients] = await Promise.all([getPlans(c.store), announcementRecipients(c.store, a, c.now)]);
    const people = count(c, recipients.length);
    return {
      title: a.title,
      subtitle: c.w(`Created ${dayTime(c, a.createdAt)} by ${a.createdBy}`, `أُنشئ ${dayTime(c, a.createdAt)} بواسطة ${a.createdBy}`, `${dayTime(c, a.createdAt)} tarihinde ${a.createdBy} oluşturdu`),
      status: stageStatus(c, a),
      deleteText: c.w(`Delete “${a.title}”? It leaves every dashboard.`, `هل تريد حذف «${a.title}»؟ سيختفي من كل لوحات التحكم.`, `“${a.title}” silinsin mi? Tüm panellerden kalkar.`),
      actions: [
        button("email", a.emailedAt ? c.w("Email it again", "إرساله بالبريد من جديد", "Yeniden e-postayla gönder") : c.w("Email it to these clients", "إرساله بالبريد إلى هؤلاء العملاء", "Bu müşterilere e-postayla gönder"), { confirm: c.w(`Email it to ${people} clients now?`, `هل تريد إرساله بالبريد إلى ${people} عميل الآن؟`, `Şimdi ${people} müşteriye e-postayla gönderilsin mi?`) }),
        ...(isLive(a, c.now) ? [button("end", c.w("End it now", "إنهاؤه الآن", "Şimdi bitir"), { confirm: c.w("It leaves every dashboard now and stays in this list.", "سيختفي من كل لوحات التحكم الآن ويبقى في هذه القائمة.", "Şimdi tüm panellerden kalkar ve bu listede kalır.") })] : []),
      ],
      sections: [
        ...previews(c, a),
        {
          title: c.w("Who and when", "لمن ومتى", "Kime ve ne zaman"),
          facts: [
            fact(c.w("Who sees it", "من يراه", "Kimler görür"), audienceText(c, a.audience, planNamesOf(plans))),
            fact(c.w("Clients now", "عدد العملاء الآن", "Şu anki müşteriler"), people),
            fact(c.w("Kind", "النوع", "Tür"), word(c, KINDS, a.kind)),
            fact(c.w("Where it shows", "مكان ظهوره", "Nerede görünür"), a.showAsBanner ? c.w("The bell and a banner", "الجرس وشريط بارز", "Zil ve banner") : c.w("Bell only", "الجرس فقط", "Yalnızca zil")),
            fact(c.w("Style", "الشكل", "Stil"), a.severity === "warning" ? c.w("Warning", "تحذير", "Uyarı") : c.w("Information", "معلومة", "Bilgi")),
            a.linkUrl ? fact(a.linkLabel || c.w("Link", "الرابط", "Bağlantı"), a.linkUrl.startsWith("/") ? c.link(a.linkUrl) : a.linkUrl, "link") : null,
            fact(c.w("Shown from (UTC)", "يظهر من (UTC)", "Başlangıç (UTC)"), dayTime(c, a.startsAt)),
            fact(c.w("Shown until (UTC)", "يظهر حتى (UTC)", "Bitiş (UTC)"), a.endsAt ? dayTime(c, a.endsAt) : c.w("Until you end it", "حتى تنهيه", "Siz bitirene kadar")),
            fact(c.w("Email", "البريد", "E-posta"), a.emailedAt ? c.w(`${dayTime(c, a.emailedAt)}, ${count(c, a.emailedCount)} sent in all`, `${dayTime(c, a.emailedAt)}، إجمالي المُرسل ${count(c, a.emailedCount)}`, `${dayTime(c, a.emailedAt)}, toplam ${count(c, a.emailedCount)} gönderildi`) : c.w("Not sent", "لم يُرسل", "Gönderilmedi")),
          ],
        },
      ],
    };
  },
  tools: (c) => [button("preview", c.w("Preview the message", "معاينة الرسالة", "Mesajı önizle"), { withForm: true })],
  form: async (c, id): Promise<Form | null> => {
    const saved = id ? await c.store.getAnnouncement(id) : null;
    if (id && !saved) return null;
    const [plans, quiet] = await Promise.all([getPlans(c.store), quietAgencyIds(c.store)]);
    const v = announcementFormValues(saved);
    const o = audienceOptions(planNamesOf(plans));
    const inList = (text: string) => text.split(",").filter(Boolean);
    const translated = (lang: "Ar" | "Tr", title: string, body: string): Field[] => [field.text(`title${lang}`, title, { max: 120 }), field.long(`body${lang}`, body, { max: 5000 })];
    return {
      fields: [
        field.text("title", c.w("Title", "العنوان", "Başlık"), { required: true, max: 120, hint: c.w("In English: everyone sees it in English unless an Arabic or Turkish text is written below.", "بالإنجليزية: يراه الجميع بالإنجليزية إلا إذا كتبت نصًا عربيًا أو تركيًا بالأسفل.", "İngilizce: aşağıda Arapça veya Türkçe bir metin yazılmadıkça herkes İngilizce görür.") }),
        field.long("body", c.w("Message", "الرسالة", "Mesaj"), { required: true, max: 5000, hint: c.w("Markdown: a blank line between paragraphs, - for a list, **bold**, *italic* and [a link](https://…). HTML isn't allowed.", "سطر فارغ بين الفقرات، و- لعناصر القائمة، و**عريض** و*مائل* و[رابط](https://…). كود HTML غير مسموح.", "Markdown: paragraflar arasında boş satır, liste için -, **kalın**, *eğik* ve [bağlantı](https://…). HTML kullanılamaz.") }),
        ...section(c.w("Arabic and Turkish (optional)", "العربية والتركية (اختياري)", "Arapça ve Türkçe (isteğe bağlı)"), [
          field.info("translated", c.w("Write both the title and the message for a language, or neither. Clients reading in that language get them; everyone else gets the English ones.", "اكتب العنوان والرسالة معًا لكل لغة أو اتركهما فارغين. يراهما من يستخدم هذه اللغة، ويرى الباقون النص الإنجليزي.", "Bir dil için hem başlığı hem mesajı yazın veya ikisini de boş bırakın. O dilde okuyan müşteriler onları, diğerleri İngilizcesini görür.")),
          ...translated("Ar", c.w("Arabic title", "العنوان بالعربية", "Arapça başlık"), c.w("Arabic message", "الرسالة بالعربية", "Arapça mesaj")),
          ...translated("Tr", c.w("Turkish title", "العنوان بالتركية", "Türkçe başlık"), c.w("Turkish message", "الرسالة بالتركية", "Türkçe mesaj")),
        ]),
        ...section(c.w("Kind and place", "النوع والمكان", "Tür ve yer"), [
          field.select("kind", c.w("Kind", "النوع", "Tür"), choices(c, KINDS, ANNOUNCEMENT_KINDS.map((k) => k.id)), {
            hint: [
              c.w("The label clients see on it in the dashboard's bell.", "الكلمة التي يراها العملاء عليه في جرس لوحة التحكم.", "Müşterilerin panelin zilinde gördüğü etiket."),
              quiet.size ? c.w(`Clients of ${quiet.size} ${quiet.size === 1 ? "agency" : "agencies"} we don't contact get only an Update or Maintenance, not an Announcement or Offer.`, `عملاء الوكالات التي لا نراسل عملاءها (${quiet.size}) يصلهم التحديث والصيانة فقط، وليس الإعلان أو العرض.`, `İletişim kurmadığımız ${quiet.size} ajansın müşterileri yalnızca Güncelleme veya Bakım alır; Duyuru veya Teklif almaz.`) : null,
            ]
              .filter(Boolean)
              .join(" "),
          }),
          field.select("placement", c.w("Where it shows", "مكان ظهوره", "Nerede görünür"), [
            { value: "banner", label: c.w("Show as a banner too: in the bell, and on the overview until the client closes it", "كشريط بارز أيضًا: في الجرس وعلى الصفحة الرئيسية حتى يغلقه العميل", "Banner olarak da: zilde ve müşteri kapatana kadar genel bakışta") },
            { value: "bell", label: c.w("Bell only: in the bell and the Updates from Yallapp list", "الجرس فقط: في الجرس وقائمة تحديثات Yallapp", "Yalnızca zil: zilde ve Yallapp'tan güncellemeler listesinde") },
          ]),
          field.select("severity", c.w("Style", "الشكل", "Stil"), [
            { value: "info", label: c.w("Information", "معلومة", "Bilgi") },
            { value: "warning", label: c.w("Warning", "تحذير", "Uyarı") },
          ]),
        ]),
        ...section(c.w("Who sees it", "من يراه", "Kimler görür"), [
          field.select("audience", c.w("Who sees it", "من يراه", "Kimler görür"), choices(c, AUDIENCES)),
          field.many("plans", c.w("Plans", "الباقات", "Planlar"), o.plans.map((p) => ({ value: p.id, label: p.label })), { when: { field: "audience", is: ["plan"] } }),
          field.many("appTypes", c.w("App types", "أنواع التطبيقات", "Uygulama türleri"), o.appTypes.map((t) => ({ value: t.id, label: typeName(c, t.id) })), { when: { field: "audience", is: ["app_type"] } }),
          field.many("states", c.w("States", "الحالات", "Durumlar"), choices(c, STATES), { when: { field: "audience", is: ["state"] } }),
        ]),
        ...section(c.w("Link and dates", "الرابط والمواعيد", "Bağlantı ve tarihler"), [
          field.text("linkUrl", c.w("Link", "الرابط", "Bağlantı"), { hint: c.w("Optional. https://… or a page like /pricing.", "اختياري. https://… أو صفحة مثل /pricing.", "İsteğe bağlı. https://… veya /pricing gibi bir sayfa.") }),
          field.text("linkLabel", c.w("Link text", "كلمات الرابط", "Bağlantı metni"), { max: 60, hint: c.w("Like “Learn more”.", "مثل «اعرف المزيد».", "“Daha fazla bilgi” gibi.") }),
          field.datetime("startsAt", c.w("Shown from", "يظهر من", "Başlangıç"), { hint: c.w("UTC. Empty: now.", "بتوقيت UTC. فارغ: الآن.", "UTC. Boş: şimdi.") }),
          field.datetime("endsAt", c.w("Shown until", "يظهر حتى", "Bitiş"), { hint: c.w("UTC. Empty: until you end it.", "بتوقيت UTC. فارغ: حتى تنهيه.", "UTC. Boş: siz bitirene kadar.") }),
          id ? null : field.switch("email", c.w("Also email it to these clients now", "إرساله بالبريد أيضًا إلى هؤلاء العملاء الآن", "Bu müşterilere şimdi e-postayla da gönder")),
        ]),
      ],
      values: { ...v, plans: many(inList(v.plans)), appTypes: many(inList(v.appTypes)), states: many(inList(v.states)) },
    };
  },
  save: { action: (data) => (data.has("id") ? updateAnnouncementAction({}, data) : created(data)) },
  remove: { action: deleteAnnouncementAction },
  acts: {
    preview: {
      permission: "view",
      action: async (data) => ({ ok: true, values: Object.fromEntries(["title", "body", "titleAr", "bodyAr", "titleTr", "bodyTr"].map((name) => [name, String(data.get(name) ?? "")])) }),
      shows: (c, state) => previews(c, state!.values as unknown as Texts),
    },
    email: { action: noticed(emailAnnouncementAction) },
    end: { action: noticed(endAnnouncementAction) },
  },
};

/** A new one: its errors beside their fields, else what the website says once it's published. */
async function created(data: FormData) {
  let state: Awaited<ReturnType<typeof createAnnouncementAction>> | undefined;
  const after = await noticed(async (form) => void (state = await createAnnouncementAction({}, form)))(data);
  return after ?? state;
}

export const ANNOUNCEMENT_SAYS: readonly Says[] = [
  ["Announcement published. Its clients see it on their dashboard.", "نُشر الإعلان، ويراه عملاؤه في لوحة التحكم.", "Duyuru yayınlandı. Müşterileri panelinde görür."],
  ["Announcement ended. It's no longer on any dashboard.", "انتهى الإعلان، ولم يعد ظاهرًا في أي لوحة تحكم.", "Duyuru bitti. Artık hiçbir panelde değil."],
  ["Announcement published and emailed to {} clients.", "نُشر الإعلان وأُرسل بالبريد إلى {} عميل.", "Duyuru yayınlandı ve {} müşteriye e-postayla gönderildi."],
  ["Emailed to {} clients.", "أُرسل بالبريد إلى {} عميل.", "{} müşteriye e-postayla gönderildi."],
  ["Emailed to {} clients. {} emails couldn't be sent.", "أُرسل بالبريد إلى {} عميل، وتعذر إرسال {} رسالة.", "{} müşteriye e-postayla gönderildi. {} e-posta gönderilemedi."],
  ["Announcement saved.", "تم حفظ الإعلان.", "Duyuru kaydedildi."],
  ["This announcement no longer exists.", "هذا الإعلان لم يعد موجودًا.", "Bu duyuru artık yok."],
  ["Enter a title.", "اكتب العنوان.", "Bir başlık yazın."],
  ["Enter the message.", "اكتب الرسالة.", "Mesajı yazın."],
  ["Enter the message too, or remove the title.", "اكتب الرسالة أيضًا أو احذف العنوان.", "Mesajı da yazın veya başlığı kaldırın."],
  ["Enter the title too, or remove the message.", "اكتب العنوان أيضًا أو احذف الرسالة.", "Başlığı da yazın veya mesajı kaldırın."],
  ["HTML isn't allowed. Use Markdown for bold text and links.", "كود HTML غير مسموح. استخدم **عريض** للنص العريض و[كلمات](https://…) للروابط.", "HTML kullanılamaz. Kalın metin ve bağlantılar için Markdown kullanın."],
  ["Choose at least one plan.", "اختر باقة واحدة على الأقل.", "En az bir plan seçin."],
  ["Choose at least one app type.", "اختر نوع تطبيق واحدًا على الأقل.", "En az bir uygulama türü seçin."],
  ["Choose at least one state.", "اختر حالة واحدة على الأقل.", "En az bir durum seçin."],
  ["Choose who sees it.", "اختر من يراه.", "Kimlerin göreceğini seçin."],
  ["Use an https:// address, or a path on yallapp.com.tr like /pricing.", "استخدم رابطًا يبدأ بـ https:// أو صفحة في yallapp.com.tr مثل /pricing.", "https:// ile başlayan bir adres veya yallapp.com.tr'de /pricing gibi bir yol kullanın."],
  ["Enter the link's address, or remove its text.", "اكتب عنوان الرابط أو احذف كلماته.", "Bağlantının adresini yazın veya metnini kaldırın."],
  ["Choose a date and time.", "اختر التاريخ والوقت.", "Bir tarih ve saat seçin."],
  ["Choose a time after the start.", "اختر وقتًا بعد البداية.", "Başlangıçtan sonra bir zaman seçin."],
];
