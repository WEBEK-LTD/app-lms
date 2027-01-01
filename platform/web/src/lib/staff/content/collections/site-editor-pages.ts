import { LANGS } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import { customPagePath, PAGE_LAYOUTS, slugify, type PageLayout } from "../../../site-editor/custom-pages";
import { META_FIELDS, ownText, PAGE_SLUG_MAX } from "../../../site-editor/document";
import { SITE_EDITOR_PAGES, SITE_PARTS } from "../../../site-editor/pages";
import { builtInFor, editorPage, listCustomPages, type EditorPage } from "../../../site-editor/registry";
import { isPageTemplate, type PageTemplate } from "../../../site-editor/templates";
import type { SiteDocument } from "../../../site-editor/types";
import { dayTime, fact, field, joined, section } from "../../../owner/content/build";
import type { Field, Form, Section } from "../../../owner/content/types";
import { asStaff } from "../run";
import type { StaffContext } from "../../api/http";
import { button, choices, type Words } from "../build";
import type { AdminCollection, AdminContent } from "../types";
import { canStep, carried, carry, changing, hashOf, hidden, pictureFields, pictureOf, pictureUrl, shownPicture, stepping, type Answer } from "./content-editing";
import { answered, builtInTexts, changeDoc, docKey, editorActions, hasDraft, isInCode, langLabel, lookPicks, nativeName, openPage, overField, pageName, pageStatus, pickedDevice, pickedLang, readDoc, wrongIn, type OpenPage } from "./site-editor-kit";
import { pageHtml, sectionHtml } from "./site-editor-preview";
import { sectionRow } from "./site-editor-sections";

/**
 * 326 Admin › Site editor: every page of the website with its draft, its
 * publishing and its versions, the header and footer, and the pages made
 * from scratch with their address and what search engines show.
 */

const TEMPLATES: Record<PageTemplate, { pages: readonly [string, string, string]; path: (id: string) => string }> = {
  solution: { pages: ["solution pages", "صفحات الحلول", "çözüm sayfaları"], path: (id) => `/solutions/${id}` },
  template: { pages: ["template pages", "صفحات القوالب", "şablon sayfaları"], path: (id) => `/templates/${id}` },
  story: { pages: ["story pages", "صفحات القصص", "hikâye sayfaları"], path: (id) => `/yallapp-studio/${id}` },
  doc: { pages: ["documentation articles", "مقالات مركز المساعدة", "doküman makaleleri"], path: (id) => `/docs/${id}` },
  occasion: { pages: ["occasion pages", "صفحات المناسبات", "özel gün sayfaları"], path: (id) => `/${id}` },
};
const GROUPS: Words = { page: ["The site's pages", "صفحات الموقع", "Sitenin sayfaları"], part: ["Header and footer", "رأس الصفحة وتذييلها", "Üst ve alt bölüm"], template: ["Page templates", "نماذج الصفحات", "Sayfa şablonları"], custom: ["Made in the editor", "صفحات من إنشائكم", "Düzenleyicide yapılanlar"] };
const LAYOUTS: Record<PageLayout, { name: readonly [string, string, string]; text: readonly [string, string, string] }> = {
  empty: { name: ["Empty", "فارغة", "Boş"], text: ["a blank page to add sections to", "صفحة فارغة تضيف إليها الأقسام", "bölüm ekleyeceğiniz boş bir sayfa"] },
  landing: { name: ["Landing", "صفحة تعريفية", "Tanıtım"], text: ["a hero, features, numbers, questions and the contact band", "قسم افتتاحي ومميزات وأرقام وأسئلة وشريط تواصل", "açılış, özellikler, sayılar, sorular ve iletişim bandı"] },
  campaign: { name: ["Campaign", "حملة", "Kampanya"], text: ["a hero for an offer, its points, a call to action and the contact band", "قسم افتتاحي لعرض ونقاطه ودعوة إلى إجراء وشريط تواصل", "bir teklif için açılış, maddeleri, harekete geçirme ve iletişim bandı"] },
  text: { name: ["Simple text", "نص بسيط", "Basit metin"], text: ["a title and paragraphs, for news or a short story", "عنوان وفقرات لخبر أو قصة قصيرة", "haber veya kısa bir hikâye için başlık ve paragraflar"] },
};
const DOMAIN = "yallapp.com.tr";

