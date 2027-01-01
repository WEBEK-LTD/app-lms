import { replaceKitImageAction, saveKitTextsAction } from "@/app/actions/admin-custom-apps";
import { getBlobStore } from "../../../blobs";
import { customAppKit } from "../../../custom-apps";
import { KIT_ART, KIT_DRAFT_FIELDS, KIT_IMAGE_NAME, KIT_IMAGE_PREFIX, KIT_LANGS, KIT_MANUAL_FIELDS, KIT_SHOT_SIZES, KIT_TEXT_FIELDS, KIT_TEXT_LIMITS, KIT_URL_FIELDS, kitFileName, kitImageUrl, kitShots, type CustomAppKit, type KitLang, type KitShotSize } from "../../../custom-apps/kit";
import { storedZip } from "../../../custom-apps/zip";
import type { CustomApp } from "../../../data/types";
import { count, field, saves, section } from "../../../owner/content/build";
import { choices, status, word, type Words } from "../build";
import type { AdminCollection, AdminContent } from "../types";
import { whole } from "./custom-apps-list";

/** 255, 326 Admin › Custom apps › Store kit: the listing texts, links and drafts of a custom app, and its images of every size and language. */

const LANGUAGE: Words = { en: ["English", "الإنجليزية", "İngilizce"], ar: ["Arabic", "العربية", "Arapça"] };
const TEXT: Words = {
  name: ["App name", "اسم التطبيق", "Uygulama adı"],
  subtitle: ["Subtitle", "العنوان الفرعي", "Alt başlık"],
  shortDescription: ["Short description", "الوصف القصير", "Kısa açıklama"],
  fullDescription: ["Full description", "الوصف الكامل", "Tam açıklama"],
  keywords: ["Keywords", "الكلمات المفتاحية", "Anahtar kelimeler"],
  category: ["Category", "الفئة", "Kategori"],
  promoText: ["Promotional text", "النص الترويجي", "Tanıtım metni"],
};
const LINKS: Words = { privacy: ["Privacy policy", "سياسة الخصوصية", "Gizlilik politikası"], support: ["Support", "الدعم", "Destek"], accountDeletion: ["Account deletion", "حذف الحساب", "Hesap silme"] };
const DRAFTS: Words = {
  dataSafety: ["Google Play Data safety", "أمان البيانات في Google Play", "Google Play Veri güvenliği"],
  appPrivacy: ["App Store App Privacy", "خصوصية التطبيق في App Store", "App Store Uygulama Gizliliği"],
  ageRating: ["Age rating", "التصنيف العمري", "Yaş derecelendirmesi"],
  reviewNotes: ["Review notes", "ملاحظات المراجعة", "İnceleme notları"],
};
const ART: Words = {
  featureGraphic: ["Feature graphic (1024 × 500)", "صورة الغلاف (1024 × 500)", "Öne çıkan görsel (1024 × 500)"],
  iosIcon: ["App Store icon (1024)", "أيقونة App Store ‏(1024)", "App Store simgesi (1024)"],
  playIcon: ["Google Play icon (512)", "أيقونة Google Play ‏(512)", "Google Play simgesi (512)"],
};
const SIZES: Words = {
  "iphone-6.9": ['iPhone 6.9"', "iPhone مقاس 6.9 بوصة", 'iPhone 6,9"'],
  "iphone-6.5": ['iPhone 6.5"', "iPhone مقاس 6.5 بوصة", 'iPhone 6,5"'],
  "android-phone": ["Android phone", "هاتف أندرويد", "Android telefon"],
};

const ofParent = async (c: AdminContent): Promise<CustomApp | null> => (c.parent ? c.store.getCustomApp(c.parent) : null);

/** An image's bytes: the team's from where uploads are kept, the repository's from the site itself. */
async function bytesOf(c: AdminContent, url: string): Promise<Buffer | null> {
  const name = url.startsWith(kitImageUrl("")) ? url.slice(kitImageUrl("").length) : null;
  if (name !== null) return KIT_IMAGE_NAME.test(name) ? ((await getBlobStore().get(`${KIT_IMAGE_PREFIX}${name}`))?.data ?? null) : null;
  const answer = await fetch(whole(c, url), { signal: AbortSignal.timeout(20_000) }).catch(() => null);
  return answer?.ok ? Buffer.from(await answer.arrayBuffer()) : null;
}

