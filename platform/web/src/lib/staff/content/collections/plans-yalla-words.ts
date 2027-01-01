import type { YallaBilling, YallaItem, YallaProduct, YallaRule } from "../../../yalla/types";
import { YALLA_ITEM_NAMES, YALLA_PRODUCTS } from "../../../yalla/types";
import { word, type Words } from "../build";
import type { AdminContent } from "../types";

/** 326 The names and rules of Yalla LMS & theme: products keep their names, the theme and the bundle are said in the person's language. */

/** An item's name; the bundle by what it gives when `bundle` is given. */
export function yallaName(c: AdminContent, item: YallaItem, bundle?: readonly YallaProduct[]): string {
  if (item === "yalla_theme") return c.w("Yalla theme", "قالب Yalla", "Yalla teması");
  if (item !== "bundle") return YALLA_ITEM_NAMES[item];
  const names = bundle ? YALLA_PRODUCTS.filter((p) => bundle.includes(p)).map((p) => yallaName(c, p)) : [];
  return names.length ? `${c.w("Bundle", "الحزمة", "Paket")}: ${names.join(" + ")}` : c.w("Bundle", "الحزمة", "Paket");
}

export const ruleText = (c: AdminContent, rule: YallaRule): string =>
  rule.kind === "included" ? c.w("Included", "مشمول", "Dahil") : rule.kind === "discount" ? c.w(`${rule.percent}% off`, `خصم ${rule.percent}%`, `%${rule.percent} indirim`) : c.w("List price", "السعر الأساسي", "Liste fiyatı");

/** What an item's price pays for. */
export const BILLING_WORDS: Words = { year: ["A year", "سنة", "Bir yıl"], month: ["A month", "شهر", "Bir ay"], once: ["Once (for good)", "مرة واحدة (للأبد)", "Bir kez (kalıcı)"] };
export const billingWord = (c: AdminContent, billing: YallaBilling): string => word(c, BILLING_WORDS, billing);
