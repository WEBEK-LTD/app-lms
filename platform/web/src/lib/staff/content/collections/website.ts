import { resetSiteContentAction, saveSiteContentAction } from "@/app/actions/admin-content";
import { LANG_INFO, LANGS, type Lang, type PrefixedLang } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import { getContact } from "../../../contact";
import { mergeLegalChanges, sentences, type LegalChange } from "../../../content/legal-diff";
import { BASE_FIELD, isLegalKey, legalDefault, legalHash, legalUpdateFor, type LegalUpdate } from "../../../content/legal-updates";
import { escapeHtml, fillValues, markdownToHtml } from "../../../content/markdown";
import { CONTENT_PAGES, contentPage, contentWith, type ContentGroup, type ContentPage } from "../../../content/site";
import { langContentKey, translatedDefaults } from "../../../content/site-lang";
import type { SiteContentRecord } from "../../../data/types";
import { dayTime, field, joined } from "../../../owner/content/build";
import type { Field, Form, Section } from "../../../owner/content/types";
import { editablePage } from "../../../site-editor/pages";
import { button, choices, status, word, type Words } from "../build";
import type { AdminArea, AdminCollection, AdminContent, Says } from "../types";
import { LANG_WORDS } from "./content-editing";
import { FIELD_WORDS, legalDay, PAGE_WORDS } from "./website-words";

/**
 * 326 Admin › Website content: the texts of the website's pages, each in
 * English, Arabic and Turkish, with the changes made to the default of a
 * legal page since it was saved.
 */

const GROUPS: Record<ContentGroup, readonly [string, string, string]> = { "Home page": ["Home page", "الصفحة الرئيسية", "Ana sayfa"], Pages: ["Pages", "الصفحات", "Sayfalar"], Guides: ["Guides", "الأدلة", "Rehberler"], "Legal pages": ["Legal pages", "الصفحات القانونية", "Yasal sayfalar"] };
const GROUP_WORDS: Words = GROUPS;

/** A page's name: the guides have theirs in the website's own translation. */
function titleOf(c: AdminContent, page: ContentPage): string {
  if (c.lang !== "ar" && c.lang !== "tr") return page.title;
  const own = PAGE_WORDS[page.key]?.[c.lang === "ar" ? 0 : 1];
  return own ?? (page.group === "Guides" ? translatedDefaults(page, c.lang).title : undefined) ?? page.title;
}
const words = (c: AdminContent, english: string) => c.w(english, FIELD_WORDS[english]?.[0] ?? english, FIELD_WORDS[english]?.[1] ?? english);

const keyOf = (page: ContentPage, lang: Lang) => (lang === "en" ? page.key : langContentKey(page.key, lang));
const pathOf = (page: ContentPage, lang: Lang) => localePath(lang, page.path);
const updateOf = (page: ContentPage, lang: Lang, saved: SiteContentRecord | null | undefined) => legalUpdateFor(page.key, lang, saved);

// ---- The pages ----

