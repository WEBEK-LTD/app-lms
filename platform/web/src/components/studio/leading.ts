/** 174 Arabic script, whose letters join (Arabic, Persian, Urdu and their supplements). */
export const ARABIC_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

/**
 * 163, 295.16 Room for Arabic letters, as the app gives it (its
 * core/format/leading.dart). Its Arabic face's line is 1.25 of its size, 0.25
 * of it under the baseline, yet ي ج ح ع م reach 0.5 under it: at a title's
 * 0.92 or 1.1, made for a Latin display face, the dots of Safra's "بالي" fell
 * on the line under it. The height designed, but for Arabic never under
 * `least`; in a card of a fixed height 1.35 still keeps two lines apart.
 */
export function leadingFor(designed: number, text: unknown, least?: number): number;
export function leadingFor(designed: number | null | undefined, text: unknown, least?: number): number | undefined;
export function leadingFor(designed: number | null | undefined, text: unknown, least = 1.5): number | undefined {
  if (designed == null) return undefined;
  return designed < least && typeof text === "string" && ARABIC_SCRIPT.test(text) ? least : designed;
}