const kindOf = (page: Pick<EditorPage, "key" | "kind">) => (isPageTemplate(page.key) ? "template" : page.kind);
/** Its public address in a language; none for a page drawn for many addresses. */
function publicPath(o: OpenPage, lang: (typeof LANGS)[number]): string | null {
  if (o.page.kind === "custom") return o.record?.published?.meta ? customPagePath(o.record.published.meta.slug, lang) : null;
  return o.page.path.includes("[") || isPageTemplate(o.page.key) ? null : localePath(lang, o.page.path);
}
const keyOf = (data: FormData) => String(data.get("id") ?? "");

/** An action that needs the document it starts from, kept to undo when it changes the draft. */
async function onPage(who: StaffContext, key: string, run: (o: OpenPage, rev: number) => Promise<Answer>): Promise<Answer> {
  const o = await openPage(who.deps.store, key);
  if (!o) return { ok: false, error: "This page isn't there any more. It may have been deleted." };
  return changing(who, docKey(key), readDoc(who, key), () => run(o, o.record?.rev ?? 0));
}

function notes(c: AdminContent, o: OpenPage): Section[] {
  const { page, record: r } = o;
  const template = isPageTemplate(page.key) ? c.w(...TEMPLATES[page.key].pages) : null;
  return [
    ...(page.kind === "part" ? [{ title: null, tone: "info" as const, text: c.w("The same on every page of the site: it's edited once, here.", "هو نفسه في كل صفحات الموقع، ويُعدّل مرة واحدة من هنا.", "Sitenin her sayfasında aynıdır: bir kez, burada düzenlenir.") }] : []),
    ...(template
      ? [{ title: null, tone: "info" as const, text: c.w(`One template for all the ${template}: its sections, their order, look and shared texts. Each one's own words, pictures and prices stay in its data.`, `نموذج واحد لكل ${template}: أقسامها وترتيبها وشكلها ونصوصها المشتركة. نصوص كل صفحة وصورها وأسعارها تبقى في بياناتها.`, `Tüm ${template} için tek şablon: bölümleri, sıraları, görünümleri ve ortak metinleri. Her birinin kendi sözleri, görselleri ve fiyatları verilerinde kalır.`) }]
      : []),
    {
      title: c.w("Where it is", "حالة الصفحة", "Durumu"),
      facts: [
        r?.draft && r.draftAt && hasDraft(r) ? fact(c.w("Draft saved", "حُفظت المسودة", "Taslak kaydedildi"), joined(c, [dayTime(c, r.draftAt), r.draftBy])) : null,
        r?.publishedAt ? fact(c.w("Published", "آخر نشر", "Yayınlandı"), joined(c, [dayTime(c, r.publishedAt), r.publishedBy])) : null,
        r?.version ? fact(c.w("Version on the site", "النسخة على الموقع", "Sitedeki sürüm"), r.published ? String(r.version) : page.kind === "custom" ? c.w("Off the site", "خارج الموقع", "Sitede değil") : c.w("As it is in code", "كما هي في الكود", "Koddaki hâliyle")) : null,
        fact(c.w("Address", "العنوان", "Adres"), o.doc.meta ? LANGS.map((l) => customPagePath(o.doc.meta!.slug, l)).join("  ") : page.kind === "part" ? null : page.path),
        ...(o.doc.meta ? LANGS.map((l) => fact(c.w(`Title, ${langLabel(c, l)}`, `العنوان بـ${langLabel(c, l)}`, `Başlık, ${langLabel(c, l)}`), ownText(o.doc.meta!.text, l, "title"))) : []),
        ...(o.doc.meta ? LANGS.map((l) => fact(c.w(`Description, ${langLabel(c, l)}`, `الوصف بـ${langLabel(c, l)}`, `Açıklama, ${langLabel(c, l)}`), ownText(o.doc.meta!.text, l, "description"))) : []),
      ],
      images: o.doc.meta ? [pictureUrl(c, o.doc.meta.image)] : [],
    },
  ];
}

