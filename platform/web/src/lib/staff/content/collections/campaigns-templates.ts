import { createMailCampaignAction, deleteMailTemplateAction } from "@/app/actions/admin-mail";
import { mailSource, previewMail } from "../../../mailing/preview";
import { MAIL_TEMPLATES, type MailTemplateDef } from "../../../mailing/templates";
import { dayTime, joined } from "../../../owner/content/build";
import { button, word, type Words } from "../build";
import type { AdminCollection, AdminContent } from "../types";
import { madeCampaign } from "./campaigns-list";
import { langCodes } from "./campaigns-words";
import { said } from "./content-editing";

/** 326 Email campaigns › Templates: the ready-made designs and the ones the team saved, each as the email it makes. */

const KINDS: Words = {
  Onboarding: ["Onboarding", "الترحيب", "Karşılama"],
  Announcements: ["Announcements", "الإعلانات", "Duyurular"],
  Offers: ["Offers", "العروض", "Teklifler"],
  Retention: ["Retention", "الحفاظ على العملاء", "Müşteriyi elde tutma"],
  Newsletter: ["Newsletter", "النشرة الإخبارية", "Bülten"],
  Events: ["Events", "الفعاليات", "Etkinlikler"],
  Feedback: ["Feedback", "آراء العملاء", "Geri bildirim"],
};

