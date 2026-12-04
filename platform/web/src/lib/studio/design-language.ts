import { appWords } from "./app-words";
import type { SectionContext } from "./sections";

/**
 * 249 #20 The context a whole design is made in for the Whole designs
 * window: its words in the app's main language (as the canvas shows the app
 * and as applying the design puts them), with Studio's other languages as
 * translations, not in the dashboard's language. A main language Studio has
 * no words in gets English, as a new element does.
 */
export function designContext(ctx: SectionContext, main: string, app: string): SectionContext {
  const lang: NonNullable<SectionContext["lang"]> = main === "ar" || main === "tr" ? main : "en";
  return { ...ctx, w: appWords(lang, app), lang };
}
