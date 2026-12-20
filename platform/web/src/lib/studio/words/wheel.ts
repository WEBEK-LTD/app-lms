import { typeWords } from "./words";

/**
 * 289.15 The spin wheel's banner on Studio's canvas (the `spin_wheel`
 * element), as the app words it (mobile/lib/l10n: wheelBannerTitle,
 * wheelBannerText, wheelBannerButton). Modern Standard Arabic, as the app's own.
 */
export const WHEEL_WORDS = typeWords({
  en: {
    whlTitle: "Spin the wheel",
    whlText: "Win a discount code for your next order.",
    whlButton: "Spin",
  },
  ar: {
    whlTitle: "أدر العجلة",
    whlText: "اربح رمز خصم لطلبك القادم.",
    whlButton: "أدر",
  },
  tr: {
    whlTitle: "Çarkı çevir",
    whlText: "Bir sonraki siparişin için indirim kodu kazan.",
    whlButton: "Çevir",
  },
});