export const websiteContent: AdminCollection = {
  id: "website-content",
  icon: "web",
  group: "content",
  permission: "view",
  change: "settings.edit",
  modern: true,
  label: (c) => c.w("Website content", "محتوى الموقع", "Web sitesi içeriği"),
  head: async (c) => [
    {
      title: null,
      tone: "info",
      text: c.w(
        "The texts of yallapp.com.tr. A saved change shows on the website at once; pages you haven't changed show the default text. Each page has an English, an Arabic and a Turkish version: open a page and pick the language.",
        "نصوص موقع yallapp.com.tr. يظهر أي تعديل تحفظه على الموقع فورًا، والصفحات التي لم تعدّلها تعرض النص الأصلي. لكل صفحة نسخة إنجليزية وعربية وتركية: افتح الصفحة واختر اللغة.",
        "yallapp.com.tr'nin metinleri. Kaydedilen değişiklik web sitesinde hemen görünür; değiştirmediğiniz sayfalar varsayılan metni gösterir. Her sayfanın İngilizce, Arapça ve Türkçe sürümü vardır: sayfayı açıp dili seçin.",
      ),
    },
  ],
  filters: (c) => [
    ...choices(c, GROUP_WORDS),
    { value: "edited", label: c.w("Edited", "معدّلة", "Düzenlenenler") },
    { value: "updated", label: c.w("Default updated", "تغيّر نصها الأصلي", "Varsayılanı güncellenen") },
  ],
  waits: async (c) => {
    const saved = new Map((await c.store.listSiteContent()).map((r) => [r.key, r]));
    return CONTENT_PAGES.filter((p) => LANGS.some((lang) => updateOf(p, lang, saved.get(keyOf(p, lang))))).length;
  },
  list: async (c) => {
    const saved = new Map((await c.store.listSiteContent()).map((r) => [r.key, r]));
    const rows = CONTENT_PAGES.map((page) => {
      const edited = LANGS.filter((lang) => saved.has(keyOf(page, lang)));
      const updated = LANGS.filter((lang) => updateOf(page, lang, saved.get(keyOf(page, lang))));
      const english = saved.get(page.key);
      const names = (langs: readonly Lang[]) => langs.map((l) => word(c, LANG_WORDS, l)).join(", ");
      return {
        id: page.key,
        title: titleOf(c, page),
        subtitle: page.path,
        waiting: updated.length > 0,
        status: updated.length
          ? status(c.w(`Default updated (${names(updated)})`, `تغيّر النص الأصلي (${names(updated)})`, `Varsayılan güncellendi (${names(updated)})`), "warn")
          : edited.length
            ? status(c.w(`Edited (${names(edited)})`, `معدّلة (${names(edited)})`, `Düzenlendi (${names(edited)})`), "info")
            : status(c.w("Default", "النص الأصلي", "Varsayılan")),
        meta: [word(c, GROUP_WORDS, page.group), english ? joined(c, [dayTime(c, english.updatedAt), english.updatedBy]) : null],
        filters: [page.group, ...(edited.length ? ["edited"] : []), ...(updated.length ? ["updated"] : [])],
        words: [page.title, page.key],
      };
    });
    // Those whose default changed since they were saved come first.
    return [...rows.filter((r) => r.waiting), ...rows.filter((r) => !r.waiting)];
  },
  detail: async (c, id) => {
    const page = contentPage(id);
    if (!page) return null;
    const editor = editablePage(page.key);
    const [saved, sitePage] = await Promise.all([Promise.all(LANGS.map((lang) => c.store.getSiteContent(keyOf(page, lang)))), editor ? c.store.getSitePage(editor.key) : null]);
    return {
      title: titleOf(c, page),
      subtitle: joined(c, [word(c, GROUP_WORDS, page.group), page.path]),
      link: c.link(pathOf(page, c.lang in LANG_INFO ? (c.lang as Lang) : "en")),
      sections: [
        ...(sitePage?.published && editor
          ? [
              {
                title: null,
                tone: "info" as const,
                text: c.w(
                  `This page is published from the Site editor (version ${sitePage.version}). These texts still show in its sections wherever a text there is left empty; to change the page's sections, their order or their look, use the Site editor.`,
                  `هذه الصفحة منشورة من محرر الموقع (النسخة ${sitePage.version}). تظهر هذه النصوص في أقسامها حيث يُترك النص هناك فارغًا. لتغيير أقسام الصفحة أو ترتيبها أو شكلها استخدم محرر الموقع.`,
                  `Bu sayfa Site düzenleyiciden yayınlandı (sürüm ${sitePage.version}). Oradaki bir metin boş bırakıldığında bölümlerinde yine bu metinler görünür; sayfanın bölümlerini, sıralarını veya görünümlerini değiştirmek için Site düzenleyiciyi kullanın.`,
                ),
                facts: [{ label: c.w("Site editor", "محرر الموقع", "Site düzenleyici"), value: titleOf(c, page), to: { collection: "site-editor", item: editor.key } }],
              },
            ]
          : []),
        {
          title: c.w("Languages", "اللغات", "Diller"),
          lines: LANGS.map((lang, i) => {
            const edit = saved[i];
            const update = updateOf(page, lang, edit);
            return {
              title: `${word(c, LANG_WORDS, lang)} · ${LANG_INFO[lang].nativeName}`,
              detail: edit ? c.w(`Edited ${dayTime(c, edit.updatedAt)} by ${edit.updatedBy}`, `عُدّلت ${dayTime(c, edit.updatedAt)} بواسطة ${edit.updatedBy}`, `${dayTime(c, edit.updatedAt)} tarihinde ${edit.updatedBy} düzenledi`) : lang === "en" ? c.w("Showing the default text", "تعرض النص الأصلي", "Varsayılan metni gösteriyor") : c.w("Showing the built-in translation", "تعرض الترجمة الأصلية", "Yerleşik çeviriyi gösteriyor"),
              status: update ? status(c.w("Default updated", "تغيّر النص الأصلي", "Varsayılan güncellendi"), "warn") : edit ? status(c.w("Edited", "معدّلة", "Düzenlendi"), "info") : null,
              to: { collection: "website-texts", parent: page.key, item: lang },
            };
          }),
        },
      ],
    };
  },
};

