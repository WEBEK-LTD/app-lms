import { uploadMailImageAction } from "@/app/actions/admin-mail";
import type { FormState } from "../../../forms";
import { isColor, newBlock } from "../../../mailing/blocks";
import type { MailAlign, MailBlock, MailBlockStyle, MailBlockType, MailCard, MailFont, MailSocialNetwork, MailStore, MailTheme } from "../../../mailing/types";
import { field, section } from "../../../owner/content/build";
import type { Field, FormValues } from "../../../owner/content/types";
import { choices, on, type Words } from "../build";
import type { AdminContent } from "../types";
import { htmlOfMarks, marksOf, plainOf } from "./campaigns-rich";
import { FONTS, tagsHint } from "./campaigns-words";
import { carried, pick, pictureFields, pictureOf, shownPicture, wholeIn } from "./content-editing";

/** 326 The builder's settings of one block: its content and its look, as the website's panel has them for each kind. */

const NETWORKS: Words = {
  facebook: ["Facebook", "فيسبوك", "Facebook"],
  instagram: ["Instagram", "إنستجرام", "Instagram"],
  linkedin: ["LinkedIn", "لينكدإن", "LinkedIn"],
  x: ["X", "إكس", "X"],
  youtube: ["YouTube", "يوتيوب", "YouTube"],
  tiktok: ["TikTok", "تيك توك", "TikTok"],
  whatsapp: ["WhatsApp", "واتساب", "WhatsApp"],
  website: ["Website", "الموقع", "Web sitesi"],
};
const STORES: Words = { google_play: ["Google Play", "جوجل بلاي", "Google Play"], app_store: ["App Store", "آب ستور", "App Store"], galaxy_store: ["Galaxy Store", "جالاكسي ستور", "Galaxy Store"], appgallery: ["AppGallery", "آب جاليري", "AppGallery"], getapps: ["GetApps", "جيت آبس", "GetApps"] };
const ALIGNS: Words = { left: ["Start", "البداية", "Başlangıç"], center: ["Center", "الوسط", "Orta"], right: ["End", "النهاية", "Bitiş"] };
const SIDES: Words = { left: ["Start", "البداية", "Başlangıç"], right: ["End", "النهاية", "Bitiş"] };
const LOGOS: Words = { dark: ["On light", "على خلفية فاتحة", "Açık zeminde"], light: ["On dark", "على خلفية داكنة", "Koyu zeminde"], none: ["None", "بدون شعار", "Yok"] };
const LEVELS: Words = { "1": ["Large", "كبير", "Büyük"], "2": ["Medium", "متوسط", "Orta"], "3": ["Small", "صغير", "Küçük"] };

const PICTURES = [".png", ".jpg", ".jpeg", ".gif"];
const pictureHint = (c: AdminContent) => c.w("PNG, JPEG or GIF up to 5 MB, about twice as wide as shown for sharp screens.", "PNG أو JPEG أو GIF حتى 5 ميجابايت، ويُفضل أن يكون عرضها ضعف المعروض لتظهر واضحة.", "PNG, JPEG veya GIF, en fazla 5 MB; keskin ekranlar için gösterilenin iki katı genişlikte.");

/** The pictures of a block: where each is kept. Cards have one each (three at most). */
const IMAGE_TYPES: MailBlockType[] = ["image", "imageText", "video", "quote"];
const CARDS = [0, 1, 2];

type Pad = [number, number, number, number];
const PADS: Partial<Record<MailBlockType, Pad>> = { header: [28, 32, 12, 32], heading: [10, 32, 6, 32], button: [12, 32, 20, 32], divider: [16, 32, 16, 32], footer: [20, 32, 8, 32] };
const has = (type: MailBlockType, ...types: MailBlockType[]) => types.includes(type);

