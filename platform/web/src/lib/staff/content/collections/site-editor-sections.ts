import { LANGS, type Lang } from "@/i18n/config";
import { canAdd, duplicate, insertSection, removeSection, stepSection, updateItems, updateSection } from "../../../site-editor/edit";
import { MAX_SPACE, newSection, ownText, untranslated } from "../../../site-editor/document";
import { ALIGNS, BACKGROUNDS, DEVICES, LEVELS, MOTIONS, WIDTHS, type Align, type Background, type Device, type Level, type Motion, type PerDevice, type SectionItem, type SiteDocument, type SiteSection, type Width } from "../../../site-editor/types";
import { ITEM_ICONS, newSectionId, widgetInfo, widgetsFor, type WidgetField, type WidgetInfo } from "../../../site-editor/widgets";
import { fact, field, joined, section as group } from "../../../owner/content/build";
import type { Field, Form, FormValues, Option, Section } from "../../../owner/content/types";
import { button, choices, on, status, word, type Words } from "../build";
import type { AdminCollection, AdminContent } from "../types";
import { carried, carry, hashOf, hidden, pictureFields, pictureOf, said, shownPicture, wholeIn, type Answer, type Carried } from "./content-editing";
import { answered, builtInTexts, changeDoc, DEVICE_WORDS, editorActions, isSiteSection, langLabel, lookPicks, NOUNS, openPage, overField, pageName, pickedDevice, pickedLang, readText, say, sectionName, sectionText, wrongIn, type BuiltIn } from "./site-editor-kit";
import { pageHtml, sectionHtml } from "./site-editor-preview";

/**
 * 326 The sections of a page of the website: everything the editor's panel
 * changes of each (its texts in three languages, links, pictures, lists,
 * colours, spaces, where and when it shows), their order, copies and new
 * ones. Every change is in the page's draft, as on the website.
 */

const COLOURS: Record<Background, readonly [string, string, string]> = { default: ["The section's own", "لون القسم نفسه", "Bölümün kendi rengi"], white: ["White", "أبيض", "Beyaz"], ivory: ["Ivory", "عاجي", "Fildişi"], sand: ["Sand", "رملي", "Kum"], peach: ["Peach", "خوخي", "Şeftali"], midnight: ["Midnight", "كحلي داكن", "Gece mavisi"] };
const MOTION_WORDS: Record<Motion, readonly [string, string, string]> = { none: ["None", "بدون", "Yok"], rise: ["Rise", "صعود", "Yükselme"], fade: ["Fade", "ظهور تدريجي", "Belirme"], grow: ["Grow", "تكبير", "Büyüme"] };
const ALIGN_WORDS: Record<Align, readonly [string, string, string]> = { start: ["Start", "البداية", "Başlangıç"], center: ["Centre", "الوسط", "Orta"] };
const WIDTH_WORDS: Record<Width, readonly [string, string, string]> = { narrow: ["Narrow", "ضيق", "Dar"], normal: ["Normal", "عادي", "Normal"], full: ["Full", "كامل", "Tam"] };
const LEVEL_WORDS: Record<Level, readonly [string, string, string]> = { h1: ["H1, the page's main heading", "H1: العنوان الرئيسي للصفحة", "H1, sayfanın ana başlığı"], h2: ["H2", "H2: عنوان قسم", "H2"], h3: ["H3", "H3: عنوان فرعي", "H3"] };
const GROUPS: Words = { basic: ["Basic", "أساسي", "Temel"], own: ["This page's", "خاص بهذه الصفحة", "Bu sayfanın"], home: ["From the home page", "من الصفحة الرئيسية", "Ana sayfadan"], other: ["From other pages", "من صفحات أخرى", "Diğer sayfalardan"], section: ["Site sections", "أقسام الموقع", "Site bölümleri"], part: ["Parts", "الأجزاء", "Parçalar"] };
const ICONS: Words = {
  bolt: ["Lightning", "برق", "Şimşek"],
  star: ["Star", "نجمة", "Yıldız"],
  check: ["Check mark", "علامة صح", "Onay işareti"],
  language: ["Language", "لغة", "Dil"],
  smartphone: ["Phone", "هاتف", "Telefon"],
  storefront: ["Shop", "متجر", "Mağaza"],
  school: ["School", "تعليم", "Okul"],
  public: ["Globe", "كرة أرضية", "Dünya"],
  palette: ["Palette", "ألوان", "Palet"],
  forum: ["Chat", "محادثة", "Sohbet"],
  campaign: ["Megaphone", "مكبر صوت", "Megafon"],
  schedule: ["Clock", "ساعة", "Saat"],
  trending_up: ["Growth", "نمو", "Artış"],
  workspace_premium: ["Medal", "وسام", "Madalya"],
  lock: ["Lock", "قفل", "Kilit"],
  link: ["Link", "رابط", "Bağlantı"],
  grid_view: ["Grid", "شبكة", "Izgara"],
  tune: ["Settings sliders", "أدوات ضبط", "Ayar sürgüleri"],
  task_alt: ["Task done", "مهمة منجزة", "Tamamlanan görev"],
  dashboard_customize: ["Arrange a board", "تخصيص لوحة", "Pano düzenleme"],
  play_circle: ["Play", "تشغيل", "Oynat"],
  compare: ["Before and after", "قبل وبعد", "Önce ve sonra"],
  local_taxi: ["Taxi", "سيارة أجرة", "Taksi"],
  local_shipping: ["Delivery truck", "شاحنة توصيل", "Teslimat kamyonu"],
  local_florist: ["Flower", "زهرة", "Çiçek"],
  checkroom: ["Clothes", "ملابس", "Giyim"],
  spa: ["Beauty and spa", "تجميل وسبا", "Güzellik ve spa"],
  child_care: ["Baby care", "رعاية الأطفال", "Bebek bakımı"],
  toys: ["Toys", "ألعاب", "Oyuncaklar"],
  chair: ["Furniture", "أثاث", "Mobilya"],
  living: ["Living room", "غرفة معيشة", "Oturma odası"],
  devices: ["Devices", "أجهزة", "Cihazlar"],
  computer: ["Computer", "كمبيوتر", "Bilgisayar"],
  directions_car: ["Car", "سيارة", "Araba"],
  menu_book: ["Book", "كتاب", "Kitap"],
  help: ["Help", "مساعدة", "Yardım"],
  edit_note: ["Writing", "كتابة", "Yazı"],
  compare_arrows: ["Comparison arrows", "سهما مقارنة", "Karşılaştırma okları"],
  code: ["Code", "أكواد", "Kod"],
};
const PICTURES = [".png", ".jpg", ".jpeg", ".webp"];
const GONE: Answer = { ok: false, error: "This section isn't on the page any more." };