type Part = (typeof KIT_PARTS)[number];
/** The kit's texts in the page's groups: each is read and copied on its own, and changed with its own form. */
const KIT_PARTS = ["texts-en", "texts-ar", "links", "drafts"] as const;
const partOf = (id: string | null): Part | null => KIT_PARTS.find((p) => p === id) ?? null;
const partName = (c: AdminContent, part: Part): string =>
  part === "links" ? c.w("Links", "الروابط", "Bağlantılar") : part === "drafts" ? c.w("Drafts", "المسودات", "Taslaklar") : `${c.w("Listing texts", "نصوص الصفحة", "Listeleme metinleri")} · ${word(c, LANGUAGE, part.slice(6))}`;

interface KitText {
  name: string;
  label: string;
  value: string;
  limit?: number;
  hint?: string;
  type: "text" | "long" | "url";
}

function textsOf(c: AdminContent, kit: CustomAppKit, part: Part): KitText[] {
  if (part === "links") return KIT_URL_FIELDS.map((f) => ({ name: `url.${f}`, label: word(c, LINKS, f), value: kit.urls[f], type: "url" }));
  if (part === "drafts") return KIT_DRAFT_FIELDS.map((f) => ({ name: `draft.${f}`, label: word(c, DRAFTS, f), value: kit.drafts[f], limit: 20_000, type: "long" }));
  const lang = part === "texts-en" ? "en" : "ar";
  return KIT_TEXT_FIELDS.map((f) => {
    const limit = KIT_TEXT_LIMITS[f];
    const hint = [
      limit ? c.w(`At most ${count(c, limit)} characters.`, `${count(c, limit)} حرف على الأكثر.`, `En fazla ${count(c, limit)} karakter.`) : null,
      KIT_MANUAL_FIELDS.includes(f) ? c.w("Paste in App Store Connect: builds don't send this one.", "الصقه في App Store Connect: لا يرسله البناء.", "App Store Connect'e yapıştırın: derlemeler bunu göndermez.") : null,
    ].filter(Boolean);
    return { name: `text.${lang}.${f}`, label: word(c, TEXT, f), value: kit.texts[lang][f], limit, hint: hint.join(" ") || undefined, type: f === "fullDescription" ? "long" : "text" };
  });
}