/** What a block shows while its look isn't changed: the panel's own starting points. */
function usual(block: MailBlock, theme: MailTheme) {
  const t = block.type;
  return {
    align: (has(t, "button", "social", "badges", "footer") ? "center" : "left") as MailAlign,
    font: theme.font,
    fontSize: t === "heading" ? (block.level === 1 ? 32 : block.level === 2 ? 24 : 19) : t === "footer" ? 13 : t === "quote" ? 19 : 16,
    radius: t === "button" ? theme.radius : 12,
    padding: PADS[t] ?? ([8, 32, 8, 32] as Pad),
  };
}
const looks = (t: MailBlockType) => ({
  text: !has(t, "image", "divider", "spacer", "video", "badges"),
  surface: has(t, "button", "quote", "cards", "coupon", "badges", "list"),
  border: has(t, "divider", "quote", "cards", "coupon", "social", "list"),
  size: has(t, "heading", "text", "button", "quote", "list", "footer"),
  radius: has(t, "image", "button", "quote", "cards", "coupon", "video", "imageText"),
});

/** A block in a few words, for the list. */
export function blockText(c: AdminContent, b: MailBlock): string {
  const text = plainOf(b.text) || b.title || b.button?.label || b.code || b.cards?.map((x) => x.title).filter(Boolean).join(" · ") || b.items?.join(" · ") || b.links?.map((l) => l.label).join(" · ") || b.social?.map((s) => s.network).join(" · ") || b.alt || plainOf(b.html) || b.href;
  if (text) return text.slice(0, 140);
  if (b.type === "columns") return c.w(`${b.columns?.length ?? 0} columns`, `عدد الأعمدة: ${b.columns?.length ?? 0}`, `${b.columns?.length ?? 0} sütun`);
  return b.size !== undefined ? `${b.size}px` : "";
}

const richHint = (c: AdminContent) =>
  c.w(
    "**bold**, *italic*, __underline__, [words](https://…) for a link, - at the start of a line for a list, and a blank line between paragraphs. Merge tags work here too.",
    "**عريض** و*مائل* و__تحته خط__ و[كلمات](https://…) للرابط، و- في أول السطر لقائمة، وسطر فارغ بين الفقرات. ويمكنك استخدام الكلمات المتغيرة أيضًا.",
    "**kalın**, *eğik*, __altı çizili__, bağlantı için [sözler](https://…), liste için satır başında - ve paragraflar arasında boş satır. Değişken alanlar burada da çalışır.",
  );

function linkFields(c: AdminContent, label: string, when?: Field["when"]): Field[] {
  return [
    field.text("btnLabel", c.w(`${label}: words`, `${label}: الكلمات`, `${label}: sözler`), { when, hint: c.w("An arrow → turns around by itself in Arabic.", "السهم → ينعكس تلقائيًا في العربية.", "Ok işareti → Arapçada kendiliğinden döner.") }),
    field.text("btnUrl", c.w(`${label}: link`, `${label}: الرابط`, `${label}: bağlantı`), { when, hint: tagsHint(c, "https://…") }),
  ];
}