const groupOf = (w: WidgetInfo, page: string) => (w.group === "site" ? (w.pages?.[0] === page ? "own" : w.pages?.[0] === "home" ? "home" : "other") : w.group);
const spaced = (info: WidgetInfo): [name: string, key: "height" | "paddingTop" | "paddingBottom"][] => (info.styles.height ? [["height", "height"]] : [["top", "paddingTop"], ["bottom", "paddingBottom"]]);

/** The widgets a page can still take, by their group. */
function widgetOptions(c: AdminContent, key: string, doc: SiteDocument): Option[] {
  return widgetsFor(key).filter((w) => canAdd(doc, w.type)).map((w) => ({ value: w.type, label: `${say(c, w.name)} · ${word(c, GROUPS, groupOf(w, key))}` }));
}
const places = (c: AdminContent, doc: SiteDocument, lang: Lang, words: Record<string, BuiltIn>): Option[] => [
  { value: "end", label: c.w("At the end", "في النهاية", "Sonda") },
  { value: "start", label: c.w("At the top", "في البداية", "Başta") },
  ...doc.sections.map((s, i) => {
    const name = [`${i + 1}. ${sectionName(c, s.type)}`, sectionText(s, lang, words[s.type]).slice(0, 32)].filter(Boolean).join(" · ");
    return { value: s.id, label: c.w(`After ${name}`, `بعد ${name}`, `${name} sonrasına`) };
  }),
];

// ---- The form ----

const empty = (c: AdminContent, text: string | undefined) => (text ? c.w(`Empty: “${text}”`, `فارغ: «${text}»`, `Boş: “${text}”`) : null);
const hints = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join("\n") || undefined;
const pictureHint = (c: AdminContent) => c.w("PNG, JPEG or WebP, up to 5 MB.", "PNG أو JPEG أو WebP حتى 5 ميجابايت.", "PNG, JPEG veya WebP, en fazla 5 MB.");