// ---- A page's texts in one language ----

/** An entry is a language ("ar"), or "ar+new": its form with the default's new text already in it, saved only when the person saves. */
interface Opened {
  page: ContentPage;
  lang: Lang;
  saved: SiteContentRecord | null;
  english: Record<string, string>;
  values: Record<string, string>;
  update: LegalUpdate | null;
  added: { placed: number; unplaced: string[] } | null;
  /** The version of the default a save is based on (legal pages). */
  base: string | null;
}

async function opened(c: AdminContent, id: string | null): Promise<Opened | null> {
  const page = contentPage(c.parent ?? "");
  const [lang, more] = (id ?? "").split("+");
  if (!page || !LANGS.includes(lang as Lang)) return null;
  const l = lang as Lang;
  const [english, own] = await Promise.all([c.store.getSiteContent(page.key), l === "en" ? null : c.store.getSiteContent(keyOf(page, l))]);
  const saved = l === "en" ? english : own;
  const englishTexts = contentWith(page, english?.fields);
  const update = updateOf(page, l, saved);
  const values = l === "en" ? englishTexts : { ...translatedDefaults(page, l as PrefixedLang), ...(saved?.fields ?? {}) };
  let base = isLegalKey(page.key) ? (update ? (saved?.fields[BASE_FIELD] ?? "") : legalHash(legalDefault(page.key, l))) : null;
  let added: Opened["added"] = null;
  if (more === "new" && update) {
    const merged = mergeLegalChanges(values.body ?? "", update.changes);
    added = { placed: merged.placed, unplaced: merged.unplaced };
    Object.assign(values, { body: merged.text, updated: update.updated });
    base = update.hash;
  }
  return { page, lang: l, saved, english: l === "en" ? {} : englishTexts, values, update, added, base };
}

async function contactValues(): Promise<Record<string, string>> {
  const { email, lines } = await getContact();
  return {
    contact_email: email,
    contact_whatsapp: lines.international.display,
    contact_whatsapp_url: lines.international.url,
    contact_whatsapp_egypt: lines.egypt.display,
    contact_whatsapp_egypt_url: lines.egypt.url,
    contact_whatsapp_turkiye: lines.turkiye.display,
    contact_whatsapp_turkiye_url: lines.turkiye.url,
  };
}

const paper = (lang: Lang, inside: string) =>
  `<!doctype html><html lang="${lang}" dir="${LANG_INFO[lang].dir}"><head><meta name="viewport" content="width=device-width"></head><body style="margin:0;padding:18px;background:#fff;color:#24223a;font:16px/1.65 sans-serif;overflow-wrap:anywhere">${inside}</body></html>`;

/** The texts as they read, each under its name; Markdown drawn. */
async function shownTexts(c: AdminContent, page: ContentPage, lang: Lang, values: Record<string, string>): Promise<Section[]> {
  const plain = page.fields.filter((f) => f.kind !== "markdown" && values[f.name]?.trim());
  const fill = await contactValues();
  return [
    { title: c.w("Texts", "النصوص", "Metinler"), facts: plain.map((f) => ({ label: words(c, f.label), value: values[f.name]! })) },
    ...page.fields.filter((f) => f.kind === "markdown" && values[f.name]?.trim()).map((f) => ({ title: words(c, f.label), html: paper(lang, markdownToHtml(fillValues(values[f.name]!, fill), c.link(""))) })),
  ];
}