function contentFields(c: AdminContent, b: MailBlock, theme: MailTheme): (Field | null)[] {
  const pictureOf = (label: string, hint = pictureHint(c)) => pictureFields(c, "src", label, PICTURES, hint);
  const alt = (hint?: string) => field.text("alt", c.w("Describe the picture", "وصف الصورة", "Görseli anlatın"), { hint });
  const button = c.w("Button", "الزر", "Düğme");
  const whenButton = { field: "button", is: ["on"] };
  const rows = (name: string, label: string, fields: Field[], max: number, hint?: string) => field.rows(name, label, fields, max, { hint });
  const url = (label: string) => field.text("url", label, { hint: "https://…" });
  switch (b.type) {
    case "header":
      return [
        field.select("logo", c.w("Logo", "الشعار", "Logo"), choices(c, LOGOS)),
        field.text("href", c.w("Logo's link", "رابط الشعار", "Logonun bağlantısı"), { hint: "https://…" }),
        rows("links", c.w("Links on the end side", "روابط في الطرف الآخر", "Diğer taraftaki bağlantılar"), [field.text("label", c.w("Words", "الكلمات", "Sözler")), url(c.w("Link", "الرابط", "Bağlantı"))], 4, c.w("Up to 4.", "حتى 4 روابط.", "En fazla 4.")),
      ];
    case "heading":
      return [field.long("text", c.w("Heading", "العنوان", "Başlık"), { hint: tagsHint(c) }), field.select("level", c.w("Size", "الحجم", "Boyut"), choices(c, LEVELS))];
    case "text":
    case "footer":
      return [field.long("rich", c.w("Text", "النص", "Metin"), { hint: richHint(c) })];
    case "image":
      return [
        ...pictureOf(c.w("Picture", "الصورة", "Görsel")),
        alt(c.w("Read aloud, and shown when pictures are off.", "يُقرأ بصوت عالٍ، ويظهر عند إيقاف الصور.", "Sesli okunur ve görseller kapalıyken görünür.")),
        field.text("href", c.w("Link when tapped", "الرابط عند الضغط", "Dokununca açılan bağlantı"), { hint: tagsHint(c, "https://…") }),
        field.whole("width", c.w("Width", "العرض", "Genişlik"), { unit: "px", hint: c.w(`From 80 to ${theme.width}.`, `من 80 إلى ${theme.width}.`, `80 ile ${theme.width} arasında.`) }),
      ];
    case "button":
      return linkFields(c, button);
    case "divider":
      return [field.whole("size", c.w("Thickness", "السُمك", "Kalınlık"), { unit: "px", hint: c.w("From 1 to 8.", "من 1 إلى 8.", "1 ile 8 arasında.") })];
    case "spacer":
      return [field.whole("size", c.w("Height", "الارتفاع", "Yükseklik"), { unit: "px", hint: c.w("From 4 to 120.", "من 4 إلى 120.", "4 ile 120 arasında.") })];
    case "columns":
      return [
        field.select("columns", c.w("Columns", "عدد الأعمدة", "Sütunlar"), ["1", "2", "3"].map((n) => pick(n, n)), {
          hint: c.w("What is in each column is on the block's page. Fewer columns take the last ones away with what is in them.", "محتوى كل عمود في صفحة هذا الجزء. تقليل العدد يحذف الأعمدة الأخيرة بما فيها.", "Her sütunun içeriği bloğun sayfasındadır. Sayıyı azaltmak son sütunları içindekilerle birlikte kaldırır."),
        }),
      ];
    case "imageText":
      return [
        ...pictureOf(c.w("Picture", "الصورة", "Görsel")),
        alt(),
        field.select("imageSide", c.w("Picture on the", "مكان الصورة", "Görselin yeri"), choices(c, SIDES)),
        field.text("title", c.w("Title", "العنوان", "Başlık"), { hint: tagsHint(c) }),
        field.long("rich", c.w("Text", "النص", "Metin"), { hint: richHint(c) }),
        field.switch("button", c.w("A button", "إضافة زر", "Düğme olsun")),
        ...linkFields(c, button, whenButton),
      ];
    case "social":
      return [rows("social", c.w("Profiles", "الحسابات", "Profiller"), [field.select("network", c.w("Network", "الشبكة", "Ağ"), choices(c, NETWORKS)), url(c.w("Link", "الرابط", "Bağlantı"))], 8)];
    case "video":
      return [
        ...pictureOf(c.w("Thumbnail", "صورة الفيديو", "Küçük görsel")),
        field.text("href", c.w("The video's link", "رابط الفيديو", "Videonun bağlantısı"), { hint: c.w("Inboxes don't play videos: the thumbnail and its button open it. Like https://youtube.com/…", "برامج البريد لا تشغّل الفيديو، لذلك تفتحه الصورة وزرها. مثال: https://youtube.com/…", "Gelen kutuları video oynatmaz: küçük görsel ve düğmesi videoyu açar. Örneğin https://youtube.com/…") }),
      ];
    case "quote":
      return [
        field.long("text", c.w("Their words", "كلامه", "Sözleri")),
        field.text("title", c.w("Name", "الاسم", "Ad")),
        field.text("caption", c.w("Role or business", "الوظيفة أو النشاط", "Görevi veya işletmesi")),
        ...pictureOf(c.w("Their photo (optional)", "صورته (اختيارية)", "Fotoğrafı (isteğe bağlı)")),
      ];
    case "cards":
      return [
        rows(
          "cards",
          c.w("Cards (2 or 3 side by side)", "البطاقات (2 أو 3 جنبًا إلى جنب)", "Kartlar (yan yana 2 veya 3)"),
          [
            field.text("kicker", c.w("Small line on top", "سطر صغير في الأعلى", "Üstteki küçük satır"), { hint: c.w("A price you write, “New”, a number.", "سعر تكتبه، أو «جديد»، أو رقم.", "Yazdığınız bir fiyat, “Yeni” veya bir sayı.") }),
            field.text("title", c.w("Title", "العنوان", "Başlık"), { hint: tagsHint(c) }),
            field.long("text", c.w("Text", "النص", "Metin")),
            field.text("image", c.w("Picture's address (optional)", "رابط الصورة (اختياري)", "Görselin adresi (isteğe bağlı)"), { hint: c.w("Or send a photo below.", "أو أرسل صورة من الأسفل.", "Ya da aşağıdan bir fotoğraf gönderin.") }),
            field.switch("link", c.w("A link", "إضافة رابط", "Bağlantı olsun")),
            field.text("label", c.w("Link: words", "الرابط: الكلمات", "Bağlantı: sözler"), { when: { field: "link", is: ["on"] } }),
            field.text("url", c.w("Link: address", "الرابط: العنوان", "Bağlantı: adres"), { when: { field: "link", is: ["on"] }, hint: "https://…" }),
          ],
          3,
        ),
        ...CARDS.map((i) => field.pictures(`card${i}`, c.w(`New picture for card ${i + 1}`, `صورة جديدة للبطاقة ${i + 1}`, `${i + 1}. kart için yeni görsel`), 1, { hint: pictureHint(c) })),
      ];
    case "coupon":
      return [
        field.text("text", c.w("Line above the code", "السطر فوق الكود", "Kodun üstündeki satır")),
        field.text("code", c.w("Code", "الكود", "Kod"), { hint: c.w("Write the real code before sending: a {{placeholder}} stops the campaign.", "اكتب الكود الحقيقي قبل الإرسال، فوجود {{placeholder}} يمنع إرسال الحملة.", "Göndermeden önce gerçek kodu yazın: {{placeholder}} kampanyayı durdurur.") }),
        field.switch("button", c.w("A button", "إضافة زر", "Düğme olsun")),
        ...linkFields(c, button, whenButton),
      ];
    case "badges":
      return [rows("stores", c.w("Stores", "المتاجر", "Mağazalar"), [field.select("store", c.w("Store", "المتجر", "Mağaza"), choices(c, STORES)), url(c.w("Link", "الرابط", "Bağlantı"))], 5)];
    case "list":
      return [rows("items", c.w("Points", "النقاط", "Maddeler"), [field.text("text", c.w("Point", "النقطة", "Madde"))], 10, tagsHint(c, c.w("Up to 10.", "حتى 10 نقاط.", "En fazla 10.")))];
    case "html":
      return [field.long("html", c.w("Your HTML", "كود HTML", "HTML'iniz"), { max: 200_000, hint: c.w("Scripts, forms, frames and event handlers are taken out when it's sent.", "تُحذف الأكواد البرمجية والنماذج والإطارات عند الإرسال.", "Betikler, formlar, çerçeveler ve olay işleyiciler gönderilirken çıkarılır.") })];
  }
}

