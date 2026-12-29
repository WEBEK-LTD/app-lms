// 307 Writes the `VERSION` of each language's words (src/lib/i18n/more/words):
// a fingerprint of the words below it, so apps fetch the new texts without the
// server reading every language to know that one changed. Run it after editing
// a word there: node scripts/more-version.mjs (tests/unit/languages-more.test.ts
// fails until it is).
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const LANGS = ["de", "es", "hi", "ur", "ru", "uk", "zh", "ko", "ja"];
export const wordsFile = (lang) => join(dirname(fileURLToPath(import.meta.url)), `../src/lib/i18n/more/words/${lang}.ts`);

/** The file's version as it should be. */
export function versionOf(source) {
  return createHash("sha256").update(source.slice(source.indexOf("export const words"))).digest("hex").slice(0, 8);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  for (const lang of LANGS) {
    const source = readFileSync(wordsFile(lang), "utf8");
    writeFileSync(wordsFile(lang), source.replace(/VERSION = "[^"]*"/, `VERSION = "${versionOf(source)}"`));
  }
}
