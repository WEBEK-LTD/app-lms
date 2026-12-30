import { customerLang } from "../i18n/customer-lang";
import { everyLang } from "../i18n/every-lang";
import { keepSum } from "../i18n/sums";

/**
 * 289.16 A group deal's pill, "Group price ₺350", in the customer's
 * language (English for one Yallapp hasn't): on the app's products
 * (`ProductGroupDeal.label`) and on Studio's canvas (a card's `group_price`
 * element). Nothing heavy imported: the canvas draws it in the browser.
 */
const LABEL = everyLang({
  en: (price: string) => `Group price ${price}`,
  ar: (price) => `سعر المجموعة ${keepSum(price)}`,
  tr: (price) => `Grup fiyatı ${price}`,
  fr: (price) => `Prix de groupe ${price}`,
});

export function groupPriceLabel(price: string, lang?: string | null): string {
  return LABEL[customerLang(lang)](price);
}