function lookFields(c: AdminContent, b: MailBlock, theme: MailTheme): (Field | null)[] {
  const t = b.type;
  const l = looks(t);
  const empty = (colour: string) => c.w(`Empty: ${colour}`, `فارغ: ${colour}`, `Boş: ${colour}`);
  const space = t !== "spacer";
  const pads = [c.w("Space on top", "المسافة من أعلى", "Üstteki boşluk"), c.w("Space at the end", "المسافة في النهاية", "Bitişteki boşluk"), c.w("Space at the bottom", "المسافة من أسفل", "Alttaki boşluk"), c.w("Space at the start", "المسافة في البداية", "Başlangıçtaki boşluk")];
  return [
    space ? field.select("align", c.w("Alignment", "المحاذاة", "Hizalama"), choices(c, ALIGNS)) : null,
    field.colour("background", c.w("Background (the whole row)", "الخلفية (الصف كله)", "Arka plan (tüm satır)"), { hint: empty(theme.body) }),
    l.text ? field.colour("color", c.w("Text color", "لون النص", "Metin rengi"), { hint: empty(t === "button" ? "#FFFFFF" : theme.text) }) : null,
    l.surface ? field.colour("surface", t === "button" ? c.w("Button color", "لون الزر", "Düğme rengi") : t === "list" ? c.w("Check mark circle", "دائرة علامة الصح", "Onay işareti dairesi") : c.w("Box color", "لون الصندوق", "Kutu rengi"), { hint: empty(t === "button" ? theme.brand : "#F8F5EF") }) : null,
    l.border ? field.colour("borderColor", t === "list" ? c.w("Check mark", "علامة الصح", "Onay işareti") : c.w("Line color", "لون الخط", "Çizgi rengi"), { hint: empty(t === "quote" || t === "coupon" ? "#FF5A1F" : "#E7E2D8") }) : null,
    l.text ? field.select("font", c.w("Font", "الخط", "Yazı tipi"), choices(c, FONTS)) : null,
    l.size ? field.whole("fontSize", c.w("Text size", "حجم النص", "Metin boyutu"), { unit: "px", hint: c.w("From 11 to 56.", "من 11 إلى 56.", "11 ile 56 arasında.") }) : null,
    l.radius ? field.whole("radius", c.w("Rounded corners", "استدارة الزوايا", "Köşe yuvarlaklığı"), { unit: "px", hint: c.w("From 0 to 40.", "من 0 إلى 40.", "0 ile 40 arasında.") }) : null,
    ...(space ? pads.map((label, i) => field.whole(`pad${i}`, label, { unit: "px", ...(i === 0 ? { hint: c.w("From 0 to 120.", "من 0 إلى 120.", "0 ile 120 arasında.") } : {}) })) : []),
    space ? field.switch("fullWidth", c.w("Full width", "بعرض الرسالة كاملًا", "Tam genişlik"), { hint: c.w("No space on the sides (a picture or a colored band edge to edge).", "بدون مسافة على الجانبين (صورة أو شريط ملون من الحافة إلى الحافة).", "Yanlarda boşluk olmaz (kenardan kenara görsel veya renkli şerit).") }) : null,
  ];
}

