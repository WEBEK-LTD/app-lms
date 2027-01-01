import { saveMailTemplateAction } from "@/app/actions/admin-mail";
import { LANG_INFO } from "@/i18n/config";
import { BRAND_THEME, cloneBlock, emptyContent, isColor, MAIL_BLOCK_TYPES, newBlock } from "../../../mailing/blocks";
import { cleanContent } from "../../../mailing/campaigns";
import { previewMail } from "../../../mailing/preview";
import { htmlSizeKb, renderBlockForCanvas, renderContent, renderDoc } from "../../../mailing/render";
import { MAIL_LANGS, type MailBlock, type MailBlockType, type MailCampaign, type MailContent, type MailContents, type MailDoc, type MailFont, type MailLang, type MailTheme } from "../../../mailing/types";
import { count, fact, field, joined, section } from "../../../owner/content/build";
import type { Form, Option, Section } from "../../../owner/content/types";
import type { StaffContext } from "../../api/http";
import { button, choices, status } from "../build";
import type { AdminCollection, AdminContent } from "../types";
import { saveCampaign } from "./campaigns-audience";
import { blockFields, blockText, blockValues, readBlock } from "./campaigns-blocks";
import { blockName, BLOCKS, DIRECTIONS, FONTS, langName, mergeTagHelp, tagsHint } from "./campaigns-words";
import { openCampaign } from "./campaigns-list";
import { canStep, carried, carry, changing, pictureUrl, said, stepping, wholeIn, type Answer } from "./content-editing";

/**
 * 326 The email builder: an email in each of its languages, its look, and
 * its blocks one by one. The website drags blocks on the email itself; here
 * each block has its own page with what it says, how it looks and its
 * picture, and the list puts them in order.
 */

const GONE = { ok: false as const, error: "This campaign no longer exists." };
const UNREADABLE = { ok: false as const, error: "The email couldn't be read. Nothing was saved." };
// ---- Reading and saving ----

const docKey = (campaignId: string) => `mail ${campaignId}`;

/** One language of a campaign changed, and kept to undo. A design the website couldn't read is never saved (its save would drop that language). */
async function change(who: StaffContext, campaignId: string, edit: (contents: MailContents, campaign: MailCampaign) => MailContents | Answer): Promise<Answer> {
  const read = () => who.deps.store.getMailCampaign(campaignId);
  const campaign = await read();
  if (!campaign) return GONE;
  const next = edit(structuredClone(campaign.contents), campaign);
  if ("ok" in next) return next as Answer;
  const contents = next as MailContents;
  for (const lang of MAIL_LANGS) if (contents[lang] && !cleanContent(contents[lang], lang)) return UNREADABLE;
  return changing(who, docKey(campaignId), async () => (await read())?.contents, () => saveCampaign(campaign, { contents }));
}

/** Where a list of blocks is: an email ("<campaign>:<language>"), or a column of one ("…:<block>:<column>"). */
interface Place {
  campaign: string;
  lang: MailLang;
  block: string | null;
  column: number;
}
function placeOf(parent: string | null | undefined): Place | null {
  const [campaign, lang, block, column] = (parent ?? "").split(":");
  if (!campaign || !MAIL_LANGS.includes(lang as MailLang)) return null;
  return { campaign, lang: lang as MailLang, block: block || null, column: Number(column ?? 0) || 0 };
}
const docOf = (content: MailContent | undefined): MailDoc | null => content?.doc ?? null;
const themeOf = (doc: MailDoc): MailTheme => ({ ...BRAND_THEME, ...doc.theme });

function blocksIn(doc: MailDoc | null, at: Place): MailBlock[] | null {
  if (!doc) return null;
  return at.block ? (doc.blocks.find((b) => b.id === at.block)?.columns?.[at.column] ?? null) : doc.blocks;
}

