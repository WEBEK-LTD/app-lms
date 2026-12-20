import { typeWords } from "./words";

/**
 * 289.17 The live shopping banner on Studio's canvas (the `live_shopping`
 * element) while a live is on, as the app words it (mobile/lib/l10n:
 * shopLiveTitle, shopLiveNowBadge, shopLiveBannerText, shopLiveBannerWatch). Modern
 * Standard Arabic, as the app's own.
 */
export const LIVES_WORDS = typeWords({
  en: {
    lvsTitle: "Live shopping",
    lvsNow: "Live now",
    lvsText: "Watch and shop the products as we show them.",
    lvsWatch: "Watch",
  },
  ar: {
    lvsTitle: "التسوق المباشر",
    lvsNow: "مباشر الآن",
    lvsText: "شاهد البث وتسوّق المنتجات ونحن نعرضها.",
    lvsWatch: "شاهد",
  },
  tr: {
    lvsTitle: "Canlı alışveriş",
    lvsNow: "Şimdi canlı",
    lvsText: "İzleyin ve ürünleri biz gösterirken alın.",
    lvsWatch: "İzle",
  },
});
