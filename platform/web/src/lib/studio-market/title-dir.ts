import { isRtl } from "../i18n/locales";

/**
 * 295.7 The direction of a template's name on a page in `lang`: on an Arabic
 * page a name with Arabic words runs right to left even after a Latin one
 * ("Majd Motors · معرض الليل"). By its first letter alone (`auto`) it stood on
 * the page's other side, and a card too narrow for it cut off the beginning
 * of the Arabic instead of its end. Any other name goes by its first letter.
 */
export function titleDir(title: string, lang: string): "rtl" | "auto" {
  return isRtl(lang) && /\p{Script=Arabic}/u.test(title) ? "rtl" : "auto";
}
