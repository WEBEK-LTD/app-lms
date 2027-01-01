import { decideDesignerProfileAction, hideRatingAction, lockDesignerPageAction, saveHouseDesignerAction } from "@/app/actions/admin-market";
import { countryName } from "../../../account/country";
import { getBlobStore } from "../../../blobs";
import type { MarketRating, TemplateDesigner } from "../../../data/types";
import { count, fact, field, saves } from "../../../owner/content/build";
import type { Detail, Section } from "../../../owner/content/types";
import { designerPath, RATING_LIMITS } from "../../../studio-market/designer-page";
import { DESIGNER_LIMITS } from "../../../studio-market/designers";
import { houseTemplatesReady } from "../../../studio-market/house";
import { findHouseDesigner, isHouseDesigner } from "../../../studio-market/house-photo";
import { HOUSE_PHOTO_PATH } from "../../../studio-market/photo-url";
import { templateText } from "../../../studio-market/templates";
import { status, word, type Words } from "../build";
import type { AdminCollection, AdminContent } from "../types";
import { given, moment, noted } from "./market-kit";

/** 326 Admin › Studio Market › Designers: their photos and lines to look at first, their pages, the buyers' ratings, and Yallapp's own page. */

const PROFILE: Words = {
  none: ["Nothing given", "لم يُضف شيء", "Eklenmedi"],
  pending: ["To review", "بانتظار المراجعة", "İncelenecek"],
  approved: ["Approved", "مقبولة", "Onaylandı"],
  declined: ["Declined", "مرفوضة", "Reddedildi"],
};
const PROFILE_TONES = { none: "neutral", pending: "warn", approved: "success", declined: "neutral" } as const;

const DONE: Record<string, string> = {
  approved: "Approved. The photo and line show on the designer's page.",
  declined: "Declined. The designer sees your note in their profile.",
  locked: "The page is locked: it doesn't open and isn't in the sitemap. Their templates stay on the market.",
  unlocked: "The page opens again.",
  hidden: "The rating is hidden from the pages and the averages.",
  shown: "The rating shows again.",
};
const back = (action: (data: FormData) => Promise<void>) => noted(action, (query) => DONE[query.get("done") ?? ""], { "": "That changed meanwhile. Look again." });

/** Waiting photos too: the team looks at them first. Yallapp's own page shows its logo without one. */
const photoOf = (c: AdminContent, d: TemplateDesigner): string | null => c.asset(d.photoAssetId) ?? (isHouseDesigner(d) ? c.link(HOUSE_PHOTO_PATH) : null);

/** Yallapp's own designer, made where the market is read; made here too once the demo account is there. */
async function house(c: AdminContent): Promise<TemplateDesigner | null> {
  const found = await findHouseDesigner(c.store);
  if (found) return found;
  await houseTemplatesReady(c.store, getBlobStore(), c.now);
  return findHouseDesigner(c.store);
}

const stateOf = (c: AdminContent, d: TemplateDesigner) =>
  d.profileReview === "pending"
    ? status(word(c, PROFILE, "pending"), "warn")
    : d.pageLockedAt
      ? status(c.w("Page locked", "الصفحة مقفلة", "Sayfa kilitli"), "error")
      : d.status === "suspended"
        ? status(c.w("Suspended", "موقوف", "Askıda"), "error")
        : status(word(c, PROFILE, d.profileReview), PROFILE_TONES[d.profileReview]);