/** The designs' names and what each is for; a new one shows in English until it's here (a test asks for it). */
export const TEMPLATE_WORDS: Record<string, { name: readonly [arabic: string, turkish: string]; about: readonly [arabic: string, turkish: string] }> = {
  welcome: { name: ["ترحيب", "Hoş geldiniz"], about: ["ترحيب دافئ بالحسابات الجديدة، مع الخطوات الثلاث لأول تطبيق.", "Yeni hesaplara sıcak bir karşılama; ilk uygulamalarına giden üç adımla."] },
  launch: { name: ["ميزة جديدة", "Yeni özellik"], about: ["أعلن عن إطلاق جديد: صورة بارزة، وما الجديد، ولماذا يهم القارئ.", "Bir lansmanı duyurun: dikkat çeken bir görsel, yenilikler ve neden önemli oldukları."] },
  offer: { name: ["عرض بكود خصم", "Kodlu teklif"], about: ["عرض لفترة محدودة مع كود كوبون. اكتب الكود والعرض بنفسك.", "Kupon kodlu, süreli bir teklif. Kodu ve teklifi kendiniz yazın."] },
  black_friday: { name: ["الجمعة السوداء", "Kara Cuma (İngilizce)"], about: ["الجمعة السوداء 2026: خصم 50% على كل الباقات بكود BLACKFRIDAY50 من 1 إلى 30 نوفمبر، مع زر لصفحة العرض.", "Kara Cuma 2026: BLACKFRIDAY50 ile tüm planlarda %50 indirim, 1-30 Kasım; teklif sayfasına giden düğmeyle."] },
  black_friday_ar: { name: ["الجمعة السوداء (بالعربية)", "Kara Cuma (Arapça)"], about: ["رسالة الجمعة السوداء بالعربية من اليمين إلى اليسار: خصم 50% على كل الباقات بكود BLACKFRIDAY50 من 1 إلى 30 نوفمبر.", "Kara Cuma e-postası Arapça, sağdan sola: BLACKFRIDAY50 ile tüm planlarda %50 indirim, 1-30 Kasım."] },
  black_friday_tr: { name: ["الجمعة السوداء (بالتركية)", "Kara Cuma (Türkçe)"], about: ["رسالة الجمعة السوداء بالتركية: خصم 50% على كل الباقات بكود BLACKFRIDAY50 من 1 إلى 30 نوفمبر.", "Kara Cuma e-postası Türkçe: BLACKFRIDAY50 ile tüm planlarda %50 indirim, 1-30 Kasım."] },
  new_year: { name: ["رأس السنة", "Yılbaşı (İngilizce)"], about: ["رأس السنة 2027 على باقة Yallapp Studio Business: خصم 20% على السنة بكود NEWYEAR20 و40% مدى الحياة بكود NEWYEAR40، كل منهما ما دام ظاهرًا في صفحة العرض، مع موقع يُبنى بواسطة webek.org.", "Yallapp Studio Business'ta 2027 yılbaşı: NEWYEAR20 ile bir yılda %20, NEWYEAR40 ile ömür boyu %40 indirim (her biri teklif sayfasında göründüğü sürece) ve webek.org ile yapılan bir web sitesi."] },
  new_year_ar: { name: ["رأس السنة (بالعربية)", "Yılbaşı (Arapça)"], about: ["رسالة رأس السنة بالعربية من اليمين إلى اليسار: Yallapp Studio Business بكودي NEWYEAR20 وNEWYEAR40، مع موقع يُبنى بواسطة webek.org.", "Yılbaşı e-postası Arapça, sağdan sola: NEWYEAR20 ve NEWYEAR40 ile Yallapp Studio Business ve webek.org ile yapılan bir web sitesi."] },
  new_year_tr: { name: ["رأس السنة (بالتركية)", "Yılbaşı (Türkçe)"], about: ["رسالة رأس السنة بالتركية: Yallapp Studio Business بكودي NEWYEAR20 وNEWYEAR40، مع موقع يُبنى بواسطة webek.org.", "Yılbaşı e-postası Türkçe: NEWYEAR20 ve NEWYEAR40 ile Yallapp Studio Business ve webek.org ile yapılan bir web sitesi."] },
  courier: { name: ["Yallapp Courier على Google Play", "Yallapp Courier, Google Play'de"], about: ["إعلان عن Yallapp Courier، تطبيق مندوبي شركات التوصيل، على Google Play.", "Teslimat şirketlerinin kuryeleri için uygulama Yallapp Courier'ı Google Play'de duyurur."] },
  renewal: { name: ["تذكير بالتجديد", "Yenileme hatırlatması"], about: ["يذكّر صاحب الحساب بقرب انتهاء باقته، مع التاريخ وزر التجديد.", "Hesaba planının yakında biteceğini tarih ve yenileme düğmesiyle hatırlatır."] },
  winback: { name: ["اشتقنا إليك", "Sizi özledik"], about: ["للحسابات التي لم تدخل منذ فترة: ما الجديد، وطريقة للعودة.", "Bir süredir giriş yapmayan hesaplar için: o günden beri yenilikler ve geri dönüş yolu."] },
  newsletter: { name: ["النشرة الشهرية", "Aylık bülten"], about: ["أخبار الشهر: خبر رئيسي وثلاثة أخبار قصيرة ونصيحة.", "Bir ayın haberleri: bir ana haber, üç kısa haber ve bir ipucu."] },
  studio: { name: ["Yallapp Studio", "Yallapp Studio"], about: ["تعريف بـ Yallapp Studio: صمم تطبيقك شاشة بشاشة وبدون موقع.", "Yallapp Studio'yu tanıtır: web sitesi olmadan, ekran ekran uygulama tasarlayın."] },
  case_study: { name: ["قصة عميل", "Müşteri hikâyesi"], about: ["قصة عميل واحد بكلامه وأرقامه وما فعله.", "Bir müşterinin sözleri, sayıları ve yaptıklarıyla hikâyesi."] },
  webinar: { name: ["دعوة إلى ندوة عبر الإنترنت", "Web semineri daveti"], about: ["دعوة إلى لقاء مباشر: الموضوع والتاريخ وما سيتعلمونه وزر التسجيل.", "Canlı bir oturuma davet: konu, tarih, neler öğrenecekleri ve kayıt düğmesi."] },
  first_app: { name: ["انشر أول تطبيق لك", "İlk uygulamanızı yayınlayın"], about: ["تشجيع للحسابات التي لم تبنِ تطبيقًا بعد، مع الخطوات المتبقية.", "Henüz uygulama derlememiş hesapları, kalan adımlarla harekete geçirir."] },
  seasonal: { name: ["تهنئة بالمناسبات", "Bayram ve yeni dönem kutlaması"], about: ["تهنئة قصيرة بعيد أو مناسبة، مع هدية اختيارية.", "Bir bayram veya dönem için kısa bir kutlama; isteğe bağlı hediyeyle."] },
  survey: { name: ["استبيان سريع", "Hızlı anket"], about: ["يطلب الرأي بنقرة واحدة: صف للتقييم ورابط لاستبيان قصير.", "Tek tıkla geri bildirim ister: bir puan satırı ve kısa bir anket bağlantısı."] },
};

