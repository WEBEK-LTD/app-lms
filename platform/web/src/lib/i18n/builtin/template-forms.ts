import { APP_WORDS } from "../../studio/app-words";
import { INNER_SCREENS, OWN_SCREEN_TITLES } from "../../pages/inner-screens";
import { DEMO_FACTS } from "../../studio/demo-templates";
import { PAGE_TEXTS_AR } from "./ar";
import { PAGE_TEXTS_TR } from "./tr";

/**
 * 304 The English of each of Yallapp's words in Arabic and Turkish, for a
 * page whose main language is one of them: its French is found by its
 * English. Words with the app's name in them aren't here (they have their
 * English beside them, as a translation).
 */
let forms: Map<string, string> | null = null;

export function templateForms(): ReadonlyMap<string, string> {
  if (forms) return forms;
  forms = new Map();
  const add = (text: string | undefined, english: string) => {
    if (text && !text.includes("{") && !forms!.has(text.trim())) forms!.set(text.trim(), english);
  };
  for (const word of Object.keys(APP_WORDS.en) as (keyof typeof APP_WORDS.en)[]) for (const lang of ["en", "ar", "tr"] as const) add(APP_WORDS[lang][word], APP_WORDS.en[word]);
  for (const facts of Object.values(DEMO_FACTS)) for (const f of Object.values(facts ?? {})) for (const lang of ["en", "ar", "tr"] as const) if (f?.en) add(f[lang], f.en);
  // The titles of the app's own screens and of the pages around them.
  for (const f of [...Object.values(OWN_SCREEN_TITLES), ...INNER_SCREENS.map((s) => s.title)]) for (const lang of ["en", "ar", "tr"] as const) if (f?.en) add(f[lang], f.en);
  for (const texts of [PAGE_TEXTS_AR, PAGE_TEXTS_TR]) for (const [english, text] of Object.entries(texts)) add(text, english);
  return forms;
}