export const customAppKitTexts: AdminCollection = {
  id: "custom-app-kit",
  parent: "custom-apps",
  icon: "storefront",
  group: "clients",
  permission: "view",
  change: "custom_apps.manage",
  modern: true,
  label: (c) => c.w("Store kit", "ملف المتاجر", "Mağaza kiti"),
  head: async (c) => {
    const x = await ofParent(c);
    if (!x) return [];
    const images = Object.keys(customAppKit(x).images).length;
    return [
      {
        title: null,
        tone: "info",
        text: c.w(
          "Screenshots, icons, listing texts, links and drafts for Google Play and the App Store. The repository's kit is the default; your changes are saved on top. Builds of assigned apps use it where the client's own listing has nothing.",
          "لقطات الشاشة والأيقونات ونصوص الصفحة والروابط والمسودات لـ Google Play وApp Store. الملف الأصلي هو الأساس وتُحفظ تعديلاتك فوقه. تستخدمه التطبيقات المعيّنة عندما لا توجد بيانات في صفحة العميل نفسه.",
          "Google Play ve App Store için ekran görüntüleri, simgeler, listeleme metinleri, bağlantılar ve taslaklar. Depodaki kit varsayılandır; değişiklikleriniz onun üzerine kaydedilir. Atanmış uygulamaların derlemeleri, müşterinin kendi listelemesinde olmayanlar için bunu kullanır.",
        ),
      },
      { title: null, facts: [{ label: c.w("Images", "الصور", "Görseller"), value: count(c, images), to: { collection: "custom-app-images", parent: x.id } }, images ? { label: c.w("Download all the images", "تنزيل كل الصور", "Tüm görselleri indir"), value: `${x.slug}-store-kit.zip`, file: "all" } : null] },
    ];
  },
  list: async (c) => {
    const x = await ofParent(c);
    if (!x) return [];
    const kit = customAppKit(x);
    return KIT_PARTS.map((part) => {
      const texts = textsOf(c, kit, part);
      const filled = texts.filter((t) => t.value).length;
      return { id: part, title: partName(c, part), subtitle: texts.map((t) => t.label).join(c.lang === "ar" ? "، " : ", "), meta: [c.w(`${filled} of ${texts.length} filled in`, `المملوء: ${filled} من ${texts.length}`, `Dolu: ${filled} / ${texts.length}`)] };
    });
  },
  detail: async (c, id) => {
    const x = await ofParent(c);
    const part = partOf(id);
    if (!x || !part) return null;
    return {
      title: partName(c, part),
      subtitle: x.name,
      sections: [
        { title: null, tone: "info", text: c.w("Press and hold a text to copy it.", "اضغط مطولًا على النص لنسخه.", "Kopyalamak için metne basılı tutun.") },
        {
          title: null,
          facts: textsOf(c, customAppKit(x), part).map((t) => ({
            label: [t.label, t.limit && part !== "drafts" ? `${count(c, t.value.length)}/${count(c, t.limit)}` : null].filter(Boolean).join(" · "),
            value: t.value || c.w("Empty", "فارغ", "Boş"),
            kind: t.value && t.type === "url" ? ("link" as const) : t.value && part === "texts-en" ? ("code" as const) : undefined,
          })),
        },
      ],
    };
  },
  form: async (c, id) => {
    const x = await ofParent(c);
    const part = partOf(id);
    if (!x || !part) return null;
    const texts = textsOf(c, customAppKit(x), part);
    return { fields: section(partName(c, part), texts.map((t) => field[t.type](t.name, t.label, { max: t.limit, hint: t.hint }))), values: Object.fromEntries(texts.map((t) => [t.name, t.value])) };
  },
  save: {
    action: saves(saveKitTextsAction),
    // The website's form sends the whole kit at once: the other groups go as they are.
    data: async (c, _sent, id, form) => {
      const x = await ofParent(c);
      form.set("customAppId", x?.id ?? "");
      if (x) for (const part of KIT_PARTS) if (part !== id) for (const t of textsOf(c, customAppKit(x), part)) form.set(t.name, t.value);
    },
  },
  files: {
    all: async (c) => {
      const x = await ofParent(c);
      if (!x) return null;
      const files: { name: string; data: Uint8Array }[] = [];
      for (const [key, url] of Object.entries(customAppKit(x).images)) {
        const data = await bytesOf(c, url);
        // Never a zip that looks whole and isn't.
        if (!data) return null;
        files.push({ name: kitFileName(key, url), data: new Uint8Array(data) });
      }
      return files.length ? { name: `${x.slug}-store-kit.zip`, type: "application/zip", content: Buffer.from(storedZip(files)) } : null;
    },
  },
};

/** An image's key in an address: "shot/iphone-6.9/en/01-home" has slashes. */
const idOfKey = (key: string) => key.replaceAll("/", "~");
const keyOfId = (id: string) => id.replaceAll("~", "/");
const group = (size: KitShotSize, lang: KitLang) => `${size}.${lang}`;
const groupName = (c: AdminContent, size: string, lang: string) => `${word(c, SIZES, size)} · ${word(c, LANGUAGE, lang)}`;
const nameOf = (c: AdminContent, key: string) => (ART[key] ? word(c, ART, key) : key.split("/").pop()!);