export const siteEditor: AdminCollection = {
  id: "site-editor",
  icon: "edit_square",
  group: "content",
  permission: "view",
  change: "site.edit",
  modern: true,
  label: (c) => c.w("Site editor", "محرر الموقع", "Site düzenleyici"),
  addLabel: (c) => c.w("New page", "صفحة جديدة", "Yeni sayfa"),
  head: async (c) => [
    {
      title: null,
      tone: "info",
      text: c.w(
        "The public website's pages. Changes are kept in each page's draft, in English, Arabic and Turkish; visitors see them once you publish, and every version is kept.",
        "صفحات الموقع العام. تُحفظ التعديلات في مسودة كل صفحة بالإنجليزية والعربية والتركية، ويراها الزوار بعد النشر، وتُحفظ كل النسخ السابقة.",
        "Herkese açık web sitesinin sayfaları. Değişiklikler her sayfanın taslağında İngilizce, Arapça ve Türkçe olarak tutulur; ziyaretçiler yayınladığınızda görür ve her sürüm saklanır.",
      ),
    },
  ],
  filters: (c) => [...choices(c, GROUPS), { value: "draft", label: c.w("With a draft", "لها مسودة", "Taslağı olanlar") }],
  list: async (c) => {
    const [records, custom] = await Promise.all([c.store.listSitePages(), listCustomPages(c.store)]);
    const byKey = new Map(records.map((r) => [r.key, r]));
    const rows = [
      ...SITE_EDITOR_PAGES.filter((p) => p.editable).map((p) => ({ key: p.key, label: p.label, kind: "page" as const, path: p.path })),
      ...SITE_PARTS.map((p) => ({ key: p.key as string, label: p.label as string, kind: "part" as const, path: c.w("Every page", "كل الصفحات", "Her sayfa") })),
      ...custom.map((p) => ({ key: p.key, label: p.title, kind: "custom" as const, path: `/${p.slug}` })),
    ];
    return rows.map((p) => {
      const r = byKey.get(p.key);
      return {
        id: p.key,
        title: pageName(c, p),
        subtitle: isPageTemplate(p.key) ? c.w(...TEMPLATES[p.key].pages) : p.path,
        status: pageStatus(c, r, p.kind),
        meta: [hasDraft(r) ? joined(c, [dayTime(c, r!.draftAt), r!.draftBy]) : r?.publishedAt ? joined(c, [dayTime(c, r.publishedAt), r.publishedBy]) : null],
        filters: [kindOf(p), ...(hasDraft(r) ? ["draft"] : [])],
        words: [p.label, p.key],
      };
    });
  },
  picks: lookPicks,
  detail: async (c, id) => {
    const o = await openPage(c.store, id);
    if (!o) return null;
    const { page, doc, record } = o;
    const [lang, device] = [pickedLang(c), pickedDevice(c)];
    const [words, steps] = await Promise.all([builtInTexts(page.key, [lang]), canStep(c.staff, docKey(page.key), doc)]);
    const name = pageName(c, page);
    const langs = LANGS.map((l) => langLabel(c, l)).join(c.lang === "ar" ? "، " : ", ");
    const live = Boolean(record?.published);
    const custom = page.kind === "custom";
    const path = publicPath(o, lang);
    const publishText = isPageTemplate(page.key)
      ? c.w(`Every one of the ${TEMPLATES[page.key].pages[0]} gets it in ${langs}. The version before stays in Versions.`, `ستتغير كل ${TEMPLATES[page.key].pages[1]} باللغات: ${langs}. تبقى النسخة السابقة في صفحة النسخ.`, `Tüm ${TEMPLATES[page.key].pages[2]} bunu ${langs} dillerinde alır. Önceki sürüm Sürümler'de kalır.`)
      : page.kind === "part"
        ? c.w(`It goes live on every page of the site in ${langs}. The version before stays in Versions.`, `سيظهر في كل صفحات الموقع باللغات: ${langs}. تبقى النسخة السابقة في صفحة النسخ.`, `Sitenin her sayfasında ${langs} dillerinde yayına girer. Önceki sürüm Sürümler'de kalır.`)
        : c.w(`${name} goes live${doc.meta ? ` at /${doc.meta.slug}` : ""} in ${langs}. The version before stays in Versions.`, `ستُنشر صفحة «${name}»${doc.meta ? ` على ‎/${doc.meta.slug}` : ""} باللغات: ${langs}. تبقى النسخة السابقة في صفحة النسخ.`, `${name}${doc.meta ? ` /${doc.meta.slug} adresinde` : ""} ${langs} dillerinde yayına girer. Önceki sürüm Sürümler'de kalır.`);
    return {
      title: name,
      subtitle: isPageTemplate(page.key) ? c.w(...TEMPLATES[page.key].pages) : null,
      status: pageStatus(c, record, page.kind),
      link: path ? c.link(path) : null,
      canEdit: custom,
      canDelete: custom,
      deleteText: c.w(
        `${name} is deleted${live ? " and leaves the site at once (its address answers “page not found”)" : ""}. Its address is free for another page. Its published versions are kept for the record, but the page can't be opened here again.`,
        `ستُحذف صفحة «${name}»${live ? " وتختفي من الموقع فورًا (يظهر مكانها «الصفحة غير موجودة»)" : ""}، ويصبح عنوانها متاحًا لصفحة أخرى. تُحفظ نسخها المنشورة للسجل، لكن لا يمكن فتحها هنا من جديد.`,
        `${name} silinir${live ? " ve siteden hemen kalkar (adresi “sayfa bulunamadı” yanıtı verir)" : ""}. Adresi başka bir sayfa için boşalır. Yayınlanan sürümleri kayıt için saklanır ama sayfa burada yeniden açılamaz.`,
      ),
      actions: [
        button("publish", c.w("Publish", "نشر", "Yayınla"), { tone: "primary", confirm: publishText, fields: [field.text("note", c.w("What changed (for the team, optional)", "ما الذي تغيّر (للفريق، اختياري)", "Ne değişti (ekip için, isteğe bağlı)"), { max: 200 })] }),
        ...(steps.undo ? [button("undo", c.w("Undo", "تراجع", "Geri al"))] : []),
        ...(steps.redo ? [button("redo", c.w("Redo", "إعادة", "Yinele"))] : []),
        button("check", c.w("Check the draft", "فحص المسودة", "Taslağı kontrol et")),
        ...(custom && live
          ? [
              button("unpublish", c.w("Take it off the site", "إزالتها من الموقع", "Siteden kaldır"), {
                tone: "danger",
                confirm: c.w(
                  `${name} leaves the site at once, in every language: its address answers “page not found”, and it leaves the sitemap. What it has stays here as the draft, to publish again later.`,
                  `ستختفي صفحة «${name}» من الموقع فورًا بكل اللغات: يظهر مكانها «الصفحة غير موجودة» وتخرج من خريطة الموقع. يبقى محتواها هنا كمسودة لتنشرها لاحقًا.`,
                  `${name} siteden hemen, her dilde kalkar: adresi “sayfa bulunamadı” yanıtı verir ve site haritasından çıkar. İçeriği, sonra yeniden yayınlamak için burada taslak olarak kalır.`,
                ),
              }),
            ]
          : []),
      ],
      children: [
        { collection: "site-sections", label: c.w("Sections: order, edit, add", "الأقسام: الترتيب والتعديل والإضافة", "Bölümler: sırala, düzenle, ekle"), count: doc.sections.length },
        { collection: "site-versions", label: c.w("Versions", "النسخ السابقة", "Sürümler"), count: record?.version ?? 0 },
        ...(isPageTemplate(page.key) ? [{ collection: "site-template-pages", label: c.w("The pages it draws", "الصفحات التي يطبَّق عليها", "Çizdiği sayfalar") }] : []),
        ...(page.kind === "part" ? [] : SITE_PARTS.map((p) => ({ collection: "site-editor", label: pageName(c, p), detail: c.w("Shared by every page", "مشترك بين كل الصفحات", "Her sayfada ortak"), to: { collection: "site-editor", item: p.key } }))),
      ],
      sections: [
        ...notes(c, o),
        {
          title: c.w("On the page, top to bottom", "محتوى الصفحة من أعلى إلى أسفل", "Sayfada, yukarıdan aşağıya"),
          lines: doc.sections.map((s) => {
            const row = sectionRow(c, s, lang, words);
            return { title: row.title, detail: row.subtitle, status: row.status, to: { collection: "site-sections", parent: page.key, item: s.id } };
          }),
        },
        {
          title: c.w("The draft as it reads", "المسودة كما تُقرأ", "Okunduğu hâliyle taslak"),
          text: c.w("Words, pictures and colours in their order. What the site draws by itself (plans, screens, lists) shows on the page on the website.", "النصوص والصور والألوان بترتيبها. ما يرسمه الموقع بنفسه (الباقات والشاشات والقوائم) يظهر في الصفحة على الموقع.", "Sözler, görseller ve renkler sırasıyla. Sitenin kendi çizdikleri (planlar, ekranlar, listeler) web sitesindeki sayfada görünür."),
          html: pageHtml(lang, doc.sections.filter((s) => s.advanced.show[device]).map((s) => sectionHtml(c, s, lang, device, words[s.type])).join("")),
        },
      ],
    };
  },
  form: async (c, id): Promise<Form | null> => {
    if (!id) {
      return {
        fields: [
          field.text("title", c.w("Title (for search engines and the browser's tab)", "العنوان (لمحركات البحث وتبويب المتصفح)", "Başlık (arama motorları ve tarayıcı sekmesi için)"), { required: true, max: 70, hint: c.w("In English. It shows on the site once you publish it.", "بالإنجليزية. تظهر الصفحة على الموقع بعد نشرها.", "İngilizce. Yayınladığınızda sitede görünür.") }),
          field.text("slug", c.w("Address", "العنوان في الموقع", "Adres"), { max: PAGE_SLUG_MAX, hint: c.w(`After ${DOMAIN}/, like summer-offer; also at /ar/… and /tr/…. Empty: made from the title.`, `بعد ${DOMAIN}/ مثل summer-offer، وأيضًا على ‎/ar/…‎ و‎/tr/…‎. فارغ: يُؤخذ من العنوان.`, `${DOMAIN}/ sonrası, summer-offer gibi; /ar/… ve /tr/… altında da. Boş: başlıktan yapılır.`) }),
          field.select("layout", c.w("Start from", "ابدأ من", "Başlangıç"), PAGE_LAYOUTS.map((l) => ({ value: l.id, label: `${c.w(...LAYOUTS[l.id].name)}: ${c.w(...LAYOUTS[l.id].text)}` })), { required: true }),
        ],
        values: { title: "", slug: "", layout: "landing" },
      };
    }
    const o = await openPage(c.store, id);
    const meta = o?.doc.meta;
    if (!o || !meta) return null;
    const [title, description] = META_FIELDS;
    return {
      fields: [
        ...LANGS.flatMap((lang): Field[] =>
          section(`${langLabel(c, lang)} · ${nativeName(lang)}`, [
            field.text(`title.${lang}`, c.w("Title", "العنوان", "Başlık"), { max: title!.max, required: lang === "en", hint: lang === "en" ? c.w("What search engines and the browser's tab show.", "ما يظهر في محركات البحث وتبويب المتصفح.", "Arama motorlarının ve tarayıcı sekmesinin gösterdiği.") : c.w("Empty: the English one.", "فارغ: العنوان الإنجليزي.", "Boş: İngilizcesi.") }),
            field.long(`description.${lang}`, c.w("Description", "الوصف", "Açıklama"), { max: description!.max, hint: lang === "en" ? c.w("One or two sentences for search results.", "جملة أو جملتان لنتائج البحث.", "Arama sonuçları için bir iki cümle.") : c.w("Empty: the English one.", "فارغ: الوصف الإنجليزي.", "Boş: İngilizcesi.") }),
          ]),
        ),
        ...section(c.w("Address and share image", "العنوان وصورة المشاركة", "Adres ve paylaşım görseli"), [
          field.text("slug", c.w("Address", "العنوان في الموقع", "Adres"), {
            required: true,
            max: PAGE_SLUG_MAX,
            hint: [
              c.w(`After ${DOMAIN}/; also at /ar/… and /tr/….`, `بعد ${DOMAIN}/ وأيضًا على ‎/ar/…‎ و‎/tr/…‎.`, `${DOMAIN}/ sonrası; /ar/… ve /tr/… altında da.`),
              o.record?.published ? c.w("The page is on the site: a new address takes effect when you publish, and the old one then answers “page not found” (add a redirect in SEO).", "الصفحة على الموقع: يعمل العنوان الجديد بعد النشر، وعندها يعرض العنوان القديم «الصفحة غير موجودة» (أضف تحويلًا من صفحة SEO).", "Sayfa sitede: yeni adres yayınladığınızda geçerli olur ve eskisi “sayfa bulunamadı” yanıtı verir (SEO'da yönlendirme ekleyin).") : null,
            ]
              .filter(Boolean)
              .join(" "),
          }),
          ...pictureFields(c, "image", c.w("Share image", "صورة المشاركة", "Paylaşım görseli"), [".png", ".jpg", ".jpeg", ".webp"], c.w("For links shared on social media and in messages. PNG, JPEG or WebP, up to 5 MB.", "للروابط التي تُشارك في مواقع التواصل والرسائل. PNG أو JPEG أو WebP حتى 5 ميجابايت.", "Sosyal medyada ve mesajlarda paylaşılan bağlantılar için. PNG, JPEG veya WebP, en fazla 5 MB.")),
          overField(c),
        ]),
        hidden(c, "was"),
      ],
      values: {
        ...Object.fromEntries(LANGS.flatMap((lang) => [[`title.${lang}`, ownText(meta.text, lang, "title")], [`description.${lang}`, ownText(meta.text, lang, "description")]])),
        slug: meta.slug,
        "image.address": meta.image,
        was: hashOf(meta),
      },
      pictures: { image: shownPicture(c, meta.image) },
    };
  },
  save: {
    data: (_c, sent, _id, form) => carry(sent, form),
    action: async (data, who) => {
      const { values } = carried(data);
      if (!data.has("id")) {
        const { createSitePageAction } = await editorActions();
        const made = await createSitePageAction({ title: values.title, slug: values.slug, layout: values.layout });
        return made.ok ? { ok: true, message: "The page is made, as a draft. Publish it to put it on the site." } : made.field ? { errors: { [made.field]: answered(made, "").message! } } : answered(made, "");
      }
      return pageSettings(data, who);
    },
  },
  remove: {
    action: async (data, who) => {
      const key = keyOf(data);
      const { deleteSitePageAction } = await editorActions();
      return answered(await deleteSitePageAction({ page: key, rev: (await who.deps.store.getSitePage(key))?.rev ?? 0 }), "Deleted.");
    },
  },
  acts: {
    publish: {
      action: async (data, who) => {
        const { publishSitePageAction } = await editorActions();
        const note = String(data.get("note") ?? "");
        return answered(await onPage(who, keyOf(data), (o, rev) => publishSitePageAction({ page: o.page.key, doc: o.doc, rev, note, inCode: isInCode(o) })), "Published. Visitors see it now, in English, Arabic and Turkish.");
      },
    },
    check: {
      permission: "view",
      action: async (data, who) => {
        const o = await openPage(who.deps.store, keyOf(data));
        const { renderSiteCanvasAction } = await editorActions();
        const drawn = o ? await renderSiteCanvasAction({ page: o.page.key, doc: o.doc, lang: "en" }) : null;
        return answered(!drawn ? { ok: false, error: "This page isn't there any more. It may have been deleted." } : drawn.ok ? { ok: true } : drawn, "Nothing is wrong with the draft: it can be published.");
      },
    },
    unpublish: {
      action: async (data, who) => {
        const { unpublishSitePageAction } = await editorActions();
        return answered(await onPage(who, keyOf(data), (o, rev) => unpublishSitePageAction({ page: o.page.key, doc: o.doc, rev })), "It's off the site. What it had is kept as the draft.");
      },
    },
    undo: { action: (data, who) => step(who, keyOf(data), "undo") },
    redo: { action: (data, who) => step(who, keyOf(data), "redo") },
  },
};