function textField(c: AdminContent, name: string, f: WidgetField, label: string, more: string | null): Field {
  const hint = hints(f.hint ? say(c, f.hint) : null, more);
  if (f.kind === "choice") return field.select(name, label, (f.options ?? []).map(([value, english]) => ({ value, label: say(c, english) })), { hint });
  const make = f.kind === "text" ? field.long : f.kind === "line" ? field.text : field.url;
  return make(name, label, { max: f.max, hint });
}

function sectionFields(c: AdminContent, info: WidgetInfo, s: SiteSection, builtIn: BuiltIn | undefined): Field[] {
  const site = isSiteSection(info);
  const choicesOnly = info.fields.filter((f) => f.kind === "choice");
  const spoken = info.fields.filter((f) => f.kind !== "choice");
  const fields: Field[] = [
    ...(info.data ? [field.info("data", say(c, info.data))] : []),
    ...choicesOnly.map((f) => textField(c, `en.${f.name}`, f, say(c, f.label), null)),
    ...(info.styles.level ? [field.select("level", c.w("Level", "مستوى العنوان", "Düzey"), choices(c, LEVEL_WORDS, LEVELS))] : []),
  ];
  for (const lang of LANGS) {
    fields.push(
      ...group(
        c.w(`Texts in ${langLabel(c, lang)}`, `النصوص بـ${langLabel(c, lang)}`, `${langLabel(c, lang)} metinler`),
        spoken.flatMap((f): Field[] => {
          const own = s.content[lang]?.[f.name];
          // One picture for every language; another language's own only when it has one.
          if (f.kind === "image") return lang === "en" || own ? pictureFields(c, `${lang}.${f.name}`, say(c, f.label), PICTURES, pictureHint(c)) : [];
          const shown = site || builtIn ? builtIn?.[lang]?.[f.name] : lang === "en" ? undefined : ownText(s.content, "en", f.name);
          return [textField(c, `${lang}.${f.name}`, f, say(c, f.label), empty(c, shown))];
        }),
      ),
    );
  }
  if (info.items) {
    const noun = NOUNS[info.items.noun]!;
    const icons = [...new Set([...ITEM_ICONS, ...s.items.flatMap((i) => (i.icon ? [i.icon] : []))])];
    fields.push(
      ...group(c.w(...noun.all), [
        field.rows(
          "items",
          c.w(...noun.all),
          [
            ...(info.items.icons ? [field.select("icon", c.w("Icon", "الأيقونة", "Simge"), icons.map((i) => ({ value: i, label: ICONS[i] ? word(c, ICONS, i) : i.replace(/_/g, " ") })))] : []),
            ...info.items.fields.flatMap((f) =>
              f.kind === "choice" ? [textField(c, `en.${f.name}`, f, say(c, f.label), null)] : LANGS.map((lang) => textField(c, `${lang}.${f.name}`, f, `${say(c, f.label)} · ${langLabel(c, lang)}`, lang === "en" ? null : c.w("Empty: the English one.", "فارغ: النص الإنجليزي.", "Boş: İngilizcesi."))),
            ),
          ],
          info.items.max,
          { hint: c.w(`Up to ${info.items.max}.`, `الحد الأقصى ${info.items.max}.`, `En fazla ${info.items.max}.`) },
        ),
      ]),
    );
  }
  if (!info.plain) fields.push(...lookFields(c, info), ...advancedFields(c));
  return [...fields, ...group(c.w("If someone else changed it", "إذا عدّله شخص آخر", "Başkası değiştirdiyse"), [overField(c)]), hidden(c, "was")];
}