export const blockFields = (c: AdminContent, b: MailBlock, theme: MailTheme): Field[] => [...section(c.w("Content", "المحتوى", "İçerik"), contentFields(c, b, theme)), ...section(c.w("Look", "الشكل", "Görünüm"), lookFields(c, b, theme))];

export function blockValues(c: AdminContent, b: MailBlock, theme: MailTheme): FormValues {
  const s = b.style ?? {};
  const u = usual(b, theme);
  const pad = s.padding ?? u.padding;
  const src = b.src ?? "";
  return {
    values: {
      logo: b.logo ?? "dark",
      href: b.href ?? "",
      text: b.text ?? "",
      rich: marksOf(b.text ?? ""),
      level: String(b.level ?? 1),
      "src.address": src,
      alt: b.alt ?? "",
      width: String(b.width ?? theme.width),
      button: on(b.button),
      btnLabel: b.button?.label ?? "",
      btnUrl: b.button?.url ?? "",
      size: String(b.size ?? (b.type === "divider" ? 1 : 24)),
      columns: String(b.columns?.length ?? 2),
      imageSide: b.imageSide ?? "left",
      title: b.title ?? "",
      caption: b.caption ?? "",
      code: b.code ?? "",
      html: b.html ?? "",
      align: s.align ?? u.align,
      background: s.background ?? "",
      color: s.color ?? "",
      surface: s.surface ?? "",
      borderColor: s.borderColor ?? "",
      font: s.font ?? u.font,
      fontSize: String(s.fontSize ?? u.fontSize),
      radius: String(s.radius ?? u.radius),
      ...Object.fromEntries(pad.map((n, i) => [`pad${i}`, String(n)])),
      fullWidth: on(s.fullWidth),
    },
    rows: {
      links: (b.links ?? []).map((l) => ({ label: l.label, url: l.url })),
      social: (b.social ?? []).map((x) => ({ network: x.network, url: x.url })),
      stores: (b.stores ?? []).map((x) => ({ store: x.store, url: x.url })),
      items: (b.items ?? []).map((text) => ({ text })),
      cards: (b.cards ?? []).map((x) => ({ kicker: x.kicker ?? "", title: x.title, text: x.text, image: x.image ?? "", link: on(x.button), label: x.button?.label ?? "", url: x.button?.url ?? "" })),
    },
    pictures: { src: shownPicture(c, src) },
  };
}