function images(kit: CustomAppKit): { key: string; url: string; filter: string }[] {
  return [
    ...KIT_ART.flatMap((key) => (kit.images[key] ? [{ key, url: kit.images[key]!, filter: "art" }] : [])),
    ...KIT_SHOT_SIZES.flatMap((size) => KIT_LANGS.flatMap((lang) => kitShots(kit, size, lang).map((s) => ({ ...s, filter: group(size, lang) })))),
  ];
}
const replaced = (c: AdminContent, x: CustomApp, key: string) => (x.kit?.images?.[key] ? status(c.w("Replaced", "مستبدلة", "Değiştirildi"), "info") : null);

export const customAppImages: AdminCollection = {
  id: "custom-app-images",
  parent: "custom-apps",
  icon: "photo_library",
  group: "clients",
  permission: "view",
  change: "custom_apps.manage",
  modern: true,
  label: (c) => c.w("Store kit: images", "ملف المتاجر: الصور", "Mağaza kiti: görseller"),
  empty: (c) => c.w("No images in this kit.", "لا توجد صور في هذا الملف.", "Bu kitte görsel yok."),
  filters: (c) => [
    { value: "art", label: c.w("Icons and feature graphic", "الأيقونات وصورة الغلاف", "Simgeler ve öne çıkan görsel") },
    ...choices(c, SIZES, KIT_SHOT_SIZES).flatMap((size) => KIT_LANGS.map((lang) => ({ value: group(size.value as KitShotSize, lang), label: groupName(c, size.value, lang) }))),
  ],
  list: async (c) => {
    const x = await ofParent(c);
    if (!x) return [];
    return images(customAppKit(x)).map(({ key, url, filter }) => {
      const [, size, lang] = key.split("/");
      return { id: idOfKey(key), title: nameOf(c, key), subtitle: size && lang ? groupName(c, size, lang) : null, image: whole(c, url), status: replaced(c, x, key), filters: [filter] };
    });
  },
  detail: async (c, id) => {
    const x = await ofParent(c);
    const key = keyOfId(id);
    const url = x ? customAppKit(x).images[key] : undefined;
    if (!x || !url) return null;
    const [, size, lang] = key.split("/");
    return {
      title: nameOf(c, key),
      subtitle: size && lang ? groupName(c, size, lang) : x.name,
      images: [whole(c, url)],
      status: replaced(c, x, key),
      actions: [
        {
          id: "replace",
          label: c.w("Replace", "استبدال", "Değiştir"),
          tone: "primary",
          fields: [field.file("image", c.w("A PNG or JPEG, up to 8 MB", "صورة PNG أو JPEG حتى 8 ميجابايت", "PNG ya da JPEG, en fazla 8 MB"), { required: true, accept: [".png", ".jpg", ".jpeg"], max: 8 })],
        },
        ...(x.kit?.images?.[key] ? [{ id: "original", label: c.w("Back to the original", "العودة إلى الأصلية", "Orijinale dön") }] : []),
      ],
      sections: [
        {
          title: null,
          facts: [
            { label: c.w("Download", "تنزيل", "İndir"), value: kitFileName(key, url).split("/").join("-"), file: "image" },
            { label: c.w("Its address", "عنوانها", "Adresi"), value: whole(c, url), kind: "link" },
          ],
        },
      ],
    };
  },
  acts: {
    replace: { action: saves(replaceKitImageAction), data: (c, id, _v, form) => imageOf(c, id, form) },
    original: {
      action: saves(replaceKitImageAction),
      data: (c, id, _v, form) => {
        imageOf(c, id, form);
        form.set("reset", "1");
      },
    },
  },
  files: {
    image: async (c, id) => {
      const x = await ofParent(c);
      const key = keyOfId(id);
      const url = x ? customAppKit(x).images[key] : undefined;
      const content = url ? await bytesOf(c, url) : null;
      if (!url || !content) return null;
      const name = kitFileName(key, url).split("/").join("-");
      return { name, type: name.endsWith(".png") ? "image/png" : "image/jpeg", content };
    },
  },
};

function imageOf(c: AdminContent, id: string, form: FormData): void {
  form.set("customAppId", c.parent ?? "");
  form.set("key", keyOfId(id));
}