function lookFields(c: AdminContent, info: WidgetInfo): Field[] {
  const site = isSiteSection(info);
  const names: Record<string, string> = {
    height: c.w("Height", "الارتفاع", "Yükseklik"),
    top: site ? c.w("Extra space above", "مسافة إضافية من أعلى", "Üstte ek boşluk") : c.w("Space above", "المسافة من أعلى", "Üstteki boşluk"),
    bottom: site ? c.w("Extra space below", "مسافة إضافية من أسفل", "Altta ek boşluk") : c.w("Space below", "المسافة من أسفل", "Alttaki boşluk"),
  };
  return group(c.w("Style", "الشكل", "Stil"), [
    field.select("background", c.w("Background", "الخلفية", "Arka plan"), choices(c, COLOURS, BACKGROUNDS), { hint: c.w("Only the site's own colours, so every page stays on brand. Dark mode shows each in its dark shade.", "ألوان الموقع فقط حتى تبقى كل الصفحات متناسقة. في الوضع الداكن يظهر كل لون بدرجته الداكنة.", "Her sayfa markaya uygun kalsın diye yalnızca sitenin kendi renkleri. Koyu mod her birini koyu tonuyla gösterir.") }),
    ...spaced(info).flatMap(([name]) => DEVICES.map((d, i) => field.whole(`${name}.${d}`, `${names[name]} · ${word(c, DEVICE_WORDS, d)}`, { unit: "px", ...(i === 0 ? { hint: hints(c.w(`From 0 to ${MAX_SPACE}.`, `من 0 إلى ${MAX_SPACE}.`, `0 ile ${MAX_SPACE} arasında.`), site ? c.w("The section keeps its own space; this adds to it.", "للقسم مسافته الخاصة، وهذه تُضاف إليها.", "Bölüm kendi boşluğunu korur; bu ona eklenir.") : null) } : {}) }))),
    info.styles.align ? field.select("align", c.w("Alignment", "المحاذاة", "Hizalama"), choices(c, ALIGN_WORDS, ALIGNS)) : null,
    info.styles.width ? field.select("width", c.w("Width", "العرض", "Genişlik"), choices(c, WIDTH_WORDS, WIDTHS)) : null,
  ]);
}

const advancedFields = (c: AdminContent): Field[] =>
  group(c.w("Advanced", "إعدادات متقدمة", "Gelişmiş"), [
    ...DEVICES.map((d) => field.switch(`show.${d}`, c.w(`Show on: ${word(c, DEVICE_WORDS, d)}`, `يظهر على: ${word(c, DEVICE_WORDS, d)}`, `Göster: ${word(c, DEVICE_WORDS, d)}`))),
    field.select("motion", c.w("Motion when it comes into view", "الحركة عند ظهوره", "Görünürken hareket"), choices(c, MOTION_WORDS, MOTIONS), { hint: c.w("Never for visitors who ask their device for less motion.", "لا تظهر لمن طلب من جهازه تقليل الحركة.", "Cihazından daha az hareket isteyen ziyaretçilere asla gösterilmez.") }),
    field.text("anchor", c.w("Anchor (for links like /#offer)", "اسم القسم في الروابط (مثل /#offer)", "Bağlantı adı (/#offer gibi)"), { max: 40, hint: c.w("Small letters, digits, - and _ only, starting with a letter.", "حروف إنجليزية صغيرة وأرقام و- و_ فقط، ويبدأ بحرف.", "Yalnızca küçük harfler, rakamlar, - ve _; harfle başlar.") }),
    field.date("from", c.w("Show only from", "يظهر فقط من", "Yalnızca şu tarihten itibaren göster"), { hint: c.w("For offers: the section shows from the first day to the last, Istanbul time. The site shows the change within about five minutes of midnight.", "للعروض: يظهر القسم من أول يوم إلى آخر يوم بتوقيت إسطنبول، ويتغير الموقع خلال خمس دقائق تقريبًا بعد منتصف الليل.", "Teklifler için: bölüm ilk günden son güne kadar, İstanbul saatiyle görünür. Site değişikliği gece yarısından sonra yaklaşık beş dakika içinde gösterir.") }),
    field.date("to", c.w("Show only until", "يظهر فقط حتى", "Yalnızca şu tarihe kadar göster")),
    field.text("className", c.w("CSS class", "فئة CSS", "CSS sınıfı"), { max: 200, hint: c.w("Up to 5 names of the site's own classes, separated by spaces.", "حتى 5 أسماء من فئات الموقع، بينها مسافات.", "Sitenin kendi sınıflarından en fazla 5 ad, boşlukla ayrılmış.") }),
  ]);

function sectionValues(c: AdminContent, info: WidgetInfo, s: SiteSection): FormValues {
  const { style, advanced } = s;
  const pictures: NonNullable<FormValues["pictures"]> = {};
  const values: Record<string, string> = { was: hashOf(s) };
  for (const lang of LANGS) {
    for (const f of info.fields) {
      const own = s.content[lang]?.[f.name] ?? "";
      values[`${lang}.${f.name}`] = own;
      if (f.kind === "image") {
        pictures[`${lang}.${f.name}`] = shownPicture(c, own);
        values[`${lang}.${f.name}.address`] = own;
      }
    }
  }
  Object.assign(values, { level: style.level, background: style.background, align: style.align, width: style.width, motion: advanced.motion, anchor: advanced.anchor, from: advanced.from, to: advanced.to, className: advanced.className });
  for (const [name, key] of spaced(info)) for (const d of DEVICES) values[`${name}.${d}`] = String(style[key][d]);
  for (const d of DEVICES) values[`show.${d}`] = on(advanced.show[d]);
  return {
    values,
    pictures,
    rows: info.items ? { items: s.items.map((item) => ({ id: item.id, icon: item.icon ?? "", ...Object.fromEntries(LANGS.flatMap((lang) => info.items!.fields.map((f) => [`${lang}.${f.name}`, item.content[lang]?.[f.name] ?? ""]))) })) } : {},
  };
}