/** A list of blocks changed in its email. */
const changeBlocks = (who: StaffContext, parent: string, edit: (blocks: MailBlock[]) => MailBlock[] | Answer): Promise<Answer> => {
  const at = placeOf(parent);
  if (!at) return Promise.resolve(GONE);
  return change(who, at.campaign, (contents) => {
    const doc = docOf(contents[at.lang]);
    const blocks = blocksIn(doc, at);
    if (!doc || !blocks) return { ok: false, error: "That block isn't there any more." };
    const next = edit(blocks);
    if (!Array.isArray(next)) return next;
    if (next.length > (at.block ? 20 : 200)) return { ok: false, error: "An email can have 200 blocks, a column 20." };
    if (at.block) doc.blocks = doc.blocks.map((b) => (b.id === at.block ? { ...b, columns: b.columns!.map((column, i) => (i === at.column ? next : column)) } : b));
    else doc.blocks = next;
    return contents;
  });
};

// ---- An email in one language ----

const COLOURS: { name: "background" | "body" | "text" | "muted" | "brand" | "accent"; words: readonly [string, string, string] }[] = [
  { name: "background", words: ["Around the email", "حول الرسالة", "E-postanın çevresi"] },
  { name: "body", words: ["The email", "خلفية الرسالة", "E-posta"] },
  { name: "text", words: ["Text", "النص", "Metin"] },
  { name: "muted", words: ["Quieter text", "النص الهادئ", "Daha sakin metin"] },
  { name: "brand", words: ["Buttons", "الأزرار", "Düğmeler"] },
  { name: "accent", words: ["Links and accents", "الروابط والتفاصيل", "Bağlantılar ve vurgular"] },
];

const legalNote = (c: AdminContent) =>
  c.w(
    "The unsubscribe line and the company that runs Yallapp, with its number and registered office, are added under every email.",
    "يُضاف أسفل كل رسالة رابط إلغاء الاشتراك واسم الشركة المالكة لـ Yallapp ورقمها وعنوانها المسجل.",
    "Her e-postanın altına abonelikten çıkma satırı ile Yallapp'ı işleten şirket, numarası ve kayıtlı adresi eklenir.",
  );

/** A computer's width, for an email drawn on the phone's own narrow screen. */
const wide = (html: string) => html.replace(/<meta name="viewport"[^>]*>/i, '<meta name="viewport" content="width=760" />');

