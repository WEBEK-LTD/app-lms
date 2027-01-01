import { decideReviewAction } from "@/app/actions/admin-market";
import { kindById } from "../../../app/kinds";
import { getBlobStore } from "../../../blobs";
import type { MarketTemplate, MarketTemplateVersion, TemplateDesigner } from "../../../data/types";
import { count, fact, field, joined, saves } from "../../../owner/content/build";
import type { Action, Row } from "../../../owner/content/types";
import { innerScreenName } from "../../../pages/inner-screens";
import { pageName } from "../../../studio-market/catalog";
import { formatUsd, offeredPlans } from "../../../studio-market/plans";
import { publishedCount, REVIEW_CHECKS, REVIEW_LIMITS, reviewQueue } from "../../../studio-market/review";
import { elementCount, versionDesign } from "../../../studio-market/snapshot";
import { templateText } from "../../../studio-market/templates";
import type { DesignFile } from "../../../studio/design-file";
import { choices, status, word, type Words } from "../build";
import type { AdminCollection, AdminContent } from "../types";
import { given, languageName, long, MARKET_PLANS, moment, noted } from "./market-kit";
import { coloursOf, screenPictures, screenTexts } from "./market-screen";

/** 326 Admin › Studio Market › Review queue: templates sent for their first publish, each screen of them, and the decision. */

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

const CHECKS: Words = {
  light_dark: ["Every screen opens in light and dark", "كل شاشة تعمل في الوضعين الفاتح والداكن", "Her ekran açık ve koyu modda açılıyor"],
  rtl: ["Arabic screens read right to left", "الشاشات العربية تُقرأ من اليمين إلى اليسار", "Arapça ekranlar sağdan sola okunuyor"],
  readable: ["Text is easy to read", "النص سهل القراءة", "Metin kolay okunuyor"],
  no_brands: ["No other brand's names, logos or photos", "لا توجد أسماء أو شعارات أو صور لعلامات تجارية أخرى", "Başka markaların adı, logosu veya fotoğrafı yok"],
  no_contacts: ["No contact details or outside links in the screens", "لا توجد بيانات تواصل أو روابط خارجية في الشاشات", "Ekranlarda iletişim bilgisi veya dış bağlantı yok"],
  matches: ["Screenshots and description match the template", "الصور والوصف مطابقان للقالب", "Ekran görüntüleri ve açıklama şablonla uyuşuyor"],
  kinds: ["Fits the app kinds chosen", "يناسب أنواع التطبيقات المختارة", "Seçilen uygulama türlerine uygun"],
  prices: ["Prices and the after-the-end choice make sense", "الأسعار وما يحدث بعد انتهاء الخطة منطقيان", "Fiyatlar ve süre bitince olacaklar mantıklı"],
};

/** "2 days", "5 hours": how long it has waited. */
function waited(c: AdminContent, since: Date | null): string {
  const ms = Math.max(0, c.now.getTime() - (since?.getTime() ?? c.now.getTime()));
  return ms >= DAY ? long(c, Math.floor(ms / DAY), "day") : long(c, Math.max(1, Math.floor(ms / HOUR)), "hour");
}