export const marketDesigners: AdminCollection = {
  id: "market-designers",
  icon: "palette",
  group: "market",
  permission: "view",
  change: "market.review",
  modern: true,
  label: (c) => c.w("Designers", "المصممون", "Tasarımcılar"),
  empty: (c) => c.w("No designers yet.", "لا يوجد مصممون بعد.", "Henüz tasarımcı yok."),
  waits: async (c) => (await c.store.listTemplateDesigners()).filter((d) => d.profileReview === "pending").length,
  head: async (c) => {
    const own = await house(c);
    const [designers, ratings] = await Promise.all([c.store.listTemplateDesigners(), c.store.listMarketRatings({ withHidden: true, limit: 100 })]);
    const sections: Section[] = [
      {
        title: null,
        text: c.w(
          "Designers' photos and lines wait for our first look before they show on their public page; later changes go live. Hide an abusive rating, or lock a designer's page.",
          "صور المصممين ونبذاتهم تنتظر مراجعتنا الأولى قبل ظهورها في صفحاتهم العامة، وما يغيرونه بعدها يظهر مباشرة. يمكنك إخفاء تقييم مسيء أو قفل صفحة مصمم.",
          "Tasarımcıların fotoğrafı ve tanıtım satırı herkese açık sayfalarında görünmeden önce ilk incelememizi bekler; sonraki değişiklikler doğrudan yayınlanır. Kötü niyetli bir değerlendirmeyi gizleyebilir veya bir tasarımcının sayfasını kilitleyebilirsiniz.",
        ),
        tiles: [
          { label: c.w("Photos and lines to review", "صور ونبذات للمراجعة", "İncelenecek fotoğraf ve satırlar"), value: count(c, designers.filter((d) => d.profileReview === "pending").length), to: { collection: "market-designers", filter: "pending" } },
          { label: c.w("Latest ratings", "أحدث التقييمات", "Son değerlendirmeler"), value: count(c, ratings.length), to: { collection: "market-ratings" } },
        ],
      },
      own
        ? {
            title: c.w("Yallapp's own page", "صفحة Yallapp نفسها", "Yallapp'in kendi sayfası"),
            text: own.pageLockedAt ? c.w("The page is locked: unlock it below to see it.", "الصفحة مقفلة: افتحها من القائمة بالأسفل لتراها.", "Sayfa kilitli: görmek için aşağıdan kilidini açın.") : null,
            facts: [
              { label: c.w("Its photo and line", "الصورة والنبذة", "Fotoğrafı ve satırı"), value: own.photoAssetId ? c.w("Uploaded photo", "صورة مرفوعة", "Yüklenen fotoğraf") : c.w("The Yallapp logo", "شعار Yallapp", "Yallapp logosu"), to: { collection: "market-house" } },
              own.pageLockedAt ? null : fact(c.w("See the page", "عرض الصفحة", "Sayfayı gör"), c.link(designerPath(own.slug)), "link"),
            ],
          }
        : {
            title: c.w("Yallapp's own page", "صفحة Yallapp نفسها", "Yallapp'in kendi sayfası"),
            text: c.w("Yallapp's own page is made with the demo apps: create them first.", "تُنشأ صفحة Yallapp مع التطبيقات التجريبية: أنشئها أولًا.", "Yallapp'in kendi sayfası demo uygulamalarla oluşturulur: önce onları oluşturun."),
            facts: [{ label: c.w("Demo apps", "التطبيقات التجريبية", "Demo uygulamalar"), value: c.w("Open", "فتح", "Aç"), to: { collection: "demos" } }],
          },
    ];
    return sections;
  },
  filters: (c) => [
    { value: "pending", label: c.w("To review", "للمراجعة", "İncelenecek") },
    { value: "locked", label: c.w("Locked", "مقفلة", "Kilitli") },
  ],
  list: async (c) => {
    const designers = await c.store.listTemplateDesigners();
    const waiting = designers.filter((d) => d.profileReview === "pending").sort((a, b) => a.updatedAt.getTime() - b.updatedAt.getTime());
    return [...waiting, ...designers.filter((d) => d.profileReview !== "pending")].map((d) => ({
      id: d.id,
      title: d.name,
      subtitle: `${designerPath(d.slug)} · ${countryName(d.country, c.lang)}`,
      image: photoOf(c, d),
      status: stateOf(c, d),
      meta: [d.pageLockedAt ? c.w(`Locked ${moment(c, d.pageLockedAt)}`, `أُقفلت ${moment(c, d.pageLockedAt)}`, `Kilitlendi: ${moment(c, d.pageLockedAt)}`) : null, d.status === "suspended" ? c.w("Suspended", "موقوف", "Askıda") : null],
      waiting: d.profileReview === "pending",
      filters: [d.profileReview === "pending" ? "pending" : "", d.pageLockedAt ? "locked" : ""],
      words: [d.slug, d.bio],
    }));
  },
  detail: async (c, id) => {
    const d = await c.store.getTemplateDesigner(id);
    if (!d) return null;
    const ratings = (await c.store.listMarketRatings({ withHidden: true, limit: 100, designerId: id })).length;
    const own = isHouseDesigner(d);
    return {
      title: d.name,
      subtitle: `${designerPath(d.slug)} · ${countryName(d.country, c.lang)}`,
      images: [photoOf(c, d)],
      status: stateOf(c, d),
      link: d.pageLockedAt ? null : c.link(designerPath(d.slug)),
      actions: [
        ...(d.profileReview === "pending"
          ? [
              { id: "approve", label: c.w("Approve", "قبول", "Onayla"), tone: "primary" as const },
              { id: "decline", label: c.w("Decline", "رفض", "Reddet"), tone: "danger" as const, fields: [field.text("note", c.w("Note to the designer", "ملاحظة للمصمم", "Tasarımcıya not"), { max: RATING_LIMITS.note })] },
            ]
          : []),
        d.pageLockedAt
          ? { id: "unlock", label: c.w("Unlock the page", "فتح الصفحة", "Sayfanın kilidini aç") }
          : { id: "lock", label: c.w("Lock the page", "قفل الصفحة", "Sayfayı kilitle"), tone: "danger", fields: [field.text("reason", c.w("Why (the designer sees it)", "السبب (يراه المصمم)", "Nedeni (tasarımcı görür)"), { max: RATING_LIMITS.reason })] },
      ],
      sections: [
        { title: c.w("The line about them", "النبذة", "Tanıtım satırı"), text: d.bio || c.w("No line about them.", "لا توجد نبذة.", "Tanıtım satırı yok.") },
        {
          title: null,
          facts: [
            fact(c.w("Photo and line", "الصورة والنبذة", "Fotoğraf ve satır"), word(c, PROFILE, d.profileReview)),
            d.profileReview === "declined" ? fact(c.w("Note to the designer", "ملاحظة للمصمم", "Tasarımcıya not"), d.profileNote) : null,
            fact(c.w("Changed", "آخر تعديل", "Değiştirildi"), moment(c, d.updatedAt)),
            d.pageLockedAt ? { label: c.w("Locked", "أُقفلت", "Kilitlendi"), value: `${moment(c, d.pageLockedAt)}${d.pageLockedReason ? `: ${d.pageLockedReason}` : ""}`, tone: "bad" } : null,
            own ? { label: c.w("Yallapp's own page", "صفحة Yallapp نفسها", "Yallapp'in kendi sayfası"), value: c.w("Change its photo and line", "تغيير صورتها ونبذتها", "Fotoğrafını ve satırını değiştir"), to: { collection: "market-house" } } : null,
            { label: c.w("The designer's account", "حساب المصمم", "Tasarımcının hesabı"), value: c.w("Open", "فتح", "Aç"), to: { collection: "clients", item: d.clientId } },
          ],
        },
      ],
      children: [{ collection: "market-ratings", label: c.w("Ratings", "التقييمات", "Değerlendirmeler"), count: ratings }],
    } satisfies Detail;
  },
  acts: {
    approve: { action: back(decideDesignerProfileAction), data: given("designer", { decision: "approve" }) },
    decline: { action: back(decideDesignerProfileAction), data: given("designer", { decision: "decline" }) },
    lock: { action: back(lockDesignerPageAction), data: given("designer", { lock: "on" }) },
    unlock: { action: back(lockDesignerPageAction), data: given("designer") },
  },
};