export const mailDesign: AdminCollection = {
  id: "mail-design",
  icon: "palette",
  group: "content",
  permission: "view",
  change: "marketing.edit",
  parent: "email-campaigns",
  listed: false,
  modern: true,
  label: (c) => c.w("The email, in each language", "الرسالة بكل لغة", "Her dilde e-posta"),
  addLabel: (c) => c.w("Add a language", "إضافة لغة", "Dil ekle"),
  empty: (c) => c.w("No language yet.", "لا توجد لغة بعد.", "Henüz dil yok."),
  head: async (c) => [{ title: null, tone: "info", text: c.w("Each person gets their account's language, else the main one.", "تصل الرسالة إلى كل شخص بلغة حسابه، وإلا فباللغة الأساسية.", "Herkes hesabının dilini, yoksa ana dili alır.") }],
  list: async (c) => {
    const x = c.parent ? await c.store.getMailCampaign(c.parent) : null;
    return MAIL_LANGS.filter((l) => x?.contents[l]).map((l) => {
      const content = x!.contents[l]!;
      return {
        id: l,
        title: langName(c, l),
        subtitle: content.subject || c.w("No subject yet", "لا يوجد عنوان بعد", "Henüz konu yok"),
        ...(l === x!.defaultLang ? { status: status(c.w("Main", "الأساسية", "Ana"), "info") } : {}),
        meta: [content.mode === "html" ? c.w("HTML mode", "بكود HTML", "HTML modu") : c.w(`${count(c, content.doc?.blocks.length ?? 0)} blocks`, `${count(c, content.doc?.blocks.length ?? 0)} جزءًا`, `${count(c, content.doc?.blocks.length ?? 0)} blok`), c.w(...DIRECTIONS[content.dir]!)],
      };
    });
  },
  picks: (c) => [
    { name: "look", label: c.w("Preview", "المعاينة", "Önizleme"), value: "light", options: [{ value: "light", label: c.w("Light", "فاتح", "Açık") }, { value: "dark", label: c.w("Dark", "داكن", "Koyu") }] },
    { name: "screen", label: c.w("Screen", "الشاشة", "Ekran"), value: "phone", options: [{ value: "phone", label: c.w("Phone", "هاتف", "Telefon") }, { value: "desktop", label: c.w("Desktop", "كمبيوتر", "Masaüstü") }] },
  ],
  detail: async (c, id) => {
    const x = c.parent ? await c.store.getMailCampaign(c.parent) : null;
    const lang = id as MailLang;
    const content = x?.contents[lang];
    if (!x || !content) return null;
    const open = openCampaign(x);
    const blocks = content.mode === "blocks";
    const size = htmlSizeKb(blocks && content.doc ? renderDoc(content.doc, content, { lang, assetBase: c.link("") }) : (content.html ?? ""));
    const theme = content.doc ? themeOf(content.doc) : null;
    const steps = open ? await canStep(c.staff, docKey(x.id), x.contents) : { undo: false, redo: false };
    const drawn = previewMail(content, lang, c.link(""), c.picked.look === "dark");
    const sections: Section[] = [
      { title: c.w("Preview", "المعاينة", "Önizleme"), html: c.picked.screen === "desktop" ? wide(drawn) : drawn },
      {
        title: c.w("The email", "الرسالة", "E-posta"),
        text: legalNote(c),
        facts: [
          fact(c.w("Subject", "عنوان الرسالة", "Konu"), content.subject || c.w("No subject yet", "لا يوجد عنوان بعد", "Henüz konu yok")),
          fact(c.w("Preview line", "سطر المعاينة", "Önizleme satırı"), content.preview),
          fact(c.w("Direction", "الاتجاه", "Yön"), c.w(...DIRECTIONS[content.dir]!)),
          { label: c.w("Size", "الحجم", "Boyut"), value: size > 90 ? c.w(`${size} KB. Gmail cuts emails past about 100 KB.`, `${size} كيلوبايت. يقطع Gmail الرسائل الأكبر من حوالي 100 كيلوبايت.`, `${size} KB. Gmail yaklaşık 100 KB'ı aşan e-postaları keser.`) : c.w(`${size} KB`, `${size} كيلوبايت`, `${size} KB`), ...(size > 90 ? { tone: "bad" as const } : {}) },
        ],
      },
      ...(blocks && theme
        ? [
            {
              title: c.w("Look", "الشكل", "Görünüm"),
              facts: [...COLOURS.map((one) => fact(c.w(...one.words), theme[one.name])), fact(c.w("Font", "الخط", "Yazı tipi"), c.w(...FONTS[theme.font])), fact(c.w("Width", "العرض", "Genişlik"), `${theme.width}px`), fact(c.w("Rounded corners", "استدارة الزوايا", "Köşe yuvarlaklığı"), `${theme.radius}px`)],
              actions: open ? [button("colours", c.w("Yallapp's colors", "ألوان Yallapp", "Yallapp'ın renkleri"), { confirm: c.w("Put Yallapp's own colors, font and corners back?", "هل تريد إعادة ألوان Yallapp وخطه وزواياه؟", "Yallapp'ın renkleri, yazı tipi ve köşeleri geri gelsin mi?") })] : [],
            },
          ]
        : []),
      ...(open ? [mergeTagHelp(c)] : []),
    ];
    return {
      title: langName(c, lang),
      subtitle: joined(c, [x.name, content.mode === "html" ? c.w("HTML mode", "بكود HTML", "HTML modu") : null]),
      ...(lang === x.defaultLang ? { status: status(c.w("Main language", "اللغة الأساسية", "Ana dil"), "info") } : {}),
      sections,
      canEdit: open,
      canDelete: open && lang !== x.defaultLang,
      deleteText: c.w(`Remove the ${langName(c, lang)} version? People with that language get the main one.`, `هل تريد حذف نسخة ${langName(c, lang)}؟ سيستلم أصحاب هذه اللغة النسخة الأساسية.`, `${langName(c, lang)} sürümü kaldırılsın mı? Bu dildeki kişiler ana sürümü alır.`),
      children: blocks ? [{ collection: "mail-blocks", label: c.w("Blocks, top to bottom", "أجزاء الرسالة من أعلى إلى أسفل", "Yukarıdan aşağıya bloklar"), count: content.doc?.blocks.length ?? 0, to: { collection: "mail-blocks", parent: `${x.id}:${lang}` } }] : [],
      actions: open
        ? [
            ...(steps.undo ? [button("undo", c.w("Undo", "تراجع", "Geri al"))] : []),
            ...(steps.redo ? [button("redo", c.w("Redo", "إعادة", "Yinele"))] : []),
            blocks
              ? button("html", c.w("Switch to HTML", "التحويل إلى HTML", "HTML'e geç"), {
                  confirm: c.w("Switch to HTML? The email becomes its HTML, which you edit by hand from now on. You can come back to the blocks, but your HTML changes would be lost.", "هل تريد التحويل إلى HTML؟ تصبح الرسالة كودًا تعدّله بيدك من الآن. يمكنك العودة إلى الأجزاء، لكن ستفقد تعديلاتك على الكود.", "HTML'e geçilsin mi? E-posta, bundan sonra elle düzenlediğiniz HTML'i olur. Bloklara dönebilirsiniz ama HTML değişiklikleriniz kaybolur."),
                })
              : content.doc
                ? button("blocks", c.w("Back to blocks", "العودة إلى الأجزاء", "Bloklara dön"), { confirm: c.w("Back to the blocks? Your changes to the HTML are lost.", "هل تريد العودة إلى الأجزاء؟ ستفقد تعديلاتك على كود HTML.", "Bloklara dönülsün mü? HTML'deki değişiklikleriniz kaybolur.") })
                : null,
            button("template", c.w("Save as template", "حفظ كتصميم", "Şablon olarak kaydet"), { fields: [field.text("name", c.w("Name the template", "اسم التصميم", "Şablonun adı"), { required: true, max: 120 })], values: { name: x.name } }),
          ].filter((a) => a !== null)
        : [],
    };
  },
  form: async (c, id): Promise<Form | null> => {
    const x = c.parent ? await c.store.getMailCampaign(c.parent) : null;
    if (!x || !openCampaign(x)) return null;
    if (!id) {
      const left = MAIL_LANGS.filter((l) => !x.contents[l]);
      return {
        fields: left.length
          ? [field.select("lang", c.w("Language", "اللغة", "Dil"), left.map((l) => ({ value: l, label: langName(c, l) })), { required: true, hint: c.w("It starts as a copy of the main language's email, to translate.", "تبدأ كنسخة من رسالة اللغة الأساسية لتترجمها.", "Çevirmeniz için ana dildeki e-postanın kopyası olarak başlar.") })]
          : [field.info("all", c.w("The email is in all three languages already.", "الرسالة موجودة باللغات الثلاث بالفعل.", "E-posta zaten üç dilde de var."))],
        values: { lang: left[0] ?? "" },
      };
    }
    const content = x.contents[id as MailLang];
    if (!content) return null;
    const theme = content.doc ? themeOf(content.doc) : BRAND_THEME;
    const html = content.mode === "html";
    return {
      fields: [
        ...section(c.w("Inbox", "صندوق البريد", "Gelen kutusu"), [
          field.text("subject", c.w("Subject", "عنوان الرسالة", "Konu"), { max: 200, hint: tagsHint(c) }),
          field.text("preview", c.w("Preview line", "سطر المعاينة", "Önizleme satırı"), { max: 250, hint: c.w("Shown after the subject in most inboxes.", "يظهر بعد العنوان في أغلب برامج البريد.", "Çoğu gelen kutusunda konudan sonra görünür.") }),
          field.select("dir", c.w("Direction", "الاتجاه", "Yön"), choices(c, DIRECTIONS)),
        ]),
        ...(html
          ? section(c.w("HTML mode", "كود HTML", "HTML modu"), [
              field.long("html", c.w("The email's HTML", "كود HTML الخاص بالرسالة", "E-postanın HTML'i"), {
                max: 200_000,
                hint: c.w("Scripts, forms, frames and event handlers are taken out; the preview line, the direction and the unsubscribe line are added when it's sent.", "تُحذف الأكواد البرمجية والنماذج والإطارات، ويُضاف سطر المعاينة والاتجاه ورابط إلغاء الاشتراك عند الإرسال.", "Betikler, formlar, çerçeveler ve olay işleyiciler çıkarılır; önizleme satırı, yön ve abonelikten çıkma satırı gönderilirken eklenir."),
              }),
            ])
          : [
              ...section(c.w("Colors", "الألوان", "Renkler"), COLOURS.map((one) => field.colour(one.name, c.w(...one.words), { hint: c.w(`Empty: ${BRAND_THEME[one.name]}`, `فارغ: ${BRAND_THEME[one.name]}`, `Boş: ${BRAND_THEME[one.name]}`) }))),
              ...section(c.w("Layout", "التنسيق", "Düzen"), [
                field.select("font", c.w("Font", "الخط", "Yazı tipi"), choices(c, FONTS)),
                field.whole("width", c.w("Width", "العرض", "Genişlik"), { unit: "px", hint: c.w("From 480 to 720.", "من 480 إلى 720.", "480 ile 720 arasında.") }),
                field.whole("radius", c.w("Rounded corners", "استدارة الزوايا", "Köşe yuvarlaklığı"), { unit: "px", hint: c.w("From 0 to 32.", "من 0 إلى 32.", "0 ile 32 arasında.") }),
              ]),
            ]),
      ],
      values: { subject: content.subject, preview: content.preview, dir: content.dir, ...(html ? { html: content.html ?? "" } : { ...Object.fromEntries(COLOURS.map((one) => [one.name, theme[one.name]])), font: theme.font, width: String(theme.width), radius: String(theme.radius) }) },
    };
  },
  save: {
    data: (_c, sent, _id, form) => carry(sent, form),
    action: async (data, who) => {
      const { values } = carried(data);
      const campaign = String(data.get("parent") ?? "");
      if (!data.has("id")) {
        const lang = values.lang as MailLang;
        if (!MAIL_LANGS.includes(lang)) return { errors: { lang: "Choose a language." } };
        return said(
          await change(who, campaign, (contents, x) => {
            const from = contents[x.defaultLang];
            return contents[lang] ? contents : { ...contents, [lang]: from ? { ...structuredClone(from), dir: LANG_INFO[lang].dir } : emptyContent(lang) };
          }),
          "Saved.",
        );
      }
      const lang = String(data.get("id")) as MailLang;
      const errors: Record<string, string> = {};
      const colours = Object.fromEntries(
        COLOURS.map(({ name }) => {
          const value = (values[name] ?? "").trim();
          if (value && !isColor(value)) errors[name] = "A color like #0E0D24.";
          return [name, value ? value.toUpperCase() : BRAND_THEME[name]];
        }),
      );
      const width = wholeIn(values, "width", 480, 720, errors) ?? BRAND_THEME.width;
      const radius = wholeIn(values, "radius", 0, 32, errors) ?? BRAND_THEME.radius;
      if (Object.keys(errors).length) return { errors };
      return said(
        await change(who, campaign, (contents) => {
          const content = contents[lang];
          if (!content) return GONE;
          Object.assign(content, { subject: values.subject, preview: values.preview, dir: values.dir === "rtl" ? "rtl" : "ltr" });
          if (content.mode === "html") content.html = values.html ?? "";
          else if (content.doc) content.doc.theme = { ...themeOf(content.doc), ...colours, font: (values.font || "brand") as MailFont, width, radius };
          return contents;
        }),
        "Saved.",
      );
    },
  },
  remove: {
    action: async (data, who) =>
      said(
        await change(who, String(data.get("parent") ?? ""), (contents, x) => {
          const lang = String(data.get("id")) as MailLang;
          if (lang === x.defaultLang) return { ok: false, error: "The main language can't be removed." };
          delete contents[lang];
          return contents;
        }),
        "Deleted.",
      ),
  },
  acts: {
    undo: { action: (data, who) => step(who, String(data.get("parent")), "undo") },
    redo: { action: (data, who) => step(who, String(data.get("parent")), "redo") },
    html: {
      action: async (data, who) => {
        const lang = String(data.get("id")) as MailLang;
        return said(
          await change(who, String(data.get("parent")), (contents) => {
            const content = contents[lang];
            if (!content?.doc) return GONE;
            return { ...contents, [lang]: { ...content, mode: "html", html: renderDoc(content.doc, content, { lang, assetBase: who.deps.baseUrl, legal: false }) } };
          }),
          "The email is its HTML now.",
        );
      },
    },
    blocks: {
      action: async (data, who) => {
        const lang = String(data.get("id")) as MailLang;
        return said(await change(who, String(data.get("parent")), (contents) => (contents[lang]?.doc ? { ...contents, [lang]: { ...contents[lang]!, mode: "blocks" } } : GONE)), "The email is made of blocks again.");
      },
    },
    colours: {
      action: async (data, who) => {
        const lang = String(data.get("id")) as MailLang;
        return said(
          await change(who, String(data.get("parent")), (contents) => {
            const doc = docOf(contents[lang]);
            if (!doc) return GONE;
            doc.theme = { ...BRAND_THEME, width: themeOf(doc).width };
            return contents;
          }),
          "Yallapp's colors are back.",
        );
      },
    },
    template: {
      action: async (data, who) => {
        const name = String(data.get("name") ?? "").trim();
        if (!name) return { errors: { name: "Write its name." } };
        const x = await who.deps.store.getMailCampaign(String(data.get("parent")));
        return said(await saveMailTemplateAction({ name, contents: x?.contents }), "Saved in Templates. It's there for your next campaigns.");
      },
    },
  },
};