const upload = async (file: File): Promise<{ ok: true; src: string } | { ok: false; error: string }> => {
  const form = new FormData();
  form.set("file", file);
  const answer = await uploadMailImageAction(form);
  return answer.ok ? { ok: true, src: answer.url } : answer;
};

/** The block after its form; what isn't of its kind stays as it was. */
export async function readBlock(form: FormData, before: MailBlock, theme: MailTheme): Promise<{ ok: true; block: MailBlock } | { ok: false; state: FormState }> {
  const { values: v, rows } = carried(form);
  const errors: Record<string, string> = {};
  const t = before.type;
  const block: MailBlock = structuredClone(before);
  const button = () => ({ label: v.btnLabel ?? "", url: v.btnUrl ?? "" });
  if (IMAGE_TYPES.includes(t)) {
    const picture = await pictureOf(form, "src", before.src ?? "", upload);
    if (!picture.ok) return { ok: false, state: { errors: { src: picture.error } } };
    block.src = picture.src;
  }
  switch (t) {
    case "header":
      Object.assign(block, { logo: v.logo || "dark", href: v.href, links: (rows.links ?? []).map((l) => ({ label: l.label ?? "", url: l.url ?? "" })) });
      break;
    case "heading":
      Object.assign(block, { text: v.text, level: Number(v.level) || 1 });
      break;
    case "text":
    case "footer":
      block.text = htmlOfMarks(v.rich ?? "", before.text);
      break;
    case "image": {
      const width = wholeIn(v, "width", 80, theme.width, errors);
      Object.assign(block, { alt: v.alt, href: v.href, ...(width !== undefined && (before.width !== undefined || width !== theme.width) ? { width } : {}) });
      break;
    }
    case "button":
      block.button = button();
      break;
    case "divider":
      block.size = wholeIn(v, "size", 1, 8, errors) ?? 1;
      break;
    case "spacer":
      block.size = wholeIn(v, "size", 4, 120, errors) ?? 24;
      break;
    case "columns": {
      const n = Math.min(3, Math.max(1, Number(v.columns) || 2));
      const columns = [...(block.columns ?? [])];
      while (columns.length < n) columns.push([{ ...newBlock("text"), style: { padding: [0, 0, 0, 0] } }]);
      block.columns = columns.slice(0, n);
      break;
    }
    case "imageText":
      Object.assign(block, { alt: v.alt, imageSide: v.imageSide === "right" ? "right" : "left", title: v.title, text: htmlOfMarks(v.rich ?? "", before.text), button: v.button === "on" ? button() : null });
      break;
    case "social":
      block.social = (rows.social ?? []).map((x) => ({ network: (x.network || "facebook") as MailSocialNetwork, url: x.url ?? "" }));
      break;
    case "video":
      block.href = v.href;
      break;
    case "quote":
      Object.assign(block, { text: v.text, title: v.title, caption: v.caption });
      break;
    case "cards": {
      const cards: MailCard[] = [];
      for (const [i, row] of (rows.cards ?? []).entries()) {
        const sent = form.get(`added.card${i}`);
        let image = (row.image ?? "").trim();
        if (sent instanceof File && sent.size) {
          const answer = await upload(sent);
          if (!answer.ok) return { ok: false, state: { errors: { [`card${i}`]: answer.error } } };
          image = answer.src;
        }
        cards.push({ title: row.title ?? "", text: row.text ?? "", kicker: row.kicker ?? "", button: row.link === "on" ? { label: row.label ?? "", url: row.url ?? "" } : null, image: image || null });
      }
      block.cards = cards;
      break;
    }
    case "coupon":
      Object.assign(block, { text: v.text, code: v.code, button: v.button === "on" ? button() : null });
      break;
    case "badges":
      block.stores = (rows.stores ?? []).map((x) => ({ store: (x.store || "google_play") as MailStore, url: x.url ?? "" }));
      break;
    case "list":
      block.items = (rows.items ?? []).map((x) => x.text ?? "").filter(Boolean);
      break;
    case "html":
      block.html = v.html;
      break;
  }
  const style = readLook(v, before, theme, errors);
  if (Object.keys(errors).length) return { ok: false, state: { errors } };
  if (Object.keys(style).length) block.style = style;
  else delete block.style;
  return { ok: true, block };
}