// ---- What it sends ----

const upload = async (file: File): Promise<{ ok: true; src: string } | { ok: false; error: string }> => {
  const form = new FormData();
  form.set("image", file);
  return (await editorActions()).uploadSiteImageAction(form);
};

/** Texts put in their language; an empty one is taken out, so the built-in or the English one shows. */
function put(content: SiteSection["content"], lang: Lang, name: string, value: string): void {
  const own = { ...content[lang] };
  if (value.trim()) own[name] = value;
  else delete own[name];
  if (Object.keys(own).length) content[lang] = own;
  else delete content[lang];
}

async function readSection(form: FormData, info: WidgetInfo, before: SiteSection, errors: Record<string, string>): Promise<SiteSection> {
  const { values: v, rows } = carried(form);
  const s: SiteSection = structuredClone(before);
  const text = (content: SiteSection["content"], from: Record<string, string>, f: WidgetField, lang: Lang, at: string) => {
    if (f.kind === "choice" && lang !== "en") return;
    const value = (from[`${lang}.${f.name}`] ?? "").replace(/\r\n?/g, "\n");
    const wrong = value.trim() ? wrongIn(f, value) : null;
    if (wrong) errors[`${at}${lang}.${f.name}`] = wrong;
    put(content, lang, f.name, value);
  };
  for (const lang of LANGS) {
    for (const f of info.fields) {
      const name = `${lang}.${f.name}`;
      if (f.kind !== "image") text(s.content, v, f, lang, "");
      else if (lang === "en" || before.content[lang]?.[f.name]) {
        const picture = await pictureOf(form, name, before.content[lang]?.[f.name] ?? "", upload);
        if (!picture.ok) errors[name] = picture.error;
        else {
          const wrong = picture.src ? wrongIn(f, picture.src) : null;
          if (wrong) errors[`${name}.address`] = wrong;
          put(s.content, lang, f.name, picture.src);
        }
      }
    }
  }
  if (info.items) {
    s.items = (rows.items ?? []).map((row, i): SectionItem => {
      const old = before.items.find((x) => x.id === row.id);
      const item: SectionItem = old ? structuredClone(old) : { id: newSectionId(), content: {} };
      if (info.items!.icons) item.icon = row.icon || item.icon || "star";
      for (const lang of LANGS) for (const f of info.items!.fields) text(item.content, row, f, lang, `items.${i}.`);
      return item;
    });
  }
  if (info.plain) return s;
  const one = <T extends string>(name: string, allowed: readonly T[], now: T): T => (allowed.includes(v[name] as T) ? (v[name] as T) : now);
  Object.assign(s.style, { background: one("background", BACKGROUNDS, s.style.background), align: one("align", ALIGNS, s.style.align), width: one("width", WIDTHS, s.style.width), level: one("level", LEVELS, s.style.level) });
  for (const [name, key] of spaced(info)) s.style[key] = Object.fromEntries(DEVICES.map((d) => [d, wholeIn(v, `${name}.${d}`, 0, MAX_SPACE, errors) ?? 0])) as PerDevice;
  s.advanced = {
    show: Object.fromEntries(DEVICES.map((d) => [d, v[`show.${d}`] === "on"])) as Record<Device, boolean>,
    motion: one("motion", MOTIONS, s.advanced.motion),
    anchor: (v.anchor ?? "").trim().toLowerCase(),
    from: v.from ?? "",
    to: v.to ?? "",
    className: (v.className ?? "").trim(),
  };
  return s;
}

const ABOUT: [RegExp, string][] = [
  [/^(The|Another section has the) anchor/, "anchor"],
  [/^Up to 5 class names/, "className"],
  [/^The first day/, "from"],
  [/^The last day/, "to"],
  [/^At most \d+ /, "items"],
];