const step = (who: StaffContext, key: string, way: "undo" | "redo") =>
  stepping(who, docKey(key), way, readDoc(who, key), async (doc) => {
    const { saveSiteDraftAction } = await editorActions();
    return saveSiteDraftAction({ page: key, doc, rev: (await who.deps.store.getSitePage(key))?.rev ?? 0, auto: false });
  });

/** A page made from scratch: its titles, descriptions, address and share image. */
async function pageSettings(data: FormData, who: StaffContext) {
  const key = keyOf(data);
  const { values: v } = carried(data);
  const meta = (await openPage(who.deps.store, key))?.doc.meta;
  if (!meta) return { message: "This page isn't there any more. It may have been deleted." };
  if (v.was && v.was !== hashOf(meta) && v.over !== "on") return { message: "Someone else changed this page's settings since you opened them, so your change wasn't saved. Open them again to see theirs, or turn on “Save over someone else's change” and save." };
  const errors: Record<string, string> = {};
  const text: typeof meta.text = {};
  for (const lang of LANGS) {
    const own: Record<string, string> = {};
    for (const f of META_FIELDS) {
      const value = v[`${f.name}.${lang}`] ?? "";
      const wrong = value.trim() ? wrongIn(f, value) : null;
      if (wrong) errors[`${f.name}.${lang}`] = wrong;
      if (value.trim()) own[f.name] = value;
    }
    if (Object.keys(own).length) text[lang] = own;
  }
  const picture = await pictureOf(data, "image", meta.image, async (file) => {
    const form = new FormData();
    form.set("image", file);
    return (await editorActions()).uploadSiteImageAction(form);
  });
  if (!picture.ok) errors.image = picture.error;
  if (Object.keys(errors).length) return { errors };
  const slug = slugify(v.slug ?? "");
  const answer = await changeDoc(who, key, (doc: SiteDocument) => ({ ...doc, meta: { slug, text, image: picture.ok ? picture.src : meta.image } }));
  return answered(answer, "Saved in the draft. The site changes when you publish.", [
    [/^The address|^\/|^Another page|^Choose the page's address/, "slug"],
    [/^The page needs a title/, "title.en"],
    [/^The share image/, "image.address"],
  ]);
}

// ---- Versions ----

export const siteVersions: AdminCollection = {
  id: "site-versions",
  icon: "restore_from_trash",
  group: "content",
  permission: "view",
  change: "site.edit",
  parent: "site-editor",
  listed: false,
  modern: true,
  label: (c) => c.w("Versions", "النسخ السابقة", "Sürümler"),
  empty: (c) => c.w("Not published yet.", "لم تُنشر بعد.", "Henüz yayınlanmadı."),
  head: async (c) => [{ title: null, tone: "info", text: c.w("Every publish is kept. Bring one back as the draft, look it over, then publish it.", "كل نسخة منشورة محفوظة. أعد إحداها كمسودة وراجعها ثم انشرها.", "Her yayın saklanır. Birini taslak olarak geri getirin, gözden geçirin, sonra yayınlayın.") }],
  list: async (c) => {
    const page = await editorPage(c.parent, c.store);
    if (!page) return [];
    const { listSiteVersionsAction } = await editorActions();
    const rows = await asStaff(c.staff, () => listSiteVersionsAction(page.key));
    return [
      ...rows.map((v) => ({
        id: String(v.version),
        title: c.w(`Version ${v.version}`, `النسخة ${v.version}`, `Sürüm ${v.version}`),
        subtitle: v.note || null,
        status: v.builtIn ? { label: page.kind === "custom" ? c.w("Off the site", "خارج الموقع", "Sitede değil") : c.w("As it is in code", "كما هي في الكود", "Koddaki hâliyle"), tone: "neutral" as const } : null,
        meta: [dayTime(c, v.at), v.by],
      })),
      ...(page.kind === "custom" ? [] : [{ id: "0", title: c.w("The page as it is in code", "الصفحة كما هي في الكود", "Koddaki hâliyle sayfa"), subtitle: c.w("What the site shows with nothing published", "ما يعرضه الموقع إذا لم يُنشر شيء", "Hiçbir şey yayınlanmamışken sitenin gösterdiği") }]),
    ];
  },
  picks: lookPicks,
  detail: async (c, id) => {
    const o = await openPage(c.store, c.parent);
    const n = Number(id);
    if (!o || !Number.isInteger(n)) return null;
    const version = n > 0 ? await c.store.getSitePageVersion(o.page.key, n) : null;
    if (n > 0 ? !version : o.page.kind === "custom") return null;
    const doc = version?.document ?? builtInFor(o.page.key);
    const [lang, device] = [pickedLang(c), pickedDevice(c)];
    const words = await builtInTexts(o.page.key, [lang]);
    return {
      title: n > 0 ? c.w(`Version ${n}`, `النسخة ${n}`, `Sürüm ${n}`) : c.w("The page as it is in code", "الصفحة كما هي في الكود", "Koddaki hâliyle sayfa"),
      subtitle: pageName(c, o.page),
      actions: doc ? [button("restore", c.w("Use as draft", "استخدامها كمسودة", "Taslak olarak kullan"), { tone: "primary", confirm: c.w("It becomes this page's draft, in place of the one there now. The site changes only when you publish.", "ستصبح مسودة هذه الصفحة بدل المسودة الحالية. لا يتغير الموقع إلا عند النشر.", "Şu anki taslağın yerine bu sayfanın taslağı olur. Site yalnızca yayınladığınızda değişir.") })] : [],
      sections: [
        ...(version ? [{ title: null, facts: [fact(c.w("Published", "نُشرت", "Yayınlandı"), dayTime(c, version.publishedAt)), fact(c.w("By", "بواسطة", "Yayınlayan"), version.publishedBy), fact(c.w("What changed", "ما الذي تغيّر", "Ne değişti"), version.note)] }] : []),
        ...(doc
          ? [
              { title: c.w("Its sections", "أقسامها", "Bölümleri"), lines: doc.sections.map((s) => { const row = sectionRow(c, s, lang, words); return { title: row.title, detail: row.subtitle, status: row.status }; }) },
              { title: c.w("As it reads", "كما تُقرأ", "Okunduğu hâliyle"), html: pageHtml(lang, doc.sections.filter((s) => s.advanced.show[device]).map((s) => sectionHtml(c, s, lang, device, words[s.type])).join("")) },
            ]
          : [{ title: null, text: c.w("The page was taken off the site: there's nothing in it to bring back.", "أُزيلت الصفحة من الموقع في هذه النسخة، ولا يوجد فيها ما يمكن استرجاعه.", "Sayfa siteden kaldırıldı: içinde geri getirilecek bir şey yok.") }]),
      ],
    };
  },
  acts: {
    restore: {
      action: async (data, who) => {
        const { restoreSiteVersionAction } = await editorActions();
        const version = Number(data.get("id"));
        return answered(await onPage(who, String(data.get("parent") ?? ""), (o, rev) => restoreSiteVersionAction({ page: o.page.key, version, rev })), "It's the draft now. Publish to put it on the site.");
      },
    },
  },
};

// ---- The pages a template draws ----

export const siteTemplatePages: AdminCollection = {
  id: "site-template-pages",
  icon: "web",
  group: "content",
  permission: "view",
  parent: "site-editor",
  listed: false,
  modern: true,
  label: (c) => c.w("The pages it draws", "الصفحات التي يطبَّق عليها", "Çizdiği sayfalar"),
  list: async (c) => {
    const key = c.parent ?? "";
    if (!isPageTemplate(key)) return [];
    const { templateItems } = await import("@/site/template-items");
    return (await templateItems(key)).map((item) => ({ id: item.id, title: item.label, subtitle: TEMPLATES[key].path(item.id) }));
  },
  detail: async (c, id) => {
    const key = c.parent ?? "";
    if (!isPageTemplate(key)) return null;
    const { templateItems } = await import("@/site/template-items");
    const item = (await templateItems(key)).find((x) => x.id === id);
    if (!item) return null;
    const path = TEMPLATES[key].path(item.id);
    return {
      title: item.label,
      subtitle: path,
      link: c.link(localePath(LANGS.includes(c.lang as (typeof LANGS)[number]) ? (c.lang as (typeof LANGS)[number]) : "en", path)),
      sections: [
        { title: c.w("On the website", "على الموقع", "Web sitesinde"), facts: LANGS.map((lang) => ({ label: langLabel(c, lang), value: c.link(localePath(lang, path)), kind: "link" as const })) },
        { title: null, text: c.w("It shows the template's published sections with its own words, pictures and prices.", "تعرض أقسام النموذج المنشورة بنصوصها وصورها وأسعارها الخاصة.", "Şablonun yayınlanmış bölümlerini kendi sözleri, görselleri ve fiyatlarıyla gösterir.") },
      ],
    };
  },
};