/** Its look: only what was changed from the usual is kept, so the email's own look goes on changing the rest. */
function readLook(v: Record<string, string>, before: MailBlock, theme: MailTheme, errors: Record<string, string>): MailBlockStyle {
  const s: MailBlockStyle = { ...before.style };
  const u = usual(before, theme);
  const l = looks(before.type);
  const put = <K extends "align" | "font" | "fontSize" | "radius">(key: K, value: MailBlockStyle[K] | undefined) => {
    if (value === undefined) delete s[key];
    else if (s[key] !== undefined || value !== u[key]) s[key] = value;
  };
  for (const [key, shown] of [["background", true], ["color", l.text], ["surface", l.surface], ["borderColor", l.border]] as const) {
    if (!shown) continue;
    const value = (v[key] ?? "").trim();
    if (value && !isColor(value)) errors[key] = "A color like #0E0D24.";
    else if (value) s[key] = value.toUpperCase();
    else delete s[key];
  }
  if (l.text) put("font", (v.font || undefined) as MailFont | undefined);
  if (l.size) put("fontSize", wholeIn(v, "fontSize", 11, 56, errors));
  if (l.radius) put("radius", wholeIn(v, "radius", 0, 40, errors));
  if (before.type === "spacer") return s;
  put("align", (v.align || undefined) as MailAlign | undefined);
  const pad = [0, 1, 2, 3].map((i) => wholeIn(v, `pad${i}`, 0, 120, errors) ?? 0) as Pad;
  if (s.padding || pad.some((n, i) => n !== u.padding[i])) s.padding = pad;
  if (v.fullWidth === "on") s.fullWidth = true;
  else if (s.fullWidth !== undefined) s.fullWidth = false;
  return s;
}

