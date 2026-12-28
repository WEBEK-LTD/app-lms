import { keepSum } from "../i18n/sums";

/**
 * 289.16 A group deal's pill, "Group price ₺350", in English, Arabic,
 * Turkish or French (any other language: English): on the app's products
 * (`ProductGroupDeal.label`) and on Studio's canvas (a card's `group_price`
 * element). Nothing heavy imported: the canvas draws it in the browser.
 */
export function groupPriceLabel(price: string, lang?: string | null): string {
  switch ((lang ?? "").toLowerCase().split(/[-_]/)[0]) {
    case "ar":
      return `سعر المجموعة ${keepSum(price)}`;
    case "tr":
      return `Grup fiyatı ${price}`;
    case "fr":
      return `Prix de groupe ${price}`;
    default:
      return `Group price ${price}`;
  }
}
