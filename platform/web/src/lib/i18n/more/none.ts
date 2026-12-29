import type { MoreLang } from "./languages";
import type { MoreWords } from "./index";

/** 307 In the browser: no words (a canvas says English where the app, answered by the server, has its language). */
export function moreWords(lang: MoreLang): MoreWords | null {
  void lang;
  return null;
}
