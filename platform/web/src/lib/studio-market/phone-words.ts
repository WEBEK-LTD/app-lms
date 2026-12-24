import type { CommerceWords } from "@/components/studio/commerce";
import type { LearningWords } from "@/components/studio/learning";
import type { LiveStatusWords } from "@/components/studio/live-status";
import { PREMIUM_WORDS_EN, type PremiumWords } from "@/components/studio/premium/shared";
import type { SchoolWords } from "@/components/studio/school";
import { getDashT } from "@/i18n/dashboard";
import type { StudioNode, StudioPage } from "../pages/types";
import { appWords } from "../studio/app-words";
import { canvasWords } from "../studio/canvas-words";

/**
 * 295.9 The canvas's own words in the market's phones, in the language the
 * phone is in, whatever the page around it is read in: as the app itself
 * says them (mobile/lib/l10n; standard Arabic, the dashboard's being
 * Egyptian). A group goes with a page only when one of its phones says it.
 */
export interface PhoneWords {
  words: { price: string; addPicture: string; addVideo: string; send: string; search: string; days: string; hours: string; minutes: string; seconds: string; copy: string };
  commerceWords?: CommerceWords;
  learningWords?: LearningWords;
  liveWords?: LiveStatusWords;
  schoolWords?: SchoolWords;
  premiumWords?: PremiumWords;
  greeting?: { date: string; hello: string };
}

type PhoneLang = "en" | "ar" | "tr";

const PAGE: Record<PhoneLang, PhoneWords["words"]> = {
  en: { price: "[Price]", addPicture: "Add a picture", addVideo: "Add the video's address", send: "Send", search: "Search", days: "Days", hours: "Hours", minutes: "Min", seconds: "Sec", copy: "Copy" },
  ar: { price: "[السعر]", addPicture: "أضف صورة", addVideo: "أضف عنوان الفيديو", send: "إرسال", search: "بحث", days: "ي", hours: "س", minutes: "د", seconds: "ث", copy: "نسخ" },
  tr: { price: "[Fiyat]", addPicture: "Resim ekleyin", addVideo: "Videonun adresini ekleyin", send: "Gönder", search: "Ara", days: "Gün", hours: "Saat", minutes: "Dk", seconds: "Sn", copy: "Kopyala" },
};

const SALE: Record<PhoneLang, Pick<CommerceWords, "left" | "soldOut" | "endsIn" | "off" | "sample">> = {
  en: { left: "Only {count} left", soldOut: "Sold out", endsIn: "Ends in", off: "off", sample: "Sample" },
  ar: { left: "المتبقي {count}", soldOut: "نفدت الكمية", endsIn: "ينتهي خلال", off: "خصم", sample: "مثال" },
  tr: { left: "Son {count} adet", soldOut: "Tükendi", endsIn: "Bitmesine", off: "indirim", sample: "Örnek" },
};

/** A price list's; the rest of its words only the editor says. */
const PLANS: Record<PhoneLang, Pick<PremiumWords, "monthly" | "yearly" | "perMonth" | "perYear" | "popular">> = {
  en: { monthly: "Monthly", yearly: "Yearly", perMonth: "/ month", perYear: "/ year", popular: "Most popular" },
  ar: { monthly: "شهريًا", yearly: "سنويًا", perMonth: "/ شهر", perYear: "/ سنة", popular: "الأكثر طلبًا" },
  tr: { monthly: "Aylık", yearly: "Yıllık", perMonth: "/ ay", perYear: "/ yıl", popular: "En popüler" },
};

/** The kinds of element some pages have. */
function typesIn(pages: readonly StudioPage[]): Set<StudioNode["type"]> {
  const types = new Set<StudioNode["type"]>();
  const visit = (n: StudioNode): void => {
    types.add(n.type);
    n.children?.forEach(visit);
  };
  pages.forEach((p) => visit(p.body));
  return types;
}

/** What these pages' phones say themselves in a language, English for one Yallapp's templates aren't in. */
export function phoneWords(lang: string, pages: readonly StudioPage[]): PhoneWords {
  const l: PhoneLang = lang === "ar" || lang === "tr" ? lang : "en";
  const types = typesIn(pages);
  const greets = pages.some((p) => p.header?.type === "greeting") || types.has("greeting");
  const cards = canvasWords(getDashT(l));
  const { days, hours, minutes, seconds, copy } = PAGE[l];
  return {
    words: PAGE[l],
    ...(types.has("flash_sale") || types.has("coupon") ? { commerceWords: { flash: appWords(l, "")("newFlash"), ...SALE[l], copy, days, hours, minutes, seconds } } : {}),
    ...(types.has("learning") ? { learningWords: cards.learning } : {}),
    ...(types.has("live_status") ? { liveWords: cards.live } : {}),
    ...(types.has("school") ? { schoolWords: { ...cards.school, date: cards.greeting.date } } : {}),
    ...(types.has("pricing") ? { premiumWords: { ...PREMIUM_WORDS_EN, ...PLANS[l] } } : {}),
    ...(greets ? { greeting: cards.greeting } : {}),
  };
}