const stars = (r: MarketRating) => "★".repeat(r.stars);
const hiddenState = (c: AdminContent, r: MarketRating) => (r.hiddenAt ? status(c.w("Hidden", "مخفي", "Gizli"), "warn") : null);

/** The buyers' latest ratings; under a designer, theirs. */
export const marketRatings: AdminCollection = {
  id: "market-ratings",
  icon: "star",
  group: "market",
  permission: "view",
  change: "market.review",
  listed: false,
  modern: true,
  label: (c) => c.w("Latest ratings", "أحدث التقييمات", "Son değerlendirmeler"),
  empty: (c) => c.w("No ratings yet.", "لا توجد تقييمات بعد.", "Henüz değerlendirme yok."),
  filters: (c) => [
    { value: "shown", label: c.w("Shown", "ظاهرة", "Görünen") },
    { value: "hidden", label: c.w("Hidden", "مخفية", "Gizli") },
  ],
  list: async (c) => {
    const ratings = await c.store.listMarketRatings({ withHidden: true, limit: 100, designerId: c.parent ?? undefined });
    const [templates, designers] = await Promise.all([c.store.listMarketTemplates({ ids: [...new Set(ratings.map((r) => r.templateId))] }), c.store.listTemplateDesigners([...new Set(ratings.map((r) => r.designerId))])]);
    return ratings.map((r) => {
      const template = templates.find((t) => t.id === r.templateId);
      return {
        id: r.id,
        title: `${stars(r)} ${r.authorName || c.w("No name", "بدون اسم", "İsimsiz")}`,
        subtitle: r.comment,
        status: hiddenState(c, r),
        meta: [template ? templateText(template, c.lang).title : null, designers.find((d) => d.id === r.designerId)?.name, moment(c, r.updatedAt)],
        filters: [r.hiddenAt ? "hidden" : "shown"],
      };
    });
  },
  detail: async (c, id) => {
    const r = await c.store.getMarketRating(id);
    if (!r) return null;
    const [template, designer] = await Promise.all([c.store.getMarketTemplate(r.templateId), c.store.getTemplateDesigner(r.designerId)]);
    return {
      title: `${stars(r)} ${r.authorName || c.w("No name", "بدون اسم", "İsimsiz")}`,
      subtitle: moment(c, r.updatedAt),
      status: hiddenState(c, r),
      actions: [
        r.hiddenAt
          ? { id: "show", label: c.w("Show again", "إظهار من جديد", "Yeniden göster"), tone: "primary" }
          : { id: "hide", label: c.w("Hide", "إخفاء", "Gizle"), tone: "danger", fields: [field.text("reason", c.w("Why (team only)", "السبب (للفريق فقط)", "Nedeni (yalnızca ekip)"), { max: RATING_LIMITS.reason })] },
      ],
      sections: [
        { title: c.w("Comment", "التعليق", "Yorum"), text: r.comment },
        { title: c.w("Reply", "الرد", "Yanıt"), text: r.reply },
        {
          title: null,
          facts: [
            fact(c.w("Template", "القالب", "Şablon"), template ? templateText(template, c.lang).title : c.w("A template", "قالب", "Bir şablon")),
            { label: c.w("Designer", "المصمم", "Tasarımcı"), value: designer?.name ?? c.w("A designer", "مصمم", "Bir tasarımcı"), to: designer ? { collection: "market-designers", item: designer.id } : undefined },
            r.hiddenAt ? { label: c.w("Hidden", "أُخفي", "Gizlendi"), value: [moment(c, r.hiddenAt), r.hiddenReason].filter(Boolean).join(": "), tone: "warn" } : null,
          ],
        },
      ],
    };
  },
  acts: {
    hide: { action: back(hideRatingAction), data: given("rating", { hide: "on" }) },
    show: { action: back(hideRatingAction), data: given("rating") },
  },
};