const step = (who: StaffContext, campaignId: string, way: "undo" | "redo") =>
  stepping(
    who,
    docKey(campaignId),
    way,
    async () => (await who.deps.store.getMailCampaign(campaignId))?.contents,
    async (contents) => {
      const campaign = await who.deps.store.getMailCampaign(campaignId);
      return campaign ? saveCampaign(campaign, { contents: contents as MailContents, ...((contents as MailContents)[campaign.defaultLang] ? {} : { defaultLang: MAIL_LANGS.find((l) => (contents as MailContents)[l]) ?? campaign.defaultLang }) }) : GONE;
    },
  );

// ---- Its blocks ----

async function opened(c: AdminContent): Promise<{ at: Place; campaign: MailCampaign; content: MailContent; doc: MailDoc; blocks: MailBlock[] } | null> {
  const at = placeOf(c.parent);
  const campaign = at ? await c.store.getMailCampaign(at.campaign) : null;
  const content = at ? campaign?.contents[at.lang] : undefined;
  const doc = docOf(content);
  const blocks = at ? blocksIn(doc, at) : null;
  return at && campaign && content && doc && blocks ? { at, campaign, content, doc, blocks } : null;
}

const places = (c: AdminContent, blocks: MailBlock[]): Option[] => [
  { value: "end", label: c.w("At the end", "في النهاية", "Sonda") },
  { value: "start", label: c.w("At the top", "في البداية", "Başta") },
  ...blocks.map((b, i) => ({ value: b.id, label: c.w(`After ${i + 1}. ${blockName(c, b.type)}`, `بعد ${i + 1}. ${blockName(c, b.type)}`, `${i + 1}. ${blockName(c, b.type)} sonrasına`) })),
];