export const templateName = (c: AdminContent, t: Pick<MailTemplateDef, "id" | "name">): string => c.w(t.name, TEMPLATE_WORDS[t.id]?.name[0] ?? t.name, TEMPLATE_WORDS[t.id]?.name[1] ?? t.name);
const templateAbout = (c: AdminContent, t: MailTemplateDef): string => c.w(t.description, TEMPLATE_WORDS[t.id]?.about[0] ?? t.description, TEMPLATE_WORDS[t.id]?.about[1] ?? t.description);
const pictureOf = (c: AdminContent, t: MailTemplateDef) => c.link(`/email/templates/${t.picture}`);

export const mailTemplates: AdminCollection = {
  id: "mail-templates",
  icon: "bookmark",
  group: "content",
  permission: "view",
  change: "marketing.edit",
  listed: false,
  modern: true,
  label: (c) => c.w("Templates", "التصاميم", "Şablonlar"),
  head: async (c) => [{ title: null, tone: "info", text: c.w("Ready-made designs in Yallapp's look, and the designs your team saved from the builder (Save as template).", "تصاميم جاهزة بشكل Yallapp، وتصاميم حفظها فريقك من محرر الرسائل (حفظ كتصميم).", "Yallapp görünümünde hazır tasarımlar ve ekibinizin düzenleyiciden kaydettiği tasarımlar (Şablon olarak kaydet).") }],
  filters: (c) => [
    { value: "saved", label: c.w("Your templates", "تصاميمكم", "Şablonlarınız") },
    { value: "ready", label: c.w("Ready-made", "الجاهزة", "Hazır") },
    ...[...new Set(MAIL_TEMPLATES.map((t) => t.category))].map((kind) => ({ value: kind, label: word(c, KINDS, kind) })),
  ],
  list: async (c) => [
    ...(await c.store.listMailTemplates()).map((t) => ({
      id: `saved:${t.id}`,
      title: t.name,
      subtitle: c.w("Saved by your team", "حفظه فريقك", "Ekibiniz kaydetti"),
      meta: [langCodes(t.contents), t.createdBy, dayTime(c, t.updatedAt)],
      filters: ["saved"],
    })),
    ...MAIL_TEMPLATES.map((t) => ({ id: `ready:${t.id}`, title: templateName(c, t), subtitle: templateAbout(c, t), image: pictureOf(c, t), meta: [word(c, KINDS, t.category)], filters: ["ready", t.category], words: [t.name] })),
  ],
  detail: async (c, id) => {
    const found = await mailSource(c.store, id, c.link(""));
    const ready = id.startsWith("ready:") ? MAIL_TEMPLATES.find((t) => `ready:${t.id}` === id) : undefined;
    const saved = id.startsWith("saved:") ? await c.store.getMailTemplate(id.slice(6)) : null;
    if (!found || !(ready || saved)) return null;
    return {
      title: ready ? templateName(c, ready) : saved!.name,
      subtitle: ready ? joined(c, [word(c, KINDS, ready.category), templateAbout(c, ready)]) : joined(c, [langCodes(saved!.contents), saved!.createdBy, dayTime(c, saved!.updatedAt)]),
      images: ready ? [pictureOf(c, ready)] : [],
      canDelete: Boolean(saved),
      deleteText: saved ? c.w(`Delete “${saved.name}”?`, `هل تريد حذف «${saved.name}»؟`, `“${saved.name}” silinsin mi?`) : undefined,
      sections: [{ title: c.w("The email it makes", "الرسالة الناتجة", "Oluşturduğu e-posta"), html: previewMail(found.content, found.lang, c.link("")) }],
      actions: [button("use", c.w("Use this design", "استخدام هذا التصميم", "Bu tasarımı kullan"), { tone: "primary" })],
    };
  },
  remove: { action: async (data) => said(await deleteMailTemplateAction(String(data.get("id") ?? "").replace(/^saved:/, "")), "Deleted.") },
  acts: {
    use: {
      action: async (data) => {
        const answer = await createMailCampaignAction(String(data.get("id") ?? ""));
        return { ...said(answer, "The campaign is made from this design."), ...(answer.ok ? { values: { made: answer.id } } : {}) };
      },
      shows: (c, state) => madeCampaign(c, state),
    },
  },
};