/** 218 The designer of Yallapp's free templates: its photo (the logo until one is uploaded) and line, shown at once. */
export const marketHouse: AdminCollection = {
  id: "market-house",
  icon: "palette",
  group: "market",
  permission: "view",
  change: "market.review",
  listed: false,
  single: true,
  modern: true,
  label: (c) => c.w("Yallapp's own page", "صفحة Yallapp نفسها", "Yallapp'in kendi sayfası"),
  head: async (c) => {
    const own = await house(c);
    return [
      {
        title: null,
        text: c.w(
          "The designer of Yallapp's free templates. Its photo shows on the market's cards and on its page; without an uploaded photo, the Yallapp logo shows. What you save here shows at once, with no review.",
          "مصمم قوالب Yallapp المجانية. تظهر صورته على بطاقات السوق وفي صفحته، وبدون صورة مرفوعة يظهر شعار Yallapp. ما تحفظه هنا يظهر مباشرة بدون مراجعة.",
          "Yallapp'in ücretsiz şablonlarının tasarımcısı. Fotoğrafı pazardaki kartlarda ve sayfasında görünür; fotoğraf yüklenmezse Yallapp logosu görünür. Burada kaydettikleriniz incelemesiz, hemen görünür.",
        ),
        facts: own && !own.pageLockedAt ? [fact(c.w("See the page", "عرض الصفحة", "Sayfayı gör"), c.link(designerPath(own.slug)), "link")] : [],
      },
      ...(own?.pageLockedAt ? [{ title: null, tone: "warn" as const, text: c.w("The page is locked: unlock it in Designers to see it.", "الصفحة مقفلة: افتحها من المصممون لتراها.", "Sayfa kilitli: görmek için Tasarımcılar'dan kilidini açın.") }] : []),
    ];
  },
  form: async (c) => {
    const own = await house(c);
    if (!own) return null;
    return {
      fields: [
        field.pictures("photo", c.w("Photo", "الصورة", "Fotoğraf"), 1, { hint: c.w("PNG or JPEG, up to 2 MB. Without one, the page shows the Yallapp logo.", "PNG أو JPEG حتى 2 ميجابايت. بدون صورة يظهر شعار Yallapp.", "PNG veya JPEG, en fazla 2 MB. Yoksa sayfada Yallapp logosu görünür.") }),
        field.long("bio", c.w("A line about Yallapp", "نبذة عن Yallapp", "Yallapp hakkında bir satır"), { max: DESIGNER_LIMITS.bio, hint: c.w("One language: it shows as written on the page in English, Arabic and Turkish.", "بلغة واحدة: تظهر كما كُتبت في الصفحة بالإنجليزية والعربية والتركية.", "Tek dil: sayfada İngilizce, Arapça ve Türkçe olarak yazıldığı gibi görünür.") }),
      ],
      values: { bio: own.bio ?? "" },
      pictures: { photo: own.photoAssetId ? [{ id: own.photoAssetId, url: c.asset(own.photoAssetId) }] : [] },
    };
  },
  save: {
    action: saves(saveHouseDesignerAction),
    data: async (c, sent, _id, form) => {
      const photo = sent.pictures.photo;
      if (photo?.added[0]) form.set("photo", photo.added[0]);
      // Taken away: the logo shows again, as its box on the page does.
      else if (!photo?.kept.length && (await findHouseDesigner(c.store))?.photoAssetId) form.set("useLogo", "on");
    },
  },
};