// The default's changes, as the website's "Review the changes" shows them.
const ADDED = "background:#dcf3e4;border-radius:4px;text-decoration:none";
const REMOVED = "background:#fde5e1;border-radius:4px";
function changeHtml(c: AdminContent, lang: Lang, change: LegalChange & { pending: boolean }): string {
  const where = change.section ? change.section.replace(/^#+\s*/, "") : c.w("Before the first section", "قبل القسم الأول", "İlk bölümden önce");
  const what = change.type === "added" ? c.w("New paragraph", "فقرة جديدة", "Yeni paragraf") : change.type === "changed" ? c.w("Changed paragraph", "فقرة معدّلة", "Değişen paragraf") : c.w("Removed paragraph", "فقرة محذوفة", "Kaldırılan paragraf");
  const state = change.type === "removed" ? "" : change.pending ? c.w("Not in your version", "ليست في نسختك", "Sizin sürümünüzde yok") : c.w("Already in your version", "موجودة في نسختك", "Sizin sürümünüzde var");
  const ins = (text: string) => `<ins style="${ADDED}">${escapeHtml(text)}</ins>`;
  const del = (text: string) => `<del style="${REMOVED}">${escapeHtml(text)}</del>`;
  const body =
    change.type === "added"
      ? ins(change.text)
      : change.type === "removed"
        ? del(change.text)
        : [...sentences(change.to).map((s) => (change.added.some((a) => a.text === s) ? ins(s) : escapeHtml(s))), ...change.removed.map(del)].join(" ");
  return `<section style="border:1px solid #e7e2d8;border-radius:12px;padding:12px;margin:0 0 12px"><div dir="${c.lang === "ar" ? "rtl" : "ltr"}" style="font-size:13px;color:#5b5873"><b>${escapeHtml(where)}</b><br>${escapeHtml([what, state].filter(Boolean).join(" · "))}</div><p dir="${LANG_INFO[lang].dir}" style="margin:8px 0 0">${body}</p></section>`;
}

function updateSections(c: AdminContent, o: Opened): Section[] {
  const u = o.update;
  if (!u) return [];
  const date = (text: string) => legalDay(c, text);
  const pending = u.changes.filter((x) => x.pending).length;
  const changes: Section = { title: c.w("What the default added or changed", "ما أُضيف أو تغيّر في النص الأصلي", "Varsayılanın ekledikleri veya değiştirdikleri"), html: paper(o.lang, u.changes.map((x) => changeHtml(c, o.lang, x)).join("")) };
  if (o.added) {
    const { placed, unplaced } = o.added;
    return [
      unplaced.length
        ? {
            title: null,
            tone: "warn",
            text: c.w(
              `${placed ? `${placed} of the changes are in the form, where the default has them. ` : ""}${unplaced.length} ${unplaced.length === 1 ? "part" : "parts"} of the new text couldn't be placed: between the two ==== lines, at the end of its section. Edit, move it to its place, delete the ==== lines, then save. Nothing is published until you save.`,
              `${placed ? `أُضيف ${placed} من التغييرات إلى النموذج في مكانها. ` : ""}تعذر وضع ${unplaced.length} من أجزاء النص الجديد في مكانها، وهي بين سطري ==== في نهاية قسمها. اضغط تعديل وانقلها إلى مكانها واحذف سطري ==== ثم احفظ. لا يُنشر شيء قبل الحفظ.`,
              `${placed ? `Değişikliklerin ${placed} tanesi formda, varsayılandaki yerinde. ` : ""}Yeni metnin ${unplaced.length} bölümü yerleştirilemedi: bölümünün sonunda, iki ==== satırının arasında. Düzenleyin, yerine taşıyın, ==== satırlarını silin ve kaydedin. Kaydetmeden hiçbir şey yayınlanmaz.`,
            ),
          }
        : {
            title: null,
            tone: "info",
            text: c.w(
              `The new text is in the form, where the default has it, and the last updated date is ${u.updated}. Edit to check it, then save. Nothing is published until you save.`,
              `النص الجديد موجود في النموذج في مكانه، وتاريخ آخر تحديث هو ${u.updated}. اضغط تعديل لمراجعته ثم احفظ. لا يُنشر شيء قبل الحفظ.`,
              `Yeni metin formda, varsayılandaki yerinde; son güncelleme tarihi ${u.updated}. Kontrol etmek için düzenleyin, sonra kaydedin. Kaydetmeden hiçbir şey yayınlanmaz.`,
            ),
          },
      changes,
    ];
  }
  return [
    {
      title: null,
      tone: "warn",
      text: c.w(
        `Yallapp's default text for this page was updated on ${u.updatedOn}. Your saved version doesn't have the changes. ${pending === 1 ? "1 paragraph of the default is" : `${pending} paragraphs of the default are`} new or changed${u.baseUpdated ? ` since the version of ${u.baseUpdated} your text started from` : ""}. Review them, add them to your text, then save.`,
        `تغيّر نص Yallapp الأصلي لهذه الصفحة في ${date(u.updatedOn)}، ونسختك المحفوظة لا تحتوي على هذه التغييرات. عدد الفقرات الجديدة أو المعدّلة: ${pending}${u.baseUpdated ? ` منذ نسخة ${u.baseUpdated} التي بدأ منها نصك` : ""}. راجعها وأضفها إلى نصك ثم احفظ.`,
        `Yallapp'ın bu sayfa için varsayılan metni ${date(u.updatedOn)} tarihinde güncellendi. Kayıtlı sürümünüzde bu değişiklikler yok. Varsayılanın ${pending} paragrafı${u.baseUpdated ? `, metninizin başladığı ${u.baseUpdated} sürümünden beri` : ""} yeni veya değişmiş. İnceleyin, metninize ekleyin ve kaydedin.`,
      ),
      facts: [{ label: c.w("Add the new text", "إضافة النص الجديد", "Yeni metni ekle"), value: c.w("Opens your text with it, to check and save", "يفتح نصك ومعه الجديد لتراجعه وتحفظه", "Kontrol edip kaydetmeniz için metninizi onunla açar"), to: { collection: "website-texts", parent: o.page.key, item: `${o.lang}+new` } }],
    },
    changes,
  ];
}

export const websiteTexts: AdminCollection = {
  id: "website-texts",
  icon: "translate",
  group: "content",
  permission: "view",
  change: "settings.edit",
  parent: "website-content",
  listed: false,
  modern: true,
  label: (c) => c.w("Texts", "النصوص", "Metinler"),
  list: async (c) => (contentPage(c.parent ?? "") ? LANGS.map((lang) => ({ id: lang, title: word(c, LANG_WORDS, lang), subtitle: LANG_INFO[lang].nativeName })) : []),
  detail: async (c, id) => {
    const o = await opened(c, id);
    if (!o) return null;
    const shown = o.lang === "en" ? o.values : { ...o.english, ...Object.fromEntries(Object.entries(o.values).filter(([, v]) => v.trim())) };
    return {
      title: titleOf(c, o.page),
      subtitle: `${word(c, LANG_WORDS, o.lang)} · ${LANG_INFO[o.lang].nativeName}`,
      link: c.link(pathOf(o.page, o.lang)),
      status: o.saved ? status(c.w("Edited", "معدّلة", "Düzenlendi"), "info") : status(c.w("Default", "النص الأصلي", "Varsayılan")),
      actions: o.saved && !o.added ? [button("reset", c.w("Back to the default text", "العودة إلى النص الأصلي", "Varsayılan metne dön"), { confirm: c.w("Your text leaves the website at once, and the default shows again.", "سيختفي نصك من الموقع فورًا ويظهر النص الأصلي من جديد.", "Metniniz web sitesinden hemen kalkar ve varsayılan yeniden görünür.") })] : [],
      sections: [
        {
          title: null,
          text: [
            o.saved
              ? c.w(`Edited ${dayTime(c, o.saved.updatedAt)} by ${o.saved.updatedBy}.`, `عُدّلت ${dayTime(c, o.saved.updatedAt)} بواسطة ${o.saved.updatedBy}.`, `${dayTime(c, o.saved.updatedAt)} tarihinde ${o.saved.updatedBy} düzenledi.`)
              : o.lang === "en"
                ? c.w("Showing the default text.", "تعرض النص الأصلي.", "Varsayılan metni gösteriyor.")
                : c.w("Showing the built-in translation.", "تعرض الترجمة الأصلية.", "Yerleşik çeviriyi gösteriyor."),
            c.w(`Saving publishes the change on ${pathOf(o.page, o.lang)} at once.`, `الحفظ ينشر التعديل فورًا على ${pathOf(o.page, o.lang)}.`, `Kaydetmek değişikliği ${pathOf(o.page, o.lang)} adresinde hemen yayınlar.`),
          ].join(" "),
        },
        ...updateSections(c, o),
        ...(await shownTexts(c, o.page, o.lang, shown)),
      ],
    };
  },
  tools: (c) => [button("preview", c.w("Preview", "معاينة", "Önizle"), { withForm: true })],
  form: async (c, id): Promise<Form | null> => {
    const o = await opened(c, id);
    if (!o) return null;
    const note = o.lang === "en" ? null : c.w("A field you leave empty shows the built-in translation, or the English text where there is none.", "الحقل الذي تتركه فارغًا يعرض الترجمة الأصلية، أو النص الإنجليزي إن لم توجد.", "Boş bıraktığınız alan yerleşik çeviriyi, yoksa İngilizce metni gösterir.");
    return {
      fields: [
        ...(note ? [field.info("note", note)] : []),
        ...o.page.fields.map((f): Field => {
          const english = o.lang === "en" ? "" : (o.english[f.name] ?? "");
          const hint = [f.hint ? words(c, f.hint) : null, english && f.kind !== "markdown" ? c.w(`In English: ${english}`, `بالإنجليزية: ${english}`, `İngilizcesi: ${english}`) : null].filter(Boolean).join("\n") || undefined;
          return (f.kind === "line" ? field.text : field.long)(f.name, words(c, f.label), { max: f.max, hint, required: o.lang === "en" });
        }),
      ],
      values: Object.fromEntries(o.page.fields.map((f) => [f.name, o.values[f.name] ?? ""])),
    };
  },
  save: {
    data: async (c, _sent, id, form) => {
      const o = await opened(c, id);
      form.set("key", c.parent ?? "");
      if (o && o.lang !== "en") form.set("lang", o.lang);
      if (o?.base !== null && o?.base !== undefined) form.set("base", o.base);
    },
    action: async (data) => {
      const state = await saveSiteContentAction({}, data);
      return state.ok ? { ok: true, message: "Saved. It shows on the website now." } : state;
    },
  },
  acts: {
    preview: {
      permission: "view",
      data: (c, _id, values, form) => form.set("texts", JSON.stringify({ ...values, parent: c.parent ?? "", lang: String(form.get("id") ?? "en").split("+")[0]! })),
      action: async (data) => ({ ok: true, values: { texts: String(data.get("texts")) } }),
      shows: async (c, state) => {
        const values = JSON.parse(state?.values?.texts ?? "{}") as Record<string, string>;
        const page = contentPage(values.parent ?? "");
        return page ? shownTexts(c, page, values.lang as Lang, values) : [];
      },
    },
    reset: {
      data: (c, id, _v, form) => {
        form.set("key", c.parent ?? "");
        if (id !== "en") form.set("lang", id);
      },
      action: resetSiteContentAction,
      shows: (c) => [{ title: null, tone: "good", text: c.w("Back to the default text. The website shows it now.", "عاد النص الأصلي، ويعرضه الموقع الآن.", "Varsayılan metne dönüldü. Web sitesi şimdi onu gösteriyor.") }],
    },
  },
};

const SAYS: readonly Says[] = [
  ["Saved. It shows on the website now.", "تم الحفظ، ويظهر على الموقع الآن.", "Kaydedildi. Artık web sitesinde görünüyor."],
  ["This page can't be edited.", "لا يمكن تعديل هذه الصفحة.", "Bu sayfa düzenlenemez."],
  ["Enter the {}.", "اكتب نص هذا الحقل.", "Bu alanı doldurun."],
  ["{{{}}} isn't a value this page can show.", "{{{}}} ليست قيمة يمكن لهذه الصفحة عرضها.", "{{{}}} bu sayfanın gösterebileceği bir değer değil."],
  ["Add at least one ## group with a ### question.", "أضف مجموعة واحدة على الأقل تبدأ بـ ## وفيها سؤال يبدأ بـ ###.", "En az bir ## grubu ve içinde bir ### sorusu ekleyin."],
  ["Move the new text between the ==== lines to its place, then delete the two ==== lines.", "انقل النص الجديد الموجود بين سطري ==== إلى مكانه ثم احذف السطرين.", "==== satırları arasındaki yeni metni yerine taşıyın, sonra iki ==== satırını silin."],
  ["Add at least one ## section.", "أضف قسمًا واحدًا على الأقل يبدأ بـ ##.", "En az bir ## bölümü ekleyin."],
];

export const websiteArea: AdminArea = {
  collections: [websiteContent, websiteTexts],
  says: SAYS,
  pages: { content: "website-content", "content/[key]": "website-content" },
};
