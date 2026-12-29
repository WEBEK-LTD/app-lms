import type { CustomerLang } from "../i18n/customer-lang";
import { moreDemoWords } from "../i18n/more/demo";
import { isMoreLang } from "../i18n/more/languages";
import { FRENCH_CHOICES } from "./french";
import { measureIn } from "./measures";

/**
 * 228.7 The demo shops' choices in Arabic (MSA) and Turkish: each choice's
 * name and value as the demo writes it in English ("Colour", "Sand",
 * "Small"), carried in the product's `translations` as its `words`
 * (./product-names.ts `namedTranslations`), so a demo app read in Arabic or
 * Turkish shows its sizes and colours in that language. A size or code the
 * same in every language (XS, 1N, 256 GB, 55″) is left as it is.
 */
export const CHOICE_WORDS: Readonly<Record<string, { ar: string; tr: string }>> = {
  // The choices' names
  Colour: { ar: "اللون", tr: "Renk" },
  Size: { ar: "المقاس", tr: "Beden" },
  Storage: { ar: "السعة", tr: "Depolama" },
  Memory: { ar: "الذاكرة", tr: "Bellek" },
  "Memory and storage": { ar: "الذاكرة والسعة", tr: "Bellek ve depolama" },
  Warranty: { ar: "الضمان", tr: "Garanti" },
  "Warranty and protection": { ar: "الضمان والحماية", tr: "Garanti ve koruma" },
  Shade: { ar: "الدرجة", tr: "Ton" },
  Material: { ar: "الخامة", tr: "Malzeme" },
  Kit: { ar: "الطقم", tr: "Set" },
  // Warranty and cover
  Local: { ar: "محلي", tr: "Yerel" },
  International: { ar: "دولي", tr: "Uluslararası" },
  "Madar Care: one more year": { ar: "رعاية إضافية: سنة أخرى", tr: "Ek bakım: bir yıl daha" },
  "Screen and liquid cover, 2 years": { ar: "تغطية للشاشة والسوائل، سنتان", tr: "Ekran ve sıvı koruması, 2 yıl" },
  "Body only": { ar: "الهيكل فقط", tr: "Yalnızca gövde" },
  "With 24–70 mm": { ar: "مع عدسة 24–70 مم", tr: "24–70 mm ile" },
  // Colours
  Black: { ar: "أسود", tr: "Siyah" },
  White: { ar: "أبيض", tr: "Beyaz" },
  Grey: { ar: "رمادي", tr: "Gri" },
  "Light grey": { ar: "رمادي فاتح", tr: "Açık gri" },
  "Stone grey": { ar: "رمادي حجري", tr: "Taş grisi" },
  "Space grey": { ar: "رمادي فلكي", tr: "Uzay grisi" },
  Charcoal: { ar: "فحمي", tr: "Antrasit" },
  Graphite: { ar: "غرافيتي", tr: "Grafit" },
  Silver: { ar: "فضي", tr: "Gümüş" },
  Gold: { ar: "ذهبي", tr: "Altın" },
  Steel: { ar: "فولاذي", tr: "Çelik" },
  Titanium: { ar: "تيتانيوم", tr: "Titanyum" },
  Starlight: { ar: "ضوء النجوم", tr: "Yıldız ışığı" },
  Midnight: { ar: "منتصف الليل", tr: "Gece yarısı" },
  "Midnight blue": { ar: "أزرق ليلي", tr: "Gece mavisi" },
  Blue: { ar: "أزرق", tr: "Mavi" },
  "Deep blue": { ar: "أزرق عميق", tr: "Derin mavi" },
  "Light blue": { ar: "أزرق فاتح", tr: "Açık mavi" },
  "Mid blue": { ar: "أزرق متوسط", tr: "Orta mavi" },
  "Dark blue": { ar: "أزرق داكن", tr: "Koyu mavi" },
  "Ice blue": { ar: "أزرق ثلجي", tr: "Buz mavisi" },
  "Sky blue": { ar: "أزرق سماوي", tr: "Gök mavisi" },
  Sky: { ar: "سماوي", tr: "Gök" },
  Navy: { ar: "كحلي", tr: "Lacivert" },
  Ocean: { ar: "محيطي", tr: "Okyanus" },
  Aqua: { ar: "مائي", tr: "Su mavisi" },
  Green: { ar: "أخضر", tr: "Yeşil" },
  Mint: { ar: "نعناعي", tr: "Mint" },
  Lime: { ar: "ليموني", tr: "Limon yeşili" },
  Olive: { ar: "زيتوني", tr: "Zeytin" },
  Sage: { ar: "مريمي", tr: "Adaçayı" },
  Forest: { ar: "أخضر غابي", tr: "Orman yeşili" },
  Emerald: { ar: "زمردي", tr: "Zümrüt" },
  Red: { ar: "أحمر", tr: "Kırmızı" },
  "Classic red": { ar: "أحمر كلاسيكي", tr: "Klasik kırmızı" },
  Cherry: { ar: "كرزي", tr: "Kiraz" },
  Cranberry: { ar: "توتي أحمر", tr: "Kızılcık" },
  Burgundy: { ar: "عنابي", tr: "Bordo" },
  Merlot: { ar: "خمري", tr: "Şarap rengi" },
  Berry: { ar: "توتي", tr: "Böğürtlen" },
  Plum: { ar: "برقوقي", tr: "Mürdüm" },
  Mauve: { ar: "بنفسجي فاتح", tr: "Leylak" },
  Violet: { ar: "بنفسجي", tr: "Mor" },
  Pink: { ar: "وردي", tr: "Pembe" },
  Rose: { ar: "زهري", tr: "Gül" },
  "Nude rose": { ar: "وردي ترابي", tr: "Nude gül" },
  Rosewood: { ar: "خشب الورد", tr: "Gül kurusu" },
  Peony: { ar: "فاوانيا", tr: "Şakayık" },
  Petal: { ar: "بتلة", tr: "Taç yaprağı" },
  Blush: { ar: "وردي خجول", tr: "Pudra pembe" },
  Coral: { ar: "مرجاني", tr: "Mercan" },
  Nude: { ar: "نيود", tr: "Nude" },
  Sunset: { ar: "غروب", tr: "Gün batımı" },
  Orange: { ar: "برتقالي", tr: "Turuncu" },
  Terracotta: { ar: "تراكوتا", tr: "Terakota" },
  Rust: { ar: "صدئي", tr: "Kiremit" },
  Saffron: { ar: "زعفراني", tr: "Safran" },
  Yellow: { ar: "أصفر", tr: "Sarı" },
  Honey: { ar: "عسلي", tr: "Bal" },
  Caramel: { ar: "كراميل", tr: "Karamel" },
  Camel: { ar: "جملي", tr: "Deve tüyü" },
  Sand: { ar: "رملي", tr: "Kum" },
  Beige: { ar: "بيج", tr: "Bej" },
  Oat: { ar: "شوفاني", tr: "Yulaf" },
  Cream: { ar: "كريمي", tr: "Krem" },
  Ivory: { ar: "عاجي", tr: "Fildişi" },
  Natural: { ar: "طبيعي", tr: "Doğal" },
  Taupe: { ar: "بني رمادي", tr: "Vizon" },
  Brown: { ar: "بني", tr: "Kahverengi" },
  Chestnut: { ar: "كستنائي", tr: "Kestane" },
  Cinnamon: { ar: "قرفي", tr: "Tarçın" },
  Coffee: { ar: "قهوائي", tr: "Kahve" },
  Espresso: { ar: "إسبريسو", tr: "Espresso" },
  Walnut: { ar: "جوزي", tr: "Ceviz" },
  Oak: { ar: "بلوط", tr: "Meşe" },
  "Natural oak": { ar: "بلوط طبيعي", tr: "Doğal meşe" },
  "Smoked oak": { ar: "بلوط مدخّن", tr: "Füme meşe" },
  "Grey oak": { ar: "بلوط رمادي", tr: "Gri meşe" },
  "Treated oak": { ar: "بلوط معالَج", tr: "İşlenmiş meşe" },
  Beech: { ar: "زان", tr: "Kayın" },
  "White lacquer": { ar: "ورنيش أبيض", tr: "Beyaz lake" },
  Rainbow: { ar: "قوس قزح", tr: "Gökkuşağı" },
  // Patterns and mixes
  "Navy check": { ar: "مربعات كحلية", tr: "Lacivert kareli" },
  "Red check": { ar: "مربعات حمراء", tr: "Kırmızı kareli" },
  "Red plaid": { ar: "كاروهات حمراء", tr: "Kırmızı ekose" },
  "Green plaid": { ar: "كاروهات خضراء", tr: "Yeşil ekose" },
  "Grey stripe": { ar: "مقلّم رمادي", tr: "Gri çizgili" },
  "Blue stripe": { ar: "مقلّم أزرق", tr: "Mavi çizgili" },
  "Brown stripe": { ar: "مقلّم بني", tr: "Kahverengi çizgili" },
  "Navy & red": { ar: "كحلي وأحمر", tr: "Lacivert ve kırmızı" },
  "Cream & grey": { ar: "كريمي ورمادي", tr: "Krem ve gri" },
  "Cream & coffee": { ar: "كريمي وقهوائي", tr: "Krem ve kahve" },
  "Natural & black": { ar: "طبيعي وأسود", tr: "Doğal ve siyah" },
  "Black and brass": { ar: "أسود ونحاسي", tr: "Siyah ve pirinç" },
  "All black": { ar: "أسود بالكامل", tr: "Tamamen siyah" },
  "Olive set": { ar: "طقم زيتوني", tr: "Zeytin set" },
  "Grey set": { ar: "طقم رمادي", tr: "Gri set" },
  "Saffron jacquard": { ar: "جاكار زعفراني", tr: "Safran jakar" },
  "Leaf print": { ar: "نقشة أوراق", tr: "Yaprak desenli" },
  // Materials
  Fabric: { ar: "قماش", tr: "Kumaş" },
  Linen: { ar: "كتان", tr: "Keten" },
  Velvet: { ar: "مخمل", tr: "Kadife" },
  "Bouclé": { ar: "بوكليه", tr: "Bukle" },
  Jacquard: { ar: "جاكار", tr: "Jakar" },
  // Sizes in words
  Small: { ar: "صغير", tr: "Küçük" },
  Medium: { ar: "متوسط", tr: "Orta" },
  Large: { ar: "كبير", tr: "Büyük" },
  Single: { ar: "مفرد", tr: "Tek kişilik" },
  Queen: { ar: "كوين", tr: "Queen" },
  King: { ar: "كينغ", tr: "King" },
  // Children's ages
  "0–3M": { ar: "0–3 أشهر", tr: "0–3 ay" },
  "3–6M": { ar: "3–6 أشهر", tr: "3–6 ay" },
  "6–12M": { ar: "6–12 شهرًا", tr: "6–12 ay" },
  "12–18M": { ar: "12–18 شهرًا", tr: "12–18 ay" },
  "18–24M": { ar: "18–24 شهرًا", tr: "18–24 ay" },
  "2–3Y": { ar: "2–3 سنوات", tr: "2–3 yaş" },
  "3–4Y": { ar: "3–4 سنوات", tr: "3–4 yaş" },
  "4–5Y": { ar: "4–5 سنوات", tr: "4–5 yaş" },
  "5–6Y": { ar: "5–6 سنوات", tr: "5–6 yaş" },
  "7–8Y": { ar: "7–8 سنوات", tr: "7–8 yaş" },
  "9–10Y": { ar: "9–10 سنوات", tr: "9–10 yaş" },
  "11–12Y": { ar: "11–12 سنة", tr: "11–12 yaş" },
};

/** A size to wear: XS to XXL, a shoe's or a dress's number, a child's age. */
const WORN = /^(?:X{0,3}[SL]|M|\d{2}|\d{1,2}–\d{1,2}[MY])$/;

/** A product's choice words (lib/catalog/product-langs.ts `productWords`) in `lang`, those this list has; none: null. */
export function choiceWordsIn(words: readonly string[], lang: Exclude<CustomerLang, "en">): Record<string, string> | null {
  const out: Record<string, string> = {};
  for (const w of words) {
    const t = (isMoreLang(lang) ? moreDemoWords(lang).choices[w] : lang === "fr" ? FRENCH_CHOICES[w] : CHOICE_WORDS[w]?.[lang]) ?? measureIn(w, lang);
    if (t) out[w] = t;
  }
  // 295.10 Turkish has a word for the size of clothes alone: a television's inches and a bouquet's stems are its "boyut".
  if (lang === "tr" && out.Size && !words.some((w) => WORN.test(w))) out.Size = "Boyut";
  return Object.keys(out).length ? out : null;
}