/** A new one, where it was asked for. */
function added(doc: SiteDocument, values: Carried["values"]): SiteDocument | Answer {
  if (!canAdd(doc, values.type ?? "")) return { ok: false, error: "That section is already on the page." };
  const after = doc.sections.findIndex((s) => s.id === values.place);
  return insertSection(doc, newSection(values.type!), values.place === "start" ? 0 : after >= 0 ? after + 1 : doc.sections.length);
}

// ---- The collection ----

const shownOn = (c: AdminContent, s: SiteSection) => DEVICES.filter((d) => s.advanced.show[d]).map((d) => word(c, DEVICE_WORDS, d)).join(", ");
const days = (c: AdminContent, s: SiteSection) =>
  s.advanced.from || s.advanced.to ? c.w(`Only ${s.advanced.from || "…"} – ${s.advanced.to || "…"}`, `فقط من ${s.advanced.from || "…"} إلى ${s.advanced.to || "…"}`, `Yalnızca ${s.advanced.from || "…"} – ${s.advanced.to || "…"}`) : null;

export function sectionRow(c: AdminContent, s: SiteSection, lang: Lang, words: Record<string, BuiltIn>) {
  const visible = DEVICES.filter((d) => s.advanced.show[d]);
  return {
    title: sectionName(c, s.type),
    subtitle: sectionText(s, lang, words[s.type]) || null,
    status: !visible.length ? status(c.w("Hidden", "مخفي", "Gizli"), "warn") : visible.length < DEVICES.length ? status(c.w(`Only on: ${shownOn(c, s)}`, `على ${shownOn(c, s)} فقط`, `Yalnızca: ${shownOn(c, s)}`), "info") : null,
  };
}