/** One block as the email shows it, on the email's own ground. */
function blockHtml(c: AdminContent, { at, content, doc }: { at: Place; content: MailContent; doc: MailDoc }, block: MailBlock): string {
  const alone: MailContent = { ...content, doc: { ...doc, blocks: [block] }, mode: "blocks", preview: "" };
  // A column's block alone is as wide as the email; its text and look are the same.
  return at.block ? `<!DOCTYPE html><html dir="${content.dir}"><head><meta name="viewport" content="width=device-width" /></head><body style="margin:0;padding:16px;background:${themeOf(doc).body}">${renderBlockForCanvas(doc, block, { dir: content.dir, lang: at.lang, assetBase: c.link("") })}</body></html>` : renderContent(alone, { lang: at.lang, assetBase: c.link("") }).html;
}

export const mailBlocks: AdminCollection = {
  id: "mail-blocks",
  icon: "layers",
  group: "content",
  permission: "view",
  change: "marketing.edit",
  parent: "mail-design",
  listed: false,
  modern: true,
  label: (c) => c.w("Blocks", "أجزاء الرسالة", "Bloklar"),
  addLabel: (c) => c.w("Add a block", "إضافة جزء", "Blok ekle"),
  empty: (c) => c.w("No blocks yet. Add the first one.", "لا توجد أجزاء بعد. أضف الجزء الأول.", "Henüz blok yok. İlkini ekleyin."),
  list: async (c) =>
    ((await opened(c))?.blocks ?? []).map((b) => ({
      id: b.id,
      title: blockName(c, b.type),
      subtitle: blockText(c, b) || c.w(...BLOCKS[b.type].hint),
      image: pictureUrl(c, b.src),
    })),
  detail: async (c, id) => {
    const o = await opened(c);
    const block = o?.blocks.find((b) => b.id === id);
    if (!o || !block) return null;
    const open = openCampaign(o.campaign);
    return {
      title: blockName(c, block.type),
      subtitle: blockText(c, block) || c.w(...BLOCKS[block.type].hint),
      canEdit: open,
      canDelete: open,
      deleteText: c.w("Delete this block? Undo on the email's page brings it back.", "هل تريد حذف هذا الجزء؟ يمكنك استرجاعه بزر التراجع في صفحة الرسالة.", "Bu blok silinsin mi? E-postanın sayfasındaki Geri al onu geri getirir."),
      sections: [
        { title: c.w("How it looks", "كيف يظهر", "Nasıl görünür"), html: blockHtml(c, o, block) },
        ...(block.type === "columns"
          ? [
              {
                title: null,
                tone: "info" as const,
                text: c.w("On phones the columns go one under the other; in Arabic they read right to left.", "على الهاتف تظهر الأعمدة تحت بعضها، وفي العربية تُقرأ من اليمين إلى اليسار.", "Telefonlarda sütunlar alt alta gelir; Arapçada sağdan sola okunur."),
              },
            ]
          : []),
      ],
      children: (block.columns ?? []).map((column, i) => ({
        collection: "mail-blocks",
        label: c.w(`Column ${i + 1}`, `العمود ${i + 1}`, `${i + 1}. sütun`),
        count: column.length,
        detail: column.map((b) => blockName(c, b.type)).join(" · ") || c.w("Empty", "فارغ", "Boş"),
        to: { collection: "mail-blocks", parent: `${o.at.campaign}:${o.at.lang}:${block.id}:${i}` },
      })),
      actions: open ? [button("duplicate", c.w("Duplicate", "نسخ", "Kopyala"))] : [],
    };
  },
  form: async (c, id): Promise<Form | null> => {
    const o = await opened(c);
    if (!o || !openCampaign(o.campaign)) return null;
    if (!id) {
      const types = MAIL_BLOCK_TYPES.filter((t) => !o.at.block || t !== "columns");
      return {
        fields: [
          field.select("type", c.w("Block", "الجزء", "Blok"), types.map((t) => ({ value: t, label: `${blockName(c, t)}: ${c.w(...BLOCKS[t].hint)}` })), { required: true }),
          field.select("place", c.w("Where", "المكان", "Nerede"), places(c, o.blocks), { required: true }),
        ],
        values: { type: "text", place: "end" },
      };
    }
    const block = o.blocks.find((b) => b.id === id);
    return block ? { fields: blockFields(c, block, themeOf(o.doc)), ...blockValues(c, block, themeOf(o.doc)) } : null;
  },
  save: {
    data: (_c, sent, _id, form) => carry(sent, form),
    action: async (data, who) => {
      const parent = String(data.get("parent") ?? "");
      const { values } = carried(data);
      if (!data.has("id")) {
        const type = values.type as MailBlockType;
        if (!MAIL_BLOCK_TYPES.includes(type)) return { errors: { type: "Choose one of the list." } };
        const inColumn = Boolean(placeOf(parent)?.block);
        return said(
          await changeBlocks(who, parent, (blocks) => {
            const made = newBlock(type);
            if (inColumn) made.style = { ...made.style, padding: [6, 0, 6, 0] };
            const after = blocks.findIndex((b) => b.id === values.place);
            const at = values.place === "start" ? 0 : after >= 0 ? after + 1 : blocks.length;
            return [...blocks.slice(0, at), made, ...blocks.slice(at)];
          }),
          "Added. Open it to write its content.",
        );
      }
      const id = String(data.get("id"));
      const at = placeOf(parent);
      const campaign = at ? await who.deps.store.getMailCampaign(at.campaign) : null;
      const doc = at ? docOf(campaign?.contents[at.lang]) : null;
      const before = at ? blocksIn(doc, at)?.find((b) => b.id === id) : undefined;
      if (!doc || !before) return { message: "That block isn't there any more." };
      const read = await readBlock(data, before, themeOf(doc));
      if (!read.ok) return read.state;
      return said(await changeBlocks(who, parent, (blocks) => blocks.map((b) => (b.id === id ? read.block : b))), "Saved.");
    },
  },
  remove: { action: async (data, who) => said(await changeBlocks(who, String(data.get("parent") ?? ""), (blocks) => blocks.filter((b) => b.id !== data.get("id"))), "Deleted.") },
  move: {
    action: async (data, who) =>
      said(
        await changeBlocks(who, String(data.get("parent") ?? ""), (blocks) => {
          const from = blocks.findIndex((b) => b.id === data.get("id"));
          const to = from + (data.get("step") === "up" ? -1 : 1);
          if (from < 0) return { ok: false, error: "That block isn't there any more." };
          if (to < 0 || to >= blocks.length) return blocks;
          const next = [...blocks];
          [next[from], next[to]] = [next[to]!, next[from]!];
          return next;
        }),
        "Saved.",
      ),
  },
  acts: {
    duplicate: {
      action: async (data, who) =>
        said(
          await changeBlocks(who, String(data.get("parent") ?? ""), (blocks) => blocks.flatMap((b) => (b.id === data.get("id") ? [b, cloneBlock(b)] : [b]))),
          "Duplicated.",
        ),
    },
  },
};

