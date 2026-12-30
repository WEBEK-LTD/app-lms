/**
 * 313 The sample answers Studio's canvas shows in the gift sentence, its card
 * and its bar (components/studio/flower-elements.tsx), in Studio's
 * languages; the app says them in all of its own (mobile/lib/l10n,
 * `giftSentence…`), with what the person answers.
 */
interface FlowerWords {
  /** Each clause: the words before the ribbon, on it, after it. */
  sentence: readonly (readonly [string, string, string])[];
  name: string;
  city: string;
  day: string;
  show: string;
  clock: string;
  add: string;
  /** The shop's first filter, and how many stems a bouquet has. */
  all: string;
  stems: string;
  cardFor: string;
  cardText: string;
  cardUse: string;
  cardAnother: string;
}

export const FLOWER_WORDS: Record<"en" | "ar" | "tr", FlowerWords> = {
  en: {
    sentence: [
      ["Flowers for", "Nadia", ""],
      ["to say", "I love you", ""],
      ["in", "Cairo", ""],
      ["arriving", "Today 13–16", ""],
    ],
    name: "Nadia",
    city: "Cairo",
    day: "Today 13–16",
    show: "Show me the flowers",
    clock: "Order within 2 h 14 min for delivery today",
    add: "Add to cart",
    all: "All",
    stems: "{n} stems",
    cardFor: "A card for Nadia",
    cardText: "Every day with you feels like spring.",
    cardUse: "Use this card",
    cardAnother: "Another line",
  },
  ar: {
    sentence: [
      ["ورود لـ", "نادية", ""],
      ["لأقول", "أحبك", ""],
      ["في", "القاهرة", ""],
      ["تصل", "اليوم 13–16", ""],
    ],
    name: "نادية",
    city: "القاهرة",
    day: "اليوم 13–16",
    show: "اعرض الورود",
    clock: "اطلب خلال 2 س 14 د لتصل اليوم",
    add: "أضف إلى السلة",
    all: "الكل",
    stems: "{n} وردة",
    cardFor: "بطاقة لـ نادية",
    cardText: "كل يوم معك يشبه الربيع.",
    cardUse: "استخدم هذه البطاقة",
    cardAnother: "عبارة أخرى",
  },
  tr: {
    sentence: [
      ["", "Nadia", "için çiçekler"],
      ["", "seni seviyorum", "demek için"],
      ["yer:", "Kahire", ""],
      ["teslimat", "Bugün 13–16", ""],
    ],
    name: "Nadia",
    city: "Kahire",
    day: "Bugün 13–16",
    show: "Çiçekleri göster",
    clock: "Bugün teslim için 2 sa 14 dk içinde sipariş verin",
    add: "Sepete ekle",
    all: "Tümü",
    stems: "{n} dal",
    cardFor: "Nadia için bir kart",
    cardText: "Seninle her gün bahar gibi.",
    cardUse: "Bu kartı kullan",
    cardAnother: "Başka bir söz",
  },
};