const again = (c: AdminContent, before: boolean) => (before ? status(c.w("Sent again", "أُرسل من جديد", "Yeniden gönderildi"), "warn") : status(c.w("New", "جديد", "Yeni")));
const kindNames = (c: AdminContent, template: MarketTemplate) => template.kinds.map((id) => c.k(kindById(id)?.name ?? id)).join(", ");
const picture = (c: AdminContent, url: string | undefined): string | null => (!url ? null : /^https?:\/\//.test(url) ? url : url.startsWith("/") ? c.link(url) : null);

interface Waiting {
  template: MarketTemplate;
  designer: TemplateDesigner | null;
  version: MarketTemplateVersion | null;
  file: DesignFile | null;
}

/** One of the queue, with its design; null once it was decided. */
async function waitingOne(c: AdminContent, id: string | null): Promise<Waiting | null> {
  const template = id ? await c.store.getMarketTemplate(id) : null;
  if (!template || template.status !== "in_review") return null;
  const [designer, versions] = await Promise.all([c.store.getTemplateDesigner(template.designerId), template.reviewVersionId ? c.store.listMarketTemplateVersions([template.reviewVersionId]) : []]);
  const version = versions[0] ?? null;
  return { template, designer, version, file: version ? await versionDesign(getBlobStore(), version) : null };
}

const languagesOf = (version: MarketTemplateVersion | null): string[] => {
  const own = (version?.languages ?? []).filter((l) => l === "en" || l === "ar" || l === "tr");
  return own.length ? own : ["en"];
};

const screenRow = (c: AdminContent, file: DesignFile, page: DesignFile["pages"][number], lang: string): Row => {
  const pictures = screenPictures(page.studio);
  return {
    id: page.slug,
    title: pageName(page, lang),
    subtitle: screenTexts(page, lang, file.languages.default).slice(1, 4).map((t) => t.text).join(" · ") || null,
    image: picture(c, pictures[0]),
    meta: [
      c.w(`${elementCount(page.studio.body)} elements`, `العناصر: ${elementCount(page.studio.body)}`, `Öğe: ${elementCount(page.studio.body)}`),
      pictures.length ? c.w(`${pictures.length} pictures`, `الصور: ${pictures.length}`, `Resim: ${pictures.length}`) : null,
    ],
  };
};

export const marketReview: AdminCollection = {
  id: "market",
  icon: "fact_check",
  group: "market",
  permission: "view",
  change: "market.review",
  modern: true,
  label: (c) => c.w("Review queue", "قوالب بانتظار المراجعة", "İnceleme sırası"),
  empty: (c) => c.w("Nothing waiting. Templates designers send for their first publish show here, oldest first.", "لا شيء بانتظار المراجعة. القوالب التي يرسلها المصممون للنشر أول مرة تظهر هنا، الأقدم أولًا.", "Bekleyen yok. Tasarımcıların ilk yayın için gönderdiği şablonlar burada görünür, en eski en üstte."),
  waits: async (c) => (await reviewQueue(c.store)).length,
  head: async (c) => {
    const [queue, published] = await Promise.all([reviewQueue(c.store), c.store.listMarketTemplates({ statuses: ["published"] })]);
    const week = published.filter((t) => t.publishedAt && c.now.getTime() - t.publishedAt.getTime() < 7 * DAY).length;
    return [
      {
        title: null,
        text: c.w(
          "Templates designers sent us for their first publish, oldest first. We answer within 2 working days; later updates go live without a review.",
          "قوالب أرسلها المصممون للنشر أول مرة، الأقدم أولًا. نرد خلال يومي عمل، والتحديثات التالية تُنشر بدون مراجعة.",
          "Tasarımcıların ilk yayın için gönderdiği şablonlar, en eski en üstte. 2 iş günü içinde yanıt veriyoruz; sonraki güncellemeler incelemesiz yayınlanır.",
        ),
        tiles: [
          { label: c.w("Waiting", "بانتظار المراجعة", "Bekleyen"), value: count(c, queue.length), detail: queue[0] ? c.w(`Oldest: ${waited(c, queue[0].submittedAt)}`, `أطول انتظار: ${waited(c, queue[0].submittedAt)}`, `En eski: ${waited(c, queue[0].submittedAt)}`) : null, tone: queue.length ? "warn" : "good" },
          { label: c.w("Approved this week", "قُبلت هذا الأسبوع", "Bu hafta onaylanan"), value: count(c, week), tone: "good" },
        ],
      },
      ...(c.may("market.review") ? [] : [{ title: null, tone: "info" as const, text: c.w("Your role can look at the queue but not decide.", "دورك يتيح لك الاطلاع على القوالب دون اتخاذ القرار.", "Rolünüz sırayı görebilir ama karar veremez.") }]),
    ];
  },
  list: async (c) => {
    const queue = await reviewQueue(c.store);
    const [designers, versions] = await Promise.all([c.store.listTemplateDesigners([...new Set(queue.map((t) => t.designerId))]), c.store.listMarketTemplateVersions(queue.map((t) => t.reviewVersionId).filter((v): v is string => Boolean(v)))]);
    return Promise.all(
      queue.map(async (t) => {
        const designer = designers.find((d) => d.id === t.designerId);
        const cover = versions.find((v) => v.id === t.reviewVersionId)?.cover;
        return {
          id: t.id,
          title: templateText(t, c.lang).title,
          subtitle: designer?.name,
          image: cover?.page ? picture(c, screenPictures(cover.page as DesignFile["pages"][number]["studio"])[0]) : null,
          status: again(c, (await c.store.listMarketTemplateReviews(t.id)).length > 0),
          meta: [t.kinds[0] ? c.k(kindById(t.kinds[0])?.name ?? "") : null, waited(c, t.submittedAt)],
          waiting: true,
          words: Object.values(t.texts).map((x) => x.title),
        };
      }),
    );
  },
  detail: async (c, id) => {
    const found = await waitingOne(c, id);
    if (!found) return null;
    const { template, designer, version, file } = found;
    const queue = await reviewQueue(c.store);
    const next = queue[queue.findIndex((t) => t.id === id) + 1];
    const text = templateText(template, c.lang);
    const before = (await c.store.listMarketTemplateReviews(id)).length > 0;
    const languages = languagesOf(version);
    const plans = offeredPlans(template);
    const fields = [
      field.many("check", c.w("Checklist", "قائمة التحقق", "Kontrol listesi"), choices(c, CHECKS, REVIEW_CHECKS)),
      field.long("notes", c.w("Notes to the designer", "ملاحظات للمصمم", "Tasarımcıya notlar"), { max: REVIEW_LIMITS.notes }),
      field.long("teamNote", c.w("Team-only note", "ملاحظة للفريق فقط", "Yalnızca ekip notu"), { max: REVIEW_LIMITS.teamNote }),
    ];
    const actions: Action[] = [
      { id: "approve", label: c.w("Approve and publish", "قبول ونشر", "Onayla ve yayınla"), tone: "primary", fields },
      { id: "changes", label: c.w("Request changes", "طلب تعديلات", "Değişiklik iste"), tone: "danger", fields: fields.map((f) => (f.name === "notes" ? { ...f, required: true } : f)) },
    ];
    return {
      title: text.title,
      subtitle: designer?.name,
      status: again(c, before),
      actions,
      sections: [
        ...(c.may("market.review") ? [] : [{ title: null, tone: "info" as const, text: c.w("Your role can look at the queue but not decide.", "دورك يتيح لك الاطلاع على القوالب دون اتخاذ القرار.", "Rolünüz sırayı görebilir ama karar veremez.") }]),
        {
          title: c.w("The template", "القالب", "Şablon"),
          facts: [
            { label: c.w("Designer", "المصمم", "Tasarımcı"), value: designer?.name ?? "", to: { collection: "market-designers", item: template.designerId } },
            { label: c.w("The designer's account", "حساب المصمم", "Tasarımcının hesabı"), value: c.w("Open", "فتح", "Aç"), to: { collection: "clients", item: template.clientId } },
            fact(c.w("Sent", "أُرسل", "Gönderildi"), moment(c, template.submittedAt)),
            fact(c.w("Designer's published templates", "قوالب المصمم المنشورة", "Tasarımcının yayınlanan şablonları"), designer ? count(c, await publishedCount(c.store, designer)) : null),
          ],
        },
        // What buyers read, in every language the designer wrote.
        ...(["en", "ar", "tr"] as const).flatMap((lang) => {
          const own = template.texts[lang];
          return own ? [{ title: languageName(c, lang), facts: [fact(c.w("Title", "العنوان", "Başlık"), own.title), fact(c.w("Short line", "السطر المختصر", "Kısa satır"), own.short)], text: own.description }] : [];
        }),
        { title: c.w("From the designer", "من المصمم", "Tasarımcıdan"), text: template.noteToTeam },
        {
          title: c.w("Screens", "الشاشات", "Ekranlar"),
          tone: file ? undefined : "bad",
          text: file ? null : c.w("The sent design can't be read.", "تعذّرت قراءة التصميم المرسل.", "Gönderilen tasarım okunamıyor."),
          lines: (file?.pages ?? []).map((p) => {
            const row = screenRow(c, file!, p, languages.includes(c.lang) ? c.lang : languages[0]!);
            return { title: row.title, detail: joined(c, [row.subtitle, ...(row.meta ?? [])]), image: row.image, to: { collection: "market-screens", parent: id, item: p.slug } };
          }),
        },
        {
          title: c.w("Plans and prices", "الخطط والأسعار", "Planlar ve fiyatlar"),
          facts: [
            ...(plans.length ? plans.map((p) => fact(word(c, MARKET_PLANS, p.period), formatUsd(p.cents))) : [fact(c.w("Plan", "الخطة", "Plan"), c.w("Free (never ends)", "مجاني (لا ينتهي)", "Ücretsiz (süresiz)"))]),
            fact(c.w("Tags", "الوسوم", "Etiketler"), template.tags.length ? template.tags.join(", ") : "—"),
          ],
        },
        {
          title: c.w("The page", "الصفحة", "Sayfa"),
          facts: [
            fact(c.w("After the plan ends", "بعد انتهاء الخطة", "Plan bitince"), template.afterEnd === "keep" ? c.w("Design stays, no updates", "يبقى التصميم بدون تحديثات", "Tasarım kalır, güncelleme gelmez") : c.w("App goes back to its design", "يعود التطبيق إلى تصميمه السابق", "Uygulama kendi tasarımına döner")),
            fact(c.w("App kinds", "أنواع التطبيقات", "Uygulama türleri"), kindNames(c, template)),
            fact(c.w("Languages", "اللغات", "Diller"), (version?.languages ?? []).map((l) => languageName(c, l)).join(", ")),
            { label: c.w("Rights to photos & fonts", "حقوق الصور والخطوط", "Fotoğraf ve yazı tipi hakları"), value: template.rightsConfirmedAt ? c.w("Confirmed by designer", "أكدها المصمم", "Tasarımcı onayladı") : c.w("Not confirmed", "غير مؤكدة", "Onaylanmadı"), tone: template.rightsConfirmedAt ? "good" : "warn" },
          ],
        },
      ],
      children: [
        ...(file ? [{ collection: "market-screens", label: c.w("Look through the screens", "تصفح الشاشات", "Ekranlara göz at"), count: file.pages.length }] : []),
        ...(next ? [{ collection: "market", label: c.w("Skip to the next", "انتقل إلى التالي", "Sonrakine geç"), detail: templateText(next, c.lang).title, to: { collection: "market", item: next.id } }] : []),
      ],
    };
  },
  acts: {
    approve: { action: noted(saves(decideReviewAction), () => "Approved and published. The designer was emailed."), data: given("id", { decision: "approve" }) },
    changes: { action: noted(saves(decideReviewAction), () => "Changes requested. The designer was emailed with your notes."), data: given("id", { decision: "changes" }) },
  },
};

/** Each screen of a template in review, in its languages, by day and by night: its words, pictures, colours and where its buttons go. */
export const marketScreens: AdminCollection = {
  id: "market-screens",
  icon: "smartphone",
  group: "market",
  permission: "view",
  parent: "market",
  modern: true,
  label: (c) => c.w("Screens", "الشاشات", "Ekranlar"),
  empty: (c) => c.w("The sent design can't be read.", "تعذّرت قراءة التصميم المرسل.", "Gönderilen tasarım okunamıyor."),
  picks: async (c) => {
    const languages = languagesOf((await waitingOne(c, c.parent))?.version ?? null);
    return [
      ...(languages.length > 1 ? [{ name: "lang", label: c.w("Language", "اللغة", "Dil"), options: languages.map((l) => ({ value: l, label: languageName(c, l) })), value: languages.includes(c.lang) ? c.lang : languages[0]! }] : []),
      {
        name: "look",
        label: c.w("Light or dark", "فاتح أو داكن", "Açık veya koyu"),
        options: [
          { value: "light", label: c.w("Light", "فاتح", "Açık") },
          { value: "dark", label: c.w("Dark", "داكن", "Koyu") },
        ],
        value: "light",
      },
    ];
  },
  list: async (c) => {
    const found = await waitingOne(c, c.parent);
    const lang = c.picked.lang ?? languagesOf(found?.version ?? null)[0]!;
    return (found?.file?.pages ?? []).map((p) => screenRow(c, found!.file!, p, lang));
  },
  detail: async (c, slug) => {
    const found = await waitingOne(c, c.parent);
    const page = found?.file?.pages.find((p) => p.slug === slug);
    if (!found || !page) return null;
    const lang = c.picked.lang ?? languagesOf(found.version)[0]!;
    const dark = c.picked.look === "dark";
    const texts = screenTexts(page, lang, found.file!.languages.default);
    const own = page.studio.screen ? (innerScreenName(page.studio.screen, c.lang as "en" | "ar" | "tr") ?? page.studio.screen) : null;
    const colours = coloursOf(page.studio, dark);
    const pages = new Map(found.file!.pages.map((p) => [p.slug, pageName(p, lang)]));
    return {
      title: pageName(page, lang),
      subtitle: templateText(found.template, c.lang).title,
      images: screenPictures(page.studio).map((url) => picture(c, url)),
      sections: [
        {
          title: c.w("The screen", "الشاشة", "Ekran"),
          facts: [
            fact(c.w("Background", "الخلفية", "Arka plan"), colours.background ?? c.w("The app's own", "خلفية التطبيق", "Uygulamanınki")),
            fact(c.w("Over the app's screen", "فوق شاشة التطبيق", "Uygulama ekranının üzerinde"), own),
            fact(c.w("Tabs at the foot", "التبويبات أسفل الشاشة", "Alttaki sekmeler"), page.studio.show_tabs === false ? c.w("Hidden", "مخفية", "Gizli") : c.w("Shown", "ظاهرة", "Görünür")),
            fact(c.w("Elements", "العناصر", "Öğeler"), count(c, elementCount(page.studio.body))),
          ],
        },
        {
          title: c.w("Words on it, from top to bottom", "النصوص من أعلى إلى أسفل", "Üstten alta metinler"),
          text: texts.length ? null : c.w("No words of its own.", "لا توجد نصوص خاصة بها.", "Kendine ait metni yok."),
          lines: texts.map((t) => ({
            title: t.text,
            detail: joined(c, [
              t.missing ? c.w(`Not translated into ${languageName(c, lang)}`, `غير مترجم إلى ${languageName(c, lang)}`, `${languageName(c, lang)} çevirisi yok`) : null,
              t.opens ? c.w(`Opens: ${pages.get(t.opens) ?? t.opens}`, `يفتح: ${pages.get(t.opens) ?? t.opens}`, `Açtığı yer: ${pages.get(t.opens) ?? t.opens}`) : null,
            ]),
            status: t.missing ? status(c.w("No translation", "بدون ترجمة", "Çeviri yok"), "warn") : null,
          })),
        },
        {
          title: dark ? c.w("Colours in the dark", "الألوان في الوضع الداكن", "Koyu moddaki renkler") : c.w("Colours in the light", "الألوان في الوضع الفاتح", "Açık moddaki renkler"),
          table: {
            columns: [{ label: c.w("Element", "العنصر", "Öğe") }, { label: c.w("Colour", "اللون", "Renk") }, { label: c.w("Background", "الخلفية", "Arka plan") }],
            rows: colours.elements.map((e) => ({ cells: [e.text, e.colour, e.background] })),
          },
        },
      ],
    };
  },
};