export const siteSections: AdminCollection = {
  id: "site-sections",
  icon: "layers",
  group: "content",
  permission: "view",
  change: "site.edit",
  parent: "site-editor",
  listed: false,
  modern: true,
  label: (c) => c.w("Sections, top to bottom", "الأقسام من أعلى إلى أسفل", "Yukarıdan aşağıya bölümler"),
  addLabel: (c) => c.w("Add a section", "إضافة قسم", "Bölüm ekle"),
  empty: (c) => c.w("The page is empty. Add its first section.", "الصفحة فارغة. أضف القسم الأول.", "Sayfa boş. İlk bölümünü ekleyin."),
  list: async (c) => {
    const o = await openPage(c.store, c.parent);
    if (!o) return [];
    const lang = lookPicks(c)[0]!.value as Lang;
    const words = await builtInTexts(o.page.key, [lang]);
    return o.doc.sections.map((s) => ({ id: s.id, ...sectionRow(c, s, lang, words), meta: [days(c, s), s.advanced.anchor ? `#${s.advanced.anchor}` : null] }));
  },
  picks: lookPicks,
  detail: async (c, id) => {
    const o = await openPage(c.store, c.parent);
    const s = o?.doc.sections.find((x) => x.id === id);
    const info = s ? widgetInfo(s.type) : undefined;
    if (!o || !s || !info) return null;
    const lang = pickedLang(c);
    const builtIn = (await builtInTexts(o.page.key, [lang]))[s.type];
    const site = isSiteSection(info);
    const texts = info.fields.filter((f) => f.kind !== "image");
    const noun = info.items ? NOUNS[info.items.noun]! : null;
    const note = (english: string, arabic: string, turkish: string, tone: "info" | "warn" = "info"): Section => ({ title: null, tone, text: c.w(english, arabic, turkish) });
    const { style, advanced } = s;
    const px = (key: "height" | "paddingTop" | "paddingBottom") => DEVICES.map((d) => `${word(c, DEVICE_WORDS, d)} ${style[key][d]}px`).join(" · ");
    return {
      title: say(c, info.name),
      subtitle: pageName(c, o.page),
      status: sectionRow(c, s, lang, {}).status,
      deleteText: c.w("Delete this section from the draft? Undo on the page brings it back, and the site changes only when you publish.", "هل تريد حذف هذا القسم من المسودة؟ يمكنك استرجاعه بزر التراجع في الصفحة، ولا يتغير الموقع إلا عند النشر.", "Bu bölüm taslaktan silinsin mi? Sayfadaki Geri al onu geri getirir; site yalnızca yayınladığınızda değişir."),
      sections: [
        { title: c.w("How it reads", "كيف يُقرأ", "Nasıl okunur"), html: pageHtml(lang, sectionHtml(c, s, lang, pickedDevice(c), builtIn)) },
        ...(info.data ? [{ title: null, tone: "info" as const, text: say(c, info.data) }] : []),
        ...(untranslated(s, lang)
          ? [note(`Some texts aren't in ${langLabel(c, lang)} yet, so the page shows the English ones. Edit to translate them.`, `بعض النصوص غير مترجمة إلى ${langLabel(c, lang)} بعد، لذلك تعرض الصفحة النص الإنجليزي. اضغط تعديل لترجمتها.`, `Bazı metinler henüz ${langLabel(c, lang)} değil, bu yüzden sayfa İngilizcesini gösteriyor. Çevirmek için düzenleyin.`, "warn")]
          : []),
        ...(site && texts.length
          ? [
              info.fromContent || ["homeHero", "homeContact"].includes(s.type)
                ? note("An empty field shows the site's own text from Website content.", "الحقل الفارغ يعرض نص الموقع من صفحة محتوى الموقع.", "Boş bir alan, Web sitesi içeriği'ndeki metni gösterir.")
                : note("An empty field shows the site's own text.", "الحقل الفارغ يعرض نص الموقع الأصلي.", "Boş bir alan sitenin kendi metnini gösterir."),
            ]
          : []),
        { title: c.w("Texts", "النصوص", "Metinler"), facts: texts.map((f) => fact(say(c, f.label), f.kind === "choice" ? say(c, f.options?.find(([value]) => value === ownText(s.content, "en", f.name))?.[1] ?? "") : readText(s.content, lang, f, builtIn))) },
        ...(noun ? [{ title: c.w(...noun.all), lines: s.items.map((item) => ({ title: readText(item.content, lang, info.items!.fields.find((f) => f.kind === "line" || f.kind === "text")!) || "–", detail: joined(c, info.items!.fields.slice(1).map((f) => readText(item.content, lang, f))) })) }] : []),
        ...(info.plain
          ? []
          : [
              {
                title: c.w("Style", "الشكل", "Stil"),
                facts: [
                  fact(c.w("Background", "الخلفية", "Arka plan"), word(c, COLOURS, style.background)),
                  ...(info.styles.height ? [fact(c.w("Height", "الارتفاع", "Yükseklik"), px("height"))] : [fact(c.w("Space above", "المسافة من أعلى", "Üstteki boşluk"), px("paddingTop")), fact(c.w("Space below", "المسافة من أسفل", "Alttaki boşluk"), px("paddingBottom"))]),
                  info.styles.align ? fact(c.w("Alignment", "المحاذاة", "Hizalama"), word(c, ALIGN_WORDS, style.align)) : null,
                  info.styles.width ? fact(c.w("Width", "العرض", "Genişlik"), word(c, WIDTH_WORDS, style.width)) : null,
                  info.styles.level ? fact(c.w("Level", "مستوى العنوان", "Düzey"), style.level.toUpperCase()) : null,
                ],
              },
              {
                title: c.w("Advanced", "إعدادات متقدمة", "Gelişmiş"),
                facts: [
                  fact(c.w("Shows on", "يظهر على", "Göründüğü yerler"), shownOn(c, s) || c.w("Nowhere", "لا يظهر على أي جهاز", "Hiçbir yerde")),
                  fact(c.w("Motion", "الحركة", "Hareket"), word(c, MOTION_WORDS, advanced.motion)),
                  fact(c.w("Anchor", "اسم القسم في الروابط", "Bağlantı adı"), advanced.anchor ? `#${advanced.anchor}` : null),
                  fact(c.w("Days", "الأيام", "Günler"), days(c, s)),
                  fact(c.w("CSS class", "فئة CSS", "CSS sınıfı"), advanced.className),
                ],
              },
            ]),
      ],
      actions: [
        ...(info.single ? [] : [button("duplicate", c.w("Duplicate", "نسخ", "Kopyala"))]),
        ...DEVICES.map((d) => button(`show-${d}`, advanced.show[d] ? c.w(`Hide on: ${word(c, DEVICE_WORDS, d)}`, `إخفاء على ${word(c, DEVICE_WORDS, d)}`, `Gizle: ${word(c, DEVICE_WORDS, d)}`) : c.w(`Show on: ${word(c, DEVICE_WORDS, d)}`, `إظهار على ${word(c, DEVICE_WORDS, d)}`, `Göster: ${word(c, DEVICE_WORDS, d)}`))),
        ...(info.items && s.items.length && s.items.length < info.items.max
          ? [button("copy-item", c.w(`Duplicate a ${info.items.noun}`, `نسخ ${noun!.one[1]} من القائمة`, `Bir ${noun!.one[2]} kopyala`), { fields: [field.select("item", c.w("Which", "أي واحد", "Hangisi"), s.items.map((item, i) => ({ value: item.id, label: `${i + 1}. ${readText(item.content, lang, info.items!.fields.find((f) => f.kind === "line" || f.kind === "text")!)}` })), { required: true })], values: { item: s.items[0]!.id } })]
          : []),
      ],
    };
  },
  form: async (c, id): Promise<Form | null> => {
    const o = await openPage(c.store, c.parent);
    if (!o) return null;
    if (!id) {
      const lang = lookPicks(c)[0]!.value as Lang;
      const options = widgetOptions(c, o.page.key, o.doc);
      return {
        fields: [
          field.select("type", c.w("Section", "القسم", "Bölüm"), options, { required: true, hint: c.w("The page's own sections can be on it once: one that is there already isn't in this list.", "أقسام الصفحة الخاصة تظهر مرة واحدة فقط، لذلك لا يوجد في هذه القائمة ما هو موجود في الصفحة بالفعل.", "Sayfanın kendi bölümleri yalnızca bir kez bulunabilir: zaten orada olan bu listede yoktur.") }),
          field.select("place", c.w("Where", "المكان", "Nerede"), places(c, o.doc, lang, await builtInTexts(o.page.key, [lang])), { required: true }),
        ],
        values: { type: options[0]?.value ?? "", place: "end" },
      };
    }
    const s = o.doc.sections.find((x) => x.id === id);
    const info = s ? widgetInfo(s.type) : undefined;
    return s && info ? { fields: sectionFields(c, info, s, (await builtInTexts(o.page.key))[s.type]), ...sectionValues(c, info, s) } : null;
  },
  save: {
    data: (_c, sent, _id, form) => carry(sent, form),
    action: async (data, who) => {
      const key = String(data.get("parent") ?? "");
      const { values } = carried(data);
      if (!data.has("id")) return said(await changeDoc(who, key, (doc) => added(doc, values)), "Added. Open it to write its content.");
      const id = String(data.get("id"));
      const before = (await openPage(who.deps.store, key))?.doc.sections.find((s) => s.id === id);
      const info = before ? widgetInfo(before.type) : undefined;
      if (!before || !info) return said(GONE, "");
      if (values.was && values.was !== hashOf(before) && values.over !== "on") return { message: "Someone else changed this section since you opened it, so your change wasn't saved. Open it again to see theirs, or turn on “Save over someone else's change” at the end of the form and save." };
      const errors: Record<string, string> = {};
      const next = await readSection(data, info, before, errors);
      if (Object.keys(errors).length) return { errors };
      return answered(await changeDoc(who, key, (doc) => updateSection(doc, id, () => next)), "Saved in the draft. The site changes when you publish.", ABOUT);
    },
  },
  remove: { action: async (data, who) => answered(await changeDoc(who, String(data.get("parent")), (doc) => removeSection(doc, String(data.get("id")))), "Deleted.") },
  move: { action: async (data, who) => answered(await changeDoc(who, String(data.get("parent")), (doc) => stepSection(doc, String(data.get("id")), data.get("step") === "up" ? -1 : 1)), "Saved.") },
  acts: {
    duplicate: {
      action: async (data, who) => answered(await changeDoc(who, String(data.get("parent")), (doc) => duplicate(doc, String(data.get("id")))?.doc ?? { ok: false, error: "The page's own sections can be on it once. Use a basic one for more." }), "Duplicated."),
    },
    ...Object.fromEntries(
      DEVICES.map((d) => [
        `show-${d}`,
        {
          action: async (data: FormData, who: Parameters<typeof changeDoc>[0]) =>
            answered(await changeDoc(who, String(data.get("parent")), (doc) => updateSection(doc, String(data.get("id")), (s) => ({ ...s, advanced: { ...s.advanced, show: { ...s.advanced.show, [d]: !s.advanced.show[d] } } }))), "Saved in the draft. The site changes when you publish."),
        },
      ]),
    ),
    "copy-item": {
      action: async (data, who) =>
        answered(
          await changeDoc(who, String(data.get("parent")), (doc) => updateItems(doc, String(data.get("id")), (items) => items.flatMap((item) => (item.id === data.get("item") ? [item, { ...structuredClone(item), id: newSectionId() }] : [item])))),
          "Duplicated.",
        ),
    },
  },
};

