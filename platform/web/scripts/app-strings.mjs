// 43 Copies the app's interface strings (mobile/lib/l10n/app_*.arb) into
// src/lib/i18n/app-strings.json, for the dashboard's Translations page: each
// key with its English text, Yallapp's Arabic, Turkish and French, its description
// and its placeholders. Netlify builds the platform without the mobile
// folder, so the copy is committed; tests/unit/translations.test.ts fails
// when it's out of date. Run: node scripts/app-strings.mjs
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
export const ARB_DIR = join(here, "../../../mobile/lib/l10n");
export const OUT = join(here, "../src/lib/i18n/app-strings.json");

/** The JSON the platform keeps, from the ARB files. */
export function appStringsJson(arbDir = ARB_DIR) {
  const read = (code) => JSON.parse(readFileSync(join(arbDir, `app_${code}.arb`), "utf8"));
  const en = read("en");
  const ar = read("ar");
  const tr = read("tr");
  const fr = read("fr");
  const strings = [];
  for (const [key, text] of Object.entries(en)) {
    if (key.startsWith("@")) continue;
    const meta = en[`@${key}`] ?? {};
    const placeholders = {};
    for (const [name, p] of Object.entries(meta.placeholders ?? {})) placeholders[name] = p.type ?? "String";
    strings.push({
      key,
      en: text,
      ar: ar[key] ?? null,
      tr: tr[key] ?? null,
      ...(fr[key] ? { fr: fr[key] } : {}),
      ...(meta.description ? { description: meta.description } : {}),
      ...(Object.keys(placeholders).length ? { placeholders } : {}),
    });
  }
  return `${JSON.stringify({ strings }, null, 0).replace(/\},\{"key"/g, '},\n{"key"')}\n`;
}

/** 307 The languages after French, each in a file of its own that is read only when an app offers it (src/lib/i18n/more/app). */
export const MORE = ["de", "es", "hi", "ur", "ru", "uk", "zh", "ko", "ja"];
export const moreFile = (lang) => join(here, `../src/lib/i18n/more/app/${lang}.ts`);
export function moreStrings(lang, arbDir = ARB_DIR) {
  const strings = Object.entries(JSON.parse(readFileSync(join(arbDir, `app_${lang}.arb`), "utf8"))).filter(([key]) => !key.startsWith("@"));
  const lines = strings.map(([key, text]) => `  ${key}: ${JSON.stringify(text)},\n`).join("");
  return `/** 307 Written by scripts/app-strings.mjs from mobile/lib/l10n: not by hand. */\nexport const strings = (): Record<string, string> => ({\n${lines}});\n`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  writeFileSync(OUT, appStringsJson());
  console.log(`Wrote ${OUT}`);
  for (const lang of MORE) if (existsSync(join(ARB_DIR, `app_${lang}.arb`))) writeFileSync(moreFile(lang), moreStrings(lang));
}
